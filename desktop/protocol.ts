import { protocol } from 'electron'
import type { AssistantMiddleware } from './bridge.ts'
import { SCHEME } from './origin.ts'
import { answer, openAnswers } from './serve.ts'
import type { StaticSite } from './static.ts'

/**
 * The application's own protocol. It behaves like https for the window (a secure address with a host, with
 * storage and fetch), but exists inside the application only. Must run before the application is ready.
 */
export function registerApplicationScheme(): void {
  protocol.registerSchemesAsPrivileged([{ scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }])
}

export interface Served {
  /**
   * Resolves when the assistant's endpoints have dealt with every request (at most `timeout` ms). A request
   * that was sent to the API is noted in the usage ledger even when its answer was cut off: quitting waits.
   */
  idle: (timeout: number) => Promise<void>
  /**
   * Nobody waits for an answer of the assistant any more: for the request the page names (it gave that one up),
   * or without a name for every request (the window is gone). The endpoints stop what they were doing for it.
   */
  hangUp: (id?: string) => void
  /** The answers that are open now: a function that hangs up those of them that are still open when it is called. */
  present: () => () => void
  /** How many requests to the assistant are still being answered. */
  waiting: () => number
}

/** Must run after the application is ready. */
export function serveApplication(site: StaticSite, assistant: AssistantMiddleware): Served {
  const working = new Set<Promise<void>>()
  const track = (work: Promise<void>) => {
    const settled = work.then(
      () => undefined,
      () => undefined,
    )
    working.add(settled)
    void settled.then(() => working.delete(settled))
  }
  const open = openAnswers()
  protocol.handle(SCHEME, (request) => answer(request, site, assistant, track, open))
  return {
    hangUp: open.hangUp,
    present: open.present,
    waiting: open.count,
    idle: (timeout) =>
      Promise.race([
        Promise.all([...working]).then(() => undefined),
        new Promise<void>((resolve) => {
          setTimeout(resolve, timeout)
        }),
      ]),
  }
}
