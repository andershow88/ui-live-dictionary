import { describe, expect, it } from 'vitest'
import {
  DEMO_TODAY,
  addMonths,
  addYears,
  dayIndex,
  dayParts,
  daysInMonth,
  firstOfMonth,
  isValidDate,
  isoDate,
  isoWeek,
  monthKey,
  monthOfKey,
  monthWeeks,
  parseIsoDate,
  startOfWeek,
  toDate,
  weekdayPosition,
} from './calendar'

describe('calendar arithmetic', () => {
  it('turns a date into a day number and back', () => {
    expect(dayIndex(1970, 0, 1)).toBe(0)
    expect(dayIndex(1970, 0, 2)).toBe(1)
    expect(dayParts(dayIndex(2026, 11, 18))).toEqual({ y: 2026, m: 11, d: 18, dow: 5 })
    expect(dayParts(dayIndex(2024, 1, 29))).toEqual({ y: 2024, m: 1, d: 29, dow: 4 })
    expect(dayParts(dayIndex(1969, 11, 31))).toEqual({ y: 1969, m: 11, d: 31, dow: 3 })
  })

  it('rolls values that are out of range into the next month or year', () => {
    expect(isoDate(dayIndex(2026, 11, 32))).toBe('2027-01-01')
    expect(isoDate(dayIndex(2026, 12, 1))).toBe('2027-01-01')
    expect(isoDate(dayIndex(2027, 0, 0))).toBe('2026-12-31')
  })

  it('treats 18 December 2026, a Friday, as today', () => {
    expect(isoDate(DEMO_TODAY)).toBe('2026-12-18')
    expect(dayParts(DEMO_TODAY).dow).toBe(5)
    expect(toDate(DEMO_TODAY).toISOString()).toBe('2026-12-18T00:00:00.000Z')
  })

  it('knows the length of every month, leap years included', () => {
    expect(Array.from({ length: 12 }, (_, month) => daysInMonth(2026, month))).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])
    expect(daysInMonth(2024, 1)).toBe(29)
    expect(daysInMonth(2000, 1)).toBe(29)
    expect(daysInMonth(1900, 1)).toBe(28)
    expect(daysInMonth(2100, 1)).toBe(28)
  })

  it('numbers months so they can be stepped across a year', () => {
    const december = monthKey(DEMO_TODAY)
    expect(monthOfKey(december)).toEqual({ year: 2026, month: 11 })
    expect(monthOfKey(december + 1)).toEqual({ year: 2027, month: 0 })
    expect(monthOfKey(december - 12)).toEqual({ year: 2025, month: 11 })
    expect(isoDate(firstOfMonth(december + 2))).toBe('2027-02-01')
  })

  it('adds months and clamps the day to the length of the target month', () => {
    expect(isoDate(addMonths(dayIndex(2026, 0, 31), 1))).toBe('2026-02-28')
    expect(isoDate(addMonths(dayIndex(2024, 0, 31), 1))).toBe('2024-02-29')
    expect(isoDate(addMonths(dayIndex(2026, 11, 18), 1))).toBe('2027-01-18')
    expect(isoDate(addMonths(dayIndex(2026, 2, 31), -1))).toBe('2026-02-28')
    expect(isoDate(addMonths(dayIndex(2026, 0, 15), -13))).toBe('2024-12-15')
    expect(isoDate(addYears(dayIndex(2024, 1, 29), 1))).toBe('2025-02-28')
    expect(isoDate(addYears(dayIndex(2024, 1, 29), 4))).toBe('2028-02-29')
  })

  it('finds the start of the week for both conventions', () => {
    // 18 December 2026 is a Friday.
    expect(weekdayPosition(DEMO_TODAY, 'monday')).toBe(4)
    expect(weekdayPosition(DEMO_TODAY, 'sunday')).toBe(5)
    expect(isoDate(startOfWeek(DEMO_TODAY, 'monday'))).toBe('2026-12-14')
    expect(isoDate(startOfWeek(DEMO_TODAY, 'sunday'))).toBe('2026-12-13')
    // A Sunday is the last day of a Monday week and the first of a Sunday week.
    const sunday = dayIndex(2026, 11, 20)
    expect(isoDate(startOfWeek(sunday, 'monday'))).toBe('2026-12-14')
    expect(isoDate(startOfWeek(sunday, 'sunday'))).toBe('2026-12-20')
  })

  it('lays a month out in whole weeks', () => {
    const december = monthWeeks(monthKey(DEMO_TODAY), 'monday')
    // 1 December 2026 is a Tuesday: one empty place first; the month ends on a Thursday.
    expect(december).toHaveLength(5)
    expect(december.every((week) => week.length === 7)).toBe(true)
    expect(december[0].map((day) => (day === null ? null : dayParts(day).d))).toEqual([null, 1, 2, 3, 4, 5, 6])
    expect(december[4].map((day) => (day === null ? null : dayParts(day).d))).toEqual([28, 29, 30, 31, null, null, null])
    const sundayFirst = monthWeeks(monthKey(DEMO_TODAY), 'sunday')
    expect(sundayFirst[0].map((day) => (day === null ? null : dayParts(day).d))).toEqual([null, null, 1, 2, 3, 4, 5])
    // February 2026 starts on a Sunday: six places empty in a Monday week, and exactly four weeks in a Sunday week.
    const february = monthKey(dayIndex(2026, 1, 1))
    expect(monthWeeks(february, 'monday')).toHaveLength(5)
    expect(monthWeeks(february, 'sunday')).toHaveLength(4)
    // Every day of the month appears exactly once.
    for (const start of ['monday', 'sunday'] as const) {
      for (let key = monthKey(dayIndex(2024, 0, 1)); key < monthKey(dayIndex(2029, 0, 1)); key++) {
        const { year, month } = monthOfKey(key)
        const days = monthWeeks(key, start).flat().filter((day): day is number => day !== null)
        expect(days).toEqual(Array.from({ length: daysInMonth(year, month) }, (_, i) => dayIndex(year, month, 1) + i))
      }
    }
  })

  it('writes and reads ISO dates', () => {
    expect(isoDate(dayIndex(2026, 0, 5))).toBe('2026-01-05')
    expect(parseIsoDate('2026-12-18')).toBe(DEMO_TODAY)
    expect(parseIsoDate(' 2024-02-29 ')).toBe(dayIndex(2024, 1, 29))
    expect(parseIsoDate('2026-02-29')).toBeNull()
    expect(parseIsoDate('2026-13-01')).toBeNull()
    expect(parseIsoDate('2026-04-31')).toBeNull()
    expect(parseIsoDate('2026-4-3')).toBeNull()
    expect(parseIsoDate('18.12.2026')).toBeNull()
    expect(parseIsoDate('')).toBeNull()
  })

  it('tells dates that exist from dates that do not', () => {
    expect(isValidDate(2026, 11, 31)).toBe(true)
    expect(isValidDate(2026, 3, 31)).toBe(false)
    expect(isValidDate(2027, 1, 29)).toBe(false)
    expect(isValidDate(2028, 1, 29)).toBe(true)
    expect(isValidDate(2026, 12, 1)).toBe(false)
    expect(isValidDate(2026, 0, 0)).toBe(false)
    expect(isValidDate(2026, 0, 1.5)).toBe(false)
  })

  it('numbers weeks as ISO 8601 does', () => {
    expect(isoWeek(DEMO_TODAY)).toEqual({ year: 2026, week: 51 })
    // 2026 starts on a Thursday and has 53 weeks.
    expect(isoWeek(dayIndex(2026, 0, 1))).toEqual({ year: 2026, week: 1 })
    expect(isoWeek(dayIndex(2026, 11, 28))).toEqual({ year: 2026, week: 53 })
    expect(isoWeek(dayIndex(2027, 0, 1))).toEqual({ year: 2026, week: 53 })
    expect(isoWeek(dayIndex(2027, 0, 4))).toEqual({ year: 2027, week: 1 })
    // The last days of December can belong to week 1 of the next year.
    expect(isoWeek(dayIndex(2024, 11, 30))).toEqual({ year: 2025, week: 1 })
    // 1 January can belong to the last week of the year before.
    expect(isoWeek(dayIndex(2023, 0, 1))).toEqual({ year: 2022, week: 52 })
  })
})
