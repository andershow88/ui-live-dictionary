import { AssistantError } from './api'
import { openChat, type OpenChat } from './chat'
import { addUsage, EMPTY_USAGE, type ApiUsage } from './cost'
import { awaitsServerTool, clientToolCalls, echo, dropUnfinishedExchange, expand, hasThinking, pausedAnswers, withoutThinking } from './history'
import { isWebAddress } from '@/lib/storage'
import { WEB_SEARCH_TOOL, isSameModel, type ChatRequest, type Effort, type ModelPrice } from './protocol'
import { runTool, type ToolContext, type ToolOutcome } from './tools'
import type { Activity, ApiBlock, AssistantItem, AssistantState, Conversation, Part, Source, TurnError } from './types'

/**
 * One turn: the requests it takes until the model has answered the user's message. The model may call tools
 * several times on the way; each round is one request, and every finished round is stored before the next
 * starts, so nothing is lost if a later one fails.
 */
export interface TurnOptions {
  model: string
  effort: Effort
  showThinking: boolean
  fallback: boolean
}

export interface TurnHost extends ToolContext {
  get: () => Conversation
  /** Applies a change to the conversation; `save` writes it to the device. */
  update: (change: (conversation: Conversation) => Conversation, save?: boolean) => void
  /** The prices of a model, for the cost under the answer; null when there are none. */
  priceOf: (model: string) => ModelPrice | null
  /** Sends one request. The server of the application by default; tests pass a scripted one. */
  open?: (request: ChatRequest, signal: AbortSignal) => Promise<OpenChat>
}

/** A turn may ask for tools this many times before it is stopped: a guard against a loop that never ends. */
export const MAX_ROUNDS = 12
/** The answer on screen is refreshed at most this often while it arrives. */
const REFRESH_MS = 50

const sourcesOf = (block: ApiBlock): Source[] => {
  const seen = new Set<string>()
  const sources: Source[] = []
  for (const citation of (Array.isArray(block.citations) ? block.citations : []) as Array<Record<string, unknown>>) {
    // A source is shown as a link: an address of the web, or it is none (a backup holds the same to it).
    if (!isWebAddress(citation.url) || seen.has(citation.url)) continue
    seen.add(citation.url)
    sources.push({ url: citation.url, title: typeof citation.title === 'string' && citation.title ? citation.title : citation.url })
  }
  return sources
}

/** A tool's input while it is still being written can be incomplete: read it defensively. */
function inputOf(block: ApiBlock): Record<string, unknown> {
  try {
    const input = block.input
    return input && typeof input === 'object' ? (input as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

function webSearch(block: ApiBlock, content: readonly ApiBlock[]): Part {
  const result = content.find((entry) => entry.type === 'web_search_tool_result' && entry.tool_use_id === block.id)
  const query = typeof inputOf(block).query === 'string' ? (inputOf(block).query as string) : ''
  const found = result && Array.isArray(result.content) ? (result.content as Array<Record<string, unknown>>) : null
  const sources = (found ?? []).filter((entry) => entry.type === 'web_search_result' && isWebAddress(entry.url)).map((entry) => ({ url: entry.url as string, title: typeof entry.title === 'string' && entry.title ? entry.title : (entry.url as string) }))
  const activity: Activity = { tool: 'web_search', query, sources, failed: !!result && !found }
  return { type: 'activity', id: String(block.id), state: !result ? 'running' : found ? 'done' : 'failed', activity }
}

/**
 * A citation in the text, as Markdown: a link whose text is the number of the source in the list under the text
 * (Markdown.tsx shows such a link as a small raised number). The word joiner in front keeps the number on the
 * line of the passage it belongs to, and keeps a passage that ends with "!" from turning the link into an image. It
 * is also what tells the mark from a link the model wrote: `partsOf` leaves no word joiner in the model's own text.
 */
export const WORD_JOINER = '\u2060'
export const citationMark = (number: number, url: string) => `${WORD_JOINER}[${number}](<${url.replace(/[<>\s]/g, (character) => encodeURIComponent(character))}>)`

/**
 * What the thread shows for the blocks of one answer. `outcomes` holds the results of the tools the
 * application ran; without one a tool call shows as still running.
 *
 * A text with web citations arrives in pieces: every cited passage is a block of its own, the words between two
 * passages (often just ". " or ", and") are others. For the reader they are one text, so consecutive pieces are
 * joined, a cited passage is followed by the numbers of its sources, and the sources are listed once.
 */
export function partsOf(content: readonly ApiBlock[], outcomes: ReadonlyMap<string, ToolOutcome> = new Map()): Part[] {
  const parts: Part[] = []
  let text = ''
  let sources: Source[] = []
  const add = (...next: Part[]) => {
    if (text.trim()) parts.push({ type: 'text', text, sources })
    text = ''
    sources = []
    parts.push(...next)
  }
  for (const block of content) {
    if (block.type === 'text' && typeof block.text === 'string') {
      const cited = sourcesOf(block)
      const written = block.text.replaceAll(WORD_JOINER, '')
      const passage = written.trimEnd()
      const marks = cited.map((source) => {
        let index = sources.findIndex((known) => known.url === source.url)
        if (index === -1) index = sources.push(source) - 1
        return citationMark(index + 1, source.url)
      })
      // The numbers follow the passage itself, before the line break or space it may end with.
      text += passage && marks.length ? passage + marks.join('') + written.slice(passage.length) : written
    } else if (block.type === 'thinking' && typeof block.thinking === 'string' && block.thinking.trim()) add({ type: 'thinking', text: block.thinking })
    else if (block.type === 'server_tool_use' && block.name === WEB_SEARCH_TOOL) add(webSearch(block, content))
    else if (block.type === 'fallback') {
      const model = (side: unknown) => (side && typeof side === 'object' && typeof (side as { model?: unknown }).model === 'string' ? (side as { model: string }).model : '')
      add({ type: 'fallback', from: model(block.from), to: model(block.to) })
    } else if (block.type === 'tool_use') {
      const outcome = outcomes.get(String(block.id))
      if (outcome) add({ type: 'activity', id: String(block.id), state: outcome.ok ? 'done' : 'failed', activity: outcome.activity }, ...outcome.parts)
      else {
        // The prompt arrives as the tool's input; showing it while it is written beats a spinner.
        const draft = block.name === 'deliver_prompt' ? inputOf(block).prompt : undefined
        add({ type: 'activity', id: String(block.id), state: 'running', activity: { tool: 'other', name: String(block.name), ...(typeof draft === 'string' && draft ? { preview: draft } : {}) } })
      }
    }
  }
  add()
  return parts
}

/**
 * The user can decide on a proposal while the rest of the answer is still arriving. The turn rebuilds the
 * parts of its answer from the stream, so what the user decided is carried over on every write.
 */
function withDecisions(parts: Part[], current: readonly Part[]): Part[] {
  const decided = new Map<string, Extract<Part, { type: 'proposal' }>>()
  for (const part of current) if (part.type === 'proposal' && part.state !== 'open') decided.set(part.id, part)
  if (!decided.size) return parts
  return parts.map((part) => {
    if (part.type !== 'proposal') return part
    const earlier = decided.get(part.id)
    return earlier ? { ...part, state: earlier.state, conflict: earlier.conflict } : part
  })
}

/**
 * The model is reasoning and nothing of it can be shown: some models give the summary of their reasoning only once
 * it is over, and without summaries there is none at all. Meanwhile the thread has to say that something happens.
 */
const thinksSilently = (content: readonly ApiBlock[]): boolean => {
  const last = content.at(-1)
  return last?.type === 'thinking' && !(typeof last.thinking === 'string' && last.thinking.trim())
}

/** What was still running when a turn ended without an answer is not running any more. */
export const cutOff = (parts: readonly Part[]): Part[] => parts.map((part) => (part.type === 'activity' && part.state === 'running' ? { ...part, state: 'failed' as const } : part))

function toError(error: unknown): TurnError {
  if (error instanceof AssistantError) return { code: error.code, message: error.message, requestId: error.requestId }
  return { code: 'interrupted', message: 'The answer broke off before it was complete.' }
}

export async function runTurn(host: TurnHost, options: TurnOptions, itemId: string, signal: AbortSignal): Promise<void> {
  const item = () => host.get().items.find((entry): entry is AssistantItem => entry.kind === 'assistant' && entry.id === itemId)
  const patch = (change: Partial<AssistantItem>, save = false) =>
    host.update(
      (conversation) => ({
        ...conversation,
        updated: save ? Date.now() : conversation.updated,
        items: conversation.items.map((entry) => (entry.kind === 'assistant' && entry.id === itemId ? { ...entry, ...change, ...(change.parts ? { parts: withDecisions(change.parts, entry.parts) } : {}) } : entry)),
      }),
      save,
    )

  const start = item()
  if (!start) return
  /** What the thread shows for the finished requests of this turn. */
  let committed: Part[] = start.parts.slice(0, start.kept)
  /**
   * Two answers are separate messages for the API but one answer for the reader, because a web search that
   * started in one is answered in the next: a paused answer and its continuation (see `pause_turn` below), and
   * an answer that calls the web search together with a tool of the application (the API runs the search only
   * once the application's results are back). `carried` holds the blocks of the messages that are still waiting,
   * `carriedOutcomes` the results of the application's tools they called, `settled` the parts before them.
   */
  let carried: ApiBlock[] = []
  let carriedOutcomes = new Map<string, ToolOutcome>()
  let settled = committed
  // A turn that broke off while the API had paused it goes on where it was: what it had shown is shown anew.
  const paused = pausedAnswers(host.get().messages).flatMap((message) => message.content)
  if (paused.length) {
    const again = partsOf(paused)
    carried = paused
    settled = committed.slice(0, Math.max(0, committed.length - again.length))
    committed = [...settled, ...again]
  }
  let usage = start.usage ?? EMPTY_USAGE
  let recovered = false
  /** The model an answer names, by the id it was asked under. */
  const named = (answered: string) => (isSameModel(options.model, answered) ? options.model : answered)
  patch({ state: 'streaming', parts: committed, error: undefined, category: undefined, silent: undefined })

  const shown = (content: readonly ApiBlock[], outcomes?: ReadonlyMap<string, ToolOutcome>) => [...settled, ...partsOf([...carried, ...content], outcomes ? new Map([...carriedOutcomes, ...outcomes]) : carriedOutcomes)]
  const finish = (state: AssistantState, extra: Partial<AssistantItem> = {}, parts: Part[] = committed) =>
    patch({ state, parts: state === 'done' || state === 'truncated' ? parts : cutOff(parts), kept: committed.length, usage, silent: undefined, ...extra }, true)
  /** Stores a finished request: the answer, and the results of its tool calls if it made any. */
  const commit = (content: ApiBlock[], results: ApiBlock[] | null, outcomes?: ReadonlyMap<string, ToolOutcome>, waiting = false) => {
    committed = shown(content, outcomes)
    if (waiting) {
      carried = [...carried, ...content]
      if (outcomes) carriedOutcomes = new Map([...carriedOutcomes, ...outcomes])
    } else {
      carried = []
      carriedOutcomes = new Map()
      settled = committed
    }
    host.update(
      (conversation) => ({
        ...conversation,
        updated: Date.now(),
        messages: [...conversation.messages, { role: 'assistant', content }, ...(results ? [{ role: 'user' as const, content: results }] : [])],
        items: conversation.items.map((entry) => (entry.kind === 'assistant' && entry.id === itemId ? { ...entry, parts: withDecisions(committed, entry.parts), kept: committed.length, usage } : entry)),
      }),
      true,
    )
  }

  for (let round = 0; ; round++) {
    // Stopped between two requests. The conversation may be gone with it, when it was deleted.
    if (signal.aborted) return finish('stopped')
    if (round >= MAX_ROUNDS) return finish('exhausted')
    const conversation = host.get()
    if (!conversation.system || !conversation.tools) return finish('failed', { error: { code: 'bad_request', message: 'The conversation has no instructions.' } })
    // The id travels with the request so that the usage ledger can tell conversations apart; the model never sees it.
    const request: ChatRequest = { ...options, conversation: conversation.id, system: conversation.system, tools: conversation.tools, messages: expand(conversation.messages, conversation.images) }

    let chat: OpenChat
    try {
      chat = await (host.open ?? openChat)(request, signal)
    } catch (error) {
      if (signal.aborted) return finish('stopped')
      // The API ties reasoning blocks to the exact history they were produced in. If it rejects ours for that,
      // the documented way out is to continue without them: done once, and kept that way.
      if (!recovered && error instanceof AssistantError && error.code === 'bad_request' && /thinking/i.test(error.message) && hasThinking(conversation.messages)) {
        recovered = true
        host.update((current) => ({ ...current, messages: withoutThinking(current.messages) }), true)
        round--
        continue
      }
      return finish('failed', { error: toError(error) })
    }

    // The answer so far. The thread is refreshed from it at most every REFRESH_MS, however fast it arrives.
    let arriving: ApiBlock[] = []
    let model = options.model
    let timer: ReturnType<typeof setTimeout> | null = null
    const refresh = () => {
      timer = null
      patch({ parts: shown(arriving), model, silent: thinksSilently(arriving) })
    }
    chat.stream.on('streamEvent', (_event, snapshot) => {
      arriving = snapshot.content as unknown as ApiBlock[]
      model = named(snapshot.model)
      timer ??= setTimeout(refresh, REFRESH_MS)
    })
    const abort = () => chat.stream.abort()
    signal.addEventListener('abort', abort)

    let message: Awaited<ReturnType<OpenChat['stream']['finalMessage']>>
    try {
      message = await chat.stream.finalMessage()
    } catch (error) {
      if (timer) clearTimeout(timer)
      // What arrived stays on screen, but it is not part of the conversation the model sees (see `kept`).
      const partial = shown(arriving)
      if (signal.aborted) return finish('stopped', { model }, partial)
      const reported = chat.failed()
      return finish('failed', { model, error: reported ?? toError(error) }, partial)
    } finally {
      signal.removeEventListener('abort', abort)
    }
    if (timer) clearTimeout(timer)

    model = named(message.model)
    const reason = message.stop_reason as string | null
    const details = message.stop_details as { category?: string | null } | null | undefined
    usage = addUsage(usage, message.usage as ApiUsage, host.priceOf(model), reason === 'refusal' ? { category: details?.category ?? null } : undefined)
    const content = echo(message.content as unknown as ApiBlock[])
    const calls = clientToolCalls(content)
    patch({ model })

    if (reason === 'refusal') {
      // Nothing of a declined answer is kept, and its tools are never run. The question goes too: left in
      // place it would make every later request fail the same way.
      host.update((current) => ({ ...current, messages: dropUnfinishedExchange(current.messages), statedLanguage: null, statedAnswer: null }))
      return finish('declined', { category: details?.category ?? null })
    }

    if (reason === 'pause_turn') {
      // A server-side tool loop paused: the answer so far goes back as it is and the model continues it.
      commit(content, null, undefined, true)
      continue
    }

    if (calls.length && (reason === 'tool_use' || reason === 'max_tokens')) {
      const outcomes = new Map<string, ToolOutcome>()
      for (const call of calls) {
        const id = String(call.id)
        if (reason === 'max_tokens') {
          // The output limit cut the call off: its input is incomplete, so it is not run.
          outcomes.set(id, {
            result: { type: 'tool_result', tool_use_id: id, is_error: true, content: 'This call was cut off by the output limit and was not run. Call the tool again with a shorter input.' },
            ok: false,
            activity: { tool: 'other', name: String(call.name) },
            parts: [],
          })
        } else {
          outcomes.set(id, await runTool({ id, name: String(call.name), input: inputOf(call) }, host))
        }
        // Stopped between two tools: the answer is not stored, so the model never sees a call without a result.
        if (signal.aborted) return finish('stopped', {}, shown(content, outcomes))
        patch({ parts: shown(content, outcomes) })
      }
      commit(content, calls.map((call) => outcomes.get(String(call.id))!.result), outcomes, awaitsServerTool(content))
      continue
    }

    if (!content.length) return finish('failed', { error: { code: 'interrupted', message: 'The model returned an empty answer.' } })
    commit(content, null)
    return finish(reason === 'max_tokens' || reason === 'model_context_window_exceeded' ? 'truncated' : 'done')
  }
}
