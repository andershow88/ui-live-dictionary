import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowRightIcon, CalendarIcon, CalendarXIcon, CheckIcon, ClockIcon, GlobeIcon, LoaderCircleIcon, VideoIcon } from 'lucide-react'
import { screenScale, useDemoApi, useDemoTimers, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { DEMO_TODAY, dayParts, isoDate, parseIsoDate } from '@/lib/calendar'
import type { TimeSlotPickerConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ——— Sample availability. Times are minutes after midnight in the business's time zone. ——— */

/** Opening hours: 9:00–12:00 and 13:00–19:00 (a lunch break in between). */
export const OPENING: ReadonlyArray<readonly [number, number]> = [
  [540, 720],
  [780, 1140],
]
const QUARTER = 15
const QUARTERS = OPENING.flatMap(([from, to]) => Array.from({ length: (to - from) / QUARTER }, (_, i) => from + i * QUARTER))
const OPEN_QUARTERS = new Set(QUARTERS)
/** Meeting lengths in quarter hours: 30, 45, 60 and 90 minutes. */
const MEETING_QUARTERS = [2, 2, 3, 4, 4, 6]

/** A small seeded random generator (mulberry32): the same seed always gives the same sequence. */
function seeded(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let x = Math.imul(a ^ (a >>> 15), 1 | a)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Busy quarter hours of a day (sample data). Seeded by the day number, never by the clock, so every render, every
 * run and every time zone agree. Some days are fully booked; the others get three to six meetings.
 */
export function busyQuarters(day: number): Set<number> {
  const random = seeded(day * 2654435761 + 13293)
  if (random() < 0.12) return new Set(QUARTERS)
  const busy = new Set<number>()
  const meetings = 3 + Math.floor(random() * 4)
  for (let k = 0; k < meetings; k++) {
    const start = QUARTERS[Math.floor(random() * QUARTERS.length)]
    const length = MEETING_QUARTERS[Math.floor(random() * MEETING_QUARTERS.length)]
    for (let q = 0; q < length; q++) if (OPEN_QUARTERS.has(start + q * QUARTER)) busy.add(start + q * QUARTER)
  }
  return busy
}

export type Part = 'morning' | 'afternoon' | 'evening'
export const PARTS: Part[] = ['morning', 'afternoon', 'evening']
const PART_LABELS: Record<Part, string> = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' }
export const partOf = (minute: number): Part => (minute < 720 ? 'morning' : minute < 1020 ? 'afternoon' : 'evening')

export type Slot = { start: number; end: number; free: boolean; part: Part }

/** The slots of a day: back to back from the start of each opening interval; free when no busy quarter overlaps. */
export function slotsFor(day: number, length: number): Slot[] {
  const busy = busyQuarters(day)
  const slots: Slot[] = []
  for (const [from, to] of OPENING) {
    for (let start = from; start + length <= to; start += length) {
      let free = true
      for (let q = start; q < start + length; q += QUARTER) if (busy.has(q)) free = false
      slots.push({ start, end: start + length, free, part: partOf(start) })
    }
  }
  return slots
}

export const freeCount = (day: number, length: number) => slotsFor(day, length).filter((slot) => slot.free).length

/** The next `count` working days from `from` (the business is closed at weekends). */
export function bookableDays(from: number, count: number) {
  const days: number[] = []
  for (let day = from; days.length < count; day++) {
    const { dow } = dayParts(day)
    if (dow !== 0 && dow !== 6) days.push(day)
  }
  return days
}

/** Friday 18 (today), Monday 21, Tuesday 22 (fully booked), Wednesday 23 and Thursday 24 December 2026. */
export const DAYS = bookableDays(DEMO_TODAY, 5)
const MONDAY = DAYS[1]
const TUESDAY = DAYS[2]
const WEDNESDAY = DAYS[3]

/** The next day of the row with a free slot after `day`, else the first one before it. */
export function nextFreeDay(day: number, length: number) {
  const index = DAYS.indexOf(day)
  return [...DAYS.slice(index + 1), ...DAYS.slice(0, Math.max(0, index))].find((candidate) => freeCount(candidate, length) > 0) ?? null
}

/* ——— Text ——— */

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ZONE = 'Central European Time (UTC+1)'
const ZONE_SHORT = 'CET'
const HOST = 'Maya Chen'

const pad = (value: number) => String(value).padStart(2, '0')

/** `14:00` on the 24-hour clock, `2:00 PM` on the 12-hour clock. */
export function clockTime(minute: number, clock: string) {
  const hour = Math.floor(minute / 60)
  if (clock !== '12h') return `${pad(hour)}:${pad(minute % 60)}`
  return `${hour % 12 || 12}:${pad(minute % 60)} ${hour < 12 ? 'AM' : 'PM'}`
}

/** `10:00 – 10:30`, `9:00 – 9:30 AM` or `11:30 AM – 12:00 PM`. */
export function clockRange(start: number, end: number, clock: string) {
  if (clock === '12h' && start < 720 === end < 720) {
    const hour = Math.floor(start / 60)
    return `${hour % 12 || 12}:${pad(start % 60)} – ${clockTime(end, clock)}`
  }
  return `${clockTime(start, clock)} – ${clockTime(end, clock)}`
}

/** “Monday, 21 December”, short “Mon, 21 Dec” (German „Montag, 21. Dezember“, „Mo., 21. Dez.“). */
export function dayName(day: number, short = false) {
  const { dow, d, m } = dayParts(day)
  return t('{weekday}, {day} {month}', { weekday: t((short ? WEEKDAYS_SHORT : WEEKDAYS)[dow]), day: d, month: t((short ? MONTHS_SHORT : MONTHS)[m]) })
}

const dayNameWithYear = (day: number) => {
  const { dow, d, m, y } = dayParts(day)
  return t('{weekday}, {day} {month} {year}', { weekday: t(WEEKDAYS[dow]), day: d, month: t(MONTHS[m]), year: y })
}

/** The polite announcement after a change of day: the free times, and what happened to the chosen time. */
function dayAnnouncement(day: number, length: number, kept: number | null, cleared: number | null, clock: string) {
  const count = freeCount(day, length)
  const sentences = [count ? t.n(count, '{date}: {count} free time.', '{date}: {count} free times.', { date: dayName(day) }) : t('{date} is fully booked.', { date: dayName(day) })]
  if (kept !== null) sentences.push(t('{time} is still selected.', { time: clockTime(kept, clock) }))
  if (cleared !== null) sentences.push(t('{time} is not free on this day, so it was cleared.', { time: clockTime(cleared, clock) }))
  return sentences.join(' ')
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/* ——— Demo ——— */

export default function TimeSlotPickerDemo({ config, variant, size }: DemoProps<TimeSlotPickerConfig>) {
  if (variant === 'baseline') return <Baseline config={config} compact={size === 'card'} />
  return <Picker config={config} compact={size === 'card'} />
}

type Booking = { day: number; start: number; end: number }

function Picker({ config, compact }: { config: TimeSlotPickerConfig; compact: boolean }) {
  const uid = useId()
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const tween = useTween()
  const length = Number(config.slotLength) || 30
  const clock = config.clock
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const bookedRef = useRef<HTMLDivElement>(null)

  // The card opens on a chosen slot so the idle preview shows the whole idea; the stage starts on today.
  const [day, setDay] = useState(compact ? MONDAY : DEMO_TODAY)
  const [time, setTime] = useState<number | null>(compact ? 600 : null)
  const [pending, setPending] = useState(false)
  const [booked, setBooked] = useState<Booking | null>(null)
  const [announce, setAnnounce] = useState('')
  const [keyboard, setKeyboard] = useState(false)
  const [focusKey, setFocusKey] = useState<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [edges, setEdges] = useState({ top: false, bottom: false })
  const pendingFocus = useRef<string | null>(null)
  const direction = useRef(0)
  const shownDay = useRef(day)

  const slots = slotsFor(day, length)
  const free = slots.filter((slot) => slot.free)
  const full = free.length === 0
  // A chosen time only counts while that slot exists and is free under the current configuration.
  const selected = time !== null && free.some((slot) => slot.start === time) ? time : null
  const visible = config.showTaken ? slots : free
  const tabStop = selected ?? free[0]?.start ?? null
  const columns = compact ? Math.min(config.columns, 4) : config.columns
  const nextFree = full ? nextFreeDay(day, length) : null

  /** Whether the slot list has more above or below: its edges then fade out, so a cut row reads as “more”. */
  const measureEdges = () => {
    const scroller = scrollerRef.current
    if (!scroller || compact) return
    const top = scroller.scrollTop > 1
    const bottom = scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1
    setEdges((current) => (current.top === top && current.bottom === bottom ? current : { top, bottom }))
  }
  const fadeMask =
    edges.top || edges.bottom
      ? `linear-gradient(to bottom, ${edges.top ? 'transparent 0, black 18px' : 'black 0'}, ${edges.bottom ? 'black calc(100% - 28px), transparent 100%' : 'black 100%'})`
      : undefined

  /** Scrolls the slot list (never the page) so that `element` is visible. */
  const reveal = (element: HTMLElement, smooth: boolean) => {
    const scroller = scrollerRef.current
    if (!scroller || !scroller.contains(element)) return
    const scale = screenScale(scroller)
    const top = (element.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / scale + scroller.scrollTop
    const bottom = top + element.offsetHeight
    const margin = compact ? 2 : 8
    let target: number | null = null
    if (top - margin < scroller.scrollTop) target = top - margin
    else if (bottom + margin > scroller.scrollTop + scroller.clientHeight) target = bottom + margin - scroller.clientHeight
    if (target === null) return
    target = Math.max(0, Math.min(scroller.scrollHeight - scroller.clientHeight, target))
    if (!smooth || reduced) scroller.scrollTop = target
    else void tween({ from: scroller.scrollTop, to: target, duration: 320, onUpdate: (value) => (scroller.scrollTop = value) })
  }

  const chooseDay = (next: number, options: { focus?: boolean } = {}) => {
    if (options.focus) pendingFocus.current = `day-${next}`
    if (next === day) return
    const keep = selected !== null && slotsFor(next, length).some((slot) => slot.start === selected && slot.free)
    direction.current = Math.sign(DAYS.indexOf(next) - DAYS.indexOf(day))
    setDay(next)
    setTime(keep ? selected : null)
    setAnnounce(dayAnnouncement(next, length, keep ? selected : null, selected !== null && !keep ? selected : null, clock))
  }

  const chooseSlot = (minute: number, options: { focus?: boolean } = {}) => {
    if (!free.some((slot) => slot.start === minute)) return
    if (options.focus) pendingFocus.current = `slot-${minute}`
    setTime(minute)
  }

  const confirm = () => {
    if (selected === null || pending) return
    const booking = { day, start: selected, end: selected + length }
    setPending(true)
    timers.after(700, () => {
      setPending(false)
      setBooked(booking)
      setAnnounce(t('Booking confirmed: {date}, {time}, {zone}.', { date: dayNameWithYear(booking.day), time: clockRange(booking.start, booking.end, clock), zone: t(ZONE) }))
      pendingFocus.current = 'booked'
    })
  }

  const reopen = () => {
    const start = booked?.start
    setBooked(null)
    pendingFocus.current = start === undefined ? null : `slot-${start}`
  }

  useDemoApi({
    reveal: (minute: number) => {
      const element = scrollerRef.current?.querySelector<HTMLElement>(`[data-minute="${minute}"]`)
      if (element) reveal(element, true)
    },
  })

  // Keyboard navigation moves focus to the newly checked radio after the render.
  useLayoutEffect(() => {
    const key = pendingFocus.current
    if (!key) return
    const element = rootRef.current?.querySelector<HTMLElement>(`[data-focus-key="${key}"]`)
    if (!element) return
    pendingFocus.current = null
    element.focus({ preventScroll: true })
    if (key.startsWith('slot-')) reveal(element, false)
  })

  // The fade follows the content (after every render) and the size of the list.
  useLayoutEffect(measureEdges)
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || compact || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measureEdges())
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [compact, booked]) // eslint-disable-line react-hooks/exhaustive-deps

  // A new day: the list starts at the top (or at the kept time) and slides in from the direction of travel.
  useLayoutEffect(() => {
    if (shownDay.current === day) return
    shownDay.current = day
    const scroller = scrollerRef.current
    if (scroller) {
      scroller.scrollTop = 0
      const kept = time === null ? null : scroller.querySelector<HTMLElement>(`[data-minute="${time}"]`)
      if (kept) reveal(kept, false)
    }
    const content = contentRef.current
    if (!content || typeof content.animate !== 'function') return
    const dx = direction.current * (compact ? 8 : 14)
    content.animate(reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${dx}px)` }, { opacity: 1, transform: 'none' }], {
      duration: reduced ? 120 : 260,
      easing: EASE,
    })
  }, [day, time, compact, reduced]) // eslint-disable-line react-hooks/exhaustive-deps

  // The card preview keeps its chosen slot in view.
  useLayoutEffect(() => {
    if (!compact || selected === null) return
    const element = scrollerRef.current?.querySelector<HTMLElement>(`[data-minute="${selected}"]`)
    if (element) reveal(element, false)
  }, [compact, selected, length, columns]) // eslint-disable-line react-hooks/exhaustive-deps

  // The confirmation settles in calmly: a short fade and lift, or a fade alone with reduced motion.
  useLayoutEffect(() => {
    const element = bookedRef.current
    if (!booked || !element || typeof element.animate !== 'function') return
    element.animate(reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: reduced ? 140 : 320, easing: EASE })
  }, [booked, reduced])

  const ring = (key: string) =>
    cn(
      'outline-none focus-visible:ring-2 focus-visible:ring-focus',
      compact ? 'focus-visible:ring-offset-1' : 'focus-visible:ring-offset-2',
      'focus-visible:ring-offset-card',
      keyboard && focusKey === key && cn('ring-2 ring-focus ring-offset-card', compact ? 'ring-offset-1' : 'ring-offset-2'),
    )
  const track = (key: string) => ({
    onFocus: () => setFocusKey(key),
    onBlur: () => setFocusKey((current) => (current === key ? null : current)),
    onPointerEnter: () => setHovered(key),
    onPointerLeave: () => setHovered((current) => (current === key ? null : current)),
  })

  const onDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    setKeyboard(true)
    const count = DAYS.length
    let next: number
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % count
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index + count - 1) % count
        break
      case ' ':
        // A real Space clicks the button; a scripted one has no default action.
        if (!event.nativeEvent.isTrusted) {
          event.preventDefault()
          chooseDay(DAYS[index])
        }
        return
      default:
        return
    }
    event.preventDefault()
    chooseDay(DAYS[next], { focus: true })
  }

  const onSlotKeyDown = (event: KeyboardEvent<HTMLButtonElement>, minute: number) => {
    setKeyboard(true)
    const starts = free.map((slot) => slot.start)
    if (!starts.length) return
    let next: number
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        // Taken slots are skipped, as disabled radio buttons are.
        next = starts.find((start) => start > minute) ?? starts[0]
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = [...starts].reverse().find((start) => start < minute) ?? starts[starts.length - 1]
        break
      case ' ':
        if (!event.nativeEvent.isTrusted) {
          event.preventDefault()
          chooseSlot(minute)
        }
        return
      default:
        return
    }
    event.preventDefault()
    chooseSlot(next, { focus: true })
  }

  const dayLabelId = `${uid}-days`
  const summaryId = `${uid}-summary`
  const gap = compact ? 4 : 8
  const dayIndex = Math.max(0, DAYS.indexOf(day))

  const dayRow = (
    <div className="relative shrink-0">
      {/* The selection indicator slides to the chosen day; equal columns let CSS place it without measuring. */}
      <span
        aria-hidden
        data-demo="day-indicator"
        className={cn('absolute inset-y-0 left-0 bg-primary shadow-sm', compact ? 'rounded-lg' : 'rounded-xl')}
        style={{
          width: `calc((100% - ${gap * (DAYS.length - 1)}px) / ${DAYS.length})`,
          transform: `translateX(calc(${dayIndex} * (100% + ${gap}px)))`,
          transition: reduced ? 'none' : `transform 300ms ${EASE}`,
        }}
      />
      <div
        role="radiogroup"
        aria-labelledby={compact ? undefined : dayLabelId}
        aria-label={compact ? t('Select a day') : undefined}
        data-demo="days"
        className="relative grid"
        style={{ gridTemplateColumns: `repeat(${DAYS.length}, minmax(0, 1fr))`, gap }}
      >
        {DAYS.map((candidate, index) => {
          const checked = candidate === day
          const count = freeCount(candidate, length)
          const isToday = candidate === DEMO_TODAY
          const { dow, d } = dayParts(candidate)
          const key = `day-${candidate}`
          const name = isToday ? t('Today, {date}', { date: dayName(candidate) }) : dayName(candidate)
          return (
            <button
              key={candidate}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              data-demo={`day-${isoDate(candidate)}`}
              data-focus-key={key}
              onClick={() => chooseDay(candidate)}
              onKeyDown={(event) => onDayKeyDown(event, index)}
              {...track(key)}
              className={cn(
                'relative flex min-w-0 flex-col items-center justify-center border',
                compact ? 'h-[42px] gap-[3px] rounded-lg' : 'h-[58px] gap-1 rounded-xl [@container_demo_(max-height:440px)]:h-[54px] [@container_demo_(max-height:440px)]:gap-0.5',
                reduced ? '' : 'transition-colors duration-200',
                checked ? 'border-transparent text-primary-foreground' : cn('border-border text-foreground', hovered === key && 'bg-muted'),
                ring(key),
              )}
            >
              <span aria-hidden className={cn('whitespace-nowrap', compact ? 'text-[9.5px]' : 'text-[11.5px] font-medium', checked ? 'text-primary-foreground/75' : 'text-muted-foreground', 'leading-none')}>
                {isToday ? t('Today') : t(WEEKDAYS_SHORT[dow])}
              </span>
              <span aria-hidden className={cn('font-semibold tabular-nums', compact ? 'text-[14px]' : 'text-[19px] [@container_demo_(max-height:440px)]:text-[17px]', 'leading-none')}>
                {d}
              </span>
              <span aria-hidden className={cn('flex max-w-full items-center gap-1 whitespace-nowrap', compact ? 'text-[9px]' : 'text-[11px]', checked ? 'text-primary-foreground/75' : count ? 'text-muted-foreground' : 'text-tertiary', 'leading-none')}>
                {count ? <span className={cn('shrink-0 rounded-full bg-success', compact ? 'size-[5px]' : 'size-1.5')} /> : null}
                {count ? t('{count} free', { count }) : t('Full')}
              </span>
              <span className="sr-only">{count ? t('{day}, {count} free', { day: name, count }) : t('{day}, fully booked', { day: name })}</span>
            </button>
          )
        })}
      </div>
    </div>
  )

  const slotButton = (slot: Slot) => {
    const key = `slot-${slot.start}`
    const checked = slot.start === selected
    const label = clockTime(slot.start, clock)
    return (
      <button
        key={slot.start}
        type="button"
        role="radio"
        aria-checked={checked}
        aria-disabled={slot.free ? undefined : true}
        tabIndex={slot.start === tabStop ? 0 : -1}
        data-demo={`slot-${slot.start}`}
        data-minute={slot.start}
        data-free={slot.free}
        data-focus-key={key}
        onClick={() => chooseSlot(slot.start)}
        onKeyDown={(event) => onSlotKeyDown(event, slot.start)}
        {...track(key)}
        className={cn(
          'flex min-w-0 items-center justify-center border font-medium whitespace-nowrap tabular-nums',
          compact ? 'h-[22px] rounded-md text-[11px]' : 'h-8 rounded-lg text-[13px]',
          reduced ? '' : 'transition-colors duration-150',
          !slot.free
            ? 'cursor-not-allowed border-dashed border-border text-tertiary line-through decoration-1'
            : checked
              ? 'border-primary bg-primary text-primary-foreground shadow-sm'
              : hovered === key
                ? 'border-foreground/30 bg-muted text-foreground'
                : 'border-border bg-card text-foreground',
          ring(key),
        )}
      >
        {slot.free ? (
          label
        ) : (
          <>
            <span aria-hidden>{label}</span>
            <span className="sr-only">{t('{time}, unavailable', { time: label })}</span>
          </>
        )}
      </button>
    )
  }

  const grid = (list: Slot[]) => (
    <div className="grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: compact ? 4 : 6 }}>
      {list.map(slotButton)}
    </div>
  )

  const groups = config.groupByPart && !compact ? PARTS.map((part) => ({ part, slots: visible.filter((slot) => slot.part === part) })).filter((group) => group.slots.length > 0) : null

  const fullDay = (
    <div data-demo="day-full" className={cn('flex items-center text-center', compact ? 'size-full flex-row justify-center gap-2.5 text-left' : 'w-full flex-col gap-2 pt-6 pb-4 [@container_demo_(max-height:440px)]:pt-3')}>
      <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground', compact ? 'size-8' : 'size-11')}>
        <CalendarXIcon className={compact ? 'size-4' : 'size-5'} aria-hidden />
      </span>
      <div className={cn('flex min-w-0 flex-col', compact ? 'items-start gap-1' : 'items-center gap-1')}>
        <p className={cn('font-semibold text-foreground', compact ? 'text-[11.5px]' : 'text-[14px]')}>{t('{weekday} is fully booked', { weekday: t(WEEKDAYS[dayParts(day).dow]) })}</p>
        {!compact ? <p className="text-[12.5px] text-muted-foreground">{t('Every time on this day is taken.')}</p> : null}
        {nextFree !== null ? (
          <button
            type="button"
            data-demo="next-available"
            onClick={() => chooseDay(nextFree, { focus: true })}
            {...track('next-available')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border border-border font-medium whitespace-nowrap text-foreground',
              compact ? 'mt-0.5 h-6 px-2 text-[10.5px]' : 'mt-2 h-8 px-3 text-[12.5px]',
              hovered === 'next-available' ? 'bg-muted' : 'bg-card',
              ring('next-available'),
            )}
          >
            {t('Next free day: {date}', { date: dayName(nextFree, true) })}
            <ArrowRightIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
          </button>
        ) : null}
      </div>
    </div>
  )

  const slotArea = (
    <div
      ref={scrollerRef}
      data-demo="scroller"
      onScroll={measureEdges}
      className={cn('relative min-h-0', compact ? 'h-[74px] flex-none overflow-hidden' : '-mx-1.5 flex-1 overflow-x-hidden overflow-y-auto px-1.5 py-1.5')}
      style={{ maskImage: fadeMask, WebkitMaskImage: fadeMask }}
    >
      <div ref={contentRef} data-demo="slots">
        {full ? (
          fullDay
        ) : (
          <div role="radiogroup" aria-label={t('Times on {date}', { date: dayName(day) })} data-demo="time-group" className={cn('flex flex-col', compact ? '' : 'gap-3')}>
            {groups
              ? groups.map((group) => {
                  return (
                    <fieldset key={group.part} data-demo={`part-${group.part}`} className="m-0 min-w-0 border-0 p-0">
                      <legend className="mb-1 p-0 text-[11.5px]">
                        <span className="font-semibold tracking-[0.04em] text-muted-foreground uppercase">{t(PART_LABELS[group.part])}</span>
                        <span className="ml-2 text-tertiary">{t('{count} free', { count: group.slots.filter((slot) => slot.free).length })}</span>
                      </legend>
                      {grid(group.slots)}
                    </fieldset>
                  )
                })
              : grid(visible)}
          </div>
        )}
      </div>
    </div>
  )

  const range = selected !== null ? clockRange(selected, selected + length, clock) : ''
  const footer = (
    <div className={cn('flex shrink-0 items-center justify-between border-t border-separator', compact ? 'gap-2 pt-1.5' : 'gap-3 pt-2.5')}>
      <div id={summaryId} data-demo="summary" className="min-w-0">
        {selected !== null ? (
          compact ? (
            <div className="truncate text-[10.5px] text-foreground">
              <span className="font-medium">
                {dayName(day, true)}
                {' · '}
                {range}
              </span>{' '}
              <span className="text-muted-foreground">{t(ZONE_SHORT)}</span>
            </div>
          ) : (
            <>
              <div className="truncate text-[13px] font-medium text-foreground">
                {dayName(day)}
                {' · '}
                {range}
              </div>
              <div className="mt-0.5 truncate text-[12px] text-muted-foreground">{t(ZONE)}</div>
            </>
          )
        ) : (
          <div className={cn('truncate text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[13px]')}>{full ? t('Choose another day') : t('Choose a time')}</div>
        )}
      </div>
      <button
        type="button"
        data-demo="confirm"
        disabled={selected === null}
        aria-disabled={pending || undefined}
        aria-describedby={summaryId}
        onClick={confirm}
        {...track('confirm')}
        className={cn(
          'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary font-medium whitespace-nowrap text-primary-foreground disabled:opacity-40',
          compact ? 'h-6 px-2.5 text-[10.5px]' : 'h-9 px-4 text-[13px] [@container_demo_(max-height:440px)]:h-8',
          hovered === 'confirm' && selected !== null && 'bg-primary/90',
          ring('confirm'),
        )}
      >
        {pending ? (
          <>
            {reduced ? null : <LoaderCircleIcon className="size-3.5 animate-spin" aria-hidden />}
            {t('Booking…')}
          </>
        ) : (
          t('Confirm')
        )}
      </button>
    </div>
  )

  const bookedView = booked ? (
    <div ref={bookedRef} data-demo="booked" className={cn('flex min-h-0 flex-1 flex-col items-center justify-center text-center', compact ? 'gap-1' : '')}>
      <span className={cn('flex items-center justify-center rounded-full bg-success/12 text-success', compact ? 'size-8' : 'size-12 [@container_demo_(max-height:440px)]:size-10')}>
        <CheckIcon className={compact ? 'size-4' : 'size-6'} strokeWidth={2.5} aria-hidden />
      </span>
      <h3 tabIndex={-1} data-focus-key="booked" className={cn('font-semibold text-foreground outline-none', compact ? 'text-[12.5px]' : 'mt-4 text-[17px] [@container_demo_(max-height:440px)]:mt-3')}>
        {t('Booking confirmed')}
      </h3>
      {compact ? (
        <p className="text-[10.5px] text-muted-foreground">
          {dayName(booked.day, true)}
          {' · '}
          {clockRange(booked.start, booked.end, clock)}
        </p>
      ) : (
        <>
          <p className="mt-1 text-[13px] text-muted-foreground">{t('{event} with {host}', { event: t('Product walkthrough'), host: HOST })}</p>
          <dl className="mt-4 grid w-full max-w-[360px] gap-2 rounded-xl border border-border p-3.5 text-left text-[13px] [@container_demo_(max-height:440px)]:mt-3 [@container_demo_(max-height:440px)]:p-3">
            <div className="flex items-center gap-2.5">
              <dt className="flex shrink-0 text-muted-foreground">
                <CalendarIcon className="size-4" aria-hidden />
                <span className="sr-only">{t('Date')}</span>
              </dt>
              <dd className="font-medium text-foreground">{dayNameWithYear(booked.day)}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <dt className="flex shrink-0 text-muted-foreground">
                <ClockIcon className="size-4" aria-hidden />
                <span className="sr-only">{t('Time')}</span>
              </dt>
              <dd className="text-foreground tabular-nums">{clockRange(booked.start, booked.end, clock)}</dd>
            </div>
            <div className="flex items-center gap-2.5">
              <dt className="flex shrink-0 text-muted-foreground">
                <GlobeIcon className="size-4" aria-hidden />
                <span className="sr-only">{t('Time zone')}</span>
              </dt>
              <dd className="text-foreground">{t(ZONE)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-[12.5px] text-muted-foreground [@container_demo_(max-height:440px)]:hidden">{t('An invitation with the video link is on its way.')}</p>
          <button
            type="button"
            data-demo="change"
            onClick={reopen}
            {...track('change')}
            className={cn('mt-4 h-8 rounded-lg border border-border px-3 text-[12.5px] font-medium text-foreground [@container_demo_(max-height:440px)]:mt-3', hovered === 'change' ? 'bg-muted' : 'bg-card', ring('change'))}
          >
            {t('Choose another time')}
          </button>
        </>
      )}
    </div>
  ) : null

  const durationText = t('{count} min', { count: length })

  return (
    <div ref={rootRef} data-demo="window" className="relative flex size-full overflow-hidden bg-card text-foreground" onPointerDown={() => setKeyboard(false)}>
      {!compact ? (
        <aside className="hidden w-[236px] shrink-0 flex-col border-r border-separator p-6 @min-[680px]/demo:flex [@container_demo_(max-height:440px)]:p-5">
          <Avatar size={40} />
          <div className="mt-3 text-[12.5px] text-muted-foreground">{HOST}</div>
          <h2 className="mt-0.5 text-[18px] leading-snug font-semibold tracking-tight text-foreground">{t('Product walkthrough')}</h2>
          <ul className="mt-4 flex flex-col gap-2.5 text-[12.5px] text-muted-foreground">
            <li className="flex items-center gap-2">
              <ClockIcon className="size-4 shrink-0" aria-hidden />
              {durationText}
            </li>
            <li className="flex items-center gap-2">
              <VideoIcon className="size-4 shrink-0" aria-hidden />
              {t('Video call')}
            </li>
            <li className="flex items-start gap-2">
              <GlobeIcon className="mt-px size-4 shrink-0" aria-hidden />
              {t(ZONE)}
            </li>
          </ul>
          <p className="mt-5 text-[12.5px] leading-relaxed text-muted-foreground [@container_demo_(max-height:440px)]:hidden">{t('A guided tour of dashboards, alerts and team permissions, with time for your questions.')}</p>
        </aside>
      ) : null}
      {/* The stage keeps a band free at the bottom: the caption of the demonstration appears there, and the summary must stay readable. */}
      <div className={cn('flex min-w-0 flex-1 flex-col', compact ? 'justify-center gap-2 p-2.5' : 'px-6 pt-4 pb-11 @max-[519px]/demo:px-4 [@container_demo_(max-height:440px)]:px-4')}>
        {!compact ? (
          <div className="mb-4 flex shrink-0 items-center gap-3 @min-[680px]/demo:hidden [@container_demo_(max-height:440px)]:mb-3">
            <Avatar size={34} />
            <div className="min-w-0">
              <h2 className="truncate text-[14px] font-semibold text-foreground">{t('Product walkthrough')}</h2>
              <p className="truncate text-[12px] text-muted-foreground">
                {HOST}
                {' · '}
                {durationText}
                {' · '}
                {t('Video call')}
              </p>
            </div>
          </div>
        ) : null}
        {booked ? (
          bookedView
        ) : (
          <>
            {!compact ? (
              <div className="mb-2 flex shrink-0 items-baseline justify-between gap-3 [@container_demo_(max-height:440px)]:hidden">
                <h3 id={dayLabelId} className="text-[13.5px] font-semibold text-foreground">
                  {t('Select a day')}
                </h3>
                <span className="text-[12px] text-muted-foreground">
                  {t(MONTHS[dayParts(day).m])} {dayParts(day).y}
                </span>
              </div>
            ) : null}
            {dayRow}
            {!compact ? (
              <h3 data-demo="day-heading" className="mt-3 mb-0.5 shrink-0 truncate text-[13px] font-semibold text-foreground">
                {dayName(day)}
              </h3>
            ) : null}
            {slotArea}
            {footer}
          </>
        )}
      </div>
      <output className="sr-only" aria-live="polite">
        {announce}
      </output>
    </div>
  )
}

function Avatar({ size }: { size: number }) {
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground" style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}>
      {'MC'}
    </span>
  )
}

/* ——— Baseline: a free time field that only reports after submitting that the time is taken ——— */

type Outcome = { kind: 'error' | 'success'; text: string }

/** What the baseline says about a request for `minute` on `day`: closed, taken or booked. */
export function checkRequest(day: number, minute: number, length: number) {
  const { dow } = dayParts(day)
  const open = dow !== 0 && dow !== 6 && OPENING.some(([from, to]) => minute >= from && minute + length <= to)
  if (!open) return 'closed' as const
  const busy = busyQuarters(day)
  for (let q = minute - (minute % QUARTER); q < minute + length; q += QUARTER) if (busy.has(q)) return 'taken' as const
  return 'free' as const
}

function Baseline({ config, compact }: { config: TimeSlotPickerConfig; compact: boolean }) {
  const uid = useId()
  const length = Number(config.slotLength) || 30
  const [date, setDate] = useState(isoDate(MONDAY))
  const [time, setTime] = useState('')
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  useDemoApi({
    setTime: (minute: number) => setTime(`${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`),
  })

  const submit = () => {
    const day = parseIsoDate(date)
    const match = /^(\d{2}):(\d{2})$/.exec(time)
    if (day === null || !match) {
      setOutcome({ kind: 'error', text: t('Enter a date and a time.') })
      return
    }
    const minute = Number(match[1]) * 60 + Number(match[2])
    const vars = { time: clockTime(minute, config.clock), date: dayName(day) }
    const result = checkRequest(day, minute, length)
    if (result === 'closed') setOutcome({ kind: 'error', text: t('{time} on {date} is outside the opening hours. Try another time.', vars) })
    else if (result === 'taken') setOutcome({ kind: 'error', text: t('Sorry, {time} on {date} is already taken. Try another time.', vars) })
    else setOutcome({ kind: 'success', text: t('Booked: {date}, {time}.', { date: dayName(day), time: clockRange(minute, minute + length, config.clock) }) })
  }

  const field = cn('w-full min-w-0 rounded-lg border border-border bg-card px-2.5 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-7 text-[11px]' : 'h-10 text-[13.5px]')
  return (
    <div data-demo="window" className={cn('relative flex size-full items-center justify-center overflow-hidden bg-card', compact ? 'p-3' : 'p-6')}>
      <form
        noValidate
        aria-label={t('Book a time')}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className={cn('flex w-full flex-col', compact ? 'gap-2' : 'max-w-[400px] gap-4')}
      >
        <div>
          <h2 className={cn('font-semibold text-foreground', compact ? 'text-[12.5px]' : 'text-[17px]')}>{t('Product walkthrough')}</h2>
          <p className={cn('text-muted-foreground', compact ? 'text-[10.5px]' : 'mt-0.5 text-[12.5px]')}>
            {HOST}
            {' · '}
            {t('{count} min', { count: length })}
            {' · '}
            {t(ZONE_SHORT)}
          </p>
        </div>
        <div className="flex gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <label htmlFor={`${uid}-date`} className={cn('font-medium text-muted-foreground', compact ? 'text-[10px]' : 'text-[12px]')}>
              {t('Date')}
            </label>
            <input id={`${uid}-date`} data-demo="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} className={field} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <label htmlFor={`${uid}-time`} className={cn('font-medium text-muted-foreground', compact ? 'text-[10px]' : 'text-[12px]')}>
              {t('Time')}
            </label>
            <input id={`${uid}-time`} data-demo="time" type="time" value={time} onChange={(event) => setTime(event.target.value)} className={field} />
          </div>
        </div>
        <button
          type="button"
          data-demo="book"
          onClick={submit}
          className={cn(
            'rounded-lg bg-primary font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card',
            compact ? 'h-7 text-[11px]' : 'h-10 text-[13.5px]',
          )}
        >
          {t('Book')}
        </button>
        <div data-demo="outcome" aria-live="polite" className={cn(compact ? 'min-h-[28px] text-[10.5px]' : 'min-h-[40px] text-[13px]')}>
          {outcome ? <p className={cn('leading-snug', outcome.kind === 'error' ? 'text-error-text' : 'text-success-text')}>{outcome.text}</p> : null}
        </div>
      </form>
    </div>
  )
}

/* ——— Automatic demonstration ——— */

const dayTarget = (day: number) => `[data-demo="day-${isoDate(day)}"]`
const slotTarget = (minute: number) => `[data-demo="slot-${minute}"]`
const TEN = 600
/** The first free slot of the visible list (the list starts at the top after a change of day). */
const firstFree = (root: HTMLElement) => root.querySelector('[data-minute][data-free="true"]')

export const script: ScriptFactory<TimeSlotPickerConfig> = (b, { size, variant }) => {
  if (variant === 'baseline') {
    // A time in the field, Book, an error after the fact; twice, then a free time.
    const attempt = (minute: number, hold: number) => [
      ...b.click('[data-demo="time"]', { moveDuration: 550 }),
      b.call(({ api }) => (api.setTime as (minute: number) => void)(minute), { duration: 350 }),
      ...b.click('[data-demo="book"]', { moveDuration: 450 }),
      b.wait(hold),
    ]
    return [
      b.mark('Guess'),
      b.caption('Any time can be typed; whether it is free shows only after Book'),
      b.pointer('mouse', { at: [0.75, 0.9] }),
      ...attempt(840, 1300),
      b.caption('The next guess is taken as well'),
      ...attempt(810, 1300),
      b.caption('The third guess finally fits'),
      ...attempt(900, 1200),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.95] }),
      ...b.click(dayTarget(TUESDAY), { moveDuration: 600 }),
      b.wait(900),
      ...b.click('[data-demo="next-available"]', { moveDuration: 500 }),
      b.wait(350),
      ...b.click(firstFree, { moveDuration: 500 }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Day'),
    b.caption('Each day shows how many times are still free'),
    b.pointer('mouse', { at: [0.75, 0.92] }),
    ...b.click(dayTarget(MONDAY), { moveDuration: 700 }),
    b.wait(400),
    b.mark('Time'),
    b.caption('Choosing a free time fills in the summary'),
    b.call(({ api }) => (api.reveal as (minute: number) => void)(TEN), { duration: 0 }),
    ...b.click(slotTarget(TEN), { moveDuration: 600 }),
    b.notice('The summary names the day, the start and end time and the time zone', { target: '[data-demo="summary"]', placement: 'top', hold: 1600 }),
    b.wait(900),
    b.mark('Change day'),
    b.caption('Another day keeps the time when it is free there'),
    ...b.click(dayTarget(WEDNESDAY), { moveDuration: 550 }),
    b.notice('The same time is free on Wednesday, so the choice stays', { target: slotTarget(TEN), placement: 'bottom', hold: 1400 }),
    b.wait(900),
    ...b.click(dayTarget(TUESDAY), { moveDuration: 450 }),
    b.notice('A full day says so and offers the next free one', { target: '[data-demo="day-full"]', placement: 'bottom', hold: 1300 }),
    b.wait(1400),
    b.mark('Keyboard'),
    b.caption('Arrow keys move within the days, then within the times'),
    b.focus(dayTarget(TUESDAY)),
    b.key('ArrowRight'),
    b.tab(),
    b.key('ArrowRight'),
    b.wait(450),
    b.mark('Confirm'),
    b.caption('Confirm books the time'),
    ...b.click('[data-demo="confirm"]', { moveDuration: 600 }),
    b.waitFor((root) => !!root.querySelector('[data-demo="booked"]'), { timeout: 1200 }),
    b.notice('A calm confirmation repeats what was booked', { target: '[data-demo="booked"]', placement: 'top', hold: 1500 }),
    b.wait(1200),
    b.hidePointer(),
    b.caption(null),
  ]
}
