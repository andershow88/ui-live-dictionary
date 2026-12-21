import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDownIcon, ChevronUpIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/controls'
import { Tip } from '@/components/ui/tooltip'
import { useLatest } from '@/engine/react/hooks'
import { useReducedMotion } from '@/hooks/use-appearance'
import { useT } from '@/i18n'
import { ignoreScriptedEscape } from '@/lib/shortcuts'
import { cn } from '@/lib/utils'
import './find.css'
import { clearHighlights, setHighlights } from './highlights'
import { centerRange } from './scroll'
import { findMatches, IGNORE_ATTRIBUTE, sameResult, sameStart, type FindResult } from './search'
import { closeFind, registerStepper, setQuery, useFindState } from './state'

/** How long the page must stay quiet before the matches are collected again. */
const REFRESH_DELAY = 150
/** How long the position must stay the same before it is announced. */
const ANNOUNCE_DELAY = 600

const NONE: FindResult = { ranges: [], capped: false }

/** The find bar of the desktop application. Renders nothing while it is closed. */
export function FindBar() {
  const { open } = useFindState()
  return open ? <OpenFindBar /> : null
}

/**
 * A change that matters: not inside a demonstration (it changes all the time while one plays), and not inside
 * what the search leaves out (the bar, a tooltip, a notice).
 */
function worthRefreshing(records: MutationRecord[]) {
  return records.some((record) => {
    const element = record.target instanceof Element ? record.target : record.target.parentElement
    return !element || !element.closest(`[data-demo-root], [${IGNORE_ATTRIBUTE}]`)
  })
}

function OpenFindBar() {
  const t = useT()
  const reduced = useReducedMotion()
  const { query, focusRequests } = useFindState()
  const [result, setResult] = useState<FindResult>(NONE)
  const [index, setIndex] = useState(0)
  const [announced, setAnnounced] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const latest = useLatest({ query, result, index, reduced })
  /**
   * The result whose current match is to be scrolled into view: that of a new query. The result of a refresh
   * is never one: what changes on its own (an answer that is being written, a list that loads) must not take
   * the page away from what the person is reading. A step scrolls by itself.
   */
  const scrollFor = useRef<FindResult | null>(null)

  // The focus goes into the field when the bar opens, and again when it is opened while open.
  useEffect(() => {
    input.current?.focus()
    input.current?.select()
  }, [focusRequests])

  // Reads what it needs through `latest`, so it is the same function for as long as the bar is open.
  const search = useCallback(
    (refresh: boolean) => {
      const { query: text, result: before, index: at } = latest.current
      const next = findMatches(document.body, text)
      if (!refresh) {
        scrollFor.current = next
        setResult(next)
        setIndex(0)
        return
      }
      // The page changed and its matches did not (a tooltip came or went): there is nothing to show anew.
      if (sameResult(before, next)) return
      // The current match stays the current one where it still exists; otherwise the position in the list does.
      const previous = before.ranges[at]
      const found = previous ? next.ranges.findIndex((range) => sameStart(range, previous)) : -1
      setResult(next)
      setIndex(found >= 0 ? found : Math.min(at, Math.max(0, next.ranges.length - 1)))
    },
    [latest],
  )

  // A new query.
  useEffect(() => {
    search(false)
  }, [query, search])

  // The results follow the page while the bar is open.
  useEffect(() => {
    let timer: number | undefined
    const observer = new MutationObserver((records) => {
      if (!worthRefreshing(records)) return
      window.clearTimeout(timer)
      timer = window.setTimeout(() => search(true), REFRESH_DELAY)
    })
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open'] })
    return () => {
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [search])

  const count = result.ranges.length

  useEffect(() => {
    const total = result.ranges.length
    const current = total > 0 ? (result.ranges[Math.min(index, total - 1)] ?? null) : null
    setHighlights(result.ranges, current)
    if (scrollFor.current !== result) return
    // Asked for once, also where the query found nothing: a match that turns up later does not move the page.
    scrollFor.current = null
    if (current) centerRange(current, !latest.current.reduced)
  }, [result, index, latest])

  useEffect(() => clearHighlights, [])

  const step = useCallback(
    (direction: 1 | -1) => {
      const { result: now, index: at, reduced: still } = latest.current
      const total = now.ranges.length
      if (total === 0) return
      const next = (Math.min(at, total - 1) + direction + total) % total
      // The step shows its match itself: also the only one there is, which may have been scrolled away since.
      centerRange(now.ranges[next], !still)
      setIndex(next)
    },
    [latest],
  )
  useEffect(() => {
    registerStepper(step)
    return () => registerStepper(null)
  }, [step])

  const position =
    query.trim() === ''
      ? ''
      : count === 0
        ? t('No results')
        : result.capped
          ? t('{current} of more than {total}', { current: index + 1, total: count })
          : t('{current} of {total}', { current: index + 1, total: count })

  // Announced once the position has settled, not on every keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnounced(position), ANNOUNCE_DELAY)
    return () => window.clearTimeout(timer)
  }, [position])

  const disabled = count === 0
  const label = t('Find on this page')

  return (
    <div
      role="search"
      aria-label={label}
      {...{ [IGNORE_ATTRIBUTE]: '' }}
      className="fixed top-[calc(var(--topbar-height)+0.5rem)] right-4 z-40 flex items-center gap-1 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-popover"
      onKeyDown={(event) => {
        // Escape that a demonstration's script presses is not the person's: it leaves the bar open.
        if (event.key === 'Escape') ignoreScriptedEscape(closeFind)(event.nativeEvent)
      }}
    >
      <Input
        ref={input}
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
          event.preventDefault()
          step(event.shiftKey ? -1 : 1)
        }}
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        className="w-52"
      />
      <span aria-hidden className={cn('min-w-16 px-1 text-center text-xs whitespace-nowrap tabular-nums', count === 0 && query.trim() !== '' ? 'text-error-text' : 'text-muted-foreground')}>
        {position}
      </span>
      <output aria-live="polite" className="sr-only">
        {announced}
      </output>
      <Tip label={t('Previous match')} shortcut="⇧ ↵" side="bottom">
        <Button variant="ghost" size="icon-sm" aria-label={t('Previous match')} aria-disabled={disabled} className={cn(disabled && 'opacity-50')} onClick={() => step(-1)}>
          <ChevronUpIcon />
        </Button>
      </Tip>
      <Tip label={t('Next match')} shortcut="↵" side="bottom">
        <Button variant="ghost" size="icon-sm" aria-label={t('Next match')} aria-disabled={disabled} className={cn(disabled && 'opacity-50')} onClick={() => step(1)}>
          <ChevronDownIcon />
        </Button>
      </Tip>
      <Tip label={t('Close find bar')} shortcut="Esc" side="bottom">
        <Button variant="ghost" size="icon-sm" aria-label={t('Close find bar')} onClick={closeFind}>
          <XIcon />
        </Button>
      </Tip>
    </div>
  )
}
