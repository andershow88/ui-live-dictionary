import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { DEMO_TODAY, dayIndex, isoDate } from '@/lib/calendar'
import { renderDemo } from '@/tests/pattern-contract'
import { activateLanguage } from '@/i18n/language'
import { parseDate, suggest } from './parse'
import type { ParseOptions } from './parse'

const iso = (text: string, language: 'en' | 'de', today = DEMO_TODAY, options?: ParseOptions) => {
  const result = parseDate(text, language, today, options)
  return result.status === 'ok' ? isoDate(result.day) : result.status
}

// DEMO_TODAY is Friday, 18 December 2026.
describe('parseDate: English phrases relative to Friday, 18 December 2026', () => {
  const cases: Array<[string, string]> = [
    ['today', '2026-12-18'],
    ['tomorrow', '2026-12-19'],
    ['yesterday', '2026-12-17'],
    ['day after tomorrow', '2026-12-20'],
    ['the day before yesterday', '2026-12-16'],
    ['friday', '2026-12-18'],
    ['fri', '2026-12-18'],
    ['this friday', '2026-12-18'],
    ['on friday', '2026-12-18'],
    ['next friday', '2026-12-25'],
    ['next fri', '2026-12-25'],
    ['saturday', '2026-12-19'],
    ['next saturday', '2026-12-26'],
    ['monday', '2026-12-21'],
    ['next monday', '2026-12-21'],
    ['next sunday', '2026-12-27'],
    ['last monday', '2026-12-14'],
    ['last friday', '2026-12-11'],
    ['last saturday', '2026-12-12'],
    ['in 3 days', '2026-12-21'],
    ['in a week', '2026-12-25'],
    ['in 2 weeks', '2027-01-01'],
    ['in two weeks', '2027-01-01'],
    ['in 1 month', '2027-01-18'],
    ['in 1 year', '2027-12-18'],
    ['3 days ago', '2026-12-15'],
    ['a week ago', '2026-12-11'],
    ['10 days from now', '2026-12-28'],
    ['next week', '2026-12-21'],
    ['next month', '2027-01-01'],
    ['end of month', '2026-12-31'],
    ['end of the month', '2026-12-31'],
    ['24 dec', '2026-12-24'],
    ['dec 24', '2026-12-24'],
    ['24th of december', '2026-12-24'],
    ['December 24th, 2027', '2027-12-24'],
    ['24 dec 2026', '2026-12-24'],
    ['15 dec', '2027-12-15'],
    ['3 jan', '2027-01-03'],
    ['12/24', '2026-12-24'],
    ['24/12', '2026-12-24'],
    ['12/24/2026', '2026-12-24'],
    ['24.12.', '2026-12-24'],
    ['2026-12-24', '2026-12-24'],
    ['Thursday, 24 December 2026', '2026-12-24'],
    ['  NEXT   Friday ', '2026-12-25'],
  ]
  it.each(cases)('“%s” → %s', (text, expected) => {
    expect(iso(text, 'en')).toBe(expected)
  })
})

describe('parseDate: German phrases relative to Freitag, 18. Dezember 2026', () => {
  const cases: Array<[string, string]> = [
    ['heute', '2026-12-18'],
    ['morgen', '2026-12-19'],
    ['übermorgen', '2026-12-20'],
    ['uebermorgen', '2026-12-20'],
    ['gestern', '2026-12-17'],
    ['vorgestern', '2026-12-16'],
    ['freitag', '2026-12-18'],
    ['am freitag', '2026-12-18'],
    ['fr', '2026-12-18'],
    ['nächsten freitag', '2026-12-25'],
    ['Nächster Freitag', '2026-12-25'],
    ['nächsten fr.', '2026-12-25'],
    ['letzten montag', '2026-12-14'],
    ['montag', '2026-12-21'],
    ['in 3 tagen', '2026-12-21'],
    ['in einer woche', '2026-12-25'],
    ['in 2 wochen', '2027-01-01'],
    ['in einem monat', '2027-01-18'],
    ['vor 3 tagen', '2026-12-15'],
    ['nächste woche', '2026-12-21'],
    ['nächsten monat', '2027-01-01'],
    ['24. dez', '2026-12-24'],
    ['24. Dezember', '2026-12-24'],
    ['24.12.', '2026-12-24'],
    ['24.12.2026', '2026-12-24'],
    ['den 24.12.', '2026-12-24'],
    ['3. märz', '2027-03-03'],
    ['monatsende', '2026-12-31'],
    ['Ende des Monats', '2026-12-31'],
    ['2026-12-24', '2026-12-24'],
    ['Donnerstag, 24. Dezember 2026', '2026-12-24'],
  ]
  it.each(cases)('„%s“ → %s', (text, expected) => {
    expect(iso(text, 'de')).toBe(expected)
  })

  it('follows the language: English words are not German vocabulary and the reverse', () => {
    expect(iso('tomorrow', 'de')).toBe('unknown')
    expect(iso('morgen', 'en')).toBe('unknown')
    expect(iso('2026-12-24', 'de')).toBe('2026-12-24')
  })
})

describe('parseDate: rules for ambiguous input', () => {
  it('reads a weekday typed on that same weekday as today or as next week, by the option', () => {
    expect(iso('friday', 'en', DEMO_TODAY, { weekdayRule: 'today', numericOrder: 'day-first' })).toBe('2026-12-18')
    expect(iso('friday', 'en', DEMO_TODAY, { weekdayRule: 'next', numericOrder: 'day-first' })).toBe('2026-12-25')
    expect(iso('freitag', 'de', DEMO_TODAY, { weekdayRule: 'next', numericOrder: 'day-first' })).toBe('2026-12-25')
    // The rule only matters on that weekday.
    expect(iso('saturday', 'en', DEMO_TODAY, { weekdayRule: 'next', numericOrder: 'day-first' })).toBe('2026-12-19')
  })

  it('gives “next friday” one meaning: the Friday of the following calendar week', () => {
    const monday = dayIndex(2026, 11, 14)
    expect(iso('friday', 'en', monday)).toBe('2026-12-18')
    expect(iso('next friday', 'en', monday)).toBe('2026-12-25')
    // On a Sunday the next calendar week starts tomorrow.
    const sunday = dayIndex(2026, 11, 20)
    expect(iso('next monday', 'en', sunday)).toBe('2026-12-21')
    expect(iso('sunday', 'en', sunday)).toBe('2026-12-20')
    expect(iso('next sunday', 'en', sunday)).toBe('2026-12-27')
    expect(iso('last sunday', 'en', sunday)).toBe('2026-12-13')
  })

  it('reads two numbers in the only valid order, and by the option when both are valid', () => {
    expect(iso('05/06', 'en', DEMO_TODAY, { weekdayRule: 'today', numericOrder: 'day-first' })).toBe('2027-06-05')
    expect(iso('05/06', 'en', DEMO_TODAY, { weekdayRule: 'today', numericOrder: 'month-first' })).toBe('2027-05-06')
    expect(iso('13/05', 'en', DEMO_TODAY, { weekdayRule: 'today', numericOrder: 'month-first' })).toBe('2027-05-13')
    expect(iso('05/13', 'en', DEMO_TODAY, { weekdayRule: 'today', numericOrder: 'day-first' })).toBe('2027-05-13')
    // Dotted dates are always day first.
    expect(iso('05.06.', 'en', DEMO_TODAY, { weekdayRule: 'today', numericOrder: 'month-first' })).toBe('2027-06-05')
    const result = parseDate('05/06', 'en', DEMO_TODAY, { weekdayRule: 'today', numericOrder: 'month-first' })
    expect(result.status === 'ok' && result.reading).toEqual({ kind: 'date', form: 'numeric', yearGiven: false, ambiguous: 'month-first' })
  })
})

describe('parseDate: month ends, year ends and the leap day', () => {
  it('crosses month and year ends', () => {
    expect(iso('tomorrow', 'en', dayIndex(2026, 11, 31))).toBe('2027-01-01')
    expect(iso('yesterday', 'en', dayIndex(2027, 0, 1))).toBe('2026-12-31')
    expect(iso('next month', 'en', dayIndex(2026, 11, 31))).toBe('2027-01-01')
    expect(iso('end of month', 'en', dayIndex(2027, 1, 10))).toBe('2027-02-28')
    expect(iso('monatsende', 'de', dayIndex(2028, 1, 10))).toBe('2028-02-29')
    expect(iso('end of month', 'en', dayIndex(2026, 11, 31))).toBe('2026-12-31')
  })

  it('shortens “in 1 month” to the last day of a shorter month and says so', () => {
    const result = parseDate('in 1 month', 'en', dayIndex(2027, 0, 31))
    expect(result.status === 'ok' && isoDate(result.day)).toBe('2027-02-28')
    expect(result.status === 'ok' && result.reading).toEqual({ kind: 'relative', amount: 1, unit: 'month', clamped: true })
    expect(iso('in 1 year', 'en', dayIndex(2028, 1, 29))).toBe('2029-02-28')
  })

  it('finds the next 29 February when no year is given, and rejects it in a common year', () => {
    expect(iso('29 feb', 'en')).toBe('2028-02-29')
    expect(iso('29.02.', 'de')).toBe('2028-02-29')
    expect(iso('29.02.2028', 'de')).toBe('2028-02-29')
    expect(parseDate('29 feb 2027', 'en', DEMO_TODAY)).toEqual({ status: 'invalid', problem: { kind: 'no-such-day', month: 1, day: 29, year: 2027 } })
    expect(parseDate('2027-02-29', 'en', DEMO_TODAY)).toEqual({ status: 'invalid', problem: { kind: 'no-such-day', month: 1, day: 29, year: 2027 } })
  })
})

describe('parseDate: rejected input', () => {
  it.each(['someday', 'next', 'in 3', 'in 0 days', 'in 3 fortnights', '13/13', '32 dec', 'dec', '12', 'every friday', 'tom'])('“%s” is not understood', (text) => {
    expect(parseDate(text, 'en', DEMO_TODAY).status).toBe('unknown')
  })

  it('reports dates that do not exist instead of guessing', () => {
    expect(parseDate('31 apr', 'en', DEMO_TODAY)).toEqual({ status: 'invalid', problem: { kind: 'no-such-day', month: 3, day: 31, year: null } })
    expect(parseDate('30. februar', 'de', DEMO_TODAY)).toEqual({ status: 'invalid', problem: { kind: 'no-such-day', month: 1, day: 30, year: null } })
    expect(parseDate('friday 24 december 2026', 'en', DEMO_TODAY)).toEqual({ status: 'invalid', problem: { kind: 'weekday-mismatch', date: dayIndex(2026, 11, 24), weekday: 4 } })
  })

  it('treats empty and blank text as empty', () => {
    expect(parseDate('   ', 'en', DEMO_TODAY).status).toBe('empty')
  })
})

describe('suggest', () => {
  const phrases = (text: string, language: 'en' | 'de' = 'en') => suggest(text, language, DEMO_TODAY).map((suggestion) => suggestion.phrase)

  it('completes partial words with their dates', () => {
    const [first] = suggest('tom', 'en', DEMO_TODAY)
    expect(first.phrase).toBe('tomorrow')
    expect(isoDate(first.day)).toBe('2026-12-19')
    expect(phrases('mor', 'de')).toEqual(['morgen'])
    expect(phrases('üb', 'de')).toEqual(['übermorgen'])
  })

  it('offers every reading of a weekday, and the units for a number', () => {
    expect(phrases('fri')).toEqual(['friday', 'next friday', 'last friday'])
    expect(phrases('in 3')).toEqual(['in 3 days', 'in 3 weeks', 'in 3 months'])
    expect(phrases('in 1 w')).toEqual(['in 1 week'])
    expect(phrases('vor 2', 'de')).toEqual(['vor 2 tagen', 'vor 2 wochen', 'vor 2 monaten'])
    expect(phrases('24 d')).toEqual(['24 december', '24 days ago'])
    expect(phrases('24.', 'de')[0]).toBe('24. dezember')
  })

  it('never suggests the text itself, and returns nothing for empty text', () => {
    expect(phrases('tomorrow')).toEqual([])
    expect(phrases('')).toEqual([])
    expect(phrases('xyz')).toEqual([])
    expect(phrases('tom')).toEqual(['tomorrow'])
  })
})

describe('the field', () => {
  afterEach(() => activateLanguage('en'))

  const parts = (root: HTMLElement) => ({
    input: root.querySelector<HTMLInputElement>('[data-demo="input"]')!,
    line: () => root.querySelector<HTMLElement>('[data-demo="interpretation"]')!,
    options: () => Array.from(root.querySelectorAll<HTMLElement>('[role="option"]')),
  })

  const type = (input: HTMLInputElement, value: string) => {
    act(() => input.focus())
    fireEvent.change(input, { target: { value } })
  }

  it('shows the interpretation while typing and accepts it with Enter', async () => {
    const { root, unmount } = await renderDemo('natural-language-date-input')
    const { input, line } = parts(root)
    type(input, 'next fri')
    expect(line().textContent).toContain('Friday, 25 December 2026')
    expect(line().textContent).toContain('in 7 days')
    expect(line().textContent).toContain('Understood as Friday of next week')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(input.value).toBe('Friday, 25 December 2026')
    expect(line().textContent).toContain('“next fri” understood as Friday of next week')
    expect(line().dataset.kind).toBe('accepted')
    expect(root.querySelector('[role="status"]')?.textContent).toBe('Due date set to Friday, 25 December 2026')
    // The shown date is read back: Enter after an edit that changes nothing keeps it.
    fireEvent.change(input, { target: { value: 'Friday, 25 December 2026 ' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(input.value).toBe('Friday, 25 December 2026')
    unmount()
  })

  it('opens the suggestion list and moves through it with the arrow keys; focus stays in the field', async () => {
    const { root, unmount } = await renderDemo('natural-language-date-input')
    const { input, options } = parts(root)
    type(input, 'fri')
    expect(input.getAttribute('aria-expanded')).toBe('true')
    expect(options().map((option) => option.textContent)).toEqual(['friday, Fri, 18 Dec', 'next friday, Fri, 25 Dec', 'last friday, Fri, 11 Dec'])
    expect(input.hasAttribute('aria-activedescendant')).toBe(false)
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.getAttribute('aria-activedescendant')).toBe(options()[1].id)
    expect(options()[1].getAttribute('aria-selected')).toBe('true')
    // ArrowUp from the first option wraps to the last.
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    expect(input.getAttribute('aria-activedescendant')).toBe(options()[2].id)
    expect(document.activeElement).toBe(input)
    // The line previews the active option.
    expect(parts(root).line().textContent).toContain('Friday, 11 December 2026')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(input.value).toBe('Friday, 11 December 2026')
    expect(input.getAttribute('aria-expanded')).toBe('false')
    unmount()
  })

  it('completes “tom” to tomorrow, and Escape closes the list before it clears', async () => {
    const { root, unmount } = await renderDemo('natural-language-date-input')
    const { input, options, line } = parts(root)
    type(input, 'tom')
    expect(line().textContent).toContain('Keep typing or choose a suggestion')
    expect(options()).toHaveLength(1)
    fireEvent.keyDown(input, { key: 'Escape' })
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(input.value).toBe('tom')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(input.getAttribute('aria-expanded')).toBe('true')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(input.value).toBe('Saturday, 19 December 2026')
    unmount()
  })

  it('keeps a calm hint while typing and shows a clear message only after Enter', async () => {
    const { root, unmount } = await renderDemo('natural-language-date-input')
    const { input, line } = parts(root)
    type(input, 'someday')
    expect(line().dataset.kind).toBe('hint')
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(line().dataset.kind).toBe('warning')
    expect(line().textContent).toContain('“someday” is not a date this field understands')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    // Typing again goes back to the calm state.
    fireEvent.change(input, { target: { value: '31 apr' } })
    expect(line().dataset.kind).toBe('hint')
    expect(line().textContent).toContain('April has at most 30 days')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(line().dataset.kind).toBe('warning')
    expect(input.value).toBe('31 apr')
    unmount()
  })

  it('follows the configuration: no list without suggestions, no live reading without interpretation', async () => {
    const { root, unmount } = await renderDemo('natural-language-date-input', { config: { suggestions: false, liveInterpretation: false } })
    const { input, line, options } = parts(root)
    type(input, 'fri')
    expect(options()).toHaveLength(0)
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(line().textContent).toContain('Press Enter to confirm the date')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(input.value).toBe('Friday, 18 December 2026')
    unmount()
  })

  it('uses the weekday rule of the configuration', async () => {
    const { root, unmount } = await renderDemo('natural-language-date-input', { config: { weekdayRule: 'next' } })
    const { input, line } = parts(root)
    type(input, 'friday')
    expect(line().textContent).toContain('Friday, 25 December 2026')
    expect(line().textContent).toContain('a week from today (today is a Friday)')
    unmount()
  })

  it('understands German in the German interface', async () => {
    activateLanguage('de')
    const { root, unmount } = await renderDemo('natural-language-date-input')
    const { input, line, options } = parts(root)
    type(input, 'mor')
    expect(options().map((option) => option.textContent)).toEqual(['morgen, Sa., 19. Dez.'])
    fireEvent.change(input, { target: { value: 'nächsten fr' } })
    expect(line().textContent).toContain('Freitag, 25. Dezember 2026')
    expect(line().textContent).toContain('in 7 Tagen')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(input.value).toBe('Freitag, 25. Dezember 2026')
    expect(line().textContent).toContain('„nächsten fr“ verstanden als Freitag der nächsten Woche')
    unmount()
  })

  it('shows a phrase already read in the idle card', async () => {
    const { root, unmount } = await renderDemo('natural-language-date-input', { size: 'card' })
    const { input, line } = parts(root)
    expect(input.value).toBe('next friday')
    expect(line().textContent).toContain('Friday, 25 December 2026')
    unmount()
  })

  it('baseline: accepts only YYYY-MM-DD and reports other text after Enter', async () => {
    const { root, unmount } = await renderDemo('natural-language-date-input', { variant: 'baseline' })
    const input = root.querySelector<HTMLInputElement>('[data-demo="input"]')!
    const message = () => root.querySelector('[data-demo="message"]')!.textContent
    fireEvent.change(input, { target: { value: 'next fri' } })
    expect(message()).toBe('Format: YYYY-MM-DD')
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(message()).toBe('Invalid date. Use the format YYYY-MM-DD.')
    fireEvent.change(input, { target: { value: '2026-12-25' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(message()).toBe('Saved: 2026-12-25')
    unmount()
  })
})
