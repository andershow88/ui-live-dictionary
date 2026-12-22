import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { DatePickerConfig } from './index'

const FORMAT_HINT: Record<string, string> = { dmy: 'DD/MM/YYYY', mdy: 'MM/DD/YYYY', ymd: 'YYYY-MM-DD' }

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A date picker lets people enter one date, either by typing it into a text field or by choosing it from a month calendar that opens from the field. It is the single-date counterpart of the date range picker: one value, chosen with one click or one Enter.',
    howItWorks:
      'The field is a combobox whose popup is a dialog with a month grid. The calendar button or Down Arrow opens the dialog with focus on the chosen day, or on today when there is none. The grid is one tab stop with a roving tabindex: arrow keys move by day and week, Home and End to the start and end of the week, Page Up and Page Down by month, with Shift by year. Enter, Space or a click chooses a day; Escape closes the dialog and puts focus back in the field. Days that cannot be chosen stay visible and reachable but are marked as unavailable and name the reason. Typed text is parsed on Enter or when the field loses focus: a valid, allowed date is formatted and the calendar follows it; anything else gets an inline message that says what is wrong.',
    trigger: 'Clicking the calendar button or pressing Down Arrow in the field; typing a date and pressing Enter or leaving the field.',
    whyUseful:
      'A calendar shows weekdays, today and which days are available, which a bare text field cannot. Typing stays the fastest route for people who already know the date. Offering both, with one value behind them, serves pointer, keyboard and screen reader users alike.',
    userExperience:
      'The field looks like any text input with a calendar icon. The panel opens beneath it on the right month, unavailable days are visibly muted, and choosing a day fills the field. A mistyped date gets a calm, specific message under the field instead of a silent failure when the form is sent.',
    commonlyUsed: ['Delivery and pickup dates in checkout', 'Appointment and booking forms', 'Due dates in task and project tools', 'Filters for a single reporting day', 'The date of an expense or an invoice'],
  },
  technical: {
    animationProperties: ['opacity and transform: translateY() scale() for the panel', 'opacity and transform: translateX() for the month change', 'background-color of the hovered and the chosen day'],
    implementationTechniques: [
      'An input with role="combobox", aria-haspopup="dialog", aria-expanded and aria-controls, as in the APG date picker combobox example',
      'A dialog with a table role="grid": column headers with abbr, a button per day inside role="gridcell", aria-selected on the chosen day and aria-current="date" on today',
      'Roving tabindex: only the focused day has tabindex="0"; keyboard moves change a focused-day number and DOM focus follows it',
      'Unavailable days use aria-disabled instead of the disabled attribute, so they stay reachable with the arrow keys and can announce their reason',
      'A lenient parser: / . - or a space as separator, one-digit day and month, two-digit years, and a missing year meaning the next such date',
      'Dates handled as integer day numbers in UTC; Intl.DateTimeFormat with timeZone: "UTC" turns them into words',
      'Six rows in every month, so the panel keeps its height while paging',
    ],
    suggestedTiming: 'Open the panel in 150–200 ms and slide a new month in over about 200 ms; move focus inside the grid without any transition.',
    suggestedEasing: 'ease-out, for example cubic-bezier(0.22, 1, 0.36, 1), for the panel and the month change.',
    performance: [
      'A month is 42 cells; re-rendering them on every focus move is cheap when everything is derived from a few numbers (shown month, focused day, value).',
      'Create Intl.DateTimeFormat instances once and reuse them; constructing a formatter per cell is the expensive part.',
      'Animate only opacity and transform, never the layout of the grid.',
    ],
    accessibility: [
      'Follow the WAI-ARIA APG date picker keyboard model: one tab stop in the grid; arrow keys, Home, End, Page Up and Page Down (with Shift for years) move focus; Enter or Space chooses; Escape closes and returns focus to the field.',
      'Give every day a full accessible name (weekday, day, month, year) and add its state: today, selected, or unavailable with the reason.',
      'Keep the expected format visible as text near the field, not only as a placeholder, and reference it with aria-describedby.',
      'Show an error as text next to the field, set aria-invalid, reference the message with aria-describedby, and say what is wrong and how to fix it.',
      'Announce the chosen date in a polite live region; make the month heading a live region so paging is announced.',
      'Do not rely on colour alone: unavailable days are muted and closed weekdays are struck through; today carries a dot and is announced as today.',
    ],
    compatibility: [
      'The native <input type="date"> supports min and max and returns its value as yyyy-mm-dd, but it cannot disable single weekdays or explain why a day is unavailable, and its display format follows the browser’s locale.',
      'In a real product, render the panel in the top layer (the Popover API or a <dialog>) so that ancestors with overflow: hidden cannot clip it; this demo keeps it inside its canvas on purpose.',
    ],
  },
  bestPractices: {
    whenToUse: ['One specific day is the input: a delivery, an appointment, a due date', 'Availability matters and should be visible before choosing', 'People benefit from seeing weekdays and today around the date'],
    whenNotToUse: [
      'A date far in the past such as a date of birth: separate fields or a segmented date field are faster than paging back through decades',
      'A period with a start and an end: use a date range picker',
      'A choice among a few fixed options such as “Tomorrow” or “Next Monday”: use buttons or radio options',
    ],
    recommendedBehavior: [
      'Accept typing and the calendar for the same value and keep them in sync',
      'Open the calendar on the chosen day, or on today when there is none',
      'Keep unavailable days visible and explain why they cannot be chosen',
      'Check a typed date on Enter or blur, not on every keystroke',
      'Return focus to the field when the calendar closes',
      'Show the date in words near the field so that a day–month mix-up is noticed',
    ],
    commonMistakes: [
      'Showing the format only as a placeholder that disappears while typing',
      'Rejecting “1/2/27” instead of reading it leniently in the field’s order',
      'Using the disabled attribute on days, which removes them from keyboard navigation and silences the reason',
      'Local-time Date arithmetic that shifts a day around daylight saving changes',
      'Making every day a tab stop, so keyboard users must press Tab dozens of times',
      'A generic “Invalid date” message that does not say what to change',
    ],
    mobile: ['Make the calendar button and the day cells large enough to tap comfortably, and let the panel use the full width of a narrow screen.', 'Consider the native date input on touch devices when no day needs to be disabled.'],
    reducedMotion: 'The panel and the month change appear with a short opacity fade and no movement or scaling; focus, selection and the field update exactly as with motion.',
  },
  useCases: [
    { context: 'Checkout', example: 'Choosing a delivery date when past days and Sundays are not available.' },
    { context: 'Healthcare', example: 'Picking the day of an appointment before choosing a time.' },
    { context: 'Project tools', example: 'Setting the due date of a task by typing “15/1” or choosing it in the calendar.' },
  ],
  references: [
    { title: 'Date Picker Combobox Example', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-datepicker/', source: 'WAI-ARIA APG' },
    { title: 'Date Picker Dialog Example', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/', source: 'WAI-ARIA APG' },
    { title: '<input type="date">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date', source: 'MDN' },
    { title: 'Intl.DateTimeFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat', source: 'MDN' },
    { title: 'Understanding Success Criterion 3.3.1: Error Identification', url: 'https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html', source: 'W3C' },
    { title: 'Understanding Success Criterion 3.3.2: Labels or Instructions', url: 'https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html', source: 'W3C' },
  ],
}

function formatExpression(format: string) {
  if (format === 'ymd') return "y + '-' + pad(m + 1) + '-' + pad(d)"
  if (format === 'mdy') return "pad(m + 1) + '/' + pad(d) + '/' + y"
  return "pad(d) + '/' + pad(m + 1) + '/' + y"
}

function partOrder(format: string) {
  if (format === 'mdy') return { three: '[month, day, year] = groups', two: '[month, day] = groups' }
  if (format === 'ymd') return { three: '[year, month, day] = groups', two: '[month, day] = groups' }
  return { three: '[day, month, year] = groups', two: '[day, month] = groups' }
}

function implementation(config: DatePickerConfig): ImplementationExample[] {
  const { weekStart, format, closeOnSelect, disablePast, showWeekNumbers, showOutsideDays } = config
  const hint = FORMAT_HINT[format] ?? FORMAT_HINT.dmy
  const order = partOrder(format)
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A complete single-date picker: an editable combobox field, a calendar dialog with the APG keyboard model, lenient parsing with specific messages, and unavailable days that keep their reason. Dates are integer day numbers in UTC.',
      code: `import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

const WEEK_START = '${weekStart}' as 'monday' | 'sunday'
const FORMAT: 'dmy' | 'mdy' | 'ymd' = '${format}'
const HINT = '${hint}'
const CLOSE_ON_SELECT = ${closeOnSelect}
const DISABLE_PAST = ${disablePast}
const SHOW_WEEK_NUMBERS = ${showWeekNumbers}
const SHOW_OUTSIDE_DAYS = ${showOutsideDays}

/* Days are integers (days since 1970-01-01 in UTC): no time zone or daylight saving surprises. */
const DAY = 86_400_000
const dayIndex = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m, d) / DAY)
const parts = (i: number) => {
  const t = new Date(i * DAY)
  return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate(), dow: t.getUTCDay() }
}
const daysIn = (y: number, m: number) => parts(dayIndex(y, m + 1, 0)).d
const monthKey = (i: number) => parts(i).y * 12 + parts(i).m
const firstOf = (key: number) => dayIndex(Math.floor(key / 12), key % 12, 1)
const position = (i: number) => (parts(i).dow - (WEEK_START === 'monday' ? 1 : 0) + 7) % 7
const today = () => {
  const now = new Date()
  return dayIndex(now.getFullYear(), now.getMonth(), now.getDate())
}
function addMonths(i: number, n: number) {
  const { y, m, d } = parts(i)
  const year = Math.floor((y * 12 + m + n) / 12)
  const month = y * 12 + m + n - year * 12
  return dayIndex(year, month, Math.min(d, daysIn(year, month)))
}
function isoWeek(i: number) {
  const thursday = i - ((parts(i).dow + 6) % 7) + 3
  return Math.floor((thursday - dayIndex(parts(thursday).y, 0, 1)) / 7) + 1
}

const words = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const monthName = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' })
const weekdayShort = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' })
const weekdayLong = new Intl.DateTimeFormat(undefined, { weekday: 'long', timeZone: 'UTC' })
const inWords = (i: number) => words.format(new Date(i * DAY))
const pad = (n: number) => String(n).padStart(2, '0')
function formatDate(i: number) {
  const { y, m, d } = parts(i)
  return ${formatExpression(format)}
}

/** Why a day cannot be chosen, or null. Example rule: a delivery date (no past days, no Sundays). */
function unavailable(i: number, now: number): string | null {
  if (DISABLE_PAST && i < now) return 'in the past'
  if (parts(i).dow === 0) return 'no deliveries on Sundays'
  return null
}

/** Reads "${hint}" leniently: / . - or space, one-digit parts, two-digit years, no year = next such date. */
export function parseDate(text: string, now: number): { day: number } | { error: string } | null {
  const groups = text.trim().split(/[\\s./-]+/).filter(Boolean)
  if (groups.length === 0) return null
  const example = 'Enter the date as ' + HINT + ', for example ' + formatDate(dayIndex(parts(now).y, 11, 24)) + '.'
  if (groups.length < 2 || groups.length > 3 || !groups.every((g) => /^\\d+$/.test(g))) return { error: example }
  let day: string, month: string, year: string | undefined
  if (groups.length === 3 && groups[0].length === 4) [year, month, day] = groups
  else if (groups.length === 3) ${order.three}
  else ${order.two}
  if (day.length > 2 || month.length > 2 || Number(day) < 1) return { error: example }
  const m = Number(month) - 1
  const d = Number(day)
  if (m < 0 || m > 11) return { error: 'There is no month ' + month + '. Use a number from 1 to 12.' }
  let y = parts(now).y
  if (year === undefined) {
    if (d > daysIn(y, m) || dayIndex(y, m, d) < now) y += 1
  } else if (year.length === 2) y = 2000 + Number(year)
  else if (year.length === 4) y = Number(year)
  else return { error: example }
  if (d > daysIn(y, m)) return { error: monthName.format(new Date(dayIndex(y, m, 1) * DAY)) + ' has only ' + daysIn(y, m) + ' days.' }
  return { day: dayIndex(y, m, d) }
}

export function DatePicker({ label = 'Delivery date', onChange }: { label?: string; onChange?: (day: number | null) => void }) {
  const id = useId()
  const now = today()
  const [value, setValue] = useState<number | null>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(now)
  const [view, setView] = useState(monthKey(now))
  const [status, setStatus] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)
  const text = draft ?? (value === null ? '' : formatDate(value))

  // Roving tabindex: DOM focus follows the focused day.
  useLayoutEffect(() => {
    if (!open || !moveFocus.current) return
    moveFocus.current = false
    dialogRef.current?.querySelector<HTMLElement>('[data-day="' + focused + '"]')?.focus()
  }, [open, focused, view])

  // A click outside closes the calendar.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  function show(day: number) {
    setFocused(day)
    setView(monthKey(day))
    moveFocus.current = true
    setOpen(true)
  }
  function close() {
    setOpen(false)
    inputRef.current?.focus()
  }
  function openTarget() {
    const parsed = draft === null ? null : parseDate(draft, now)
    return parsed && 'day' in parsed ? parsed.day : (value ?? now)
  }
  function accept(day: number | null) {
    setValue(day)
    setDraft(null)
    setError(null)
    setStatus(day === null ? 'Date cleared' : 'Selected ' + inWords(day))
    onChange?.(day)
  }
  function select(day: number) {
    const reason = unavailable(day, now)
    if (reason) return setStatus(inWords(day) + ' is unavailable: ' + reason + '.')
    accept(day)
    if (CLOSE_ON_SELECT) close()
  }
  function commit(raw: string) {
    const parsed = parseDate(raw, now)
    if (parsed === null) return accept(null)
    if ('error' in parsed) {
      setValue(null)
      return setError(parsed.error)
    }
    setFocused(parsed.day) // the calendar follows a typed date
    setView(monthKey(parsed.day))
    const reason = unavailable(parsed.day, now)
    if (reason) {
      setValue(null)
      return setError(inWords(parsed.day) + ' is not available: ' + reason + '.')
    }
    accept(parsed.day)
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      const target = openTarget()
      if (draft !== null) commit(draft)
      show(target)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      commit(text)
    } else if (event.key === 'Escape') setOpen(false)
  }

  function onGridKeyDown(event: KeyboardEvent<HTMLTableElement>) {
    const p = position(focused)
    const moves: Record<string, number> = {
      ArrowLeft: focused - 1,
      ArrowRight: focused + 1,
      ArrowUp: focused - 7,
      ArrowDown: focused + 7,
      Home: focused - p,
      End: focused + 6 - p,
      PageUp: addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: addMonths(focused, event.shiftKey ? 12 : 1),
    }
    const next = moves[event.key]
    if (next === undefined) return // Enter and Space activate the focused day's button natively
    event.preventDefault()
    if (DISABLE_PAST && monthKey(next) < monthKey(now)) return
    moveFocus.current = true
    setFocused(next)
    setView(monthKey(next))
  }

  function onDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'Tab') {
      // Tab cycles inside the dialog: month buttons, the grid (one stop), footer buttons.
      const stops = [...dialogRef.current!.querySelectorAll<HTMLElement>('button:not([disabled])')].filter((b) => b.tabIndex >= 0)
      const index = stops.indexOf(document.activeElement as HTMLElement)
      event.preventDefault()
      stops[(index + (event.shiftKey ? -1 : 1) + stops.length) % stops.length].focus()
    }
  }

  function page(delta: number) {
    if (DISABLE_PAST && view + delta < monthKey(now)) return
    setView(view + delta)
    setFocused(addMonths(focused, view + delta - monthKey(focused)))
  }

  const start = firstOf(view) - position(firstOf(view))
  const weeks = Array.from({ length: 6 }, (_, row) => Array.from({ length: 7 }, (_, col) => start + row * 7 + col))
  const columns = Array.from({ length: 7 }, (_, col) => (col + (WEEK_START === 'monday' ? 1 : 0)) % 7)
  const sunday = 3 // 4 January 1970 was a Sunday

  return (
    <div ref={rootRef} className="date-picker">
      <label htmlFor={id + '-input'}>{label}</label>
      <div className="date-picker-field">
        <input
          ref={inputRef}
          id={id + '-input'}
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={id + '-dialog'}
          aria-autocomplete="none"
          aria-invalid={error ? true : undefined}
          aria-describedby={(error ? id + '-error ' : '') + id + '-hint'}
          autoComplete="off"
          placeholder={HINT}
          value={text}
          onChange={(event) => {
            setDraft(event.target.value)
            setError(null) // no error tone while the person is still typing
          }}
          onBlur={() => {
            if (draft !== null) commit(draft)
          }}
          onKeyDown={onInputKeyDown}
        />
        <button type="button" aria-label="Choose date" onClick={() => (open ? close() : show(openTarget()))}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
        </button>
      </div>
      {error ? <p id={id + '-error'} className="date-picker-error">{error}</p> : null}
      <p id={id + '-hint'} className="date-picker-hint">Format {HINT}. We deliver Monday to Saturday.</p>
      <div role="status" aria-live="polite" className="visually-hidden">{status}</div>

      {open ? (
        <div ref={dialogRef} id={id + '-dialog'} role="dialog" aria-modal="true" aria-label="Choose a delivery date" className="date-picker-dialog" onKeyDown={onDialogKeyDown}>
          <div className="date-picker-header">
            <button type="button" aria-label="Previous month" aria-disabled={DISABLE_PAST && view <= monthKey(now) ? true : undefined} onClick={() => page(-1)}>‹</button>
            <h2 id={id + '-month'} aria-live="polite">{monthName.format(new Date(firstOf(view) * DAY))}</h2>
            <button type="button" aria-label="Next month" onClick={() => page(1)}>›</button>
          </div>
          <table role="grid" aria-labelledby={id + '-month'} onKeyDown={onGridKeyDown}>
            <thead>
              <tr>
                {SHOW_WEEK_NUMBERS ? <th scope="col" abbr="Week">Wk</th> : null}
                {columns.map((dow) => (
                  <th key={dow} scope="col" abbr={weekdayLong.format(new Date((sunday + dow) * DAY))}>
                    {weekdayShort.format(new Date((sunday + dow) * DAY))}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week[0]}>
                  {SHOW_WEEK_NUMBERS ? <th scope="row">{isoWeek(week[0] + (WEEK_START === 'sunday' ? 1 : 0))}</th> : null}
                  {week.map((day) => {
                    const inMonth = monthKey(day) === view
                    if (!inMonth && !SHOW_OUTSIDE_DAYS) return <td key={day} />
                    const reason = unavailable(day, now)
                    const name = inWords(day) + (day === now ? ', today' : '') + (day === value ? ', selected' : '') + (reason ? ', unavailable: ' + reason : '')
                    return (
                      <td key={day} role="gridcell" aria-selected={day === value || undefined}>
                        <button
                          type="button"
                          data-day={day}
                          data-outside={inMonth ? undefined : ''}
                          data-closed={reason === 'no deliveries on Sundays' ? '' : undefined}
                          tabIndex={inMonth && day === focused ? 0 : -1}
                          aria-label={name}
                          aria-disabled={reason ? true : undefined}
                          aria-current={day === now ? 'date' : undefined}
                          onClick={() => select(day)}
                        >
                          {parts(day).d}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="date-picker-footer">
            <button type="button" disabled={unavailable(now, now) !== null} onClick={() => select(now)}>Today</button>
            <button type="button" onClick={() => { accept(null); if (CLOSE_ON_SELECT) close() }}>Clear</button>
            {CLOSE_ON_SELECT ? null : <button type="button" className="date-picker-done" onClick={close}>Done</button>}
          </div>
        </div>
      ) : null}
    </div>
  )
}`,
      notes: [
        'Replace unavailable() with your own rules (opening days, holidays, booked dates); keep returning a short reason so it can be announced.',
        'For a different language, pass a locale to the Intl.DateTimeFormat instances and translate the messages; keep the parser’s part order in line with the shown format.',
        'Render the dialog with the Popover API or a <dialog> in a real product so that no ancestor clips it.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Styles for the component: the panel is anchored under the field, today has a dot, closed days are struck through, and reduced motion replaces the slide with a fade.',
      code: `.date-picker { position: relative; display: grid; gap: 6px; max-width: 320px; }
.date-picker-field { display: flex; align-items: center; border-radius: 10px; box-shadow: 0 0 0 1px var(--border); background: var(--background); }
.date-picker-field:focus-within { box-shadow: 0 0 0 2px var(--focus); }
.date-picker-field input { flex: 1; min-width: 0; height: 40px; padding: 0 12px; border: 0; background: transparent; font-variant-numeric: tabular-nums; outline: none; }
.date-picker-field:has(input[aria-invalid="true"]) { box-shadow: 0 0 0 1px var(--destructive); }
.date-picker-error { margin: 0; font-size: 12.5px; }
.date-picker-hint { margin: 0; font-size: 12.5px; color: var(--muted-foreground); }

.date-picker-dialog {
  position: absolute; top: calc(100% + 6px); left: 0; z-index: 20;
  width: ${showWeekNumbers ? 304 : 276}px; padding: 12px; border-radius: 12px;
  background: var(--popover); box-shadow: 0 0 0 1px var(--border), 0 8px 24px rgb(0 0 0 / 0.12);
  transform-origin: top left;
  animation: date-picker-in 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes date-picker-in { from { opacity: 0; transform: translateY(-4px) scale(0.98); } }

.date-picker-header { display: flex; align-items: center; justify-content: space-between; height: 32px; }
.date-picker-header h2 { margin: 0; font-size: 14px; }
.date-picker table { width: 100%; table-layout: fixed; border-spacing: 0; }
.date-picker th { height: 24px; font-size: 11.5px; font-weight: 500; color: var(--muted-foreground); }
.date-picker td { height: 32px; padding: 0; text-align: center; }
.date-picker td button { position: relative; width: 32px; height: 32px; border: 0; border-radius: 999px; background: none; font-variant-numeric: tabular-nums; }
.date-picker td button:hover:not([aria-disabled="true"]) { background: var(--muted); }
.date-picker td button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.date-picker td[aria-selected="true"] button { background: var(--primary); color: var(--primary-foreground); font-weight: 600; }
.date-picker td button[aria-current="date"] { font-weight: 600; }
.date-picker td button[aria-current="date"]::after { content: ""; position: absolute; bottom: 4px; left: 50%; width: 4px; height: 4px; margin-left: -2px; border-radius: 50%; background: currentColor; }
.date-picker td button[data-outside] { color: var(--muted-foreground); }
.date-picker td button[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; }
.date-picker td button[data-closed] { text-decoration: line-through; }
.date-picker-footer { display: flex; gap: 4px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--border); }
.date-picker-done { margin-left: auto; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .date-picker-dialog { animation: date-picker-fade 120ms linear; }
  @keyframes date-picker-fade { from { opacity: 0; } }
}`,
    },
    {
      id: 'html',
      label: 'Native baseline',
      language: 'html',
      explanation:
        'The simplest accessible start: the native date input. ' +
        (disablePast ? 'The min attribute blocks past days; ' : '') +
        'a Sunday can only be rejected after it was chosen, with setCustomValidity(), because the native calendar cannot disable single weekdays.',
      code: `<label for="delivery">Delivery date</label>
<input type="date" id="delivery" aria-describedby="delivery-hint" />
<p id="delivery-hint">We deliver Monday to Saturday.</p>
<script>
  const input = document.getElementById('delivery')
  const pad = (n) => String(n).padStart(2, '0')
  const now = new Date()
${disablePast ? "  input.min = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate())\n" : ''}  input.addEventListener('change', () => {
    const day = input.valueAsDate // midnight UTC of the chosen day, or null
    input.setCustomValidity(day && day.getUTCDay() === 0 ? 'We do not deliver on Sundays. Choose Monday to Saturday.' : '')
    input.reportValidity()
  })
</script>`,
    },
  ]
}

function prompt(config: DatePickerConfig): string {
  const hint = FORMAT_HINT[config.format] ?? FORMAT_HINT.dmy
  return `Build a single-date picker in React and TypeScript for the delivery date of a checkout form.

Field: a labelled text input ("Delivery date") with a calendar icon button inside it on the right. The input follows the WAI-ARIA APG date picker combobox example: role="combobox", aria-haspopup="dialog", aria-expanded, aria-controls pointing at the calendar dialog, aria-autocomplete="none". The format "${hint}" is the placeholder and is also shown as text under the field ("Format ${hint}. We deliver Monday to Saturday."), referenced with aria-describedby.

Typing: parse the text on Enter or blur, in the order ${hint}. Be lenient: accept / . - or a space as separators, one-digit day and month, two-digit years (20xx), ISO dates that start with a four-digit year, and no year at all (the next such date on or after today). A valid, allowed date is reformatted as ${hint}, and the calendar moves to its month. Otherwise show a calm, specific message under the field with aria-invalid on the input: "February 2027 has only 28 days.", "There is no month 13. Use a number from 1 to 12.", ${config.disablePast ? '"10 December 2026 is in the past. Choose today or a later day.", ' : ''}"20 December 2026 is a Sunday. We deliver Monday to Saturday." Clear the error as soon as the person edits the text again.

Calendar: the button or Down Arrow in the field opens a dialog (role="dialog", aria-modal="true", aria-label "Choose a delivery date") anchored under the field. It shows one month with Previous and Next month buttons and a month heading that is a polite live region. Weeks start on ${config.weekStart === 'monday' ? 'Monday' : 'Sunday'}. Always render six rows so the panel never changes height${config.showOutsideDays ? '; fill the first and last rows with muted days of the adjacent months' : '; leave cells outside the month empty'}.${config.showWeekNumbers ? ' Show the ISO week number at the start of each row as a row header.' : ''} Implement the grid as a table with role="grid", column headers with abbr (full weekday names), and a button inside each role="gridcell"; aria-selected on the chosen day's cell, aria-current="date" on today. Use integer UTC day numbers for all date arithmetic and Intl.DateTimeFormat with timeZone "UTC" for names.

Unavailable days: ${config.disablePast ? 'days before today and ' : ''}Sundays cannot be chosen. Keep them visible and focusable, use aria-disabled (not disabled), mute them, strike Sundays through, and put the reason into the accessible name ("Sunday, 20 December 2026, unavailable: no deliveries on Sundays"). Choosing one only announces the reason.${config.disablePast ? ' The Previous month button is disabled in the current month, and keyboard focus cannot move to an earlier month.' : ''}

Keyboard (APG): the grid is one tab stop with a roving tabindex. Arrow keys move by day and week, Home and End go to the first and last day of the week, Page Up and Page Down move by month and Shift + Page Up / Page Down by year (same day, clamped to the month's length). Enter, Space or a click chooses the focused day${config.closeOnSelect ? ', closes the dialog and returns focus to the field' : '; the dialog stays open until "Done" or Escape'}. Escape closes and returns focus to the field. Tab cycles inside the dialog. A click outside closes it.

Footer: "Today" chooses today (disabled if today is unavailable), "Clear" empties the field${config.closeOnSelect ? '' : ', and a primary "Done" button closes the dialog'}. Announce the chosen date ("Delivery date: Tuesday, 22 December 2026") and "Delivery date cleared" in a polite live region.

Visuals: a rounded popover with a soft shadow, 32 px round day buttons, today with a small accent dot and bold number, the chosen day filled with the primary colour, a visible focus ring for keyboard focus, and a muted hover background. The panel fades in and rises 4 px while scaling from 0.98 over 200 ms with cubic-bezier(0.22, 1, 0.36, 1); a new month slides in by 14 px from the side of travel. With prefers-reduced-motion: reduce, use opacity fades only.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<DatePickerConfig>)
