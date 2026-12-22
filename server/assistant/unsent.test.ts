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
 * The chat without test mode, as far as a test may go: where the request would leave for the API. The SDK is
 * replaced by a stand-in that notes what it is asked to send and sends nothing, and the key is looked up nowhere:
 * it is a text that is no key. Nothing here can reach the API or a file of the person who runs the tests.
 */
const sdk = vi.hoisted(() => ({
  /** What the endpoints asked the SDK to send. */
  sent: [] as Array<{ key: unknown; model: unknown }>,
  aborted: 0,
  /** true: the model lets the answer wait until the request is stopped. */
  waits: false,
}))
const lookup = vi.hoisted(() => ({ during: (): void => undefined }))

vi.mock('@anthropic-ai/sdk', () => {
  class APIError extends Error {}
  class Anthropic {
    static APIError = APIError
    /** Tells the stand-in from the SDK. */
    static sendsNothing = true
    readonly key: unknown
    constructor(options: { apiKey?: unknown }) {
      this.key = options.apiKey
    }
    beta = {
      messages: {
        stream: (params: { model: unknown }) => {
          sdk.sent.push({ key: this.key, model: params.model })
          let release = (): void => undefined
          return {
            abort() {
              sdk.aborted += 1
              release()
            },
            async *[Symbol.asyncIterator]() {
              if (sdk.waits) {
                await new Promise<void>((resolve) => {
                  release = resolve
                })
                return
              }
              yield { type: 'message_start', message: { model: params.model, usage: { input_tokens: 12, output_tokens: 1 } } }
              yield { type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 5 } }
              yield { type: 'message_stop' }
            },
          }
        },
      },
    }
  }
  for (const kind of ['AuthenticationError', 'PermissionDeniedError', 'RateLimitError', 'BadRequestError', 'NotFoundError', 'APIConnectionError', 'APIUserAbortError']) {
    Object.assign(Anthropic, { [kind]: class extends APIError {} })
  }
  return { default: Anthropic }
})

vi.mock('./credentials.ts', async (original) => ({
  ...(await original<typeof import('./credentials.ts')>()),
  resolveKey: async () => {
    await Promise.resolve()
    lookup.during()
    return { key: 'a-text-that-is-no-key', source: 'file', location: null }
  },
}))

const chat = {
  model: 'claude-fable-5-2',
  effort: 'high',
  showThinking: false,
  fallback: false,
  system: 'You are the assistant of a pattern library.',
  tools: [],
  messages: [{ role: 'user', content: [{ type: 'text', text: 'Hello' }] }],
}

/** A request of the application on this computer. `read` is called when the endpoints have read all of it. */
function request(read: () => void = () => undefined): AssistantRequest {
  return {
    method: 'POST',
    url: '/api/assistant/chat',
    headers: { host: '127.0.0.1:5317', 'content-type': 'application/json', 'x-assistant-client': 'ui-live-dictionary' },
    socket: { remoteAddress: '127.0.0.1' },
    async *[Symbol.asyncIterator]() {
      yield Buffer.from(JSON.stringify(chat))
      read()
    },
  }
}

/** An answer, and the one who waits for it: `giveUp()` is the connection that is cut. */
function answer() {
  const listeners: Array<() => void> = []
  const state = { destroyed: false, ended: false, written: [] as string[] }
  const response: AssistantResponse = {
    statusCode: 200,
    setHeader: () => undefined,
    write: (chunk) => void state.written.push(chunk),
    end: (chunk) => {
      if (chunk !== undefined) state.written.push(chunk)
      state.ended = true
    },
    on: (_event, listener) => void listeners.push(listener),
    get headersSent() {
      return state.written.length > 0
    },
    get destroyed() {
      return state.destroyed
    },
  }
  return {
    response,
    state,
    giveUp: () => {
      state.destroyed = true
      for (const listener of listeners.splice(0)) listener()
    },
  }
}

describe('a request on its way to the API', () => {
  let ledgers: ReturnType<typeof memoryLedgers>
  let middleware: ReturnType<typeof createAssistantMiddleware>
  const records = () => ledgers('').read()
  const unexpected = () => {
    throw new Error('The request is for the assistant.')
  }

  const environment = process.env.ANTHROPIC_API_KEY
  beforeAll(() => {
    // Should the stand-ins above ever fail to take the place of the SDK and of the key lookup, nothing may leave:
    // every test here stops, and no key of the person who runs the tests is within reach.
    expect((Anthropic as unknown as { sendsNothing?: boolean }).sendsNothing, 'the SDK is replaced by its stand-in').toBe(true)
    delete process.env.ANTHROPIC_API_KEY
  })
  afterAll(() => {
    if (environment !== undefined) process.env.ANTHROPIC_API_KEY = environment
  })

  beforeEach(() => {
    sdk.sent.length = 0
    sdk.aborted = 0
    sdk.waits = false
    lookup.during = () => undefined
    ledgers = memoryLedgers()
    // No folder of this context exists, and none is read: the key comes from the stand-in above.
    const nowhere = path.join(os.tmpdir(), 'uld-unsent-never-made')
    const context: AssistantContext = { root: nowhere, requestsDirectory: nowhere, envFile: undefined, configDirectory: nowhere, mock: false, ledger: ledgers, models: () => memoryModels() }
    middleware = createAssistantMiddleware(() => context)
  })

  it('is sent once, with the key that was looked up, and noted with its numbers', async () => {
    const { response, state } = answer()
    await middleware(request(), response, unexpected)
    expect(sdk.sent).toEqual([{ key: 'a-text-that-is-no-key', model: 'claude-fable-5-2' }])
    expect(state.ended).toBe(true)
    expect(state.written.map((line) => (JSON.parse(line) as { type: string }).type)).toEqual(['message_start', 'message_delta', 'message_stop'])
    expect(await records()).toMatchObject([{ outcome: 'ok', input: 12, output: 5 }])
    expect(sdk.aborted).toBe(0)
  })

  it('is not sent and not noted when it is given up while it is still read', async () => {
    const waiting = answer()
    await middleware(request(waiting.giveUp), waiting.response, unexpected)
    expect(sdk.sent).toEqual([])
    expect(await records()).toEqual([])
    // The answer is over, and it is empty.
    expect(waiting.state).toMatchObject({ ended: true, written: [] })
  })

  it('is not sent and not noted when it is given up while the key is looked up', async () => {
    const waiting = answer()
    lookup.during = waiting.giveUp
    await middleware(request(), waiting.response, unexpected)
    expect(sdk.sent).toEqual([])
    expect(await records()).toEqual([])
    expect(waiting.state).toMatchObject({ ended: true, written: [] })
  })

  it('is stopped, and noted as stopped without numbers, when it is given up once it is on its way', async () => {
    sdk.waits = true
    const waiting = answer()
    const work = middleware(request(), waiting.response, unexpected)
    await vi.waitFor(() => expect(sdk.sent).toHaveLength(1))
    expect(await records()).toEqual([])
    waiting.giveUp()
    await work
    expect(sdk.aborted).toBe(1)
    expect(sdk.sent).toHaveLength(1)
    expect(await records()).toMatchObject([{ outcome: 'stopped', input: 0, output: 0, partial: true }])
    expect(waiting.state).toMatchObject({ ended: true, written: [] })
  })
})
