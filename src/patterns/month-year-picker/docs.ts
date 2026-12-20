import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { MonthYearPickerConfig } from './index'

/** Columns of the year grid in a full-size calendar (the demo uses the same rule). */
const yearColumns = (perPage: number) => (perPage === 12 ? 3 : 4)

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A month and year picker is a calendar with three levels: days, months and years. The heading of each level opens the next wider one, and choosing a cell opens the narrower one again, so people cross decades in a few steps. As a month picker it stops at the month level, for inputs such as a report month.',
    howItWorks:
      'The day view shows one month. Its heading (“December 2026”) is a button that switches to a grid of the twelve months of that year; the heading of the month grid (“2026”) switches to a page of years. The arrows next to the heading turn the page of the current level: a month, a year or a block of years. Choosing a year returns to its months, choosing a month returns to its days, and choosing a day completes the selection. A short zoom anchored at the month or year that connects two levels shows the direction of each change. Every grid is a single tab stop: arrow keys move, Page Up and Page Down turn the page, Enter goes down a level and Escape goes up.',
    trigger: 'Clicking the calendar heading or a month or year cell; in the grid, Enter, Escape, Page Up and Page Down.',
    whyUseful:
      'Month arrows are fine for nearby dates but turn a date of birth into hundreds of clicks. Zooming out reduces that to a handful: in the demo, 14 March 1988 takes eight clicks from December 2026 with twelve years per page, and 466 with arrows that step one month at a time. When only a month is needed, the month level on its own is the natural control.',
    userExperience:
      'The calendar behaves like a map: the view zooms out to show more time and zooms back in where the person points. The current month and year stay marked at every level, as does the selected one, so people keep their bearings.',
    commonlyUsed: ['Date of birth fields in sign-up and identity forms', 'Report and statement month selectors', 'Archive and history filters', 'Calendar components that offer month and year views'],
  },
  technical: {
    animationProperties: ['transform: scale() on the incoming and the outgoing level', 'opacity for the crossfade', 'transform-origin at the month or year cell that connects the two levels'],
    implementationTechniques: [
      'One cursor date drives every level: the day grid shows its month, the month grid its year, the year grid its page of years; changing the level keeps the cursor',
      'Pages of years aligned to multiples of the page size (with twelve: 2016 – 2027), so a year always appears on the same page',
      'Day, month and year grids with role="grid", a roving tabindex, aria-selected on the cells and aria-current="date" on today, the current month and the current year',
      'The outgoing level kept as an inert, aria-hidden copy for the length of the zoom and removed when it ends',
      'Element.animate() for the zoom, cancelled when the next level change starts',
      'A polite live region that announces “Months of 1988”, “Years 1980 to 1991” and the selected date',
      'Dates as integer day numbers in UTC; moving by months or years keeps the day where it exists and clamps it otherwise (31 January + 1 month = 28 February)',
    ],
    suggestedTiming: 'About 200 – 300 ms per level change: long enough to show the direction, short enough not to slow down someone who zooms out twice in a row.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.2, 0, 0, 1) for both layers; the outgoing layer finishes earlier (at about 70 % of the duration) so the two do not compete.',
    performance: [
      'A level has at most 42 cells; re-rendering it on every key press is cheap.',
      'Animate only transform and opacity, never the width, height or font size of the grid.',
      'Remove the outgoing copy when its animation ends, so only one grid stays in the DOM.',
    ],
    accessibility: [
      'Give the heading button a name that says what it does and contains its visible text, for example “December 2026, choose a month”.',
      'Make each grid one tab stop with arrow keys. Page Up and Page Down turn the page, Enter goes down a level and Escape goes up; the day grid follows the APG date picker (Shift + Page Up / Page Down for the year).',
      'After a level change, move focus into the new grid, to the cell that matches the previous position: the same month, the same year.',
      'Announce the level and the visible range in a polite live region, and the selection as a full date.',
      'Mark today, the current month and the current year with aria-current="date" and the selection with aria-selected; the current cell also gets a ring and bold text, so colour is not the only signal.',
      'Give dates outside the allowed range the disabled attribute and keep keyboard focus inside the range.',
    ],
    compatibility: [
      'The native <input type="month"> returns a YYYY-MM value, but MDN describes its support as limited: usable implementations exist in Chromium-based browsers and mobile browsers, and elsewhere it falls back to a text field. A custom month level behaves the same in every browser.',
      'Element.animate() is Baseline “widely available” according to MDN; check for it anyway and swap the levels without animation where it is missing.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Dates that can lie years away: dates of birth, employment start dates, archive months',
      'A month or a year is the actual input (a report month, a fiscal year)',
      'A calendar is already the established input and people need both nearby and distant dates',
    ],
    whenNotToUse: [
      'People know the exact date and can type it faster: offer a segmented date field or a text field as well',
      'Only nearby dates are possible (next week): the day view with month arrows is enough',
      'A card expiry date: two short fields for month and year are faster than any calendar',
    ],
    recommendedBehavior: [
      'Make the heading look clickable (a chevron) and name it by its effect',
      'Keep the cursor date across levels, so zooming out and back in returns to the same place',
      'Mark the current and the selected month and year at every level',
      'Disable dates outside the allowed range instead of hiding them, and disable the arrow that would only lead there',
      'Open a date of birth at the year level, or offer typing, when the typical answer lies decades away',
    ],
    commonMistakes: [
      'A heading that looks like plain text, so people never discover the month and year levels',
      'A year list that scrolls through a century instead of paging, which is slow with a pointer and long for screen readers',
      'Losing the cursor when the level changes, so focus lands on the first cell',
      'Animating the size of the grid, so the panel jumps and the layout shifts',
      'Stepping months with local-time Date arithmetic, which skips or repeats days around daylight saving changes and at the end of a month',
    ],
    mobile: [
      'Make the month and year cells large enough for a finger and keep the heading button within reach of the thumb.',
      'On small screens, consider opening a date of birth at the year level: every level saved is a tap saved.',
    ],
    reducedMotion:
      'With reduced motion the levels swap at once, without scaling. The heading changes and the new level and its range are announced, so the change stays perceivable.',
  },
  useCases: [
    { context: 'Sign-up and identity forms', example: 'Entering a date of birth decades ago in a few clicks.' },
    { context: 'Reporting', example: 'Choosing the month of a statement or report, without a day.' },
    { context: 'Archives', example: 'Jumping to the posts or invoices of a month years ago.' },
  ],
  interpretationNote:
    '“Month and year picker” names both a standalone month picker and the month and year views of a calendar. This entry shows both: the calendar that zooms out to months and years, and (with “Selects: Month”) the month picker that ends at the month level.',
  references: [
    { title: 'Date Picker Dialog example', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/', source: 'WAI-ARIA APG' },
    { title: 'Grid pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/', source: 'WAI-ARIA APG' },
    { title: '<input type="month">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/month', source: 'MDN' },
    { title: 'Intl.DateTimeFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat', source: 'MDN' },
    { title: 'Element: animate() method', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'aria-current', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.3.3: Animation from Interactions', url: 'https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html', source: 'W3C' },
  ],
}

function implementation(config: MonthYearPickerConfig): ImplementationExample[] {
  const { granularity, yearsPerPage, limitPast, zoom, duration } = config
  const monthMode = granularity === 'month'
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A calendar with day, month and year levels, one cursor date for all of them, the APG grid keyboard model, a polite live region and the zoom between levels. Dates are integer day numbers in UTC; today is read from the user’s clock.',
      code: `import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

type Level = 'day' | 'month' | 'year'

const SELECTS: 'day' | 'month' = '${granularity}' // 'month': choosing a month completes the selection
const YEARS_PER_PAGE = ${yearsPerPage}
const YEAR_COLUMNS = ${yearColumns(yearsPerPage)}
const MONTH_COLUMNS = 3
const PAST_ONLY = ${limitPast} // no day, month or year after today
const ZOOM = ${zoom}
const DURATION = ${duration} // ms per level change

/* Dates are integer day numbers (days since 1970-01-01, UTC): no time zone or daylight saving surprises. */
const DAY = 86_400_000
const dayIndex = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m, d) / DAY)
const parts = (i: number) => {
  const date = new Date(i * DAY)
  return { y: date.getUTCFullYear(), m: date.getUTCMonth(), d: date.getUTCDate(), dow: date.getUTCDay() }
}
const daysIn = (y: number, m: number) => parts(dayIndex(y, m + 1, 0)).d
function addMonths(i: number, n: number) {
  const { y, m, d } = parts(i)
  const total = y * 12 + m + n
  const year = Math.floor(total / 12)
  const month = total - year * 12
  return dayIndex(year, month, Math.min(d, daysIn(year, month))) // 31 Jan + 1 month = 28 or 29 Feb
}
const now = new Date()
const TODAY = dayIndex(now.getFullYear(), now.getMonth(), now.getDate()) // the user's calendar date
const MIN = dayIndex(1900, 0, 1)
const clamp = (i: number) => Math.max(MIN, PAST_ONLY ? Math.min(i, TODAY) : i)
const pageStart = (year: number) => Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE
const RANK: Record<Level, number> = { day: 0, month: 1, year: 2 }

const format = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' })
  return (i: number) => formatter.format(new Date(i * DAY))
}
const monthYear = format({ month: 'long', year: 'numeric' })
const monthName = format({ month: 'long' })
const weekdayShort = format({ weekday: 'short' })
const fullDate = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** The page a level shows: a month, a year or a block of years. */
const page = (level: Level, i: number) => (level === 'day' ? parts(i).y * 12 + parts(i).m : level === 'month' ? parts(i).y : pageStart(parts(i).y))

function describe(level: Level, i: number) {
  const start = pageStart(parts(i).y)
  return level === 'day' ? monthYear(i) : level === 'month' ? 'Months of ' + parts(i).y : 'Years ' + start + ' to ' + (start + YEARS_PER_PAGE - 1)
}

/** APG grid keyboard model: the next cursor for a key, or null for keys the grid does not handle. */
function move(level: Level, i: number, key: string, shift: boolean): number | null {
  const { y, m, dow } = parts(i)
  if (level === 'day') {
    const position = (dow + 6) % 7 // weeks start on Monday
    const days: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -position, End: 6 - position }
    if (key in days) return i + days[key]
    if (key === 'PageUp' || key === 'PageDown') return addMonths(i, (key === 'PageUp' ? -1 : 1) * (shift ? 12 : 1))
    return null
  }
  const columns = level === 'month' ? MONTH_COLUMNS : YEAR_COLUMNS
  const unit = level === 'month' ? 1 : 12 // months per cell
  const column = (level === 'month' ? m : y - pageStart(y)) % columns
  const pageSize = level === 'month' ? 12 : 12 * YEARS_PER_PAGE
  const cells: Record<string, number> = {
    ArrowLeft: -unit, ArrowRight: unit, ArrowUp: -columns * unit, ArrowDown: columns * unit,
    Home: -column * unit, End: (columns - 1 - column) * unit, PageUp: -pageSize, PageDown: pageSize,
  }
  return key in cells ? addMonths(i, cells[key]) : null
}

type Cell = { day: number; start: number; text: string; label?: string; current: boolean; selected: boolean } | null

export function MonthYearCalendar({ onSelect }: { onSelect?: (day: number) => void }) {
  const [level, setLevel] = useState<Level>(SELECTS === 'month' ? 'month' : 'day')
  const [cursor, setCursor] = useState(TODAY)
  const [selected, setSelected] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [leaving, setLeaving] = useState<{ level: Level; at: number; out: boolean; origin: string } | null>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const focusGrid = useRef(false)
  const { y } = parts(cursor)

  /** The cell that connects two levels, as a transform-origin: the zoom grows out of it and shrinks into it. */
  function origin(upper: Level, i: number) {
    const { y, m } = parts(i)
    const [index, columns, count] = upper === 'month' ? [m, MONTH_COLUMNS, 12] : [y - pageStart(y), YEAR_COLUMNS, YEARS_PER_PAGE]
    return (((index % columns) + 0.5) / columns) * 100 + '% ' + ((Math.floor(index / columns) + 0.5) / Math.ceil(count / columns)) * 100 + '%'
  }

  function go(next: Level, day: number, focus = true) {
    const at = clamp(day)
    if (next !== level && ZOOM && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const out = RANK[next] > RANK[level]
      setLeaving({ level, at: cursor, out, origin: origin(out ? next : level, at) })
    }
    if (next !== level || page(next, at) !== page(level, cursor)) setMessage(describe(next, at))
    setLevel(next)
    setCursor(at)
    focusGrid.current = focus
  }

  function choose(cellLevel: Level, at: number) {
    if (cellLevel === 'year') return go('month', at)
    if (cellLevel === 'month' && SELECTS === 'day') return go('day', at)
    const day = cellLevel === 'month' ? dayIndex(parts(at).y, parts(at).m, 1) : at
    setSelected(day)
    setMessage('Selected ' + (cellLevel === 'month' ? monthYear(day) : fullDate(day)))
    onSelect?.(day)
  }

  // Zoom: the new level comes in from the far side while the old one moves on and fades (out when going up, in when going down).
  useLayoutEffect(() => {
    const layer = layerRef.current
    const ghost = ghostRef.current
    if (!leaving || !layer || !ghost || typeof layer.animate !== 'function') return setLeaving(null)
    const [from, to] = leaving.out ? ['scale(1.22)', 'scale(0.82)'] : ['scale(0.82)', 'scale(1.22)']
    layer.style.transformOrigin = ghost.style.transformOrigin = leaving.origin
    const easing = 'cubic-bezier(0.2, 0, 0, 1)'
    const enter = layer.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'scale(1)' }], { duration: DURATION, easing, fill: 'backwards' })
    const exit = ghost.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: to }], { duration: DURATION * 0.7, easing, fill: 'forwards' })
    const done = () => setLeaving(null)
    enter.finished.then(done, done)
    return () => {
      enter.cancel()
      exit.cancel()
    }
  }, [leaving])

  // Roving focus: after a level change or a key, focus the cell that holds the cursor.
  useLayoutEffect(() => {
    if (!focusGrid.current) return
    focusGrid.current = false
    layerRef.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus()
  })

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && level !== 'year') {
      event.preventDefault()
      return go(level === 'day' ? 'month' : 'year', cursor)
    }
    const next = move(level, cursor, event.key, event.shiftKey)
    if (next === null) return // Enter and Space activate the focused button natively
    event.preventDefault()
    go(level, next)
  }

  function cellsOf(lvl: Level, at: number): { columns: number; cells: Cell[] } {
    const { y, m, d } = parts(at)
    const today = parts(TODAY)
    const chosen = selected === null ? null : parts(selected)
    if (lvl === 'day') {
      const first = dayIndex(y, m, 1)
      const offset = (parts(first).dow + 6) % 7
      const cells = Array.from({ length: 42 }, (_, i): Cell => {
        const day = first - offset + i
        return parts(day).m === m ? { day, start: day, text: String(parts(day).d), label: fullDate(day), current: day === TODAY, selected: day === selected } : null
      })
      return { columns: 7, cells }
    }
    if (lvl === 'month') {
      const cells = Array.from({ length: 12 }, (_, i): Cell => {
        const day = dayIndex(y, i, Math.min(d, daysIn(y, i)))
        return { day, start: dayIndex(y, i, 1), text: monthName(day), label: monthYear(day), current: y === today.y && i === today.m, selected: chosen?.y === y && chosen.m === i }
      })
      return { columns: MONTH_COLUMNS, cells }
    }
    const cells = Array.from({ length: YEARS_PER_PAGE }, (_, i): Cell => {
      const year = pageStart(y) + i
      return { day: dayIndex(year, m, Math.min(d, daysIn(year, m))), start: dayIndex(year, 0, 1), text: String(year), current: year === today.y, selected: chosen?.y === year }
    })
    return { columns: YEAR_COLUMNS, cells }
  }

  function grid(lvl: Level, at: number, live: boolean) {
    const { columns, cells } = cellsOf(lvl, at)
    const rows = Array.from({ length: cells.length / columns }, (_, r) => cells.slice(r * columns, r * columns + columns))
    const last = (cell: NonNullable<Cell>) => (lvl === 'day' ? cell.start : lvl === 'month' ? addMonths(cell.start, 1) - 1 : addMonths(cell.start, 12) - 1)
    return (
      <div role="grid" aria-label={live ? describe(lvl, at) : undefined} className={'calendar-grid calendar-' + lvl}>
        {lvl === 'day' ? (
          <div role="row" className="calendar-row" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {Array.from({ length: 7 }, (_, i) => (
              <div key={i} role="columnheader" className="calendar-weekday">
                {weekdayShort(dayIndex(2024, 0, 1 + i)) /* 1 January 2024 was a Monday */}
              </div>
            ))}
          </div>
        ) : null}
        {rows.map((row, r) => (
          <div key={r} role="row" className="calendar-row" style={{ gridTemplateColumns: 'repeat(' + columns + ', 1fr)' }}>
            {row.map((cell, c) => (
              <div key={c} role="gridcell" aria-selected={cell ? cell.selected : undefined}>
                {cell ? (
                  <button
                    type="button"
                    tabIndex={live && cell.day === at ? 0 : -1}
                    aria-label={cell.label}
                    aria-current={cell.current ? 'date' : undefined}
                    disabled={(PAST_ONLY && cell.start > TODAY) || last(cell) < MIN}
                    onClick={live ? () => choose(lvl, clamp(cell.day)) : undefined}
                  >
                    {cell.text}
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        ))}
      </div>
    )
  }

  const start = pageStart(y)
  const heading = level === 'day' ? monthYear(cursor) : level === 'month' ? String(y) : start + ' – ' + (start + YEARS_PER_PAGE - 1)
  const unit = level === 'day' ? 'month' : level === 'month' ? 'year' : YEARS_PER_PAGE + ' years'
  const turn = (delta: number) => go(level, addMonths(cursor, delta * (level === 'day' ? 1 : level === 'month' ? 12 : 12 * YEARS_PER_PAGE)), false)

  return (
    <div className="calendar">
      <div className="calendar-header">
        {level === 'year' ? (
          <span className="calendar-heading">{heading}</span>
        ) : (
          <button type="button" className="calendar-heading" aria-label={heading + (level === 'day' ? ', choose a month' : ', choose a year')} onClick={() => go(level === 'day' ? 'month' : 'year', cursor)}>
            {heading} <span aria-hidden="true">▾</span>
          </button>
        )}
        <button type="button" aria-label={'Previous ' + unit} disabled={page(level, cursor) <= page(level, MIN)} onClick={() => turn(-1)}>‹</button>
        <button type="button" aria-label={'Next ' + unit} disabled={PAST_ONLY && page(level, cursor) >= page(level, TODAY)} onClick={() => turn(1)}>›</button>
      </div>
      <div className="calendar-body" onKeyDown={onKeyDown}>
        <div key={level} ref={layerRef} className="calendar-layer">
          {grid(level, cursor, true)}
        </div>
        {leaving ? (
          <div ref={ghostRef} className="calendar-layer" aria-hidden="true" inert>
            {grid(leaving.level, leaving.at, false)}
          </div>
        ) : null}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {message}
      </div>
    </div>
  )
}`,
      notes: [
        'Show the selected value outside the calendar as text as well (“14 March 1988”) and keep the calendar in a dialog or popover when it opens from a field.',
        monthMode
          ? 'In this configuration choosing a month completes the selection; the selected value is the first day of that month (store it as YYYY-MM).'
          : 'To open a date of birth closer to the answer, start the calendar at the year level: useState<Level>(\'year\').',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The fixed body that both layers share during the zoom, the grids, and the marks for today, the current month and year, and the selection.',
      code: `.calendar { width: 296px; padding: 12px; border-radius: 16px; background: var(--popover); box-shadow: 0 4px 12px rgb(0 0 0 / 0.08); }
.calendar-header { display: flex; align-items: center; gap: 4px; height: 36px; margin-bottom: 8px; }
.calendar-heading { margin-right: auto; font-weight: 600; }
.calendar-header button { min-width: 32px; height: 32px; border-radius: 8px; }

/* Both levels sit in the same box during the zoom; the box never changes size. */
.calendar-body { position: relative; height: 256px; margin: 0 -4px; overflow: hidden; }
.calendar-layer { position: absolute; inset: 4px; }

.calendar-grid { display: flex; flex-direction: column; gap: 4px; height: 100%; }
.calendar-row { display: grid; flex: 1; gap: 4px; min-height: 0; }
.calendar-weekday { flex: none; text-align: center; font-size: 11px; color: var(--muted-foreground); }
.calendar-day .calendar-row:first-child { flex: 0 0 24px; }
[role='gridcell'] { display: flex; align-items: center; justify-content: center; }
[role='gridcell'] button { height: 100%; max-height: 40px; width: 100%; border-radius: 999px; }
.calendar-day [role='gridcell'] button { width: auto; aspect-ratio: 1; max-height: 36px; }

[role='gridcell'] button[aria-current='date'] { font-weight: 600; box-shadow: inset 0 0 0 1px var(--accent); }
[role='gridcell'][aria-selected='true'] button { background: var(--primary); color: var(--primary-foreground); }
[role='gridcell'] button:disabled { opacity: 0.35; }
[role='gridcell'] button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }

.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`,
    },
    {
      id: 'html',
      label: 'Native month input',
      language: 'html',
      explanation: monthMode
        ? 'For a month on its own, the native month input is the simplest start where browsers support it; it falls back to a text field elsewhere, so validate the YYYY-MM format.'
        : 'The native month input as a simple start for the month level; for a full date of birth a text or segmented field is the native alternative.',
      code: `<label for="report-month">Report month</label>
<input id="report-month" type="month" min="1900-01" pattern="[0-9]{4}-[0-9]{2}" />
<script>
  const input = document.getElementById('report-month')${
    limitPast
      ? `
  // Past months only: the latest month is the current one.
  const now = new Date()
  input.max = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')`
      : ''
  }
  input.addEventListener('change', () => console.log(input.value)) // "2019-03"
</script>`,
    },
  ]
}

function prompt(config: MonthYearPickerConfig): string {
  const monthMode = config.granularity === 'month'
  return `Build a month and year picker in React and TypeScript: a calendar that zooms out from days to months to years.

Levels: ${monthMode ? 'this is a month picker, so there is no day level. It opens at the twelve months of the current year; choosing a month completes the selection (store it as YYYY-MM).' : 'the day view shows one month (weeks start on Monday). Its heading ("December 2026") is a button that opens a grid of the twelve months of that year.'} The heading of the month grid ("2026") opens a page of ${config.yearsPerPage} years, aligned to multiples of ${config.yearsPerPage} (for example ${Math.floor(2026 / config.yearsPerPage) * config.yearsPerPage} – ${Math.floor(2026 / config.yearsPerPage) * config.yearsPerPage + config.yearsPerPage - 1}). Choosing a year returns to its months${monthMode ? '' : ', choosing a month returns to its days, and choosing a day selects it'}. Arrow buttons beside the heading turn the page of the current level: ${monthMode ? '' : 'a month, '}a year, or ${config.yearsPerPage} years. Give the heading a chevron and a name that says what it does ("December 2026, choose a month").

Keep one cursor date for all levels: the month grid shows the cursor's year, the year grid its page, and changing the level keeps the cursor, so zooming out and back in returns to the same place. Mark today, the current month and the current year with aria-current="date" and a ring, and the selected day, month and year with aria-selected and a filled background at every level.${config.limitPast ? ' Only the past is allowed (a date of birth): days, months and years after today are disabled, the next arrow is disabled on the current page, and keyboard focus never moves past today.' : ' Future dates are allowed.'} The earliest date is 1 January 1900.

Keyboard: every grid (role="grid") is a single tab stop with a roving tabindex. Arrow keys move by cell and row (by day and week in the day grid) and continue onto the next page at the edges; Home and End go to the ends of the row (the week); Page Up and Page Down turn the page (a month in the day grid, with Shift a year; a year in the month grid; ${config.yearsPerPage} years in the year grid); Enter goes down a level (or selects); Escape goes up a level. After every level change, move focus to the cursor's cell in the new grid. Announce the level and visible range ("Months of 1988", "Years 1980 to 1991") and the selection ("Selected Monday, 14 March 1988") in a polite live region.

Motion: ${config.zoom ? `a ${config.duration} ms zoom between levels with transform and opacity only, using Element.animate() and cubic-bezier(0.2, 0, 0, 1). Going up, the new level scales down from 1.22 to 1 while the old one shrinks to 0.82 and fades; going down, the reverse. Anchor both at the cell of the month or year that connects the two levels (transform-origin), keep the outgoing level as an inert, aria-hidden copy during the animation in a fixed-size box with overflow hidden, and cancel the animation when the next change starts. With prefers-reduced-motion: reduce, swap the levels at once.` : 'no zoom in this configuration: the levels swap at once (also with prefers-reduced-motion).'}

Dates are integer day numbers in UTC; use Intl.DateTimeFormat with timeZone: 'UTC' for month names and labels and the user's clock only to find today. Show the selected value as text next to the calendar.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<MonthYearPickerConfig>)
