import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent as ReactFocusEvent, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { BellOffIcon, CalendarCheckIcon, ChevronLeftIcon, ChevronRightIcon, MapPinIcon, VideoIcon } from 'lucide-react'
import { capturePointer, isSimulatedPointer, releasePointer, screenScale, showsFocus, useDemoClock, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory, ScriptItem } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { DEMO_TODAY, addMonths, dayIndex, dayParts, isoDate, isoWeek, monthKey, monthOfKey, monthWeeks, startOfWeek, weekdayPosition } from '@/lib/calendar'
import type { WeekStart } from '@/lib/calendar'
import type { WeekStripConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ——— Names and date texts. Days are integers (days since 1970-01-01, UTC); DEMO_TODAY is Friday, 18 December 2026. ——— */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** The weekday letter above the number: the first letter of the weekday in the application language. */
const letterOf = (day: number) => t(WEEKDAYS[dayParts(day).dow]).charAt(0)

/** “Friday, 18 December 2026”. */
export function fullDate(day: number) {
  const { y, m, d, dow } = dayParts(day)
  return t('{weekday}, {day} {month} {year}', { weekday: t(WEEKDAYS[dow]), day: d, month: t(MONTHS[m]), year: y })
}

/** “Friday, 18 December”: the heading of the agenda. */
function dayHeading(day: number) {
  const { m, d, dow } = dayParts(day)
  return t('{weekday}, {day} {month}', { weekday: t(WEEKDAYS[dow]), day: d, month: t(MONTHS[m]) })
}

/** “14 – 20 December 2026”, “30 November – 6 December 2026” or “28 December 2026 – 3 January 2027”. */
export function weekRange(first: number) {
  const a = dayParts(first)
  const b = dayParts(first + 6)
  if (a.y === b.y && a.m === b.m) return t('{startDay} – {endDay} {month} {year}', { startDay: a.d, endDay: b.d, month: t(MONTHS[a.m]), year: a.y })
  if (a.y === b.y) return t('{startDay} {startMonth} – {endDay} {endMonth} {year}', { startDay: a.d, startMonth: t(MONTHS[a.m]), endDay: b.d, endMonth: t(MONTHS[b.m]), year: a.y })
  return t('{startDay} {startMonth} {startYear} – {endDay} {endMonth} {endYear}', { startDay: a.d, startMonth: t(MONTHS[a.m]), startYear: a.y, endDay: b.d, endMonth: t(MONTHS[b.m]), endYear: b.y })
}

/** The label above the strip: “December 2026”, or both months of a week that spans two: “Nov – Dec 2026”, “Dec 2026 – Jan 2027”. */
export function monthLabel(first: number) {
  const a = dayParts(first)
  const b = dayParts(first + 6)
  if (a.y === b.y && a.m === b.m) return t('{month} {year}', { month: t(MONTHS[a.m]), year: a.y })
  if (a.y === b.y) return t('{startMonth} – {endMonth} {year}', { startMonth: t(MONTHS_SHORT[a.m]), endMonth: t(MONTHS_SHORT[b.m]), year: a.y })
  return t('{startMonth} {startYear} – {endMonth} {endYear}', { startMonth: t(MONTHS_SHORT[a.m]), startYear: a.y, endMonth: t(MONTHS_SHORT[b.m]), endYear: b.y })
}

/** ISO 8601 week number of a strip. A week from Sunday shows the week of its Monday, which holds six of its seven days. */
export const weekNumber = (first: number, weekStart: WeekStart) => isoWeek(weekStart === 'sunday' ? first + 1 : first).week

/* ——— Sample agenda: derived from the day number, so every render is the same ——— */

type Tone = 'work' | 'design' | 'customer' | 'social' | 'personal' | 'focus'
export type Entry = { start: string; end: string; title: string; place: string; kind: 'room' | 'video' | 'quiet'; tone: Tone }

const TONES: Record<Tone, string> = {
  work: 'bg-chart-1',
  design: 'bg-chart-3',
  customer: 'bg-chart-5',
  social: 'bg-chart-4',
  personal: 'bg-chart-2',
  focus: 'bg-muted-foreground',
}

const PLANNING: Entry = { start: '09:30', end: '10:15', title: 'Weekly planning', place: 'Room 3.02', kind: 'room', tone: 'work' }
const ONE_ON_ONE: Entry = { start: '14:00', end: '14:30', title: '1:1 with Maya Chen', place: 'Café corner', kind: 'room', tone: 'social' }
const DESIGN_REVIEW: Entry = { start: '11:00', end: '12:00', title: 'Design review', place: 'Design studio', kind: 'room', tone: 'design' }
const FOCUS: Entry = { start: '14:00', end: '16:00', title: 'Focus time', place: 'Notifications paused', kind: 'quiet', tone: 'focus' }
const INTERVIEW: Entry = { start: '10:00', end: '10:45', title: 'Customer interview', place: 'Video call', kind: 'video', tone: 'customer' }
const LUNCH: Entry = { start: '12:30', end: '13:30', title: 'Lunch with Priya Nair', place: 'Noodle bar', kind: 'room', tone: 'social' }
const SPRINT_DEMO: Entry = { start: '15:00', end: '16:00', title: 'Sprint demo', place: 'Room 3.02', kind: 'room', tone: 'work' }
const ROADMAP: Entry = { start: '16:00', end: '17:00', title: 'Roadmap sync', place: 'Video call', kind: 'video', tone: 'work' }
const CLIMBING: Entry = { start: '10:30', end: '12:30', title: 'Climbing with Jonas', place: 'Boulder gym', kind: 'room', tone: 'personal' }
const YOGA: Entry = { start: '09:00', end: '10:00', title: 'Yoga class', place: 'Yoga studio', kind: 'room', tone: 'personal' }

const SPECIAL = new Map<number, Entry[]>([
  [
    DEMO_TODAY,
    [
      { start: '10:00', end: '10:30', title: 'Release 4.2 go/no-go', place: 'Room 3.02', kind: 'room', tone: 'work' },
      { start: '13:00', end: '14:00', title: 'Design review', place: 'Design studio', kind: 'room', tone: 'design' },
      { start: '19:00', end: '21:30', title: 'Team dinner', place: 'Downtown', kind: 'room', tone: 'social' },
    ],
  ],
])

/** Entries of a day, sorted by start time. Weeks alternate between two rhythms; Sundays are mostly free. */
export function entriesFor(day: number): Entry[] {
  const special = SPECIAL.get(day)
  if (special) return special
  // Weeks counted from Monday: 1 January 1970 (day 0) was a Thursday.
  const odd = Math.floor((day + 3) / 7) % 2 === 1
  switch (dayParts(day).dow) {
    case 1:
      return odd ? [PLANNING, ONE_ON_ONE] : [PLANNING]
    case 2:
      return odd ? [DESIGN_REVIEW] : [DESIGN_REVIEW, FOCUS]
    case 3:
      return odd ? [] : [INTERVIEW]
    case 4:
      return odd ? [LUNCH, SPRINT_DEMO] : []
    case 5:
      return odd ? [ROADMAP] : []
    case 6:
      return odd ? [] : [CLIMBING]
    default:
      return odd ? [YOGA] : []
  }
}

/* ——— Behaviour ——— */

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const SPRING_BACK = 'cubic-bezier(0.34, 1.36, 0.64, 1)'
/** Release speed in layout pixels per millisecond (450 px/s) at which a quick flick changes the week below the threshold. */
export const FLICK_SPEED = 0.45

/** Whether releasing a drag changes the week: past the threshold, or a quick flick of at least 12 px in the direction of the drag. */
export function releaseChangesWeek(dx: number, velocity: number, threshold: number) {
  if (Math.abs(dx) >= threshold) return true
  return Math.abs(dx) >= 12 && Math.abs(velocity) >= FLICK_SPEED && Math.sign(velocity) === Math.sign(dx)
}

/** The day selected after a drag or a week button: the same weekday, or the first day of the new week. */
export function dayAfterWeekChange(selected: number, direction: 1 | -1, weekStart: WeekStart, rule: string) {
  return rule === 'first-day' ? startOfWeek(selected, weekStart) + direction * 7 : selected + direction * 7
}

/** The day a key moves to from `day`, or null for keys the strip does not handle. */
export function dayForKey(key: string, day: number, weekStart: WeekStart): number | null {
  const position = weekdayPosition(day, weekStart)
  switch (key) {
    case 'ArrowRight':
      return day + 1
    case 'ArrowLeft':
      return day - 1
    case 'PageDown':
      return day + 7
    case 'PageUp':
      return day - 7
    case 'Home':
      return day - position
    case 'End':
      return day + 6 - position
    default:
      return null
  }
}

/** Horizontal offset of an element's computed transform, so a running animation is included. */
function translateXOf(element: HTMLElement) {
  const match = /matrix(3d)?\(([^)]+)\)/.exec(getComputedStyle(element).transform)
  if (!match) return 0
  const values = match[2].split(',').map(Number)
  return (match[1] ? values[12] : values[4]) || 0
}

type Drag = { x0: number; start: number; dx: number; scale: number; width: number; moved: boolean; samples: Array<{ at: number; x: number }> }
type Announce = 'pointer' | 'keyboard'

export default function WeekStripDemo({ config, variant, size }: DemoProps<WeekStripConfig>) {
  return variant === 'baseline' ? <MonthGrid config={config} compact={size === 'card'} /> : <WeekStrip config={config} compact={size === 'card'} />
}

function WeekStrip({ config, compact }: { config: WeekStripConfig; compact: boolean }) {
  const uid = useId()
  const clock = useDemoClock()
  const reduced = useReducedMotionAlternative()
  const weekStart = config.weekStart as WeekStart
  const [selected, setSelected] = useState(DEMO_TODAY)
  const [keyboard, setKeyboard] = useState(false)
  const [focused, setFocused] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const weekRef = useRef<HTMLDivElement>(null)
  /** Where the track starts its slide after the next render (px), 'fade' for reduced motion. */
  const pending = useRef<number | 'fade' | null>(null)
  const wantFocus = useRef(false)
  const drag = useRef<Drag | null>(null)
  const suppressClick = useRef(false)

  const first = startOfWeek(selected, weekStart)
  const column = weekdayPosition(selected, weekStart)
  const isToday = selected === DEMO_TODAY
  const entries = entriesFor(selected)
  const duration = config.slideDuration
  const stripWidth = () => viewportRef.current?.offsetWidth || 400

  /**
   * Selects a day. A day in another week slides that week in from the side it comes from, starting where the
   * strip is now (the end of a drag, or the middle of a slide that is still running).
   */
  const go = (day: number, announce: Announce, from?: number) => {
    const target = startOfWeek(day, weekStart)
    const direction = Math.sign(target - first)
    if (direction !== 0) {
      const track = trackRef.current
      const now = from ?? (track ? translateXOf(track) : 0)
      pending.current = reduced ? 'fade' : direction * stripWidth() + now
      const range = weekRange(target)
      setAnnouncement(announce === 'keyboard' ? t('Week of {range}', { range }) : t('Week of {range}. {date} selected.', { range, date: fullDate(day) }))
    } else if (announce === 'pointer' && day !== selected) {
      setAnnouncement(t('{date} selected.', { date: fullDate(day) }))
    }
    setSelected(day)
  }

  const changeWeek = (direction: 1 | -1, from?: number) => go(dayAfterWeekChange(selected, direction, weekStart, config.swipeSelects), 'pointer', from)

  useLayoutEffect(() => {
    const track = trackRef.current
    const from = pending.current
    pending.current = null
    if (track && from !== null) {
      for (const animation of track.getAnimations?.() ?? []) animation.cancel()
      track.style.transform = ''
      if (typeof track.animate === 'function') {
        if (from === 'fade') track.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 120, easing: 'linear' })
        else track.animate([{ transform: `translate3d(${from}px, 0, 0)` }, { transform: 'translate3d(0, 0, 0)' }], { duration, easing: EASE })
      }
    }
    if (wantFocus.current) {
      wantFocus.current = false
      weekRef.current?.querySelector<HTMLElement>(`[data-day="${selected}"]`)?.focus({ preventScroll: true })
    }
  }, [selected, first, duration])

  /** A drag that ends below the threshold returns to the middle; with reduced motion it simply stops there. */
  const springBack = (from: number) => {
    const track = trackRef.current
    if (!track) return
    track.style.transform = ''
    if (reduced || from === 0 || typeof track.animate !== 'function') return
    track.animate([{ transform: `translate3d(${from}px, 0, 0)` }, { transform: 'translate3d(0, 0, 0)' }], { duration: Math.max(220, duration), easing: SPRING_BACK })
  }

  const timeOf = (event: ReactPointerEvent) => (isSimulatedPointer(event) ? clock.time : event.timeStamp)

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    setKeyboard(false)
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const track = trackRef.current
    if (!track) return
    // Catch a week that is still sliding where it is.
    const now = translateXOf(track)
    for (const animation of track.getAnimations?.() ?? []) animation.cancel()
    track.style.transform = now ? `translate3d(${now}px, 0, 0)` : ''
    // No capture yet: a press that stays a press must reach the day button's own click.
    suppressClick.current = false
    drag.current = { x0: event.clientX, start: now, dx: now, scale: screenScale(viewportRef.current), width: stripWidth(), moved: false, samples: [{ at: timeOf(event), x: now }] }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const track = trackRef.current
    if (!d || !track) return
    // Released outside the strip before it became a drag: nothing had captured the pointer, so nobody heard of it.
    if (!d.moved && event.buttons === 0) return onPointerEnd(event, true)
    const delta = (event.clientX - d.x0) / d.scale
    if (!d.moved) {
      if (Math.abs(delta) < 4) return
      d.moved = true
      capturePointer(event)
      setDragging(true)
    }
    d.dx = Math.max(-d.width, Math.min(d.width, d.start + delta))
    const at = timeOf(event)
    d.samples.push({ at, x: d.dx })
    while (d.samples.length > 2 && at - d.samples[0].at > 100) d.samples.shift()
    track.style.transform = `translate3d(${d.dx}px, 0, 0)`
  }

  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    releasePointer(event)
    setDragging(false)
    if (!d.moved) {
      if (d.start) springBack(d.start)
      return
    }
    suppressClick.current = true
    const a = d.samples[0]
    const b = d.samples[d.samples.length - 1]
    const span = b.at - a.at
    const velocity = span >= 10 ? (b.x - a.x) / span : 0
    if (!cancelled && releaseChangesWeek(d.dx, velocity, config.dragThreshold)) changeWeek(d.dx < 0 ? 1 : -1, d.dx)
    else springBack(d.dx)
  }

  const onDayKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, day: number) => {
    setKeyboard(true)
    const next = dayForKey(event.key, day, weekStart)
    if (next === null) return
    event.preventDefault()
    wantFocus.current = true
    go(next, 'keyboard')
  }

  const onDayFocus = (event: ReactFocusEvent<HTMLButtonElement>, day: number) => {
    setFocused(day)
    if (showsFocus(event.currentTarget)) setKeyboard(true)
  }

  const goToday = () => {
    if (!isToday) go(DEMO_TODAY, 'pointer')
  }

  const dayName = (day: number) => {
    const count = entriesFor(day).length
    const date = day === DEMO_TODAY ? t('{date}, today', { date: fullDate(day) }) : fullDate(day)
    return t('{date}, {events}', { date, events: count ? t.n(count, '{count} event', '{count} events') : t('no events') })
  }

  const renderWeek = (start: number, position: -1 | 0 | 1) => {
    const current = position === 0
    const days = Array.from({ length: 7 }, (_, i) => start + i)
    return (
      <div
        key={start}
        ref={current ? weekRef : undefined}
        role={current ? 'grid' : undefined}
        aria-label={current ? t('Week of {range}', { range: weekRange(start) }) : undefined}
        aria-hidden={current ? undefined : true}
        inert={!current}
        data-demo={current ? 'week' : undefined}
        className="absolute inset-y-0 w-full"
        style={{ left: `${position * 100}%` }}
      >
        {/* The weekday letters lie over the days in a layer of their own and are no part of a day's button: the name
            of the button spells the weekday out, and its visible text is the number, which that name contains. */}
        <div aria-hidden data-demo={current ? 'letters' : undefined} className="pointer-events-none absolute inset-0 flex">
          {days.map((day) => (
            <div key={day} className="flex min-w-0 flex-1 flex-col items-center justify-center">
              <DayFace day={day} compact={compact} dots={config.showDots} inverse={false} show="letter" />
            </div>
          ))}
        </div>
        <div role={current ? 'row' : undefined} className="relative flex h-full">
          {days.map((day) => {
            const isSelected = current && day === selected
            return (
              <div key={day} role={current ? 'gridcell' : undefined} aria-selected={current ? isSelected : undefined} className="flex min-w-0 flex-1">
                <button
                  type="button"
                  tabIndex={isSelected ? 0 : -1}
                  data-day={day}
                  data-demo={current ? `day-${isoDate(day)}` : undefined}
                  aria-label={current ? dayName(day) : undefined}
                  aria-current={current && day === DEMO_TODAY ? 'date' : undefined}
                  onClick={() => go(day, 'pointer')}
                  onKeyDown={(event) => onDayKeyDown(event, day)}
                  onFocus={(event) => onDayFocus(event, day)}
                  onBlur={() => setFocused((value) => (value === day ? null : value))}
                  className={cn(
                    'flex size-full flex-col items-center justify-center rounded-2xl outline-none',
                    keyboard && focused === day && 'outline-2 outline-offset-[-2px] outline-focus outline-solid',
                  )}
                >
                  <DayFace day={day} compact={compact} dots={config.showDots} inverse={false} show="date" />
                </button>
              </div>
            )
          })}
          {current ? (
            // The indicator is a window onto a second, inverted copy of the row: both move by the same amount in
            // opposite directions, so the copy stays aligned with the days while the window glides.
            <div
              aria-hidden
              data-demo="indicator"
              className={cn('pointer-events-none absolute inset-y-0 left-0 overflow-hidden', isToday ? 'bg-accent-blue-text' : 'bg-primary')}
              style={{
                width: `${100 / 7}%`,
                transform: `translateX(${column * 100}%)`,
                clipPath: `inset(2px 12% round ${compact ? 12 : 16}px)`,
                transition: reduced ? 'none' : `transform ${duration}ms ${EASE}, background-color ${duration}ms linear`,
              }}
            >
              <div className="flex h-full" style={{ width: '700%', transform: `translateX(${(-column * 100) / 7}%)`, transition: reduced ? 'none' : `transform ${duration}ms ${EASE}` }}>
                {days.map((day) => (
                  <div key={day} className="flex min-w-0 flex-1 flex-col items-center justify-center">
                    <DayFace day={day} compact={compact} dots={config.showDots} inverse />
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    )
  }

  const label = monthLabel(first)
  const fade = reduced ? '' : 'animate-in fade-in duration-200'

  const strip = (
    <div
      ref={viewportRef}
      data-demo="strip"
      className={cn('relative -mx-1.5 overflow-hidden select-none', dragging ? 'cursor-grabbing' : 'cursor-grab', compact ? 'mt-1.5 h-12' : 'mt-3 h-16 [@container_demo_(max-height:440px)]:h-14')}
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => onPointerEnd(event, false)}
      onPointerCancel={(event) => onPointerEnd(event, true)}
      onClickCapture={(event) => {
        if (!suppressClick.current) return
        suppressClick.current = false
        event.preventDefault()
        event.stopPropagation()
      }}
    >
      <div ref={trackRef} className="absolute inset-0">
        {renderWeek(first - 7, -1)}
        {renderWeek(first, 0)}
        {renderWeek(first + 7, 1)}
      </div>
    </div>
  )

  const todayButton = (
    <button
      type="button"
      data-demo="today"
      aria-disabled={isToday}
      onClick={goToday}
      className={cn(
        'shrink-0 rounded-lg border font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus',
        compact ? 'h-[22px] px-2 text-[10.5px]' : 'h-8 px-3 text-[12.5px]',
        isToday ? 'cursor-default border-separator text-muted-foreground' : 'border-border bg-card text-foreground shadow-xs',
      )}
    >
      {t('Today')}
    </button>
  )

  const live = (
    <output className="sr-only" aria-live="polite">
      {announcement}
    </output>
  )

  if (compact) {
    return (
      <div className="relative flex size-full items-center justify-center overflow-hidden p-1.5">
        <div className="flex size-full flex-col rounded-[14px] bg-card px-2.5 py-2 shadow-sm ring-1 ring-border">
          <div className="flex h-[22px] items-center justify-between gap-2">
            <span key={label} data-demo="month-label" className={cn('truncate text-[13px] font-semibold tracking-tight text-foreground', fade)}>
              {label}
            </span>
            {todayButton}
          </div>
          {strip}
          <AgendaList key={selected} entries={entries} compact className={cn('mt-1.5', fade)} />
        </div>
        {live}
      </div>
    )
  }

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden p-6 @max-[519px]/demo:p-4 [@container_demo_(max-height:440px)]:py-4">
      <div className="flex h-full max-h-[470px] w-full max-w-[440px] flex-col rounded-[22px] bg-card px-5 py-4 shadow-md ring-1 ring-border">
        <div className="mb-0.5 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase [@container_demo_(max-height:440px)]:hidden">{t('Team calendar')}</div>
        <div className="flex h-9 items-center gap-2">
          <h2 key={label} id={`${uid}-label`} data-demo="month-label" className={cn('truncate text-[17px] font-semibold tracking-tight text-foreground', fade)}>
            {label}
          </h2>
          {config.showWeekNumber ? (
            <span data-demo="week-number" className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums">
              <span aria-hidden>{t('W{week}', { week: weekNumber(first, weekStart) })}</span>
              <span className="sr-only">{t('Week {week}', { week: weekNumber(first, weekStart) })}</span>
            </span>
          ) : null}
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {todayButton}
            <IconButton label={t('Previous week')} demo="prev-week" onClick={() => changeWeek(-1)}>
              <ChevronLeftIcon className="size-4" aria-hidden />
            </IconButton>
            <IconButton label={t('Next week')} demo="next-week" onClick={() => changeWeek(1)}>
              <ChevronRightIcon className="size-4" aria-hidden />
            </IconButton>
          </div>
        </div>
        {strip}
        <section data-demo="agenda" aria-labelledby={`${uid}-day`} className="mt-3 flex min-h-0 flex-1 flex-col border-t border-separator pt-3">
          <div className="flex items-center justify-between gap-3">
            <h3 id={`${uid}-day`} className="flex min-w-0 items-center gap-2 text-[13.5px] font-semibold text-foreground">
              <span className="truncate">{dayHeading(selected)}</span>
              {isToday ? <span className="shrink-0 rounded-full bg-chip-on px-1.5 py-px text-[10.5px] font-semibold text-accent-blue-text">{t('Today')}</span> : null}
            </h3>
            <span className="shrink-0 text-[12px] text-muted-foreground tabular-nums">{entries.length ? t.n(entries.length, '{count} event', '{count} events') : t('Free')}</span>
          </div>
          <AgendaList key={selected} entries={entries} compact={false} className={cn('mt-2', reduced ? '' : 'animate-in fade-in slide-in-from-bottom-1 duration-200')} />
        </section>
        <p className="pt-2 text-center text-[11.5px] text-tertiary [@container_demo_(max-height:470px)]:hidden">{t('Drag the strip sideways to change the week')}</p>
      </div>
      {live}
    </div>
  )
}

/** Weekday letter, day number and entry dot. The indicator shows an inverted copy of the same face. */
/**
 * The face of a day: weekday letter, number and the dot for entries. The strip draws it in two layers that lie exactly
 * over each other: the letters in a layer of their own (`show="letter"`), number and dot inside the day's button
 * (`show="date"`). A part that a layer leaves out keeps its room, so the layers stay aligned. The indicator's
 * inverted copy shows all of it.
 */
function DayFace({ day, compact, dots, inverse, show = 'all' }: { day: number; compact: boolean; dots: boolean; inverse: boolean; show?: 'all' | 'letter' | 'date' }) {
  const today = day === DEMO_TODAY
  const hasEntries = dots && show !== 'letter' && entriesFor(day).length > 0
  // Heights equal the line heights, so an empty part is as tall as a written one.
  const letter = compact ? 'h-3 text-[9.5px] leading-3' : 'h-4 text-[11px] leading-4'
  const number = compact ? 'mt-px h-5 text-[15px] leading-5' : 'mt-0.5 h-6 text-[18px] leading-6'
  return (
    <>
      <span className={cn('font-medium', letter, inverse ? 'text-primary-foreground' : today ? 'text-accent-blue-text' : 'text-muted-foreground')}>{show === 'date' ? null : letterOf(day)}</span>
      <span className={cn('font-semibold tabular-nums', number, inverse ? 'text-primary-foreground' : today ? 'text-accent-blue-text' : 'text-foreground')}>{show === 'letter' ? null : dayParts(day).d}</span>
      <span className={cn('rounded-full', compact ? 'mt-0.5 size-1' : 'mt-1 size-[5px]', hasEntries ? (inverse ? 'bg-primary-foreground' : 'bg-accent-blue') : 'invisible')} />
    </>
  )
}

function IconButton({ label, demo, onClick, children }: { label: string; demo: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      data-demo={demo}
      onClick={onClick}
      className="flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      {children}
    </button>
  )
}

function PlaceIcon({ kind, className }: { kind: Entry['kind']; className: string }) {
  const Icon = kind === 'video' ? VideoIcon : kind === 'quiet' ? BellOffIcon : MapPinIcon
  return <Icon className={className} aria-hidden />
}

/** The entries of the selected day; `limit` keeps the first ones (the month grid has room for one). */
function AgendaList({ entries, compact, className, limit }: { entries: Entry[]; compact: boolean; className?: string; limit?: number }) {
  const shown = limit === undefined ? entries : entries.slice(0, limit)
  if (entries.length === 0) {
    return compact ? (
      <div data-demo="day-entries" className={cn('flex flex-1 items-center justify-center gap-1.5 text-[11px] text-muted-foreground', className)}>
        <CalendarCheckIcon className="size-3.5 text-tertiary" aria-hidden />
        {t('No events')}
      </div>
    ) : (
      <div data-demo="day-entries" className={cn('flex flex-1 flex-col items-center justify-center gap-1 py-2 text-center', className)}>
        <CalendarCheckIcon className="mb-0.5 size-5 text-tertiary" aria-hidden />
        <div className="text-[13px] font-medium text-foreground">{t('No events')}</div>
        <div className="text-[12px] text-muted-foreground">{t('Nothing is scheduled for this day.')}</div>
      </div>
    )
  }
  if (compact) {
    return (
      <ul data-demo="day-entries" className={cn('m-0 flex list-none flex-col gap-0.5 p-0', className)}>
        {shown.map((entry) => (
          <li key={entry.title + entry.start} className="flex h-[22px] items-center gap-2">
            <span aria-hidden className={cn('h-3.5 w-[3px] shrink-0 rounded-full', TONES[entry.tone])} />
            <span className="w-[33px] shrink-0 text-[10.5px] text-muted-foreground tabular-nums">{entry.start}</span>
            <span className="truncate text-[11.5px] font-medium text-foreground">{t(entry.title)}</span>
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ul data-demo="day-entries" className={cn('m-0 flex list-none flex-col gap-1.5 p-0', className)}>
      {shown.map((entry) => (
        <li key={entry.title + entry.start} className="flex items-center gap-3 rounded-xl bg-muted/70 py-2 pr-3 pl-2.5">
          <span aria-hidden className={cn('w-1 self-stretch rounded-full', TONES[entry.tone])} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] leading-[18px] font-medium text-foreground">{t(entry.title)}</div>
            <div className="mt-0.5 flex min-w-0 items-center gap-1 text-[11.5px] leading-4 text-muted-foreground">
              <PlaceIcon kind={entry.kind} className="size-3 shrink-0" />
              <span className="truncate">{t(entry.place)}</span>
            </div>
          </div>
          <div className="shrink-0 text-right text-[11.5px] leading-4 text-muted-foreground tabular-nums">
            <div aria-hidden className="font-medium text-foreground">
              {entry.start}
            </div>
            <div aria-hidden className="mt-0.5">
              {entry.end}
            </div>
            <span className="sr-only">{t('{start} to {end}', { start: entry.start, end: entry.end })}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

/* ——— Baseline: a full month grid for the same task ——— */

function MonthGrid({ config, compact }: { config: WeekStripConfig; compact: boolean }) {
  const uid = useId()
  const weekStart = config.weekStart as WeekStart
  const [selected, setSelected] = useState(DEMO_TODAY)
  const [view, setView] = useState(monthKey(DEMO_TODAY))
  const gridRef = useRef<HTMLTableElement>(null)
  const wantFocus = useRef(false)
  const weeks = monthWeeks(view, weekStart)
  const { year, month } = monthOfKey(view)
  const order = Array.from({ length: 7 }, (_, i) => (i + (weekStart === 'monday' ? 1 : 0)) % 7)
  const entries = entriesFor(selected)
  const isToday = selected === DEMO_TODAY
  const tabStop = monthKey(selected) === view ? selected : dayIndex(year, month, 1)

  const pick = (day: number) => {
    setSelected(day)
    setView(monthKey(day))
  }

  useLayoutEffect(() => {
    if (!wantFocus.current) return
    wantFocus.current = false
    gridRef.current?.querySelector<HTMLElement>(`[data-day="${selected}"]`)?.focus({ preventScroll: true })
  }, [selected, view])

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, day: number) => {
    const next =
      event.key === 'ArrowDown' ? day + 7 : event.key === 'ArrowUp' ? day - 7 : event.key === 'PageDown' ? addMonths(day, 1) : event.key === 'PageUp' ? addMonths(day, -1) : dayForKey(event.key, day, weekStart)
    if (next === null) return
    event.preventDefault()
    wantFocus.current = true
    pick(next)
  }

  const row = compact ? 'h-5' : 'h-9 [@container_demo_(max-height:440px)]:h-7'

  return (
    <div className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-1.5' : 'p-6 @max-[519px]/demo:p-4 [@container_demo_(max-height:440px)]:py-4')}>
      <div className={cn('flex size-full flex-col bg-card ring-1 ring-border', compact ? 'rounded-[14px] px-2.5 py-2 shadow-sm' : 'max-h-[470px] max-w-[440px] rounded-[22px] px-5 py-4 shadow-md')}>
        {!compact ? <div className="mb-0.5 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase [@container_demo_(max-height:440px)]:hidden">{t('Team calendar')}</div> : null}
        <div className={cn('flex items-center gap-1', compact ? 'h-[22px]' : 'h-9')}>
          <h2 id={`${uid}-label`} data-demo="month-label" className={cn('mr-auto truncate font-semibold tracking-tight text-foreground', compact ? 'text-[13px]' : 'text-[17px]')}>
            {t('{month} {year}', { month: t(MONTHS[month]), year })}
          </h2>
          <button
            type="button"
            data-demo="today"
            aria-disabled={isToday && view === monthKey(DEMO_TODAY)}
            onClick={() => pick(DEMO_TODAY)}
            className={cn('shrink-0 rounded-lg border border-border font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-[22px] px-2 text-[10.5px]' : 'mr-1 h-8 px-3 text-[12.5px]')}
          >
            {t('Today')}
          </button>
          {!compact ? (
            <>
              <IconButton label={t('Previous month')} demo="prev-month" onClick={() => setView((value) => value - 1)}>
                <ChevronLeftIcon className="size-4" aria-hidden />
              </IconButton>
              <IconButton label={t('Next month')} demo="next-month" onClick={() => setView((value) => value + 1)}>
                <ChevronRightIcon className="size-4" aria-hidden />
              </IconButton>
            </>
          ) : null}
        </div>
        <table ref={gridRef} role="grid" aria-labelledby={`${uid}-label`} className={cn('w-full table-fixed border-separate border-spacing-0', compact ? 'mt-1' : 'mt-2')}>
          <thead>
            <tr>
              {order.map((dow) => (
                <th key={dow} scope="col" abbr={t(WEEKDAYS[dow])} className={cn('font-medium text-muted-foreground', compact ? 'h-4 text-[9px]' : 'h-6 text-[11px]')}>
                  {t(WEEKDAYS[dow]).charAt(0)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, index) => (
              <tr key={index}>
                {week.map((day, col) => {
                  if (day === null) return <td key={col} aria-hidden className={row} />
                  const isSelected = day === selected
                  const today = day === DEMO_TODAY
                  const dot = config.showDots && entriesFor(day).length > 0
                  return (
                    <td key={col} aria-selected={isSelected} className={cn('p-0 text-center', row)}>
                      <button
                        type="button"
                        tabIndex={day === tabStop ? 0 : -1}
                        data-day={day}
                        data-demo={`day-${isoDate(day)}`}
                        aria-label={today ? t('{date}, today', { date: fullDate(day) }) : fullDate(day)}
                        aria-current={today ? 'date' : undefined}
                        onClick={() => pick(day)}
                        onKeyDown={(event) => onKeyDown(event, day)}
                        className={cn(
                          'relative mx-auto flex items-center justify-center rounded-full font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-card',
                          compact ? 'size-5 text-[10px]' : 'size-8 text-[13px] [@container_demo_(max-height:440px)]:size-7',
                          isSelected ? 'bg-primary text-primary-foreground' : today ? 'font-semibold text-accent-blue-text' : 'text-foreground',
                        )}
                      >
                        {dayParts(day).d}
                        {dot ? <span aria-hidden className={cn('absolute left-1/2 size-1 -translate-x-1/2 rounded-full', compact ? 'bottom-0' : 'bottom-0.5', isSelected ? 'bg-primary-foreground' : 'bg-accent-blue')} /> : null}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {!compact ? (
          <section data-demo="agenda" aria-labelledby={`${uid}-day`} className="mt-2 flex min-h-0 flex-col border-t border-separator pt-2.5">
            <div className="flex items-center justify-between gap-3">
              <h3 id={`${uid}-day`} className="truncate text-[13.5px] font-semibold text-foreground">
                {dayHeading(selected)}
              </h3>
              <span className="shrink-0 text-[12px] text-muted-foreground tabular-nums">
                {entries.length > 1 ? t.n(entries.length - 1, '+{count} more event', '+{count} more events') : entries.length ? t.n(1, '{count} event', '{count} events') : t('Free')}
              </span>
            </div>
            <AgendaList entries={entries} compact={false} limit={1} className="mt-2" />
          </section>
        ) : null}
      </div>
    </div>
  )
}

/* ——— Automatic demonstration ——— */

const STRIP = '[data-demo="strip"]'
const TODAY_BUTTON = '[data-demo="today"]'
const day = (index: number) => `[data-demo="day-${isoDate(index)}"]`
/** The day that holds the strip's tab stop (the selected one). */
const tabStop = (root: HTMLElement) => root.querySelector('[data-demo="week"] button[tabindex="0"]')

/** A point on the strip's middle line: `from` (fraction of its width) plus `distance` layout pixels, corrected for a zoomed stage. */
const stripPoint = (from: number, distance: number) => (root: HTMLElement) => {
  const strip = root.querySelector<HTMLElement>(STRIP)
  if (!strip) return null
  const rect = strip.getBoundingClientRect()
  const rootRect = root.getBoundingClientRect()
  return { x: rect.left - rootRect.left + rect.width * from + distance * screenScale(strip), y: rect.top - rootRect.top + rect.height / 2 }
}

const TUESDAY = dayIndex(2026, 11, 15)
const THURSDAY_AFTER = dayIndex(2026, 11, 24)
const JANUARY_4 = dayIndex(2027, 0, 4)

export const script: ScriptFactory<WeekStripConfig> = (b, { config, size, variant }) => {
  /** Press on the strip, drag `distance` layout pixels and let go. */
  const drag = (from: number, distance: number, duration: number): ScriptItem[] => [
    ...b.press({ selector: STRIP, anchor: [from, 0.5] }, { moveDuration: 450 }),
    b.wait(90),
    b.drag(stripPoint(from, distance), { duration }),
    b.wait(70),
    b.release({ click: false }),
  ]
  const commit = -Math.max(config.dragThreshold + 48, 150)

  if (variant === 'baseline') {
    if (size === 'card') return [b.pointer('touch', { at: [0.8, 0.9] }), ...b.tap(day(TUESDAY), { moveDuration: 600 }), b.wait(700), ...b.tap(TODAY_BUTTON, { moveDuration: 600 }), b.wait(800), b.hidePointer()]
    return [
      b.mark('Select'),
      b.caption('In a month grid, every day of the month takes room'),
      b.pointer('touch', { at: [0.75, 0.9] }),
      ...b.tap(day(TUESDAY), { moveDuration: 750 }),
      b.wait(700),
      b.caption('Only the first entry of the day fits below the grid'),
      ...b.tap(day(TUESDAY + 7), { moveDuration: 500 }),
      b.wait(700),
      ...b.tap(day(TUESDAY + 14), { moveDuration: 500 }),
      b.wait(700),
      b.mark('Next month'),
      b.caption('The next month replaces the whole grid'),
      ...b.tap('[data-demo="next-month"]', { moveDuration: 650 }),
      b.wait(600),
      ...b.tap(day(JANUARY_4), { moveDuration: 600 }),
      b.wait(800),
      b.mark('Today'),
      b.caption('Today returns to the current month'),
      ...b.tap(TODAY_BUTTON, { moveDuration: 650 }),
      b.wait(900),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  if (size === 'card') {
    return [
      b.pointer('touch', { at: [0.8, 0.92] }),
      ...drag(0.85, commit, 420),
      b.wait(650),
      ...b.tap(day(THURSDAY_AFTER), { moveDuration: 500 }),
      b.wait(700),
      ...b.tap(TODAY_BUTTON, { moveDuration: 550 }),
      b.wait(800),
      b.hidePointer(),
    ]
  }

  const firstDay = config.swipeSelects === 'first-day'
  return [
    b.mark('Select'),
    b.caption('Tap a day: the indicator slides to it and the agenda follows'),
    b.pointer('touch', { at: [0.75, 0.9] }),
    ...b.tap(day(TUESDAY), { moveDuration: 750 }),
    // Anchored to the tapped day, which stands still: the indicator is under way when the label is placed.
    b.notice('The indicator glides from today to the tapped day', { target: day(TUESDAY), placement: 'top', hold: 1600 }),
    b.wait(700),
    b.mark('Swipe'),
    b.caption(firstDay ? 'Drag past the threshold: the next week slides in with its first day selected' : 'Drag past the threshold: the next week slides in on the same weekday'),
    ...drag(0.85, commit, 480),
    b.wait(650),
    ...drag(0.85, commit, 480),
    b.wait(300),
    // Beside the label: below it the label would lie on the strip, which the next drag moves.
    b.notice('A week that spans two months names both in the label', { target: '[data-demo="month-label"]', placement: 'right', hold: 2000 }),
    b.wait(900),
    b.mark('Spring back'),
    b.caption('A drag shorter than the threshold springs back'),
    ...drag(0.6, -config.dragThreshold * 0.5, 520),
    b.notice('Released before the threshold: the week stays', { target: STRIP, placement: 'bottom', hold: 1500 }),
    b.wait(700),
    b.mark('Keyboard'),
    // Two short captions, not one long one: a long caption wraps on a narrow stage and then lies on the card.
    b.caption('End jumps to the last day, the right arrow moves on into the next week'),
    b.hidePointer(),
    b.focus(tabStop),
    b.wait(600),
    b.key('End'),
    b.wait(200),
    b.key('ArrowRight'),
    b.wait(500),
    b.caption('Page Up goes back a week'),
    b.key('PageUp'),
    b.wait(900),
    b.mark('Today'),
    b.caption('Today returns to the current week and day'),
    ...b.tap(TODAY_BUTTON, { moveDuration: 700 }),
    b.wait(800),
    b.hidePointer(),
    b.caption(null),
  ]
}
