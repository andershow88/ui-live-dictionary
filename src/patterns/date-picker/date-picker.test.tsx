import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { dayIndex } from '@/lib/calendar'
import { renderDemo } from '@/tests/pattern-contract'
import type { PatternConfig } from '@/registry/types'
import { parseTypedDate, unavailableReason } from './demo'

/** Day number with a month counted from 1. */
const D = (year: number, month: number, day: number) => dayIndex(year, month - 1, day)

describe('date picker: parsing typed dates', () => {
  it('reads the configured order with any separator', () => {
    for (const text of ['24/12/2026', '24.12.2026', '24-12-2026', '24 12 2026', '  24 / 12 / 2026 ']) expect(parseTypedDate(text, 'dmy'), text).toEqual({ kind: 'date', day: D(2026, 12, 24) })
    expect(parseTypedDate('4/1/2027', 'dmy')).toEqual({ kind: 'date', day: D(2027, 1, 4) })
    expect(parseTypedDate('12/24/2026', 'mdy')).toEqual({ kind: 'date', day: D(2026, 12, 24) })
    expect(parseTypedDate('1/4/2027', 'mdy')).toEqual({ kind: 'date', day: D(2027, 1, 4) })
    expect(parseTypedDate('2026-12-24', 'ymd')).toEqual({ kind: 'date', day: D(2026, 12, 24) })
  })

  it('always reads a four-digit first part as an ISO date', () => {
    expect(parseTypedDate('2027-01-05', 'dmy')).toEqual({ kind: 'date', day: D(2027, 1, 5) })
    expect(parseTypedDate('2027-01-05', 'mdy')).toEqual({ kind: 'date', day: D(2027, 1, 5) })
  })

  it('expands two-digit years and reads a missing year as the next such day from today', () => {
    expect(parseTypedDate('5/1/27', 'dmy')).toEqual({ kind: 'date', day: D(2027, 1, 5) })
    expect(parseTypedDate('24/12', 'dmy')).toEqual({ kind: 'date', day: D(2026, 12, 24) })
    expect(parseTypedDate('18/12', 'dmy')).toEqual({ kind: 'date', day: D(2026, 12, 18) })
    expect(parseTypedDate('17/12', 'dmy')).toEqual({ kind: 'date', day: D(2027, 12, 17) })
    expect(parseTypedDate('5/1', 'dmy')).toEqual({ kind: 'date', day: D(2027, 1, 5) })
    expect(parseTypedDate('1/5', 'mdy')).toEqual({ kind: 'date', day: D(2027, 1, 5) })
  })

  it('explains dates that do not exist, including leap years', () => {
    expect(parseTypedDate('31/04/2027', 'dmy')).toEqual({ kind: 'day', year: 2027, month: 3, days: 30 })
    expect(parseTypedDate('29/02/2027', 'dmy')).toEqual({ kind: 'day', year: 2027, month: 1, days: 28 })
    expect(parseTypedDate('29/02/2028', 'dmy')).toEqual({ kind: 'date', day: D(2028, 2, 29) })
    expect(parseTypedDate('12/13/2026', 'dmy')).toEqual({ kind: 'month', month: 13 })
    expect(parseTypedDate('00/12/2026', 'dmy')).toEqual({ kind: 'format' })
  })

  it('rejects text that is not a date and treats an empty field as empty', () => {
    for (const text of ['tomorrow', 'next friday', '2026', '24/12/2026/1', '24/12/202', '24/12/12026', '123/1/2027', '24/12a/2026']) expect(parseTypedDate(text, 'dmy').kind, text).toBe('format')
    expect(parseTypedDate('   ', 'dmy')).toEqual({ kind: 'empty' })
  })

  it('knows which days cannot be chosen and why', () => {
    expect(unavailableReason(D(2026, 12, 17), true)).toBe('past')
    expect(unavailableReason(D(2026, 12, 17), false)).toBeNull()
    expect(unavailableReason(D(2026, 12, 18), true)).toBeNull()
    expect(unavailableReason(D(2026, 12, 20), true)).toBe('sunday')
    expect(unavailableReason(D(2026, 12, 13), true)).toBe('past')
  })
})

async function setup(config: Partial<PatternConfig> = {}, options: { reducedMotion?: boolean } = {}) {
  const demo = await renderDemo('date-picker', { config, reducedMotion: options.reducedMotion })
  const { root } = demo
  const input = root.querySelector<HTMLInputElement>('[data-demo="input"]')!
  const dialog = root.querySelector<HTMLElement>('[data-demo="calendar"]')!
  const day = (y: number, m: number, d: number) => root.querySelector<HTMLButtonElement>(`[data-demo="day-${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}"]`)
  const active = () => root.querySelector<HTMLButtonElement>('[data-demo="grid"] button[tabindex="0"]')!
  const isOpen = () => dialog.dataset.state === 'open'
  const heading = () => dialog.querySelector('h3')!.textContent
  const status = () => root.querySelector('output')!.textContent
  const message = () => root.querySelector('[data-demo="message"]')?.textContent ?? null
  const press = (key: string, init: KeyboardEventInit = {}) => fireEvent.keyDown(document.activeElement ?? root, { key, ...init })
  const open = () => fireEvent.click(root.querySelector('[data-demo="calendar-button"]')!)
  const type = (text: string) => {
    fireEvent.change(input, { target: { value: text } })
    fireEvent.keyDown(input, { key: 'Enter' })
  }
  return { ...demo, input, dialog, day, active, isOpen, heading, status, message, press, open, type }
}

describe('date picker: calendar keyboard model', () => {
  it('opens on today and moves by day, week, week edges, month and year', async () => {
    const { active, open, press, heading, unmount } = await setup()
    open()
    expect(active().getAttribute('aria-label')).toBe('Friday, 18 December 2026, today')
    expect(document.activeElement).toBe(active())
    const steps: Array<[string, KeyboardEventInit, string, string]> = [
      ['ArrowRight', {}, '2026-12-19', 'December 2026'],
      ['ArrowDown', {}, '2026-12-26', 'December 2026'],
      ['ArrowLeft', {}, '2026-12-25', 'December 2026'],
      ['ArrowUp', {}, '2026-12-18', 'December 2026'],
      ['Home', {}, '2026-12-14', 'December 2026'],
      ['End', {}, '2026-12-20', 'December 2026'],
      ['PageDown', {}, '2027-01-20', 'January 2027'],
      ['PageDown', { shiftKey: true }, '2028-01-20', 'January 2028'],
      ['PageUp', { shiftKey: true }, '2027-01-20', 'January 2027'],
      ['PageUp', {}, '2026-12-20', 'December 2026'],
    ]
    for (const [key, init, expected, month] of steps) {
      press(key, init)
      expect(active().dataset.demo, key).toBe(`day-${expected}`)
      expect(document.activeElement, key).toBe(active())
      expect(heading(), key).toBe(month)
    }
    unmount()
  })

  it('keeps the day of the month on Page Down and clamps it to shorter months', async () => {
    const { input, active, press, type, unmount } = await setup()
    type('31/12/2026')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(active().dataset.demo).toBe('day-2026-12-31')
    press('PageDown')
    expect(active().dataset.demo).toBe('day-2027-01-31')
    press('PageDown')
    expect(active().dataset.demo).toBe('day-2027-02-28')
    unmount()
  })

  it('does not move into months before today when past days are disabled', async () => {
    const blocked = await setup()
    blocked.open()
    blocked.press('PageUp')
    expect(blocked.heading()).toBe('December 2026')
    expect(blocked.active().dataset.demo).toBe('day-2026-12-18')
    // The arrow is there and says that it leads nowhere; pressing it does nothing.
    const back = blocked.dialog.querySelector<HTMLElement>('button[aria-label="Previous month"]')!
    expect(back.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(back)
    expect(blocked.heading()).toBe('December 2026')
    blocked.unmount()

    const free = await setup({ disablePast: false })
    free.open()
    free.press('PageUp')
    expect(free.heading()).toBe('November 2026')
    expect(free.active().dataset.demo).toBe('day-2026-11-18')
    free.unmount()
  })

  it('follows the week start for Home and End', async () => {
    const { open, press, active, dialog, unmount } = await setup({ weekStart: 'sunday' })
    open()
    expect([...dialog.querySelectorAll('thead th')].map((th) => th.textContent)).toEqual(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'])
    press('Home')
    expect(active().dataset.demo).toBe('day-2026-12-13')
    press('End')
    expect(active().dataset.demo).toBe('day-2026-12-19')
    unmount()
  })

  it('chooses with Enter, closes and returns focus to the field', async () => {
    const { input, open, press, isOpen, root, status, unmount } = await setup()
    open()
    press('ArrowRight')
    press('ArrowRight')
    press('ArrowRight') // Monday 21 December
    press('Enter')
    expect(input.value).toBe('21/12/2026')
    expect(isOpen()).toBe(false)
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(input)
    expect(status()).toBe('Delivery date: Monday, 21 December 2026')
    expect(root.querySelector('[data-demo="summary"]')!.textContent).toContain('Monday, 21 December 2026')
    unmount()
  })

  it('closes with Escape without changing the value and returns focus to the field', async () => {
    const { input, open, press, isOpen, unmount } = await setup()
    open()
    press('ArrowDown')
    press('Escape')
    expect(isOpen()).toBe(false)
    expect(input.value).toBe('')
    expect(document.activeElement).toBe(input)
    unmount()
  })

  it('opens from the field with Down Arrow and keeps Tab inside the dialog', async () => {
    const { input, isOpen, active, press, dialog, unmount } = await setup()
    input.focus()
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(isOpen()).toBe(true)
    expect(document.activeElement).toBe(active())
    const name = () => (document.activeElement as HTMLElement).getAttribute('aria-label') ?? document.activeElement?.textContent
    press('Tab')
    expect(name()).toBe('Today')
    press('Tab')
    expect(name()).toBe('Clear')
    press('Tab')
    expect(name()).toBe('Previous month') // It leads nowhere in the current month, but keeps its place in the order.
    press('Tab')
    expect(name()).toBe('Next month')
    press('Tab', { shiftKey: true })
    press('Tab', { shiftKey: true })
    expect(name()).toBe('Clear')
    expect(dialog.contains(document.activeElement)).toBe(true)
    unmount()
  })
})

describe('date picker: unavailable days', () => {
  it('marks today and says why a day cannot be chosen', async () => {
    const { open, day, unmount } = await setup()
    open()
    expect(day(2026, 12, 18)!.getAttribute('aria-current')).toBe('date')
    expect(day(2026, 12, 17)!.getAttribute('aria-disabled')).toBe('true')
    expect(day(2026, 12, 17)!.getAttribute('aria-label')).toBe('Thursday, 17 December 2026, unavailable: in the past')
    expect(day(2026, 12, 20)!.getAttribute('aria-disabled')).toBe('true')
    expect(day(2026, 12, 20)!.getAttribute('aria-label')).toBe('Sunday, 20 December 2026, unavailable: no deliveries on Sundays')
    expect(day(2026, 12, 22)!.hasAttribute('aria-disabled')).toBe(false)
    unmount()
  })

  it('refuses an unavailable day by click and by keyboard and announces the reason', async () => {
    const { input, open, day, press, isOpen, status, unmount } = await setup()
    open()
    fireEvent.click(day(2026, 12, 20)!)
    expect(input.value).toBe('')
    expect(isOpen()).toBe(true)
    expect(status()).toBe('Sunday, 20 December 2026 is unavailable: no deliveries on Sundays.')
    // The clicked day took the roving focus; three days back is Thursday 17 December, in the past.
    press('ArrowLeft')
    press('ArrowLeft')
    press('ArrowLeft')
    press('Enter')
    expect(input.value).toBe('')
    expect(status()).toBe('Thursday, 17 December 2026 is unavailable: in the past.')
    unmount()
  })

  it('allows past days when they are not disabled', async () => {
    const { input, open, day, unmount } = await setup({ disablePast: false })
    open()
    expect(day(2026, 12, 17)!.hasAttribute('aria-disabled')).toBe(false)
    fireEvent.click(day(2026, 12, 17)!)
    expect(input.value).toBe('17/12/2026')
    unmount()
  })
})

describe('date picker: typing', () => {
  it('explains a date that does not exist or is not allowed, and stays calm while editing', async () => {
    const { input, type, message, unmount } = await setup()
    type('31/02/2027')
    expect(message()).toBe('February 2027 has only 28 days.')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toContain(input.ownerDocument.querySelector('[data-demo="message"]')!.id)
    fireEvent.change(input, { target: { value: '31/0' } })
    expect(message()).toBeNull()
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    type('20/12/2026')
    expect(message()).toBe('20 December 2026 is a Sunday. We deliver Monday to Saturday.')
    type('10/12/2026')
    expect(message()).toBe('10 December 2026 is in the past. Choose today or a later day.')
    type('13/13/2026')
    expect(message()).toBe('There is no month 13. Use a number from 1 to 12.')
    type('next friday')
    expect(message()).toBe('Enter the date as DD/MM/YYYY, for example 24/12/2026.')
    expect(input.value).toBe('next friday')
    unmount()
  })

  it('formats a valid typed date and the calendar opens on it', async () => {
    const { input, type, message, heading, active, root, unmount } = await setup()
    type('27/2/27')
    expect(input.value).toBe('27/02/2027')
    expect(message()).toBeNull()
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(heading()).toBe('February 2027')
    expect(active().dataset.demo).toBe('day-2027-02-27')
    expect(active().closest('td')!.getAttribute('aria-selected')).toBe('true')
    expect(active().getAttribute('aria-label')).toBe('Saturday, 27 February 2027, selected')
    expect(root.querySelector('[data-demo="summary"]')!.textContent).toContain('Saturday, 27 February 2027')
    unmount()
  })

  it('checks the text when the field loses focus', async () => {
    const { input, root, unmount } = await setup()
    fireEvent.change(input, { target: { value: '24 12 2026' } })
    fireEvent.blur(input)
    expect(input.value).toBe('24/12/2026')
    expect(root.querySelector('[data-demo="summary"]')!.textContent).toContain('Thursday, 24 December 2026')
    unmount()
  })

  it('follows a complete typed date while the calendar is open', async () => {
    const { input, open, heading, active, unmount } = await setup()
    open()
    fireEvent.change(input, { target: { value: '5/3/2027' } })
    expect(heading()).toBe('March 2027')
    expect(active().dataset.demo).toBe('day-2027-03-05')
    unmount()
  })

  it('reads and writes the configured format', async () => {
    const us = await setup({ format: 'mdy' })
    us.type('12/24/2026')
    expect(us.input.value).toBe('12/24/2026')
    expect(us.input.placeholder).toBe('MM/DD/YYYY')
    us.unmount()
    const iso = await setup({ format: 'ymd' })
    iso.type('24/12/2026')
    expect(iso.message()).toBe('Enter the date as YYYY-MM-DD, for example 2026-12-24.')
    iso.type('2026-12-24')
    expect(iso.input.value).toBe('2026-12-24')
    iso.unmount()
  })
})

describe('date picker: footer, clearing and focus return', () => {
  it('chooses today from the footer', async () => {
    const { input, open, root, isOpen, unmount } = await setup()
    open()
    fireEvent.click(root.querySelector('[data-demo="today"]')!)
    expect(input.value).toBe('18/12/2026')
    expect(isOpen()).toBe(false)
    unmount()
  })

  it('clears the date, announces it and returns focus to the field', async () => {
    const { input, open, day, root, isOpen, status, unmount } = await setup()
    open()
    fireEvent.click(day(2026, 12, 22)!)
    expect(input.value).toBe('22/12/2026')
    open()
    fireEvent.click(root.querySelector('[data-demo="clear"]')!)
    expect(input.value).toBe('')
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(input)
    expect(status()).toBe('Delivery date cleared')
    expect(root.querySelector('[data-demo="summary"]')!.textContent).toContain('Earliest available day')
    unmount()
  })

  it('empties the value when the field is emptied by typing', async () => {
    const { input, type, status, unmount } = await setup()
    type('22/12/2026')
    type('')
    expect(input.value).toBe('')
    expect(status()).toBe('Delivery date cleared')
    unmount()
  })

  it('stays open after a choice when close on select is off, until Done', async () => {
    const { input, open, day, root, isOpen, unmount } = await setup({ closeOnSelect: false })
    open()
    fireEvent.click(day(2026, 12, 22)!)
    expect(input.value).toBe('22/12/2026')
    expect(isOpen()).toBe(true)
    fireEvent.click(root.querySelector('[data-demo="clear"]')!)
    expect(input.value).toBe('')
    expect(isOpen()).toBe(true)
    fireEvent.click(root.querySelector('[data-demo="done"]')!)
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(input)
    unmount()
  })

  it('closes on a pointer press outside without moving focus to the field', async () => {
    const { root, open, isOpen, unmount } = await setup()
    open()
    fireEvent.pointerDown(root.querySelector('h2')!)
    expect(isOpen()).toBe(false)
    unmount()
  })
})

describe('date picker: grid options', () => {
  it('always shows six weeks, with adjacent days only when enabled', async () => {
    const shown = await setup()
    shown.open()
    expect(shown.dialog.querySelectorAll('tbody tr')).toHaveLength(6)
    expect(shown.day(2026, 11, 30)).not.toBeNull()
    expect(shown.day(2027, 1, 10)).not.toBeNull()
    shown.unmount()
    const hidden = await setup({ showOutsideDays: false })
    hidden.open()
    expect(hidden.dialog.querySelectorAll('tbody tr')).toHaveLength(6)
    expect(hidden.day(2026, 11, 30)).toBeNull()
    expect(hidden.day(2027, 1, 1)).toBeNull()
    hidden.unmount()
  })

  it('labels ISO week numbers per row', async () => {
    const { open, dialog, unmount } = await setup({ showWeekNumbers: true })
    open()
    expect([...dialog.querySelectorAll('tbody th .sr-only')].map((node) => node.textContent)).toEqual(['Week 49', 'Week 50', 'Week 51', 'Week 52', 'Week 53', 'Week 1'])
    unmount()
  })

  it('uses no movement for the panel with reduced motion', async () => {
    const reduced = await setup({}, { reducedMotion: true })
    expect(reduced.dialog.style.transform).toBe('none')
    reduced.unmount()
    const full = await setup()
    expect(full.dialog.style.transform).toBe('translateY(-4px) scale(0.98)')
    full.unmount()
  })
})

describe('date picker: card and baseline', () => {
  it('shows the chosen day and an open calendar in the card', async () => {
    const { root, unmount } = await renderDemo('date-picker', { size: 'card' })
    expect(root.querySelector('[data-demo="field-value"]')!.textContent).toBe('22/12/2026')
    expect(root.querySelector('[data-demo="calendar"]')!.getAttribute('data-state')).toBe('open')
    expect(root.querySelector('[data-demo="day-2026-12-22"]')!.closest('td')!.getAttribute('aria-selected')).toBe('true')
    unmount()
  })

  it('reports a wrong date in the baseline only after submitting', async () => {
    const { root, unmount } = await renderDemo('date-picker', { variant: 'baseline' })
    const input = root.querySelector<HTMLInputElement>('[data-demo="input"]')!
    const submit = () => fireEvent.click(root.querySelector('[data-demo="continue"]')!)
    const message = () => root.querySelector('[data-demo="message"]')?.textContent ?? null
    fireEvent.change(input, { target: { value: '31/02/2027' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(message()).toBeNull()
    submit()
    expect(message()).toBe('Enter a valid date as DD/MM/YYYY.')
    fireEvent.change(input, { target: { value: '20/12/2026' } })
    submit()
    expect(message()).toBe('We can’t deliver on this date. Choose another day.')
    fireEvent.change(input, { target: { value: '22/12/2026' } })
    submit()
    expect(message()).toBeNull()
    expect(root.querySelector('[data-demo="summary"]')!.textContent).toContain('Tuesday, 22 December 2026')
    unmount()
  })
})

describe('date picker: paging back to the current month', () => {
  it('keeps the focused "Previous month" button focusable when it is the last month', async () => {
    const { root, unmount } = await renderDemo('date-picker', { config: { disablePast: true } })
    await act(async () => fireEvent.click(root.querySelector('[data-demo="calendar-button"]')!))
    const buttons = () => root.querySelector('[data-demo="calendar"]')!.querySelectorAll('button')
    const previous = [...buttons()].find((b) => b.getAttribute('aria-label') === 'Previous month')!
    const next = [...buttons()].find((b) => b.getAttribute('aria-label') === 'Next month')!
    await act(async () => fireEvent.click(next))
    previous.focus()
    await act(async () => fireEvent.click(previous))
    expect(previous.getAttribute('aria-disabled')).toBe('true')
    // A disabled button would have dropped the focus to the body, and Escape/Tab would no longer reach the dialog.
    expect(previous.hasAttribute('disabled')).toBe(false)
    expect(document.activeElement).toBe(previous)
    unmount()
  })
})
