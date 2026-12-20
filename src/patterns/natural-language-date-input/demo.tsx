import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent, PointerEvent } from 'react'
import { ArrowRightIcon, CalendarDaysIcon, CheckIcon, CornerDownLeftIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react'
import { focusWithin, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { DEMO_TODAY, dayParts, daysInMonth, isoDate, parseIsoDate } from '@/lib/calendar'
import { getLanguage } from '@/i18n/language'
import { parseDate, suggest } from './parse'
import type { NumericOrder, ParseOptions, ParseResult, Problem, Reading, Suggestion, WeekdayRule } from './parse'
import type { NaturalLanguageDateInputConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ———————————————————— Texts for dates ———————————————————— */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** “Thursday, 24 December 2026” (German „Donnerstag, 24. Dezember 2026“): the form the field shows after Enter. */
export function longDate(day: number) {
  const p = dayParts(day)
  return t('{weekday}, {day} {month} {year}', { weekday: t(WEEKDAYS[p.dow]), day: p.d, month: t(MONTHS[p.m]), year: p.y })
}

/** “Sat, 19 Dec”, with the year when it is not the current one: “Fri, 1 Jan 2027”. */
export function shortDate(day: number) {
  const p = dayParts(day)
  const vars = { weekday: t(WEEKDAYS_SHORT[p.dow]), day: p.d, month: t(MONTHS_SHORT[p.m]), year: p.y }
  return p.y === dayParts(DEMO_TODAY).y ? t('{weekday}, {day} {month}', vars) : t('{weekday}, {day} {month} {year}', vars)
}

const dayMonth = (day: number, month: number) => t('{day} {month}', { day, month: t(MONTHS[month]) })

/** How far a day is from today: “today”, “in 7 days”, “in 2 weeks”, “about 3 months ago”. */
export function distance(day: number) {
  const delta = day - DEMO_TODAY
  const n = Math.abs(delta)
  const ahead = delta > 0
  if (delta === 0) return t('today')
  if (delta === 1) return t('tomorrow')
  if (delta === -1) return t('yesterday')
  if (n < 14 || (n < 60 && n % 7 !== 0)) return ahead ? t.n(n, 'in {count} day', 'in {count} days') : t.n(n, '{count} day ago', '{count} days ago')
  if (n < 60) return ahead ? t.n(n / 7, 'in {count} week', 'in {count} weeks') : t.n(n / 7, '{count} week ago', '{count} weeks ago')
  if (n < 548) {
    const months = Math.round(n / 30.44)
    return ahead ? t.n(months, 'in about {count} month', 'in about {count} months') : t.n(months, 'about {count} month ago', 'about {count} months ago')
  }
  const years = Math.round(n / 365.25)
  return ahead ? t.n(years, 'in about {count} year', 'in about {count} years') : t.n(years, 'about {count} year ago', 'about {count} years ago')
}

function offsetText(amount: number, unit: string) {
  const n = Math.abs(amount)
  if (amount >= 0) {
    if (unit === 'week') return t.n(n, 'today + {count} week', 'today + {count} weeks')
    if (unit === 'month') return t.n(n, 'today + {count} month', 'today + {count} months')
    if (unit === 'year') return t.n(n, 'today + {count} year', 'today + {count} years')
    return t.n(n, 'today + {count} day', 'today + {count} days')
  }
  if (unit === 'week') return t.n(n, 'today − {count} week', 'today − {count} weeks')
  if (unit === 'month') return t.n(n, 'today − {count} month', 'today − {count} months')
  if (unit === 'year') return t.n(n, 'today − {count} year', 'today − {count} years')
  return t.n(n, 'today − {count} day', 'today − {count} days')
}

/** The rule that produced a date, as a phrase that completes “Understood as …”. */
export function ruleText(reading: Reading, rule: WeekdayRule, day: number): string {
  switch (reading.kind) {
    case 'relative': {
      if (reading.amount === 0) return t('today')
      const text = offsetText(reading.amount, reading.unit)
      return reading.clamped ? t('{rule}, shortened to the last day of the month', { rule: text }) : text
    }
    case 'weekday': {
      const weekday = t(WEEKDAYS[reading.weekday])
      if (!reading.sameDay) return t('the coming {weekday}', { weekday })
      return rule === 'today' ? t('today (it is a {weekday})', { weekday }) : t('a week from today (today is a {weekday})', { weekday })
    }
    case 'next-weekday':
      return t('{weekday} of next week', { weekday: t(WEEKDAYS[reading.weekday]) })
    case 'last-weekday':
      return t('the most recent {weekday}', { weekday: t(WEEKDAYS[reading.weekday]) })
    case 'next-week':
      return t('Monday of next week')
    case 'next-month':
      return t('the first day of next month')
    case 'end-of-month':
      return t('the last day of this month')
    case 'date': {
      if (reading.form === 'iso') return t('an ISO date (year-month-day)')
      if (reading.ambiguous) return reading.ambiguous === 'day-first' ? t('day before month (setting for ambiguous numbers)') : t('month before day (setting for ambiguous numbers)')
      if (!reading.yearGiven) {
        const p = dayParts(day)
        return t('the next {date} (no year given)', { date: dayMonth(p.d, p.m) })
      }
      return t('the date as written')
    }
  }
}

/** Why a date that was understood cannot be used. */
export function problemText(problem: Problem): string {
  if (problem.kind === 'weekday-mismatch') {
    const p = dayParts(problem.date)
    const date = t('{day} {month} {year}', { day: p.d, month: t(MONTHS[p.m]), year: p.y })
    return t('{date} is a {weekday}', { date, weekday: t(WEEKDAYS[problem.weekday]) })
  }
  const month = t(MONTHS[problem.month])
  // 2000 was a leap year, so its February has the most days February can have.
  if (problem.year === null) return t('{month} has at most {count} days', { month, count: daysInMonth(2000, problem.month) })
  return t('{month} {year} has only {count} days', { month, year: problem.year, count: daysInMonth(problem.year, problem.month) })
}

/** The stage column: the top space grows with the stage height (the popup needs the room below the field). */
const STAGE_COLUMN = 'w-[440px] max-w-full px-6 pt-[clamp(24px,11cqh,64px)]'

/** Example phrases under the field (stage): typed into the field when clicked. Lower case, as people type them. */
const EXAMPLES = ['tomorrow', 'next fri', 'in 2 weeks', '24 dec', 'end of month']

/* ———————————————————— The field ———————————————————— */

type Accepted = { day: number; source: string; reading: Reading }

export default function NaturalLanguageDateInputDemo({ config, variant, size }: DemoProps<NaturalLanguageDateInputConfig>) {
  if (variant === 'baseline') return <StrictField compact={size === 'card'} />
  return <SmartField config={config} compact={size === 'card'} />
}

function SmartField({ config, compact }: { config: NaturalLanguageDateInputConfig; compact: boolean }) {
  const uid = useId()
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const inputRef = useRef<HTMLInputElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const announceCancel = useRef<(() => void) | null>(null)
  const selectAll = useRef(false)

  const language = getLanguage()
  const options: ParseOptions = useMemo(
    () => ({ weekdayRule: config.weekdayRule as WeekdayRule, numericOrder: config.numericOrder as NumericOrder }),
    [config.weekdayRule, config.numericOrder],
  )

  // The card starts with a phrase already typed, so the idle preview shows what the field does.
  const [text, setText] = useState(() => (compact ? t('next friday') : ''))
  const [accepted, setAccepted] = useState<Accepted | null>(null)
  const [editing, setEditing] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [focused, setFocused] = useState(false)
  const [announce, setAnnounce] = useState('')

  const result: ParseResult = useMemo(() => parseDate(text, language, DEMO_TODAY, options), [text, language, options])
  const suggestions: Suggestion[] = useMemo(
    () => (config.suggestions && editing ? suggest(text, language, DEMO_TODAY, options, compact ? 3 : 5) : []),
    [config.suggestions, editing, text, language, options, compact],
  )
  const listOpen = open && focused && suggestions.length > 0
  const active = listOpen && activeIndex >= 0 ? (suggestions[activeIndex] ?? null) : null
  const listboxId = `${uid}-listbox`
  const lineId = `${uid}-line`
  const optionId = (index: number) => `${uid}-option-${index}`

  const say = (message: string) => {
    announceCancel.current?.()
    announceCancel.current = null
    setAnnounce(message)
  }

  const commit = (source: string, day: number, reading: Reading) => {
    setAccepted({ day, source: source.trim().replace(/\s+/g, ' '), reading })
    setText(longDate(day))
    setEditing(false)
    setSubmitted(false)
    setOpen(false)
    setActiveIndex(-1)
    selectAll.current = true
    say(t('Due date set to {date}', { date: longDate(day) }))
  }

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    setText(next)
    setEditing(true)
    setSubmitted(false)
    setOpen(true)
    setActiveIndex(-1)
    // Announce the reading once typing pauses, not on every keystroke.
    announceCancel.current?.()
    announceCancel.current = null
    if (!config.liveInterpretation) return
    const reading = parseDate(next, language, DEMO_TODAY, options)
    const message = reading.status === 'ok' ? `${longDate(reading.day)}, ${distance(reading.day)}` : reading.status === 'invalid' ? problemText(reading.problem) : ''
    if (message) announceCancel.current = timers.after(900, () => setAnnounce(message))
  }

  const submit = () => {
    if (active) return commit(active.phrase, active.day, active.reading)
    if (!editing) return
    if (result.status === 'ok') return commit(text, result.day, result.reading)
    if (result.status === 'empty') return
    setSubmitted(true)
    setOpen(false)
    setActiveIndex(-1)
    say(result.status === 'invalid' ? problemText(result.problem) : t('“{text}” is not a date this field understands. Try “next fri” or “24 dec”.', { text: text.trim() }))
  }

  const move = (delta: 1 | -1) => {
    if (suggestions.length === 0) return
    if (!listOpen) {
      setOpen(true)
      setActiveIndex(delta === 1 ? 0 : suggestions.length - 1)
      return
    }
    const last = suggestions.length - 1
    setActiveIndex(activeIndex === -1 ? (delta === 1 ? 0 : last) : (activeIndex + delta + suggestions.length) % suggestions.length)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (suggestions.length === 0) return
        event.preventDefault()
        move(event.key === 'ArrowDown' ? 1 : -1)
        return
      case 'Enter':
        event.preventDefault()
        submit()
        return
      case 'Escape':
        event.preventDefault()
        if (listOpen) {
          setOpen(false)
          setActiveIndex(-1)
        } else if (editing && accepted) {
          // Back to the accepted date.
          setText(longDate(accepted.day))
          setEditing(false)
          setSubmitted(false)
        } else if (editing) {
          setText('')
          setSubmitted(false)
        }
        return
      default:
    }
  }

  const tryExample = (phrase: string) => {
    setText(phrase)
    setEditing(true)
    setSubmitted(false)
    setOpen(true)
    setActiveIndex(-1)
    const input = inputRef.current
    if (!input) return
    input.focus({ preventScroll: true })
    selectAll.current = false
  }

  // After Enter the whole date is selected, so typing replaces it; otherwise the caret goes to the end.
  useLayoutEffect(() => {
    const input = inputRef.current
    if (!input || focusWithin(input) !== input) return
    if (selectAll.current) {
      selectAll.current = false
      input.select()
    }
  }, [text, editing])

  /* ——— What the line under the field shows ——— */
  let line: LineData
  if (!editing && accepted) line = { kind: 'accepted', day: accepted.day, source: accepted.source, rule: ruleText(accepted.reading, options.weekdayRule, accepted.day) }
  else if (active) line = { kind: 'date', day: active.day, rule: ruleText(active.reading, options.weekdayRule, active.day) }
  else if (result.status === 'empty') line = { kind: 'help', text: t('Type a date in your own words') }
  else if (submitted && result.status === 'invalid') line = { kind: 'warning', text: problemText(result.problem) }
  else if (submitted) line = { kind: 'warning', text: t('“{text}” is not a date this field understands. Try “next fri” or “24 dec”.', { text: text.trim() }) }
  else if (!config.liveInterpretation) line = { kind: 'help', text: t('Press Enter to confirm the date') }
  else if (result.status === 'ok') line = { kind: 'date', day: result.day, rule: ruleText(result.reading, options.weekdayRule, result.day) }
  else if (result.status === 'invalid') line = { kind: 'hint', text: problemText(result.problem) }
  else if (suggestions.length > 0) line = { kind: 'hint', text: t('Keep typing or choose a suggestion') }
  else line = { kind: 'hint', text: t('Not a date yet. Try “tomorrow”, “fri” or “in 3 days”.') }

  // A short entrance when the reading changes (not on every keystroke): opacity and a 3 px lift, opacity only when reduced.
  const lineKey = line.kind === 'date' || line.kind === 'accepted' ? `${line.kind}:${line.day}` : `${line.kind}:${line.text}`
  const lastKey = useRef(lineKey)
  useLayoutEffect(() => {
    if (lastKey.current === lineKey) return
    lastKey.current = lineKey
    const element = lineRef.current
    if (!element || typeof element.animate !== 'function') return
    element.animate(
      reduced ? [{ opacity: 0.4 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }],
      { duration: reduced ? 120 : 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }, [lineKey, reduced])

  const onRootPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!listOpen) return
    if (groupRef.current?.contains(event.target as Node)) return
    setOpen(false)
    setActiveIndex(-1)
  }

  const canAccept = editing && (active !== null || result.status === 'ok')
  const invalid = submitted && result.status !== 'ok'
  const popupTransition = reduced ? 'opacity 120ms linear' : 'opacity 140ms linear, transform 180ms cubic-bezier(0.22, 1, 0.36, 1)'

  return (
    <div data-demo="window" className="relative size-full overflow-hidden bg-card" onPointerDown={onRootPointerDown}>
      <div className={cn('mx-auto flex flex-col', compact ? 'h-full w-full justify-center px-4 pb-1' : STAGE_COLUMN)}>
        {!compact ? (
          <div className="mb-6 [@container_demo_(max-height:440px)]:mb-4">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('New task')}</div>
            <div className="mt-0.5 text-[17px] font-semibold tracking-tight text-foreground">{t('Send the Q4 report to Finance')}</div>
          </div>
        ) : null}

        <div className={cn('flex items-baseline justify-between gap-3', compact ? 'mb-1' : 'mb-1.5')}>
          <label htmlFor={`${uid}-input`} className={cn('font-medium text-foreground', compact ? 'text-[11.5px]' : 'text-[12.5px]')}>
            {t('Due date')}
          </label>
          <span data-demo="today" className={cn('text-muted-foreground tabular-nums', compact ? 'text-[10.5px]' : 'text-[11.5px]')}>
            {t('Today: {date}', { date: shortDate(DEMO_TODAY) })}
          </span>
        </div>

        <div ref={groupRef} className="relative">
          <div
            data-demo="field"
            className={cn(
              'flex items-center rounded-lg border bg-card shadow-xs transition-[border-color,box-shadow] duration-150',
              compact ? 'h-8 gap-1.5 pr-1.5 pl-2' : 'h-10 gap-2 pr-2 pl-3',
              focused ? (invalid ? 'border-warning ring-2 ring-warning/30' : 'border-focus ring-2 ring-focus/30') : invalid ? 'border-warning' : 'border-border',
            )}
          >
            <CalendarDaysIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
            <input
              ref={inputRef}
              id={`${uid}-input`}
              data-demo="input"
              type="text"
              role="combobox"
              aria-expanded={listOpen}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={active ? optionId(activeIndex) : undefined}
              aria-describedby={lineId}
              aria-invalid={invalid || undefined}
              autoComplete="off"
              spellCheck={false}
              placeholder={t('e.g. tomorrow, next fri, 24 dec')}
              value={text}
              onChange={onChange}
              onKeyDown={onKeyDown}
              onFocus={(event) => {
                setFocused(true)
                if (!editing) event.currentTarget.select()
              }}
              onBlur={() => {
                setFocused(false)
                setOpen(false)
                setActiveIndex(-1)
                // Leaving the field with a phrase it understands accepts it, as Enter would.
                if (editing && result.status === 'ok' && text.trim() !== '') commit(text, result.day, result.reading)
              }}
              onClick={() => {
                if (editing && suggestions.length > 0) setOpen(true)
              }}
              className={cn('min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-tertiary', compact ? 'text-[12.5px]' : 'text-[13.5px]')}
            />
            {!editing && accepted ? (
              <CheckIcon data-demo="accepted" className={cn('shrink-0 text-success', compact ? 'size-3.5' : 'size-4')} aria-hidden />
            ) : canAccept && !compact ? (
              <kbd data-demo="enter-hint" aria-hidden className="flex h-6 shrink-0 items-center gap-1 rounded-md border border-border bg-muted px-1.5 font-sans text-[11px] text-muted-foreground">
                <CornerDownLeftIcon className="size-3" />
                {'Enter'}
              </kbd>
            ) : null}
          </div>

          <div
            ref={lineRef}
            id={lineId}
            data-demo="interpretation"
            data-kind={line.kind}
            className={cn('flex flex-col', compact ? 'min-h-[38px] gap-0.5 pt-1.5 pl-0.5' : 'min-h-[50px] gap-1 pt-2 pl-0.5')}
          >
            <LineContent line={line} compact={compact} />
          </div>

          <div
            data-demo="popup"
            data-state={listOpen ? 'open' : 'closed'}
            className={cn('absolute inset-x-0 top-full z-20 rounded-xl bg-popover p-1 shadow-popover ring-1 ring-border', compact ? '-mt-1' : 'mt-0.5')}
            style={{
              opacity: listOpen ? 1 : 0,
              visibility: listOpen ? 'visible' : 'hidden',
              transform: listOpen || reduced ? 'translateY(0)' : 'translateY(-4px)',
              transition: `${popupTransition}, visibility 0s linear ${listOpen ? 0 : 180}ms`,
            }}
            onMouseDown={(event) => event.preventDefault()}
          >
            <div id={listboxId} role="listbox" aria-label={t('Suggestions')} data-demo="listbox">
              {suggestions.map((suggestion, index) => {
                const isActive = index === activeIndex && listOpen
                return (
                  <div
                    key={suggestion.phrase}
                    id={optionId(index)}
                    role="option"
                    aria-selected={isActive}
                    data-demo={`suggestion-${index}`}
                    onPointerMove={() => {
                      if (activeIndex !== index) setActiveIndex(index)
                    }}
                    onClick={() => commit(suggestion.phrase, suggestion.day, suggestion.reading)}
                    className={cn('flex cursor-default items-center gap-3 rounded-lg px-2.5 select-none', compact ? 'h-7 text-[12px]' : 'h-9 text-[13px] [@container_demo_(max-height:440px)]:h-8', isActive && 'bg-muted')}
                  >
                    <span className="min-w-0 flex-1 truncate text-foreground">
                      <Completion phrase={suggestion.phrase} typed={text} />
                    </span>
                    <span className="sr-only">, </span>
                    <span className={cn('shrink-0 text-muted-foreground tabular-nums', compact ? 'text-[11px]' : 'text-[12px]')}>{shortDate(suggestion.day)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {!compact ? (
          <div className="mt-5 [@container_demo_(max-height:440px)]:mt-3" data-demo="examples">
            <div className="mb-2 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('Try')}</div>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.map((example, index) => (
                <button
                  key={example}
                  type="button"
                  data-demo={`example-${index}`}
                  onClick={() => tryExample(t(example))}
                  className="h-7 rounded-full border border-border bg-card px-3 text-[12px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {t(example)}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

type LineData =
  | { kind: 'help'; text: string }
  | { kind: 'hint'; text: string }
  | { kind: 'warning'; text: string }
  | { kind: 'date'; day: number; rule: string }
  | { kind: 'accepted'; day: number; source: string; rule: string }

function LineContent({ line, compact }: { line: LineData; compact: boolean }) {
  const main = compact ? 'text-[12px]' : 'text-[13px]'
  const sub = compact ? 'text-[11px]' : 'text-[12px]'
  const icon = cn('shrink-0', compact ? 'size-3' : 'size-3.5')
  if (line.kind === 'date') {
    return (
      <>
        <div className={cn('flex min-w-0 items-center gap-1.5', main)}>
          <ArrowRightIcon className={cn(icon, 'text-accent-blue')} aria-hidden />
          <span data-demo="reading" className="flex min-w-0 items-center gap-1.5">
            <span className="truncate font-medium text-foreground">{longDate(line.day)}</span>
            <span className="shrink-0 text-muted-foreground">· {distance(line.day)}</span>
          </span>
        </div>
        <div className={cn('truncate text-muted-foreground', compact ? 'pl-[18px]' : 'pl-5', sub)}>{t('Understood as {rule}', { rule: line.rule })}</div>
      </>
    )
  }
  if (line.kind === 'accepted') {
    return (
      <>
        <div className={cn('flex min-w-0 items-center gap-1.5', main)}>
          <CheckIcon className={cn(icon, 'text-success')} aria-hidden />
          <span data-demo="reading" className="truncate text-foreground">
            {t('“{text}” understood as {rule}', { text: line.source, rule: line.rule })}
          </span>
        </div>
        <div className={cn('truncate text-muted-foreground', compact ? 'pl-[18px]' : 'pl-5', sub)}>{t('{distance} · type to change it', { distance: distance(line.day) })}</div>
      </>
    )
  }
  if (line.kind === 'warning') {
    return (
      <div className={cn('flex items-start gap-1.5 text-foreground', main)}>
        <TriangleAlertIcon className={cn(icon, 'mt-0.5 text-warning')} aria-hidden />
        <span>{line.text}</span>
      </div>
    )
  }
  return (
    <div className={cn('flex items-start gap-1.5 text-muted-foreground', main)}>
      <InfoIcon className={cn(icon, 'mt-0.5')} aria-hidden />
      <span>{line.text}</span>
    </div>
  )
}

/** The phrase with the typed part quiet and the completion in full strength. */
function Completion({ phrase, typed }: { phrase: string; typed: string }) {
  const query = typed.trim().replace(/\s+/g, ' ').toLowerCase()
  const lower = phrase.toLowerCase()
  if (!query) return <>{phrase}</>
  const word = lower.indexOf(` ${query}`)
  const start = lower.startsWith(query) ? 0 : word === -1 ? -1 : word + 1
  if (start === -1) return <>{phrase}</>
  return (
    <>
      {phrase.slice(0, start)}
      <span className="text-muted-foreground">{phrase.slice(start, start + query.length)}</span>
      <span className="font-medium">{phrase.slice(start + query.length)}</span>
    </>
  )
}

/* ———————————————————— Baseline: YYYY-MM-DD only ———————————————————— */

function StrictField({ compact }: { compact: boolean }) {
  const uid = useId()
  const [text, setText] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'saved'>('idle')
  const [saved, setSaved] = useState<number | null>(null)

  const submit = () => {
    const day = parseIsoDate(text)
    if (day === null) {
      setState('error')
      return
    }
    setSaved(day)
    setState('saved')
  }

  return (
    <div data-demo="window" className="relative size-full overflow-hidden bg-card">
      <div className={cn('mx-auto flex flex-col', compact ? 'h-full w-full justify-center px-4 pb-1' : STAGE_COLUMN)}>
        {!compact ? (
          <div className="mb-6 [@container_demo_(max-height:440px)]:mb-4">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('New task')}</div>
            <div className="mt-0.5 text-[17px] font-semibold tracking-tight text-foreground">{t('Send the Q4 report to Finance')}</div>
          </div>
        ) : null}
        <div className={cn('flex items-baseline justify-between gap-3', compact ? 'mb-1' : 'mb-1.5')}>
          <label htmlFor={`${uid}-input`} className={cn('font-medium text-foreground', compact ? 'text-[11.5px]' : 'text-[12.5px]')}>
            {t('Due date')}
          </label>
          <span className={cn('text-muted-foreground tabular-nums', compact ? 'text-[10.5px]' : 'text-[11.5px]')}>{t('Today: {date}', { date: shortDate(DEMO_TODAY) })}</span>
        </div>
        <input
          id={`${uid}-input`}
          data-demo="input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={state === 'error' || undefined}
          aria-describedby={`${uid}-message`}
          placeholder={t('YYYY-MM-DD')}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            event.preventDefault()
            submit()
          }}
          className={cn(
            'w-full rounded-lg border bg-card text-foreground shadow-xs outline-none placeholder:text-tertiary focus-visible:ring-2',
            compact ? 'h-8 px-2 text-[12.5px]' : 'h-10 px-3 text-[13.5px]',
            state === 'error' ? 'border-destructive focus-visible:ring-destructive/30' : 'border-border focus-visible:ring-focus/30',
          )}
        />
        <div id={`${uid}-message`} data-demo="message" className={cn(compact ? 'min-h-[38px] pt-1.5 text-[12px]' : 'min-h-[50px] pt-2 text-[13px]')}>
          {state === 'error' ? (
            <span role="alert" className="text-destructive">
              {t('Invalid date. Use the format YYYY-MM-DD.')}
            </span>
          ) : state === 'saved' && saved !== null ? (
            <span className="text-foreground">{t('Saved: {date}', { date: isoDate(saved) })}</span>
          ) : (
            <span className="text-muted-foreground">{t('Format: YYYY-MM-DD')}</span>
          )}
        </div>
      </div>
    </div>
  )
}

/* ———————————————————— Automatic demonstration ———————————————————— */

const INPUT = '[data-demo="input"]'
/** The first line under the field: the date while typing, the accepted reading after Enter. */
const READING = '[data-demo="reading"]'

export const script: ScriptFactory<NaturalLanguageDateInputConfig> = (b, { size, variant, config }) => {
  if (variant === 'baseline') {
    const card = size === 'card'
    return [
      card ? null : b.caption('The strict field accepts only YYYY-MM-DD'),
      b.pointer('mouse', { at: [0.82, 0.88] }),
      ...b.click(INPUT, { moveDuration: card ? 600 : 800 }),
      b.type(INPUT, t('next fri'), { perChar: card ? 90 : 110 }),
      b.key('Enter'),
      b.wait(card ? 700 : 1300),
      card ? null : b.caption('You work out the date yourself and type it in exactly that format'),
      b.clear(INPUT),
      b.type(INPUT, isoDate(DEMO_TODAY + 7), { perChar: card ? 70 : 100 }),
      b.key('Enter'),
      b.wait(card ? 900 : 1400),
      b.hidePointer(),
      card ? null : b.caption(null),
    ]
  }

  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.82, 0.9] }),
      ...b.click(INPUT, { moveDuration: 600 }),
      b.clear(INPUT),
      ...(config.suggestions
        ? [b.type(INPUT, t('tom'), { perChar: 150 }), b.wait(500), b.key('ArrowDown'), b.wait(300)]
        : [b.type(INPUT, t('tomorrow'), { perChar: 90 }), b.wait(500)]),
      b.key('Enter'),
      b.wait(1300),
      b.hidePointer(),
    ]
  }

  return [
    b.mark('Type'),
    b.caption('Type a date the way you would say it'),
    b.pointer('mouse', { at: [0.82, 0.86] }),
    ...b.click(INPUT, { moveDuration: 850 }),
    b.type(INPUT, t('next fri'), { perChar: 110 }),
    config.liveInterpretation
      ? b.notice('The field reads the words while you type and shows the full date', { target: READING, placement: 'right', hold: 1800 })
      : b.notice('Live interpretation is off: the date appears after Enter', { target: INPUT, placement: 'top', hold: 1700 }),
    b.wait(1900),
    b.caption('Enter accepts the date'),
    b.key('Enter'),
    b.notice('The field shows the resolved date and says how it read the words', { target: READING, placement: 'right', hold: 1800 }),
    b.wait(1900),
    b.mark('Complete'),
    ...(config.suggestions
      ? [
          b.caption('Suggestions complete partial words, each with its date'),
          b.clear(INPUT),
          b.type(INPUT, t('tom'), { perChar: 140 }),
          b.wait(500),
          b.key('ArrowDown'),
          b.notice('Arrow keys move through the list; focus stays in the field', { target: '[data-demo="suggestion-0"]', placement: 'bottom', hold: 1400 }),
          b.wait(1500),
        ]
      : [b.caption('Suggestions are off: type the whole word'), b.clear(INPUT), b.type(INPUT, t('tomorrow'), { perChar: 100 }), b.wait(900)]),
    b.key('Enter'),
    b.wait(1300),
    b.hidePointer(),
    b.caption(null),
  ]
}
