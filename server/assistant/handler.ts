import Anthropic from '@anthropic-ai/sdk'
import {
  API_BASE,
  CONVERSATION_ID_PATTERN,
  EFFORTS,
  LEDGER_HEADER,
  LIMITS,
  MAX_OUTPUT_TOKENS,
  MODELS,
  MODEL_IDS,
  WEB_SEARCH_TOOL,
  WEB_SEARCH_TYPE,
  type AssistantStatus,
  type ChatRequest,
  type ErrorBody,
  type ErrorCode,
  type StreamFailure,
  type UsageResponse,
} from '../../src/features/assistant/protocol.ts'
import { isPlausibleKey, removeOwnKey, resolveKey, saveOwnKey } from './credentials.ts'
import { Refusal, assertDesktopApplication, assertLocalApplication, readJson, redact, type AssistantRequest, type AssistantResponse } from './guard.ts'
import { mockEvents } from './mock.ts'
import { addRequest, listRequests, removeRequest } from './requests.ts'
import { parseSeed, usageTap, type UsageEnd, type UsageLedger } from './usage.ts'

export interface AssistantContext {
  /** Project root: a pattern that exists in <root>/src/patterns is never noted as a request. */
  root: string
  /** The folder pattern requests are written to: <root>/pattern-requests, or a temporary folder in mock mode. */
  requestsDirectory: string
  /** A dotenv file that holds ANTHROPIC_API_KEY (ASSISTANT_ENV_FILE). */
  envFile: string | undefined
  /**
   * The configuration folder: the key saved through the settings is read from it and written into it. The
   * application passes CONFIG_DIRECTORY (credentials.ts), a test a temporary folder of its own.
   */
  configDirectory: string
  /** ASSISTANT_MOCK=1: answer from a script instead of the API. For automated tests. */
  mock: boolean
  /**
   * The usage ledger (Assistant → Statistics): a file in the user's configuration folder. Test mode never
   * touches that file: it keeps its ledgers in memory, one per name, and a test names its own.
   */
  ledger: (name: string) => UsageLedger
  /**
   * Whether the library has a pattern with this slug. Without it the folder <root>/src/patterns answers; the
   * desktop application has no such folder and asks the list of patterns it was built with.
   */
  hasPattern?: (slug: string) => Promise<boolean>
  /**
   * The desktop application: requests arrive through its own protocol instead of a local server, and must
   * come from this origin (scheme and host of its pages).
   */
  desktop?: { origin: string }
}

type Next = (error?: unknown) => void

function send(response: AssistantResponse, status: number, body: unknown) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.end(JSON.stringify(body))
}

/** What the browser may learn about a failure. API messages describe the request, never the key. */
function describe(error: unknown): { status: number; error: ErrorBody['error'] } {
  if (error instanceof Refusal) return { status: error.status, error: { code: error.code, message: redact(error.message) } }
  if (error instanceof Anthropic.APIError) {
    const requestId = error.requestID ?? undefined
    const of = (status: number, code: ErrorCode, message: string) => ({ status, error: { code, message: redact(message), requestId } })
    if (error instanceof Anthropic.AuthenticationError) return of(401, 'invalid_key', 'The API key was not accepted.')
    if (error instanceof Anthropic.PermissionDeniedError) return of(403, 'forbidden', error.message)
    if (error instanceof Anthropic.RateLimitError) return of(429, 'rate_limited', error.message)
    if (error instanceof Anthropic.BadRequestError) return of(400, 'bad_request', error.message)
    if (error instanceof Anthropic.APIConnectionError) return of(502, 'network', 'The Anthropic API could not be reached.')
    if (error.status === 413) return of(413, 'too_large', error.message)
    if (error.status === 529 || error.status === 503) return of(503, 'overloaded', 'The Anthropic API is overloaded. Try again in a moment.')
    return of(502, 'server', error.message)
  }
  console.error('[assistant]', redact(error instanceof Error ? error.message : 'Unexpected error'))
  return { status: 500, error: { code: 'server', message: 'The assistant server failed unexpectedly.' } }
}

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)

/** Base64 length → bytes, without decoding. */
const decodedBytes = (base64: string) => Math.floor((base64.length * 3) / 4)

/**
 * The request is rebuilt from validated parts, so the endpoint cannot be used to send arbitrary parameters
 * with the user's key. Assistant turns are opaque on purpose: they are sent back exactly as the API returned
 * them (thinking blocks are only valid in the conversation that produced them).
 */
function parseChat(body: unknown): ChatRequest {
  const bad = (message: string) => new Refusal(400, 'bad_request', message)
  if (!isObject(body)) throw bad('Expected an object.')
  const { model, effort, showThinking, fallback, conversation, system, tools, messages } = body
  if (typeof model !== 'string' || !(MODEL_IDS as readonly string[]).includes(model)) throw bad('Unknown model.')
  if (typeof effort !== 'string' || !(EFFORTS as readonly string[]).includes(effort)) throw bad('Unknown effort level.')
  // Only kept with the numbers of the request (usage ledger). It is not sent to the API.
  if (conversation !== undefined && (typeof conversation !== 'string' || !CONVERSATION_ID_PATTERN.test(conversation))) throw bad('Invalid conversation id.')
  if (typeof system !== 'string' || !system.trim() || system.length > LIMITS.systemChars) throw bad('The system prompt is missing or too long.')
  if (!Array.isArray(tools) || tools.length > LIMITS.tools) throw bad('Invalid tool list.')
  for (const tool of tools) {
    if (!isObject(tool)) throw bad('Invalid tool.')
    if (tool.type === WEB_SEARCH_TYPE) {
      if (!isWebSearchTool(tool, ['defer_loading'])) throw bad('Invalid web search tool.')
      continue
    }
    const extra = Object.keys(tool).filter((key) => !['name', 'description', 'input_schema', 'eager_input_streaming'].includes(key))
    if (extra.length || typeof tool.name !== 'string' || !/^[a-z][a-z0-9_]{1,47}$/.test(tool.name) || tool.name === WEB_SEARCH_TOOL) throw bad('Invalid tool definition.')
    if (typeof tool.description !== 'string' || tool.description.length > 6000 || !isObject(tool.input_schema)) throw bad('Invalid tool definition.')
  }
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > LIMITS.messages) throw bad('Invalid message list.')
  for (const message of messages) {
    if (!isObject(message)) throw bad('Invalid message.')
    const { role, content } = message
    if (role === 'assistant') {
      if (!Array.isArray(content) || !content.every((block) => isObject(block) && typeof block.type === 'string')) throw bad('Invalid assistant turn.')
    } else if (role === 'user') {
      if (!Array.isArray(content) || content.length === 0) throw bad('Invalid user turn.')
      let images = 0
      for (const block of content) {
        if (!isObject(block)) throw bad('Invalid content block.')
        if (block.type === 'text') {
          if (typeof block.text !== 'string') throw bad('Invalid text block.')
        } else if (block.type === 'image') {
          const source = block.source
          if (!isObject(source) || source.type !== 'base64' || typeof source.data !== 'string' || !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(String(source.media_type))) throw bad('Images must be PNG, JPEG, WebP or GIF.')
          if (decodedBytes(source.data) > LIMITS.imageBytes) throw new Refusal(413, 'too_large', 'An image is too large.')
          if (++images > LIMITS.imagesPerMessage) throw bad('Too many images in one message.')
        } else if (block.type === 'tool_result') {
          if (typeof block.tool_use_id !== 'string') throw bad('Invalid tool result.')
        } else {
          throw bad('Unsupported content in a user turn.')
        }
      }
    } else if (role === 'system') {
      // Only the switch for web search: system messages carry operator authority and nothing else is needed.
      const block = Array.isArray(content) && content.length === 1 && isObject(content[0]) ? content[0] : null
      const tool = block && isObject(block.tool) ? block.tool : null
      const reference = !!tool && tool.type === 'tool_reference' && tool.name === WEB_SEARCH_TOOL
      // A conversation whose tool list declares web search without `allowed_callers` offers it by defining it here.
      const definition =
        !!tool &&
        block?.type === 'tool_addition' &&
        tool.type === 'tool_definition' &&
        Object.keys(tool).length === 2 &&
        isObject(tool.definition) &&
        Array.isArray(tool.definition.allowed_callers) &&
        isWebSearchTool(tool.definition)
      if (!block || (block.type !== 'tool_addition' && block.type !== 'tool_removal') || !(reference || definition)) throw bad('Unsupported system message.')
    } else {
      throw bad('Unknown role.')
    }
  }
  return {
    model: model as ChatRequest['model'],
    effort: effort as ChatRequest['effort'],
    showThinking: showThinking === true,
    fallback: fallback === true,
    ...(conversation === undefined ? {} : { conversation }),
    system,
    tools,
    messages,
  }
}

/**
 * The web search tool as the application sends it: its name, a limit of searches per request, direct calls only
 * where it says who may call it, and no other field (`optional` names what the place allows in addition).
 */
function isWebSearchTool(tool: Record<string, unknown>, optional: string[] = []): boolean {
  const uses = tool.max_uses
  const callers = tool.allowed_callers
  const extra = Object.keys(tool).filter((key) => !['type', 'name', 'max_uses', 'allowed_callers', ...optional].includes(key))
  return (
    tool.type === WEB_SEARCH_TYPE &&
    tool.name === WEB_SEARCH_TOOL &&
    !extra.length &&
    (callers === undefined || (Array.isArray(callers) && callers.length === 1 && callers[0] === 'direct')) &&
    typeof uses === 'number' &&
    Number.isInteger(uses) &&
    uses >= 1 &&
    uses <= LIMITS.webSearchMaxUses
  )
}

type Events = AsyncIterable<unknown> & { abort?: () => void }

function apiEvents(key: string, chat: ChatRequest): Events {
  const client = new Anthropic({ apiKey: key })
  const model = MODELS.find((entry) => entry.id === chat.model)
  const fallback = chat.fallback && model?.fallback === true
  // inline-tools: web search is switched on and off with tool_addition / tool_removal messages, so `tools`
  // never changes during a conversation.
  const betas = ['inline-tools-2026-09-15', ...(fallback ? ['server-side-fallback-2026-07-01'] : [])]
  return client.beta.messages.stream({
    model: chat.model,
    max_tokens: MAX_OUTPUT_TOKENS,
    system: [{ type: 'text', text: chat.system, cache_control: { type: 'ephemeral' } }],
    tools: chat.tools as Anthropic.Beta.Messages.BetaToolUnion[],
    messages: chat.messages as Anthropic.Beta.Messages.BetaMessageParam[],
    thinking: { type: 'adaptive', display: chat.showThinking ? 'summarized' : 'omitted' },
    output_config: { effort: chat.effort },
    // Caches the conversation so far; the next turn reads it instead of paying for it again.
    cache_control: { type: 'ephemeral' },
    betas,
    ...(fallback ? { fallbacks: 'default' as const } : {}),
  })
}

/** The ledger of this request. Only test mode has more than one, and only there the header is read. */
function ledgerOf(request: AssistantRequest, context: AssistantContext): UsageLedger {
  const name = context.mock ? request.headers[LEDGER_HEADER] : undefined
  return context.ledger(typeof name === 'string' && /^[a-z0-9-]{1,64}$/i.test(name) ? name : '')
}

/**
 * Relays the model's stream as newline-delimited JSON, the format of the SDK's `toReadableStream()`, which the
 * browser reads with `BetaMessageStream.fromReadableStream`. A failure before the first event is an ordinary
 * error response; one after it is a final `assistant_error` line.
 *
 * Every request that is sent is written into the usage ledger when it ends, however it ends: with the numbers
 * the API reported for it, and nothing of its content. A request that is given up before it was sent (while it
 * was read, or while the key was looked up) is not sent, and so it is not counted: nothing was asked of the model.
 */
async function chat(request: AssistantRequest, response: AssistantResponse, context: AssistantContext) {
  const body = parseChat(await readJson(request, LIMITS.bodyBytes))
  // `close` has been said already by then, and nobody says it twice: the answer itself is asked.
  if (response.destroyed) return void response.end()
  let events: Events
  if (context.mock) {
    events = mockEvents(body)
  } else {
    const key = await resolveKey(context.envFile, context.configDirectory)
    if (!key) throw new Refusal(409, 'no_key', 'No API key is configured.')
    if (response.destroyed) return void response.end()
    events = apiEvents(key.key, body)
  }
  const tap = usageTap(body, Date.now())
  const ledger = ledgerOf(request, context)
  let noted = false
  /** Once per request, and before the answer is closed: the statistics have the request when the browser has the answer. */
  const note = async (end: UsageEnd) => {
    if (noted) return
    noted = true
    try {
      await ledger.append(tap.record(end))
    } catch (error) {
      // A ledger that cannot be written must not cost the user the answer.
      console.error('[assistant]', redact(`The usage ledger could not be written: ${error instanceof Error ? error.message : 'unknown error'}`))
    }
  }
  let finished = false
  let stopped = false
  const givenUp = () => {
    if (finished) return
    stopped = true
    events.abort?.()
  }
  // From here on the request is on its way: whoever gives it up now stops it, and it is counted as stopped.
  response.on('close', givenUp)
  let started = false
  try {
    for await (const event of events) {
      tap.observe(event)
      if (!started) {
        started = true
        response.statusCode = 200
        response.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store, no-transform')
        response.setHeader('X-Content-Type-Options', 'nosniff')
        response.setHeader('X-Accel-Buffering', 'no')
      }
      response.write(`${JSON.stringify(event)}\n`)
    }
    finished = true
    if (!started && !stopped) throw new Refusal(502, 'server', 'The model returned no answer.')
    await note({ stopped })
    response.end()
  } catch (error) {
    finished = true
    if (stopped || response.destroyed || error instanceof Anthropic.APIUserAbortError) {
      await note({ stopped: true })
      return void response.end()
    }
    const failure = describe(error)
    await note({ error: failure.error.code })
    if (!started) return send(response, failure.status, { error: failure.error } satisfies ErrorBody)
    response.end(`${JSON.stringify({ type: 'assistant_error', error: failure.error } satisfies StreamFailure)}\n`)
  }
}

async function status(context: AssistantContext): Promise<AssistantStatus> {
  const key = context.mock ? null : await resolveKey(context.envFile, context.configDirectory)
  return { ok: true, mock: context.mock, key: { configured: context.mock || !!key, source: key?.source ?? null, location: key?.location ?? null } }
}

async function route(request: AssistantRequest, response: AssistantResponse, pathname: string, context: AssistantContext) {
  if (context.desktop) assertDesktopApplication(request, context.desktop.origin)
  else assertLocalApplication(request)
  const method = request.method ?? 'GET'
  const path = pathname.slice(API_BASE.length)

  if (path === '/status' && method === 'GET') return send(response, 200, await status(context))
  if (path === '/chat' && method === 'POST') return chat(request, response, context)

  if (path === '/test' && method === 'POST') {
    // Listing models costs nothing and proves that the key works.
    if (!context.mock) {
      const key = await resolveKey(context.envFile, context.configDirectory)
      if (!key) throw new Refusal(409, 'no_key', 'No API key is configured.')
      await new Anthropic({ apiKey: key.key }).models.list({ limit: 1 })
    }
    return send(response, 200, { ok: true })
  }

  // Test mode never touches the key file of the real application.
  if (path === '/key' && context.mock) throw new Refusal(409, 'bad_request', 'The API key cannot be changed in test mode.')
  if (path === '/key' && method === 'PUT') {
    const body = await readJson(request, 4096)
    const apiKey = isObject(body) && typeof body.apiKey === 'string' ? body.apiKey.trim() : ''
    if (!isPlausibleKey(apiKey)) throw new Refusal(400, 'bad_request', 'This does not look like an API key.')
    await saveOwnKey(apiKey, context.configDirectory)
    return send(response, 200, await status(context))
  }
  if (path === '/key' && method === 'DELETE') {
    await removeOwnKey(context.configDirectory)
    return send(response, 200, await status(context))
  }

  const requests = { root: context.root, directory: context.requestsDirectory, hasPattern: context.hasPattern }
  if (path === '/requests' && method === 'GET') return send(response, 200, { requests: await listRequests(requests) })
  if (path === '/requests' && method === 'POST') return send(response, 201, { request: await addRequest(requests, await readJson(request, LIMITS.requestMarkdownChars * 4)) })
  if (path.startsWith('/requests/') && method === 'DELETE') {
    await removeRequest(requests, decodeURIComponent(path.slice('/requests/'.length)))
    return send(response, 200, { ok: true })
  }

  if (path === '/usage') {
    const ledger = ledgerOf(request, context)
    if (method === 'GET') return send(response, 200, { records: await ledger.read(), mock: context.mock, location: ledger.location } satisfies UsageResponse)
    if (method === 'DELETE') {
      await ledger.clear()
      return send(response, 200, { ok: true })
    }
    if (method === 'PUT') {
      // A test fills its own ledger with requests of other days. The real ledger only grows by real requests.
      if (!context.mock) throw new Refusal(409, 'bad_request', 'Usage records can only be set in test mode.')
      const records = parseSeed(await readJson(request, 4 * 1024 * 1024))
      if (!records) throw new Refusal(400, 'bad_request', 'Invalid usage records.')
      await ledger.clear()
      for (const record of records) await ledger.append(record)
      return send(response, 200, { ok: true })
    }
  }

  throw new Refusal(404, 'not_found', 'Unknown assistant endpoint.')
}

/**
 * Connect-style middleware: for the Vite dev and preview servers, and for the bridge of the desktop
 * application (desktop/bridge.ts). For a request of its own it returns a promise that settles when the request
 * is dealt with completely, the note in the usage ledger included (a server ignores it; the desktop application
 * waits for it before it quits).
 */
export function createAssistantMiddleware(context: () => AssistantContext) {
  return (request: AssistantRequest, response: AssistantResponse, next: Next): void | Promise<void> => {
    const pathname = (request.url ?? '').split('?')[0]
    if (pathname !== API_BASE && !pathname.startsWith(`${API_BASE}/`)) return next()
    return route(request, response, pathname, context()).catch((error: unknown) => {
      if (response.headersSent) return void response.end()
      const failure = describe(error)
      send(response, failure.status, { error: failure.error } satisfies ErrorBody)
    })
  }
}
