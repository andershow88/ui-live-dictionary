import type { IncomingHttpHeaders } from 'node:http'
import { CLIENT_HEADER, CLIENT_ID, type ErrorCode } from '../../src/features/assistant/protocol.ts'

/**
 * What the endpoints need of a request and of its answer, and nothing more. Node's HTTP objects have it (the
 * Vite dev and preview servers), and so has the bridge of the desktop application, which hands requests over
 * without a network (desktop/bridge.ts).
 */
export interface AssistantRequest extends AsyncIterable<unknown> {
  method?: string
  /** Path and query. */
  url?: string
  headers: IncomingHttpHeaders
  socket: { remoteAddress?: string }
}

export interface AssistantResponse {
  statusCode: number
  setHeader(name: string, value: string): unknown
  write(chunk: string): unknown
  end(chunk?: string): unknown
  /** `close`: the answer is over, or whoever asked stopped listening. */
  on(event: 'close', listener: () => void): unknown
  readonly headersSent: boolean
  readonly destroyed: boolean
}

/**
 * The assistant endpoints spend the user's API credit and write files, so they answer only the application
 * itself, opened on this computer:
 *
 *   - the request comes from a loopback address and names a loopback host (another machine on the network, or
 *     a foreign domain pointed at 127.0.0.1, is refused);
 *   - a browser request comes from the application's own origin (Origin / Sec-Fetch-Site);
 *   - it carries a custom header, which another origin cannot send without a CORS preflight that this server
 *     never grants;
 *   - anything that changes state is a JSON request.
 */
/**
 * Last line of defence: whatever text leaves this server (an error for the browser, a line in the terminal)
 * passes through here, so that an API key can never travel inside a message, whoever wrote the message.
 */
export function redact(text: string): string {
  return text.replace(/sk-ant-[A-Za-z0-9_-]{4,}/g, 'sk-ant-[removed]').replace(/\b(x-api-key|authorization)\b(["']?\s*[:=]\s*["']?)(?:[A-Za-z]+\s+)?[^\s"',;}]+/gi, '$1$2[removed]')
}

export class Refusal extends Error {
  readonly status: number
  readonly code: ErrorCode

  constructor(status: number, code: ErrorCode, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])
const LOOPBACK_ADDRESSES = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])

function hostname(host: string): string {
  if (host.startsWith('[')) return host.slice(0, host.indexOf(']') + 1)
  return host.split(':')[0]
}

export function assertLocalApplication(request: AssistantRequest): void {
  const host = request.headers.host ?? ''
  if (!LOOPBACK_ADDRESSES.has(request.socket.remoteAddress ?? '') || !LOOPBACK_HOSTS.has(hostname(host).toLowerCase())) {
    throw new Refusal(403, 'not_local', 'The assistant is only available on the computer that runs the application.')
  }
  const origin = request.headers.origin
  if (origin !== undefined) {
    let originHost = ''
    try {
      originHost = new URL(origin).host
    } catch {
      /* malformed: refused below */
    }
    if (originHost !== host) throw new Refusal(403, 'forbidden', 'Requests from other origins are not accepted.')
  }
  const site = request.headers['sec-fetch-site']
  if (site !== undefined && site !== 'same-origin') throw new Refusal(403, 'forbidden', 'Requests from other sites are not accepted.')
  if (request.headers[CLIENT_HEADER] !== CLIENT_ID) throw new Refusal(403, 'forbidden', 'This endpoint is for the application only.')
}

/**
 * The same promise in the desktop application, where no network is involved: its pages come from a protocol of
 * its own, which exists inside the application only (no other program and no website reaches it), and the
 * bridge names the address that was asked. A request must be for the application's address and, where the
 * browser engine says where a request comes from, come from the application's own pages.
 */
export function assertDesktopApplication(request: AssistantRequest, origin: string): void {
  let host = ''
  try {
    host = new URL(origin).host
  } catch {
    /* no origin: refused below */
  }
  if (!host || request.headers.host !== host) throw new Refusal(403, 'not_local', 'The assistant is only available inside the application.')
  const from = request.headers.origin
  if (from !== undefined && from !== origin) throw new Refusal(403, 'forbidden', 'Requests from other origins are not accepted.')
  const site = request.headers['sec-fetch-site']
  if (site !== undefined && site !== 'same-origin') throw new Refusal(403, 'forbidden', 'Requests from other sites are not accepted.')
  if (request.headers[CLIENT_HEADER] !== CLIENT_ID) throw new Refusal(403, 'forbidden', 'This endpoint is for the application only.')
}

/** Reads a JSON body up to `limit` bytes. */
export async function readJson(request: AssistantRequest, limit: number): Promise<unknown> {
  if (!/^application\/json\b/i.test(request.headers['content-type'] ?? '')) throw new Refusal(415, 'bad_request', 'Expected a JSON request.')
  const declared = Number(request.headers['content-length'])
  if (Number.isFinite(declared) && declared > limit) throw new Refusal(413, 'too_large', 'The request is too large.')
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    const buffer = chunk as Buffer
    size += buffer.length
    if (size > limit) throw new Refusal(413, 'too_large', 'The request is too large.')
    chunks.push(buffer)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
  } catch {
    throw new Refusal(400, 'bad_request', 'The request is not valid JSON.')
  }
}
