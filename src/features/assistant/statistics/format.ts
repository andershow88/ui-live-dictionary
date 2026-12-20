import { activeLocale, formatCurrency, formatNumber, formatPercent } from '@/i18n'
import { momentOf, type DayRange, type Step } from './aggregate'
import type { Granularity } from './options'

/**
 * Numbers and dates of the statistics page in the conventions of the application language. Like the
 * formatters of `@/i18n`, these read the language when they are called.
 */

/** A cost estimate in USD. Small amounts keep a third digit: most requests cost less than ten cents. */
export const money = (value: number) => formatCurrency(value, 'USD', { minimumFractionDigits: 2, maximumFractionDigits: value !== 0 && Math.abs(value) < 0.1 ? 3 : 2 })

/**
 * Money on an axis: every value with the same number of digits, as many as the steps of the axis need
 * ($2.50 · $5.00 · $7.50, not $3 · $5 · $8), and whole amounts without any.
 */
export function moneyAxis(value: number, ticks: readonly number[]): string {
  const digits = [0, 2, 3, 4, 5, 6].find((count) => ticks.every((tick) => Math.abs(tick - Number(tick.toFixed(count))) < 1e-9)) ?? 6
  return formatCurrency(value, 'USD', { minimumFractionDigits: value === 0 ? 0 : digits, maximumFractionDigits: digits })
}

/**
 * 1,284 · 12.9K · 4.2M (German: 1.284 · 12.900 · 4,2 Mio.). Below a million the value is rounded to a whole
 * number first: German writes thousands in full, and an average would otherwise read "15.696,4".
 */
export const compact = (value: number) => formatNumber(Math.abs(value) < 1e6 ? Math.round(value) : value, { notation: 'compact', maximumFractionDigits: 1 })
export const whole = (value: number) => formatNumber(Math.round(value))
/** An average that is not a whole number: at most one digit. */
export const average = (value: number) => formatNumber(value, { maximumFractionDigits: value < 10 ? 1 : 0 })

export const percent = (value: number) => formatPercent(value, { maximumFractionDigits: value > 0 && value < 0.1 ? 1 : 0 })
/** A change against the period before: +12 %, −8 %, 0 %. */
export const signedPercent = (value: number) => formatPercent(value, { signDisplay: 'exceptZero', maximumFractionDigits: Math.abs(value) < 0.1 ? 1 : 0 })

/** How long something took: 850 ms, 12.4 s, 2.1 min. */
export function duration(ms: number): string {
  if (ms < 1000) return formatNumber(Math.round(ms), { style: 'unit', unit: 'millisecond' })
  if (ms < 60_000) return formatNumber(ms / 1000, { style: 'unit', unit: 'second', maximumFractionDigits: 1 })
  return formatNumber(ms / 60_000, { style: 'unit', unit: 'minute', maximumFractionDigits: 1 })
}

const dates = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(activeLocale(), options)

/** "Dec 5, 2026" / "5. Dez. 2026" for a day number. */
export const dayLabel = (day: number) => dates({ day: 'numeric', month: 'short', year: 'numeric' }).format(momentOf(day))

/** "Nov 20 – Dec 19, 2026": the days of a range. One day is written once. */
export function rangeLabel(range: DayRange): string {
  const format = dates({ day: 'numeric', month: 'short', year: 'numeric' })
  return range.from === range.to ? format.format(momentOf(range.from)) : format.formatRange(momentOf(range.from), momentOf(range.to))
}

/** The moment a request started: "Dec 5, 2026, 2:07 PM". */
export const momentLabel = (ms: number) => dates({ dateStyle: 'medium', timeStyle: 'short' }).format(ms)

/** The short name of a step, under the time axis. `years` says whether the range reaches into more than one year. */
export function tickLabel(step: Step, granularity: Granularity, years: boolean): string {
  if (granularity === 'hour') return dates({ hour: 'numeric' }).format(step.start)
  if (granularity === 'month') return dates(years ? { month: 'short', year: '2-digit' } : { month: 'short' }).format(step.start)
  return dates({ day: 'numeric', month: 'short' }).format(step.start)
}

/** The full name of a step, in the readout and in the table of a chart. */
export function stepLabel(step: Step, granularity: Granularity): string {
  if (granularity === 'hour') return dates({ weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric' }).format(step.start)
  if (granularity === 'day') return dates({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(step.start)
  const whole = dates({ month: 'long', year: 'numeric' })
  // A month that lies in the range in full is named; a part of one, like a week, is given by its days.
  if (granularity === 'month' && new Date(step.start).getDate() === 1 && new Date(step.end).getDate() === 1) return whole.format(step.start)
  return rangeLabel({ from: step.from, to: step.to })
}
