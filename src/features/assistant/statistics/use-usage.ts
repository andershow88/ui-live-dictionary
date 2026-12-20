import { useCallback, useEffect, useRef, useState } from 'react'
import { AssistantError, getUsage } from '../api'
import { parseUsageRecord, type UsageRecord } from '../protocol'
import { sortRecords } from './aggregate'

export type UsageState =
  | { phase: 'loading' }
  /** The page is served by something that has no assistant server (a static copy of the site). */
  | { phase: 'unavailable' }
  | { phase: 'failed' }
  | {
      phase: 'ready'
      /** In the order the requests started. */
      records: UsageRecord[]
      mock: boolean
      location: string | null
      /** When the records were read: "now" for everything computed from them. */
      at: number
    }

/** The time until the next calendar day begins here, and a second more: by then it has begun on every clock. */
function untilTomorrow(): number {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime() + 1000
}

/**
 * The usage ledger of the local server. It is read when the page opens, again whenever the window comes back
 * to the front (a request may have been made in another tab meanwhile), and when the day changes: "today" is
 * the day of the last reading, and a page left open overnight would keep yesterday's. While it is read again,
 * the page keeps showing what it has.
 */
export function useUsage() {
  const [state, setState] = useState<UsageState>({ phase: 'loading' })
  const [refreshing, setRefreshing] = useState(false)
  const latest = useRef(0)

  /** Resolves to false when the ledger could not be read. A newer call wins over an older one that answers late. */
  const refresh = useCallback(async (): Promise<boolean> => {
    const call = ++latest.current
    setRefreshing(true)
    try {
      const response = await getUsage()
      if (call !== latest.current) return true
      const records = sortRecords((Array.isArray(response.records) ? response.records : []).map(parseUsageRecord).filter((record): record is UsageRecord => record !== null))
      setState({ phase: 'ready', records, mock: response.mock === true, location: typeof response.location === 'string' ? response.location : null, at: Date.now() })
      return true
    } catch (error) {
      if (call !== latest.current) return true
      // What is on screen stays: a failed refresh is no reason to take the numbers away.
      setState((current) => (current.phase === 'ready' ? current : { phase: error instanceof AssistantError && error.code === 'unavailable' ? 'unavailable' : 'failed' }))
      return false
    } finally {
      if (call === latest.current) setRefreshing(false)
    }
  }, [])

  /** The ledger was deleted: the page is empty at once, whatever a reading that is still on its way brings back. */
  const emptied = useCallback(() => {
    latest.current++
    setRefreshing(false)
    setState((current) => (current.phase === 'ready' ? { ...current, records: [], at: Date.now() } : current))
  }, [])

  useEffect(() => {
    void refresh()
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    let timer: ReturnType<typeof setTimeout>
    const atMidnight = () => {
      timer = setTimeout(() => {
        void refresh()
        atMidnight()
      }, untilTomorrow())
    }
    atMidnight()
    return () => {
      latest.current++
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
    }
  }, [refresh])

  return { state, refreshing, refresh, emptied }
}
