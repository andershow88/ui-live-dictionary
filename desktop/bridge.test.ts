// @vitest-environment node
import { describe, expect, it } from 'vitest'
import type { AssistantRequest, AssistantResponse } from '../server/assistant/guard.ts'
import { passToAssistant, type AssistantMiddleware } from './bridge.ts'

const ADDRESS = 'ui-live-dictionary://app/api/assistant/chat?after=3'
const get = () => new Request(ADDRESS)
const decode = (bytes: Uint8Array | undefined) => new TextDecoder().decode(bytes)

async function bodyOf(request: AssistantRequest): Promise<string> {
  const chunks: Buffer[] = []
  for await (const chunk of request) chunks.push(chunk as Buffer)
  return Buffer.concat(chunks).toString('utf8')
}

/** A promise and the function that resolves it. */
function gate(): { opened: Promise<void>; open: () => void } {
  let open!: () => void
  const opened = new Promise<void>((resolve) => {
    open = resolve
  })
  return { opened, open }
}

describe('what the endpoints get of a request', () => {
  it('is the method, the path with its query, the headers in lower case, and the host that was asked', async () => {
    let seen: AssistantRequest | undefined
    await passToAssistant(
      (request, answer) => {
        seen = request
        answer.end('ok')
      },
      // A page cannot name another host than the one it asks; if it could, the address would still win.
      new Request(ADDRESS, { method: 'POST', headers: { 'X-Assistant-Client': 'ui-live-dictionary', Host: 'evil.example', 'Content-Type': 'application/json' }, body: '{}' }),
    )
    expect(seen?.method).toBe('POST')
    expect(seen?.url).toBe('/api/assistant/chat?after=3')
    expect(seen?.headers).toMatchObject({ 'x-assistant-client': 'ui-live-dictionary', 'content-type': 'application/json', host: 'app' })
    // No network: there is no address the request came from.
    expect(seen?.socket).toEqual({})
  })

  it('is the body, piece by piece', async () => {
    const pieces = ['{"text":"Grüße, ', '€uro"', '}']
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const piece of pieces) controller.enqueue(new TextEncoder().encode(piece))
        controller.close()
      },
    })
    let read = ''
    await passToAssistant(
      async (request, answer) => {
        read = await bodyOf(request)
        answer.end('ok')
      },
      new Request(ADDRESS, { method: 'POST', body, duplex: 'half' } as RequestInit),
    )
    expect(read).toBe(pieces.join(''))
  })

  it('is no body where the request has none', async () => {
    let read = 'unread'
    await passToAssistant(async (request, answer) => {
      read = await bodyOf(request)
      answer.end('ok')
    }, get())
    expect(read).toBe('')
  })

  it('stops the sender when the endpoints stop reading', async () => {
    let cancelled = false
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(new Uint8Array(1024))
      },
      cancel() {
        cancelled = true
      },
    })
    await passToAssistant(
      async (request, answer) => {
        let size = 0
        for await (const chunk of request) {
          size += (chunk as Buffer).length
          // As a body beyond the limit is refused: without reading the rest.
          if (size > 4096) break
        }
        answer.statusCode = 413
        answer.end('too large')
      },
      new Request(ADDRESS, { method: 'POST', body, duplex: 'half' } as RequestInit),
    )
    expect(cancelled).toBe(true)
  })
})

describe('what the window gets of an answer', () => {
  it('is the status and the headers that are set when the first thing is written', async () => {
    let sent: boolean[] = []
    const response = await passToAssistant((_request, answer) => {
      sent = [answer.headersSent]
      answer.statusCode = 201
      answer.setHeader('Content-Type', 'application/json; charset=utf-8')
      answer.setHeader('Cache-Control', 'no-store')
      // Setting a header again replaces it, whatever its spelling.
      answer.setHeader('cache-control', 'no-cache')
      answer.end('{"ok":true}')
      sent.push(answer.headersSent)
    }, get())
    expect(response?.status).toBe(201)
    expect(response?.headers.get('content-type')).toBe('application/json; charset=utf-8')
    expect(response?.headers.get('cache-control')).toBe('no-cache')
    expect(await response?.text()).toBe('{"ok":true}')
    expect(sent).toEqual([false, true])
  })

  it('arrives while it is written', async () => {
    const second = gate()
    const response = await passToAssistant(async (_request, answer) => {
      answer.setHeader('Content-Type', 'application/x-ndjson')
      answer.write('{"n":1}\n')
      await second.opened
      answer.write('{"n":2,"text":"Grüße"}\n')
      answer.end()
    }, get())
    const reader = response!.body!.getReader()
    // The first line is there although the answer is not over.
    expect(decode((await reader.read()).value)).toBe('{"n":1}\n')
    second.open()
    expect(decode((await reader.read()).value)).toBe('{"n":2,"text":"Grüße"}\n')
    expect((await reader.read()).done).toBe(true)
  })

  it('tells the endpoints once when it is over', async () => {
    let closed = 0
    let outgoing: AssistantResponse | undefined
    const response = await passToAssistant((_request, answer) => {
      outgoing = answer
      answer.on('close', () => (closed += 1))
      answer.write('a')
      answer.end('b')
      // Ending twice is harmless.
      answer.end()
    }, get())
    expect(await response?.text()).toBe('ab')
    expect(closed).toBe(1)
    expect(outgoing?.destroyed).toBe(false)
  })

  it('tells the endpoints when the window stops listening, and drops what is written after that', async () => {
    const stopped = gate()
    const more = gate()
    let closed = 0
    let outgoing: AssistantResponse | undefined
    let failure: unknown = null
    const work: Promise<void>[] = []
    const response = await passToAssistant(
      async (_request, answer) => {
        outgoing = answer
        answer.on('close', () => {
          closed += 1
          stopped.open()
        })
        answer.write('first')
        await more.opened
        try {
          answer.write('second')
          answer.end('third')
        } catch (error) {
          failure = error
        }
      },
      get(),
      (running) => work.push(running),
    )
    const reader = response!.body!.getReader()
    expect(decode((await reader.read()).value)).toBe('first')
    expect(outgoing?.destroyed).toBe(false)
    // The stop button, or a closed window.
    await reader.cancel()
    await stopped.opened
    expect(outgoing?.destroyed).toBe(true)
    expect(closed).toBe(1)
    more.open()
    await Promise.all(work)
    expect(failure).toBeNull()
    expect(closed).toBe(1)
  })

  it('does not wait for the work that follows the answer, and hands that work on', async () => {
    const later = gate()
    let noted = false
    const work: Promise<void>[] = []
    const response = await passToAssistant(
      async (_request, answer) => {
        answer.end('the answer')
        // The note in the usage ledger is written after the answer.
        await later.opened
        noted = true
      },
      get(),
      (running) => work.push(running),
    )
    expect(await response?.text()).toBe('the answer')
    expect(noted).toBe(false)
    expect(work).toHaveLength(1)
    later.open()
    await work[0]
    expect(noted).toBe(true)
  })
})

describe('a request the endpoints do not answer', () => {
  it('is passed on when it is not theirs', async () => {
    const work: Promise<void>[] = []
    expect(await passToAssistant((_request, _answer, next) => next(), get(), (running) => work.push(running))).toBeNull()
    expect(work).toEqual([])
  })

  it('fails when they fail, however they do it', async () => {
    const failing: AssistantMiddleware[] = [
      (_request, _answer, next) => next(new Error('handed on')),
      (_request, _answer, next) => next('not an error'),
      () => {
        throw new Error('thrown')
      },
      async () => {
        throw new Error('rejected')
      },
      // Over without an answer and without passing the request on.
      async () => undefined,
    ]
    for (const middleware of failing) await expect(passToAssistant(middleware, get())).rejects.toBeInstanceOf(Error)
  })

  it('still answers when the work fails after the answer', async () => {
    const response = await passToAssistant(async (_request, answer) => {
      answer.end('answered')
      throw new Error('afterwards')
    }, get())
    expect(await response?.text()).toBe('answered')
  })
})

describe('an answer that nobody waits for any more', () => {
  it('is heard by the endpoints before the answer has begun, and what they write then goes nowhere', async () => {
    const stopped = gate()
    let outgoing: AssistantResponse | undefined
    let hangUp: (() => void) | undefined
    let closed = 0
    let over = 0
    const work: Promise<void>[] = []
    const answered = passToAssistant(
      async (_request, answer) => {
        outgoing = answer
        answer.on('close', () => {
          closed += 1
          stopped.open()
        })
        // As the chat endpoint: it waits for the model before it writes anything.
        await stopped.opened
        answer.write('{"late":true}\n')
        answer.end()
      },
      get(),
      (running) => work.push(running),
      (stop) => {
        hangUp = stop
        return () => (over += 1)
      },
    )
    expect(outgoing?.headersSent).toBe(false)
    expect(outgoing?.destroyed).toBe(false)
    expect(over).toBe(0)
    // The person pressed Stop, the window was closed, or the application quits.
    hangUp!()
    const response = await answered
    await Promise.all(work)
    expect(closed).toBe(1)
    expect(outgoing?.destroyed).toBe(true)
    expect(response?.status).toBe(200)
    expect(response?.body).toBeNull()
    expect(over).toBe(1)
    // Said twice, it is heard once.
    hangUp!()
    expect(closed).toBe(1)
    expect(over).toBe(1)
  })

  it('is heard while the answer is written: the answer ends there', async () => {
    const stopped = gate()
    let hangUp: (() => void) | undefined
    let outgoing: AssistantResponse | undefined
    const work: Promise<void>[] = []
    const response = await passToAssistant(
      async (_request, answer) => {
        outgoing = answer
        answer.on('close', () => stopped.open())
        answer.write('first')
        await stopped.opened
        answer.write('second')
        answer.end()
      },
      get(),
      (running) => work.push(running),
      (stop) => {
        hangUp = stop
        return () => undefined
      },
    )
    const reader = response!.body!.getReader()
    expect(decode((await reader.read()).value)).toBe('first')
    hangUp!()
    await Promise.all(work)
    expect(outgoing?.destroyed).toBe(true)
    expect((await reader.read()).done).toBe(true)
  })

  it('is heard from the request itself, should the browser engine give it up', async () => {
    const stopped = gate()
    const given = new AbortController()
    let closed = 0
    const work: Promise<void>[] = []
    const answered = passToAssistant(
      async (_request, answer) => {
        answer.on('close', () => {
          closed += 1
          stopped.open()
        })
        await stopped.opened
        answer.end()
      },
      new Request(ADDRESS, { signal: given.signal }),
      (running) => work.push(running),
    )
    given.abort()
    await answered
    await Promise.all(work)
    expect(closed).toBe(1)
  })

  it('is forgotten when the answer is over, however it ends', async () => {
    const ways: AssistantMiddleware[] = [
      (_request, answer) => answer.end('ok'),
      async (_request, answer) => answer.end('ok'),
      (_request, _answer, next) => next(),
      (_request, _answer, next) => next(new Error('handed on')),
      () => {
        throw new Error('thrown')
      },
      async () => {
        throw new Error('rejected')
      },
      async () => undefined,
    ]
    for (const [index, middleware] of ways.entries()) {
      let over = 0
      const work: Promise<void>[] = []
      await passToAssistant(
        middleware,
        get(),
        (running) => work.push(running),
        () => () => (over += 1),
      ).catch(() => undefined)
      await Promise.allSettled(work)
      expect(over, `way ${index}`).toBe(1)
    }
  })
})

describe('work that ends in the middle of an answer', () => {
  it('breaks the answer off for whoever reads it, instead of leaving them waiting', async () => {
    for (const ending of ['fails', 'returns'] as const) {
      const read = gate()
      const response = await passToAssistant(async (_request, answer) => {
        answer.write('first')
        await read.opened
        if (ending === 'fails') throw new Error('in the middle')
      }, get())
      const reader = response!.body!.getReader()
      expect(decode((await reader.read()).value), ending).toBe('first')
      read.open()
      await expect(reader.read(), ending).rejects.toBeInstanceOf(Error)
    }
  })
})
