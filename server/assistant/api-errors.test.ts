// @vitest-environment node
import os from 'node:os'
import path from 'node:path'
import Anthropic from '@anthropic-ai/sdk'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AssistantRequest, AssistantResponse } from './guard.ts'
import { createAssistantMiddleware, type AssistantContext } from './handler.ts'
import { memoryModels } from './models.ts'
import { memoryLedgers } from './usage.ts'

/*
 * What the endpoints make of the errors of the API, and what they give the SDK. The error classes are the SDK's own;
 * the client is a stand-in that notes its options and sends nothing.
 */
const sdk = vi.hoisted(() => ({ clients: [] as Array<Record<string, unknown>>, error: null as unknown, started: false }))

vi.mock('@anthropic-ai/sdk', async (original) => {
  const actual = await original<typeof import('@anthropic-ai/sdk')>()
  class StandIn {
    static sendsNothing = true
    constructor(options: Record<string, unknown>) {
      sdk.clients.push(options)
    }
    models = { list: async () => Promise.reject(sdk.error as Error) }
    beta = {
      messages: {
        stream: () => ({
          abort: () => undefined,
          async *[Symbol.asyncIterator]() {
            if (sdk.started) yield { type: 'message_start', message: { model: 'claude-opus-5-6', usage: { input_tokens: 12, output_tokens: 1 } } }
            throw sdk.error
          },
        }),
      },
    }
  }
  // The error classes hang on the client's class or on the class it is made from.
  for (let from: object | null = actual.default; from && from !== Function.prototype; from = Object.getPrototypeOf(from) as object | null)
    for (const name of Object.getOwnPropertyNames(from)) if (name.endsWith('Error') && !(name in StandIn)) Object.assign(StandIn, { [name]: (from as Record<string, unknown>)[name] })
  return { ...actual, default: StandIn }
})

vi.mock('./credentials.ts', async (original) => ({
  ...(await original<typeof import('./credentials.ts')>()),
  resolveKey: async () => ({ key: 'a-text-that-is-no-key', source: 'file', location: null }),
}))

/** The errors as the SDK builds them: with a status before the answer, without one inside the stream. */
const failure = (status: number | undefined, type: string, message = 'What the API says.') => {
  const body = { type: 'error', error: { type, message } }
  return status === undefined ? new (Anthropic.APIError as unknown as new (...args: unknown[]) => Error)(undefined, body, undefined, undefined, type) : (Anthropic.APIError as unknown as { generate: (...args: unknown[]) => Error }).generate(status, body, undefined, new Headers({ 'request-id': 'req_1' }))
}

describe('an error of the API', () => {
  let ledgers: ReturnType<typeof memoryLedgers>
  let middleware: ReturnType<typeof createAssistantMiddleware>
  const environment = { url: process.env.ANTHROPIC_BASE_URL, token: process.env.ANTHROPIC_AUTH_TOKEN, key: process.env.ANTHROPIC_API_KEY }
  beforeAll(() => {
    expect((Anthropic as unknown as { sendsNothing?: boolean }).sendsNothing, 'the client is the stand-in').toBe(true)
    delete process.env.ANTHROPIC_API_KEY
    // What other tools on the computer may be set up with.
    process.env.ANTHROPIC_BASE_URL = 'https://proxy.invalid'
    process.env.ANTHROPIC_AUTH_TOKEN = 'the-token-of-another-tool'
  })
  afterAll(() => {
    for (const [name, value] of [['ANTHROPIC_BASE_URL', environment.url], ['ANTHROPIC_AUTH_TOKEN', environment.token], ['ANTHROPIC_API_KEY', environment.key]] as const) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  })
  beforeEach(() => {
    Object.assign(sdk, { clients: [], error: null, started: false })
    ledgers = memoryLedgers()
    const nowhere = path.join(os.tmpdir(), 'uld-api-errors-never-made')
    const context: AssistantContext = { root: nowhere, requestsDirectory: nowhere, envFile: undefined, configDirectory: nowhere, mock: false, ledger: ledgers, models: () => memoryModels() }
    middleware = createAssistantMiddleware(() => context)
  })

  async function ask(method: string, url: string, body?: unknown) {
    const answer = { status: 200, text: '' }
    const request: AssistantRequest = {
      method,
      url: `/api/assistant${url}`,
      headers: { host: '127.0.0.1:5317', 'content-type': 'application/json', 'x-assistant-client': 'ui-live-dictionary' },
      socket: { remoteAddress: '127.0.0.1' },
      async *[Symbol.asyncIterator]() {
        yield Buffer.from(JSON.stringify(body ?? {}))
      },
    }
    const response = {
      get statusCode() {
        return answer.status
      },
      set statusCode(status: number) {
        answer.status = status
      },
      setHeader: () => undefined,
      write: (chunk: string) => void (answer.text += chunk),
      end: (chunk?: string) => void (answer.text += chunk ?? ''),
      on: () => undefined,
      headersSent: false,
      destroyed: false,
    } as unknown as AssistantResponse
    await middleware(request, response, () => {
      throw new Error('The request is for the assistant.')
    })
    return { status: answer.status, last: JSON.parse(answer.text.trim().split('\n').at(-1)!) as { type?: string; error?: { code: string; message: string } } }
  }
  const chat = { model: 'claude-opus-5-6', effort: 'high', showThinking: false, fallback: false, system: 'Instructions.', tools: [], messages: [{ role: 'user', content: [{ type: 'text', text: 'Hello' }] }] }

  it('before the answer is named by its status', async () => {
    for (const [status, type, code] of [[404, 'not_found_error', 'unknown_model'], [402, 'billing_error', 'billing'], [429, 'rate_limit_error', 'rate_limited'], [529, 'overloaded_error', 'overloaded'], [400, 'invalid_request_error', 'bad_request'], [401, 'authentication_error', 'invalid_key'], [500, 'api_error', 'server']] as const) {
      sdk.error = failure(status, type)
      const answer = await ask('POST', '/chat', chat)
      expect(answer.last.error?.code, type).toBe(code)
      expect(answer.status, type).toBeGreaterThanOrEqual(400)
    }
  })

  it('in the middle of the answer is named by its type, for the reader and in the statistics', async () => {
    sdk.started = true
    for (const [type, code] of [['overloaded_error', 'overloaded'], ['rate_limit_error', 'rate_limited'], ['billing_error', 'billing'], ['invalid_request_error', 'bad_request'], ['api_error', 'server'], ['an_error_nobody_knows', 'server']] as const) {
      sdk.error = failure(undefined, type)
      const answer = await ask('POST', '/chat', chat)
      expect(answer.status, type).toBe(200)
      expect(answer.last, type).toMatchObject({ type: 'assistant_error', error: { code } })
      expect((await ledgers('').read()).at(-1), type).toMatchObject({ outcome: 'failed', error: code })
    }
  })

  it('is met with a client that knows one address and one key, whatever the environment says', async () => {
    sdk.error = failure(401, 'authentication_error')
    await ask('POST', '/chat', chat)
    await ask('POST', '/test')
    await ask('GET', '/models/available')
    expect(sdk.clients).toHaveLength(3)
    for (const options of sdk.clients) expect(options).toMatchObject({ apiKey: 'a-text-that-is-no-key', authToken: null, baseURL: 'https://api.anthropic.com' })
    // The questions of the settings do not keep anybody waiting for minutes.
    for (const options of sdk.clients.slice(1)) expect(options.timeout).toBeLessThanOrEqual(30_000)
  })
})
