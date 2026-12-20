import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SegmentedDateFieldConfig } from './index'

type Segment = 'day' | 'month' | 'year'
const ORDERS: Record<string, Segment[]> = { dmy: ['day', 'month', 'year'], mdy: ['month', 'day', 'year'], ymd: ['year', 'month', 'day'] }
const orderOf = (config: SegmentedDateFieldConfig) => ORDERS[config.order] ?? ORDERS.dmy
/** Separators of the numeric form; with a named month the segments are separated by spaces (and a comma after the day in the US order). */
function separatorsOf(config: SegmentedDateFieldConfig): [string, string] {
  if (config.monthFormat === 'short') return config.order === 'mdy' ? [' ', ', '] : [' ', ' ']
  return config.order === 'ymd' ? ['-', '-'] : ['/', '/']
}
const ORDER_WORDS: Record<string, string> = { dmy: 'day, month, year', mdy: 'month, day, year', ymd: 'year, month, day' }
const EXAMPLE: Record<string, string> = { dmy: '31/03/2027', mdy: '03/31/2027', ymd: '2027-03-31' }
const NAMED_EXAMPLE: Record<string, string> = { dmy: '31 Mar 2027', mdy: 'Mar 31, 2027', ymd: '2027 Mar 31' }
export const exampleOf = (config: SegmentedDateFieldConfig) => (config.monthFormat === 'short' ? NAMED_EXAMPLE : EXAMPLE)[config.order] ?? EXAMPLE.dmy

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A segmented date field splits a date into its parts (day, month and year) and lets people edit one part at a time, much like the field browsers draw for <input type="date">. Each part is a spinbutton: it can be typed into or stepped with the arrow keys.',
    howItWorks:
      'Focus sits on one segment. Digits collect in it until no further digit could fit: “3” in a month can only be March and moves on at once, while “1” waits because 10, 11 and 12 are still possible; a day waits after “3” for 30 or 31. Arrow Up and Arrow Down step the value (optionally wrapping from the last value to the first), Page Up and Page Down take larger steps, Home and End go to the limits, Arrow Left and Arrow Right move between segments, Backspace clears a segment and steps back when it is already empty, and a separator key such as “/” finishes a segment early. Whenever the month or the year changes, the day is checked against the length of that month and clamped if needed (31 becomes 30 in April, 29 becomes 28 in February of a common year), with a visible and announced note. A readout below spells out the complete date.',
    trigger: 'Focusing a segment by clicking or tabbing, then typing digits or pressing the arrow keys.',
    whyUseful:
      'People who know a date (from a document, a card or memory) type it faster than they can navigate a calendar. Fixed segments remove format ambiguity: the order and the separators are visible, only valid characters are accepted, and a date that does not exist cannot be entered, so there is no error to recover from afterwards.',
    userExperience:
      'Typing “31”, “3” and “2027” fills the field from left to right without pressing Tab. The focused segment is highlighted, placeholders show what is still missing, and once the date is complete a line such as “Wednesday, 31 March 2027” confirms what was understood.',
    commonlyUsed: ['Native date inputs in desktop browsers', 'Date of birth and document expiry fields', 'Date fields in component libraries and design systems', 'Booking, invoice and report forms where the date is already known'],
  },
  technical: {
    animationProperties: ['transform: translateY() and opacity of a value that rolls in after a step', 'opacity of a highlight behind a corrected day', 'border-color and box-shadow of the field while a segment has focus'],
    implementationTechniques: [
      'One element per segment with role="spinbutton", tabindex="0", aria-valuenow, aria-valuemin, aria-valuemax and aria-valuetext (“March”, or “Empty” for an empty segment)',
      'A digit buffer for the focused segment: a digit that cannot continue the number starts a new one, and the segment is complete when it has all its digits or when ten times its value exceeds the maximum',
      'The maximum of the day follows the month and the year; a change of month or year clamps the day and records the correction',
      'A year is taken over only when it is complete or left, so typing “2028” does not clamp 29 February at the intermediate year 2',
      'Segment order and separators from the configuration, or from Intl.DateTimeFormat.formatToParts() for the user’s locale',
      'A polite live region for corrections; the readout is linked to the group with aria-describedby',
      'The keyboard logic as a pure function from the state and a key to the next state, without timers',
    ],
    suggestedTiming: 'About 150–200 ms for the roll of a stepped value; about 1–1.5 s for the highlight of a corrected day to fade, so it can be noticed; about 280 ms for the readout to rise in.',
    suggestedEasing: 'ease-out, for example cubic-bezier(0.22, 1, 0.36, 1), for the roll and the readout; ease-out for the fading highlight.',
    performance: [
      'Three small elements and a few numbers of state: a key press re-renders one field.',
      'Keep the logic pure and synchronous; it needs no timers and is easy to test.',
      'Animate only transform and opacity, once per change; nothing runs while the field is idle.',
    ],
    accessibility: [
      'Group the segments with role="group" and aria-labelledby pointing at the visible label; name each segment (“Day”, “Month”, “Year”).',
      'Keep aria-valuenow, aria-valuemin, aria-valuemax and aria-valuetext current; for an empty segment leave out aria-valuenow and say “Empty” in aria-valuetext.',
      'Follow the APG spinbutton keyboard model: Up and Down change the value, Page Up and Page Down take larger steps, Home and End set the minimum and the maximum.',
      'A correction of another segment (the day after a change of month) is not announced by the focused spinbutton: announce it in a polite live region and show it as text.',
      'Show which segment has focus with a clear highlight and a focus ring on the field, also when focus moves on by itself after auto-advance.',
      'Keep every segment a tab stop, as in native date inputs, and ignore key presses with Ctrl, Alt or Meta so shortcuts keep working.',
    ],
    compatibility: [
      'The native <input type="date"> shows the date in the format of the browser’s locale but always delivers its value as yyyy-mm-dd; its appearance varies between browsers and operating systems.',
      'Elements with role="spinbutton" are not editable text, so touch screens do not show a keyboard for them by themselves. A custom segmented field for touch needs editable segments (for example contenteditable with inputmode="numeric") or the native date input.',
    ],
  },
  bestPractices: {
    whenToUse: ['Dates people know or can copy: dates of birth, document and card expiry dates', 'Keyboard-heavy forms where typing is faster than a calendar', 'When the date format must be unambiguous for people from different locales'],
    whenNotToUse: [
      'Dates people choose by looking at a calendar, such as appointments or travel dates (use a date picker, or offer both)',
      'Dates people describe in words (“next Friday”)',
      'Touch-first interfaces where the segments would not bring up a numeric keyboard',
    ],
    recommendedBehavior: [
      'Take the segment order and the separators from the user’s locale, or make the expected order explicit',
      'Auto-advance when a segment cannot grow, and let a separator key finish a segment early',
      'Clamp an impossible day when the month or the year changes, and say so',
      'Show the complete date in words, so that 03/04 cannot be misread',
      'Start an empty segment at today’s value when an arrow key is pressed',
    ],
    commonMistakes: [
      'Validating only on submit, after an impossible date such as 31 April has been accepted',
      'Clamping the day while the year is still being typed, which turns 29 February into the 28th',
      'Moving on after every digit, so that “1” in a month jumps ahead before 10, 11 or 12 can be typed',
      'Saying nothing when another segment changes the day',
      'Hard-coding the month-first order for everyone',
    ],
    mobile: [
      'Make sure a numeric keyboard appears: an editable segment with inputmode="numeric", or the native date input.',
      'Keep each segment at least 24 × 24 px and the separators outside the touch targets.',
    ],
    reducedMotion:
      'A stepped value is swapped at once instead of rolling in, and the readout appears without moving. The highlight of a corrected day is a change of colour only and stays, together with the written note.',
  },
  useCases: [
    { context: 'Travel', example: 'Entering the expiry date of a passport from its photo page.' },
    { context: 'Sign-up', example: 'A date of birth, where a calendar would need dozens of steps back through the years.' },
    { context: 'Finance', example: 'Typing the date of a receipt or an invoice from paper.' },
  ],
  interpretationNote:
    'There is no standard name for this control. “Segmented date field” describes what it is: a date field made of separately editable segments. React Aria calls its version DateField, and browsers draw a similar segmented control for <input type="date">.',
  references: [
    { title: 'Spinbutton Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/', source: 'WAI-ARIA APG' },
    { title: 'ARIA: spinbutton role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/spinbutton_role', source: 'MDN' },
    { title: '<input type="date">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date', source: 'MDN' },
    { title: 'Intl.DateTimeFormat.prototype.formatToParts()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Date input', url: 'https://design-system.service.gov.uk/components/date-input/', source: 'GOV.UK Design System' },
    { title: 'DateField', url: 'https://react-aria.adobe.com/DateField', source: 'React Aria' },
  ],
}

function implementation(config: SegmentedDateFieldConfig): ImplementationExample[] {
  const order = orderOf(config)
  const [first, second] = separatorsOf(config)
  const named = config.monthFormat === 'short'
  const quote = (segments: Segment[]) => `[${segments.map((segment) => `'${segment}'`).join(', ')}]`
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A complete field: the keyboard logic is one pure function (state and key in, next state out), and the component renders a spinbutton per segment, the readout and a live region. Order, separators and options come from the live configuration.',
      code: `import { useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

type Segment = 'day' | 'month' | 'year'
type Values = Record<Segment, number | null>
type State = { values: Values; active: Segment | null; buffer: string; correction: string | null }

const ORDER: Segment[] = ${quote(order)}
const SEPARATORS = ['${first}', '${second}']
const AUTO_ADVANCE = ${config.autoAdvance}
const WRAP = ${config.wrap} // day and month only; the year never wraps
const NAMED_MONTH = ${named}

const DIGITS: Record<Segment, number> = { day: 2, month: 2, year: 4 }
const PAGE: Record<Segment, number> = { day: 7, month: 3, year: 10 }
const LABEL: Record<Segment, string> = { day: 'Day', month: 'Month', year: 'Year' }
const PLACEHOLDER: Record<Segment, string> = { day: 'dd', month: 'mm', year: 'yyyy' }
const monthNames = (style: 'long' | 'short') =>
  Array.from({ length: 12 }, (_, m) => new Intl.DateTimeFormat(undefined, { month: style, timeZone: 'UTC' }).format(Date.UTC(2000, m, 1)))
const MONTHS = monthNames('long')
const MONTHS_SHORT = monthNames('short')

/** A UTC date, also for years before 100 (Date.UTC would read them as 1900–1999). */
function utcDate(year: number, month: number, day: number) {
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return date
}
/** Days in a month; without a year, February allows the 29th. */
const monthLength = (month: number, year: number | null) => utcDate(year ?? 2000, month + 1, 0).getUTCDate()

function bounds(segment: Segment, values: Values) {
  if (segment === 'month') return { min: 1, max: 12 }
  if (segment === 'year') return { min: 1, max: 9999 }
  return { min: 1, max: values.month === null ? 31 : monthLength(values.month, values.year) }
}

/** Sets a segment; a new month or year clamps the day to the length of the month. */
function commit(state: State, segment: Segment, value: number | null): State {
  if (state.values[segment] === value) return state
  const values = { ...state.values, [segment]: value }
  let correction: string | null = null
  if (segment !== 'day' && values.day !== null && values.month !== null) {
    const max = monthLength(values.month, values.year)
    if (values.day > max) {
      const period = values.month === 2 && values.year !== null ? \`\${MONTHS[1]} \${values.year}\` : MONTHS[values.month - 1]
      correction = \`Day changed to \${max}: \${period} has \${max} days.\`
      values.day = max
    }
  }
  return { ...state, values, correction }
}

/** Ends typing: a year is only taken over when it is complete or left (29 February must survive “2” of “2028”). */
function settle(state: State): State {
  if (state.active === 'year' && /^\\d+$/.test(state.buffer)) return { ...commit(state, 'year', Number(state.buffer) || null), buffer: '' }
  return { ...state, buffer: '' }
}

const focus = (state: State, segment: Segment): State => (state.active === segment ? state : { ...settle(state), active: segment, buffer: '' })

function advance(state: State): State {
  const next = state.active ? ORDER[ORDER.indexOf(state.active) + 1] : undefined
  return next ? { ...state, active: next, buffer: '' } : { ...state, buffer: '' }
}

function step(state: State, segment: Segment, delta: number): State {
  const settled = settle(state)
  const { min, max } = bounds(segment, settled.values)
  const current = settled.values[segment]
  const now = new Date()
  const today = { day: now.getDate(), month: now.getMonth() + 1, year: now.getFullYear() }
  let value = current === null ? Math.min(max, today[segment]) : current + delta
  if (value > max || value < min) {
    const range = max - min + 1
    value = WRAP && segment !== 'year' ? ((((value - min) % range) + range) % range) + min : Math.min(max, Math.max(min, value))
  }
  return commit(settled, segment, value)
}

function typeDigit(state: State, segment: Segment, digit: string): State {
  const { min, max } = bounds(segment, state.values)
  let text = /^\\d+$/.test(state.buffer) ? state.buffer + digit : digit
  if (text.length > DIGITS[segment] || Number(text) > max) text = digit // “1” then “3” in a month is March, not 13
  if (Number(text) === 0 && text.length >= DIGITS[segment]) return state
  const complete = text.length >= DIGITS[segment] || Number(text) * 10 > max
  if (!complete && segment === 'year') return { ...commit(state, 'year', null), buffer: text }
  const next = { ...commit(state, segment, Number(text) >= min ? Number(text) : null), buffer: complete ? '' : text }
  return complete && AUTO_ADVANCE ? advance(next) : next
}
${
  named
    ? `
/** Letters pick a month by name: “a” is April, “au” August. */
function typeLetter(state: State, letter: string): State {
  const fold = (text: string) => text.normalize('NFD').replace(/\\p{M}/gu, '').toLowerCase()
  const find = (prefix: string) => MONTHS.flatMap((name, i) => (fold(name).startsWith(prefix) ? [i] : []))
  let text = /^\\p{L}+$/u.test(state.buffer) ? state.buffer + fold(letter) : fold(letter)
  let matches = find(text)
  if (!matches.length) matches = find((text = fold(letter)))
  if (!matches.length) return state
  const next = { ...commit(state, 'month', matches[0] + 1), buffer: matches.length === 1 ? '' : text }
  return matches.length === 1 && AUTO_ADVANCE ? advance(next) : next
}
`
    : ''
}
/** The field's answer to a key, or null for keys it leaves alone (Tab, shortcuts). */
export function pressKey(state: State, key: string): State | null {
  const segment = state.active
  if (!segment) return null
  const index = ORDER.indexOf(segment)
  const previous = ORDER[index - 1]
  const next = ORDER[index + 1]
  switch (key) {
    case 'ArrowUp': return step(state, segment, 1)
    case 'ArrowDown': return step(state, segment, -1)
    case 'PageUp': return step(state, segment, PAGE[segment])
    case 'PageDown': return step(state, segment, -PAGE[segment])
    case 'Home': return commit(settle(state), segment, bounds(segment, state.values).min)
    case 'End': return commit(settle(state), segment, bounds(segment, state.values).max)
    case 'ArrowLeft': return previous ? focus(state, previous) : settle(state)
    case 'ArrowRight': return next ? focus(state, next) : settle(state)
    case 'Backspace':
      if (state.buffer || state.values[segment] !== null) return { ...commit(state, segment, null), buffer: '' }
      return previous ? focus(state, previous) : state
    case 'Delete': return { ...commit(state, segment, null), buffer: '' }
  }
  if (['/', '.', '-', ',', ' '].includes(key)) {
    const settled = settle(state)
    return settled.values[segment] !== null && next ? focus(settled, next) : settled
  }
  if (/^\\d$/.test(key)) return typeDigit(state, segment, key)${named ? `
  if (segment === 'month' && /^\\p{L}$/u.test(key)) return typeLetter(state, key)` : ''}
  return null
}

export function SegmentedDateField({ label, onChange }: { label: string; onChange?: (date: Date | null) => void }) {
  const id = useId()
  const [state, setState] = useState<State>({ values: { day: null, month: null, year: null }, active: null, buffer: '', correction: null })
  const [announcement, setAnnouncement] = useState('')
  const refs = useRef<Partial<Record<Segment, HTMLSpanElement | null>>>({})
  const { values, active, buffer } = state
  const date = values.day && values.month && values.year ? utcDate(values.year, values.month, values.day) : null

  function apply(next: State) {
    if (next === state) return
    if (next.correction && next.correction !== state.correction) setAnnouncement(next.correction)
    if (next.active && next.active !== state.active) refs.current[next.active]?.focus()
    if (next.values !== state.values) {
      const { day, month, year } = next.values
      onChange?.(day && month && year ? utcDate(year, month, day) : null)
    }
    setState(next)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const next = pressKey(state, event.key)
    if (!next) return
    event.preventDefault()
    apply(next)
  }

  const text = (segment: Segment) => {
    const value = values[segment]
    if (active === segment && /^\\d+$/.test(buffer)) return buffer
    if (value === null) return PLACEHOLDER[segment]
    if (segment === 'month' && NAMED_MONTH) return MONTHS_SHORT[value - 1]
    return String(value).padStart(DIGITS[segment], '0')
  }

  return (
    <div className="date-field">
      <span id={\`\${id}-label\`}>{label}</span>
      <div
        role="group"
        aria-labelledby={\`\${id}-label\`}
        aria-describedby={\`\${id}-readout\`}
        className="segments"
        onKeyDown={onKeyDown}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) apply({ ...settle(state), active: null })
        }}
      >
        {ORDER.map((segment, index) => {
          const { min, max } = bounds(segment, values)
          const value = values[segment]
          return (
            <span key={segment} className="segment-wrap">
              {index > 0 ? <span aria-hidden="true" className="separator">{SEPARATORS[index - 1]}</span> : null}
              <span
                ref={(element) => { refs.current[segment] = element }}
                role="spinbutton"
                tabIndex={0}
                aria-label={LABEL[segment]}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={value ?? undefined}
                aria-valuetext={value === null ? 'Empty' : segment === 'month' ? MONTHS[value - 1] : String(value)}
                data-placeholder={value === null || undefined}
                className="segment"
                onFocus={() => setState((current) => focus(current, segment))}
              >
                {text(segment)}
              </span>
            </span>
          )
        })}
      </div>
      <p id={\`\${id}-readout\`} className="readout">
        {date ? new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeZone: 'UTC' }).format(date) : ''}
      </p>
      {state.correction ? <p className="note">{state.correction}</p> : null}
      <div role="status" aria-live="polite" className="sr-only">{announcement}</div>
    </div>
  )
}

/** The segment order of a locale, e.g. ['month', 'day', 'year'] for en-US: use it instead of a fixed ORDER. */
export function orderFromLocale(locale?: string): Segment[] {
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
    .formatToParts(Date.UTC(2027, 2, 31))
    .flatMap((part) => (part.type === 'day' || part.type === 'month' || part.type === 'year' ? [part.type] : []))
}`,
      notes: [
        'Style .segment:focus with a filled highlight and the group with :focus-within, so the focused segment is always visible.',
        'On touch screens, make the segments editable (for example contenteditable with inputmode="numeric") so that a numeric keyboard appears, or fall back to <input type="date">.',
        'Keep the stored value as numbers (or as yyyy-mm-dd); format it for display with Intl.DateTimeFormat in the user’s locale.',
      ],
    },
    {
      id: 'html',
      label: 'Native date input',
      language: 'html',
      explanation:
        'The platform’s own segmented field: the browser draws the segments in the user’s locale and always delivers the value as yyyy-mm-dd. Its order and look cannot be configured, which is why custom fields exist.',
      code: `<label for="expiry">Expiry date</label>
<input type="date" id="expiry" name="expiry" min="2026-01-01" max="2040-12-31" aria-describedby="expiry-readout" />
<p id="expiry-readout"></p>

<script>
  const input = document.getElementById('expiry')
  const readout = document.getElementById('expiry-readout')
  input.addEventListener('change', () => {
    // valueAsDate is midnight UTC of the chosen day.
    readout.textContent = input.valueAsDate
      ? new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeZone: 'UTC' }).format(input.valueAsDate)
      : ''
  })
</script>`,
    },
  ]
}

function prompt(config: SegmentedDateFieldConfig): string {
  const order = ORDER_WORDS[config.order] ?? ORDER_WORDS.dmy
  const named = config.monthFormat === 'short'
  return `Build a segmented date field in React and TypeScript: a date input made of separately editable segments, like the field browsers draw for <input type="date">. Use it for a passport expiry date in a form.

Segments and format: the segments are ${order}, shown as ${exampleOf(config)}${named ? ', with the month as a short localised name (the month also accepts its first letters: "a" picks April, "au" August)' : ' with two-digit day and month and a four-digit year'}. Separators are not editable. Empty segments show placeholders (dd, mm, yyyy). Keep the order configurable and offer a helper that derives it from Intl.DateTimeFormat.formatToParts() for the user's locale.

Typing: digits collect in the focused segment. A digit that cannot continue the number starts a new one ("1" then "3" in a month is March, not 13). A segment is complete when it has all its digits or when ten times its value would exceed the maximum ("3" in a month, "4" in a day). ${config.autoAdvance ? 'When a segment is complete, focus moves on to the next segment automatically.' : 'Auto-advance is off: focus stays in the segment until the user presses Arrow Right, Tab or a separator key.'} A separator key ("/", ".", "-") finishes a segment early. Take a year over only when it is complete or left, so that typing "2028" does not clamp 29 February at the intermediate year 2.

Keyboard: Arrow Up and Arrow Down step the value${config.wrap ? ' and wrap around for day and month (December → January, the last day → 1)' : ' and stop at the limits (no wrap-around)'}; the year never wraps. Page Up and Page Down take larger steps (7 days, 3 months, 10 years), Home and End set the minimum and the maximum, Arrow Left and Arrow Right move between segments, Backspace clears a segment and moves to the previous one when it is already empty, Delete clears. An arrow key on an empty segment starts from today's date. Every segment is a tab stop.

Never hold a date that does not exist: the maximum of the day follows the month and the year (29 for February without a year). When the month or the year changes and the day no longer fits, clamp it (31 → 30 for April, 29 → 28 for February 2027), show a short note ("Day changed to 30: April has 30 days.") and announce it in a polite live region.

Readout: once all segments are filled, show the complete date in words below the field ("Wednesday, 31 March 2027", formatted with Intl.DateTimeFormat) and link it to the group with aria-describedby.

Accessibility: role="group" with aria-labelledby on the visible label; each segment is an element with role="spinbutton", tabindex="0", aria-label ("Day", "Month", "Year"), aria-valuemin, aria-valuemax, aria-valuenow (left out when empty) and aria-valuetext ("March", or "Empty"). The focused segment has a clear filled highlight and the field a focus ring, also when focus moves by itself. Ignore keys pressed with Ctrl, Alt or Meta.

Motion: after a step, roll the new value in from the direction of the change (transform and opacity, about 180 ms, ease-out); fade a highlight behind a corrected day over about 1.4 s; let the readout rise in. With prefers-reduced-motion, swap values at once and keep the highlight as a colour change only.

On touch screens make sure a numeric keyboard appears (editable segments with inputmode="numeric", or fall back to <input type="date">). Store the value as numbers or yyyy-mm-dd; never depend on the local time zone.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<SegmentedDateFieldConfig>)
