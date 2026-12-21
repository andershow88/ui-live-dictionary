import { afterEach, describe, expect, it, vi } from 'vitest'
import type { DesktopApp } from '@/lib/desktop-app'
import { openChat } from './chat'
import { REQUEST_HEADER, REQUEST_ID_PATTERN, type ChatRequest } from './protocol'

/** The application around the window, or null in a browser: each test says which. */
const around = vi.hoisted(() => ({ app: null as unknown }))
vi.mock('@/lib/desktop-app', () => ({
  get desktopApp() {
    return around.app
  },
}))

/** The desktop application as the page sees it. It notes the requests the page says it gave up. */
function inApp(): string[] {
  const givenUp: string[] = []
  const app: DesktopApp = {
    platform: 'mac',
    build: null,
    setAppearance() {},
    onCommand: () => () => {},
    onFullScreen: () => () => {},
    requestGivenUp: (id) => void givenUp.push(id),
    settings: { get: vi.fn(), chooseKeyFile: vi.fn(), clearKeyFile: vi.fn(), chooseProjectFolder: vi.fn(), clearProjectFolder: vi.fn(), showRequestsFolder: vi.fn() },
  }
  around.app = app
  return givenUp
}

const REQUEST: ChatRequest = { model: 'claude-fable-5-2', effort: 'high', showThinking: false, fallback: true, system: 'You are the assistant of a pattern library.', tools: [], messages: [{ role: 'user', content: [{ type: 'text', text: 'Hello' }] }] }

/** A short answer in the format the server relays: one event of the Messages API per line. */
const EVENTS = [
  { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-fable-5-2', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 3, output_tokens: 0 } } },
  { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
  { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Hello.' } },
  { type: 'content_block_stop', index: 0 },
  { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 2 } },
  { type: 'message_stop' },
]
const answered = () => new Response(EVENTS.map((event) => `${JSON.stringify(event)}\n`).join(''), { status: 200, headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' } })

/** Stands for the server: it notes what it is asked and answers when the test says so. */
function server() {
  const asked: Array<{ url: string; headers: Record<string, string> }> = []
  let answer: (() => void) | null = null
  vi.stubGlobal('fetch', (url: string, init: RequestInit = {}) => {
    asked.push({ url, headers: { ...(init.headers as Record<string, string>) } })
    return new Promise<Response>((resolve, reject) => {
      const signal = init.signal
      const stopped = () => reject(new DOMException('The request was given up.', 'AbortError'))
      if (signal?.aborted) return stopped()
      signal?.addEventListener('abort', stopped, { once: true })
      answer = () => resolve(answered())
    })
  })
  return { asked, answer: () => answer?.() }
}

afterEach(() => {
  around.app = null
  vi.unstubAllGlobals()
})

describe('a request of a turn', () => {
  it('names nothing and reports nothing in a browser: the server hears the connection close', async () => {
    const { asked, answer } = server()
    const stop = new AbortController()
    const opening = openChat(REQUEST, stop.signal)
    expect(asked).toHaveLength(1)
    expect(asked[0].url).toBe('/api/assistant/chat')
    expect(Object.keys(asked[0].headers).map((name) => name.toLowerCase())).not.toContain(REQUEST_HEADER)
    answer()
    const chat = await opening
    expect((await chat.stream.finalMessage()).content).toEqual([expect.objectContaining({ type: 'text', text: 'Hello.' })])
  })

  it('carries a name of its own in the desktop application', async () => {
    inApp()
    const { asked, answer } = server()
    const first = openChat(REQUEST, new AbortController().signal)
    answer()
    await first
    const second = openChat(REQUEST, new AbortController().signal)
    answer()
    await second
    const names = asked.map((request) => request.headers[REQUEST_HEADER])
    for (const name of names) expect(name).toMatch(REQUEST_ID_PATTERN)
    expect(names[0]).not.toBe(names[1])
    // The headers every request to the assistant carries are still there.
    expect(asked[0].headers['x-assistant-client']).toBe('ui-live-dictionary')
    expect(asked[0].headers['Content-Type']).toBe('application/json')
  })

  it('tells the desktop application when it is given up before its answer has begun', async () => {
    const givenUp = inApp()
    const { asked } = server()
    const stop = new AbortController()
    const opening = openChat(REQUEST, stop.signal)
    expect(givenUp).toEqual([])
    // The person presses Stop while the model has not begun to answer.
    stop.abort()
    await expect(opening).rejects.toMatchObject({ name: 'AbortError' })
    expect(givenUp).toEqual([asked[0].headers[REQUEST_HEADER]])
  })

  it('says nothing once the answer has begun: letting go of an answer is heard by itself', async () => {
    const givenUp = inApp()
    const { answer } = server()
    const stop = new AbortController()
    const opening = openChat(REQUEST, stop.signal)
    answer()
    await opening
    stop.abort()
    expect(givenUp).toEqual([])
  })

  it('says nothing about a request that was never sent', async () => {
    const givenUp = inApp()
    server()
    const stop = new AbortController()
    stop.abort()
    await expect(openChat(REQUEST, stop.signal)).rejects.toMatchObject({ name: 'AbortError' })
    expect(givenUp).toEqual([])
  })
})
