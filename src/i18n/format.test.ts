import { afterEach, describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { formatRelativeTime } from '@/lib/utils'
import { NO_DATE, formatDate, formatTime } from './format'

afterEach(() => useSettings.setState({ ...DEFAULT_SETTINGS }))

describe('formatDate and formatTime', () => {
  const moment = new Date('2026-12-18T09:30:00')

  it('show a date and a time in the conventions of the application language', () => {
    useSettings.setState({ language: 'en' })
    expect(formatDate(moment)).toBe(new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(moment))
    expect(formatDate(moment.getTime(), { month: 'short', day: 'numeric' })).toBe('Dec 18')
    expect(formatTime(moment)).toBe(new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(moment))
  })

  it('show the first and the last moment a date can hold', () => {
    expect(formatDate(8.64e15, { year: 'numeric', timeZone: 'UTC' })).toMatch(/275760/)
    expect(formatDate(-8.64e15, { year: 'numeric', timeZone: 'UTC' })).not.toBe(NO_DATE)
    expect(formatDate(0, { year: 'numeric', timeZone: 'UTC' })).toBe('1970')
  })

  it('show a dash for what is no moment in time, instead of failing', () => {
    // What a damaged file or damaged storage can hold. Intl.DateTimeFormat throws a RangeError for each of them.
    for (const value of [1e20, -1e20, 8.64e15 + 2, -8.64e15 - 2, Number.MAX_VALUE, Infinity, -Infinity, NaN, new Date(NaN), new Date('not a date'), new Date(1e20)]) {
      expect(() => new Intl.DateTimeFormat('en-US').format(value), String(value)).toThrow(RangeError)
      expect(formatDate(value), String(value)).toBe(NO_DATE)
      expect(formatTime(value), String(value)).toBe(NO_DATE)
    }
  })
})

describe('formatRelativeTime', () => {
  it('never fails on a time that is none', () => {
    const now = new Date('2026-12-18T12:00:00').getTime()
    expect(formatRelativeTime(now - 5 * 60_000, now)).toBe('5 min ago')
    // Far in the past in whatever unit: shown as a date, or as a dash when it is none.
    expect(formatRelativeTime(-1e20, now)).toBe(NO_DATE)
    expect(formatRelativeTime(-8.64e15, now)).not.toBe(NO_DATE)
    // A time in the future is "just now": nothing is counted backwards from it.
    expect(formatRelativeTime(1e20, now)).toBe('just now')
    expect(() => formatRelativeTime(NaN, now)).not.toThrow()
  })
})
