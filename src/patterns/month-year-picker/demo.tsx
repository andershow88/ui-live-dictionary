import { useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { DEMO_TODAY, addMonths, addYears, dayIndex, dayParts, daysInMonth, firstOfMonth, isoDate, monthKey, monthWeeks, weekdayPosition } from '@/lib/calendar'
import type { MonthYearPickerConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ——— Calendar levels. Days are integers (days since 1970-01-01, UTC); the demo treats 18 December 2026 as today ——— */

export type Level = 'day' | 'month' | 'year'
type Granularity = 'day' | 'month'
const RANK: Record<Level, number> = { day: 0, month: 1, year: 2 }

/** The earliest date the picker offers (a date of birth before 1900 is not a realistic input). */
export const MIN_DAY = dayIndex(1900, 0, 1)
/** What the demonstration picks: a date of birth decades ago, or a report month years ago. */
export const TARGET_DAY = dayIndex(1988, 2, 14)
export const TARGET_MONTH = dayIndex(2019, 2, 1)

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

/** First year of the page of years that contains `year`: pages are aligned to multiples of the page size. */
export const pageStart = (year: number, perPage: number) => Math.floor(year / perPage) * perPage

/** Keeps a date inside the offered range: not before 1 January 1900, not after today when only the past is allowed. */
export const clampDay = (day: number, limitPast: boolean) => Math.max(MIN_DAY, limitPast ? Math.min(day, DEMO_TODAY) : day)

/** The page a level shows for a date: its month (days), its year (months) or its block of years. */
export function pageOf(level: Level, day: number, perPage: number) {
  const { y } = dayParts(day)
  return level === 'day' ? monthKey(day) : level === 'month' ? y : pageStart(y, perPage)
}

/** The same place one page earlier (`delta` −1) or later (+1): a month, a year or a block of years. */
export function turnPage(level: Level, day: number, delta: number, perPage: number) {
  return level === 'day' ? addMonths(day, delta) : addYears(day, level === 'month' ? delta : delta * perPage)
}

export const monthColumns = (compact: boolean) => (compact ? 4 : 3)
export function yearColumns(perPage: number, compact: boolean) {
  if (compact) return perPage <= 16 ? 4 : perPage === 20 ? 5 : 6
  return perPage === 12 ? 3 : 4
}

/**
 * Where focus goes for a key in a level's grid, or null for keys the grid does not handle. Days follow the APG
 * date picker (arrows by day and week, Home / End for the week, Page Up / Page Down for the month, with Shift for
 * the year); months and years move by cell and row, Home / End go to the ends of the row, Page Up / Page Down turn
 * the page (a year of months, a block of years). Moving past the edge of a page continues on the next one.
 */
export function moveCursor(day: number, level: Level, key: string, options: { shift?: boolean; perPage: number; columns: number }): number | null {
  const { perPage, columns, shift = false } = options
  if (level === 'day') {
    const position = weekdayPosition(day, 'monday')
    switch (key) {
      case 'ArrowLeft':
        return day - 1
      case 'ArrowRight':
        return day + 1
      case 'ArrowUp':
        return day - 7
      case 'ArrowDown':
        return day + 7
      case 'Home':
        return day - position
      case 'End':
        return day + 6 - position
      case 'PageUp':
        return shift ? addYears(day, -1) : addMonths(day, -1)
      case 'PageDown':
        return shift ? addYears(day, 1) : addMonths(day, 1)
      default:
        return null
    }
  }
  const { y, m } = dayParts(day)
  const step = (cells: number) => (level === 'month' ? addMonths(day, cells) : addYears(day, cells))
  const column = (level === 'month' ? m : y - pageStart(y, perPage)) % columns
  switch (key) {
    case 'ArrowLeft':
      return step(-1)
    case 'ArrowRight':
      return step(1)
    case 'ArrowUp':
      return step(-columns)
    case 'ArrowDown':
      return step(columns)
    case 'Home':
      return step(-column)
    case 'End':
      return step(columns - 1 - column)
    case 'PageUp':
      return turnPage(level, day, -1, perPage)
    case 'PageDown':
      return turnPage(level, day, 1, perPage)
    default:
      return null
  }
}

/** Whole years between a date of birth and a day. */
export function ageOn(birth: number, on: number) {
  const b = dayParts(birth)
  const o = dayParts(on)
  return o.y - b.y - (o.m < b.m || (o.m === b.m && o.d < b.d) ? 1 : 0)
}

/* ——— Texts ——— */

const monthYear = (day: number) => {
  const { y, m } = dayParts(day)
  return t('{month} {year}', { month: t(MONTHS[m]), year: y })
}
const longDate = (day: number) => {
  const { y, m, d } = dayParts(day)
  return t('{day} {month} {year}', { day: d, month: t(MONTHS[m]), year: y })
}
export const fullDate = (day: number) => {
  const { y, m, d, dow } = dayParts(day)
  return t('{weekday}, {day} {month} {year}', { weekday: t(WEEKDAYS[dow]), day: d, month: t(MONTHS[m]), year: y })
}
const yearSpan = (start: number, perPage: number) => `${start} – ${start + perPage - 1}`

/** What a level shows, as its grid name and as the announcement when it appears. */
export function describePage(level: Level, day: number, perPage: number) {
  const { y } = dayParts(day)
  if (level === 'day') return monthYear(day)
  if (level === 'month') return t('Months of {year}', { year: y })
  const start = pageStart(y, perPage)
  return t('Years {start} to {end}', { start, end: start + perPage - 1 })
}

/* ——— Demo ——— */

export default function MonthYearPickerDemo({ config, variant, size }: DemoProps<MonthYearPickerConfig>) {
  const compact = size === 'card'
  const granularity: Granularity = config.granularity === 'month' ? 'month' : 'day'
  if (variant === 'baseline' && granularity === 'month') return <MonthStepper compact={compact} limitPast={config.limitPast} />
  return <Picker config={config} compact={compact} granularity={granularity} baseline={variant === 'baseline'} />
}

interface Measure {
  selected: number | null
  clicks: number
  reachedAt: number | null
  /** Baseline only: the fewest clicks still needed to reach the target. */
  remaining: number | null
}

type Zoom = { id: number; from: { level: Level; at: number }; direction: 'in' | 'out'; origin: string }

function Picker({ config, compact, granularity, baseline }: { config: MonthYearPickerConfig; compact: boolean; granularity: Granularity; baseline: boolean }) {
  const reduced = useReducedMotionAlternative()
  const { limitPast, yearsPerPage: perPage } = config
  const animate = config.zoom && !reduced && !baseline

  const [level, setLevel] = useState<Level>(baseline ? 'day' : compact || granularity === 'month' ? 'month' : 'day')
  const [cursor, setCursor] = useState(DEMO_TODAY)
  const [selected, setSelected] = useState<number | null>(null)
  const [clicks, setClicks] = useState(0)
  const [reachedAt, setReachedAt] = useState<number | null>(null)
  const [zoom, setZoom] = useState<Zoom | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [gridFocus, setGridFocus] = useState(false)
  const [hot, setHot] = useState<string | null>(null)
  const [announce, setAnnounce] = useState('')
  const layerRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  /** Bumped when focus has to follow the cursor into the grid (after a level change or a key). */
  const [focusRequest, setFocusRequest] = useState(0)

  // A month picker has no day level; the configuration can change while the demo is mounted.
  const shown: Level = baseline ? 'day' : granularity === 'month' && level === 'day' ? 'month' : level
  const view = clampDay(cursor, limitPast)
  const columns = { month: monthColumns(compact), year: yearColumns(perPage, compact) }
  const target = granularity === 'month' ? TARGET_MONTH : TARGET_DAY

  /** Clicks with a pointer (a click from the keyboard has `detail` 0 and is not a click). */
  const tally = (event: MouseEvent) => {
    if (event.detail === 0) return clicks
    setClicks(clicks + 1)
    return clicks + 1
  }

  const zoomOrigin = (upper: Level, day: number) => {
    const { y, m } = dayParts(day)
    const [index, cols, count] = upper === 'month' ? [m, columns.month, 12] : [y - pageStart(y, perPage), columns.year, perPage]
    const rows = Math.ceil(count / cols)
    return `${(((index % cols) + 0.5) / cols) * 100}% ${((Math.floor(index / cols) + 0.5) / rows) * 100}%`
  }

  const go = (next: Level, day: number, focus: boolean) => {
    const at = clampDay(day, limitPast)
    if (next !== shown) {
      setHot(null)
      if (animate) {
        const out = RANK[next] > RANK[shown]
        setZoom({ id: (zoom?.id ?? 0) + 1, from: { level: shown, at: view }, direction: out ? 'out' : 'in', origin: zoomOrigin(out ? next : shown, at) })
      }
    }
    if (next !== shown || pageOf(next, at, perPage) !== pageOf(shown, view, perPage)) setAnnounce(describePage(next, at, perPage))
    setLevel(next)
    setCursor(at)
    if (focus) setFocusRequest((n) => n + 1)
  }

  const choose = (day: number, total: number) => {
    setSelected(day)
    setCursor(day)
    setAnnounce(t('Selected {date}', { date: granularity === 'month' ? monthYear(day) : fullDate(day) }))
    const hit = granularity === 'month' ? monthKey(day) === monthKey(TARGET_MONTH) : day === TARGET_DAY
    if (hit && reachedAt === null) setReachedAt(total)
  }

  /** Enter or a click on a cell: a year opens its months, a month its days (or completes a month picker), a day is chosen. */
  const activate = (cellLevel: Level, day: number, total: number) => {
    if (cellLevel === 'year') go('month', day, true)
    else if (cellLevel === 'month' && granularity === 'day') go('day', day, true)
    else if (cellLevel === 'month') choose(firstOfMonth(monthKey(day)), total)
    else choose(day, total)
  }

  const up = () => (shown === 'day' ? 'month' : 'year')

  // The incoming level scales from the far side while the outgoing one moves on and fades: out when going up,
  // in when going down, both anchored at the cell of the month or year that connects the two levels.
  useLayoutEffect(() => {
    if (!zoom) return
    const layer = layerRef.current
    const ghost = ghostRef.current
    const id = zoom.id
    const done = () => setZoom((current) => (current?.id === id ? null : current))
    if (!layer || !ghost || typeof layer.animate !== 'function') {
      done()
      return
    }
    const smaller = 'scale(0.82)'
    const larger = 'scale(1.22)'
    const easing = 'cubic-bezier(0.2, 0, 0, 1)'
    layer.style.transformOrigin = zoom.origin
    ghost.style.transformOrigin = zoom.origin
    const enter = layer.animate([{ opacity: 0, transform: zoom.direction === 'out' ? larger : smaller }, { opacity: 1, transform: 'scale(1)' }], {
      duration: config.duration,
      easing,
      fill: 'backwards',
    })
    const exit = ghost.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: zoom.direction === 'out' ? smaller : larger }], {
      duration: Math.round(config.duration * 0.7),
      easing,
      fill: 'forwards',
    })
    enter.finished.then(done, done)
    return () => {
      enter.cancel()
      exit.cancel()
    }
    // A new zoom starts its own animation; the duration is read when it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom?.id])

  // Roving focus: after a level change or keyboard navigation, focus the cell that holds the cursor.
  useLayoutEffect(() => {
    if (focusRequest) layerRef.current?.querySelector<HTMLElement>('[data-cell][tabindex="0"]')?.focus({ preventScroll: true })
  }, [focusRequest])

  const onGridKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    setKeyboard(true)
    const { key } = event
    if (key === 'Escape') {
      if (baseline || shown === 'year') return
      event.preventDefault()
      go(up(), view, true)
      return
    }
    if (key === 'Enter' || key === ' ') {
      // A real key press activates the focused button natively (its click); a scripted one has no default action.
      if (event.nativeEvent.isTrusted) return
      event.preventDefault()
      activate(shown, view, clicks)
      return
    }
    const next = moveCursor(view, shown, key, { shift: event.shiftKey, perPage, columns: shown === 'month' ? columns.month : columns.year })
    if (next === null) return
    event.preventDefault()
    go(shown, next, true)
  }

  const onCellFocus = (event: FocusEvent<HTMLElement>) => {
    try {
      if (showsFocus(event.currentTarget)) setKeyboard(true)
    } catch {
      // Selector not supported: keep the current modality.
    }
  }

  const hover = (id: string) => ({
    onPointerEnter: () => setHot(id),
    onPointerLeave: () => setHot((current) => (current === id ? null : current)),
  })

  const ring = (isCursor: boolean) => keyboard && gridFocus && isCursor
  const focusOutline = 'outline-2 outline-offset-2 outline-solid outline-focus'

  /** Classes of a cell button; `state` decides the fill. Hover comes from pointer events, never from CSS :hover. */
  const cellClass = (state: { selected: boolean; current: boolean; disabled: boolean; hot: boolean; ring: boolean }) =>
    cn(
      'relative flex items-center justify-center outline-none tabular-nums transition-colors duration-100',
      state.selected
        ? 'bg-primary font-semibold text-primary-foreground'
        : state.current
          ? 'font-semibold text-accent-blue-text ring-1 ring-accent-blue/50 ring-inset'
          : 'text-foreground',
      !state.selected && state.hot && !state.disabled && 'bg-muted',
      state.disabled && 'cursor-default opacity-35',
      state.ring && focusOutline,
    )

  /* ——— The three levels ——— */

  const selectedMonth = selected === null ? null : monthKey(selected)
  const selectedYear = selected === null ? null : dayParts(selected).y
  const today = dayParts(DEMO_TODAY)

  /** Keyboard and focus handling of the live grid (the outgoing copy during a zoom has none). */
  const gridProps = (ghost: boolean, label: string) =>
    ghost
      ? {}
      : {
          'aria-label': label,
          onKeyDown: onGridKeyDown,
          onFocus: () => setGridFocus(true),
          onBlur: (event: FocusEvent<HTMLElement>) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setGridFocus(false)
          },
        }

  /** Props of a cell button in the live grid: roving tabindex, the script's target name, hover and pointer modality. */
  const cellProps = (id: string, isCursor: boolean, ghost: boolean, onActivate: (event: MouseEvent) => void) =>
    ghost
      ? { tabIndex: -1 }
      : {
          tabIndex: isCursor ? 0 : -1,
          'data-demo': id,
          'data-cell': '',
          onClick: onActivate,
          onFocus: onCellFocus,
          onPointerDown: () => setKeyboard(false),
          ...hover(id),
        }

  const dayGrid = (at: number, ghost: boolean) => {
    const weeks = monthWeeks(monthKey(at), 'monday')
    while (!compact && weeks.length < 6) weeks.push([null, null, null, null, null, null, null])
    // Fixed row heights keep the box the same size for every month (the stage always shows six rows).
    const row = compact ? (weeks.length > 5 ? 'h-[18px]' : 'h-[22px]') : 'h-9 [@container_demo_(max-height:460px)]:h-7'
    const size = compact ? (weeks.length > 5 ? 'size-[18px] text-[9.5px]' : 'size-[22px] text-[10.5px]') : 'size-9 text-[13px] [@container_demo_(max-height:460px)]:size-7 [@container_demo_(max-height:460px)]:text-[12px]'
    return (
      <table role="grid" {...gridProps(ghost, describePage('day', at, perPage))} className="h-full w-full table-fixed border-collapse">
        <thead>
          <tr className={compact ? 'h-4' : 'h-6 [@container_demo_(max-height:460px)]:h-5'}>
            {WEEK_ORDER.map((dow) => (
              <th key={dow} scope="col" className={cn('p-0 text-center font-medium text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[11px]')}>
                <span aria-hidden>{t(WEEKDAYS[dow]).slice(0, 2)}</span>
                <span className="sr-only">{t(WEEKDAYS[dow])}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, index) => (
            <tr key={index} className={row}>
              {week.map((day, col) => {
                if (day === null) return <td key={col} aria-hidden className="p-0" />
                const id = `day-${isoDate(day)}`
                const isCursor = !ghost && day === view
                const disabled = day < MIN_DAY || (limitPast && day > DEMO_TODAY)
                const isSelected = selected === day
                return (
                  <td key={col} aria-selected={isSelected} className="p-0">
                    <button
                      type="button"
                      disabled={disabled}
                      aria-current={day === DEMO_TODAY ? 'date' : undefined}
                      aria-label={fullDate(day)}
                      {...cellProps(id, isCursor, ghost, (event) => activate('day', day, tally(event)))}
                      className={cn('mx-auto rounded-full', size, cellClass({ selected: isSelected, current: day === DEMO_TODAY, disabled, hot: hot === id, ring: ring(isCursor) }))}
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
    )
  }

  /** Months of a year or a page of years: the same grid of pill buttons. */
  const pillGrid = (kind: 'month' | 'year', at: number, ghost: boolean) => {
    const { y, m, d } = dayParts(at)
    const cols = kind === 'month' ? columns.month : columns.year
    const count = kind === 'month' ? 12 : perPage
    const rows = Math.ceil(count / cols)
    const first = kind === 'month' ? 0 : pageStart(y, perPage)
    const pill = compact ? 'h-7 text-[11px]' : rows <= 4 ? 'h-10 text-[13px]' : rows === 5 ? 'h-9 text-[13px]' : 'h-8 text-[12.5px]'
    const cells = Array.from({ length: count }, (_, i) => {
      if (kind === 'month') {
        const day = dayIndex(y, i, Math.min(d, daysInMonth(y, i)))
        const key = y * 12 + i
        return {
          id: `month-${y}-${String(i + 1).padStart(2, '0')}`,
          day,
          label: t(MONTHS[i]),
          name: monthYear(day),
          isCursor: i === m,
          current: key === monthKey(DEMO_TODAY),
          selected: selectedMonth === key,
          disabled: y < 1900 || (limitPast && key > monthKey(DEMO_TODAY)),
        }
      }
      const year = first + i
      const day = dayIndex(year, m, Math.min(d, daysInMonth(year, m)))
      return {
        id: `year-${year}`,
        day,
        label: String(year),
        name: undefined,
        isCursor: year === y,
        current: year === today.y,
        selected: selectedYear === year,
        disabled: year < 1900 || (limitPast && year > today.y),
      }
    })
    return (
      <table role="grid" {...gridProps(ghost, describePage(kind, at, perPage))} className="h-full w-full table-fixed border-collapse">
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row}>
              {cells.slice(row * cols, row * cols + cols).map((cell) => {
                const isCursor = !ghost && cell.isCursor
                return (
                  <td key={cell.id} aria-selected={cell.selected} className="px-0.5 py-0">
                    <button
                      type="button"
                      disabled={cell.disabled}
                      aria-current={cell.current ? 'date' : undefined}
                      aria-label={cell.name}
                      {...cellProps(cell.id, isCursor, ghost, (event) => activate(kind, clampDay(cell.day, limitPast), tally(event)))}
                      className={cn('w-full rounded-full px-1 whitespace-nowrap', pill, cellClass({ selected: cell.selected, current: cell.current, disabled: cell.disabled, hot: hot === cell.id, ring: ring(isCursor) }))}
                    >
                      {cell.label}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  const grid = (lvl: Level, at: number, ghost: boolean) => (lvl === 'day' ? dayGrid(at, ghost) : pillGrid(lvl, at, ghost))

  /* ——— Header: the level button zooms out, the arrows turn the page ——— */

  const { y } = dayParts(view)
  const prevDisabled = pageOf(shown, view, perPage) <= pageOf(shown, MIN_DAY, perPage)
  const nextDisabled = limitPast && pageOf(shown, view, perPage) >= pageOf(shown, DEMO_TODAY, perPage)
  const pageLabels: Record<Level, [string, string]> = {
    day: [t('Previous month'), t('Next month')],
    month: [t('Previous year'), t('Next year')],
    year: [t('Previous {count} years', { count: perPage }), t('Next {count} years', { count: perPage })],
  }
  const turn = (event: MouseEvent, delta: number) => {
    tally(event)
    go(shown, turnPage(shown, view, delta, perPage), false)
  }
  const headerText = shown === 'day' ? monthYear(view) : shown === 'month' ? String(y) : yearSpan(pageStart(y, perPage), perPage)
  const headingSize = compact ? 'text-[12.5px]' : 'text-[14.5px]'

  const navButton = (delta: number) => {
    const id = delta < 0 ? 'prev' : 'next'
    const disabled = delta < 0 ? prevDisabled : nextDisabled
    return (
      <button
        type="button"
        data-demo={id}
        aria-label={pageLabels[shown][delta < 0 ? 0 : 1]}
        disabled={disabled}
        onClick={(event) => turn(event, delta)}
        {...hover(id)}
        className={cn(
          'flex items-center justify-center rounded-lg text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-focus disabled:opacity-35',
          compact ? 'size-7' : 'size-8',
          hot === id && !disabled && 'bg-muted text-foreground',
        )}
      >
        {delta < 0 ? <ChevronLeftIcon className="size-4" aria-hidden /> : <ChevronRightIcon className="size-4" aria-hidden />}
      </button>
    )
  }

  const panel = (
    <div
      data-demo="calendar"
      className={cn(
        'flex flex-col bg-popover text-popover-foreground',
        compact ? 'size-full px-2.5 pt-2 pb-2' : 'w-[296px] shrink-0 self-center rounded-2xl p-3 shadow-md ring-1 ring-border [@container_demo_(max-height:460px)]:p-2.5',
      )}
    >
      <div className={cn('flex shrink-0 items-center justify-between gap-2', compact ? 'mb-1 h-7' : 'mb-2 h-9 [@container_demo_(max-height:460px)]:mb-1.5 [@container_demo_(max-height:460px)]:h-8')}>
        {shown === 'year' || baseline ? (
          <span data-demo="heading" className={cn('px-0.5 font-semibold tracking-tight text-foreground tabular-nums', headingSize)}>
            {headerText}
          </span>
        ) : (
          <button
            type="button"
            data-demo="level"
            aria-label={shown === 'day' ? t('{period}, choose a month', { period: headerText }) : t('{year}, choose a year', { year: headerText })}
            onClick={(event) => {
              tally(event)
              go(up(), view, true)
            }}
            {...hover('level')}
            className={cn(
              '-ml-1 inline-flex items-center gap-1 rounded-lg px-1.5 font-semibold tracking-tight text-foreground tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-focus',
              compact ? 'h-7' : 'h-9 [@container_demo_(max-height:460px)]:h-8',
              headingSize,
              hot === 'level' && 'bg-muted',
            )}
          >
            {headerText}
            <ChevronDownIcon className={cn('text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
          </button>
        )}
        <div className="flex items-center gap-0.5">
          {navButton(-1)}
          {navButton(1)}
        </div>
      </div>
      <div data-demo="grid" className={cn('relative -mx-1 overflow-hidden', compact ? 'min-h-0 flex-1' : 'h-[256px] shrink-0 [@container_demo_(max-height:460px)]:h-[204px]')}>
        <div key={shown} ref={layerRef} className="absolute inset-1">
          {grid(shown, view, false)}
        </div>
        {zoom ? (
          <div key={`ghost-${zoom.id}`} ref={ghostRef} aria-hidden inert data-sim-ignore className="pointer-events-none absolute inset-1">
            {grid(zoom.from.level, zoom.from.at, true)}
          </div>
        ) : null}
      </div>
    </div>
  )

  const live = (
    <output className="sr-only" aria-live="polite">
      {announce}
    </output>
  )

  if (compact) {
    return (
      <div className="relative flex size-full overflow-hidden bg-card">
        {panel}
        {live}
      </div>
    )
  }

  const remaining = baseline ? (selected === target ? 0 : Math.abs(monthKey(view) - monthKey(target)) + 1) : null
  return (
    <Shell granularity={granularity} measure={{ selected, clicks, reachedAt, remaining }}>
      {panel}
      {live}
    </Shell>
  )
}

/* ——— Baseline for the month picker: a stepper that moves one month per click ——— */

function MonthStepper({ compact, limitPast }: { compact: boolean; limitPast: boolean }) {
  const [month, setMonth] = useState(firstOfMonth(monthKey(DEMO_TODAY)))
  const [clicks, setClicks] = useState(0)
  const [reachedAt, setReachedAt] = useState<number | null>(null)
  const [hot, setHot] = useState<string | null>(null)
  const [announce, setAnnounce] = useState('')
  const atMin = monthKey(month) <= monthKey(MIN_DAY)
  const atMax = limitPast && monthKey(month) >= monthKey(DEMO_TODAY)

  const step = (event: MouseEvent, delta: number) => {
    const total = event.detail === 0 ? clicks : clicks + 1
    setClicks(total)
    const next = firstOfMonth(monthKey(month) + delta)
    setMonth(next)
    setAnnounce(t('Selected {date}', { date: monthYear(next) }))
    if (monthKey(next) === monthKey(TARGET_MONTH) && reachedAt === null) setReachedAt(total)
  }

  const arrow = (delta: number) => {
    const id = delta < 0 ? 'prev' : 'next'
    const disabled = delta < 0 ? atMin : atMax
    return (
      <button
        type="button"
        data-demo={id}
        aria-label={delta < 0 ? t('Previous month') : t('Next month')}
        disabled={disabled}
        onClick={(event) => step(event, delta)}
        onPointerEnter={() => setHot(id)}
        onPointerLeave={() => setHot((current) => (current === id ? null : current))}
        className={cn(
          'flex shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-focus disabled:opacity-35',
          compact ? 'size-8' : 'size-9',
          hot === id && !disabled && 'bg-muted text-foreground',
        )}
      >
        {delta < 0 ? <ChevronLeftIcon className="size-4" aria-hidden /> : <ChevronRightIcon className="size-4" aria-hidden />}
      </button>
    )
  }

  const stepper = (
    <div data-demo="calendar" className={cn('flex flex-col bg-popover text-popover-foreground', compact ? 'w-full px-4' : 'w-[296px] shrink-0 self-center rounded-2xl p-3 shadow-md ring-1 ring-border')}>
      <div className={cn('flex items-center justify-between gap-2 rounded-xl border border-border', compact ? 'h-11 px-1' : 'h-12 px-1.5')}>
        {arrow(-1)}
        <span data-demo="heading" className={cn('font-semibold tracking-tight text-foreground tabular-nums', compact ? 'text-[13px]' : 'text-[14.5px]')}>
          {monthYear(month)}
        </span>
        {arrow(1)}
      </div>
      <p className={cn('text-center text-muted-foreground', compact ? 'mt-2 text-[10.5px]' : 'mt-2.5 text-[12px]')}>{t('One month per click')}</p>
    </div>
  )

  const live = (
    <output className="sr-only" aria-live="polite">
      {announce}
    </output>
  )

  if (compact) {
    return (
      <div className="relative flex size-full items-center justify-center overflow-hidden bg-card">
        {stepper}
        {live}
      </div>
    )
  }
  const remaining = Math.abs(monthKey(month) - monthKey(TARGET_MONTH))
  return (
    <Shell granularity="month" measure={{ selected: month, clicks, reachedAt, remaining }}>
      {stepper}
      {live}
    </Shell>
  )
}

/* ——— Stage layout: the field the picker fills and the click counter, beside (or above) the calendar ——— */

function Shell({ granularity, measure, children }: { granularity: Granularity; measure: Measure; children: ReactNode }) {
  const month = granularity === 'month'
  const { selected, clicks, reachedAt, remaining } = measure
  const number = (children: ReactNode) => <span className="text-[17px] font-semibold tracking-tight text-foreground tabular-nums @min-[620px]/demo:text-[26px]">{children}</span>

  let detail: ReactNode = null
  if (selected !== null && month) {
    const { y, m } = dayParts(selected)
    detail = t('{first} – {last} {month} {year}', { first: 1, last: daysInMonth(y, m), month: t(MONTHS[m]), year: y })
  } else if (selected !== null) {
    const age = ageOn(selected, DEMO_TODAY)
    detail = (
      <>
        {t(WEEKDAYS[dayParts(selected).dow])}
        {age >= 0 && selected <= DEMO_TODAY ? <> · {t.n(age, '{count} year old', '{count} years old')}</> : null}
      </>
    )
  }

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden bg-card px-4 py-4 @min-[620px]/demo:px-8 [@container_demo_(max-height:460px)_and_(max-width:619.98px)]:items-start [@container_demo_(max-height:460px)_and_(max-width:619.98px)]:pt-3">
      <div className="flex w-full max-w-[340px] flex-col gap-3 @min-[620px]/demo:max-w-[640px] @min-[620px]/demo:flex-row @min-[620px]/demo:items-center @min-[620px]/demo:justify-center @min-[620px]/demo:gap-12">
        <div className="flex items-start justify-between gap-4 @min-[620px]/demo:w-[232px] @min-[620px]/demo:shrink-0 @min-[620px]/demo:flex-col @min-[620px]/demo:items-stretch @min-[620px]/demo:gap-6">
          <div data-demo="value" className="min-w-0">
            <div className="mb-2 hidden text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase @min-[620px]/demo:block">{month ? t('Monthly report') : t('Personal details')}</div>
            <div className="text-[11.5px] font-medium text-muted-foreground @min-[620px]/demo:text-[13px]">{month ? t('Report month') : t('Date of birth')}</div>
            <div
              className={cn(
                'mt-0.5 tracking-tight tabular-nums @min-[620px]/demo:mt-1',
                selected === null ? 'text-[14px] text-tertiary @min-[620px]/demo:text-[17px]' : 'text-[15px] font-semibold text-foreground @min-[620px]/demo:text-[22px]',
              )}
            >
              {selected === null ? (month ? t('No month selected') : t('No date selected')) : month ? monthYear(selected) : longDate(selected)}
            </div>
            {detail ? <div className="mt-1 hidden text-[12.5px] text-muted-foreground @min-[620px]/demo:block">{detail}</div> : null}
          </div>
          <div data-demo="counter" className="min-w-0 shrink-0 text-right @min-[620px]/demo:rounded-xl @min-[620px]/demo:bg-muted/60 @min-[620px]/demo:p-4 @min-[620px]/demo:text-left">
            <div className="text-[11px] text-muted-foreground @min-[620px]/demo:text-[12px]">{month ? t('Pick {month}', { month: monthYear(TARGET_MONTH) }) : t('Pick {date}', { date: longDate(TARGET_DAY) })}</div>
            <div className="mt-0.5 text-[12px] text-muted-foreground @min-[620px]/demo:mt-1 @min-[620px]/demo:text-[13px]">
              {clicks === 1 ? t.rich('<n>{count}</n> click', { n: number }, { count: clicks }) : t.rich('<n>{count}</n> clicks', { n: number }, { count: clicks })}
            </div>
            {reachedAt !== null ? (
              <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-success-text @min-[620px]/demo:mt-1 @min-[620px]/demo:text-[12px]">
                <CheckIcon className="size-3.5" aria-hidden />
                {t.n(reachedAt, 'Target reached in {count} click', 'Target reached in {count} clicks')}
              </div>
            ) : remaining !== null ? (
              <div className="mt-0.5 text-[11px] font-medium text-muted-foreground @min-[620px]/demo:mt-1 @min-[620px]/demo:text-[12px]">
                {t.n(remaining, 'At least {count} more click', 'At least {count} more clicks')}
              </div>
            ) : null}
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ——— Automatic demonstration ——— */

const LEVEL = '[data-demo="level"]'
const PREV = '[data-demo="prev"]'
const GRID = '[data-demo="grid"]'
const COUNTER = '[data-demo="counter"]'
const HEADING = '[data-demo="heading"]'
const year = (value: number) => `[data-demo="year-${value}"]`
const month = (value: number, index: number) => `[data-demo="month-${value}-${String(index + 1).padStart(2, '0')}"]`
const day = (value: number) => `[data-demo="day-${isoDate(value)}"]`

export const script: ScriptFactory<MonthYearPickerConfig> = (b, { config, variant, size }) => {
  const monthMode = config.granularity === 'month'
  const settle = config.zoom ? config.duration + 80 : 140
  const per = config.yearsPerPage
  const goal = dayParts(monthMode ? TARGET_MONTH : TARGET_DAY)
  const pagesBack = (pageStart(dayParts(DEMO_TODAY).y, per) - pageStart(goal.y, per)) / per
  const turnBack = Array.from({ length: pagesBack }, (_, i) => [...b.click(PREV, { moveDuration: i === 0 ? 550 : 140 }), b.wait(150)])
  // Keys follow each other at a steady pace; a long zoom is simply cut short by the next level change.
  const keyPause = b.wait(40)

  if (variant === 'baseline') {
    const clicks = Array.from({ length: size === 'card' ? 5 : 9 }, () => [...b.click(PREV, { moveDuration: 100 }), b.wait(80)])
    if (size === 'card') return [b.pointer('mouse', { at: [0.8, 0.9] }), ...b.click(PREV, { moveDuration: 650 }), ...clicks, b.wait(900), b.hidePointer()]
    return [
      b.mark('Month by month'),
      b.caption('The arrows step one month at a time'),
      b.pointer('mouse', { at: [0.7, 0.9] }),
      ...b.click(PREV, { moveDuration: 750 }),
      ...clicks,
      monthMode
        ? b.notice('Dozens of clicks remain to reach 2019', { target: COUNTER, placement: 'auto', hold: 2200 })
        : b.notice('Hundreds of clicks remain to reach 1988', { target: COUNTER, placement: 'auto', hold: 2200 }),
      b.wait(1800),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  if (size === 'card') {
    // The card starts at the months of 2026 and picks March 2021, a year on the first page of years for every page size.
    return [
      b.pointer('mouse', { at: [0.85, 0.92] }),
      ...b.click(LEVEL, { moveDuration: 550 }),
      b.wait(settle + 20),
      ...b.click(year(2021), { moveDuration: 450 }),
      b.wait(settle + 20),
      ...b.click(month(2021, 2), { moveDuration: 400 }),
      ...(monthMode ? [b.wait(900)] : [b.wait(settle + 20), ...b.click(day(dayIndex(2021, 2, 14)), { moveDuration: 400 }), b.wait(700)]),
      b.hidePointer(),
    ]
  }

  const keyboard = [
    b.mark('Keyboard'),
    b.caption('Escape zooms out, Page Up and Page Down turn pages, Enter zooms in'),
    b.hidePointer(),
    b.focus(monthMode ? month(goal.y, goal.m) : day(TARGET_DAY)),
    b.key('Escape'),
    keyPause,
    ...(monthMode ? [] : [b.key('Escape'), keyPause]),
    b.key('PageUp'),
    b.key('PageDown'),
    b.key('Enter'),
    keyPause,
    ...(monthMode ? [] : [b.key('Enter'), keyPause]),
    b.notice('Focus keeps its place when the level changes', { target: GRID, placement: 'right', hold: 1800 }),
    b.wait(1000),
    b.caption(null),
  ]

  if (monthMode) {
    return [
      b.mark('Zoom out'),
      b.caption('The year heading opens a page of years'),
      b.pointer('mouse', { at: [0.62, 0.9] }),
      ...b.click(LEVEL, { moveDuration: 800 }),
      b.wait(settle + 100),
      b.notice('Each level shows a wider span of time in the same space', { target: HEADING, placement: 'top', hold: 1800 }),
      b.wait(700),
      ...(pagesBack > 0 ? [b.mark('Page'), b.caption('Page back through blocks of years'), ...turnBack] : []),
      b.mark('Zoom in'),
      b.caption('Choosing a year opens its twelve months'),
      ...b.click(year(goal.y), { moveDuration: 650 }),
      b.wait(settle + 100),
      b.caption('Choosing a month completes the selection'),
      ...b.click(month(goal.y, goal.m), { moveDuration: 600 }),
      b.notice('The counter measures every click it took', { target: COUNTER, placement: 'bottom', hold: 2000 }),
      b.wait(1400),
      ...keyboard,
    ]
  }

  return [
    b.mark('Zoom out'),
    b.caption('The month heading opens the twelve months'),
    b.pointer('mouse', { at: [0.62, 0.9] }),
    ...b.click(LEVEL, { moveDuration: 650 }),
    b.wait(settle + 100),
    b.caption('The year heading opens a page of years'),
    ...b.click(LEVEL, { moveDuration: 300 }),
    b.wait(settle),
    b.notice('Each level shows a wider span of time in the same space', { target: HEADING, placement: 'top', hold: 1800 }),
    b.wait(300),
    b.mark('Page'),
    b.caption('Page back through blocks of years'),
    ...turnBack,
    b.mark('Zoom in'),
    b.caption('Choosing a year opens its months, choosing a month its days'),
    ...b.click(year(goal.y), { moveDuration: 550 }),
    b.wait(settle),
    ...b.click(month(goal.y, goal.m), { moveDuration: 450 }),
    b.wait(settle),
    ...b.click(day(TARGET_DAY), { moveDuration: 450 }),
    b.notice('The counter measures every click it took', { target: COUNTER, placement: 'bottom', hold: 2000 }),
    b.wait(900),
    ...keyboard,
  ]
}
