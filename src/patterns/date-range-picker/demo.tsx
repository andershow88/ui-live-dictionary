import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { showsFocus, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { DateRangePickerConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ——— Date helpers: days are integers (days since 1970-01-01, UTC), so rendering never depends on the user's time zone ——— */
const DAY_MS = 86_400_000
export const dayIndex = (year: number, month: number, day: number) => Math.round(Date.UTC(year, month, day) / DAY_MS)
export function parts(index: number) {
  const date = new Date(index * DAY_MS)
  return { y: date.getUTCFullYear(), m: date.getUTCMonth(), d: date.getUTCDate(), dow: date.getUTCDay() }
}
export const daysInMonth = (year: number, month: number) => parts(dayIndex(year, month + 1, 0)).d
/** The demo treats 18 December 2026 as “today” so every render is deterministic. */
export const TODAY = dayIndex(2026, 11, 18)

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function addMonths(index: number, delta: number) {
  const p = parts(index)
  const total = p.y * 12 + p.m + delta
  const year = Math.floor(total / 12)
  const month = ((total % 12) + 12) % 12
  return dayIndex(year, month, Math.min(p.d, daysInMonth(year, month)))
}
const monthKey = (index: number) => {
  const p = parts(index)
  return p.y * 12 + p.m
}

/** Weeks of a month as arrays of day indexes (null = outside the month). */
export function monthWeeks(key: number, weekStart: 'monday' | 'sunday'): Array<Array<number | null>> {
  const year = Math.floor(key / 12)
  const month = ((key % 12) + 12) % 12
  const first = dayIndex(year, month, 1)
  const offset = (parts(first).dow - (weekStart === 'monday' ? 1 : 0) + 7) % 7
  const total = daysInMonth(year, month)
  const cells: Array<number | null> = [...Array.from({ length: offset }, () => null), ...Array.from({ length: total }, (_, i) => first + i)]
  while (cells.length % 7 !== 0) cells.push(null)
  const weeks: Array<Array<number | null>> = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

export function iso(index: number) {
  const p = parts(index)
  return `${p.y}-${String(p.m + 1).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`
}
export const dayLabel = (index: number) => {
  const p = parts(index)
  return t('{weekday}, {month} {day}, {year}', { weekday: t(WEEKDAYS[p.dow]), month: t(MONTHS[p.m]), day: p.d, year: p.y })
}
/** “4 January” or “4 January 2027” (German “4. Januar 2027”); `names` is MONTHS or MONTHS_SHORT. */
const dayMonth = (index: number, names: string[], withYear: boolean) => {
  const p = parts(index)
  const vars = { day: p.d, month: t(names[p.m]), year: p.y }
  return withYear ? t('{day} {month} {year}', vars) : t('{day} {month}', vars)
}

/** “4 – 11 January 2027” or “21 December 2026 – 3 January 2027”. */
export function formatRange(start: number, end: number) {
  const a = parts(start)
  const b = parts(end)
  if (a.y === b.y && a.m === b.m) return a.d === b.d ? dayMonth(start, MONTHS, true) : t('{startDay} – {endDay} {month} {year}', { startDay: a.d, endDay: b.d, month: t(MONTHS[b.m]), year: b.y })
  if (a.y === b.y) return `${dayMonth(start, MONTHS, false)} – ${dayMonth(end, MONTHS, true)}`
  return `${dayMonth(start, MONTHS, true)} – ${dayMonth(end, MONTHS, true)}`
}
const short = (index: number, withYear: boolean) => dayMonth(index, MONTHS_SHORT, withYear)
/** The card preview's short form, without the year: “12 – 18 Dec” or “28 Nov – 4 Dec”. */
export function formatCompact(start: number, end: number) {
  const a = parts(start)
  const b = parts(end)
  if (a.y === b.y && a.m === b.m) return a.d === b.d ? short(start, false) : t('{startDay} – {endDay} {month}', { startDay: a.d, endDay: b.d, month: t(MONTHS_SHORT[b.m]) })
  return `${short(start, false)} – ${short(end, false)}`
}
export function formatField(start: number, end: number) {
  const a = parts(start)
  const b = parts(end)
  return a.y === b.y ? `${short(start, false)} – ${short(end, true)}` : `${short(start, true)} – ${short(end, true)}`
}

const DAILY = [46, 58, 52, 66, 61, 74, 88, 70, 64, 72, 80, 94, 76, 68]

type Preset = { id: string; label: string; range: () => [number, number] }
const PRESETS: Preset[] = [
  { id: 'last-7', label: 'Last 7 days', range: () => [TODAY - 6, TODAY] },
  { id: 'last-30', label: 'Last 30 days', range: () => [TODAY - 29, TODAY] },
  { id: 'month', label: 'This month', range: () => [dayIndex(2026, 11, 1), dayIndex(2026, 11, 31)] },
  { id: 'next-7', label: 'Next 7 days', range: () => [TODAY + 1, TODAY + 7] },
]

export default function DateRangePickerDemo({ config, variant, size }: DemoProps<DateRangePickerConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const weekStart = config.weekStart as 'monday' | 'sunday'
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const initial: [number, number] = [TODAY - 6, TODAY]

  const [open, setOpen] = useState(compact)
  const [start, setStart] = useState<number | null>(initial[0])
  const [end, setEnd] = useState<number | null>(initial[1])
  const [applied, setApplied] = useState<[number, number] | null>(initial)
  const [hover, setHover] = useState<number | null>(null)
  const [focusDate, setFocusDate] = useState(TODAY)
  const [view, setView] = useState(monthKey(TODAY))
  const [keyboard, setKeyboard] = useState(false)
  const [announce, setAnnounce] = useState('')
  const wantFocus = useRef(false)

  const months = compact ? 1 : config.visibleMonths
  const baseline = variant === 'baseline'

  /* ——— Range logic ——— */
  const select = (index: number) => {
    setFocusDate(index)
    if (start === null || end !== null) {
      setStart(index)
      setEnd(null)
      setHover(index)
      setAnnounce(t('Start date {date}. Select an end date.', { date: dayLabel(index) }))
    } else if (index < start) {
      setStart(index)
      setHover(index)
      setAnnounce(t('Start date {date}. Select an end date.', { date: dayLabel(index) }))
    } else {
      setEnd(index)
      setAnnounce(t('Selected range: {range}', { range: formatRange(start, index) }))
    }
  }

  /** Months actually visible: the second month is hidden by a container query below 520 px. */
  const visibleNow = () => (compact || (rootRef.current?.clientWidth ?? 1000) < 520 ? 1 : months)
  const showMonthOf = (index: number) => {
    const key = monthKey(index)
    const count = visibleNow()
    setView((current) => (key < current ? key : key > current + count - 1 ? key - (count - 1) : current))
  }

  const preset = (item: Preset) => {
    const [a, b] = item.range()
    setStart(a)
    setEnd(b)
    setHover(null)
    setFocusDate(a)
    const key = monthKey(a)
    setView((current) => (key >= current && key <= current + visibleNow() - 1 ? current : key))
    setAnnounce(t('{preset}. Selected range: {range}', { preset: t(item.label), range: formatRange(a, b) }))
  }

  const openPanel = () => {
    setOpen(true)
    const target = start ?? TODAY
    setFocusDate(target)
    showMonthOf(target)
    wantFocus.current = true
  }
  const closePanel = (returnFocus: boolean) => {
    setOpen(false)
    setHover(null)
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true })
  }
  const apply = () => {
    if (start === null || end === null) return
    setApplied([start, end])
    setAnnounce(t('Applied {range}', { range: formatRange(start, end) }))
    closePanel(true)
  }
  const clear = () => {
    setStart(null)
    setEnd(null)
    setHover(null)
    setAnnounce(t('Selection cleared'))
  }

  useDemoApi({
    fillBaseline: (a: number, b: number) => {
      setStart(a)
      setEnd(b)
    },
    showMonth: (index: number) => showMonthOf(index),
  })

  // Roving focus: after keyboard navigation, focus the button of the focused day.
  useLayoutEffect(() => {
    if (!wantFocus.current || !open) return
    wantFocus.current = false
    panelRef.current?.querySelector<HTMLElement>(`[data-day="${focusDate}"]`)?.focus({ preventScroll: true })
  }, [focusDate, open, view])

  const moveFocus = (index: number) => {
    wantFocus.current = true
    setFocusDate(index)
    showMonthOf(index)
    if (start !== null && end === null) setHover(index)
  }

  // Paging moves the grid's tab stop along, so the grid always has a day to Tab into.
  const pageMonth = (delta: number) => {
    setView((v) => v + delta)
    setFocusDate((current) => addMonths(current, delta))
  }

  const onGridKeyDown = (event: KeyboardEvent<HTMLElement>, index: number) => {
    setKeyboard(true)
    const p = parts(index)
    const weekdayPos = (p.dow - (weekStart === 'monday' ? 1 : 0) + 7) % 7
    let next: number | null = null
    switch (event.key) {
      case 'ArrowRight':
        next = index + 1
        break
      case 'ArrowLeft':
        next = index - 1
        break
      case 'ArrowDown':
        next = index + 7
        break
      case 'ArrowUp':
        next = index - 7
        break
      case 'Home':
        next = index - weekdayPos
        break
      case 'End':
        next = index + (6 - weekdayPos)
        break
      case 'PageDown':
        next = addMonths(index, event.shiftKey ? 12 : 1)
        break
      case 'PageUp':
        next = addMonths(index, event.shiftKey ? -12 : -1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        select(index)
        return
      case 'Escape':
        event.preventDefault()
        closePanel(true)
        return
      default:
        return
    }
    event.preventDefault()
    moveFocus(next)
  }

  const onRootPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    setKeyboard(false)
    if (!open || compact) return
    const target = event.target as Node
    if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return
    closePanel(false)
  }

  /* ——— Derived range for rendering (committed range or hover preview) ——— */
  const previewEnd = end === null && start !== null && config.previewHover && hover !== null ? hover : null
  const rangeA = start === null ? null : Math.min(start, end ?? previewEnd ?? start)
  const rangeB = start === null ? null : Math.max(start, end ?? previewEnd ?? start)
  const complete = start !== null && end !== null
  const summary = complete
    ? t('Selected range: {range}', { range: formatRange(start, end) })
    : start !== null
      ? t('Start: {date} · choose an end date', { date: formatRange(start, start) })
      : t('Choose a start date')
  const days = applied ? applied[1] - applied[0] + 1 : 0

  const cell = compact ? 'h-6' : `h-8 [@container_demo_(max-height:440px)]:h-7`

  const monthEl = (offset: number) => {
    const key = view + offset
    const weeks = monthWeeks(key, weekStart)
    const headingId = `${uid}-heading-${offset}`
    const weekdays = weekStart === 'monday' ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6]
    const firstVisible = offset === 0
    const lastVisible = offset === months - 1
    return (
      <div key={key} className={cn('min-w-0', offset === 1 && '@max-[519px]/demo:hidden')} data-demo={`month-${offset}`}>
        <div className={cn('flex items-center justify-between', compact ? 'mb-0.5 h-5' : `mb-1.5 h-8 [@container_demo_(max-height:440px)]:mb-0.5 [@container_demo_(max-height:440px)]:h-7`)}>
          {firstVisible ? (
            <NavButton label={t('Previous month')} onClick={() => pageMonth(-1)} compact={compact}>
              <ChevronLeftIcon className="size-4" aria-hidden />
            </NavButton>
          ) : (
            <span className={compact ? 'size-6' : `size-8 [@container_demo_(max-height:440px)]:size-7`} />
          )}
          <h2 id={headingId} aria-live="polite" className={cn('font-semibold text-foreground', compact ? 'text-[12px]' : 'text-[13.5px]')}>
            {t(MONTHS[((key % 12) + 12) % 12])} {Math.floor(key / 12)}
          </h2>
          {lastVisible ? (
            <NavButton label={t('Next month')} onClick={() => pageMonth(1)} compact={compact}>
              <ChevronRightIcon className="size-4" aria-hidden />
            </NavButton>
          ) : offset === 0 ? (
            <>
              <span className="size-8 [@container_demo_(max-height:440px)]:size-7 @max-[519px]/demo:hidden" />
              <NavButton label={t('Next month')} onClick={() => pageMonth(1)} compact={compact} className="hidden @max-[519px]/demo:flex">
                <ChevronRightIcon className="size-4" aria-hidden />
              </NavButton>
            </>
          ) : (
            <span className={compact ? 'size-6' : `size-8 [@container_demo_(max-height:440px)]:size-7`} />
          )}
        </div>
        <table role="grid" aria-labelledby={headingId} className="w-full table-fixed border-separate border-spacing-0">
          <thead>
            <tr>
              {weekdays.map((dow) => (
                <th key={dow} scope="col" abbr={t(WEEKDAYS[dow])} className={cn('font-medium text-muted-foreground', compact ? 'h-4 text-[10px]' : `h-6 text-[11px] [@container_demo_(max-height:440px)]:h-5`)}>
                  {t(WEEKDAYS[dow]).slice(0, 2)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, row) => (
              <tr key={row}>
                {week.map((index, col) => {
                  if (index === null) return <td key={col} role="gridcell" aria-hidden className={cell} />
                  const isStart = rangeA === index
                  const isEnd = rangeB === index
                  const inside = rangeA !== null && rangeB !== null && index > rangeA && index < rangeB
                  const endpoint = (isStart || isEnd) && (complete || start === index)
                  const previewing = previewEnd !== null
                  const band = rangeA !== null && rangeB !== null && rangeA !== rangeB && (inside || isStart || isEnd)
                  const selected = rangeA !== null && rangeB !== null && index >= rangeA && index <= rangeB && !previewing
                  const isToday = index === TODAY
                  let label = dayLabel(index)
                  if (isToday) label = t('{date}, today', { date: label })
                  if (complete && isStart) label = t('{date}, start of selected range', { date: label })
                  else if (complete && isEnd) label = t('{date}, end of selected range', { date: label })
                  else if (complete && inside) label = t('{date}, in selected range', { date: label })
                  else if (start === index && !complete) label = t('{date}, start date', { date: label })
                  return (
                    <td key={col} role="gridcell" aria-selected={selected || undefined} className={cn('relative p-0 text-center', cell)}>
                      {band ? (
                        <span
                          aria-hidden
                          className={cn('absolute inset-y-0.5', previewing ? 'bg-accent-blue/8' : 'bg-accent-blue/15', isStart ? 'right-0 left-1/2' : isEnd ? 'right-1/2 left-0' : 'inset-x-0')}
                        />
                      ) : null}
                      <button
                        type="button"
                        tabIndex={index === focusDate ? 0 : -1}
                        data-day={index}
                        data-demo={`day-${iso(index)}`}
                        aria-label={label}
                        onClick={() => select(index)}
                        onKeyDown={(event) => onGridKeyDown(event, index)}
                        onFocus={() => {
                          setFocusDate(index)
                          if (start !== null && end === null) setHover(index)
                        }}
                        onPointerEnter={() => setHover(index)}
                        onPointerLeave={() => setHover((current) => (current === index ? null : current))}
                        className={cn(
                          'relative z-10 mx-auto flex items-center justify-center rounded-full outline-none tabular-nums',
                          compact ? 'size-[22px] text-[11px]' : `size-8 text-[12.5px] [@container_demo_(max-height:440px)]:size-7`,
                          endpoint && !previewing ? 'bg-primary font-semibold text-primary-foreground' : 'text-foreground',
                          previewing && start === index && 'bg-primary font-semibold text-primary-foreground',
                          previewing && hover === index && start !== index && 'ring-1 ring-accent-blue-text',
                          !endpoint && isToday && 'font-semibold ring-1 ring-border',
                          keyboard && index === focusDate && 'ring-2 ring-focus ring-offset-1 ring-offset-popover',
                        )}
                      >
                        {parts(index).d}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  const presetButtons = (list: Preset[]) =>
    list.map((item) => {
      const active = complete && start === item.range()[0] && end === item.range()[1]
      return (
        <button
          key={item.id}
          type="button"
          data-demo={`preset-${item.id}`}
          aria-pressed={active}
          onClick={() => preset(item)}
          className={cn(
            'shrink-0 rounded-full border font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-focus',
            compact ? 'h-6 px-[7px] text-[10.5px]' : 'h-7 px-3 text-[12px]',
            active ? 'border-foreground bg-primary text-primary-foreground' : 'border-border bg-card text-foreground',
          )}
        >
          {t(item.label)}
        </button>
      )
    })

  if (baseline) return <Baseline compact={compact} />

  const panel = (
    <div
      ref={panelRef}
      id={`${uid}-panel`}
      role="dialog"
      aria-label={t('Choose a date range')}
      data-demo="panel"
      data-state={open ? 'open' : 'closed'}
      onKeyDown={(event) => {
        // Escape from a preset, Clear, Apply or a month button; the grid handles its own and marks it handled.
        if (event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault()
          closePanel(true)
        }
      }}
      className={cn('z-20 rounded-2xl bg-popover text-popover-foreground shadow-popover ring-1 ring-border', compact ? 'relative w-full max-w-[372px] p-1.5' : `absolute top-[104px] left-6 max-w-[calc(100%-48px)] p-4 @max-[519px]/demo:left-4 @max-[519px]/demo:max-w-[calc(100%-32px)] [@container_demo_(max-height:440px)]:top-[84px] [@container_demo_(max-height:440px)]:p-2.5`)}
      style={
        compact
          ? undefined
          : {
              opacity: open ? 1 : 0,
              visibility: open ? 'visible' : 'hidden',
              transform: open || reduced ? 'translateY(0)' : 'translateY(-6px)',
              transition: `opacity 140ms linear, transform ${reduced ? 0 : 200}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${open ? 0 : 200}ms`,
            }
      }
    >
      {compact ? (
        // Sized for the narrowest card (300 px of layout): the calendar takes about two thirds, the quick ranges
        // keep the width of their longest label.
        <div className="flex w-full gap-2.5">
          <div className="w-[clamp(176px,64%,236px)] shrink-0">{monthEl(0)}</div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 pt-1">
            <div className="text-[9.5px] font-semibold tracking-[0.06em] whitespace-nowrap text-tertiary uppercase">{t('Quick ranges')}</div>
            {presetButtons(PRESETS.slice(0, 3))}
            <div data-demo="summary" className="mt-auto pb-0.5 text-[10.5px] leading-tight text-muted-foreground">
              {complete ? (
                <>
                  <span className="block font-medium whitespace-nowrap text-foreground">{formatCompact(start, end)}</span>
                  <span className="block whitespace-nowrap">{t.n(end - start + 1, '{count} day', '{count} days')}</span>
                </>
              ) : start !== null ? (
                t('Pick an end date')
              ) : (
                t('Pick a start date')
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className={`flex flex-col gap-3 [@container_demo_(max-height:440px)]:gap-2`}>
          {config.showPresets ? (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('Quick ranges')}>
              {presetButtons(PRESETS)}
            </div>
          ) : null}
          <div className="flex gap-6">{Array.from({ length: months }, (_, offset) => monthEl(offset))}</div>
          <div className={`flex items-center justify-between gap-3 border-t border-separator pt-3 [@container_demo_(max-height:440px)]:pt-2`}>
            <div data-demo="summary" role="status" className="min-w-0 text-[12.5px] text-muted-foreground">
              {complete ? (
                <>
                  <span className="font-medium text-foreground">{summary}</span> · {t.n(end - start + 1, '{count} day', '{count} days')}
                </>
              ) : (
                summary
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" data-demo="clear" onClick={clear} className="h-8 rounded-lg px-2.5 text-[12.5px] font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus">
                {t('Clear')}
              </button>
              <button
                type="button"
                data-demo="apply"
                disabled={!complete}
                onClick={apply}
                className="h-8 rounded-lg bg-primary px-3.5 text-[12.5px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-popover disabled:opacity-40"
              >
                {t('Apply')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div ref={rootRef} data-demo="window" className={cn('relative size-full overflow-hidden bg-card', compact && 'flex items-center justify-center p-1.5')} onPointerDown={onRootPointerDown}>
      {compact ? (
        panel
      ) : (
        <div className="flex size-full flex-col px-6 pt-6 @max-[519px]/demo:px-4 @max-[519px]/demo:pt-10 [@container_demo_(max-height:440px)]:pt-5">
          <div className="text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('Store performance')}</div>
          <div className="mt-2 flex items-center gap-3">
            <span id={`${uid}-label`} className="text-[13px] font-medium text-foreground">
              {t('Report period')}
            </span>
            <button
              ref={triggerRef}
              id={`${uid}-trigger`}
              type="button"
              data-demo="trigger"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={`${uid}-panel`}
              aria-labelledby={`${uid}-label ${uid}-trigger`}
              onClick={() => (open ? closePanel(false) : openPanel())}
              onFocus={(event) => {
                if (showsFocus(event.currentTarget)) setKeyboard(true)
              }}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-lg border bg-card px-3 text-[13px] font-medium text-foreground shadow-xs outline-none',
                open ? 'border-focus ring-2 ring-focus/30' : 'border-border',
                keyboard && 'focus-visible:ring-2 focus-visible:ring-focus',
              )}
            >
              <CalendarIcon className="size-4 text-muted-foreground" aria-hidden />
              <span data-demo="field-value" className="tabular-nums">
                {applied ? formatField(applied[0], applied[1]) : t('Select dates')}
              </span>
            </button>
          </div>
          <div data-demo="kpis" className="mt-6 grid grid-cols-3 gap-3">
            {[
              ['Visitors', formatNumber(days * 410)],
              ['Orders', formatNumber(days * 27)],
              ['Revenue', t('${amount}k', { amount: formatNumber((days * 1560) / 1000, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false }) })],
            ].map(([name, value]) => (
              <div key={name} className="rounded-xl border border-separator p-3">
                <div className="text-[11.5px] text-muted-foreground">{t(name)}</div>
                <div className="mt-1 text-[18px] font-semibold tracking-tight text-foreground tabular-nums">{value}</div>
                <div className="text-[11px] text-tertiary">{t.n(days, '{count} day', '{count} days')}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex min-h-0 flex-1 flex-col pb-5" aria-hidden>
            <div className="mb-2 text-[11.5px] font-medium text-muted-foreground">{t('Daily visitors')}</div>
            <div className="flex min-h-0 flex-1 items-end gap-1.5">
              {DAILY.map((value, i) => (
                <div key={i} className="flex-1 rounded-t-md bg-muted" style={{ height: `${value}%` }} />
              ))}
            </div>
          </div>
          {panel}
        </div>
      )}
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

function NavButton({ label, onClick, compact, children, className }: { label: string; onClick: () => void; compact: boolean; children: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn('flex items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'size-6' : 'size-8 [@container_demo_(max-height:440px)]:size-7', className)}
    >
      {children}
    </button>
  )
}

function Baseline({ compact }: { compact: boolean }) {
  const uid = useId()
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  useDemoApi({
    fillBaseline: (a: number, b: number) => {
      setStart(iso(a))
      setEnd(iso(b))
    },
  })
  return (
    <div data-demo="window" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('flex flex-col', compact ? 'w-full px-4' : 'w-[420px] max-w-full px-6')}>
        <div className={cn('font-semibold tracking-tight text-foreground', compact ? 'mb-2 text-[12.5px]' : 'mb-4 text-[16px]')}>{t('Report period')}</div>
        <div className="flex gap-3">
          {[
            ['start', 'Start date', start, setStart],
            ['end', 'End date', end, setEnd],
          ].map(([key, label, value, set]) => (
            <div key={key as string} className="flex min-w-0 flex-1 flex-col gap-1">
              <label htmlFor={`${uid}-${key}`} className={cn('font-medium text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[11.5px]')}>
                {t(label as string)}
              </label>
              <input
                id={`${uid}-${key}`}
                data-demo={`date-${key}`}
                type="date"
                value={value as string}
                onChange={(event) => (set as (v: string) => void)(event.target.value)}
                className={cn('w-full min-w-0 rounded-lg border border-border bg-card px-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-7 text-[11px]' : 'h-9 text-[13px]')}
              />
            </div>
          ))}
        </div>
        {!compact ? <p className="mt-3 text-[12px] text-muted-foreground">{t('Two separate fields: no range preview, no presets, and nothing stops an end date before the start.')}</p> : null}
      </div>
    </div>
  )
}

const day = (index: number) => `[data-demo="day-${iso(index)}"]`
const JAN_4 = dayIndex(2027, 0, 4)
const JAN_8 = dayIndex(2027, 0, 8)
const JAN_11 = dayIndex(2027, 0, 11)

export const script: ScriptFactory<DateRangePickerConfig> = (b, { size, variant, config }) => {
  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('Two date fields that know nothing of each other'),
      b.pointer('mouse', { at: [0.8, 0.8] }),
      ...b.click('[data-demo="date-start"]', { moveDuration: 650 }),
      b.call(({ api }) => (api.fillBaseline as (a: number, b: number) => void)(JAN_4, JAN_4), { duration: 700 }),
      ...b.click('[data-demo="date-end"]', { moveDuration: 600 }),
      b.call(({ api }) => (api.fillBaseline as (a: number, b: number) => void)(JAN_4, JAN_11), { duration: stage ? 700 : 1300 }),
      stage && b.caption('How long the period is has to be worked out'),
      stage && b.notice('An end before the start would be accepted as well', { target: '[data-demo="date-end"]', placement: 'bottom', hold: 2000 }),
      stage && b.wait(2000),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    const dec = (d: number) => day(dayIndex(2026, 11, d))
    return [
      b.pointer('mouse', { at: [0.8, 0.9] }),
      ...b.click(dec(8), { moveDuration: 650 }),
      b.moveTo(dec(12), { duration: 450 }),
      b.moveTo(dec(15), { duration: 350 }),
      b.wait(250),
      ...b.click(undefined),
      b.wait(600),
      ...b.click('[data-demo="preset-last-7"]', { moveDuration: 600 }),
      b.wait(1000),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Open'),
    b.caption('Open the picker from the field'),
    b.pointer('mouse', { at: [0.7, 0.85] }),
    ...b.click('[data-demo="trigger"]', { moveDuration: 850 }),
    b.wait(450),
    b.mark('Pick'),
    b.caption('The first click sets the start date'),
    b.call(({ api }) => (api.showMonth as (index: number) => void)(JAN_4)),
    b.wait(250),
    ...b.click(day(JAN_4), { moveDuration: 800 }),
    b.caption(config.previewHover ? 'Hovering previews the range; the second click sets the end' : 'The second click sets the end'),
    b.moveTo(day(JAN_8), { duration: 600 }),
    ...(config.previewHover ? [b.notice('The range is previewed while the pointer moves', { target: day(JAN_8), placement: 'bottom', hold: 1500 }), b.wait(700)] : []),
    b.moveTo(day(JAN_11), { duration: 450 }),
    ...b.click(),
    b.notice('The selection has an accessible name: “Selected range: 4 – 11 January 2027”', { target: '[data-demo="summary"]', placement: 'top', hold: 2000 }),
    b.wait(1000),
    ...(config.showPresets
      ? [
          b.mark('Presets'),
          b.caption('Presets jump straight to common ranges'),
          ...b.click('[data-demo="preset-last-7"]', { moveDuration: 700 }),
          b.wait(900),
        ]
      : [b.call(({ api }) => (api.showMonth as (index: number) => void)(dayIndex(2026, 11, 21))), b.wait(500)]),
    b.mark('Keyboard'),
    b.caption('The grid works from the keyboard: arrows, Home / End, Page Up / Page Down'),
    b.focus(day(dayIndex(2026, 11, 21))),
    b.key('Enter'),
    b.key('ArrowDown'),
    b.key('End'),
    b.notice('Arrow keys move by day and week, Home and End jump to the week’s edges', { hold: 1800 }),
    b.key('Enter'),
    b.wait(700),
    ...b.click('[data-demo="apply"]', { moveDuration: 700 }),
    b.notice('Apply closes the panel, updates the field and the metrics', { target: '[data-demo="trigger"]', placement: 'auto', hold: 1800 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}
