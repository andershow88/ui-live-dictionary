// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { expect, it } from 'vitest'
import { CLIENT, describeEndpoints, type Answer, type CallOptions, type Middleware } from '../server/assistant/endpoints.suite.ts'
import { HOST, ORIGIN, SCHEME } from './origin.ts'
import { answer, openAnswers } from './serve.ts'
import type { StaticSite } from './static.ts'

/**
 * The endpoints as the window of the desktop application reaches them: through the application's own protocol
 * (serve.ts and bridge.ts), without a server and without a network. The tests are the ones the local server
 * runs (server/assistant/endpoints.suite.ts), so both ways of delivery promise the same.
 */
let middleware: Middleware
/** The work of the endpoints that goes on after an answer (the note in the usage ledger). */
const working = new Set<Promise<void>>()
const track = (work: Promise<void>) => {
  const settled = work.catch(() => undefined)
  working.add(settled)
  void settled.then(() => working.delete(settled))
}
/** Stands for the files of the application: whatever is not an endpoint is theirs. */
const site: StaticSite = { respond: async () => new Response('the application', { status: 200 }) }

function request(method: string, pathname: string, options: CallOptions = {}): Request {
  const { host = HOST, ...headers } = options.headers ?? {}
  const payload = options.raw ?? (options.body === undefined ? undefined : JSON.stringify(options.body))
  return new Request(`${SCHEME}://${host}${pathname}`, { method, headers: { ...(payload === undefined ? {} : { 'content-type': 'application/json' }), ...headers }, body: payload })
}

async function call(method: string, pathname: string, options: CallOptions = {}): Promise<Answer> {
  const response = await answer(request(method, pathname, options), site, middleware, track)
  const text = await response.text()
  return { status: response.status, headers: Object.fromEntries(response.headers), text, json: () => JSON.parse(text) as unknown }
}

describeEndpoints(
  {
    name: 'the endpoints in the desktop application',
    context: { desktop: { origin: ORIGIN } },
    start: async (assistant) => {
      middleware = assistant
    },
    stop: async () => {
      await Promise.all(working)
    },
    call,
    async hangUp(pathname, headers, payload) {
      const response = await answer(request('POST', pathname, { headers, raw: payload }), site, middleware, track)
      const reader = response.body!.getReader()
      await reader.read()
      // The window stops reading: the stop button, a closed window.
      await reader.cancel()
    },
    // The window has no connection to cut: the page names its request and says that it gave it up (serve.ts).
    async giveUp(pathname, headers, payload) {
      const open = openAnswers()
      const name = randomUUID()
      const reply = answer(request('POST', pathname, { headers: { ...headers, 'x-assistant-request': name }, raw: payload }), site, middleware, track, open)
      // The endpoints have read the request and wait for the model.
      await new Promise((resolve) => setTimeout(resolve, 150))
      expect(open.count()).toBe(1)
      open.hangUp(name)
      // The answer that nobody waits for is empty, and it is over: nothing of it is kept.
      expect((await reply).body).toBeNull()
      expect(open.count()).toBe(0)
    },
    async giveUpAtOnce(pathname, headers, payload) {
      const open = openAnswers()
      const name = randomUUID()
      // The message that the request was given up is the first to arrive; the request follows.
      open.hangUp(name)
      const reply = await answer(request('POST', pathname, { headers: { ...headers, 'x-assistant-request': name }, raw: payload }), site, middleware, track, open)
      // The answer that nobody waits for is empty, and the endpoints are done with the request.
      expect(reply.status).toBe(200)
      expect(reply.body).toBeNull()
      await Promise.all(working)
      expect(open.count()).toBe(0)
    },
    // Another host of the protocol is not the application: nothing exists there, an endpoint least of all.
    foreignHost: 404,
  },
  () => {
    it('leaves every other address to the files of the application', async () => {
      expect((await call('GET', '/patterns')).text).toBe('the application')
      expect((await call('GET', '/assets/index.js')).text).toBe('the application')
    })

    it('has nothing under /api but the assistant', async () => {
      for (const pathname of ['/api', '/api/', '/api/assistantx/status', '/api/other', '/api/assistant/../other']) {
        const reply = await call('GET', pathname, { headers: CLIENT })
        expect(reply.status, pathname).toBe(404)
        expect(reply.text, pathname).not.toBe('the application')
      }
    })

    it('reads a request that carries no length', async () => {
      // The window's requests arrive as streams: the size is counted while reading.
      const reply = await answer(
        new Request(`${ORIGIN}/api/assistant/requests`, {
          method: 'POST',
          headers: { ...CLIENT, 'content-type': 'application/json' },
          body: new ReadableStream<Uint8Array>({
            start(controller) {
              const bytes = new TextEncoder().encode(JSON.stringify({ slug: 'streamed-request', name: 'Streamed Request', language: 'en', markdown: '# Streamed\n\nIn two parts.' }))
              controller.enqueue(bytes.slice(0, 20))
              controller.enqueue(bytes.slice(20))
              controller.close()
            },
          }),
          duplex: 'half',
        } as RequestInit),
        site,
        middleware,
        track,
      )
      expect(reply.status).toBe(201)
    })
  },
)
