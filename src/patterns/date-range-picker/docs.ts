import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { DateRangePickerConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A date range picker lets people choose a start and an end date on one or two calendar months. It is used for bookings, reports and filters where a period matters more than a single day.',
    howItWorks:
      'The first click (or Enter) sets the start date. While the end date is still open, hovering or moving the keyboard focus previews the range, and the second click sets the end date. Selecting a date before the start restarts the range. Quick presets such as “Last 7 days” or “This month” set both dates in one action. The calendar is a grid: one tab stop with a roving tabindex, arrow keys move by day and week, Home and End jump to the start and end of the week, Page Up and Page Down change the month (with Shift, the year). Apply commits the range to the field.',
    trigger: 'Activating the date field, then clicking or using the keyboard in the calendar grid.',
    whyUseful:
      'A visual range with a live preview shows what will be selected before committing, helps spot mistakes such as a wrong month, and is much faster than typing two dates.',
    userExperience:
      'The panel opens next to the field with the current period shown. The pointer paints a preview band between the start and the hovered day; the second click completes it and a plain-language summary confirms the choice.',
    commonlyUsed: ['Hotel and flight booking', 'Analytics and reporting dashboards', 'Calendar and scheduling filters', 'Invoice and export date filters'],
  },
  technical: {
    animationProperties: ['opacity and transform: translateY() for the panel', 'background-color of the range band'],
    implementationTechniques: [
      'A table with role="grid", column headers with abbr, and day buttons inside role="gridcell"',
      'Roving tabindex: only the focused day has tabindex="0"; arrow keys move focus programmatically',
      'Dates handled as integer day numbers in UTC so rendering never depends on the user’s time zone or daylight saving time',
      'A range band drawn per cell: start cell right half, end cell left half, inside cells full width',
      'A polite live region and a status line that announce “Selected range: 4 – 11 January 2027”',
      'Presets implemented as plain buttons that set both dates',
    ],
    suggestedTiming: 'Open the panel in about 150–200 ms; preview updates must be immediate (no transition on the hovered day).',
    suggestedEasing: 'ease-out for the panel; no easing for the preview.',
    performance: [
      'Two months are at most about 84 cells; re-rendering them on hover is cheap, but memoise the cells if you add events or prices.',
      'Keep the preview state to a single number (the hovered day) and derive the band from it.',
      'Avoid heavy date libraries for the grid itself; day arithmetic is simple when dates are integers.',
    ],
    accessibility: [
      'Follow the APG date picker pattern: the grid is a single tab stop; arrow keys, Home, End, Page Up and Page Down navigate; Enter or Space select; Escape closes and returns focus to the field.',
      'Give each day a full accessible name (weekday, month, day, year) and mention the range role (“start of selected range”).',
      'Announce the result (“Selected range: 4 – 11 January 2027”) in a polite live region and show it as text.',
      'Do not rely on colour alone: endpoints use a filled circle and the range also appears as text.',
      'For modal use, trap focus and set aria-modal as in the APG dialog; this demo is non-modal and stays inside its canvas.',
    ],
    compatibility: [
      'The native <input type="date"> is the right default for a single date, but it has no range selection, presets or preview; two native inputs are the usual baseline.',
      'For real products render the panel in the top layer (the Popover API or a <dialog>) so it is never clipped by overflow: hidden ancestors; this demo keeps it inside its canvas on purpose.',
    ],
  },
  bestPractices: {
    whenToUse: ['The period itself is the input (bookings, reports, filters)', 'Users benefit from seeing neighbouring days and weekdays', 'Common ranges can be offered as presets'],
    whenNotToUse: ['A single known date, such as a birthday (use a native date input or three fields)', 'Dates far in the past or future where typing is faster', 'Very small screens without a full-screen sheet alternative'],
    recommendedBehavior: [
      'Show the preview between the start and the hovered or focused day',
      'Let a date before the start restart the range instead of failing',
      'Offer presets for the most common periods and mark the active one',
      'Show the selected range as text as well as in the grid',
      'Return focus to the field when the panel closes',
    ],
    commonMistakes: [
      'Using local-time Date objects for day arithmetic, which breaks around daylight saving changes',
      'Making every day a tab stop, so keyboard users must press Tab dozens of times',
      'Showing the preview only for the mouse and not for keyboard focus',
      'Forgetting the weekday header or the month in the accessible names',
      'Closing the panel after the first click so users cannot fix the end date',
    ],
    mobile: ['Use a full-screen or bottom-sheet calendar with larger cells and one month at a time.', 'Keep presets above the grid and Apply within thumb reach.'],
    reducedMotion: 'The panel appears with a short opacity change and no slide, and the range band changes instantly. The selected range is always also shown as text.',
  },
  useCases: [
    { context: 'Analytics', example: 'Choosing the reporting period for a store dashboard.' },
    { context: 'Travel', example: 'Selecting check-in and check-out dates on two adjacent months.' },
    { context: 'Finance', example: 'Filtering invoices or transactions by date range.' },
  ],
  references: [
    { title: 'Date Picker Dialog example', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/', source: 'WAI-ARIA APG' },
    { title: 'Grid pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/', source: 'WAI-ARIA APG' },
    { title: 'Popover API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

function implementation(config: DateRangePickerConfig): ImplementationExample[] {
  const { weekStart, visibleMonths, previewHover, showPresets } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'Range selection logic and a keyboard-navigable grid. Dates are integer day numbers (UTC) so rendering is deterministic.',
      code: `import { useState } from 'react'

const DAY = 86_400_000
const WEEK_START = '${weekStart}' as 'monday' | 'sunday'
const MONTHS_VISIBLE = ${visibleMonths}
const PREVIEW = ${previewHover}
const SHOW_PRESETS = ${showPresets}

const dayIndex = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m, d) / DAY)
const parts = (i: number) => { const t = new Date(i * DAY); return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), dow: t.getUTCDay() } }

export function useRange() {
  const [start, setStart] = useState<number | null>(null)
  const [end, setEnd] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)

  function pick(day: number) {
    if (start === null || end !== null || day < start) { setStart(day); setEnd(null); setHover(day) }  // first click or restart
    else setEnd(day)                                                                                  // second click
  }

  const previewEnd = end === null && start !== null && PREVIEW ? hover : null
  const lo = start === null ? null : Math.min(start, end ?? previewEnd ?? start)
  const hi = start === null ? null : Math.max(start, end ?? previewEnd ?? start)
  return { start, end, lo, hi, pick, setHover, preset: (a: number, b: number) => { setStart(a); setEnd(b) } }
}

/** APG date picker keyboard model for a focused day. */
export function nextFocus(key: string, day: number, shift: boolean): number | null {
  const { dow } = parts(day)
  const pos = (dow - (WEEK_START === 'monday' ? 1 : 0) + 7) % 7
  switch (key) {
    case 'ArrowRight': return day + 1
    case 'ArrowLeft': return day - 1
    case 'ArrowDown': return day + 7
    case 'ArrowUp': return day - 7
    case 'Home': return day - pos
    case 'End': return day + (6 - pos)
    case 'PageDown': return addMonths(day, shift ? 12 : 1)
    case 'PageUp': return addMonths(day, shift ? -12 : -1)
    default: return null
  }
}

function addMonths(day: number, n: number) {
  const { y, m, d } = parts(day)
  const t = y * 12 + m + n
  const year = Math.floor(t / 12), month = ((t % 12) + 12) % 12
  const last = parts(dayIndex(year, month + 1, 0)).d
  return dayIndex(year, month, Math.min(d, last))
}

// In the grid: <table role="grid" aria-labelledby="month-heading">, <th scope="col" abbr="Monday">Mo</th>,
// and in each cell <td role="gridcell" aria-selected={inRange}><button tabIndex={day === focused ? 0 : -1}
// aria-label="Monday, January 4, 2027, start of selected range" onKeyDown={...} /></td>.
// Show ${visibleMonths} month${visibleMonths > 1 ? 's' : ''}${showPresets ? ' and a row of preset buttons ("Last 7 days", "This month")' : ''}.`,
      notes: ['Format the summary with Intl.DateTimeFormat in production, for example formatRange(), and announce it in a polite live region.', 'Render the panel with the Popover API or a <dialog> in a real product so that it is not clipped by ancestors.'],
    },
    {
      id: 'html',
      label: 'Native baseline',
      language: 'html',
      explanation: 'The simplest accessible start: two native date inputs. Use the min attribute so the end cannot precede the start.',
      code: `<label>Start date <input type="date" id="start" /></label>
<label>End date <input type="date" id="end" /></label>
<script>
  const start = document.getElementById('start')
  const end = document.getElementById('end')
  start.addEventListener('change', () => { end.min = start.value })
</script>`,
    },
  ]
}

function prompt(config: DateRangePickerConfig): string {
  return `Build a date range picker for an analytics dashboard in React and TypeScript.

Treat 18 December 2026 as "today" so the demo is deterministic. A button labelled "Report period" shows the applied range (for example "12 Dec – 18 Dec 2026") and opens a non-modal dialog panel (role="dialog", aria-expanded and aria-controls on the button). Keep the panel inside its container (no portal, no fixed positioning).

Calendar: show ${config.visibleMonths} month${config.visibleMonths > 1 ? 's side by side' : ''} with Previous and Next month buttons, weeks starting on ${config.weekStart === 'monday' ? 'Monday' : 'Sunday'}. Implement the grid as a table with role="grid", column headers with abbr, and a button inside each role="gridcell". Dates are integer UTC day numbers; never use local-time arithmetic.

Selection: the first click or Enter sets the start. ${config.previewHover ? 'While the end is open, hovering (and keyboard focus) paints a preview band from the start to that day.' : 'There is no hover preview in this configuration.'} The second click sets the end; clicking a date before the start restarts the range. Endpoints are filled circles, days in between get a continuous band. Every day has an accessible name like "Monday, January 4, 2027, start of selected range". Show "Selected range: 4 – 11 January 2027 · 8 days" as text and announce it in a polite live region.

${config.showPresets ? 'Presets: "Last 7 days", "Last 30 days", "This month" and "Next 7 days" set both dates at once and mark the matching preset with aria-pressed.' : 'No presets in this configuration.'}

Keyboard (WAI-ARIA APG date picker): one tab stop in the grid with roving tabindex; arrow keys move by day and week; Home and End move to the first and last day of the week; Page Up and Page Down change the month (Shift for the year); Enter or Space select; Escape closes the panel and returns focus to the button. Apply commits the range and closes the panel; Clear resets it.

Visuals: a rounded popover with a soft shadow, 32 px day cells, a subtle accent band, primary-coloured endpoints, and a visible focus ring. Fade and slide the panel in over 200 ms; with prefers-reduced-motion use opacity only.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<DateRangePickerConfig>)
