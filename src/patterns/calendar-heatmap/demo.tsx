import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { screenScale, showsFocus, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import { DEMO_TODAY, addMonths, dayIndex, dayParts, isoDate, monthKey, monthOfKey, startOfWeek, weekdayPosition } from '@/lib/calendar'
import type { WeekStart } from '@/lib/calendar'
import type { CalendarHeatmapConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/* ——— Sample activity: derived from the day number, so every render and every run shows the same data ——— */

/** A seeded hash of a day number to [0, 1): the same day (and salt) always gives the same value. */
export function noise(day: number, salt = 0) {
  let x = Math.imul(day * 31 + salt * 7919 + 0x9e3779b9, 0x85ebca6b)
  x ^= x >>> 13
  x = Math.imul(x, 0xc2b2ae35)
  x ^= x >>> 16
  return (x >>> 0) / 4294967296
}

/** Expected commits per weekday, Sunday first: busy weekdays, nearly empty weekends. */
const WEEKDAY_BASE = [0.5, 7, 9, 9, 8, 6, 1.2]
/** Quiet stretches: a year-end break, a summer holiday and a conference week. */
const QUIET: Array<[number, number]> = [
  [dayIndex(2025, 11, 21), dayIndex(2026, 0, 4)],
  [dayIndex(2026, 7, 1), dayIndex(2026, 7, 16)],
  [dayIndex(2026, 9, 24), dayIndex(2026, 10, 1)],
]

/** Sample commits on a day: a weekly rhythm, a three-week release cycle and seeded variation. */
export function commitsOn(day: number): number {
  if (day > DEMO_TODAY) return 0
  if (QUIET.some(([from, to]) => day >= from && day <= to)) return noise(day, 3) < 0.15 ? 1 : 0
  const cycle = 0.85 + 0.35 * Math.sin(((day + 14) / 21) * 2 * Math.PI)
  const value = WEEKDAY_BASE[dayParts(day).dow] * cycle * (0.15 + 1.25 * noise(day))
  return Math.max(0, Math.round(value - 0.7))
}

const MESSAGES = [
  'Fix rounding in the usage chart',
  'Add an empty state to the reports page',
  'Update dependencies',
  'Refactor the date utilities',
  'Improve focus styles in the sidebar',
  'Add tests for the export service',
  'Fix a typo in the onboarding text',
  'Speed up the search index build',
  'Remove unused feature flags',
  'Add keyboard support to the date grid',
  'Refine the dark mode colours',
  'Fix a flaky upload test',
  'Document the release process',
  'Tighten error handling in the API client',
  'Prepare the release notes',
  'Simplify the settings form',
]
const AUTHORS = [
  { name: 'Maya Chen', initials: 'MC' },
  { name: 'Jonas Weber', initials: 'JW' },
  { name: 'Priya Raman', initials: 'PR' },
]

/** The commits behind a day's count (no message repeats within a day: 5 and 16 share no divisor). */
export function commitsOf(day: number) {
  const first = Math.floor(noise(day, 10) * MESSAGES.length)
  return Array.from({ length: commitsOn(day) }, (_, i) => ({
    message: MESSAGES[(first + i * 5) % MESSAGES.length],
    author: AUTHORS[Math.floor(noise(day, 20 + i) * AUTHORS.length)],
    hash: Math.floor(noise(day, 40 + i) * 0xfffffff).toString(16).padStart(7, '0'),
  }))
}

/* ——— Grid model ——— */

/** The last `months` months up to and including today: 19 June – 18 December 2026 for six months. */
export function heatmapRange(months: number, today = DEMO_TODAY) {
  return { start: addMonths(today, -months) + 1, end: today }
}

/** The first day of every week column. The first and last columns are usually only partly inside the range. */
export function weekColumns(start: number, end: number, weekStart: WeekStart): number[] {
  const first = startOfWeek(start, weekStart)
  const count = (startOfWeek(end, weekStart) - first) / 7 + 1
  return Array.from({ length: count }, (_, i) => first + i * 7)
}

/** Month labels: a column belongs to the month of its middle day, so a label sits over the weeks it mostly covers. */
export function monthSpans(columns: number[]) {
  const spans: Array<{ key: number; from: number; span: number }> = []
  columns.forEach((column, index) => {
    const key = monthKey(column + 3)
    const last = spans[spans.length - 1]
    if (last && last.key === key) last.span++
    else spans.push({ key, from: index, span: 1 })
  })
  return spans
}

/** Step 0 for a day without commits; otherwise 1…levels in equal intervals up to the largest value of the range. */
export function stepOf(value: number, max: number, levels: number) {
  if (value <= 0) return 0
  const top = Math.max(max, levels)
  return Math.min(levels, Math.ceil((value * levels) / top))
}

/** The values each tinted step covers, for the legend: [[1, 3], [4, 7], [8, 10], [11, 14]] for a maximum of 14 in four steps. */
export function stepRanges(max: number, levels: number): Array<[number, number]> {
  const top = Math.max(max, levels)
  return Array.from({ length: levels }, (_, i) => [Math.floor((i * top) / levels) + 1, Math.floor(((i + 1) * top) / levels)])
}

export function summarize(start: number, end: number) {
  let total = 0
  let active = 0
  let max = 0
  for (let day = start; day <= end; day++) {
    const value = commitsOn(day)
    total += value
    if (value > 0) active++
    max = Math.max(max, value)
  }
  return { total, active, max }
}

/** Totals per calendar month of the range (the comparison's baseline). */
export function monthlyTotals(start: number, end: number) {
  const rows: Array<{ key: number; total: number }> = []
  for (let day = start; day <= end; day++) {
    const key = monthKey(day)
    const last = rows[rows.length - 1]
    if (last && last.key === key) last.total += commitsOn(day)
    else rows.push({ key, total: commitsOn(day) })
  }
  return rows
}

/**
 * Keyboard model of the grid (columns are weeks, rows are weekdays). Returns the next active day, `null` when
 * the key is a navigation key that cannot move (an edge of the grid or of the range), and `undefined` for any
 * other key. Arrow keys never leave the range; Home / End go to the first / last day of the week (the column),
 * Ctrl + Home / End to the first / last day of the range; Page Up / Page Down move up to four weeks in the same row.
 */
export function moveActive(key: string, day: number, range: { start: number; end: number }, weekStart: WeekStart, ctrl = false): number | null | undefined {
  const { start, end } = range
  const position = weekdayPosition(day, weekStart)
  const inRange = (next: number) => (next >= start && next <= end ? next : null)
  const clamp = (next: number) => Math.min(end, Math.max(start, next))
  const page = (direction: 1 | -1) => {
    let next = day
    for (let i = 0; i < 4 && inRange(next + direction * 7) !== null; i++) next += direction * 7
    return next === day ? null : next
  }
  switch (key) {
    case 'ArrowUp':
      return position === 0 ? null : inRange(day - 1)
    case 'ArrowDown':
      return position === 6 ? null : inRange(day + 1)
    case 'ArrowLeft':
      return inRange(day - 7)
    case 'ArrowRight':
      return inRange(day + 7)
    case 'Home':
      return ctrl ? start : clamp(day - position)
    case 'End':
      return ctrl ? end : clamp(day + 6 - position)
    case 'PageUp':
      return page(-1)
    case 'PageDown':
      return page(1)
    default:
      return undefined
  }
}

/** Tints of one token colour: towards the card for light steps, towards the foreground beyond the full colour. */
export function stepColor(step: number, levels: number) {
  if (step <= 0) return 'color-mix(in oklab, var(--foreground) 7%, var(--card))'
  const strength = 0.4 + (0.9 * (step - 1)) / (levels - 1)
  return strength <= 1
    ? `color-mix(in oklab, var(--chart-1) ${Math.round(strength * 100)}%, var(--card))`
    : `color-mix(in oklab, var(--chart-1), var(--foreground) ${Math.round((strength - 1) * 100)}%)`
}

/* ——— Texts ——— */

/** “Friday, 18 December 2026” (German „Freitag, 18. Dezember 2026“). */
export function fullDate(day: number) {
  const p = dayParts(day)
  return t('{weekday}, {day} {month} {year}', { weekday: t(WEEKDAYS[p.dow]), day: p.d, month: t(MONTHS[p.m]), year: p.y })
}
/** “Fri 18 Dec 2026” for the tooltip (German „Fr., 18. Dez. 2026“). */
function shortDate(day: number) {
  const p = dayParts(day)
  return t('{weekday} {day} {month} {year}', { weekday: t(WEEKDAYS_SHORT[p.dow]), day: p.d, month: t(MONTHS_SHORT[p.m]), year: p.y })
}
function dayMonthYear(day: number) {
  const p = dayParts(day)
  return t('{day} {month} {year}', { day: p.d, month: t(MONTHS_SHORT[p.m]), year: p.y })
}
export function commitsLabel(day: number, count: number) {
  return count === 0 ? t('No commits on {date}', { date: fullDate(day) }) : t.n(count, '{count} commit on {date}', '{count} commits on {date}', { date: fullDate(day) })
}
/** The accessible name of a cell: count and full date, and “today” for today. */
export function cellLabel(day: number) {
  const label = commitsLabel(day, commitsOn(day))
  return day === DEMO_TODAY ? t('{label}, today', { label }) : label
}
const countText = (count: number) => (count === 0 ? t('No commits') : t.n(count, '{count} commit', '{count} commits', { count: formatNumber(count) }))
function stepText(step: number, ranges: Array<[number, number]>) {
  if (step === 0) return t('No commits')
  const [from, to] = ranges[step - 1]
  return from >= to ? countText(to) : t('{from}–{to} commits', { from, to })
}

/* ——— Demo ——— */

/**
 * Padding of the stage. The bottom stays free: the caption and the key caps of the demonstration appear there, and
 * they must not lie on the list of commits.
 */
const STAGE_PADDING = 'px-6 pt-5 pb-11 @max-[559px]/demo:px-4 @max-[559px]/demo:pt-4'

export default function CalendarHeatmapDemo({ config, variant, size }: DemoProps<CalendarHeatmapConfig>) {
  return variant === 'baseline' ? <MonthlyTotals config={config} compact={size === 'card'} /> : <Heatmap config={config} compact={size === 'card'} />
}

type Ring = { element: HTMLDivElement | null; day: number | null; inset: number; glide: boolean }

function Heatmap({ config, compact }: { config: CalendarHeatmapConfig; compact: boolean }) {
  const uid = useId()
  const reduced = useReducedMotionAlternative()
  const weekStart = config.weekStart as WeekStart
  // The card shows at most six months so that its cells stay legible.
  const months = compact ? Math.min(6, Number(config.range)) : Number(config.range)
  const { start, end } = heatmapRange(months)
  const columns = useMemo(() => weekColumns(start, end, weekStart), [start, end, weekStart])
  const stats = useMemo(() => summarize(start, end), [start, end])
  const ranges = stepRanges(stats.max, config.levels)
  const showWeekdays = config.weekdayLabels && !compact

  const rootRef = useRef<HTMLDivElement>(null)
  const regionRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const tableRef = useRef<HTMLTableElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const hoverRingRef = useRef<HTMLDivElement>(null)
  const selectRingRef = useRef<HTMLDivElement>(null)
  const focusRingRef = useRef<HTMLDivElement>(null)
  const pendingScroll = useRef<number | null>(null)
  const tipShown = useRef(false)

  // Sizes in layout pixels (the stage may be zoomed; clientWidth is not). The first guess matches the default stage.
  const [box, setBox] = useState(compact ? { w: 296, h: 124 } : { w: 832, h: 250 })
  const [rootHeight, setRootHeight] = useState(compact ? 190 : 520)
  const [hover, setHover] = useState<number | null>(null)
  const [active, setActive] = useState(DEMO_TODAY)
  const [selected, setSelected] = useState(DEMO_TODAY)
  const [focused, setFocused] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const [, setScrollTick] = useState(0)

  // A shorter range can drop the chosen day: fall back to today.
  const activeDay = active >= start && active <= end ? active : end
  const selectedDay = selected >= start && selected <= end ? selected : end
  const tipDay = hover ?? (focused && keyboard && !dismissed ? activeDay : null)

  /* ——— Cell size from the space the grid region gets ——— */
  const gap = compact ? 2 : 3
  const labelW = showWeekdays ? 30 : 0
  const monthH = compact ? 13 : 18
  const legendH = compact ? 18 : 30
  const cols = columns.length
  const pitchW = (box.w - labelW - 2 * gap) / cols
  const overflowing = pitchW - gap < (compact ? 6 : 10)
  const pitchH = (box.h - monthH - legendH - 2 * gap - (overflowing ? 12 : 0)) / 7
  const cell = Math.max(compact ? 6 : 10, Math.floor(Math.min(pitchW, pitchH, compact ? 15 : 34) - gap))
  const tableW = labelW + cols * cell + (cols + 2) * gap
  const contentW = Math.min(box.w, Math.max(tableW, compact ? 0 : 440))
  const radius = config.cellShape === 'square' ? 0 : Math.max(2, Math.round(cell * 0.24))
  const listRows = rootHeight < 440 ? 2 : 3

  useLayoutEffect(() => {
    const region = regionRef.current
    const root = rootRef.current
    if (!region || !root) return
    const measure = () => {
      const w = region.clientWidth
      const h = region.clientHeight
      if (w > 0 && h > 0) setBox((current) => (current.w === w && current.h === h ? current : { w, h }))
      if (root.clientHeight > 0) setRootHeight(root.clientHeight)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(region)
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  // The newest weeks are the ones that matter: when the grid is wider than its region, start scrolled to the end.
  // The end is taken from the grid's own width, not from the scroller's scroll width: a ring that still sits where
  // the previous layout had its cell would count into that and scroll the grid out of sight.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller) scroller.scrollLeft = Math.max(0, tableW - scroller.clientWidth)
  }, [cols, cell, box.w, tableW])

  // Overlays (hover, selection and focus rings, the tooltip) are placed from the DOM after every render, so moving
  // the pointer never re-renders the cells.
  useLayoutEffect(() => {
    const table = tableRef.current
    const root = rootRef.current
    const scroller = scrollerRef.current
    if (!table || !root) return
    const cellOf = (day: number | null) => (day === null ? null : table.querySelector<HTMLElement>(`[data-day="${day}"]`))

    if (pendingScroll.current !== null && scroller) {
      const target = cellOf(pendingScroll.current)
      pendingScroll.current = null
      if (target) {
        const scale = screenScale(root)
        const r = target.getBoundingClientRect()
        const s = scroller.getBoundingClientRect()
        const left = s.left + (labelW + 8) * scale
        if (r.left < left) scroller.scrollLeft -= (left - r.left) / scale
        else if (r.right > s.right - 8) scroller.scrollLeft += (r.right - s.right + 8) / scale
      }
    }

    const rings: Ring[] = [
      { element: hoverRingRef.current, day: hover, inset: 2, glide: false },
      { element: selectRingRef.current, day: compact ? null : selectedDay, inset: 2.5, glide: false },
      { element: focusRingRef.current, day: focused && keyboard ? activeDay : null, inset: 4.5, glide: true },
    ]
    for (const ring of rings) {
      const element = ring.element
      if (!element) continue
      const target = cellOf(ring.day)
      // A ring whose cell has scrolled under the sticky weekday labels is hidden rather than drawn over them.
      const under = target !== null && labelW > 0 && (table.parentElement?.offsetLeft ?? 0) + table.offsetLeft + target.offsetLeft - (scroller?.scrollLeft ?? 0) < labelW + 2 * gap - 1
      if (!target || under) {
        // A hidden ring keeps no place: left where its cell used to be, it would widen the scrollable area.
        element.style.opacity = '0'
        element.style.transition = 'none'
        element.style.transform = 'translate(0px, 0px)'
        element.style.width = '0px'
        element.style.height = '0px'
        continue
      }
      const wasShown = element.style.opacity === '1'
      element.style.transition = ring.glide && wasShown && !reduced ? 'transform 120ms ease-out' : 'none'
      element.style.transform = `translate(${table.offsetLeft + target.offsetLeft - ring.inset}px, ${table.offsetTop + target.offsetTop - ring.inset}px)`
      element.style.width = `${target.offsetWidth + 2 * ring.inset}px`
      element.style.height = `${target.offsetHeight + 2 * ring.inset}px`
      element.style.opacity = '1'
    }

    const tip = tipRef.current
    const target = cellOf(tipDay)
    if (!tip || !target) {
      tipShown.current = false
      return
    }
    const scale = screenScale(root)
    const r = target.getBoundingClientRect()
    const rr = root.getBoundingClientRect()
    const centre = (r.left + r.width / 2 - rr.left) / scale
    const width = tip.offsetWidth
    const height = tip.offsetHeight
    const x = Math.round(Math.min(Math.max(centre - width / 2, 6), root.clientWidth - width - 6))
    let y = Math.round((r.top - rr.top) / scale - height - 8)
    if (y < 6) y = Math.round((r.bottom - rr.top) / scale + 8)
    tip.style.transition = tipShown.current && !reduced ? 'transform 90ms ease-out' : 'none'
    tip.style.transform = `translate(${x}px, ${y}px)`
    tipShown.current = true
  })

  useDemoApi({
    /** The entrance: cells fade in week by week (opacity only). Nothing happens with reduced motion or without the stagger. */
    reveal: () => {
      const table = tableRef.current
      if (!table || !config.stagger || reduced) return
      const perColumn = Math.min(26, 900 / cols)
      table.querySelectorAll<HTMLElement>('[data-col]').forEach((element) => {
        if (typeof element.animate !== 'function') return
        const delay = Number(element.dataset.col) * perColumn + Number(element.dataset.row) * 14
        element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay, easing: 'ease-out', fill: 'backwards' })
      })
    },
  })

  const dayFrom = (target: EventTarget | null) => {
    const element = target instanceof Element ? target.closest<HTMLElement>('[data-day]') : null
    return element ? Number(element.dataset.day) : null
  }

  const choose = (day: number) => {
    setSelected(day)
    setActive(day)
    if (!compact) setAnnouncement(t('Commits of {date} listed below', { date: fullDate(day) }))
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLTableElement>) => {
    if (compact) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setKeyboard(true)
      choose(activeDay)
      return
    }
    if (event.key === 'Escape') {
      // WCAG 1.4.13: content shown on hover or focus can be dismissed without moving the pointer or focus.
      if (tipDay !== null) {
        setDismissed(true)
        setHover(null)
      }
      return
    }
    const next = moveActive(event.key, activeDay, { start, end }, weekStart, event.ctrlKey || event.metaKey)
    if (next === undefined) return
    event.preventDefault()
    setKeyboard(true)
    setDismissed(false)
    setHover(null)
    if (next !== null) {
      setActive(next)
      pendingScroll.current = next
    }
  }

  const tipCount = tipDay === null ? 0 : commitsOn(tipDay)
  const selectedCommits = useMemo(() => commitsOf(selectedDay), [selectedDay])
  const rest = selectedCommits.length - listRows
  const minSpan = compact || months === 12 ? 3 : 2
  const swatch = compact ? 8 : 11

  return (
    <div
      ref={rootRef}
      data-demo="window"
      className={cn('relative flex size-full flex-col overflow-hidden bg-card', compact ? 'px-3 pt-3 pb-2' : STAGE_PADDING)}
    >
      <header className="mx-auto max-w-full shrink-0" style={{ width: contentW }}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-2">
            <h2 className={cn('font-semibold tracking-[0.06em] whitespace-nowrap text-muted-foreground uppercase', compact ? 'text-[9.5px]' : 'text-[11px]')}>{t('Commit activity')}</h2>
            {!compact ? <span className="truncate font-mono text-[11.5px] text-tertiary">{'design-system'}</span> : null}
          </div>
          {!compact ? (
            <span data-demo="sample" className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {t('Sample activity')}
            </span>
          ) : null}
        </div>
        <p data-demo="total" className={cn('text-muted-foreground', compact ? 'mt-0.5 text-[11px]' : 'mt-1 text-[13px]')}>
          {t.rich(
            '<b>{total}</b> commits in the last {months} months',
            { b: (children) => <strong className={cn('font-semibold text-foreground tabular-nums', compact ? 'text-[15px]' : 'text-[20px] tracking-tight')}>{children}</strong> },
            { total: formatNumber(stats.total), months },
          )}
          {!compact ? <span className="@max-[519px]/demo:hidden"> · {t.n(stats.active, '{count} active day', '{count} active days')}</span> : null}
        </p>
      </header>

      <div ref={regionRef} className={cn('relative min-h-0 flex-1', compact ? 'mt-1' : 'mt-3')}>
        <div ref={scrollerRef} data-demo="scroller" className="absolute inset-0 flex overflow-x-auto overflow-y-hidden [scrollbar-width:thin]" onScroll={() => setScrollTick((tick) => tick + 1)}>
          <div className="relative m-auto shrink-0" style={{ width: tableW }}>
            <table
              ref={tableRef}
              role="grid"
              data-demo="grid"
              aria-label={t('Commits per day')}
              aria-describedby={compact ? undefined : `${uid}-hint`}
              aria-readonly="true"
              aria-activedescendant={compact ? undefined : `${uid}-d${activeDay}`}
              tabIndex={compact ? undefined : 0}
              className="border-separate outline-none"
              style={{ borderSpacing: gap }}
              onPointerMove={(event: ReactPointerEvent) => {
                const day = dayFrom(event.target)
                if (day !== hover) setHover(day)
              }}
              onPointerLeave={() => setHover(null)}
              onPointerDown={(event) => {
                setKeyboard(false)
                const day = dayFrom(event.target)
                if (day !== null) setActive(day)
              }}
              onClick={(event) => {
                const day = dayFrom(event.target)
                if (day !== null && !compact) choose(day)
              }}
              onKeyDown={onKeyDown}
              onFocus={(event) => {
                setFocused(true)
                if (showsFocus(event.currentTarget)) setKeyboard(true)
              }}
              onBlur={() => setFocused(false)}
            >
              <GridRows
                uid={uid}
                columns={columns}
                start={start}
                end={end}
                weekStart={weekStart}
                levels={config.levels}
                max={stats.max}
                cell={cell}
                radius={radius}
                labelW={labelW}
                monthH={monthH}
                minSpan={minSpan}
                showWeekdays={showWeekdays}
                selected={compact ? null : selectedDay}
                compact={compact}
              />
            </table>
            <div ref={selectRingRef} aria-hidden className="pointer-events-none absolute top-0 left-0 z-[3] border-2 border-foreground opacity-0" style={{ borderRadius: radius + 2.5 }} />
            <div ref={hoverRingRef} aria-hidden className="pointer-events-none absolute top-0 left-0 z-[3] border-[1.5px] border-foreground/55 opacity-0" style={{ borderRadius: radius + 2 }} />
            <div ref={focusRingRef} aria-hidden className="pointer-events-none absolute top-0 left-0 z-[3] border-2 border-focus opacity-0" style={{ borderRadius: radius + 4.5 }} />

            <div className="sticky left-0 flex items-center justify-between gap-3 px-[3px]" style={{ height: legendH - gap, width: Math.min(tableW, box.w) }}>
              {compact ? (
                <span className="text-[9.5px] whitespace-nowrap text-tertiary">{t('Sample activity')}</span>
              ) : (
                <span className="truncate text-[11.5px] text-muted-foreground @max-[599px]/demo:hidden">{t('Choose a day to list its commits')}</span>
              )}
              <div data-demo="legend" className={cn('ml-auto flex shrink-0 items-center text-muted-foreground', compact ? 'gap-[3px] text-[9.5px]' : 'gap-1 text-[11px]')}>
                <span className="mr-0.5">{t('Less')}</span>
                {Array.from({ length: config.levels + 1 }, (_, step) => (
                  <span key={step} className="flex">
                    <span aria-hidden className="block" style={{ width: swatch, height: swatch, borderRadius: config.cellShape === 'square' ? 0 : compact ? 2 : 3, background: stepColor(step, config.levels) }} />
                    <span className="sr-only">{stepText(step, ranges)}</span>
                  </span>
                ))}
                <span className="ml-0.5">{t('More')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!compact ? (
        <section data-demo="details" aria-labelledby={`${uid}-details`} className="mx-auto mt-2 max-w-full shrink-0 border-t border-separator pt-2.5" style={{ width: contentW }}>
          <div className="flex h-5 items-center justify-between gap-3">
            <h3 id={`${uid}-details`} className="truncate text-[13px] font-medium text-foreground">
              {commitsLabel(selectedDay, selectedCommits.length)}
            </h3>
            {selectedDay === DEMO_TODAY ? <span className="shrink-0 rounded-full bg-muted px-2 py-px text-[11px] font-medium text-muted-foreground">{t('Today')}</span> : null}
          </div>
          <div className="mt-1" style={{ height: listRows * 28 + 18 }}>
            {selectedCommits.length === 0 ? (
              <p className="pt-1.5 text-[12.5px] text-muted-foreground">{t('Nothing was pushed on this day.')}</p>
            ) : (
              <>
                <ul>
                  {selectedCommits.slice(0, listRows).map((commit) => (
                    <li key={commit.hash} className="flex h-7 items-center gap-2.5 text-[12.5px]">
                      <span aria-hidden className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[8.5px] font-semibold text-muted-foreground">
                        {commit.author.initials}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-foreground">{t(commit.message)}</span>
                      <span className="shrink-0 text-muted-foreground @max-[639px]/demo:hidden">{commit.author.name}</span>
                      <code className="shrink-0 font-mono text-[11.5px] text-tertiary">{commit.hash}</code>
                    </li>
                  ))}
                </ul>
                {rest > 0 ? <p className="pl-[30px] text-[12px] leading-[18px] text-tertiary">{t.n(rest, '{count} more commit', '{count} more commits')}</p> : null}
              </>
            )}
          </div>
        </section>
      ) : null}

      {tipDay !== null ? (
        <div
          ref={tipRef}
          data-demo="tooltip"
          aria-hidden
          className={cn('pointer-events-none absolute top-0 left-0 z-30 rounded-lg bg-popover whitespace-nowrap text-popover-foreground shadow-popover ring-1 ring-border', compact ? 'px-2 py-1' : 'px-2.5 py-1.5')}
        >
          <div className={cn('font-semibold tabular-nums', compact ? 'text-[11px]' : 'text-[13px]')}>{countText(tipCount)}</div>
          <div className={cn('text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[11.5px]')}>{shortDate(tipDay)}</div>
        </div>
      ) : null}

      {!compact ? (
        <p id={`${uid}-hint`} className="sr-only">
          {t('Arrow keys move between days, Page Up and Page Down by four weeks, Enter lists the commits of the day.')}
        </p>
      ) : null}
      <output className="sr-only" aria-live="polite">
        {announcement}
      </output>
    </div>
  )
}

type GridRowsProps = {
  uid: string
  columns: number[]
  start: number
  end: number
  weekStart: WeekStart
  levels: number
  max: number
  cell: number
  radius: number
  labelW: number
  monthH: number
  minSpan: number
  showWeekdays: boolean
  selected: number | null
  compact: boolean
}

/** The month header and the seven weekday rows. Memoised: hover and focus do not re-render the cells. */
// Weekday labels stay in view while a long range scrolls sideways; the shadow covers the gap to the first week.
const STICKY = 'sticky left-0 z-[2] bg-card shadow-[0_0_0_3px_var(--card)]'

const GridRows = memo(function GridRows({ uid, columns, start, end, weekStart, levels, max, cell, radius, labelW, monthH, minSpan, showWeekdays, selected, compact }: GridRowsProps) {
  const spans = monthSpans(columns)
  const rows = Array.from({ length: 7 }, (_, row) => (row + (weekStart === 'monday' ? 1 : 0)) % 7)
  return (
    <>
      <thead>
        <tr style={{ height: monthH }}>
          <td aria-hidden className={cn('p-0', labelW > 0 && STICKY)} style={{ width: labelW }} />
          {spans.map((span, index) => {
            const { year, month } = monthOfKey(span.key)
            const visible = span.span >= minSpan || (index === spans.length - 1 && span.span >= 2)
            return (
              <th key={span.key} colSpan={span.span} scope="col" className="relative p-0 text-left font-normal">
                {visible ? (
                  <span aria-hidden className={cn('absolute bottom-0 left-0 leading-none whitespace-nowrap text-muted-foreground', compact ? 'text-[9px]' : 'pb-0.5 text-[11px]')}>
                    {t(MONTHS_SHORT[month])}
                  </span>
                ) : null}
                <span className="sr-only">{t('{month} {year}', { month: t(MONTHS[month]), year })}</span>
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody>
        {rows.map((dow, row) => (
          <tr key={dow}>
            <th scope="row" className={cn('p-0 text-left font-normal', labelW > 0 && STICKY)} style={{ width: labelW }}>
              {showWeekdays && dow % 2 === 1 ? (
                <span aria-hidden className="block text-[11px] leading-none text-muted-foreground">
                  {t(WEEKDAYS_SHORT[dow])}
                </span>
              ) : null}
              <span className="sr-only">{t(WEEKDAYS[dow])}</span>
            </th>
            {columns.map((column, col) => {
              const day = column + row
              if (day < start || day > end) return <td key={column} aria-hidden className="p-0" style={{ width: cell, height: cell }} />
              const step = stepOf(commitsOn(day), max, levels)
              return (
                <td
                  key={column}
                  id={`${uid}-d${day}`}
                  aria-label={cellLabel(day)}
                  aria-selected={selected === null ? undefined : day === selected}
                  data-day={day}
                  data-col={col}
                  data-row={row}
                  data-step={step}
                  data-demo={`day-${isoDate(day)}`}
                  className="p-0"
                  style={{ width: cell, height: cell, borderRadius: radius, background: stepColor(step, levels) }}
                />
              )
            })}
          </tr>
        ))}
      </tbody>
    </>
  )
})

/* ——— Baseline: monthly totals as a list ——— */

function MonthlyTotals({ config, compact }: { config: CalendarHeatmapConfig; compact: boolean }) {
  const months = compact ? Math.min(6, Number(config.range)) : Number(config.range)
  const { start, end } = heatmapRange(months)
  const stats = summarize(start, end)
  const rows = monthlyTotals(start, end)
  const split = rows.length > 7
  return (
    <div data-demo="window" className={cn('relative flex size-full flex-col overflow-hidden bg-card', compact ? 'px-3 pt-3 pb-2' : STAGE_PADDING)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={cn('font-semibold tracking-[0.06em] whitespace-nowrap text-muted-foreground uppercase', compact ? 'text-[9.5px]' : 'text-[11px]')}>{t('Commit activity')}</h2>
        {!compact ? <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{t('Sample activity')}</span> : null}
      </div>
      <p data-demo="total" className={cn('text-muted-foreground', compact ? 'mt-0.5 text-[11px]' : 'mt-1 text-[13px]')}>
        {t.rich(
          '<b>{total}</b> commits in the last {months} months',
          { b: (children) => <strong className={cn('font-semibold text-foreground tabular-nums', compact ? 'text-[15px]' : 'text-[20px] tracking-tight')}>{children}</strong> },
          { total: formatNumber(stats.total), months },
        )}
      </p>
      <div className={cn('flex items-baseline justify-between gap-3', compact ? 'mt-2' : 'mt-4')}>
        <h3 className={cn('font-medium text-foreground', compact ? 'text-[11px]' : 'text-[13px]')}>{t('Monthly totals')}</h3>
        <span className={cn('text-muted-foreground tabular-nums', compact ? 'text-[9.5px]' : 'text-[11.5px]')}>{t('{from} – {to}', { from: dayMonthYear(start), to: dayMonthYear(end) })}</span>
      </div>
      <ul data-demo="months" className={cn('mt-1 grid gap-x-8', split ? 'grid-flow-col grid-cols-2 @max-[519px]/demo:gap-x-5' : 'grid-cols-1')} style={split ? { gridTemplateRows: `repeat(${Math.ceil(rows.length / 2)}, auto)` } : undefined}>
        {rows.map((row, index) => {
          const { year, month } = monthOfKey(row.key)
          return (
            <li key={row.key} data-demo={`month-${index}`} className={cn('flex items-center justify-between gap-3 border-b border-separator', compact ? 'h-[17px] text-[10.5px]' : 'h-8 text-[13px]')}>
              <span className="truncate text-foreground">{t('{month} {year}', { month: t(MONTHS[month]), year })}</span>
              <span className="shrink-0 text-muted-foreground tabular-nums">{countText(row.total)}</span>
            </li>
          )
        })}
      </ul>
      {!compact ? <p className="mt-auto pt-3 text-[12px] text-muted-foreground">{t('Totals per month give the sum, but the rhythm within the weeks stays hidden.')}</p> : null}
    </div>
  )
}

/* ——— Automatic demonstration ——— */

const GRID = '[data-demo="grid"]'
const day = (month: number, date: number) => `[data-demo="day-${isoDate(dayIndex(2026, month, date))}"]`

export const script: ScriptFactory<CalendarHeatmapConfig> = (b, { config, variant, size }) => {
  if (variant === 'baseline') {
    // Rows: the partial first month, then one per month up to December (`range` + 1 rows in all).
    const lastRow = `[data-demo="month-${Number(config.range)}"]`
    return [
      b.mark('Overview'),
      b.caption('Monthly totals give the sum of each month'),
      b.wait(900),
      b.pointer('mouse', { at: [0.9, 0.92] }),
      b.moveTo('[data-demo="month-0"]', { duration: 800 }),
      b.moveTo(lastRow, { duration: 1400 }),
      b.notice('Busy weekdays and empty weekends disappear into one number per month', { target: '[data-demo="months"]', placement: 'top', hold: 2400 }),
      b.mark('Hover'),
      b.caption('There is no single day to point at or to choose'),
      b.wait(2200),
      b.mark('Keyboard'),
      b.caption('No day can be reached or read on its own'),
      b.moveTo({ at: [0.94, 0.12] }, { duration: 600 }),
      b.wait(1600),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  const reveal = b.call(({ api }) => (api.reveal as () => void)(), { duration: config.stagger ? 1100 : 400 })
  if (size === 'card') {
    return [
      reveal,
      b.pointer('mouse', { at: [0.9, 0.96] }),
      b.moveTo(day(11, 10), { duration: 700 }),
      b.wait(450),
      b.moveTo(day(11, 15), { duration: 450 }),
      b.wait(650),
      b.moveTo(day(11, 17), { duration: 350 }),
      b.wait(650),
      b.moveTo({ at: [0.96, 0.98] }, { duration: 500 }),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Overview'),
    b.caption('Each cell is one day; a stronger tint means more commits'),
    reveal,
    b.notice('Busy weekdays, quiet weekends and a quiet stretch show at a glance', { target: GRID, placement: 'bottom', hold: 2400 }),
    b.wait(1400),
    b.mark('Hover'),
    b.caption('Hovering a day shows its exact count and date'),
    b.pointer('mouse', { at: [0.9, 0.92] }),
    b.moveTo(day(11, 8), { duration: 800 }),
    b.wait(350),
    b.moveTo(day(11, 10), { duration: 400 }),
    b.wait(350),
    b.moveTo(day(11, 15), { duration: 400 }),
    b.notice('Values lead: the count first, then the date', { target: '[data-demo="tooltip"]', placement: 'top', hold: 1600 }),
    b.wait(1000),
    ...b.click(day(11, 15), { moveDuration: 150 }),
    b.mark('Choose'),
    b.caption('Choosing a day lists its commits below'),
    b.notice('The list follows the chosen day', { target: '[data-demo="details"]', placement: 'top', hold: 1800 }),
    b.wait(1300),
    b.moveTo({ at: [0.94, 0.1] }, { duration: 600 }),
    b.hidePointer(),
    b.mark('Keyboard'),
    // Two short captions, not one long one: a long caption wraps on a narrow stage and then lies on the commit list.
    b.caption('One tab stop: the arrow keys move by day and by week'),
    b.focus(GRID),
    b.wait(400),
    b.key('ArrowLeft'),
    b.key('ArrowUp'),
    b.wait(500),
    b.caption('Page Up jumps four weeks back, Enter chooses the day'),
    b.key('PageUp'),
    b.notice('Every cell has an accessible name with its count and date, so nothing depends on colour alone', { target: GRID, placement: 'bottom', hold: 2200 }),
    b.wait(600),
    b.key('Enter'),
    b.wait(1300),
    b.caption(null),
  ]
}
