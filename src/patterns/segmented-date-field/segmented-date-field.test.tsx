import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'
import { fieldState, impossibleSample, parseFreeText, pressKey, separators } from './demo'
import type { FieldOptions, FieldState, Segment } from './demo'

type Demo = Awaited<ReturnType<typeof renderDemo>>
let demo: Demo | null = null
afterEach(() => {
  demo?.unmount()
  demo = null
})

async function open(config: Record<string, string | boolean> = {}, options: { size?: 'stage' | 'card'; variant?: 'enhanced' | 'baseline' } = {}) {
  demo = await renderDemo('segmented-date-field', { config, ...options })
  return demo.root
}
const segment = (root: HTMLElement, name: Segment) => root.querySelector<HTMLElement>(`[data-demo="segment-${name}"]`)!
const focused = (root: HTMLElement) => (root.ownerDocument.activeElement as HTMLElement | null)?.dataset.segment
const focus = (root: HTMLElement, name: Segment) => act(() => segment(root, name).focus())
const press = (root: HTMLElement, ...keys: string[]) => {
  for (const key of keys) fireEvent.keyDown(root.ownerDocument.activeElement as HTMLElement, { key })
}
const type = (root: HTMLElement, text: string) => press(root, ...text.split(''))
const valueText = (root: HTMLElement, name: Segment) => segment(root, name).getAttribute('aria-valuetext')
const readout = (root: HTMLElement) => root.querySelector('[data-demo="readout"]')!.textContent
const announced = (root: HTMLElement) => root.querySelector('output')!.textContent

describe('segmented date field: typing', () => {
  it('waits for a second digit when the segment can still grow and moves on when it cannot', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '3')
    expect(focused(root)).toBe('day')
    expect(segment(root, 'day').textContent).toBe('3')
    type(root, '1')
    expect(focused(root)).toBe('month')
    type(root, '3')
    expect(focused(root)).toBe('year')
    expect(segment(root, 'month').textContent).toBe('03')
    type(root, '2027')
    expect(segment(root, 'year').textContent).toBe('2027')
    expect(readout(root)).toBe('Wednesday, 31 March 2027')
  })

  it('lets “1” wait in the month and turns “1” “3” into March instead of 13', async () => {
    const root = await open()
    focus(root, 'month')
    type(root, '1')
    expect(focused(root)).toBe('month')
    type(root, '2')
    expect(valueText(root, 'month')).toBe('December')
    expect(focused(root)).toBe('year')

    focus(root, 'month')
    type(root, '13')
    expect(valueText(root, 'month')).toBe('March')
    expect(focused(root)).toBe('year')
  })

  it('starts a new number when a typed day does not fit the month', async () => {
    const root = await open()
    focus(root, 'month')
    type(root, '4')
    focus(root, 'day')
    type(root, '31')
    // 31 does not exist in April, so the “1” starts again and waits.
    expect(valueText(root, 'day')).toBe('1')
    expect(focused(root)).toBe('day')
  })

  it('stays in the segment without auto-advance; a separator key moves on', async () => {
    const root = await open({ autoAdvance: false })
    focus(root, 'day')
    type(root, '31')
    expect(focused(root)).toBe('day')
    press(root, '/')
    expect(focused(root)).toBe('month')
    type(root, '3')
    expect(focused(root)).toBe('month')
    press(root, 'ArrowRight')
    expect(focused(root)).toBe('year')
  })

  it('finishes a short entry with a separator: 3/4/2027', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '3/4/2027')
    expect(readout(root)).toBe('Saturday, 3 April 2027')
  })

  it('ignores keys that are not part of a date and leaves Tab alone', async () => {
    const root = await open()
    focus(root, 'day')
    const tab = fireEvent.keyDown(segment(root, 'day'), { key: 'Tab' })
    expect(tab).toBe(true)
    type(root, 'x')
    expect(valueText(root, 'day')).toBe('Empty')
  })
})

describe('segmented date field: clamping', () => {
  it('clamps 31 to 30 when the month becomes April, and to 28 in February 2027, and announces it', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '313')
    type(root, '2027')
    focus(root, 'month')
    press(root, 'ArrowUp')
    expect(valueText(root, 'month')).toBe('April')
    expect(valueText(root, 'day')).toBe('30')
    expect(announced(root)).toBe('Day changed to 30: April has 30 days.')
    expect(root.querySelector('[data-demo="correction"]')!.textContent).toBe('Day changed to 30: April has 30 days.')
    press(root, 'ArrowDown')
    // March has 31 days: no correction, the note disappears.
    expect(valueText(root, 'day')).toBe('30')
    expect(root.querySelector('[data-demo="correction"]')!.textContent).toBe('')
    press(root, 'ArrowDown')
    expect(valueText(root, 'day')).toBe('28')
    expect(announced(root)).toBe('Day changed to 28: February 2027 has 28 days.')
  })

  it('keeps 29 February while a leap year is being typed, and clamps it when the year changes to a common year', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '29022028')
    expect(readout(root)).toBe('Tuesday, 29 February 2028')
    focus(root, 'year')
    press(root, 'ArrowUp')
    expect(valueText(root, 'year')).toBe('2029')
    expect(valueText(root, 'day')).toBe('28')
  })

  it('clamps a day when a typed month is shorter (31, then 2 for February)', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '312')
    expect(valueText(root, 'day')).toBe('29')
    expect(announced(root)).toBe('Day changed to 29: February has 29 days.')
  })
})

describe('segmented date field: arrow keys', () => {
  it('starts an empty segment at today (18 December 2026)', async () => {
    const root = await open()
    for (const [name, value] of [['day', '18'], ['month', 'December'], ['year', '2026']] as const) {
      focus(root, name)
      press(root, 'ArrowUp')
      expect(valueText(root, name)).toBe(value)
    }
  })

  it('wraps day and month around when wrap is on', async () => {
    const root = await open()
    focus(root, 'month')
    press(root, 'End')
    expect(valueText(root, 'month')).toBe('December')
    press(root, 'ArrowUp')
    expect(valueText(root, 'month')).toBe('January')
    press(root, 'ArrowDown')
    expect(valueText(root, 'month')).toBe('December')
    focus(root, 'day')
    press(root, 'End')
    expect(valueText(root, 'day')).toBe('31')
    press(root, 'ArrowUp')
    expect(valueText(root, 'day')).toBe('1')
  })

  it('stops at the limits when wrap is off', async () => {
    const root = await open({ wrap: false })
    focus(root, 'month')
    press(root, 'End', 'ArrowUp')
    expect(valueText(root, 'month')).toBe('December')
    press(root, 'Home', 'ArrowDown')
    expect(valueText(root, 'month')).toBe('January')
  })

  it('never wraps the year, and Page Up / Page Down take larger steps', async () => {
    const root = await open()
    focus(root, 'year')
    press(root, 'End', 'ArrowUp')
    expect(valueText(root, 'year')).toBe('9999')
    press(root, 'Home', 'ArrowDown')
    expect(valueText(root, 'year')).toBe('1')
    press(root, 'PageUp')
    expect(valueText(root, 'year')).toBe('11')
    focus(root, 'day')
    press(root, 'Home', 'PageUp')
    expect(valueText(root, 'day')).toBe('8')
  })

  it('moves between segments with Arrow Left and Arrow Right and stops at the ends', async () => {
    const root = await open()
    focus(root, 'day')
    press(root, 'ArrowLeft')
    expect(focused(root)).toBe('day')
    press(root, 'ArrowRight', 'ArrowRight', 'ArrowRight')
    expect(focused(root)).toBe('year')
    press(root, 'ArrowLeft')
    expect(focused(root)).toBe('month')
  })
})

describe('segmented date field: Backspace', () => {
  it('clears a filled segment, then steps back from an empty one', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '313')
    expect(focused(root)).toBe('year')
    press(root, 'Backspace')
    expect(focused(root)).toBe('month')
    press(root, 'Backspace')
    expect(valueText(root, 'month')).toBe('Empty')
    expect(segment(root, 'month').hasAttribute('aria-valuenow')).toBe(false)
    expect(segment(root, 'month').textContent).toBe('mm')
    expect(focused(root)).toBe('month')
    press(root, 'Backspace')
    expect(focused(root)).toBe('day')
    expect(valueText(root, 'day')).toBe('31')
  })

  it('removes the readout once a segment is cleared', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '31032027')
    expect(readout(root)).toBe('Wednesday, 31 March 2027')
    press(root, 'Backspace')
    expect(readout(root)).toBe('')
  })
})

describe('segmented date field: segment order', () => {
  const order = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('[role="spinbutton"]')].map((element) => element.dataset.segment)
  const shown = (root: HTMLElement) => root.querySelector('[data-demo="field"]')!.textContent

  it('day-month-year with slashes', async () => {
    const root = await open({ order: 'dmy' })
    expect(order(root)).toEqual(['day', 'month', 'year'])
    focus(root, 'day')
    type(root, '31032027')
    expect(shown(root)).toBe('31/03/2027')
    expect(readout(root)).toBe('Wednesday, 31 March 2027')
  })

  it('month-day-year with slashes and a US readout', async () => {
    const root = await open({ order: 'mdy' })
    expect(order(root)).toEqual(['month', 'day', 'year'])
    focus(root, 'month')
    type(root, '3312027')
    expect(shown(root)).toBe('03/31/2027')
    expect(readout(root)).toBe('Wednesday, March 31, 2027')
  })

  it('year-month-day with hyphens', async () => {
    const root = await open({ order: 'ymd' })
    expect(order(root)).toEqual(['year', 'month', 'day'])
    focus(root, 'year')
    type(root, '2027331')
    expect(shown(root)).toBe('2027-03-31')
    expect(focused(root)).toBe('day')
  })

  it('uses dots for day-month-year in German and spaces around a named month', () => {
    expect(separators('dmy', false, 'de')).toEqual(['.', '.'])
    expect(separators('dmy', false, 'en')).toEqual(['/', '/'])
    expect(separators('mdy', true, 'en')).toEqual([' ', ','])
    expect(separators('ymd', false, 'de')).toEqual(['-', '-'])
  })
})

describe('segmented date field: spinbutton attributes', () => {
  it('exposes value, text and limits, with the day’s maximum following month and year', async () => {
    const root = await open()
    const day = segment(root, 'day')
    expect(day.getAttribute('role')).toBe('spinbutton')
    expect(day.getAttribute('aria-label')).toBe('Day')
    expect(day.getAttribute('aria-valuemin')).toBe('1')
    expect(day.getAttribute('aria-valuemax')).toBe('31')
    expect(day.hasAttribute('aria-valuenow')).toBe(false)
    expect(day.getAttribute('aria-valuetext')).toBe('Empty')
    expect(segment(root, 'year').getAttribute('aria-valuemax')).toBe('9999')

    focus(root, 'month')
    type(root, '2')
    expect(segment(root, 'month').getAttribute('aria-valuenow')).toBe('2')
    expect(segment(root, 'month').getAttribute('aria-valuetext')).toBe('February')
    expect(day.getAttribute('aria-valuemax')).toBe('29')
    type(root, '2027')
    expect(day.getAttribute('aria-valuemax')).toBe('28')
    focus(root, 'day')
    type(root, '14')
    expect(day.getAttribute('aria-valuenow')).toBe('14')
    expect(day.getAttribute('aria-valuetext')).toBe('14')
  })

  it('groups the segments under the field label', async () => {
    const root = await open()
    const group = root.querySelector('[data-demo="field"]')!
    const label = root.ownerDocument.getElementById(group.getAttribute('aria-labelledby')!)
    expect(label?.textContent).toBe('Expiry date')
    for (const element of root.querySelectorAll('[role="spinbutton"]')) expect(element.getAttribute('tabindex')).toBe('0')
  })
})

describe('segmented date field: short month names', () => {
  it('shows the month as a name and picks it from typed letters', async () => {
    const root = await open({ monthFormat: 'short' })
    focus(root, 'month')
    type(root, '3')
    expect(segment(root, 'month').textContent).toBe('Mar')
    focus(root, 'month')
    type(root, 'a')
    expect(valueText(root, 'month')).toBe('April')
    expect(focused(root)).toBe('month')
    type(root, 'u')
    expect(valueText(root, 'month')).toBe('August')
    expect(focused(root)).toBe('year')
  })
})

describe('segmented date field: pointer and submit', () => {
  it('a press on the field outside the segments focuses the first empty segment', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '31')
    act(() => (root.ownerDocument.activeElement as HTMLElement).blur())
    fireEvent.pointerDown(root.querySelector('[data-demo="field"] > div')!, { button: 0 })
    expect(focused(root)).toBe('month')
    expect(segment(root, 'month').dataset.active).toBe('true')
  })

  it('Continue asks for the missing parts, then saves a complete date', async () => {
    const root = await open()
    focus(root, 'day')
    type(root, '31')
    fireEvent.click(root.querySelector('[data-demo="continue"]')!)
    expect(root.querySelector('[data-demo="message"]')!.textContent).toBe('Enter the full expiry date.')
    expect(focused(root)).toBe('month')
    type(root, '32027')
    expect(root.querySelector('[data-demo="message"]')!.textContent).toBe('')
    fireEvent.click(root.querySelector('[data-demo="continue"]')!)
    expect(root.querySelector('[data-demo="message"]')!.textContent).toBe('Expiry date saved')
    expect(announced(root)).toBe('Expiry date saved')
  })
})

describe('segmented date field: card and baseline', () => {
  it('starts the card with a date and the month selected', async () => {
    const root = await open({}, { size: 'card' })
    expect(valueText(root, 'month')).toBe('March')
    expect(segment(root, 'month').dataset.active).toBe('true')
    expect(readout(root)).toBe('Wednesday, 31 March 2027')
  })

  it('the free text field accepts 31/04/2027 and reports it only after submitting', async () => {
    const root = await open({}, { variant: 'baseline' })
    const input = root.querySelector<HTMLInputElement>('[data-demo="text-field"]')!
    expect(input.placeholder).toBe('DD/MM/YYYY')
    fireEvent.change(input, { target: { value: impossibleSample('dmy', 'en') } })
    expect(root.querySelector('[data-demo="message"]')!.textContent).toBe('')
    fireEvent.click(root.querySelector('[data-demo="continue"]')!)
    expect(root.querySelector('[data-demo="message"]')!.textContent).toBe('Enter a real date in the format DD/MM/YYYY.')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    fireEvent.change(input, { target: { value: '30/04/2027' } })
    fireEvent.click(root.querySelector('[data-demo="continue"]')!)
    expect(root.querySelector('[data-demo="message"]')!.textContent).toBe('Expiry date saved')
  })

  it('parses free text in each order', () => {
    expect(parseFreeText('31/04/2027', 'dmy')).toBeNull()
    expect(parseFreeText('31.03.2027', 'dmy')).toEqual({ day: 31, month: 3, year: 2027 })
    expect(parseFreeText('03/31/2027', 'mdy')).toEqual({ day: 31, month: 3, year: 2027 })
    expect(parseFreeText('2027-02-29', 'ymd')).toBeNull()
    expect(parseFreeText('2028-02-29', 'ymd')).toEqual({ day: 29, month: 2, year: 2028 })
  })
})

describe('segmented date field: pure key handling', () => {
  const options: FieldOptions = { order: 'dmy', autoAdvance: true, wrap: true, namedMonth: false, monthNames: [] }
  const run = (state: FieldState, keys: string) => keys.split('').reduce((current, key) => pressKey(current, key, options) ?? current, state)

  it('handles nothing without a focused segment', () => {
    expect(pressKey(fieldState(), '3', options)).toBeNull()
  })

  it('ignores a day or month of zero and a year of 0000', () => {
    expect(run(fieldState(undefined, 'day'), '00').values.day).toBeNull()
    const year = run(fieldState(undefined, 'year'), '0000')
    expect(year.values.year).toBeNull()
    expect(run(fieldState(undefined, 'year'), '0002').values.year).toBe(2)
  })
})
