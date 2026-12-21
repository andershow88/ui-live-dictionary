import { BetaMessageStream } from '@anthropic-ai/sdk/lib/BetaMessageStream'
import { desktopApp } from '@/lib/desktop-app'
import { AssistantError, call } from './api'
import { REQUEST_HEADER, type ChatRequest, type StreamFailure } from './protocol'

/**
 * Takes the server's own last line (a failure after the answer had started) out of the stream, so the SDK's
 * reader only sees events of the Messages API.
 */
function withoutFailureLine(body: ReadableStream<Uint8Array>, onFailure: (failure: StreamFailure['error']) => void): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let rest = ''
  const pass = (line: string, controller: TransformStreamDefaultController<Uint8Array>) => {
    if (line.startsWith('{"type":"assistant_error"')) {
      try {
        onFailure((JSON.parse(line) as StreamFailure).error)
      } catch {
        onFailure({ code: 'server', message: 'The answer broke off.' })
      }
      return
    }
    if (line) controller.enqueue(encoder.encode(`${line}\n`))
  }
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        const lines = (rest + decoder.decode(chunk, { stream: true })).split('\n')
        rest = lines.pop() ?? ''
        for (const line of lines) pass(line, controller)
      },
      flush(controller) {
        pass(rest + decoder.decode(), controller)
      },
    }),
  )
}

export interface OpenChat {
  /** The SDK's stream helper: `on('streamEvent')`, `currentMessage`, `finalMessage()`. */
  stream: BetaMessageStream
  /** The failure the server reported after the answer had started, if any. */
  failed: () => StreamFailure['error'] | null
}

/**
 * Starts one request of a turn. Rejects with an `AssistantError` when the answer never starts.
 *
 * A server hears that a request was given up, because its connection closes. The desktop application has no
 * connection: until the answer has begun, nothing tells it (desktop/bridge.ts). There the request carries a name,
 * and the page says that it gave that request up. Once the answer has begun, letting go of it is heard by itself.
 */
export async function openChat(request: ChatRequest, signal: AbortSignal): Promise<OpenChat> {
  const name = desktopApp ? crypto.randomUUID() : null
  const givenUp = () => {
    if (name) desktopApp?.requestGivenUp(name)
  }
  if (name) signal.addEventListener('abort', givenUp, { once: true })
  let response: Response
  try {
    response = await call('/chat', { method: 'POST', body: JSON.stringify(request), signal, ...(name ? { headers: { [REQUEST_HEADER]: name } } : {}) })
  } finally {
    signal.removeEventListener('abort', givenUp)
  }
  if (!response.body || !/^application\/x-ndjson\b/i.test(response.headers.get('content-type') ?? '')) throw new AssistantError('unavailable', 'The assistant server is not available.')
  let reported: StreamFailure['error'] | null = null
  const stream = BetaMessageStream.fromReadableStream(withoutFailureLine(response.body, (error) => (reported = error)))
  // The helper rejects its own promises when the stream fails; the runner awaits `finalMessage()` and handles it there.
  stream.on('error', () => {})
  return { stream, failed: () => reported }
}
