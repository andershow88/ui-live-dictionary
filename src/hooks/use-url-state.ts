import { useCallback, useEffect, useRef, useState } from 'react'
import { NavigationType, useLocation, useNavigationType } from 'react-router'

/**
 * Pages that keep part of their state in the URL (search text, colours, configuration) own that state while
 * someone edits it; the URL follows. These two hooks hold the two halves of that contract.
 */

/** How long changes have to pause before the URL follows. Safari rejects more than 100 history updates per 10 s. */
export const URL_DELAY = 250

/**
 * Calls `adopt` (during render, to set state of the calling component) when the page receives a URL that it did not
 * write itself: Back/Forward, a link, a saved filter. The page's own updates replace the history entry and are never
 * read back, so a URL that lags behind fast typing cannot overwrite newer input.
 */
export function useExternalUrl(adopt: () => void) {
  const location = useLocation()
  const navigationType = useNavigationType()
  // Compared by identity: every navigation yields a new location, while keys repeat ("default") for entries that
  // the router did not create.
  const [seen, setSeen] = useState(location)
  if (seen !== location) {
    setSeen(location)
    if (navigationType !== NavigationType.Replace) adopt()
  }
}

/**
 * Runs `write` once changes have paused. `pending` says whether the URL is behind the state, `signature` identifies
 * the state: a new signature restarts the wait. Returns a function that writes a pending change at once; call it
 * before anything that reads the URL or leaves the page.
 */
export function useUrlWriter(pending: boolean, signature: string, write: () => void) {
  const latest = useRef({ pending, write })
  useEffect(() => {
    latest.current = { pending, write }
  })
  useEffect(() => {
    if (!pending) return
    const timer = window.setTimeout(() => latest.current.write(), URL_DELAY)
    return () => window.clearTimeout(timer)
  }, [pending, signature])
  return useCallback(() => {
    if (!latest.current.pending) return
    // Written once: the URL catches up with the next render.
    latest.current.pending = false
    latest.current.write()
  }, [])
}
