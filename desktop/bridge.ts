import type { IncomingHttpHeaders } from 'node:http'
import type { AssistantRequest, AssistantResponse } from '../server/assistant/guard.ts'

export type AssistantMiddleware = (request: AssistantRequest, response: AssistantResponse, next: (error?: unknown) => void) => void | Promise<void>

/**
 * Hands a request of the application's own protocol to the assistant's endpoints and returns their answer.
 *
 * The endpoints are written for a local web server (server/assistant/handler.ts). The desktop application has
 * none: its window asks through the application's protocol, and this bridge gives the endpoints the few parts
 * of a request and of an answer they use. Nothing listens on a network port.
 *
 *   - The answer starts with the first thing written, so a streamed answer reaches the window while it is
 *     written.
 *   - When the window stops reading (the person pressed Stop, or the window was closed) the endpoints hear
 *     `close`, as they do from a server whose connection was cut.
 *   - A protocol has no connection that could be cut before the answer has begun, and the browser engine does
 *     not say that a request was given up by then (measured with Electron 45: the signal of the request never
 *     fires, and only an answer that comes later is cancelled at once). So whoever knows that nobody waits any
 *     more says so: `waiting` gets a function for it (`hangUp`), and the endpoints hear `close` then too.
 *
 * Resolves with null when the endpoints pass the request on: it is not for them. Rejects when they fail
 * without an answer. `track` gets the work of the endpoints on a request of theirs: it goes on after the answer
 * is over (the note in the usage ledger). `waiting` is told when the request is handed over and returns what
 * to call once its answer is over.
 */
export type Waiting = (hangUp: () => void) => () => void

export function passToAssistant(middleware: AssistantMiddleware, request: Request, track?: (work: Promise<void>) => void, waiting?: Waiting): Promise<Response | null> {
  const url = new URL(request.url)
  const headers: IncomingHttpHeaders = {}
  request.headers.forEach((value, name) => {
    headers[name.toLowerCase()] = value
  })
  // The address that was asked. A page cannot set this header; the bridge states it.
  headers.host = url.host
  const body = request.body

  const incoming: AssistantRequest = {
    method: request.method,
    url: `${url.pathname}${url.search}`,
    headers,
    socket: {},
    async *[Symbol.asyncIterator]() {
      if (!body) return
      const reader = body.getReader()
      try {
        for (;;) {
          const { done, value } = await reader.read()
          if (done) return
          yield Buffer.from(value)
        }
      } finally {
        // Whoever stops reading early (a body over the limit) leaves nothing waiting.
        await reader.cancel().catch(() => undefined)
      }
    },
  }

  return new Promise((resolve, reject) => {
    const encoder = new TextEncoder()
    const fields: [string, string][] = []
    const listeners: (() => void)[] = []
    let controller: ReadableStreamDefaultController<Uint8Array> | null = null
    let started = false
    let ended = false
    let gone = false
    let over: (() => void) | null = null

    const close = () => {
      for (const listener of listeners.splice(0)) listener()
    }
    /** Nobody waits for this answer (any more): the endpoints hear `close`, and what they still write goes nowhere. */
    const hangUp = () => {
      if (ended || gone) return
      gone = true
      const open = controller
      controller = null
      try {
        open?.close()
      } catch {
        // The window had let go of the answer already.
      }
      close()
    }
    /** The answer is over, however it ended: whoever was told about the request is told that as well. */
    const finished = () => {
      request.signal.removeEventListener('abort', hangUp)
      over?.()
      over = null
    }
    /** The answer leaves with what is known when the first thing is written: status and headers. */
    const start = () => {
      if (started) return
      started = true
      // An answer that nobody waits for has no body: there is no reader to cancel it.
      if (gone) return resolve(new Response(null, { status: outgoing.statusCode, headers: fields }))
      const stream = new ReadableStream<Uint8Array>({
        start(streamController) {
          controller = streamController
        },
        cancel() {
          gone = true
          controller = null
          close()
        },
      })
      resolve(new Response(stream, { status: outgoing.statusCode, headers: fields }))
    }

    const outgoing: AssistantResponse = {
      statusCode: 200,
      get headersSent() {
        return started
      },
      get destroyed() {
        return gone
      },
      setHeader(name, value) {
        const index = fields.findIndex(([field]) => field.toLowerCase() === name.toLowerCase())
        if (index >= 0) fields.splice(index, 1)
        fields.push([name, value])
      },
      write(chunk) {
        if (ended) return true
        start()
        controller?.enqueue(encoder.encode(chunk))
        return true
      },
      end(chunk) {
        if (ended) return
        ended = true
        start()
        if (chunk !== undefined) controller?.enqueue(encoder.encode(chunk))
        controller?.close()
        controller = null
        close()
        finished()
      },
      on(_event, listener) {
        listeners.push(listener)
      },
    }

    const fail = (error: unknown) => {
      finished()
      reject(error instanceof Error ? error : new Error('The assistant endpoints failed.'))
    }
    /** Work that is over although its answer is not: whoever reads the answer learns that it broke off. */
    const abandon = () => {
      if (!started || ended) return
      ended = true
      const open = controller
      controller = null
      try {
        open?.error(new Error('The answer broke off.'))
      } catch {
        // Nobody reads it any more.
      }
      close()
    }
    let passedOn = false
    // Should the browser engine ever say that a request was given up, that is heard too.
    if (request.signal.aborted) gone = true
    else request.signal.addEventListener('abort', hangUp, { once: true })
    over = waiting?.(hangUp) ?? null
    try {
      const work = middleware(incoming, outgoing, (error) => {
        passedOn = true
        finished()
        if (error) fail(error)
        else resolve(null)
      })
      if (work) {
        track?.(work)
        // Whoever waits for the answer is never left waiting: work that is over without one has failed, and work
        // that is over in the middle of one has broken it off.
        work.then(
          () => {
            if (!started && !passedOn) fail(new Error('The assistant endpoints gave no answer.'))
            abandon()
            finished()
          },
          (error: unknown) => {
            abandon()
            fail(error)
          },
        )
      }
    } catch (error) {
      fail(error)
    }
  })
}
