import { API_BASE, REQUEST_HEADER, REQUEST_ID_PATTERN } from '../src/features/assistant/protocol.ts'
import { passToAssistant, type AssistantMiddleware, type Waiting } from './bridge.ts'
import { HOST } from './origin.ts'
import type { StaticSite } from './static.ts'

const plain = (status: number, message: string) => new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })

/** Whether the window asks for a page. A script, a font or data is asked for in another mode. */
function isNavigation(request: Request): boolean {
  const mode = request.headers.get('sec-fetch-mode')
  if (mode) return mode === 'navigate'
  const destination = request.headers.get('sec-fetch-dest')
  if (destination) return destination === 'document'
  return (request.headers.get('accept') ?? '').includes('text/html')
}

/**
 * The requests to the assistant whose answers are not over. The application's protocol has no connection that
 * closes when the window lets go of a request, so whoever knows that nobody waits any more says so here
 * (bridge.ts): the page for one request it gave up, which it names, and the application for all of them when
 * the window is gone.
 */
export interface OpenAnswers {
  /** What the bridge is given for one request. */
  of: (request: Request) => Waiting
  /** Nobody waits for the request with this name any more; without a name, for none of them. */
  hangUp: (id?: string) => void
  /**
   * The answers that are open at this moment, as a function that hangs up those of them that are still open
   * when it is called. For a page that is about to be replaced: what it waits for is known before the next page
   * exists, and is hung up once that page is there.
   */
  present: () => () => void
  /** How many answers are open. */
  count: () => number
}

/** How many names are remembered that were given up before their request arrived. */
const EARLY = 32

export function openAnswers(): OpenAnswers {
  const open = new Set<{ id: string | null; hangUp: () => void }>()
  // The request and the message that it was given up travel separately: the message can be the first to arrive.
  // Its name is kept, and the request is hung up when it comes.
  const early: string[] = []
  return {
    of: (request) => (hangUp) => {
      const named = request.headers.get(REQUEST_HEADER)
      const entry = { id: named && REQUEST_ID_PATTERN.test(named) ? named : null, hangUp }
      open.add(entry)
      const given = entry.id === null ? -1 : early.indexOf(entry.id)
      if (given >= 0) {
        early.splice(given, 1)
        hangUp()
      }
      return () => void open.delete(entry)
    },
    hangUp: (id) => {
      let found = false
      for (const entry of [...open]) {
        if (id !== undefined && entry.id !== id) continue
        found = true
        entry.hangUp()
      }
      if (id === undefined || found || !REQUEST_ID_PATTERN.test(id)) return
      early.push(id)
      if (early.length > EARLY) early.shift()
    },
    present: () => {
      const now = [...open]
      return () => {
        for (const entry of now) if (open.has(entry)) entry.hangUp()
      }
    },
    count: () => open.size,
  }
}

/**
 * Everything the window of the desktop application can ask for: the assistant's endpoints under /api/assistant,
 * and the files of the application for the rest. Nothing else exists at this address.
 */
export async function answer(request: Request, site: StaticSite, assistant: AssistantMiddleware, track?: (work: Promise<void>) => void, open?: OpenAnswers): Promise<Response> {
  let url: URL
  try {
    url = new URL(request.url)
  } catch {
    return plain(400, 'Bad request.')
  }
  if (url.host !== HOST) return plain(404, 'Not found.')
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    if (url.pathname !== API_BASE && !url.pathname.startsWith(`${API_BASE}/`)) return plain(404, 'Not found.')
    try {
      return (await passToAssistant(assistant, request, track, open?.of(request))) ?? plain(404, 'Not found.')
    } catch {
      return plain(500, 'The assistant failed unexpectedly.')
    }
  }
  return site.respond({ method: request.method, pathname: url.pathname, navigation: isNavigation(request) })
}
