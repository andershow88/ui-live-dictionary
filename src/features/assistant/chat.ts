import { BetaMessageStream } from '@anthropic-ai/sdk/lib/BetaMessageStream'
import { AssistantError, call } from './api'
import type { ChatRequest, StreamFailure } from './protocol'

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

/** Starts one request of a turn. Rejects with an `AssistantError` when the answer never starts. */
export async function openChat(request: ChatRequest, signal: AbortSignal): Promise<OpenChat> {
  const response = await call('/chat', { method: 'POST', body: JSON.stringify(request), signal })
  if (!response.body || !/^application\/x-ndjson\b/i.test(response.headers.get('content-type') ?? '')) throw new AssistantError('unavailable', 'The assistant server is not available.')
  let reported: StreamFailure['error'] | null = null
  const stream = BetaMessageStream.fromReadableStream(withoutFailureLine(response.body, (error) => (reported = error)))
  // The helper rejects its own promises when the stream fails; the runner awaits `finalMessage()` and handles it there.
  stream.on('error', () => {})
  return { stream, failed: () => reported }
}
