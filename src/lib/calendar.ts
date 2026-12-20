/**
 * Calendar arithmetic for demonstrations that show dates.
 *
 * A day is an integer: the number of days since 1970-01-01 in UTC. Nothing computed here depends on the time
 * zone or the clock of the machine, so a demonstration renders the same everywhere and on every day.
 * This file holds numbers only. Month and weekday names are text and belong to the demonstration that shows them.
 */
export const DAY_MS = 86_400_000

export type WeekStart = 'monday' | 'sunday'

/** Day number of a calendar date. `month` counts from 0. Values out of range roll over, as in `Date.UTC`. */
export const dayIndex = (year: number, month: number, day: number) => Math.round(Date.UTC(year, month, day) / DAY_MS)

/** Year, month (from 0), day of the month and weekday (0 = Sunday) of a day number. */
export function dayParts(index: number) {
  const date = new Date(index * DAY_MS)
  return { y: date.getUTCFullYear(), m: date.getUTCMonth(), d: date.getUTCDate(), dow: date.getUTCDay() }
}

/** A `Date` at midnight UTC of the day, for `Intl.DateTimeFormat` with `timeZone: 'UTC'`. */
export const toDate = (index: number) => new Date(index * DAY_MS)

/** Demonstrations treat 18 December 2026 (a Friday) as “today”. */
export const DEMO_TODAY = dayIndex(2026, 11, 18)

export const daysInMonth = (year: number, month: number) => dayParts(dayIndex(year, month + 1, 0)).d

/** A month as one number (`year * 12 + month`), so months can be compared and stepped. */
export const monthKey = (index: number) => {
  const { y, m } = dayParts(index)
  return y * 12 + m
}

export const monthOfKey = (key: number) => ({ year: Math.floor(key / 12), month: ((key % 12) + 12) % 12 })

/** First day of the month a month key stands for. */
export const firstOfMonth = (key: number) => {
  const { year, month } = monthOfKey(key)
  return dayIndex(year, month, 1)
}

/** The same day of the month `delta` months away, clamped to the length of the target month (31 Jan + 1 → 28 Feb). */
export function addMonths(index: number, delta: number) {
  const { d } = dayParts(index)
  const { year, month } = monthOfKey(monthKey(index) + delta)
  return dayIndex(year, month, Math.min(d, daysInMonth(year, month)))
}

export const addYears = (index: number, delta: number) => addMonths(index, delta * 12)

/** Position of a day in its week: 0 for the first day of the week, 6 for the last. */
export const weekdayPosition = (index: number, weekStart: WeekStart) => (dayParts(index).dow - (weekStart === 'monday' ? 1 : 0) + 7) % 7

/** First day of the week that contains the day. */
export const startOfWeek = (index: number, weekStart: WeekStart) => index - weekdayPosition(index, weekStart)

/** Weeks of a month as rows of seven day numbers. A place outside the month is `null`. */
export function monthWeeks(key: number, weekStart: WeekStart): Array<Array<number | null>> {
  const { year, month } = monthOfKey(key)
  const first = dayIndex(year, month, 1)
  const cells: Array<number | null> = [
    ...Array.from({ length: weekdayPosition(first, weekStart) }, () => null),
    ...Array.from({ length: daysInMonth(year, month) }, (_, i) => first + i),
  ]
  while (cells.length % 7 !== 0) cells.push(null)
  const weeks: Array<Array<number | null>> = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

/** `2026-12-18`: the form of the `datetime` attribute and of `<input type="date">` values. */
export function isoDate(index: number) {
  const { y, m, d } = dayParts(index)
  return `${String(y).padStart(4, '0')}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

/** Day number of an ISO date (`2026-12-18`), or `null` when the text is not a date that exists. */
export function parseIsoDate(text: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim())
  if (!match) return null
  const [year, month, day] = [Number(match[1]), Number(match[2]) - 1, Number(match[3])]
  return isValidDate(year, month, day) ? dayIndex(year, month, day) : null
}

/** Whether the calendar has this date (`month` from 0): 31 April and 29 February 2027 do not exist. */
export const isValidDate = (year: number, month: number, day: number) =>
  Number.isInteger(year) && Number.isInteger(month) && Number.isInteger(day) && month >= 0 && month <= 11 && day >= 1 && day <= daysInMonth(year, month)

/** ISO 8601 week: weeks start on Monday, and week 1 is the week with the year's first Thursday. */
export function isoWeek(index: number) {
  const thursday = startOfWeek(index, 'monday') + 3
  const year = dayParts(thursday).y
  return { year, week: Math.floor((thursday - dayIndex(year, 0, 1)) / 7) + 1 }
}
