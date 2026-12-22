import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { CalendarClockIcon, CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, CoffeeIcon } from 'lucide-react'
import { showsFocus, useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { DEMO_TODAY, addMonths, dayIndex, dayParts, firstOfMonth, isoDate, isoWeek, monthKey, monthOfKey, monthWeeks, startOfWeek } from '@/lib/calendar'
import type { DateStepperConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ——— Periods: a day, or a week from Monday to Sunday (ISO 8601). Days are integers (days since 1970-01-01, UTC). ——— */
export type Unit = 'day' | 'week'
export const unitOf = (config: Pick<DateStepperConfig, 'unit'>): Unit => (config.unit === 'week' ? 'week' : 'day')
export const stepDays = (unit: Unit) => (unit === 'week' ? 7 : 1)
/** The period a day belongs to: the day itself, or the Monday that starts its week. */
export const periodOf = (day: number, unit: Unit) => (unit === 'week' ? startOfWeek(day, 'monday') : day)

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_MIN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
/** Column order of the calendar: weeks start on Monday. */
const COLUMNS = [1, 2, 3, 4, 5, 6, 0]

/** “18 December 2026” (German “18. Dezember 2026”). */
export function dateText(day: number) {
  const p = dayParts(day)
  return t('{day} {month} {year}', { day: p.d, month: t(MONTHS[p.m]), year: p.y })
}

/** “Friday, 18 December 2026”. */
export function longDate(day: number) {
  const p = dayParts(day)
  return t('{weekday}, {day} {month} {year}', { weekday: t(WEEKDAYS[p.dow]), day: p.d, month: t(MONTHS[p.m]), year: p.y })
}

/** “14 – 20 Dec 2026”, “30 Nov – 6 Dec 2026”. A week across New Year names both years only when `full`. */
export function weekRange(start: number, names: readonly string[], full: boolean) {
  const a = dayParts(start)
  const b = dayParts(start + 6)
  if (a.y === b.y && a.m === b.m) return t('{startDay} – {endDay} {month} {year}', { startDay: a.d, endDay: b.d, month: t(names[b.m]), year: b.y })
  if (a.y === b.y || !full) return t('{startDay} {startMonth} – {endDay} {endMonth} {year}', { startDay: a.d, startMonth: t(names[a.m]), endDay: b.d, endMonth: t(names[b.m]), year: b.y })
  return t('{startDay} {startMonth} {startYear} – {endDay} {endMonth} {endYear}', { startDay: a.d, startMonth: t(names[a.m]), startYear: a.y, endDay: b.d, endMonth: t(names[b.m]), endYear: b.y })
}

/** −1, 0 or 1 when the day's period is the one before, of or after today; otherwise null. */
export function relativeOffset(day: number, unit: Unit): number | null {
  const offset = (periodOf(day, unit) - periodOf(DEMO_TODAY, unit)) / stepDays(unit)
  return Math.abs(offset) <= 1 ? offset : null
}

/** “Today”, “Yesterday”, “Tomorrow” (“This week”, “Last week”, “Next week”), or null further away. */
export function relativeLabel(day: number, unit: Unit): string | null {
  const offset = relativeOffset(day, unit)
  if (offset === null) return null
  if (unit === 'week') return offset === 0 ? t('This week') : offset < 0 ? t('Last week') : t('Next week')
  return offset === 0 ? t('Today') : offset < 0 ? t('Yesterday') : t('Tomorrow')
}

/** The full name of the shown period, as announced: “Thursday, 17 December 2026, yesterday”. */
export function periodLabel(day: number, unit: Unit) {
  const start = periodOf(day, unit)
  const date = unit === 'week' ? t('Week {week}, {range}', { week: isoWeek(start).week, range: weekRange(start, MONTHS, true) }) : longDate(day)
  const offset = relativeOffset(day, unit)
  if (offset === null) return date
  if (unit === 'week') return offset === 0 ? t('{date}, this week', { date }) : offset < 0 ? t('{date}, last week', { date }) : t('{date}, next week', { date })
  return offset === 0 ? t('{date}, today', { date }) : offset < 0 ? t('{date}, yesterday', { date }) : t('{date}, tomorrow', { date })
}

/* ——— Sample timesheet: derived from the day number, so every render and every run is the same ——— */
const PROJECTS = [
  { name: 'Website redesign', color: 'bg-chart-1' },
  { name: 'Mobile app', color: 'bg-chart-5' },
  { name: 'Internal', color: 'bg-chart-4' },
  { name: 'Client support', color: 'bg-chart-3' },
]
const TASKS = [
  ['Design review', 'Homepage layout', 'Accessibility audit', 'Content migration'],
  ['Sprint planning', 'Code review', 'Release testing', 'Bug triage'],
  ['Weekly sync', 'Hiring interviews', 'Roadmap planning', 'Team retrospective'],
  ['Support tickets', 'Customer call', 'Onboarding session'],
]
const LENGTHS = [45, 60, 75, 90, 105, 120]

export type Entry = { project: number; task: string; start: number; minutes: number }

/** A small seeded generator (mulberry32): the same seed gives the same sequence. */
function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let x = state
    x = Math.imul(x ^ (x >>> 15), x | 1)
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

/** Time entries of a day: none on weekends and none after today (nothing has been tracked yet). */
export function entriesFor(day: number): Entry[] {
  const { dow } = dayParts(day)
  if (day > DEMO_TODAY || dow === 0 || dow === 6) return []
  const random = seeded(day * 2654435761)
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)]
  const count = day === DEMO_TODAY ? 3 : 3 + Math.floor(random() * 3)
  let start = 9 * 60 + pick([0, 15, 30])
  let lunch = false
  const used = new Set<string>()
  const entries: Entry[] = []
  for (let i = 0; i < count; i++) {
    let project = Math.floor(random() * PROJECTS.length)
    let task = pick(TASKS[project])
    for (let tries = 0; used.has(task) && tries < 10; tries++) {
      project = Math.floor(random() * PROJECTS.length)
      task = pick(TASKS[project])
    }
    used.add(task)
    const minutes = pick(LENGTHS)
    if (!lunch && start >= 12 * 60) {
      start += 45
      lunch = true
    }
    if (start + minutes > 18 * 60 + 30) break
    entries.push({ project, task, start, minutes })
    start += minutes + pick([0, 15, 15, 30])
  }
  return entries
}

export const minutesOf = (entries: readonly Entry[]) => entries.reduce((sum, entry) => sum + entry.minutes, 0)

/** “45 min”, “2 h”, “1 h 30 min”. */
export function durationText(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return t('{minutes} min', { minutes: rest })
  if (rest === 0) return t('{hours} h', { hours })
  return t('{hours} h {minutes} min', { hours, minutes: rest })
}

const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

/** What the period holds, in words: “4 entries, 6 h 45 min” or “Nothing tracked yet”. */
export function summaryText(day: number, unit: Unit) {
  const start = periodOf(day, unit)
  const days = unit === 'week' ? Array.from({ length: 7 }, (_, i) => start + i) : [day]
  const entries = days.flatMap(entriesFor)
  if (entries.length === 0) return start > DEMO_TODAY ? t('Nothing tracked yet') : t('No time tracked')
  return t.n(entries.length, '{count} entry, {total}', '{count} entries, {total}', { total: durationText(minutesOf(entries)) })
}

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const HOLD_DELAY = 400
const REPEAT_SLOW = 160
const REPEAT_FAST = 80

type Motion = { id: number; dir: number; fast: boolean; leaving: number | null }

/* ——— Content of a period ——— */

function Panel({ day, unit, compact }: { day: number; unit: Unit; compact: boolean }) {
  return unit === 'week' ? <WeekPanel start={periodOf(day, 'week')} compact={compact} /> : <DayPanel day={day} compact={compact} />
}

function Summary({ left, total, compact }: { left: string; total: number; compact: boolean }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-3', compact ? 'pb-1 text-[11px]' : 'pb-2 text-[12.5px]')}>
      <span className="text-muted-foreground">{left}</span>
      <span className="text-muted-foreground">
        {t.rich('Total <b>{total}</b>', { b: (children) => <span className="font-semibold text-foreground tabular-nums">{children}</span> }, { total: durationText(total) })}
      </span>
    </div>
  )
}

function DayPanel({ day, compact }: { day: number; compact: boolean }) {
  const entries = entriesFor(day)
  if (entries.length === 0) return <Empty future={day > DEMO_TODAY} unit="day" compact={compact} />
  const shown = compact ? entries.slice(0, 3) : entries
  return (
    <div className="flex h-full flex-col">
      <Summary left={t.n(entries.length, '{count} entry', '{count} entries')} total={minutesOf(entries)} compact={compact} />
      <ul data-demo="rows" aria-label={t('Time entries')} className="border-t border-separator">
        {shown.map((entry) => (
          <li
            key={entry.start}
            className={cn('flex items-center border-b border-separator', compact ? 'h-[26px] gap-2' : 'gap-3 py-2.5 [@container_demo_(max-height:440px)]:py-1.5')}
          >
            <span aria-hidden className={cn('shrink-0 rounded-full', PROJECTS[entry.project].color, compact ? 'size-1.5' : 'size-2')} />
            <span className="min-w-0 flex-1">
              <span className={cn('block truncate font-medium text-foreground', compact ? 'text-[12px]' : 'text-[13.5px] leading-5')}>{t(entry.task)}</span>
              {compact ? null : <span className="block truncate text-[12px] leading-4 text-muted-foreground">{t(PROJECTS[entry.project].name)}</span>}
            </span>
            {compact ? null : (
              <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums @max-[559px]/demo:hidden">
                {clock(entry.start)} – {clock(entry.start + entry.minutes)}
              </span>
            )}
            <span className={cn('shrink-0 text-right font-semibold text-foreground tabular-nums', compact ? 'text-[11.5px]' : 'w-[92px] text-[13px]')}>{durationText(entry.minutes)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function WeekPanel({ start, compact }: { start: number; compact: boolean }) {
  const days = Array.from({ length: 7 }, (_, i) => start + i)
  const minutes = days.map((day) => minutesOf(entriesFor(day)))
  const total = minutes.reduce((sum, value) => sum + value, 0)
  if (total === 0) return <Empty future={start > DEMO_TODAY} unit="week" compact={compact} />
  const tracked = minutes.filter((value) => value > 0).length
  const share = (value: number) => `${Math.min(100, (value / 480) * 100)}%`
  return (
    <div className="flex h-full flex-col">
      <Summary left={t.n(tracked, '{count} day tracked', '{count} days tracked')} total={total} compact={compact} />
      {compact ? (
        <div aria-hidden className="flex h-[86px] items-end gap-2 border-t border-separator pt-2">
          {days.map((day, i) => (
            <div key={day} className="flex h-full flex-1 flex-col items-center gap-1">
              <div className="relative w-full flex-1 overflow-hidden rounded-[4px] bg-muted">
                <div className="absolute inset-x-0 bottom-0 bg-chart-1" style={{ height: share(minutes[i]) }} />
              </div>
              <span className={cn('text-[10px] leading-3', day === DEMO_TODAY ? 'font-semibold text-accent-blue-text' : 'text-muted-foreground')}>{t(WEEKDAYS_MIN[dayParts(day).dow])}</span>
            </div>
          ))}
        </div>
      ) : (
        <ul data-demo="rows" aria-label={t('Days of the week')} className="border-t border-separator">
          {days.map((day, i) => {
            const p = dayParts(day)
            return (
              <li key={day} className="flex h-10 items-center gap-3 border-b border-separator [@container_demo_(max-height:440px)]:h-[34px]">
                <span className="flex w-[136px] shrink-0 items-center gap-2 text-[13px] text-foreground">
                  <span className={cn('tabular-nums', minutes[i] === 0 && 'text-muted-foreground')}>{t('{weekday} {day}', { weekday: t(WEEKDAYS_SHORT[p.dow]), day: p.d })}</span>
                  {day === DEMO_TODAY ? <span className="rounded-full bg-chip-on px-1.5 text-[11px] leading-[18px] font-medium text-accent-blue-text">{t('Today')}</span> : null}
                </span>
                <span aria-hidden className="relative h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-chart-1" style={{ width: share(minutes[i]) }} />
                </span>
                <span className={cn('w-[92px] shrink-0 text-right text-[13px] tabular-nums', minutes[i] > 0 ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                  {minutes[i] > 0 ? durationText(minutes[i]) : '—'}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Empty({ future, unit, compact }: { future: boolean; unit: Unit; compact: boolean }) {
  const Icon = future ? CalendarClockIcon : CoffeeIcon
  const title = future ? t('Nothing tracked yet') : t('No time tracked')
  const detail = future ? (unit === 'week' ? t('This week is still ahead.') : t('This day is still ahead.')) : t('It’s the weekend.')
  return (
    <div className={cn('flex h-full flex-col items-center justify-center text-center', compact ? 'gap-1 pb-2' : 'gap-1.5 pb-8')}>
      <span className={cn('flex items-center justify-center rounded-full bg-muted text-muted-foreground', compact ? 'mb-0.5 size-8' : 'mb-1 size-11')}>
        <Icon aria-hidden className={compact ? 'size-4' : 'size-5'} />
      </span>
      <span className={cn('font-semibold text-foreground', compact ? 'text-[12.5px]' : 'text-[14px]')}>{title}</span>
      <span className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-[12.5px]')}>{detail}</span>
    </div>
  )
}

/* ——— Compact month calendar (the jump to a distant date) ——— */

function MonthCalendar({
  selected,
  unit,
  limit,
  onSelect,
  onEscape,
  onBlurOut,
}: {
  selected: number
  unit: Unit
  limit: boolean
  onSelect: (day: number) => void
  /** Escape anywhere in the calendar. */
  onEscape: () => void
  /** Focus left one of the calendar's controls. */
  onBlurOut?: (event: FocusEvent<HTMLElement>) => void
}) {
  const uid = useId()
  const [view, setView] = useState(() => monthKey(selected))
  const [focusDay, setFocusDay] = useState(selected)
  const [hover, setHover] = useState<number | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const gridRef = useRef<HTMLTableElement>(null)
  // Focus moves into the grid when the calendar opens, and follows the arrow keys.
  const wantFocus = useRef(true)

  useLayoutEffect(() => {
    if (!wantFocus.current) return
    wantFocus.current = false
    gridRef.current?.querySelector<HTMLElement>(`[data-day="${focusDay}"]`)?.focus({ preventScroll: true })
  }, [focusDay, view])

  const todayPeriod = periodOf(DEMO_TODAY, unit)
  const unavailable = (day: number) => limit && periodOf(day, unit) > todayPeriod
  const { year, month } = monthOfKey(view)
  const weeks = monthWeeks(view, 'monday')
  const tabbable = monthKey(focusDay) === view ? focusDay : monthKey(selected) === view ? selected : firstOfMonth(view)
  const nextBlocked = unavailable(firstOfMonth(view + 1))

  const moveFocus = (day: number) => {
    wantFocus.current = true
    setFocusDay(day)
    setView(monthKey(day))
  }

  const onDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, day: number) => {
    setKeyboard(true)
    let next: number
    switch (event.key) {
      case 'ArrowRight':
        next = day + 1
        break
      case 'ArrowLeft':
        next = day - 1
        break
      case 'ArrowDown':
        next = day + 7
        break
      case 'ArrowUp':
        next = day - 7
        break
      case 'Home':
        next = startOfWeek(day, 'monday')
        break
      case 'End':
        next = startOfWeek(day, 'monday') + 6
        break
      case 'PageUp':
        next = addMonths(day, event.shiftKey ? -12 : -1)
        break
      case 'PageDown':
        next = addMonths(day, event.shiftKey ? 12 : 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (!unavailable(day)) onSelect(day)
        return
      case 'Escape':
        event.preventDefault()
        onEscape()
        return
      default:
        return
    }
    event.preventDefault()
    moveFocus(next)
  }

  const highlightWeek = unit === 'week' ? (hover !== null ? startOfWeek(hover, 'monday') : keyboard ? startOfWeek(focusDay, 'monday') : null) : null
  const selectedWeek = startOfWeek(selected, 'monday')
  const headingId = `${uid}-heading`
  const onNavKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    onEscape()
  }
  const navButton = 'flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus aria-disabled:opacity-40'

  return (
    <div onPointerDown={() => setKeyboard(false)}>
      <div className="mb-1 flex h-8 items-center justify-between">
        <button type="button" data-demo="calendar-previous" aria-label={t('Previous month')} onClick={() => setView((v) => v - 1)} onKeyDown={onNavKeyDown} onBlur={onBlurOut} className={navButton}>
          <ChevronLeftIcon aria-hidden className="size-4" />
        </button>
        <h3 id={headingId} aria-live="polite" className="text-[13px] font-semibold text-foreground">
          {t('{month} {year}', { month: t(MONTHS[month]), year })}
        </h3>
        <button
          type="button"
          data-demo="calendar-next"
          aria-label={t('Next month')}
          aria-disabled={nextBlocked || undefined}
          onClick={() => {
            if (!nextBlocked) setView((v) => v + 1)
          }}
          onKeyDown={onNavKeyDown}
          onBlur={onBlurOut}
          className={navButton}
        >
          <ChevronRightIcon aria-hidden className="size-4" />
        </button>
      </div>
      <table ref={gridRef} role="grid" aria-labelledby={headingId} className="table-fixed border-separate border-spacing-0">
        <thead>
          <tr>
            {COLUMNS.map((dow) => (
              <th key={dow} scope="col" abbr={t(WEEKDAYS[dow])} className="h-6 w-8 text-[11px] font-medium text-muted-foreground [@container_demo_(max-height:440px)]:h-5 [@container_demo_(max-height:440px)]:w-7">
                {t(WEEKDAYS_MIN[dow])}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, row) => (
            <tr key={row}>
              {week.map((day, col) => {
                if (day === null) return <td key={col} aria-hidden className="h-8 [@container_demo_(max-height:440px)]:h-7" />
                const off = unavailable(day)
                const inSelectedWeek = unit === 'week' && startOfWeek(day, 'monday') === selectedWeek
                const inHoverWeek = highlightWeek !== null && startOfWeek(day, 'monday') === highlightWeek && !inSelectedWeek
                const isSelected = unit === 'week' ? inSelectedWeek : day === selected
                const band = inSelectedWeek || inHoverWeek
                const roundLeft = col === 0 || week[col - 1] === null
                const roundRight = col === 6 || week[col + 1] === null
                let label = longDate(day)
                if (day === DEMO_TODAY) label = t('{date}, today', { date: label })
                if (off) label = t('{date}, not available: no dates after today', { date: label })
                return (
                  <td key={col} aria-selected={isSelected} className="relative h-8 p-0 text-center [@container_demo_(max-height:440px)]:h-7">
                    {band ? (
                      <span
                        aria-hidden
                        className={cn('absolute inset-y-0.5 right-0 left-0', inSelectedWeek ? 'bg-accent-blue/15' : 'bg-muted', roundLeft && 'left-0.5 rounded-l-full', roundRight && 'right-0.5 rounded-r-full')}
                      />
                    ) : null}
                    <button
                      type="button"
                      tabIndex={day === tabbable ? 0 : -1}
                      data-day={day}
                      data-demo={`day-${isoDate(day)}`}
                      aria-label={label}
                      aria-disabled={off || undefined}
                      onClick={() => {
                        if (!off) onSelect(day)
                      }}
                      onKeyDown={(event) => onDayKeyDown(event, day)}
                      onFocus={() => setFocusDay(day)}
                      onBlur={onBlurOut}
                      onPointerEnter={() => setHover(day)}
                      onPointerLeave={() => setHover((current) => (current === day ? null : current))}
                      className={cn(
                        'relative z-10 mx-auto flex size-8 items-center justify-center rounded-full text-[12.5px] tabular-nums outline-none [@container_demo_(max-height:440px)]:size-7',
                        off ? 'cursor-default text-muted-foreground/45' : 'text-foreground',
                        unit === 'day' && isSelected && 'bg-primary font-semibold text-primary-foreground',
                        unit === 'day' && !isSelected && !off && hover === day && 'bg-muted',
                        day === DEMO_TODAY && !(unit === 'day' && isSelected) && 'font-semibold ring-1 ring-border',
                        'focus-visible:ring-2 focus-visible:ring-focus',
                        keyboard && day === focusDay && 'ring-2 ring-focus',
                      )}
                    >
                      {dayParts(day).d}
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

/* ——— The pattern ——— */

export default function DateStepperDemo(props: DemoProps<DateStepperConfig>) {
  return props.variant === 'baseline' ? <Baseline {...props} /> : <Stepper {...props} />
}

function Stepper({ config, size }: DemoProps<DateStepperConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const unit = unitOf(config)
  const limit = config.limitToToday
  const calendar = config.calendarJump
  const clampDay = (day: number) => (limit ? Math.min(day, DEMO_TODAY) : day)

  const [rawDay, setRawDay] = useState(DEMO_TODAY)
  const day = clampDay(rawDay)
  // The latest day, also between renders while a key or a held arrow repeats.
  const dayRef = useRef(DEMO_TODAY)
  const [motion, setMotion] = useState<Motion>({ id: 0, dir: 0, fast: false, leaving: null })
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [keyboard, setKeyboard] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)
  const [hot, setHot] = useState<string | null>(null)
  const [pressed, setPressed] = useState<string | null>(null)
  const boxRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const enterRef = useRef<HTMLDivElement>(null)
  const leaveRef = useRef<HTMLDivElement>(null)
  const hold = useRef<{ cancel: () => void; steps: number } | null>(null)
  const quietKeys = useRef(false)
  const started = useRef(0)
  const animation = useLatest({ duration: config.duration, reduced, compact })

  const todayPeriod = periodOf(DEMO_TODAY, unit)
  const showsToday = periodOf(day, unit) === todayPeriod
  const nextBlocked = limit && showsToday

  const announce = (text: string) => setMessage((current) => (current === text ? `${text}\u00A0` : text))
  const describe = (target: number) => t('{date}. {summary}', { date: periodLabel(target, unit), summary: summaryText(target, unit) })

  /** Shows the period of `target`. Returns false when nothing changed or the limit stopped it. */
  const go = (target: number, options: { fast?: boolean; quiet?: boolean } = {}) => {
    const from = clampDay(dayRef.current)
    if (limit && periodOf(target, unit) > todayPeriod) {
      announce(t('No dates after today'))
      return false
    }
    const next = clampDay(target)
    if (next === from) return false
    dayRef.current = next
    setRawDay(next)
    const dir = Math.sign(periodOf(next, unit) - periodOf(from, unit))
    if (dir !== 0 && (config.slide || reduced)) setMotion((current) => ({ id: current.id + 1, dir, fast: !!options.fast, leaving: from }))
    if (!options.quiet) announce(describe(next))
    return true
  }
  const step = (delta: number, options?: { fast?: boolean; quiet?: boolean }) => go(clampDay(dayRef.current) + delta * stepDays(unit), options)
  const goToday = () => {
    if (periodOf(clampDay(dayRef.current), unit) === todayPeriod) return
    go(DEMO_TODAY)
  }

  /* Hold to repeat: one step on press, then repeats after a pause, faster after the first few. */
  const stopHold = () => {
    const current = hold.current
    setPressed(null)
    if (!current) return
    current.cancel()
    hold.current = null
    if (current.steps > 0) announce(describe(clampDay(dayRef.current)))
  }
  const startHold = (delta: number, id: string) => {
    stopHold()
    setPressed(id)
    if (!step(delta)) return
    const state = { cancel: () => {}, steps: 0 }
    const tick = () => {
      if (!step(delta, { fast: true, quiet: true })) return
      state.steps += 1
      state.cancel = timers.after(state.steps < 5 ? REPEAT_SLOW : REPEAT_FAST, tick)
    }
    state.cancel = timers.after(HOLD_DELAY, tick)
    hold.current = state
  }

  const arrow = (id: 'prev' | 'next', delta: number) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return
      if (config.holdToRepeat) startHold(delta, id)
      else setPressed(id)
    },
    onPointerUp: stopHold,
    onPointerCancel: stopHold,
    onPointerEnter: () => setHot(id),
    onPointerLeave: () => {
      setHot((current) => (current === id ? null : current))
      stopHold()
    },
    onClick: (event: ReactMouseEvent<HTMLButtonElement>) => {
      // With hold to repeat, a pointer press already stepped on pointerdown; keyboard activation has no detail.
      if (config.holdToRepeat && event.detail > 0) return
      step(delta)
    },
    onContextMenu: (event: ReactMouseEvent) => {
      if (config.holdToRepeat) event.preventDefault()
    },
    onFocus: (event: FocusEvent<HTMLButtonElement>) => onControlFocus(event, id),
    onBlur: () => setFocused(null),
  })

  const onControlFocus = (event: FocusEvent<HTMLElement>, id: string) => {
    setFocused(id)
    // A real Tab into the demo shows the ring too.
    if (showsFocus(event.currentTarget)) setKeyboard(true)
  }

  /* Keys inside the toolbar only — never a global shortcut. */
  const onToolbarKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    setKeyboard(true)
    const key = event.key
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault()
      const delta = key === 'ArrowLeft' ? -1 : 1
      if (event.repeat) {
        if (step(delta, { fast: true, quiet: true })) quietKeys.current = true
      } else step(delta)
    } else if (key === 't' || key === 'T') {
      event.preventDefault()
      goToday()
    } else if ((key === 'Enter' || key === ' ') && !event.nativeEvent.isTrusted && event.target instanceof HTMLButtonElement) {
      // Scripted Enter and Space have no default action.
      event.preventDefault()
      event.target.click()
    }
  }
  const onToolbarKeyUp = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && quietKeys.current) {
      quietKeys.current = false
      announce(describe(clampDay(dayRef.current)))
    }
  }

  // The keys act on every control of the toolbar (and nowhere else).
  const toolbarKeys = { onKeyDown: onToolbarKeyDown, onKeyUp: onToolbarKeyUp }

  const closeCalendar = (returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) boxRef.current?.focus({ preventScroll: true })
  }
  const choose = (target: number) => {
    closeCalendar(true)
    if (!go(target)) announce(describe(clampDay(dayRef.current)))
  }

  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    setKeyboard(false)
    if (!open) return
    const target = event.target as Node
    if (popoverRef.current?.contains(target) || boxRef.current?.contains(target)) return
    closeCalendar(false)
  }

  // The content slides in the direction of travel: the new day comes in from the side it lies on.
  useLayoutEffect(() => {
    const { id, dir, fast } = motion
    if (id === 0 || started.current === id) return
    started.current = id
    const finish = () => setMotion((current) => (current.id === id && current.leaving !== null ? { ...current, leaving: null } : current))
    const enter = enterRef.current
    const leave = leaveRef.current
    if (!enter || typeof enter.animate !== 'function') {
      finish()
      return
    }
    const { duration, reduced: still, compact: small } = animation.current
    const running: Animation[] = []
    if (still) {
      running.push(enter.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, easing: 'linear' }))
      if (leave) running.push(leave.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, easing: 'linear', fill: 'forwards' }))
    } else {
      const ms = fast ? Math.min(160, duration) : duration
      const distance = small ? 18 : 32
      running.push(enter.animate([{ opacity: 0, transform: `translateX(${dir * distance}px)` }, { opacity: 1, transform: 'translateX(0)' }], { duration: ms, easing: EASE_OUT }))
      if (leave)
        running.push(
          leave.animate([{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${-dir * distance}px)` }], { duration: Math.round(ms * 0.7), easing: EASE_OUT, fill: 'forwards' }),
        )
    }
    let cancelled = false
    Promise.all(running.map((item) => item.finished)).then(
      () => {
        if (!cancelled) finish()
      },
      () => {},
    )
    return () => {
      cancelled = true
      for (const item of running) item.cancel()
    }
  }, [motion, animation])

  // The calendar appears with a short fade (and a small drop without reduced motion).
  useLayoutEffect(() => {
    const popover = popoverRef.current
    if (!open || !popover || typeof popover.animate !== 'function') return
    const frames = reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'translateY(0)' }]
    const entering = popover.animate(frames, { duration: reduced ? 120 : 160, easing: EASE_OUT })
    return () => entering.cancel()
  }, [open, reduced])

  const p = dayParts(day)
  const start = periodOf(day, unit)
  const relative = relativeLabel(day, unit)
  const secondary = unit === 'week' ? t('Week {week}', { week: isoWeek(start).week }) : t(WEEKDAYS[p.dow])
  const line2 = unit === 'week' ? weekRange(start, MONTHS_SHORT, false) : dateText(day)
  const week = isoWeek(start)
  const dateTime = unit === 'week' ? `${week.year}-W${String(week.week).padStart(2, '0')}` : isoDate(day)

  const ring = (id: string, inset: boolean) =>
    cn(
      'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus',
      inset ? 'focus-visible:-outline-offset-2' : 'focus-visible:outline-offset-2',
      keyboard && focused === id && cn('outline-2 outline-solid outline-focus', inset ? '-outline-offset-2' : 'outline-offset-2'),
    )
  const segmentState = (id: string, disabled: boolean) =>
    disabled ? 'text-muted-foreground/50' : cn('text-foreground', pressed === id ? 'bg-muted' : hot === id && 'bg-muted/60')

  const boxContent = (
    <>
      <CalendarIcon aria-hidden className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4 @max-[439px]/demo:hidden')} />
      <span className="min-w-0 flex-1 text-left">
        <span data-demo="relative" className={cn('block truncate', compact ? 'text-[10.5px] leading-[14px]' : 'text-[11.5px] leading-4')}>
          {relative ? (
            <>
              <span className={cn('font-semibold', showsToday ? 'text-accent-blue-text' : 'text-foreground')}>{relative}</span>
              <span aria-hidden className="text-tertiary">
                {' · '}
              </span>
              <span className="sr-only">, </span>
            </>
          ) : null}
          <span className="text-muted-foreground">{secondary}</span>
        </span>{' '}
        <time dateTime={dateTime} data-demo="date-text" className={cn('block truncate font-semibold text-foreground tabular-nums', compact ? 'text-[12.5px] leading-4' : 'text-[14px] leading-5')}>
          {line2}
        </time>
      </span>
      {calendar && !compact ? <ChevronDownIcon aria-hidden className={cn('size-4 shrink-0 text-muted-foreground transition-transform duration-150', open && 'rotate-180')} /> : null}
    </>
  )
  // A fixed width where there is room, so the arrows stay put while the date changes; on a narrow stage (a phone)
  // the box takes what is left, or the Today button would be pushed out of the stage.
  const boxClass = cn('flex items-center', compact ? 'min-w-0 flex-1 gap-2 px-2' : 'w-[228px] gap-2.5 px-3 @max-[439px]/demo:w-auto @max-[439px]/demo:min-w-0 @max-[439px]/demo:flex-1 @max-[439px]/demo:px-2.5')

  const content = (
    <div data-demo="content" className={cn('relative min-h-0 flex-1 overflow-hidden', compact ? 'mt-2.5' : 'mt-5 [@container_demo_(max-height:440px)]:mt-3.5')}>
      {motion.leaving !== null ? (
        <div key={`leaving-${motion.id}`} ref={leaveRef} aria-hidden inert data-sim-ignore className="pointer-events-none absolute inset-0">
          <Panel day={motion.leaving} unit={unit} compact={compact} />
        </div>
      ) : null}
      <div key={`${unit}-${start}`} ref={enterRef} data-demo="panel" data-day={isoDate(day)} className="absolute inset-0">
        <Panel day={day} unit={unit} compact={compact} />
      </div>
    </div>
  )

  return (
    <div data-demo="window" className="relative size-full overflow-hidden bg-card" onPointerDown={onRootPointerDown}>
      <div className={cn('mx-auto flex size-full flex-col', compact ? 'p-3' : 'max-w-[700px] px-6 pt-6 pb-4 @max-[519px]/demo:px-4 [@container_demo_(max-height:440px)]:pt-4')}>
        {compact ? null : (
          <div className="mb-2.5 flex items-center justify-between [@container_demo_(max-height:440px)]:hidden">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('Timesheet')}</span>
            <span className="flex items-center gap-2 text-[12px] text-muted-foreground">
              <span aria-hidden className="flex size-6 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-foreground">
                {'MC'}
              </span>
              {'Maya Chen'}
            </span>
          </div>
        )}
        <div className="flex items-center gap-4">
          <div className="relative min-w-0 @max-[439px]/demo:flex-1">
            <div
              role="group"
              aria-label={t('Date navigation')}
              aria-describedby={compact ? undefined : `${uid}-keys`}
              data-demo="toolbar"
              className={cn('flex items-center', compact ? 'gap-1.5' : 'gap-2 @max-[439px]/demo:gap-1.5')}
            >
              <div className={cn('flex items-stretch rounded-xl border border-border bg-card shadow-xs', compact ? 'h-9 min-w-0 flex-1' : 'h-11 @max-[439px]/demo:min-w-0 @max-[439px]/demo:flex-1')}>
                <button
                  type="button"
                  data-demo="prev"
                  aria-label={unit === 'week' ? t('Previous week') : t('Previous day')}
                  {...arrow('prev', -1)}
                  {...toolbarKeys}
                  className={cn('flex shrink-0 touch-manipulation items-center justify-center rounded-l-[11px] select-none', compact ? 'w-8' : 'w-10 @max-[439px]/demo:w-9', segmentState('prev', false), ring('prev', true))}
                >
                  <ChevronLeftIcon aria-hidden className="size-4" />
                </button>
                <span aria-hidden className="w-px bg-border" />
                {calendar ? (
                  <button
                    ref={boxRef}
                    type="button"
                    data-demo="date-box"
                    aria-haspopup="dialog"
                    aria-expanded={open}
                    aria-controls={open ? `${uid}-calendar` : undefined}
                    onClick={() => (open ? closeCalendar(false) : setOpen(true))}
                    onPointerEnter={() => setHot('box')}
                    onPointerLeave={() => setHot((current) => (current === 'box' ? null : current))}
                    onFocus={(event) => onControlFocus(event, 'box')}
                    onBlur={() => setFocused(null)}
                    {...toolbarKeys}
                    className={cn(boxClass, open || hot === 'box' ? 'bg-muted/60' : '', ring('box', true))}
                  >
                    {boxContent}
                    <span className="sr-only">
                      {', '}
                      {unit === 'week' ? t('choose a week') : t('choose a date')}
                    </span>
                  </button>
                ) : (
                  <div data-demo="date-box" className={boxClass}>
                    {boxContent}
                  </div>
                )}
                <span aria-hidden className="w-px bg-border" />
                <button
                  type="button"
                  data-demo="next"
                  aria-label={unit === 'week' ? t('Next week') : t('Next day')}
                  aria-disabled={nextBlocked || undefined}
                  {...arrow('next', 1)}
                  {...toolbarKeys}
                  className={cn('flex shrink-0 touch-manipulation items-center justify-center rounded-r-[11px] select-none', compact ? 'w-8' : 'w-10 @max-[439px]/demo:w-9', segmentState('next', nextBlocked), ring('next', true))}
                >
                  <ChevronRightIcon aria-hidden className="size-4" />
                </button>
              </div>
              <button
                type="button"
                data-demo="today"
                aria-disabled={showsToday || undefined}
                onClick={goToday}
                onPointerEnter={() => setHot('today')}
                onPointerLeave={() => {
                  setHot((current) => (current === 'today' ? null : current))
                  setPressed((current) => (current === 'today' ? null : current))
                }}
                onPointerDown={() => setPressed('today')}
                onPointerUp={() => setPressed(null)}
                onFocus={(event) => onControlFocus(event, 'today')}
                onBlur={() => setFocused(null)}
                {...toolbarKeys}
                className={cn(
                  'shrink-0 rounded-xl border font-medium transition-colors duration-150',
                  compact ? 'h-9 px-2.5 text-[12px]' : 'h-11 px-4 text-[13px] @max-[439px]/demo:px-3',
                  showsToday
                    ? 'border-border/70 bg-transparent text-muted-foreground'
                    : cn('border-border text-foreground shadow-xs', pressed === 'today' ? 'bg-muted' : hot === 'today' ? 'bg-muted/60' : 'bg-card'),
                  ring('today', false),
                )}
              >
                {t('Today')}
              </button>
            </div>
            {open && calendar ? (
              <div
                ref={popoverRef}
                id={`${uid}-calendar`}
                role="dialog"
                aria-label={unit === 'week' ? t('Choose a week') : t('Choose a date')}
                data-demo="calendar"
                className="absolute top-full left-[33px] z-20 mt-1.5 rounded-xl bg-popover p-2.5 text-popover-foreground shadow-popover ring-1 ring-border [@container_demo_(max-height:440px)]:p-2"
              >
                <MonthCalendar
                  selected={day}
                  unit={unit}
                  limit={limit}
                  onSelect={choose}
                  onEscape={() => closeCalendar(true)}
                  onBlurOut={(event) => {
                    const next = event.relatedTarget as Node | null
                    if (next && !popoverRef.current?.contains(next) && next !== boxRef.current) setOpen(false)
                  }}
                />
              </div>
            ) : null}
          </div>
          {compact ? null : (
            <p id={`${uid}-keys`} className="ml-auto hidden text-[11.5px] whitespace-nowrap text-tertiary @min-[660px]/demo:block">
              {t.rich('<k>←</k> <k>→</k> step · <k>T</k> today', {
                k: (children) => (
                  <kbd className="mx-px inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border border-border bg-muted px-1 font-sans text-[10.5px] text-muted-foreground">{children}</kbd>
                ),
              })}
            </p>
          )}
        </div>
        {content}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {message}
      </div>
    </div>
  )
}

/* ——— Baseline: a bare date field, opened and picked from for every change ——— */

function numericDate(day: number) {
  const p = dayParts(day)
  return t('{day}/{month}/{year}', { day: String(p.d).padStart(2, '0'), month: String(p.m + 1).padStart(2, '0'), year: p.y })
}

function Baseline({ config, size }: DemoProps<DateStepperConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const unit = unitOf(config)
  const [day, setDay] = useState(DEMO_TODAY)
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const fieldRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)

  const close = (returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) fieldRef.current?.focus({ preventScroll: true })
  }
  const choose = (target: number) => {
    setDay(target)
    close(true)
    setMessage(longDate(target))
  }

  return (
    <div
      data-demo="window"
      className="relative size-full overflow-hidden bg-card"
      onPointerDown={(event) => {
        if (!open) return
        const target = event.target as Node
        if (popoverRef.current?.contains(target) || fieldRef.current?.contains(target)) return
        close(false)
      }}
    >
      <div className={cn('mx-auto flex size-full flex-col', compact ? 'p-3' : 'max-w-[700px] px-6 pt-6 pb-4 @max-[519px]/demo:px-4 [@container_demo_(max-height:440px)]:pt-4')}>
        {compact ? null : (
          <div className="mb-2.5 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase [@container_demo_(max-height:440px)]:hidden">{t('Timesheet')}</div>
        )}
        <div className="flex items-center gap-3">
          <span id={`${uid}-label`} className={cn('font-medium text-foreground', compact ? 'text-[12px]' : 'text-[13px]')}>
            {t('Date')}
          </span>
          <div className="relative">
            <button
              ref={fieldRef}
              id={`${uid}-field`}
              type="button"
              data-demo="field"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-labelledby={`${uid}-label ${uid}-field`}
              onClick={() => (open ? close(false) : setOpen(true))}
              className={cn(
                'flex items-center justify-between gap-3 rounded-md border bg-card text-foreground tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-focus',
                open ? 'border-focus' : 'border-input',
                compact ? 'h-8 w-[136px] px-2.5 text-[12px]' : 'h-9 w-[168px] px-3 text-[13px]',
              )}
            >
              {numericDate(day)}
              <CalendarIcon aria-hidden className="size-4 text-muted-foreground" />
            </button>
            {open ? (
              <div
                ref={popoverRef}
                role="dialog"
                aria-label={t('Choose a date')}
                data-demo="calendar"
                className="absolute top-full left-0 z-20 mt-1.5 rounded-xl bg-popover p-2.5 text-popover-foreground shadow-popover ring-1 ring-border [@container_demo_(max-height:440px)]:p-2"
              >
                <MonthCalendar selected={day} unit="day" limit={config.limitToToday} onSelect={choose} onEscape={() => close(true)} />
              </div>
            ) : null}
          </div>
          {compact ? null : <span className="text-[12px] text-muted-foreground @max-[599px]/demo:hidden">{t('No arrows, no Today: every change opens the calendar.')}</span>}
        </div>
        <div data-demo="content" className={cn('relative min-h-0 flex-1 overflow-hidden', compact ? 'mt-2.5' : 'mt-5 [@container_demo_(max-height:440px)]:mt-3.5')}>
          <div data-demo="panel" data-day={isoDate(day)} className="absolute inset-0">
            <Panel day={day} unit={unit} compact={compact} />
          </div>
        </div>
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {message}
      </div>
    </div>
  )
}

/* ——— Automatic demonstration ——— */

const PREV = '[data-demo="prev"]'
const NEXT = '[data-demo="next"]'
const TODAY = '[data-demo="today"]'
const BOX = '[data-demo="date-box"]'
const FIELD = '[data-demo="field"]'
/** The rows of the period that is shown now (the panel that is sliding out has no `data-demo`). */
const ROWS = '[data-demo="panel"] [data-demo="rows"]'
const TOOLBAR = '[data-demo="toolbar"]'
const cell = (day: number) => `[data-demo="day-${isoDate(day)}"]`
/** The calendar jump goes to Wednesday, 11 November 2026: a month back, a working day with five entries. */
const JUMP = dayIndex(2026, 10, 11)

export const script: ScriptFactory<DateStepperConfig> = (b, { config, size, variant }) => {
  const unit = unitOf(config)
  const days = stepDays(unit)
  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    // The same journey as the stepper (back, back, forward, today), each change through the calendar.
    const pick = (day: number) => [...b.click(FIELD, { moveDuration: 600 }), b.wait(300), ...b.click(cell(day), { moveDuration: 550 }), b.wait(450)]
    return [
      stage && b.caption('Every single step goes through the calendar'),
      b.pointer('mouse', { at: [0.62, 0.82] }),
      ...pick(DEMO_TODAY - days),
      stage && b.caption('Open it, find the day, click: each time again'),
      ...pick(DEMO_TODAY - 2 * days),
      ...pick(DEMO_TODAY - days),
      stage && b.caption('There is no short way back to today either'),
      ...pick(DEMO_TODAY),
      b.wait(500),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.92] }),
      ...b.click(PREV, { moveDuration: 600 }),
      b.wait(550),
      ...b.click(PREV, { moveDuration: 200 }),
      b.wait(650),
      ...b.click(TODAY, { moveDuration: 500 }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  const week = unit === 'week'
  // How long the last step's slide takes: a held arrow repeats with the short slide, a single click with the full one.
  const settle = Math.min(400, (config.slide ? (config.holdToRepeat ? Math.min(160, config.duration) : config.duration) : 0) + 60)
  return [
    b.mark('Step'),
    b.caption(week ? 'The arrows step one week back or forward' : 'The arrows step one day back or forward'),
    b.pointer('mouse', { at: [0.62, 0.84] }),
    ...b.click(PREV, { moveDuration: 800 }),
    b.notice(week ? 'The box says Last week, This week or Next week, otherwise the week number' : 'The box says Yesterday, Today or Tomorrow, otherwise the weekday', {
      target: BOX,
      placement: 'top',
      hold: 1900,
    }),
    b.wait(700),
    ...(config.holdToRepeat
      ? [b.caption('Holding an arrow keeps stepping'), ...b.press(PREV, { moveDuration: 250 }), b.hold(640, { showProgress: false }), b.release()]
      : [...b.click(PREV, { moveDuration: 250 })]),
    // The label goes below the rows, clear of the date bar, once the slide has come to rest: its place is
    // measured when it appears.
    b.wait(settle),
    b.notice(config.slide ? 'The content slides in the direction of travel' : 'The content swaps at once: the slide is turned off', { target: ROWS, placement: 'bottom', hold: 1700 }),
    b.wait(700 - settle),
    ...b.click(NEXT, { moveDuration: 450 }),
    b.wait(500),
    b.mark('Today'),
    b.caption('Today returns at once and then rests'),
    ...b.click(TODAY, { moveDuration: 550 }),
    b.wait(700),
    ...(config.limitToToday
      ? [
          b.caption('Nothing after today: the next arrow is unavailable'),
          ...b.click(NEXT, { moveDuration: 450 }),
          b.notice('Later dates are blocked, and the reason is announced', { target: NEXT, placement: 'bottom', hold: 1600 }),
          b.wait(800),
        ]
      : []),
    ...(config.calendarJump
      ? [
          b.mark('Jump'),
          b.caption(week ? 'The date box opens a calendar to jump to a distant week' : 'The date box opens a calendar to jump to a distant date'),
          ...b.click(BOX, { moveDuration: 600 }),
          b.wait(350),
          ...b.click('[data-demo="calendar-previous"]', { moveDuration: 500 }),
          b.wait(300),
          ...b.click(cell(JUMP), { moveDuration: 550 }),
          b.wait(700),
        ]
      : [b.focus(PREV)]),
    b.mark('Keyboard'),
    b.caption(week ? 'In the toolbar, arrow keys step a week and T returns to this week' : 'In the toolbar, arrow keys step a day and T returns to today'),
    b.key('ArrowLeft'),
    b.key('ArrowLeft'),
    b.notice('The keys work while focus is in the toolbar, never as a global shortcut', { target: TOOLBAR, placement: 'bottom', hold: 1800 }),
    b.wait(450),
    b.key('t'),
    b.wait(800),
    b.hidePointer(),
    b.caption(null),
  ]
}
