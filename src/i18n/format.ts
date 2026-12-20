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

export function formatDate(date: Date | number, options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }): string {
  return new Intl.DateTimeFormat(activeLocale(), options).format(date)
}

export function formatTime(date: Date | number, options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' }): string {
  return new Intl.DateTimeFormat(activeLocale(), options).format(date)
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
