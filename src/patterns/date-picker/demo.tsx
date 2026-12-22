import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { CalendarDaysIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, CircleAlertIcon, TruckIcon } from 'lucide-react'
import { useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory, Target } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { DEMO_TODAY, addMonths, addYears, dayIndex, dayParts, daysInMonth, firstOfMonth, isValidDate, isoDate, isoWeek, monthKey, monthOfKey, startOfWeek, weekdayPosition } from '@/lib/calendar'
import type { WeekStart } from '@/lib/calendar'
import type { DatePickerConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ——— Text: month and weekday names are text, so they live here and go through `t` ——— */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEKDAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export type DateFormat = 'dmy' | 'mdy' | 'ymd'
const FORMAT_HINT: Record<DateFormat, string> = { dmy: 'DD/MM/YYYY', mdy: 'MM/DD/YYYY', ymd: 'YYYY-MM-DD' }
/** The example in the format message: 24 December 2026. */
const EXAMPLE = dayIndex(2026, 11, 24)

const pad = (value: number) => String(value).padStart(2, '0')

/** The field's text for a day: `22/12/2026` (German `22.12.2026`), `12/22/2026` or `2026-12-22`. */
export function formatField(day: number, format: DateFormat) {
  if (format === 'ymd') return isoDate(day)
  const { y, m, d } = dayParts(day)
  const vars = { day: pad(d), month: pad(m + 1), year: String(y).padStart(4, '0') }
  return format === 'mdy' ? t('{month}/{day}/{year}', vars) : t('{day}/{month}/{year}', vars)
}

/** “Tuesday, 22 December 2026” (German „Dienstag, 22. Dezember 2026“). */
export function dateWords(day: number) {
  const { y, m, d, dow } = dayParts(day)
  return t('{weekday}, {day} {month} {year}', { weekday: t(WEEKDAYS[dow]), day: d, month: t(MONTHS[m]), year: y })
}
const dateShort = (day: number) => {
  const { y, m, d } = dayParts(day)
  return t('{day} {month} {year}', { day: d, month: t(MONTHS[m]), year: y })
}
const monthTitle = (key: number) => {
  const { year, month } = monthOfKey(key)
  return t('{month} {year}', { month: t(MONTHS[month]), year })
}
function relative(day: number) {
  const distance = day - DEMO_TODAY
  if (distance === 0) return t('today')
  if (distance === 1) return t('tomorrow')
  return distance > 0 ? t.n(distance, 'in {count} day', 'in {count} days') : t.n(-distance, '{count} day ago', '{count} days ago')
}

/* ——— Parsing: lenient about separators and short forms, strict about the calendar ——— */
export type ParseResult =
  | { kind: 'empty' }
  | { kind: 'date'; day: number }
  | { kind: 'format' }
  | { kind: 'month'; month: number }
  | { kind: 'day'; year: number; month: number; days: number }

/**
 * Reads a typed date in the field's order. Any of `/ . - space` separates the parts; day and month may have one
 * digit; a two-digit year means 20xx; a four-digit first part is always read as an ISO date (year first). Without a
 * year the next such day on or after today is meant (“24/12” → 24 December 2026, “5/1” → 5 January 2027).
 */
export function parseTypedDate(text: string, format: DateFormat, today = DEMO_TODAY): ParseResult {
  const trimmed = text.trim()
  if (!trimmed) return { kind: 'empty' }
  const groups = trimmed.split(/[\s./-]+/).filter(Boolean)
  if (groups.length < 2 || groups.length > 3 || !groups.every((group) => /^\d+$/.test(group))) return { kind: 'format' }
  let yearText: string | null = null
  let monthText: string
  let dayText: string
  if (groups.length === 3 && (groups[0].length >= 3 || format === 'ymd')) [yearText, monthText, dayText] = groups
  else if (groups.length === 3 && format === 'mdy') [monthText, dayText, yearText] = groups
  else if (groups.length === 3) [dayText, monthText, yearText] = groups
  else if (format === 'dmy') [dayText, monthText] = groups
  else [monthText, dayText] = groups
  if (dayText.length > 2 || monthText.length > 2) return { kind: 'format' }
  const month = Number(monthText)
  const dayOfMonth = Number(dayText)
  if (dayOfMonth < 1) return { kind: 'format' }
  if (month < 1 || month > 12) return { kind: 'month', month }
  let year: number
  if (yearText === null) {
    const current = dayParts(today).y
    year = isValidDate(current, month - 1, dayOfMonth) && dayIndex(current, month - 1, dayOfMonth) >= today ? current : current + 1
  } else if (yearText.length === 2) year = 2000 + Number(yearText)
  else if (yearText.length === 4 && Number(yearText) >= 1000) year = Number(yearText)
  else return { kind: 'format' }
  const days = daysInMonth(year, month - 1)
  if (dayOfMonth > days) return { kind: 'day', year, month: month - 1, days }
  return { kind: 'date', day: dayIndex(year, month - 1, dayOfMonth) }
}

/* ——— Availability: the demo is a delivery date, so past days and Sundays cannot be chosen ——— */
export type Reason = 'past' | 'sunday'
const REASON_TEXT: Record<Reason, string> = { past: 'in the past', sunday: 'no deliveries on Sundays' }

export function unavailableReason(day: number, disablePast: boolean): Reason | null {
  if (disablePast && day < DEMO_TODAY) return 'past'
  if (dayParts(day).dow === 0) return 'sunday'
  return null
}

type FieldError = { kind: 'format' } | { kind: 'month'; month: number } | { kind: 'day'; year: number; month: number; days: number } | { kind: Reason; day: number }

function errorMessage(error: FieldError, format: DateFormat) {
  switch (error.kind) {
    case 'format':
      return t('Enter the date as {format}, for example {example}.', { format: t(FORMAT_HINT[format]), example: formatField(EXAMPLE, format) })
    case 'month':
      return t('There is no month {month}. Use a number from 1 to 12.', { month: error.month })
    case 'day':
      return t('{month} {year} has only {count} days.', { month: t(MONTHS[error.month]), year: error.year, count: error.days })
    case 'past':
      return t('{date} is in the past. Choose today or a later day.', { date: dateShort(error.day) })
    case 'sunday':
      return t('{date} is a Sunday. We deliver Monday to Saturday.', { date: dateShort(error.day) })
  }
}

/** Rows of seven day numbers: always six in the stage (the panel never changes height), as many as needed in the card. */
function calendarWeeks(key: number, weekStart: WeekStart, fixed: boolean) {
  const first = firstOfMonth(key)
  const start = startOfWeek(first, weekStart)
  const { year, month } = monthOfKey(key)
  const rows = fixed ? 6 : Math.ceil((first - start + daysInMonth(year, month)) / 7)
  return Array.from({ length: rows }, (_, row) => Array.from({ length: 7 }, (_, col) => start + row * 7 + col))
}

/** The card opens on a chosen day so the idle preview shows every state at once. */
const CARD_VALUE = dayIndex(2026, 11, 22)
/** Sample order in the stage's summary column. */
const ORDER: Array<[string, string]> = [
  ['Oak Desk Lamp', '$89.00'],
  ['Linen Lampshade', '$34.00'],
]

/*
 * Checkout layout of both variants (so the comparison lines up): one column, or on wide stages the form beside
 * an order summary card that also holds the arrival line and the button. Every element exists once.
 */
const CHECKOUT =
  'mx-auto grid w-full max-w-[460px] grid-cols-1 px-7 pt-7 @max-[519px]/demo:px-6 @min-[720px]/demo:max-w-[800px] @min-[720px]/demo:grid-cols-[minmax(0,1fr)_280px] @min-[720px]/demo:grid-rows-[auto_auto_1fr] @min-[720px]/demo:gap-x-10 [@container_demo_(max-height:499px)]:pt-4'
const CHECKOUT_MAIN = 'flex min-w-0 flex-col @min-[720px]/demo:col-start-1 @min-[720px]/demo:row-span-3 @min-[720px]/demo:row-start-1'
const CHECKOUT_FOOTER =
  'mt-5 flex items-center gap-3 border-t border-separator pt-4 [@container_demo_(max-width:719px)_and_(max-height:499px)]:mt-3 [@container_demo_(max-width:719px)_and_(max-height:499px)]:pt-3 @min-[720px]/demo:col-start-2 @min-[720px]/demo:row-start-2 @min-[720px]/demo:mt-0 @min-[720px]/demo:flex-col @min-[720px]/demo:items-stretch @min-[720px]/demo:gap-4 @min-[720px]/demo:border-t-0 @min-[720px]/demo:p-4'
const CHECKOUT_BUTTON =
  'h-9 shrink-0 rounded-lg bg-primary px-4 text-[13px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card @min-[720px]/demo:h-10 @min-[720px]/demo:w-full'

function OrderSummary() {
  return (
    <>
      <div aria-hidden className="hidden rounded-xl border border-separator bg-muted/40 @min-[720px]/demo:col-start-2 @min-[720px]/demo:row-span-2 @min-[720px]/demo:row-start-1 @min-[720px]/demo:block" />
      <aside aria-label={t('Order summary')} className="hidden px-4 pt-4 @min-[720px]/demo:col-start-2 @min-[720px]/demo:row-start-1 @min-[720px]/demo:block">
        <div className="text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('Order summary')}</div>
        <dl className="mt-3 space-y-2 text-[13px] [@container_demo_(max-height:499px)]:mt-2 [@container_demo_(max-height:499px)]:space-y-1.5">
          {ORDER.map(([item, price]) => (
            <div key={item} className="flex justify-between gap-3">
              <dt className="truncate text-foreground">{t(item)}</dt>
              <dd className="text-foreground tabular-nums">{t(price)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{t('Delivery')}</dt>
            <dd className="text-muted-foreground">{t('Free')}</dd>
          </div>
        </dl>
        <div className="mt-3 flex justify-between gap-3 border-t border-separator pt-3 text-[14px] font-semibold text-foreground [@container_demo_(max-height:499px)]:mt-2 [@container_demo_(max-height:499px)]:pt-2">
          <span>{t('Total')}</span>
          <span className="tabular-nums">{t('$123.00')}</span>
        </div>
      </aside>
    </>
  )
}

function Arrival({ confirmed, label, date, className }: { confirmed: boolean; label: string; date: string; className?: string }) {
  return (
    <div className={cn('flex min-w-0 flex-1 items-center gap-3', className)}>
      <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', confirmed ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground')}>
        {confirmed ? <CheckIcon className="size-[18px]" aria-hidden /> : <TruckIcon className="size-[18px]" aria-hidden />}
      </span>
      <div data-demo="summary" className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[12px] text-muted-foreground">{label}</div>
        <div className="mt-0.5 truncate text-[13.5px] font-medium text-foreground">{date}</div>
      </div>
    </div>
  )
}

export default function DatePickerDemo({ config, variant, size }: DemoProps<DatePickerConfig>) {
  return variant === 'baseline' ? <Baseline config={config} compact={size === 'card'} /> : <Picker config={config} compact={size === 'card'} />
}

function Picker({ config, compact }: { config: DatePickerConfig; compact: boolean }) {
  const uid = useId()
  const reduced = useReducedMotionAlternative()
  const weekStart = config.weekStart as WeekStart
  const format = config.format as DateFormat
  const initial = compact ? CARD_VALUE : null

  const [value, setValue] = useState<number | null>(initial)
  /** Text the person is editing; `null` shows the formatted value. */
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<FieldError | null>(null)
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(monthKey(initial ?? DEMO_TODAY))
  const [focusDay, setFocusDay] = useState(initial ?? DEMO_TODAY)
  const [hoverDay, setHoverDay] = useState<number | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [gridFocused, setGridFocused] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const bodyRef = useRef<HTMLTableSectionElement>(null)
  const wantFocus = useRef(false)

  const shown = compact || open
  const text = draft ?? (value === null ? '' : formatField(value, format))
  const minMonth = config.disablePast ? monthKey(DEMO_TODAY) : Number.NEGATIVE_INFINITY

  /* ——— Focus and motion ——— */
  // Roving tabindex: after keyboard navigation or opening, focus the button of the focused day.
  useLayoutEffect(() => {
    if (!wantFocus.current || !open) return
    wantFocus.current = false
    dialogRef.current?.querySelector<HTMLElement>(`[data-day="${focusDay}"]`)?.focus({ preventScroll: true })
  }, [focusDay, open, view])

  // A month change slides the days in from the side of travel (reduced motion: a short fade only).
  const lastView = useRef(view)
  const wasShown = useRef(shown)
  useLayoutEffect(() => {
    const previous = lastView.current
    const visibleBefore = wasShown.current
    lastView.current = view
    wasShown.current = shown
    const body = bodyRef.current
    if (!visibleBefore || !shown || previous === view || !body || typeof body.animate !== 'function') return
    const direction = view > previous ? 1 : -1
    body.animate(
      reduced ? [{ opacity: 0.35 }, { opacity: 1 }] : [{ opacity: 0.2, transform: `translateX(${direction * 14}px)` }, { opacity: 1, transform: 'none' }],
      { duration: reduced ? 120 : 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }, [view, shown, reduced])

  /* ——— Actions ——— */
  const openDialog = (target: number) => {
    setFocusDay(target)
    setView(monthKey(target))
    setHoverDay(null)
    setOpen(true)
    wantFocus.current = true
  }
  const closeDialog = (returnFocus: boolean) => {
    setOpen(false)
    setHoverDay(null)
    setGridFocused(false)
    if (returnFocus) inputRef.current?.focus({ preventScroll: true })
  }
  /** The calendar opens on a typed date (even one that is not allowed), else on the value, else on today. */
  const openTarget = () => {
    const parsed = draft === null ? null : parseTypedDate(draft, format)
    return parsed?.kind === 'date' ? parsed.day : (value ?? DEMO_TODAY)
  }

  const choose = (day: number) => {
    const reason = unavailableReason(day, config.disablePast)
    if (reason) {
      setAnnounce(t('{date} is unavailable: {reason}.', { date: dateWords(day), reason: t(REASON_TEXT[reason]) }))
      return
    }
    setValue(day)
    setDraft(null)
    setError(null)
    setConfirmed(false)
    setFocusDay(day)
    setView(monthKey(day))
    setAnnounce(t('Delivery date: {date}', { date: dateWords(day) }))
    if (config.closeOnSelect && !compact) closeDialog(true)
  }

  const fail = (next: FieldError) => {
    setValue(null)
    setError(next)
    setAnnounce(errorMessage(next, format))
  }

  /** Enter or blur: parse the text, then accept it, explain why not, or clear the field. */
  const commit = (raw: string) => {
    const result = parseTypedDate(raw, format)
    setConfirmed(false)
    if (result.kind === 'empty') {
      if (value !== null) setAnnounce(t('Delivery date cleared'))
      setValue(null)
      setDraft(null)
      setError(null)
      return
    }
    if (result.kind !== 'date') {
      fail(result)
      return
    }
    // The calendar follows any date that exists, also one that cannot be chosen.
    setFocusDay(result.day)
    setView(monthKey(result.day))
    const reason = unavailableReason(result.day, config.disablePast)
    if (reason) {
      fail({ kind: reason, day: result.day })
      return
    }
    setValue(result.day)
    setDraft(null)
    setError(null)
    setAnnounce(t('Delivery date: {date}', { date: dateWords(result.day) }))
  }

  const clear = () => {
    setValue(null)
    setDraft(null)
    setError(null)
    setConfirmed(false)
    setAnnounce(t('Delivery date cleared'))
    if (config.closeOnSelect) closeDialog(true)
  }

  const moveFocus = (day: number) => {
    wantFocus.current = true
    setFocusDay(day)
    if (monthKey(day) !== view) setView(monthKey(day))
  }
  const stepMonth = (delta: number) => {
    const next = view + delta
    if (next < minMonth) return
    setView(next)
    // The grid's tab stop moves along, so Tab from the buttons lands in the visible month.
    setFocusDay(addMonths(focusDay, monthKey(focusDay) === view ? delta : next - monthKey(focusDay)))
  }

  /* ——— Keyboard: the APG date picker model ——— */
  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const target = openTarget()
      if (draft !== null) commit(draft)
      openDialog(target)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      commit(text)
    } else if (event.key === 'Escape' && open) {
      event.preventDefault()
      closeDialog(false)
    }
  }

  const onGridKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const current = focusDay
    const position = weekdayPosition(current, weekStart)
    let next: number
    switch (event.key) {
      case 'ArrowRight':
        next = current + 1
        break
      case 'ArrowLeft':
        next = current - 1
        break
      case 'ArrowDown':
        next = current + 7
        break
      case 'ArrowUp':
        next = current - 7
        break
      case 'Home':
        next = current - position
        break
      case 'End':
        next = current + 6 - position
        break
      case 'PageDown':
        next = event.shiftKey ? addYears(current, 1) : addMonths(current, 1)
        break
      case 'PageUp':
        next = event.shiftKey ? addYears(current, -1) : addMonths(current, -1)
        break
      case 'Enter':
      case ' ':
        // Real Enter and Space activate the focused day button natively (its click handler chooses it).
        if (!event.nativeEvent.isTrusted) {
          event.preventDefault()
          choose(current)
        }
        return
      default:
        return
    }
    event.preventDefault()
    if (monthKey(next) < minMonth) return
    moveFocus(next)
  }

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeDialog(true)
    } else if (event.key === 'Tab' && dialogRef.current) {
      // Tab cycles through the dialog: month buttons, the grid (one stop), the footer buttons.
      const stops = [...dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])')].filter((element) => element.tabIndex >= 0)
      if (!stops.length) return
      event.preventDefault()
      const index = stops.indexOf(event.target as HTMLElement)
      stops[(index + (event.shiftKey ? -1 : 1) + stops.length) % stops.length].focus({ preventScroll: true })
    }
  }

  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    setKeyboard(false)
    if (!open || compact) return
    const target = event.target as Node
    if (dialogRef.current?.contains(target) || groupRef.current?.contains(target)) return
    closeDialog(false)
  }

  /* ——— Rendering ——— */
  const inputId = `${uid}-input`
  const hintId = `${uid}-hint`
  const errorId = `${uid}-error`
  const dialogId = `${uid}-dialog`
  const headingId = `${uid}-heading`
  const weeks = calendarWeeks(view, weekStart, !compact)
  const weekdays = weekStart === 'monday' ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6]
  const formatHint = t(FORMAT_HINT[format])
  const cellHeight = compact ? 'h-[21px]' : `h-8 [@container_demo_(max-height:499px)]:h-7`

  const dayCell = (day: number) => {
    const inMonth = monthKey(day) === view
    if (!inMonth && !config.showOutsideDays) return <td key={day} aria-hidden className={cellHeight} />
    const reason = unavailableReason(day, config.disablePast)
    const selected = value === day
    const today = day === DEMO_TODAY
    const focusRing = keyboard && gridFocused && inMonth && day === focusDay
    const hovered = hoverDay === day && !reason && !selected
    let label = dateWords(day)
    if (today) label = t('{date}, today', { date: label })
    if (selected) label = t('{date}, selected', { date: label })
    if (reason) label = t('{date}, unavailable: {reason}', { date: label, reason: t(REASON_TEXT[reason]) })
    return (
      <td key={day} aria-selected={selected || undefined} className={cn('p-0 text-center', cellHeight)}>
        <button
          type="button"
          tabIndex={inMonth && day === focusDay ? 0 : -1}
          data-day={day}
          data-demo={`day-${isoDate(day)}`}
          aria-label={label}
          aria-disabled={reason ? true : undefined}
          aria-current={today ? 'date' : undefined}
          onClick={() => {
            if (inMonth) setFocusDay(day)
            choose(day)
          }}
          onFocus={() => {
            if (inMonth) setFocusDay(day)
          }}
          onPointerEnter={() => setHoverDay(day)}
          onPointerLeave={() => setHoverDay((current) => (current === day ? null : current))}
          className={cn(
            'relative mx-auto flex items-center justify-center rounded-full tabular-nums outline-none transition-colors duration-100',
            compact ? 'size-[21px] text-[10.5px]' : `size-8 text-[13px] [@container_demo_(max-height:499px)]:size-7 [@container_demo_(max-height:499px)]:text-[12px]`,
            selected
              ? 'bg-primary font-semibold text-primary-foreground'
              : reason
                ? cn('cursor-not-allowed text-muted-foreground/45', reason === 'sunday' && 'line-through decoration-muted-foreground/45')
                : today
                  ? 'font-semibold text-accent-blue-text'
                  : inMonth
                    ? 'text-foreground'
                    : 'text-tertiary',
            hovered && 'bg-muted',
            focusRing && 'ring-2 ring-focus ring-offset-2 ring-offset-popover',
          )}
        >
          {dayParts(day).d}
          {today ? (
            <span
              aria-hidden
              className={cn('absolute left-1/2 -translate-x-1/2 rounded-full', compact ? 'bottom-[2px] size-[3px]' : 'bottom-1 size-1', selected ? 'bg-primary-foreground' : 'bg-accent-blue')}
            />
          ) : null}
        </button>
      </td>
    )
  }

  // Rendered open and hidden with visibility, so it can fade out; a native dialog needs no extra role.
  const calendar = (
    <dialog
      open
      ref={dialogRef}
      id={dialogId}
      aria-modal={compact ? undefined : true}
      aria-label={t('Choose a delivery date')}
      data-demo="calendar"
      data-state={shown ? 'open' : 'closed'}
      onKeyDown={onDialogKeyDown}
      className={cn(
        'rounded-xl bg-popover text-popover-foreground shadow-popover ring-1 ring-border',
        compact
          ? 'static w-full p-[5px]'
          : cn(
              `absolute top-full left-0 z-20 mt-1.5 origin-top-left p-3 [@container_demo_(max-height:499px)]:mt-1 [@container_demo_(max-height:499px)]:p-2`,
              config.showWeekNumbers ? `w-[304px] [@container_demo_(max-height:499px)]:w-[264px]` : `w-[276px] [@container_demo_(max-height:499px)]:w-[240px]`,
            ),
      )}
      style={
        compact
          ? undefined
          : {
              opacity: open ? 1 : 0,
              visibility: open ? 'visible' : 'hidden',
              transform: open || reduced ? 'none' : 'translateY(-4px) scale(0.98)',
              transition: `opacity ${reduced ? 120 : 150}ms linear, transform ${reduced ? 0 : 200}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${open ? 0 : 150}ms`,
            }
      }
    >
      <div className={cn('flex items-center justify-between', compact ? 'h-[18px]' : `mb-1 h-8 [@container_demo_(max-height:499px)]:h-7`)}>
        <NavButton label={t('Previous month')} compact={compact} disabled={view <= minMonth} onClick={() => stepMonth(-1)}>
          <ChevronLeftIcon className={compact ? 'size-3' : 'size-4'} aria-hidden />
        </NavButton>
        <h3 id={headingId} aria-live="polite" className={cn('font-semibold text-foreground', compact ? 'text-[11px]' : 'text-[14px]')}>
          {monthTitle(view)}
        </h3>
        <NavButton label={t('Next month')} compact={compact} onClick={() => stepMonth(1)}>
          <ChevronRightIcon className={compact ? 'size-3' : 'size-4'} aria-hidden />
        </NavButton>
      </div>
      <table
        role="grid"
        aria-labelledby={headingId}
        data-demo="grid"
        className="w-full table-fixed border-separate border-spacing-0"
        onKeyDown={onGridKeyDown}
        onFocus={() => setGridFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setGridFocused(false)
        }}
      >
        <thead>
          <tr>
            {config.showWeekNumbers ? (
              <th scope="col" className={cn('font-medium text-tertiary', compact ? 'h-[15px] w-[18px] text-[8.5px]' : `h-6 w-7 text-[10.5px] [@container_demo_(max-height:499px)]:h-5 [@container_demo_(max-height:499px)]:w-6`)}>
                <span aria-hidden>{t('Wk')}</span>
                <span className="sr-only">{t('Week')}</span>
              </th>
            ) : null}
            {weekdays.map((dow) => (
              <th key={dow} scope="col" abbr={t(WEEKDAYS[dow])} className={cn('font-medium text-muted-foreground', compact ? 'h-[15px] text-[9.5px]' : `h-6 text-[11.5px] [@container_demo_(max-height:499px)]:h-5 [@container_demo_(max-height:499px)]:text-[11px]`)}>
                {t(WEEKDAYS_SHORT[dow])}
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={bodyRef}>
          {weeks.map((week) => {
            const number = isoWeek(week[0] + (weekStart === 'sunday' ? 1 : 0)).week
            return (
              <tr key={week[0]}>
                {config.showWeekNumbers ? (
                  <th scope="row" className={cn('font-normal text-tertiary tabular-nums', compact ? 'text-[8.5px]' : `text-[10.5px]`)}>
                    <span className="sr-only">{t('Week {week}', { week: number })}</span>
                    <span aria-hidden>{number}</span>
                  </th>
                ) : null}
                {week.map(dayCell)}
              </tr>
            )
          })}
        </tbody>
      </table>
      {compact ? null : (
        <div className={`mt-2 flex items-center gap-1 border-t border-separator pt-2 [@container_demo_(max-height:499px)]:mt-1.5 [@container_demo_(max-height:499px)]:pt-1.5`}>
          <FooterButton demo="today" disabled={unavailableReason(DEMO_TODAY, config.disablePast) !== null} onClick={() => choose(DEMO_TODAY)}>
            {t('Today')}
          </FooterButton>
          <FooterButton demo="clear" onClick={clear}>
            {t('Clear')}
          </FooterButton>
          {config.closeOnSelect ? null : (
            <button
              type="button"
              data-demo="done"
              onClick={() => closeDialog(true)}
              className={`ml-auto h-8 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-popover [@container_demo_(max-height:499px)]:h-7 [@container_demo_(max-height:499px)]:text-[12px]`}
            >
              {t('Done')}
            </button>
          )}
        </div>
      )}
    </dialog>
  )

  if (compact) {
    return (
      <div data-demo="window" className="relative flex size-full items-center justify-center overflow-hidden bg-card" onPointerDown={onRootPointerDown}>
        <div className="flex w-[232px] flex-col gap-1">
          <div className="flex h-[26px] items-center gap-2">
            <span className="shrink-0 text-[10.5px] font-medium text-muted-foreground">{t('Delivery date')}</span>
            <div className="flex h-full min-w-0 flex-1 items-center justify-between rounded-md bg-background pr-1.5 pl-2 shadow-xs ring-2 ring-focus/70">
              <span data-demo="field-value" className={cn('truncate text-[11.5px] tabular-nums', value === null ? 'text-tertiary' : 'font-medium text-foreground')}>
                {value === null ? formatHint : formatField(value, format)}
              </span>
              <CalendarDaysIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            </div>
          </div>
          {calendar}
        </div>
        <output className="sr-only" aria-live="polite">
          {announce}
        </output>
      </div>
    )
  }

  const invalid = error !== null
  return (
    <div
      data-demo="window"
      className="relative size-full overflow-hidden bg-card"
      onPointerDown={onRootPointerDown}
      onKeyDownCapture={() => {
        if (!keyboard) setKeyboard(true)
      }}
    >
      <div className={CHECKOUT}>
        <div className={CHECKOUT_MAIN}>
          <h2 className="text-[17px] font-semibold tracking-tight text-foreground [@container_demo_(max-height:499px)]:text-[15px]">{t('Delivery')}</h2>
          <p className="mt-1 text-[13px] text-muted-foreground [@container_demo_(max-height:499px)]:hidden">{t('Choose the day your order should arrive.')}</p>

          <label htmlFor={inputId} className="mt-5 text-[13px] font-medium text-foreground [@container_demo_(max-height:499px)]:mt-3">
            {t('Delivery date')}
          </label>
          <div ref={groupRef} className="relative mt-1.5 w-full max-w-[320px] [@container_demo_(max-height:499px)]:mt-1">
            <div
              className={cn(
                'flex h-10 items-center rounded-lg bg-background pr-1 pl-3 shadow-xs ring-1 transition-shadow duration-150 focus-within:ring-2 [@container_demo_(max-height:499px)]:h-9',
                invalid ? 'ring-destructive' : open ? 'ring-2 ring-focus' : 'ring-border focus-within:ring-focus',
              )}
            >
              <input
                ref={inputRef}
                id={inputId}
                data-demo="input"
                type="text"
                role="combobox"
                autoComplete="off"
                spellCheck={false}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={dialogId}
                aria-autocomplete="none"
                aria-invalid={invalid || undefined}
                aria-describedby={invalid ? `${errorId} ${hintId}` : hintId}
                placeholder={formatHint}
                value={text}
                onChange={(event) => {
                  const next = event.target.value
                  setDraft(next)
                  setError(null)
                  setConfirmed(false)
                  // While the calendar is open it follows a complete typed date at once.
                  const parsed = open ? parseTypedDate(next, format) : null
                  if (parsed?.kind === 'date') {
                    setFocusDay(parsed.day)
                    setView(monthKey(parsed.day))
                  }
                }}
                onBlur={() => {
                  if (draft !== null) commit(draft)
                }}
                onKeyDown={onInputKeyDown}
                className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-foreground tabular-nums outline-none placeholder:text-tertiary"
              />
              <button
                type="button"
                data-demo="calendar-button"
                aria-label={t('Choose date')}
                onClick={() => (open ? closeDialog(true) : openDialog(openTarget()))}
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-solid focus-visible:outline-focus [@container_demo_(max-height:499px)]:size-7',
                  open && 'bg-muted text-foreground',
                )}
              >
                <CalendarDaysIcon className="size-[18px]" aria-hidden />
              </button>
            </div>
            {calendar}
          </div>
          {/* Text under the open calendar is hidden rather than left half-covered. */}
          <div className={cn('mt-1.5 min-h-5 text-[12.5px] leading-5 [@container_demo_(max-height:499px)]:mt-1', open && 'invisible')}>
            {invalid ? (
              <p id={errorId} data-demo="message" className="flex items-start gap-1.5 text-foreground">
                <CircleAlertIcon className="mt-[3px] size-3.5 shrink-0 text-destructive" aria-hidden />
                <span>{errorMessage(error, format)}</span>
              </p>
            ) : null}
            <p id={hintId} className={invalid ? 'sr-only' : 'text-muted-foreground'}>
              {t('Format {format}. We deliver Monday to Saturday.', { format: formatHint })}
            </p>
          </div>

        </div>

        <OrderSummary />
        <div className={CHECKOUT_FOOTER}>
          {/* Below the open calendar on narrow stages; beside it on wide ones. */}
          <Arrival
            confirmed={confirmed}
            label={confirmed ? t('Delivery scheduled') : value === null ? t('Arrives') : t('Arrives {when}', { when: relative(value) })}
            date={value === null ? t('Earliest available day') : dateWords(value)}
            className={cn(open && 'invisible @min-[720px]/demo:visible')}
          />
          <button
            type="button"
            data-demo="continue"
            onClick={() => {
              if (draft !== null) {
                commit(draft)
                return
              }
              if (error === null) {
                setConfirmed(true)
                setAnnounce(value === null ? t('Delivery scheduled for the earliest available day') : t('Delivery scheduled for {date}', { date: dateWords(value) }))
              }
            }}
            className={CHECKOUT_BUTTON}
          >
            {t('Continue')}
          </button>
        </div>
      </div>
      <output className="sr-only" aria-live="polite">
        {announce}
      </output>
    </div>
  )
}

function NavButton({ label, compact, disabled, onClick, children }: { label: string; compact: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      // aria-disabled keeps the focus on the button when the last month is reached; a disabled button would drop it to the body.
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      className={cn(
        'flex items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus aria-disabled:opacity-35',
        compact ? 'size-[18px]' : `size-8 [@container_demo_(max-height:499px)]:size-7`,
      )}
    >
      {children}
    </button>
  )
}

function FooterButton({ demo, disabled, onClick, children }: { demo: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      data-demo={demo}
      disabled={disabled}
      onClick={onClick}
      className={`h-8 rounded-md px-2.5 text-[13px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:text-muted-foreground disabled:opacity-50 [@container_demo_(max-height:499px)]:h-7 [@container_demo_(max-height:499px)]:text-[12px]`}
    >
      {children}
    </button>
  )
}

/* ——— Baseline: a plain text field with a format hint; the date is checked only when the form is submitted ——— */
function Baseline({ config, compact }: { config: DatePickerConfig; compact: boolean }) {
  const uid = useId()
  const format = config.format as DateFormat
  const [text, setText] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [accepted, setAccepted] = useState<number | null>(null)
  const formatHint = t(FORMAT_HINT[format])

  const submit = () => {
    const result = parseTypedDate(text, format)
    if (result.kind === 'empty') setMessage(t('Enter a delivery date.'))
    else if (result.kind !== 'date') setMessage(t('Enter a valid date as {format}.', { format: formatHint }))
    else if (unavailableReason(result.day, config.disablePast)) setMessage(t('We can’t deliver on this date. Choose another day.'))
    else {
      setMessage(null)
      setAccepted(result.day)
      return
    }
    setAccepted(null)
  }

  const inputId = `${uid}-input`
  const messageId = `${uid}-message`
  return (
    <div data-demo="window" className={cn('relative size-full overflow-hidden bg-card', compact && 'flex items-center justify-center')}>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className={compact ? 'mx-auto flex w-full max-w-[260px] flex-col px-3' : CHECKOUT}
      >
        <div className={compact ? 'flex flex-col' : CHECKOUT_MAIN}>
          {compact ? null : (
            <>
              <h2 className="text-[17px] font-semibold tracking-tight text-foreground [@container_demo_(max-height:499px)]:text-[15px]">{t('Delivery')}</h2>
              <p className="mt-1 text-[13px] text-muted-foreground [@container_demo_(max-height:499px)]:hidden">{t('Choose the day your order should arrive.')}</p>
            </>
          )}
          <label htmlFor={inputId} className={cn('font-medium text-foreground', compact ? 'text-[11px]' : 'mt-5 text-[13px] [@container_demo_(max-height:499px)]:mt-3')}>
            {t('Delivery date')}
          </label>
          <input
            id={inputId}
            data-demo="input"
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder={formatHint}
            aria-invalid={message ? true : undefined}
            aria-describedby={message ? `${messageId} ${uid}-hint` : `${uid}-hint`}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className={cn(
              'mt-1.5 w-full max-w-[320px] rounded-lg bg-background px-3 text-foreground tabular-nums shadow-xs ring-1 outline-none placeholder:text-tertiary focus-visible:ring-2',
              compact ? 'h-8 text-[12px]' : 'h-10 text-[14px] [@container_demo_(max-height:499px)]:h-9',
              message ? 'ring-destructive focus-visible:ring-destructive' : 'ring-border focus-visible:ring-focus',
            )}
          />
          <div className={cn('mt-1.5 leading-5', compact ? 'min-h-4 text-[10.5px] leading-4' : 'min-h-5 text-[12.5px]')}>
            {message ? (
              <p id={messageId} data-demo="message" className="flex items-start gap-1.5 text-foreground">
                <CircleAlertIcon className={cn('shrink-0 text-destructive', compact ? 'mt-px size-3' : 'mt-[3px] size-3.5')} aria-hidden />
                <span>{message}</span>
              </p>
            ) : null}
            <p id={`${uid}-hint`} className={message ? 'sr-only' : 'text-muted-foreground'}>
              {t('Format {format}. We deliver Monday to Saturday.', { format: formatHint })}
            </p>
          </div>
        </div>
        {compact ? null : <OrderSummary />}
        <div className={compact ? 'mt-2 flex items-center gap-3' : CHECKOUT_FOOTER}>
          {compact ? null : (
            <Arrival
              confirmed={false}
              label={accepted === null ? t('Arrives') : t('Arrives {when}', { when: relative(accepted) })}
              date={accepted === null ? t('Not scheduled yet') : dateWords(accepted)}
            />
          )}
          <button
            type="submit"
            data-demo="continue"
            className={
              compact
                ? 'h-7 shrink-0 rounded-lg bg-primary px-3 text-[11.5px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card'
                : CHECKOUT_BUTTON
            }
          >
            {t('Continue')}
          </button>
        </div>
      </form>
      <output className="sr-only" aria-live="polite">
        {message ?? ''}
      </output>
    </div>
  )
}

/* ——— Automatic demonstration ——— */
const INPUT = '[data-demo="input"]'
const day = (index: number) => `[data-demo="day-${isoDate(index)}"]`
/** The day that holds the grid's tab stop (for scripted keys in a stage whose focus is emulated). */
const ACTIVE_DAY: Target = (root) => root.querySelector<HTMLElement>('[data-demo="grid"] button[tabindex="0"]') ?? root
/** What the script types, in the configured order and the language's separators: 31/02/2027 or 31.02.2027. */
const typed = (year: number, month: number, dayOfMonth: number, format: DateFormat) => {
  const vars = { day: pad(dayOfMonth), month: pad(month + 1), year: String(year) }
  if (format === 'ymd') return `${vars.year}-${vars.month}-${vars.day}`
  return format === 'mdy' ? t('{month}/{day}/{year}', vars) : t('{day}/{month}/{year}', vars)
}
const SUNDAY_20 = dayIndex(2026, 11, 20)
const DEC_22 = dayIndex(2026, 11, 22)

export const script: ScriptFactory<DatePickerConfig> = (b, { config, variant, size }) => {
  const format = config.format as DateFormat
  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('The field takes whatever is typed'),
      b.pointer('mouse', { at: [0.8, 0.86] }),
      ...b.click(INPUT, { moveDuration: 700 }),
      b.type(INPUT, typed(2027, 1, 31, format), { perChar: 60 }),
      b.wait(300),
      ...b.click('[data-demo="continue"]', { moveDuration: 650 }),
      stage && b.notice('Only now does it say that this day does not exist', { target: '[data-demo="message"]', placement: 'right', hold: 1900 }),
      b.wait(stage ? 1900 : 1300),
      stage && b.caption('The next attempt'),
      b.clear(INPUT),
      b.type(INPUT, typed(2026, 11, 20, format), { perChar: 60 }),
      ...b.click('[data-demo="continue"]', { moveDuration: 450 }),
      stage && b.notice('A second round: the field did not show that this day is a Sunday', { target: '[data-demo="message"]', placement: 'right', hold: 1900 }),
      b.wait(stage ? 1900 : 1600),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.88, 0.92] }),
      ...b.click(day(dayIndex(2026, 11, 29)), { moveDuration: 750 }),
      b.wait(900),
      ...b.click(day(dayIndex(2026, 11, 23)), { moveDuration: 550 }),
      b.wait(1100),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Open'),
    b.caption('The calendar button opens a month grid'),
    b.pointer('mouse', { at: [0.84, 0.86] }),
    ...b.click('[data-demo="calendar-button"]', { moveDuration: 800 }),
    b.wait(300),
    b.notice(config.disablePast ? 'Past days and Sundays are unavailable, and each says why to screen readers' : 'Sundays are unavailable, and each says why to screen readers', {
      target: day(SUNDAY_20),
      placement: 'right',
      hold: 2200,
    }),
    b.wait(1500),
    b.mark('Choose'),
    b.caption(config.closeOnSelect ? 'Clicking a day fills the field and closes the calendar' : 'Clicking a day fills the field; the calendar stays open'),
    ...b.click(day(DEC_22), { moveDuration: 650 }),
    b.wait(450),
    b.hidePointer(),
    b.mark('Keyboard'),
    b.caption('Arrow keys move by day and week, Page Down by month, Enter chooses'),
    ...(config.closeOnSelect ? [b.focus(INPUT), b.key('ArrowDown')] : []),
    b.focus(ACTIVE_DAY),
    b.key('ArrowDown'),
    b.key('PageDown'),
    b.notice('Page Down shows the next month on the same day', { target: '[data-demo="calendar"]', placement: 'right', hold: 1600 }),
    b.wait(900),
    b.focus(ACTIVE_DAY),
    b.key('Enter'),
    ...(config.closeOnSelect ? [] : [b.focus(ACTIVE_DAY), b.key('Escape')]),
    b.wait(300),
    b.mark('Type'),
    b.caption('A typed date is checked on Enter'),
    b.clear(INPUT),
    b.type(INPUT, typed(2027, 1, 31, format), { perChar: 55 }),
    b.key('Enter', { target: INPUT }),
    b.notice('The message says what is wrong, not just “invalid date”', { target: '[data-demo="message"]', placement: 'bottom', hold: 2000 }),
    b.wait(1500),
    b.clear(INPUT),
    b.type(INPUT, typed(2027, 1, 27, format), { perChar: 55 }),
    b.key('Enter', { target: INPUT }),
    b.caption('The calendar opens at the typed date'),
    b.key('ArrowDown', { target: INPUT }),
    b.wait(1000),
    b.caption(null),
  ]
}
