import { LOCALES, getLanguage } from './language'

/**
 * Numbers, dates and sorting in the conventions of the active language. Like `translate`, these read the
 * language when they are called: components that use them also call `useT()` (or run inside a demo, which is
 * remounted when the language changes).
 */
export function activeLocale(): string {
  return LOCALES[getLanguage()]
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(activeLocale(), options).format(value)
}

export function formatCurrency(value: number, currency = 'USD', options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(activeLocale(), { style: 'currency', currency, ...options }).format(value)
}

export function formatPercent(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(activeLocale(), { style: 'percent', ...options }).format(value)
}

/** What stands where a date or a time would, when there is none to show. */
export const NO_DATE = '–'

/** Whether a value is a moment a date can hold. Formatting anything else throws. */
function isMoment(date: Date | number): boolean {
  const time = typeof date === 'number' ? date : date.getTime()
  return Number.isFinite(time) && Math.abs(time) <= 8.64e15
}

/**
 * A date in the conventions of the active language. A value that is no moment in time (from a damaged file or
 * storage) is shown as a dash instead of breaking the page that shows it.
 */
export function formatDate(date: Date | number, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }): string {
  return isMoment(date) ? new Intl.DateTimeFormat(activeLocale(), options).format(date) : NO_DATE
}

export function formatTime(date: Date | number, options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' }): string {
  return isMoment(date) ? new Intl.DateTimeFormat(activeLocale(), options).format(date) : NO_DATE
}

/** "A, B and C" / "A, B und C". */
export function formatList(items: readonly string[], type: Intl.ListFormatType = 'conjunction'): string {
  return new Intl.ListFormat(activeLocale(), { style: 'long', type }).format(items)
}

const collators = new Map<string, Intl.Collator>()

/** Alphabetical comparison in the active language (ä sorts with a in German). */
export function compareText(a: string, b: string): number {
  const locale = activeLocale()
  let collator = collators.get(locale)
  if (!collator) collators.set(locale, (collator = new Intl.Collator(locale, { sensitivity: 'base', numeric: true })))
  return collator.compare(a, b)
}
