import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { NaturalLanguageDateInputConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A natural language date input is a text field that accepts dates the way people say them, such as “tomorrow”, “next fri”, “in 2 weeks” or “24 dec”, and turns them into a calendar date. The name is descriptive: there is no standard term, and products call it a smart date field or a natural language date picker.',
    howItWorks:
      'On every keystroke a rule-based parser normalises the text (case, spaces, abbreviation dots, ordinal endings) and tries a fixed list of forms: relative days, “next week” and “next month”, “end of month”, weekdays with this / next / last, offsets such as “in 3 days” or “2 weeks ago”, and calendar dates written with month names, slashes, dots or as ISO. The result is a day together with the rule that produced it, a problem (a date that does not exist), or “not understood”. The field shows the full date and its distance from today under the input, completes partial words in a suggestion list, and accepts with Enter: the input then shows the resolved date, and a line says how the text was understood. The rules for ambiguous input are fixed: a bare weekday is the coming one, and typed on that same weekday a setting decides between today and a week later; “next friday” is the Friday of the following calendar week (weeks start on Monday); “last monday” is the most recent Monday before today; “next week” is the Monday of the following week and “next month” its first day; “in 1 month” keeps the day of the month and shortens it to the month’s last day when needed; a date without a year is the next one on or after today; two numbers with a slash are read in the only order that gives a valid date, and a setting decides when both orders are valid; dotted dates (24.12.) are always day first and ISO dates (2026-12-24) year first.',
    trigger: 'Typing in the field; ArrowDown / ArrowUp and Enter in the suggestion list; Enter to accept the typed phrase.',
    whyUseful:
      'Many dates people enter are close to today and are thought of relatively (“next Friday”), not as numbers. Typing the phrase skips the calendar arithmetic and the question of the format, and the live interpretation confirms the date before it is accepted, so a misreading is caught while typing.',
    userExperience:
      'As soon as the words make sense, the full date appears below them with its distance from today. Partial words offer completions, each with its date. Text that is not understood yet gets a quiet hint with examples instead of an error. After Enter the field shows the date in full, so there is no doubt about what was saved, and it can be edited again by typing.',
    commonlyUsed: ['Due dates in task and project tools', 'Reminders, snoozing and follow-ups', 'Scheduling fields in calendars and booking tools', 'Date filters in search and reporting'],
  },
  technical: {
    animationProperties: ['opacity and transform: translateY() for the suggestion popup', 'opacity and a 3 px lift when the interpretation changes (opacity only with reduced motion)'],
    implementationTechniques: [
      'A pure parser function, parseDate(text, language, today, options), that returns a day number with the rule used, a problem, or “not understood”, so it can be tested with a table of phrases',
      'Integer UTC day numbers for all arithmetic; the reference day is passed in and never read inside the parser',
      'An ordered list of forms with a written rule for every ambiguity: a weekday typed on that day, “next friday”, the order of two numbers, a missing year',
      'role="combobox" with aria-autocomplete="list", aria-expanded, aria-controls and aria-activedescendant; the listbox completes partial words (list autocomplete with manual selection)',
      'The interpretation line is referenced by aria-describedby and announced in a polite live region after a pause in typing',
      'Round-trip formatting: the field shows the accepted date in a form the parser reads back, so Enter on it keeps the same date',
    ],
    suggestedTiming: 'Interpret on every keystroke without delay; announce the reading to screen readers after about 900 ms without typing; open the suggestion popup in 140–180 ms.',
    suggestedEasing: 'ease-out, for example cubic-bezier(0.22, 1, 0.36, 1), for the popup and the interpretation line.',
    performance: [
      'Parsing is a handful of regular expressions over a short string; it needs no debounce.',
      'Build suggestions from a short list of phrases, cap them (five here) and compute each suggestion’s date with the same parser.',
      'Integer day numbers and Date.UTC are enough for the arithmetic; Intl.DateTimeFormat with timeZone: "UTC" formats them without shifting the day.',
    ],
    accessibility: [
      'Give the field a visible label and connect the interpretation line with aria-describedby; a placeholder alone is not an instruction (WCAG 3.3.2 Labels or Instructions).',
      'Follow the APG combobox pattern: focus stays in the input, ArrowDown and ArrowUp move the active option, Enter accepts it, Escape closes the list.',
      'Announce the reading politely after a pause in typing and the accepted date after Enter; do not announce on every keystroke.',
      'Do not use an error tone while the person is still typing; after Enter, say what is wrong and suggest a form that works (WCAG 3.3.3 Error Suggestion).',
      'Show the resolved date in full, with weekday and year, so a misread phrase is visible before it is saved, and do not convey the state by colour alone.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Dates that are usually near today and thought of relatively: due dates, reminders, follow-ups',
      'Keyboard-heavy tools where people prefer typing to clicking through a calendar',
      'As a second way to enter a date, next to a calendar button',
    ],
    whenNotToUse: [
      'Exact dates far from today, such as a date of birth (a segmented date field or three fields are clearer)',
      'Forms whose people may write in a language the parser does not know',
      'As the only way to enter a date: some people want to see the month',
    ],
    recommendedBehavior: [
      'Show the full resolved date with weekday and year, and its distance from today, before accepting',
      'Write down the rules for ambiguous phrases and apply them the same way everywhere',
      'Complete partial words with suggestions that show their dates',
      'Accept the formatted date the field shows, so it can be edited and accepted again',
      'Use the vocabulary of the interface language, and accept ISO dates in every language',
    ],
    commonMistakes: [
      'Guessing silently: “05/06”, or “friday” on a Friday, saved without showing which date was chosen',
      'An error message on every keystroke while the phrase is still incomplete',
      'Day arithmetic with local-time Date objects, which can skip or repeat a day around daylight saving changes',
      'Turning text that was not understood into some date instead of saying it was not understood',
      'Reading “today” once when the page loads and keeping it after midnight',
    ],
    mobile: [
      'Keep the suggestion list short with rows large enough to tap; the date in each row lets people choose without typing the whole phrase.',
      'Offer a calendar button next to the field: long phrases are slower to type on an on-screen keyboard.',
    ],
    reducedMotion:
      'With reduced motion the suggestion popup and the interpretation line appear with a short opacity change and do not move. The date is always shown as text, so no information depends on motion.',
  },
  useCases: [
    { context: 'Task management', example: 'A due date field that accepts “next fri” or “end of month”.' },
    { context: 'Customer support', example: 'Snoozing a ticket “in 3 days” or until “monday”.' },
    { context: 'Reporting', example: 'Typing “last monday” or “2026-12-01” as the start of a filter.' },
  ],
  interpretationNote:
    'There is no established name for this pattern; “natural language date input” describes it. The demonstration interprets it as a deterministic, rule-based parser with a limited, documented vocabulary in English and German, not as a language model. It treats 18 December 2026, a Friday, as today, so every run shows the same dates.',
  references: [
    { title: 'Combobox Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/', source: 'WAI-ARIA APG' },
    { title: 'Editable Combobox With List Autocomplete Example', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/', source: 'WAI-ARIA APG' },
    { title: 'Understanding Success Criterion 3.3.2: Labels or Instructions', url: 'https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html', source: 'W3C' },
    { title: 'Understanding Success Criterion 3.3.3: Error Suggestion', url: 'https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html', source: 'W3C' },
    { title: 'Intl.DateTimeFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat', source: 'MDN' },
    { title: 'Intl.RelativeTimeFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat', source: 'MDN' },
    { title: '<input type="date">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date', source: 'MDN' },
    { title: '<time>: The (Date) Time element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/time', source: 'MDN' },
  ],
}

function implementation(config: NaturalLanguageDateInputConfig): ImplementationExample[] {
  const { suggestions, liveInterpretation, weekdayRule, numericOrder } = config
  return [
    {
      id: 'parser',
      label: 'Parser (TypeScript)',
      language: 'ts',
      explanation:
        'A rule-based parser for English phrases. It is pure: the reference day is passed in, so it can be tested with a table of phrases. Days are integer day numbers in UTC, so the arithmetic never depends on the time zone.',
      code: String.raw`// parse-date.ts — dates typed the way people say them (English vocabulary).
// Days are integers: days since 1970-01-01 in UTC.
export const WEEKDAY_RULE = '${weekdayRule}' as 'today' | 'next' // what “friday” means on a Friday
export const NUMERIC_ORDER = '${numericOrder}' as 'day-first' | 'month-first' // 05/06 when both orders are valid

export type Parsed =
  | { status: 'ok'; day: number; rule: string }
  | { status: 'empty' | 'unknown' }
  | { status: 'invalid'; message: string }
type Unit = 'day' | 'week' | 'month' | 'year'

const DAY = 86_400_000
export const dayIndex = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m, d) / DAY)
export function parts(day: number) {
  const date = new Date(day * DAY)
  return { y: date.getUTCFullYear(), m: date.getUTCMonth(), d: date.getUTCDate(), dow: date.getUTCDay() }
}
const daysInMonth = (y: number, m: number) => parts(dayIndex(y, m + 1, 0)).d
const isValid = (y: number, m: number, d: number) => m >= 0 && m <= 11 && d >= 1 && d <= daysInMonth(y, m)
const mondayOf = (day: number) => day - ((parts(day).dow + 6) % 7)
const firstOfMonth = (day: number) => day - parts(day).d + 1
function addMonths(day: number, n: number) {
  const { y, m, d } = parts(day)
  const total = y * 12 + m + n
  const year = Math.floor(total / 12)
  const month = total - year * 12
  return dayIndex(year, month, Math.min(d, daysInMonth(year, month))) // 31 Jan + 1 month → 28/29 Feb
}

/** Today in the user's time zone. Read it again when the field gets focus, so it is right after midnight. */
export const todayIndex = (now = new Date()) => dayIndex(now.getFullYear(), now.getMonth(), now.getDate())

const WEEKDAYS = [['sunday', 'sun'], ['monday', 'mon'], ['tuesday', 'tue', 'tues'], ['wednesday', 'wed'], ['thursday', 'thu', 'thur', 'thurs'], ['friday', 'fri'], ['saturday', 'sat']]
const MONTHS = [['january', 'jan'], ['february', 'feb'], ['march', 'mar'], ['april', 'apr'], ['may'], ['june', 'jun'], ['july', 'jul'], ['august', 'aug'], ['september', 'sep', 'sept'], ['october', 'oct'], ['november', 'nov'], ['december', 'dec']]
const NUMBERS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }
const UNITS: Record<string, Unit> = { day: 'day', days: 'day', week: 'week', weeks: 'week', month: 'month', months: 'month', year: 'year', years: 'year' }
const RELATIVE: Record<string, number> = { today: 0, tomorrow: 1, yesterday: -1, 'day after tomorrow': 2, 'day before yesterday': -2 }

const has = (record: object, key: string) => Object.prototype.hasOwnProperty.call(record, key)
const title = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)
function find(lists: string[][], word: string) {
  const index = lists.findIndex((words) => words.includes(word))
  return index === -1 ? null : index
}

/** Lower case, no commas, no abbreviation dots (“dec.”), no ordinal endings (“24th”), single spaces. */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[,;]/g, ' ')
    .replace(/(\d)(st|nd|rd|th)\b/g, '$1')
    .replace(/([a-z])\.(?=\s|$)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.$/, '')
    .replace(/^(?:(?:on|the) )+/, '')
}

export function parseDate(text: string, today: number): Parsed {
  const s = normalize(text)
  if (!s) return { status: 'empty' }
  if (has(RELATIVE, s)) {
    const n = RELATIVE[s]
    return { status: 'ok', day: today + n, rule: n === 0 ? 'today' : 'today ' + (n < 0 ? '− ' : '+ ') + Math.abs(n) + (Math.abs(n) === 1 ? ' day' : ' days') }
  }
  if (s === 'next week') return { status: 'ok', day: mondayOf(today) + 7, rule: 'Monday of next week' }
  if (s === 'next month') return { status: 'ok', day: addMonths(firstOfMonth(today), 1), rule: 'the first day of next month' }
  if (/^(end of (the |this )?month|month end)$/.test(s)) return { status: 'ok', day: addMonths(firstOfMonth(today), 1) - 1, rule: 'the last day of this month' }

  const words = s.split(' ')
  const weekday = find(WEEKDAYS, words[words.length - 1])
  if (weekday !== null && words.length <= 2) {
    const name = title(WEEKDAYS[weekday][0])
    const modifier = words.length === 2 ? words[0] : 'this'
    if (modifier === 'this') {
      const ahead = (weekday - parts(today).dow + 7) % 7
      const day = today + (ahead === 0 && WEEKDAY_RULE === 'next' ? 7 : ahead)
      return { status: 'ok', day, rule: ahead === 0 ? (day === today ? 'today (it is a ' + name + ')' : 'a week from today') : 'the coming ' + name }
    }
    // “next friday” is the Friday of the following calendar week; “last monday” the most recent Monday.
    if (modifier === 'next') return { status: 'ok', day: mondayOf(today) + 7 + ((weekday + 6) % 7), rule: name + ' of next week' }
    if (modifier === 'last') return { status: 'ok', day: today - ((parts(today).dow - weekday + 7) % 7 || 7), rule: 'the most recent ' + name }
  }

  const ahead = /^in (\S+) (\S+)$/.exec(s) ?? /^(\S+) (\S+) from now$/.exec(s)
  const back = /^(\S+) (\S+) ago$/.exec(s)
  const offset = ahead ?? back
  if (offset) {
    const amount = /^\d{1,3}$/.test(offset[1]) ? Number(offset[1]) : has(NUMBERS, offset[1]) ? NUMBERS[offset[1]] : 0
    const unit = has(UNITS, offset[2]) ? UNITS[offset[2]] : null
    if (amount < 1 || unit === null) return { status: 'unknown' }
    const n = ahead ? amount : -amount
    const day = unit === 'day' ? today + n : unit === 'week' ? today + n * 7 : addMonths(today, unit === 'month' ? n : n * 12)
    return { status: 'ok', day, rule: 'today ' + (n < 0 ? '− ' : '+ ') + amount + ' ' + unit + (amount === 1 ? '' : 's') }
  }
  return parseCalendarDate(s, today)
}

type Fields = { day: number; month: number; year: number | null; rule: string }

function fieldsOf(s: string): Fields | null {
  const year = (text: string | undefined) => (text ? Number(text) : null)
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s)
  if (m) return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]), rule: 'an ISO date' }
  m = /^(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?$/.exec(s)
  if (m) return { day: Number(m[1]), month: Number(m[2]) - 1, year: year(m[3]), rule: 'day.month' }
  m = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(s)
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])]
    if (a > 12 && b > 12) return null
    const ambiguous = a <= 12 && b <= 12 && a !== b
    const dayFirst = ambiguous ? NUMERIC_ORDER === 'day-first' : b <= 12
    const rule = ambiguous ? (dayFirst ? 'day/month (setting for ambiguous numbers)' : 'month/day (setting for ambiguous numbers)') : 'the only valid order'
    return { day: dayFirst ? a : b, month: (dayFirst ? b : a) - 1, year: year(m[3]), rule }
  }
  m = /^(\d{1,2})\.? ?(?:of )?([a-z]+)(?: (\d{4}))?$/.exec(s)
  const monthAfter = m ? find(MONTHS, m[2]) : null
  if (m && monthAfter !== null) return { day: Number(m[1]), month: monthAfter, year: year(m[3]), rule: 'the date as written' }
  m = /^([a-z]+) (\d{1,2})(?: (\d{4}))?$/.exec(s)
  const monthBefore = m ? find(MONTHS, m[1]) : null
  if (m && monthBefore !== null) return { day: Number(m[2]), month: monthBefore, year: year(m[3]), rule: 'the date as written' }
  return null
}

function parseCalendarDate(s: string, today: number): Parsed {
  // A weekday in front of the date (“friday december 25 2026”, the form the field shows) must agree with it.
  const [first, ...rest] = s.split(' ')
  const stated = rest.length > 0 ? find(WEEKDAYS, first) : null
  const fields = fieldsOf(stated === null ? s : rest.join(' '))
  if (!fields || fields.month < 0 || fields.month > 11 || fields.day < 1 || fields.day > 31) return { status: 'unknown' }
  const { day, month, year } = fields
  const monthName = title(MONTHS[month][0])
  let index: number | null = null
  if (year !== null) {
    if (!isValid(year, month, day)) return { status: 'invalid', message: monthName + ' ' + year + ' has only ' + daysInMonth(year, month) + ' days' }
    index = dayIndex(year, month, day)
  } else {
    // No year: the next one on or after today (29 February waits for the next leap year).
    if (!isValid(2000, month, day)) return { status: 'invalid', message: monthName + ' has at most ' + daysInMonth(2000, month) + ' days' }
    const thisYear = parts(today).y
    for (let y = thisYear; y <= thisYear + 8 && index === null; y++) if (isValid(y, month, day) && dayIndex(y, month, day) >= today) index = dayIndex(y, month, day)
    if (index === null) return { status: 'unknown' }
  }
  if (stated !== null && parts(index).dow !== stated) return { status: 'invalid', message: 'That date is a ' + title(WEEKDAYS[parts(index).dow][0]) }
  return { status: 'ok', day: index, rule: year === null ? fields.rule + ', the next one (no year given)' : fields.rule }
}

const PHRASES = [
  'today', 'tomorrow', 'yesterday', 'day after tomorrow', 'next week', 'next month', 'end of month',
  ...WEEKDAYS.map((names) => names[0]),
  ...WEEKDAYS.map((names) => 'next ' + names[0]),
  ...WEEKDAYS.map((names) => 'last ' + names[0]),
]

/** Phrases that complete the text (“tom” → “tomorrow”, “in 3” → “in 3 days”), each with its day. */
export function suggest(text: string, today: number, limit = 5) {
  const query = normalize(text)
  if (!query) return []
  const number = /^in (\d{1,3}) ?([a-z]*)$/.exec(query)
  const candidates = number ? ['day', 'week', 'month'].map((unit) => 'in ' + number[1] + ' ' + unit + (number[1] === '1' ? '' : 's')) : PHRASES
  const starts = candidates.filter((phrase) => phrase !== query && phrase.startsWith(query))
  const words = query.length >= 2 ? candidates.filter((phrase) => !phrase.startsWith(query) && phrase.includes(' ' + query)) : []
  return [...starts, ...words].slice(0, limit).flatMap((phrase) => {
    const parsed = parseDate(phrase, today)
    return parsed.status === 'ok' ? [{ phrase, day: parsed.day, rule: parsed.rule }] : []
  })
}`,
      notes: [
        'Add a second vocabulary table (weekdays, months, number words, units and phrases) for each interface language and choose it from the language of the application; ISO dates work in every language.',
        'Test the parser with a table of phrases and a fixed reference day, including month and year ends, 29 February and text that must not be understood.',
      ],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: `The field: a combobox whose listbox ${suggestions ? 'completes partial words' : 'is switched off in this configuration'}, a line under the input that ${liveInterpretation ? 'shows the reading while typing' : 'shows the date after Enter'}, and Enter to accept. The accepted date is shown in a form the parser reads back.`,
      code: String.raw`import { useEffect, useId, useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { parseDate, suggest, todayIndex } from './parse-date'

const SUGGESTIONS = ${suggestions}
const LIVE_INTERPRETATION = ${liveInterpretation}
const DAY = 86_400_000
// The locale of the parser's vocabulary, so the parser can read the accepted date back.
const LOCALE = 'en-US'
const longDate = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const shortDate = new Intl.DateTimeFormat(LOCALE, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })
const format = (day: number) => longDate.format(new Date(day * DAY))
const iso = (day: number) => new Date(day * DAY).toISOString().slice(0, 10)

type Accepted = { day: number; source: string; rule: string }

export function DueDateField({ onDateChange }: { onDateChange: (isoDate: string) => void }) {
  const id = useId()
  const [today, setToday] = useState(() => todayIndex())
  const [text, setText] = useState('')
  const [accepted, setAccepted] = useState<Accepted | null>(null)
  const [editing, setEditing] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [spoken, setSpoken] = useState('')

  const parsed = useMemo(() => parseDate(text, today), [text, today])
  const options = useMemo(() => (SUGGESTIONS && editing ? suggest(text, today) : []), [text, today, editing])
  const expanded = open && options.length > 0

  function accept(source: string, day: number, rule: string) {
    setAccepted({ day, source: source.trim(), rule })
    setText(format(day)) // the parser reads this form back, so Enter on it keeps the date
    setEditing(false)
    setSubmitted(false)
    setOpen(false)
    setActive(-1)
    setSpoken('Due date set to ' + format(day))
    onDateChange(iso(day))
  }

  function choose(index: number) {
    const option = options[index]
    if (option) accept(option.phrase, option.day, option.rule)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (options.length === 0) return
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setOpen(true)
      setActive((index) => (!expanded || index === -1 ? (step === 1 ? 0 : options.length - 1) : (index + step + options.length) % options.length))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (expanded && active >= 0) choose(active)
      else if (editing && parsed.status === 'ok') accept(text, parsed.day, parsed.rule)
      else if (editing && parsed.status !== 'empty') {
        setSubmitted(true)
        setOpen(false)
      }
    } else if (event.key === 'Escape') {
      if (expanded) {
        setOpen(false)
        setActive(-1)
      } else if (accepted) {
        setText(format(accepted.day))
        setEditing(false)
      }
    }
  }

  let line: string
  if (!editing && accepted) line = '“' + accepted.source + '” understood as ' + accepted.rule
  else if (parsed.status === 'empty') line = 'Type a date in your own words, for example “next fri”.'
  else if (submitted && parsed.status === 'invalid') line = parsed.message
  else if (submitted) line = 'This is not a date the field understands. Try “next fri”, “in 3 days” or “24 dec”.'
  else if (!LIVE_INTERPRETATION) line = 'Press Enter to confirm the date.'
  else if (parsed.status === 'ok') line = format(parsed.day) + ' · ' + relative.format(parsed.day - today, 'day')
  else if (parsed.status === 'invalid') line = parsed.message
  else line = options.length > 0 ? 'Keep typing or choose a suggestion.' : 'Not a date yet. Try “tomorrow”, “fri” or “in 3 days”.'

  // Announce the reading once typing pauses, not on every keystroke.
  useEffect(() => {
    if (!LIVE_INTERPRETATION || !editing || parsed.status !== 'ok') return
    const timer = setTimeout(() => setSpoken(line), 900)
    return () => clearTimeout(timer)
  }, [line, editing, parsed.status])

  return (
    <div className="date-field">
      <label htmlFor={id + '-input'}>Due date</label>
      <input
        id={id + '-input'}
        type="text"
        role="combobox"
        aria-expanded={expanded}
        aria-controls={id + '-list'}
        aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? id + '-option-' + active : undefined}
        aria-describedby={id + '-line'}
        aria-invalid={submitted || undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder="e.g. tomorrow, next fri, 24 dec"
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setEditing(true)
          setSubmitted(false)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={(event) => {
          setToday(todayIndex()) // the page may have stayed open past midnight
          if (!editing) event.currentTarget.select()
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      <p id={id + '-line'} className={submitted ? 'date-field-line is-warning' : 'date-field-line'}>
        {line}
      </p>
      <ul id={id + '-list'} role="listbox" aria-label="Suggestions" hidden={!expanded} onMouseDown={(event) => event.preventDefault()}>
        {options.map((option, index) => (
          <li key={option.phrase} id={id + '-option-' + index} role="option" aria-selected={index === active} onClick={() => choose(index)}>
            <span>{option.phrase}</span>
            <span className="visually-hidden">, </span>
            <time dateTime={iso(option.day)}>{shortDate.format(new Date(option.day * DAY))}</time>
          </li>
        ))}
      </ul>
      <p className="visually-hidden" role="status" aria-live="polite">
        {spoken}
      </p>
    </div>
  )
}`,
      notes: [
        'Position the listbox absolutely below the field (or in the top layer with the Popover API) and give the active option a visible highlight; .visually-hidden is the usual screen-reader-only utility.',
        'Show the warning style only after Enter (is-warning); while typing, hints stay neutral.',
      ],
    },
  ]
}

function prompt(config: NaturalLanguageDateInputConfig): string {
  const weekday = config.weekdayRule === 'today' ? 'means today' : 'means the Friday a week later'
  const order = config.numericOrder === 'day-first' ? 'day first (05/06 is 5 June)' : 'month first (05/06 is 6 May)'
  return `Build a natural language date input in React and TypeScript: a “Due date” text field that accepts dates the way people say them and shows the date it understood.

Parser: write a pure, rule-based function parseDate(text, language, today, options) with no external library and no clock inside it. Days are integer day numbers in UTC (days since 1970-01-01). Normalise the text first: case, extra spaces, commas, abbreviation dots (“dec.”), ordinal endings (“24th”), German umlauts. Understand at least, in English: today, tomorrow, yesterday, weekday names and abbreviations (“friday”, “fri”, “this friday”, “next friday”, “last monday”), “in 3 days”, “in 2 weeks”, “3 days ago”, “next week”, “next month”, “end of month”, month and day in both orders with an optional year (“24 dec”, “dec 24”, “december 24 2027”), numeric forms (“12/24”, “12/24/2026”, “2026-12-24”). In German: heute, morgen, übermorgen, gestern, vorgestern, Wochentage („freitag“, „nächsten freitag“, „letzten montag“), „in 3 tagen“, „in 2 wochen“, „vor 3 tagen“, „nächste woche“, „nächsten monat“, „24. dez“, „24.12.“, „24.12.2026“, „monatsende“. The vocabulary follows the language of the interface. Return either a day with the rule that produced it, a problem (a date that does not exist, such as 31 April or 29 February 2027, or a weekday that does not match the date), or “not understood”.

Rules for ambiguous input (document them): a bare weekday is the coming one; typed on that same weekday it ${weekday}. “next friday” is always the Friday of the following calendar week (weeks start on Monday); “last monday” is the most recent Monday before today. “next week” is the Monday of the following week, “next month” its first day, “end of month” the last day of the current month. “in 1 month” keeps the day of the month and shortens it to the last day of a shorter month. A date without a year is the next one on or after today (29 February: the next leap year). Two numbers with a slash are read in the only order that gives a valid date; when both orders are valid, read them ${order}. Dotted dates are always day first, ISO dates year first.

Field: a labelled input with role="combobox", aria-autocomplete="list", aria-expanded, aria-controls, aria-activedescendant and aria-describedby pointing at a line below it. ${config.liveInterpretation ? 'While typing, that line shows the understood date in full (“Thursday, 24 December 2026”), how far away it is (“in 6 days”) and the rule used (“Understood as the coming Thursday”).' : 'Live interpretation is off: while typing, the line only says “Press Enter to confirm the date”; the date appears after Enter.'} ${config.suggestions ? 'A listbox below completes partial words (“tom” → “tomorrow”, “in 3” → “in 3 days”, “fri” → “friday”, “next friday”, “last friday”), at most five entries, each with its short date on the right; ArrowDown and ArrowUp move the active option while focus stays in the input, Enter or a click accepts it, Escape closes the list.' : 'There is no suggestion list in this configuration.'} Text that is not understood while typing gets a calm, neutral hint with examples, never an error tone. Enter accepts: the input then shows the resolved date in full, a line says how the text was understood (“‘next fri’ understood as Friday of next week”), and typing edits it again; the parser must read the shown date back. Enter on text that is not understood shows a clear inline message with examples and sets aria-invalid.

Accessibility: announce the reading in a polite live region after about 900 ms without typing and the accepted date after Enter, never on every keystroke. Keep a visible focus style on the field. Show weekday and year so a misreading is visible before it is saved.

Motion: the listbox fades in and moves 4 px over about 180 ms with cubic-bezier(0.22, 1, 0.36, 1); the interpretation line fades in with a 3 px lift when the reading changes. With prefers-reduced-motion, use opacity only.

Tests: a table of phrases and expected dates in both languages relative to a fixed day (for example Friday 18 December 2026), month and year ends, 29 February, rejected input, and the keyboard model of the suggestion list.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<NaturalLanguageDateInputConfig>)
