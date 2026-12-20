/**
 * A small, rule-based parser for dates written the way people say them, in English and German.
 *
 * Pure functions only: text, language, reference day and options go in, a result comes out. Days are integers
 * (days since 1970-01-01, UTC, see `@/lib/calendar`), so nothing depends on the clock or the time zone of the
 * machine. The vocabulary is deliberately limited and documented; anything else is reported as not understood.
 *
 * Rules (also stated in the documentation):
 * - A bare weekday (“friday”, “this friday”, “on friday”) is the coming one, 0–6 days ahead. Typed on that same
 *   weekday, `weekdayRule` decides: `today` means today, `next` means a week from today.
 * - “next friday” is always the Friday of the following calendar week (weeks start on Monday).
 * - “last monday” is the most recent Monday before today (1–7 days back).
 * - “next week” is the Monday of the following week, “next month” the first day of the following month.
 * - “in 1 month” keeps the day of the month and shortens it to the last day when the target month is shorter.
 * - A date without a year is the next one on or after today (29 February: the next leap year).
 * - Two numbers with a slash (05/06) are read in the only order that gives a valid date; when both orders are
 *   valid, `numericOrder` decides. Dotted dates (24.12.) are always day first, ISO dates (2026-12-24) year first.
 */
import { addMonths, addYears, dayIndex, dayParts, daysInMonth, firstOfMonth, isValidDate, monthKey, startOfWeek } from '@/lib/calendar'
import type { Language } from '@/i18n/language'

export type WeekdayRule = 'today' | 'next'
export type NumericOrder = 'day-first' | 'month-first'
export interface ParseOptions {
  weekdayRule: WeekdayRule
  numericOrder: NumericOrder
}
export const DEFAULT_OPTIONS: ParseOptions = { weekdayRule: 'today', numericOrder: 'day-first' }

export type Unit = 'day' | 'week' | 'month' | 'year'

/** How a text was understood. The demonstration turns this into a sentence. */
export type Reading =
  /** today, tomorrow, “in 3 days”, “2 weeks ago”. `clamped`: “in 1 month” on 31 January gave 28 February. */
  | { kind: 'relative'; amount: number; unit: Unit; clamped: boolean }
  /** “friday”, “this friday”. `sameDay`: typed on a Friday (the weekday rule decided). */
  | { kind: 'weekday'; weekday: number; sameDay: boolean }
  | { kind: 'next-weekday'; weekday: number }
  | { kind: 'last-weekday'; weekday: number }
  | { kind: 'next-week' }
  | { kind: 'next-month' }
  | { kind: 'end-of-month' }
  /**
   * A calendar date. `form`: how it was written. `ambiguous`: the order chosen by the option when both orders of
   * two numbers were valid (null when only one order was possible or the form fixes it).
   */
  | { kind: 'date'; form: 'words' | 'numeric' | 'dotted' | 'iso'; yearGiven: boolean; ambiguous: NumericOrder | null }

export type Problem =
  /** The month never has this day (`year` null) or not in that year (29 February 2027). `month` from 0. */
  | { kind: 'no-such-day'; month: number; day: number; year: number | null }
  /** “friday 24 december 2026”: the date exists but is another weekday (`weekday`, 0 = Sunday). */
  | { kind: 'weekday-mismatch'; date: number; weekday: number }

export type ParseResult =
  | { status: 'ok'; day: number; reading: Reading }
  | { status: 'empty' }
  | { status: 'unknown' }
  | { status: 'invalid'; problem: Problem }

/* ———————————————————— Vocabulary ———————————————————— */

interface Vocabulary {
  /** Index = weekday (0 = Sunday); the first word is the full name. */
  weekdays: string[][]
  /** Index = month (0 = January); the first word is the full name. */
  months: string[][]
  numbers: Record<string, number>
  units: Record<string, Unit>
  relativeDays: Record<string, number>
  /** Words in front of a phrase that change nothing (“on friday”, „am freitag“, „den 24.12.“). */
  filler: RegExp
  thisWords: string[]
  nextWords: string[]
  lastWords: string[]
  nextWeek: string[]
  nextMonth: string[]
  endOfMonth: string[]
  future: RegExp[]
  past: RegExp[]
}

const EN: Vocabulary = {
  weekdays: [['sunday', 'sun'], ['monday', 'mon'], ['tuesday', 'tue', 'tues'], ['wednesday', 'wed'], ['thursday', 'thu', 'thur', 'thurs'], ['friday', 'fri'], ['saturday', 'sat']],
  months: [['january', 'jan'], ['february', 'feb'], ['march', 'mar'], ['april', 'apr'], ['may'], ['june', 'jun'], ['july', 'jul'], ['august', 'aug'], ['september', 'sep', 'sept'], ['october', 'oct'], ['november', 'nov'], ['december', 'dec']],
  numbers: { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 },
  units: { day: 'day', days: 'day', week: 'week', weeks: 'week', month: 'month', months: 'month', year: 'year', years: 'year' },
  relativeDays: { today: 0, tomorrow: 1, yesterday: -1, 'day after tomorrow': 2, 'the day after tomorrow': 2, 'day before yesterday': -2, 'the day before yesterday': -2 },
  filler: /^(?:(?:on|the) )+/,
  thisWords: ['this'],
  nextWords: ['next'],
  lastWords: ['last'],
  nextWeek: ['next week'],
  nextMonth: ['next month'],
  endOfMonth: ['end of month', 'end of the month', 'end of this month', 'month end'],
  future: [/^in (\S+) (\S+)$/, /^(\S+) (\S+) from now$/],
  past: [/^(\S+) (\S+) ago$/],
}

const GERMAN_NEXT = ['naechste', 'naechsten', 'naechster', 'naechstes']

/** German words are compared without umlauts (see `normalize`): „nächste“ and „naechste“ are the same word. */
const DE: Vocabulary = {
  weekdays: [['sonntag', 'so'], ['montag', 'mo'], ['dienstag', 'di'], ['mittwoch', 'mi'], ['donnerstag', 'do'], ['freitag', 'fr'], ['samstag', 'sa', 'sonnabend']],
  months: [['januar', 'jan', 'jaenner'], ['februar', 'feb'], ['maerz', 'maer', 'mrz'], ['april', 'apr'], ['mai'], ['juni', 'jun'], ['juli', 'jul'], ['august', 'aug'], ['september', 'sep', 'sept'], ['oktober', 'okt'], ['november', 'nov'], ['dezember', 'dez']],
  numbers: { ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eins: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12 },
  units: { tag: 'day', tage: 'day', tagen: 'day', woche: 'week', wochen: 'week', monat: 'month', monate: 'month', monaten: 'month', jahr: 'year', jahre: 'year', jahren: 'year' },
  relativeDays: { heute: 0, morgen: 1, uebermorgen: 2, gestern: -1, vorgestern: -2 },
  filler: /^(?:(?:am|den) )+/,
  thisWords: ['diesen', 'dieser', 'diese'],
  nextWords: GERMAN_NEXT,
  lastWords: ['letzten', 'letzter', 'letzte', 'vergangenen'],
  nextWeek: GERMAN_NEXT.map((word) => `${word} woche`),
  nextMonth: GERMAN_NEXT.map((word) => `${word} monat`),
  endOfMonth: ['monatsende', 'zum monatsende', 'ende des monats', 'ende dieses monats', 'ende monat'],
  future: [/^in (\S+) (\S+)$/],
  past: [/^vor (\S+) (\S+)$/],
}

const VOCABULARY: Record<Language, Vocabulary> = { en: EN, de: DE }

/** The longest amount “in N days” accepts; larger numbers are not understood. */
export const MAX_AMOUNT = 999

/* ———————————————————— Parsing ———————————————————— */

/**
 * Lower case, umlauts as two letters, no commas, no abbreviation dots (“dez.”), no ordinal endings (“24th”),
 * single spaces and no dot at the end (“24.12.” → “24.12”).
 */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[,;]/g, ' ')
    .replace(/(\d)(st|nd|rd|th)\b/g, '$1')
    .replace(/([a-z])\.(?=\s|$)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.$/, '')
}

const indexOfWord = (lists: string[][], word: string) => {
  const index = lists.findIndex((words) => words.includes(word))
  return index === -1 ? null : index
}

function amountOf(vocabulary: Vocabulary, word: string): number | null {
  const amount = /^\d+$/.test(word) ? Number(word) : (vocabulary.numbers[word] ?? null)
  return amount !== null && amount >= 1 && amount <= MAX_AMOUNT ? amount : null
}

const ok = (day: number, reading: Reading): ParseResult => ({ status: 'ok', day, reading })
const UNKNOWN: ParseResult = { status: 'unknown' }

/** The coming `weekday` (0–6 days ahead); on that same weekday the rule decides between today and next week. */
export function upcomingWeekday(today: number, weekday: number, rule: WeekdayRule) {
  const ahead = (weekday - dayParts(today).dow + 7) % 7
  return today + (ahead === 0 && rule === 'next' ? 7 : ahead)
}

/** The `weekday` of the calendar week after the current one (weeks start on Monday). */
export const weekdayOfNextWeek = (today: number, weekday: number) => startOfWeek(today, 'monday') + 7 + ((weekday + 6) % 7)

/** The most recent `weekday` before today: 1–7 days back. */
export const previousWeekday = (today: number, weekday: number) => today - ((dayParts(today).dow - weekday + 7) % 7 || 7)

export function shiftDay(today: number, amount: number, unit: Unit) {
  switch (unit) {
    case 'day':
      return today + amount
    case 'week':
      return today + amount * 7
    case 'month':
      return addMonths(today, amount)
    case 'year':
      return addYears(today, amount)
  }
}

/** Parses `text` relative to the day `today` in the vocabulary of `language`. */
export function parseDate(text: string, language: Language, today: number, options: ParseOptions = DEFAULT_OPTIONS): ParseResult {
  const vocabulary = VOCABULARY[language]
  const phrase = normalize(text).replace(vocabulary.filler, '')
  if (!phrase) return { status: 'empty' }

  if (Object.hasOwn(vocabulary.relativeDays, phrase)) {
    const amount = vocabulary.relativeDays[phrase]
    return ok(today + amount, { kind: 'relative', amount, unit: 'day', clamped: false })
  }
  if (vocabulary.nextWeek.includes(phrase)) return ok(startOfWeek(today, 'monday') + 7, { kind: 'next-week' })
  if (vocabulary.nextMonth.includes(phrase)) return ok(firstOfMonth(monthKey(today) + 1), { kind: 'next-month' })
  if (vocabulary.endOfMonth.includes(phrase)) return ok(firstOfMonth(monthKey(today) + 1) - 1, { kind: 'end-of-month' })

  const words = phrase.split(' ')
  const weekday = indexOfWord(vocabulary.weekdays, words[words.length - 1])
  if (weekday !== null && words.length <= 2) {
    const modifier = words.length === 2 ? words[0] : null
    if (modifier === null || vocabulary.thisWords.includes(modifier)) {
      const day = upcomingWeekday(today, weekday, options.weekdayRule)
      return ok(day, { kind: 'weekday', weekday, sameDay: dayParts(today).dow === weekday })
    }
    if (vocabulary.nextWords.includes(modifier)) return ok(weekdayOfNextWeek(today, weekday), { kind: 'next-weekday', weekday })
    if (vocabulary.lastWords.includes(modifier)) return ok(previousWeekday(today, weekday), { kind: 'last-weekday', weekday })
  }

  for (const [patterns, sign] of [[vocabulary.future, 1], [vocabulary.past, -1]] as const) {
    for (const pattern of patterns) {
      const match = pattern.exec(phrase)
      if (!match) continue
      const amount = amountOf(vocabulary, match[1])
      const unit = Object.hasOwn(vocabulary.units, match[2]) ? vocabulary.units[match[2]] : null
      if (amount === null || unit === null) return UNKNOWN
      const day = shiftDay(today, sign * amount, unit)
      const clamped = (unit === 'month' || unit === 'year') && dayParts(day).d !== dayParts(today).d
      return ok(day, { kind: 'relative', amount: sign * amount, unit, clamped })
    }
  }

  return parseCalendarDate(phrase, vocabulary, today, options)
}

/** Longest month length in any year (February: 29). */
const longestMonth = (month: number) => (month === 1 ? 29 : daysInMonth(2000, month))

function parseCalendarDate(phrase: string, vocabulary: Vocabulary, today: number, options: ParseOptions): ParseResult {
  // A weekday in front of a date (“friday 25 december 2026”, the form the field shows after Enter) must agree with it.
  let text = phrase
  let stated: number | null = null
  const space = text.indexOf(' ')
  if (space > 0) {
    const weekday = indexOfWord(vocabulary.weekdays, text.slice(0, space))
    if (weekday !== null) {
      stated = weekday
      text = text.slice(space + 1).replace(vocabulary.filler, '')
    }
  }

  let match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(text)
  if (match) return calendarDay(Number(match[3]), Number(match[2]) - 1, Number(match[1]), { kind: 'date', form: 'iso', yearGiven: true, ambiguous: null }, today, stated)

  match = /^(\d{1,2})\.(\d{1,2})(?:\.(\d{2}|\d{4}))?$/.exec(text)
  if (match) {
    const year = yearOf(match[3])
    return calendarDay(Number(match[1]), Number(match[2]) - 1, year, { kind: 'date', form: 'dotted', yearGiven: year !== null, ambiguous: null }, today, stated)
  }

  match = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?$/.exec(text)
  if (match) {
    const [a, b] = [Number(match[1]), Number(match[2])]
    const aMonth = a >= 1 && a <= 12
    const bMonth = b >= 1 && b <= 12
    let dayFirst: boolean
    let ambiguous: NumericOrder | null = null
    if (aMonth && bMonth && a !== b) {
      ambiguous = options.numericOrder
      dayFirst = ambiguous === 'day-first'
    } else if (bMonth) dayFirst = true
    else if (aMonth) dayFirst = false
    else return UNKNOWN
    const year = yearOf(match[3])
    const [day, month] = dayFirst ? [a, b] : [b, a]
    return calendarDay(day, month - 1, year, { kind: 'date', form: 'numeric', yearGiven: year !== null, ambiguous }, today, stated)
  }

  match = /^(\d{1,2})\.? ?(?:of )?([a-z]+)(?: (\d{4}))?$/.exec(text)
  const dayFirst = match ? indexOfWord(vocabulary.months, match[2]) : null
  if (match && dayFirst !== null) {
    const year = match[3] ? Number(match[3]) : null
    return calendarDay(Number(match[1]), dayFirst, year, { kind: 'date', form: 'words', yearGiven: year !== null, ambiguous: null }, today, stated)
  }

  match = /^([a-z]+) (\d{1,2})(?: (\d{4}))?$/.exec(text)
  const monthFirst = match ? indexOfWord(vocabulary.months, match[1]) : null
  if (match && monthFirst !== null) {
    const year = match[3] ? Number(match[3]) : null
    return calendarDay(Number(match[2]), monthFirst, year, { kind: 'date', form: 'words', yearGiven: year !== null, ambiguous: null }, today, stated)
  }

  return UNKNOWN
}

/** “26” → 2026; four digits stay; none → null. */
function yearOf(text: string | undefined): number | null {
  if (!text) return null
  const year = Number(text)
  return text.length === 2 ? 2000 + year : year
}

function calendarDay(day: number, month: number, year: number | null, reading: Reading, today: number, stated: number | null): ParseResult {
  if (month < 0 || month > 11 || day < 1 || day > 31) return UNKNOWN
  let index: number | null = null
  if (year !== null) {
    if (year < 1000 || year > 9999) return UNKNOWN
    if (!isValidDate(year, month, day)) return { status: 'invalid', problem: { kind: 'no-such-day', month, day, year } }
    index = dayIndex(year, month, day)
  } else {
    if (day > longestMonth(month)) return { status: 'invalid', problem: { kind: 'no-such-day', month, day, year: null } }
    // The next one on or after today; 29 February waits for the next leap year (at most eight years away).
    const first = dayParts(today).y
    for (let candidate = first; candidate <= first + 8 && index === null; candidate++) {
      if (isValidDate(candidate, month, day) && dayIndex(candidate, month, day) >= today) index = dayIndex(candidate, month, day)
    }
    if (index === null) return UNKNOWN
  }
  if (stated !== null && dayParts(index).dow !== stated) return { status: 'invalid', problem: { kind: 'weekday-mismatch', date: index, weekday: dayParts(index).dow } }
  return ok(index, reading)
}

/* ———————————————————— Suggestions ———————————————————— */

export interface Suggestion {
  /** The completed phrase as it is shown and put into the field (“tomorrow”, „nächsten freitag“). */
  phrase: string
  day: number
  reading: Reading
}

interface Phrasebook {
  fixed: string[]
  weekdays: string[]
  next: string
  last: string
  months: string[]
  /** “in 3 days” / „in 3 tagen“. */
  inFuture: (amount: number, unit: Unit) => string
  /** “3 days ago” / „vor 3 tagen“. */
  inPast: (amount: number, unit: Unit) => string
  /** Matches the start of a future or past phrase with a number: the number, then a possibly partial unit word. */
  futureStart: RegExp
  pastStart: RegExp
  /** “24 december” / „24. dezember“. */
  dayMonth: (day: number, month: number) => string
  dayStart: RegExp
}

const plural = (amount: number, one: string, other: string) => (amount === 1 ? one : other)

const PHRASES: Record<Language, Phrasebook> = {
  en: {
    fixed: ['today', 'tomorrow', 'yesterday', 'day after tomorrow', 'day before yesterday', 'next week', 'next month', 'end of month'],
    weekdays: EN.weekdays.map((words) => words[0]),
    next: 'next',
    last: 'last',
    months: EN.months.map((words) => words[0]),
    inFuture: (amount, unit) => `in ${amount} ${plural(amount, unit, `${unit}s`)}`,
    inPast: (amount, unit) => `${amount} ${plural(amount, unit, `${unit}s`)} ago`,
    futureStart: /^in (\d{1,3}) ?([a-z]*)$/,
    pastStart: /^(\d{1,3}) ?([a-z]*)$/,
    dayMonth: (day, month) => `${day} ${EN.months[month][0]}`,
    dayStart: /^(\d{1,2}) ?([a-z]*)$/,
  },
  de: {
    fixed: ['heute', 'morgen', 'übermorgen', 'gestern', 'vorgestern', 'nächste woche', 'nächsten monat', 'monatsende'],
    weekdays: DE.weekdays.map((words) => words[0]),
    next: 'nächsten',
    last: 'letzten',
    months: ['januar', 'februar', 'märz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'],
    inFuture: (amount, unit) => `in ${amount} ${GERMAN_UNITS[unit][amount === 1 ? 0 : 1]}`,
    inPast: (amount, unit) => `vor ${amount} ${GERMAN_UNITS[unit][amount === 1 ? 0 : 1]}`,
    futureStart: /^in (\d{1,3}) ?([a-z]*)$/,
    pastStart: /^vor (\d{1,3}) ?([a-z]*)$/,
    dayMonth: (day, month) => `${day}. ${PHRASES.de.months[month]}`,
    dayStart: /^(\d{1,2})\.? ?([a-z]*)$/,
  },
}

/** German unit words after „in“ and „vor“ (dative): singular, plural. */
const GERMAN_UNITS: Record<Unit, [string, string]> = { day: ['tag', 'tagen'], week: ['woche', 'wochen'], month: ['monat', 'monaten'], year: ['jahr', 'jahren'] }

const SUGGESTED_UNITS: Unit[] = ['day', 'week', 'month']

/**
 * Phrases that complete `text`, each with the day it stands for. Phrases that start with the text come first,
 * then “next …” and “last …” phrases whose weekday starts with it (“fri” → “next friday”). The text itself is not
 * suggested.
 */
export function suggest(text: string, language: Language, today: number, options: ParseOptions = DEFAULT_OPTIONS, limit = 5): Suggestion[] {
  const query = normalize(text)
  if (!query) return []
  const book = PHRASES[language]
  const candidates: string[] = []

  // Numbers: “in 3” → “in 3 days”, „24.“ → „24. dezember“, “3 d” → “3 days ago”.
  const future = book.futureStart.exec(query)
  if (future) for (const unit of SUGGESTED_UNITS) candidates.push(book.inFuture(Number(future[1]), unit))
  const dayStart = book.dayStart.exec(query)
  if (dayStart) {
    const day = Number(dayStart[1])
    // The months in which this day comes next, nearest first.
    const months = Array.from({ length: 12 }, (_, offset) => (dayParts(today).m + offset) % 12)
    for (const month of months) {
      const phrase = book.dayMonth(day, month)
      const result = parseDate(phrase, language, today, options)
      if (result.status === 'ok') candidates.push(phrase)
    }
  }
  const past = book.pastStart.exec(query)
  if (past && (language === 'de' || past[2])) for (const unit of SUGGESTED_UNITS) candidates.push(book.inPast(Number(past[1]), unit))

  // Words, in a useful order: relative days and periods, then weekdays by date.
  const byDate = (phrases: string[]) =>
    phrases
      .map((phrase) => ({ phrase, result: parseDate(phrase, language, today, options) }))
      .sort((a, b) => (a.result.status === 'ok' && b.result.status === 'ok' ? a.result.day - b.result.day : 0))
      .map((entry) => entry.phrase)
  const withNext = byDate(book.weekdays.map((weekday) => `${book.next} ${weekday}`))
  const withLast = byDate(book.weekdays.map((weekday) => `${book.last} ${weekday}`)).reverse()
  candidates.push(...book.fixed, ...byDate(book.weekdays), ...withNext, ...withLast)
  // Only “next …” and “last …” are offered for a later word (“fri” → “next friday”), so that “tom” does not
  // also bring up “day after tomorrow”.
  const modified = new Set([...withNext, ...withLast])

  const starts: string[] = []
  const words: string[] = []
  for (const phrase of new Set(candidates)) {
    const normalized = normalize(phrase)
    if (normalized === query) continue
    if (normalized.startsWith(query)) starts.push(phrase)
    else if (query.length >= 2 && modified.has(phrase) && normalized.includes(` ${query}`)) words.push(phrase)
  }

  const suggestions: Suggestion[] = []
  for (const phrase of [...starts, ...words]) {
    if (suggestions.length >= limit) break
    const result = parseDate(phrase, language, today, options)
    if (result.status === 'ok') suggestions.push({ phrase, day: result.day, reading: result.reading })
  }
  return suggestions
}
