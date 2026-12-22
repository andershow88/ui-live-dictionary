import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { CalendarHeatmapConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A calendar heatmap shows one value per day as a grid of small cells: columns are weeks, rows are weekdays, and each cell is tinted in a few steps by its value. It is best known as the contribution graph on code-hosting profiles and suits any count that happens on days: commits, workouts, orders, support tickets.',
    howItWorks:
      'The range (for example the last six months up to today) is split into week columns that start on the chosen weekday, so the first and last columns are only partly filled. Each value maps to a step: days without activity get the empty tint, and active days are divided into equal intervals up to the largest value of the range. The tints mix one token colour with the surface, so the steps differ in lightness in light and dark themes. Month labels sit above the weeks they mostly cover, weekday labels beside the rows, and a legend runs from less to more. Hovering or focusing a cell shows a tooltip with the exact value and date; choosing a cell filters the list below.',
    trigger: 'Pointer movement over the cells, the arrow keys while the grid has focus, and a click or Enter to choose a day.',
    whyUseful:
      'Hundreds of days fit into a small area, and patterns that a list of totals or a line chart hides become visible: the weekly rhythm, streaks, holidays and unusual peaks. The exact numbers stay one hover or one key press away.',
    userExperience:
      'At first sight the grid reads as a texture: busy weeks are dense, weekends and holidays pale. Moving over it reveals each day’s count and date without leaving the view. With the keyboard, the arrow keys walk through days and weeks, a focus ring and the tooltip follow, and a screen reader reads the name of the active day.',
    commonlyUsed: ['Contribution graphs on code-hosting profiles', 'Habit and fitness trackers', 'Support and incident dashboards', 'Orders or sign-ups per day in analytics'],
  },
  technical: {
    animationProperties: ['opacity for the staggered entrance, week by week', 'transform for the tooltip and the focus ring moving between cells'],
    implementationTechniques: [
      'Days as integer day numbers in UTC (Date.UTC() divided by 86 400 000), so weeks and months never shift with time zones or daylight saving time',
      'A <table role="grid">: one row per weekday with a row header, month names as column headers spanning their weeks, one gridcell per day',
      'aria-activedescendant on the focused grid points at the active cell, so the grid is a single tab stop and the cells need no tabindex',
      'Steps from equal intervals over the range: step = ceil(value × steps ÷ maximum), with zero kept as its own step',
      'Tints from one token colour with color-mix(in oklab, …) towards the surface, and towards the foreground for the strongest steps',
      'One tooltip and a few ring overlays positioned from the active cell, so hover and focus never re-render the cells',
    ],
    suggestedTiming:
      'Show the tooltip and the hover outline immediately; let the tooltip glide between neighbouring cells in about 90 ms. Keep an entrance stagger short: about 20–25 ms per week and 260 ms per cell, at most about one second in total.',
    suggestedEasing: 'ease-out for the entrance fade and the tooltip glide; no easing for the hover outline.',
    performance: [
      'A year is about 370 cells: render them once per data or configuration change and keep hover state outside the cell components.',
      'Derive the step of a cell while rendering instead of storing it.',
      'Use one tooltip element for the whole grid instead of one per cell.',
    ],
    accessibility: [
      'Give every cell an accessible name with value and date (“4 commits on Friday, 18 December 2026”), so the colour is never the only carrier of the value.',
      'Make the grid one tab stop with aria-activedescendant (as here) or a roving tabindex. Up and Down move by day, Left and Right by week, Home and End to the first and last day of the week, Page Up and Page Down by four weeks, Ctrl + Home and Ctrl + End to the first and last day of the range.',
      'Draw a visible focus ring on the active cell while the grid has keyboard focus, and show the tooltip there as well.',
      'Let Escape hide the tooltip without moving the pointer or the focus, as WCAG 1.4.13 Content on Hover or Focus asks for content that appears on hover or focus.',
      'Choose tints whose lightness differs clearly from step to step in both themes, and give each legend step a text equivalent (“4–7 commits”).',
      'When choosing a day changes content elsewhere, announce it in a polite live region.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'A count per day over weeks or months, where the rhythm matters more than single exact values',
      'Showing consistency, streaks or gaps at a glance',
      'Dashboards and profiles with little room for a long time series',
    ],
    whenNotToUse: [
      'Exact comparisons between days (use a bar chart or a table)',
      'Data with both positive and negative values, which needs a diverging scale rather than steps of one colour',
      'A range of only a few days, where a list is clearer',
    ],
    recommendedBehavior: [
      'Label the data for what it is and show the total next to the grid',
      'Start the week on the weekday your users expect',
      'Keep the empty tint clearly distinct from the lightest step',
      'Put the legend from less to more next to the grid',
      'When the grid is wider than its container, start scrolled to the newest weeks',
    ],
    commonMistakes: [
      'Encoding the value in colour only, without accessible names, a tooltip or a list',
      'Too many steps that look alike, especially in dark mode',
      'Local-time Date arithmetic, which moves days across weeks around daylight saving changes',
      'Making every cell a tab stop, so keyboard users must press Tab hundreds of times',
      'Scaling the steps to one outlier, so almost every day falls into the lightest tint',
    ],
    mobile: [
      'Let the grid scroll horizontally and start at the newest week instead of shrinking the cells below a readable size.',
      'Cells are small targets: choose a day on tap and show its details below the grid, where there is room for exact values.',
    ],
    reducedMotion:
      'The cells appear at once instead of fading in week by week, and the tooltip and the focus ring jump between cells without gliding. The values, the tooltip and the focus ring themselves are unchanged.',
  },
  useCases: [
    { context: 'Developer tools', example: 'Commits or deployments per day on a repository page.' },
    { context: 'Health and habits', example: 'Workouts or completed habits per day over a year.' },
    { context: 'Operations', example: 'Support tickets or incidents per day, with quiet stretches and peaks visible at once.' },
  ],
  references: [
    { title: 'Grid (Interactive Tabular Data and Layout Containers) Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/', source: 'WAI-ARIA APG' },
    { title: 'Developing a Keyboard Interface', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'aria-activedescendant', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant', source: 'MDN' },
    { title: 'color-mix()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix', source: 'MDN' },
    { title: 'Intl.DateTimeFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat', source: 'MDN' },
    { title: 'Understanding Success Criterion 1.4.1: Use of Color', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html', source: 'W3C' },
    { title: 'Understanding Success Criterion 1.4.13: Content on Hover or Focus', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html', source: 'W3C' },
  ],
}

/** The tints of the steps, the same formula as the demonstration. */
function tints(levels: number) {
  const steps = ['color-mix(in oklab, var(--foreground) 7%, var(--card))']
  for (let step = 1; step <= levels; step++) {
    const strength = 0.4 + (0.9 * (step - 1)) / (levels - 1)
    steps.push(
      strength <= 1
        ? `color-mix(in oklab, var(--chart-1) ${Math.round(strength * 100)}%, var(--card))`
        : `color-mix(in oklab, var(--chart-1), var(--foreground) ${Math.round((strength - 1) * 100)}%)`,
    )
  }
  return steps
}

function implementation(config: CalendarHeatmapConfig): ImplementationExample[] {
  const { range, levels, weekStart, weekdayLabels, cellShape, stagger } = config
  const radius = cellShape === 'square' ? 0 : 3
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A complete heatmap component: week columns from integer UTC day numbers, stepped tints from design tokens, accessible names, a single tab stop with aria-activedescendant, a tooltip for hover and focus, and a selected day reported to the parent.',
      code: `import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

/** Values per day, keyed by ISO date: { '2026-12-18': 4 }. Missing days count as 0. */
export type DailyCounts = Record<string, number>

const MONTHS = ${range}            // range: the last ${range} months up to today
const STEPS = ${levels}             // tinted steps for active days
const WEEK_START = '${weekStart}' as 'monday' | 'sunday'
const WEEKDAY_LABELS = ${weekdayLabels}
const STAGGER = ${stagger}          // fade the cells in week by week on mount
const CELL = 14             // px
const GAP = 3               // px
const RADIUS = ${radius}             // px (${cellShape})
const LABEL_W = WEEKDAY_LABELS ? 30 : 0
const HEAD_H = 18

/** Empty tint first, then one tint per step: one token colour mixed with the surface (and the foreground at the top). */
const TINTS = [
${tints(levels).map((tint) => `  '${tint}',`).join('\n')}
]

const DAY = 86_400_000
const utc = (day: number) => new Date(day * DAY)
const iso = (day: number) => utc(day).toISOString().slice(0, 10)
/** Today as a day number, from the local calendar date. */
const today = () => {
  const now = new Date()
  return Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY)
}
/** 0 for the first day of the week, 6 for the last. */
const position = (day: number) => (utc(day).getUTCDay() - (WEEK_START === 'monday' ? 1 : 0) + 7) % 7
/** The same day of the month, months away, clamped to the length of the target month. */
function addMonths(day: number, delta: number) {
  const d = utc(day)
  const last = utc(Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + delta + 1, 0) / DAY)).getUTCDate()
  return Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + delta, Math.min(d.getUTCDate(), last)) / DAY)
}

const longDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const shortDate = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const monthName = new Intl.DateTimeFormat(undefined, { month: 'short', timeZone: 'UTC' })
const weekdayShort = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' })
const weekdayLong = new Intl.DateTimeFormat(undefined, { weekday: 'long', timeZone: 'UTC' })

/** 0 without activity, otherwise 1…STEPS in equal intervals up to the largest value. */
export const stepOf = (value: number, max: number) => (value <= 0 ? 0 : Math.min(STEPS, Math.ceil((value * STEPS) / Math.max(max, STEPS))))

type Props = {
  counts: DailyCounts
  unit: { one: string; other: string } // { one: 'commit', other: 'commits' }
  onSelect?: (isoDate: string) => void
}

export function CalendarHeatmap({ counts, unit, onSelect }: Props) {
  const id = useId()
  const tableRef = useRef<HTMLTableElement>(null)
  const end = useMemo(today, [])
  const start = addMonths(end, -MONTHS) + 1
  const first = start - position(start)
  const columns = Array.from({ length: (end - position(end) - first) / 7 + 1 }, (_, i) => first + i * 7)
  const valueOf = (day: number) => counts[iso(day)] ?? 0
  let max = 0
  let total = 0
  for (let day = start; day <= end; day++) {
    max = Math.max(max, valueOf(day))
    total += valueOf(day)
  }
  const noun = (n: number) => (n === 1 ? unit.one : unit.other)
  const label = (day: number) => \`\${valueOf(day)} \${noun(valueOf(day))} on \${longDate.format(utc(day))}\`

  const [active, setActive] = useState(end)
  const [selected, setSelected] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const tip = hover ?? (keyboard && !dismissed ? active : null)

  // Entrance: opacity only, skipped with reduced motion.
  useEffect(() => {
    if (!STAGGER || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    tableRef.current?.querySelectorAll<HTMLElement>('[data-col]').forEach((cell) => {
      cell.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: Number(cell.dataset.col) * Math.min(26, 900 / columns.length), easing: 'ease-out', fill: 'backwards' })
    })
  }, [columns.length])

  function choose(day: number) {
    setSelected(day)
    setActive(day)
    onSelect?.(iso(day))
  }

  function onKeyDown(event: KeyboardEvent) {
    const pos = position(active)
    const inRange = (day: number) => (day >= start && day <= end ? day : active)
    const clamp = (day: number) => Math.min(end, Math.max(start, day))
    const ctrl = event.ctrlKey || event.metaKey
    let next = active
    switch (event.key) {
      case 'ArrowUp': next = pos === 0 ? active : inRange(active - 1); break
      case 'ArrowDown': next = pos === 6 ? active : inRange(active + 1); break
      case 'ArrowLeft': next = inRange(active - 7); break
      case 'ArrowRight': next = inRange(active + 7); break
      case 'Home': next = ctrl ? start : clamp(active - pos); break
      case 'End': next = ctrl ? end : clamp(active + 6 - pos); break
      case 'PageUp': next = active - 7 * Math.min(4, Math.floor((active - start) / 7)); break
      case 'PageDown': next = active + 7 * Math.min(4, Math.floor((end - active) / 7)); break
      case 'Enter':
      case ' ': event.preventDefault(); choose(active); return
      case 'Escape': setDismissed(true); return // WCAG 1.4.13: dismiss without moving focus
      default: return
    }
    event.preventDefault()
    setKeyboard(true)
    setDismissed(false)
    setActive(next)
  }

  // Month labels: a column belongs to the month of its middle day.
  const spans: Array<{ day: number; span: number }> = []
  for (const column of columns) {
    const last = spans[spans.length - 1]
    if (last && utc(last.day).getUTCMonth() === utc(column + 3).getUTCMonth()) last.span++
    else spans.push({ day: column + 3, span: 1 })
  }

  // Tooltip position from the cell's column and row (fixed cell size); above the cell, below it in the top rows.
  const tipStyle = tip === null ? undefined : (() => {
    const column = columns.findIndex((c) => tip >= c && tip < c + 7)
    const row = position(tip)
    const x = 2 * GAP + LABEL_W + column * (CELL + GAP) + CELL / 2
    const y = 2 * GAP + HEAD_H + row * (CELL + GAP)
    const width = LABEL_W + columns.length * (CELL + GAP) + 2 * GAP
    return { left: Math.min(Math.max(x, 70), width - 70), top: row < 3 ? y + CELL + 6 : y - 6, transform: \`translate(-50%, \${row < 3 ? '0' : '-100%'})\` }
  })()

  return (
    <figure className="heatmap">
      <figcaption><strong>{total.toLocaleString()}</strong> {noun(total)} in the last {MONTHS} months</figcaption>
      <div className="heatmap-scroll">
        <div style={{ position: 'relative', width: 'max-content' }}>
          <table
            ref={tableRef}
            role="grid"
            aria-label={\`\${unit.other} per day\`}
            aria-readonly="true"
            aria-activedescendant={\`\${id}-\${active}\`}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerDown={() => setKeyboard(false)}
            onFocus={(event) => setKeyboard(event.currentTarget.matches(':focus-visible'))}
            onBlur={() => setKeyboard(false)}
            onPointerLeave={() => setHover(null)}
            style={{ borderCollapse: 'separate', borderSpacing: GAP, outline: 'none' }}
          >
            <thead>
              <tr style={{ height: HEAD_H }}>
                <td style={{ width: LABEL_W, padding: 0 }} />
                {spans.map((span) => (
                  <th key={span.day} scope="col" colSpan={span.span} className="heatmap-month">
                    <span aria-hidden="true">{span.span >= 2 ? monthName.format(utc(span.day)) : ''}</span>
                    <span className="sr-only">{new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(span.day))}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 7 }, (_, row) => {
                const weekday = utc(columns[0] + row)
                const showLabel = WEEKDAY_LABELS && weekday.getUTCDay() % 2 === 1 // Mon, Wed, Fri
                return (
                  <tr key={row}>
                    <th scope="row" className="heatmap-weekday" style={{ width: LABEL_W }}>
                      {showLabel ? <span aria-hidden="true">{weekdayShort.format(weekday)}</span> : null}
                      <span className="sr-only">{weekdayLong.format(weekday)}</span>
                    </th>
                    {columns.map((column, col) => {
                      const day = column + row
                      if (day < start || day > end) return <td key={column} aria-hidden="true" style={{ width: CELL, height: CELL, padding: 0 }} />
                      return (
                        <td
                          key={column}
                          id={\`\${id}-\${day}\`}
                          role="gridcell"
                          aria-label={label(day)}
                          aria-selected={day === selected}
                          data-col={col}
                          onPointerEnter={() => setHover(day)}
                          onClick={() => choose(day)}
                          style={{
                            width: CELL,
                            height: CELL,
                            padding: 0,
                            borderRadius: RADIUS,
                            background: TINTS[stepOf(valueOf(day), max)],
                            outline: keyboard && day === active ? '2px solid var(--focus)' : day === selected ? '2px solid var(--foreground)' : undefined,
                            outlineOffset: 2,
                          }}
                        />
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
          {tip !== null ? (
            <div className="heatmap-tooltip" aria-hidden="true" style={tipStyle}>
              <strong>{valueOf(tip)} {noun(valueOf(tip))}</strong>
              <span>{shortDate.format(utc(tip))}</span>
            </div>
          ) : null}
        </div>
      </div>
      <div className="heatmap-legend" role="group" aria-label="Colour scale">
        Less
        {TINTS.map((tint, step) => (
          <span key={tint} style={{ width: 11, height: 11, borderRadius: RADIUS, background: tint }}>
            <span className="sr-only">{step === 0 ? \`No \${unit.other}\` : \`Step \${step} of \${STEPS}\`}</span>
          </span>
        ))}
        More
      </div>
    </figure>
  )
}

/* CSS
.heatmap-scroll { overflow-x: auto; }                     scroll sideways instead of shrinking the cells
.heatmap-month { position: relative; padding: 0; font-weight: 400; text-align: start; }
.heatmap-month > span[aria-hidden] { position: absolute; bottom: 2px; left: 0; white-space: nowrap; font-size: 11px; color: var(--muted-foreground); }
.heatmap-weekday { padding: 0; font-weight: 400; text-align: start; font-size: 11px; color: var(--muted-foreground); }
.heatmap-tooltip { position: absolute; pointer-events: none; white-space: nowrap; padding: 6px 10px; border-radius: 8px;
  background: var(--popover); color: var(--popover-foreground); box-shadow: 0 8px 24px rgb(0 0 0 / 0.12); }
.heatmap-tooltip > span { display: block; color: var(--muted-foreground); font-size: 12px; }
.heatmap-legend { display: flex; align-items: center; justify-content: flex-end; gap: 4px; font-size: 11px; color: var(--muted-foreground); }
*/`,
      notes: [
        'Scroll the .heatmap-scroll container to its end on mount (scrollLeft = scrollWidth) when the grid is wider than its container, so the newest weeks are visible.',
        'Replace the Step labels of the legend with the value ranges of your data (for example “4–7 commits”) when the ranges are meaningful to readers.',
      ],
    },
  ]
}

function prompt(config: CalendarHeatmapConfig): string {
  const { range, levels, weekStart, weekdayLabels, cellShape, stagger } = config
  return `Build a calendar heatmap (contribution graph) in React and TypeScript that shows commits per day for the last ${range} months up to today.

Layout: weeks as columns and weekdays as rows; every week column starts on ${weekStart === 'monday' ? 'Monday' : 'Sunday'}, so the first and the last column are only partly filled. ${cellShape === 'square' ? 'Square cells with sharp corners' : 'Square cells with slightly rounded corners'} with a gap of about 3 px. Month names above the weeks they mostly cover (a column belongs to the month of its middle day; hide a label whose month spans fewer than two columns). ${weekdayLabels ? 'Weekday labels Mon, Wed and Fri beside the rows; the other rows keep their full name for screen readers only.' : 'No visible weekday labels; every row header still has the full weekday name for screen readers.'} Above the grid a title and a summary line with the total ("511 commits in the last ${range} months · 119 active days"); below it a legend "Less ▢▢▢ More" with a text equivalent for each step. Label sample data as sample data.

Data and colour: compute dates as integer day numbers in UTC (Date.UTC / 86 400 000), never with local-time arithmetic. Map each value to a step: 0 is its own empty step; active days get ${levels} steps in equal intervals up to the largest value of the range (step = ceil(value × ${levels} ÷ max)). Build the tints from one design token with color-mix(in oklab, var(--chart-1) N%, var(--card)), going past the full colour towards var(--foreground) for the strongest step, so the lightness of neighbouring steps differs clearly in light and dark themes. The empty step is a faint mix of the foreground into the surface.

Interaction: a single tooltip inside the component shows the exact value first and the date second ("4 commits", "Fri, 18 Dec 2026") for the cell under the pointer or the active cell while the grid has keyboard focus; it sits above the cell, flips below near the top edge and stays inside the component. Clicking a cell or pressing Enter or Space chooses the day: show its commits in a list below the grid and announce "Commits of Friday, 18 December 2026 listed below" in a polite live region. Escape hides the tooltip.

Accessibility: render a <table role="grid" aria-readonly="true" tabIndex={0}> with row headers for the weekdays and column headers for the months. The grid is one tab stop: aria-activedescendant points at the active gridcell. Up and Down move by day, Left and Right by week (never leaving the range), Home and End to the first and last day of the week, Page Up and Page Down by up to four weeks in the same row, Ctrl + Home and Ctrl + End to the first and last day. Every day cell has an aria-label with value and date ("4 commits on Friday, 18 December 2026"), the chosen day has aria-selected="true", and the active cell shows a 2 px focus ring in the focus colour while the grid has keyboard focus.

Motion: ${stagger ? 'on first display fade the cells in week by week (opacity only, about 260 ms per cell, the whole entrance under one second); ' : 'no entrance animation; '}the tooltip glides between neighbouring cells in about 90 ms. With prefers-reduced-motion, show everything at once and let the tooltip jump.

Responsive: when the grid is wider than its container, scroll it horizontally inside its own container and start scrolled to the newest week instead of shrinking the cells below about 10 px.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<CalendarHeatmapConfig>)
