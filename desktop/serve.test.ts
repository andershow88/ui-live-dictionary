// @vitest-environment node
import { describe, expect, it } from 'vitest'
import type { AssistantMiddleware } from './bridge.ts'
import { answer, openAnswers } from './serve.ts'
import type { PageRequest, StaticSite } from './static.ts'

const CLIENT = { 'x-assistant-client': 'ui-live-dictionary' }

/** Notes what it is asked for. */
function recording() {
  const pages: PageRequest[] = []
  const endpoints: string[] = []
  const site: StaticSite = {
    respond: async (request) => {
      pages.push(request)
      return new Response('a file', { status: 200 })
    },
  }
  const assistant: AssistantMiddleware = (request, response, next) => {
    endpoints.push(`${request.method} ${request.url}`)
    if (request.url?.startsWith('/api/assistant/known')) return void response.end('an endpoint')
    next()
  }
  return { pages, endpoints, site, assistant }
}

describe('what the window can ask for', () => {
  it('is the files of the application', async () => {
    const { pages, endpoints, site, assistant } = recording()
    const reply = await answer(new Request('ui-live-dictionary://app/assets/index.js?v=1'), site, assistant)
    expect(await reply.text()).toBe('a file')
    expect(pages).toEqual([{ method: 'GET', pathname: '/assets/index.js', navigation: false }])
    expect(endpoints).toEqual([])
  })

  it('is the endpoints of the assistant', async () => {
    const { pages, endpoints, site, assistant } = recording()
    expect(await (await answer(new Request('ui-live-dictionary://app/api/assistant/known?x=1', { headers: CLIENT }), site, assistant)).text()).toBe('an endpoint')
    // What the endpoints do not know is not found; it never becomes a file of the application.
    expect((await answer(new Request('ui-live-dictionary://app/api/assistant/unknown', { headers: CLIENT }), site, assistant)).status).toBe(404)
    expect(endpoints).toEqual(['GET /api/assistant/known?x=1', 'GET /api/assistant/unknown'])
    expect(pages).toEqual([])
  })

  it('is nothing else under /api, and nothing at another host', async () => {
    const { pages, endpoints, site, assistant } = recording()
    for (const address of ['ui-live-dictionary://app/api', 'ui-live-dictionary://app/api/', 'ui-live-dictionary://app/api/other', 'ui-live-dictionary://app/api/assistantx', 'ui-live-dictionary://other/', 'ui-live-dictionary://other/api/assistant/known', 'ui-live-dictionary://app.evil.example/patterns', 'ui-live-dictionary://app:8080/patterns']) {
      const reply = await answer(new Request(address, { headers: CLIENT }), site, assistant)
      expect(reply.status, address).toBe(404)
      expect(reply.headers.get('cache-control'), address).toBe('no-store')
    }
    expect(endpoints).toEqual([])
    expect(pages).toEqual([])
  })

  it('answers with an error, and nothing of it, when the endpoints fail', async () => {
    const { site } = recording()
    const reply = await answer(new Request('ui-live-dictionary://app/api/assistant/known', { headers: CLIENT }), site, () => {
      throw new Error('a secret detail')
    })
    expect(reply.status).toBe(500)
    expect(await reply.text()).not.toContain('secret')
  })

  it('hands the work of the endpoints on', async () => {
    const { site } = recording()
    const work: Promise<void>[] = []
    await answer(new Request('ui-live-dictionary://app/api/assistant/known', { headers: CLIENT }), site, async (_request, response) => void response.end('done'), (running) => work.push(running))
    expect(work).toHaveLength(1)
  })
})

describe('a request for a page', () => {
  const asked = async (headers: Record<string, string>) => {
    const { pages, site, assistant } = recording()
    await answer(new Request('ui-live-dictionary://app/patterns/tooltip', { headers }), site, assistant)
    return pages[0].navigation
  }

  it('is told from a request for a script, a font or data', async () => {
    // What the window sends through its own protocol: no Sec-Fetch headers, only what it accepts.
    expect(await asked({ accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8' })).toBe(true)
    expect(await asked({ accept: '*/*' })).toBe(false)
    expect(await asked({ accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8' })).toBe(false)
    expect(await asked({})).toBe(false)
  })

  it('goes by what the browser engine says about the request, where it says it', async () => {
    expect(await asked({ 'sec-fetch-mode': 'navigate', accept: '*/*' })).toBe(true)
    expect(await asked({ 'sec-fetch-mode': 'cors', accept: 'text/html' })).toBe(false)
    expect(await asked({ 'sec-fetch-mode': 'no-cors', 'sec-fetch-dest': 'document' })).toBe(false)
    expect(await asked({ 'sec-fetch-dest': 'document', accept: '*/*' })).toBe(true)
    expect(await asked({ 'sec-fetch-dest': 'script', accept: 'text/html' })).toBe(false)
  })
})

describe('the answers of the assistant that are still open', () => {
  const NAME = '0b1c2d3e-0000-4000-8000-000000000000'
  const OTHER = '0b1c2d3e-0000-4000-8000-000000000001'
  const chat = (name?: string) => new Request('ui-live-dictionary://app/api/assistant/chat', { method: 'POST', body: '{}', headers: { ...CLIENT, ...(name === undefined ? {} : { 'x-assistant-request': name }) } })

  /** Endpoints that wait, as the chat endpoint waits for the model, and note every request whose answer nobody wants any more. */
  function waiting() {
    const closed: string[] = []
    const work: Promise<void>[] = []
    const assistant: AssistantMiddleware = async (request, response) => {
      const name = String(request.headers['x-assistant-request'] ?? 'unnamed')
      await new Promise<void>((resolve) => response.on('close', resolve))
      closed.push(name)
      response.end()
    }
    return { closed, work, assistant, track: (running: Promise<void>) => void work.push(running) }
  }

  it('are hung up one by one, by the name the page gave its request', async () => {
    const { site } = recording()
    const { closed, work, assistant, track } = waiting()
    const open = openAnswers()
    const first = answer(chat(NAME), site, assistant, track, open)
    const second = answer(chat(OTHER), site, assistant, track, open)
    const unnamed = answer(chat(), site, assistant, track, open)
    await Promise.resolve()
    expect(open.count()).toBe(3)

    // A name nobody has, and something that is not a name.
    open.hangUp('0b1c2d3e-0000-4000-8000-00000000000f')
    open.hangUp('')
    expect(closed).toEqual([])

    open.hangUp(NAME)
    expect((await first).status).toBe(200)
    await work[0]
    expect(closed).toEqual([NAME])
    expect(open.count()).toBe(2)

    // Without a name: every one of them (the window is gone).
    open.hangUp()
    await Promise.all([second, unnamed, ...work])
    expect(closed.sort()).toEqual([NAME, OTHER, 'unnamed'].sort())
    expect(open.count()).toBe(0)
  })

  it('are forgotten when they are over', async () => {
    const { site, assistant } = recording()
    const open = openAnswers()
    expect(await (await answer(new Request('ui-live-dictionary://app/api/assistant/known', { headers: { ...CLIENT, 'x-assistant-request': NAME } }), site, assistant, undefined, open)).text()).toBe('an endpoint')
    expect((await answer(new Request('ui-live-dictionary://app/api/assistant/unknown', { headers: CLIENT }), site, assistant, undefined, open)).status).toBe(404)
    expect(open.count()).toBe(0)
    // A file of the application is no answer of the assistant.
    await answer(new Request('ui-live-dictionary://app/assets/index.js'), site, assistant, undefined, open)
    expect(open.count()).toBe(0)
  })

  it('go by a name that is a name: anything else is no name at all', async () => {
    const { site } = recording()
    const { closed, work, assistant, track } = waiting()
    const open = openAnswers()
    const odd = '../../etc'
    const reply = answer(chat(odd), site, assistant, track, open)
    await Promise.resolve()
    open.hangUp(odd)
    expect(closed).toEqual([])
    open.hangUp()
    await reply
    await Promise.all(work)
    expect(closed).toEqual([odd])
  })

  it('can be hung up later, as they were at one moment: what was asked after it stays', async () => {
    const { site } = recording()
    const { closed, work, assistant, track } = waiting()
    const open = openAnswers()
    const before = answer(chat(NAME), site, assistant, track, open)
    await Promise.resolve()
    // A page is about to be replaced…
    const ofThatPage = open.present()
    // …and the next page asks for something of its own.
    const after = answer(chat(OTHER), site, assistant, track, open)
    await Promise.resolve()
    ofThatPage()
    await before
    await work[0]
    expect(closed).toEqual([NAME])
    expect(open.count()).toBe(1)
    // Called again, it finds nothing left of that moment.
    ofThatPage()
    expect(open.count()).toBe(1)
    open.hangUp()
    await after
    await Promise.all(work)
  })
})
