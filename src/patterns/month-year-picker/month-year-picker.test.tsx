import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEMO_TODAY, addMonths, addYears, dayIndex } from '@/lib/calendar'
import { ScriptBuilder } from '@/engine'
import { flattenScript, renderDemo } from '@/tests/pattern-contract'
import { defaults } from './index'
import { ageOn, clampDay, moveCursor, pageOf, pageStart, script, turnPage } from './demo'

const q = (root: HTMLElement, id: string) => root.querySelector<HTMLButtonElement>(`[data-demo="${id}"]`)
/** A pointer click (`detail` 1); a click from the keyboard has `detail` 0 and is not counted. */
const click = async (root: HTMLElement, id: string) => {
  const element = q(root, id)
  expect(element, id).not.toBeNull()
  await act(async () => fireEvent.click(element!, { detail: 1 }))
}
const press = async (key: string, options: { shiftKey?: boolean } = {}) => {
  const target = document.activeElement!
  await act(async () => fireEvent.keyDown(target, { key, ...options }))
}
/** The name of the visible grid (the outgoing copy during a zoom has none). */
const gridName = (root: HTMLElement) => root.querySelector('[role="grid"][aria-label]')?.getAttribute('aria-label')
const counter = (root: HTMLElement) => q(root, 'counter')!.textContent?.replace(/\s+/g, ' ')
const announcement = (root: HTMLElement) => root.querySelector('output[aria-live="polite"]')?.textContent

describe('month and year picker: calendar arithmetic', () => {
  it('aligns pages of years to multiples of the page size', () => {
    expect(pageStart(2026, 12)).toBe(2016)
    expect(pageStart(1988, 12)).toBe(1980)
    expect(pageStart(2026, 20)).toBe(2020)
    expect(pageStart(2019, 20)).toBe(2000)
    expect(pageStart(2026, 24)).toBe(2016)
  })

  it('turns pages across month and year ends and keeps the day where it exists', () => {
    expect(turnPage('day', dayIndex(2027, 0, 31), 1, 12)).toBe(dayIndex(2027, 1, 28))
    expect(turnPage('day', dayIndex(2026, 11, 18), 1, 12)).toBe(dayIndex(2027, 0, 18))
    expect(turnPage('month', dayIndex(2024, 1, 29), 1, 12)).toBe(dayIndex(2025, 1, 28))
    expect(turnPage('year', dayIndex(2026, 11, 18), -1, 12)).toBe(dayIndex(2014, 11, 18))
    expect(pageOf('year', dayIndex(2014, 11, 18), 12)).toBe(2004)
  })

  it('moves the cursor like the APG grid in every level', () => {
    const mar14 = dayIndex(1988, 2, 14) // a Monday
    expect(moveCursor(mar14, 'day', 'ArrowRight', { perPage: 12, columns: 3 })).toBe(mar14 + 1)
    expect(moveCursor(mar14, 'day', 'ArrowUp', { perPage: 12, columns: 3 })).toBe(mar14 - 7)
    expect(moveCursor(mar14, 'day', 'End', { perPage: 12, columns: 3 })).toBe(dayIndex(1988, 2, 20))
    expect(moveCursor(mar14, 'day', 'PageUp', { shift: true, perPage: 12, columns: 3 })).toBe(dayIndex(1987, 2, 14))
    // Months: March ends the first row of a three-column grid, April starts the second.
    expect(moveCursor(mar14, 'month', 'ArrowDown', { perPage: 12, columns: 3 })).toBe(dayIndex(1988, 5, 14))
    expect(moveCursor(mar14, 'month', 'Home', { perPage: 12, columns: 3 })).toBe(dayIndex(1988, 0, 14))
    expect(moveCursor(dayIndex(1988, 3, 14), 'month', 'End', { perPage: 12, columns: 3 })).toBe(dayIndex(1988, 5, 14))
    expect(moveCursor(dayIndex(1988, 0, 31), 'month', 'ArrowLeft', { perPage: 12, columns: 3 })).toBe(dayIndex(1987, 11, 31))
    expect(moveCursor(mar14, 'month', 'PageDown', { perPage: 12, columns: 3 })).toBe(addYears(mar14, 1))
    // Years: 1988 is the ninth year of 1980 – 1991, the last column of the third row.
    expect(moveCursor(mar14, 'year', 'Home', { perPage: 12, columns: 3 })).toBe(addYears(mar14, -2))
    expect(moveCursor(mar14, 'year', 'ArrowDown', { perPage: 12, columns: 3 })).toBe(addYears(mar14, 3))
    expect(moveCursor(mar14, 'year', 'PageUp', { perPage: 12, columns: 3 })).toBe(addYears(mar14, -12))
    expect(moveCursor(mar14, 'year', 'Tab', { perPage: 12, columns: 3 })).toBeNull()
  })

  it('clamps to today when only the past is allowed, and never before 1900', () => {
    expect(clampDay(DEMO_TODAY + 40, true)).toBe(DEMO_TODAY)
    expect(clampDay(DEMO_TODAY + 40, false)).toBe(DEMO_TODAY + 40)
    expect(clampDay(dayIndex(1899, 5, 1), false)).toBe(dayIndex(1900, 0, 1))
    expect(addMonths(clampDay(DEMO_TODAY, true), 1)).toBe(dayIndex(2027, 0, 18))
  })

  it('computes the age from a date of birth', () => {
    expect(ageOn(dayIndex(1988, 2, 14), DEMO_TODAY)).toBe(38)
    expect(ageOn(dayIndex(1988, 11, 19), DEMO_TODAY)).toBe(37)
    expect(ageOn(dayIndex(1988, 11, 18), DEMO_TODAY)).toBe(38)
  })
})

describe('month and year picker: levels', () => {
  afterEach(() => vi.restoreAllMocks())

  it('zooms out to months and years, pages back and zooms in to the target in eight clicks', async () => {
    const { root, unmount } = await renderDemo('month-year-picker')
    expect(gridName(root)).toBe('December 2026')
    expect(q(root, 'level')!.getAttribute('aria-label')).toBe('December 2026, choose a month')

    await click(root, 'level')
    expect(gridName(root)).toBe('Months of 2026')
    expect(announcement(root)).toBe('Months of 2026')
    expect(q(root, 'month-2026-12')!.getAttribute('aria-current')).toBe('date')
    await click(root, 'level')
    expect(gridName(root)).toBe('Years 2016 to 2027')
    expect(q(root, 'level')).toBeNull()
    expect(q(root, 'prev')!.getAttribute('aria-label')).toBe('Previous 12 years')

    for (let i = 0; i < 3; i++) await click(root, 'prev')
    expect(gridName(root)).toBe('Years 1980 to 1991')
    await click(root, 'year-1988')
    expect(gridName(root)).toBe('Months of 1988')
    await click(root, 'month-1988-03')
    expect(gridName(root)).toBe('March 1988')
    await click(root, 'day-1988-03-14')

    expect(q(root, 'value')!.textContent).toContain('14 March 1988')
    expect(q(root, 'day-1988-03-14')!.parentElement!.getAttribute('aria-selected')).toBe('true')
    expect(announcement(root)).toBe('Selected Monday, 14 March 1988')
    expect(counter(root)).toContain('8 clicks')
    expect(counter(root)).toContain('Target reached in 8 clicks')
    unmount()
  })

  it('marks the selected month and year on the wider levels', async () => {
    const { root, unmount } = await renderDemo('month-year-picker')
    await click(root, 'day-2026-12-03')
    await click(root, 'level')
    expect(q(root, 'month-2026-12')!.parentElement!.getAttribute('aria-selected')).toBe('true')
    expect(q(root, 'month-2026-11')!.parentElement!.getAttribute('aria-selected')).toBe('false')
    await click(root, 'level')
    expect(q(root, 'year-2026')!.parentElement!.getAttribute('aria-selected')).toBe('true')
    unmount()
  })

  it('pages years by the configured page size', async () => {
    const { root, unmount } = await renderDemo('month-year-picker', { config: { yearsPerPage: 20 } })
    await click(root, 'level')
    await click(root, 'level')
    expect(gridName(root)).toBe('Years 2020 to 2039')
    expect(root.querySelectorAll('[role="grid"][aria-label] [data-cell]')).toHaveLength(20)
    expect(q(root, 'next')!.getAttribute('aria-label')).toBe('Next 20 years')
    q(root, 'year-2026')!.focus()
    await press('PageUp')
    expect(gridName(root)).toBe('Years 2000 to 2019')
    expect(document.activeElement).toBe(q(root, 'year-2006'))
    unmount()
  })
})

describe('month and year picker: limit to the past', () => {
  it('disables everything after today and keeps focus at today', async () => {
    const { root, unmount } = await renderDemo('month-year-picker')
    expect(q(root, 'next')!.disabled).toBe(true)
    expect(q(root, 'day-2026-12-19')!.disabled).toBe(true)
    expect(q(root, 'day-2026-12-18')!.disabled).toBe(false)
    expect(q(root, 'day-2026-12-18')!.getAttribute('aria-current')).toBe('date')
    q(root, 'day-2026-12-18')!.focus()
    await press('ArrowRight')
    expect(document.activeElement).toBe(q(root, 'day-2026-12-18'))
    await click(root, 'level')
    await click(root, 'level')
    expect(q(root, 'year-2027')!.disabled).toBe(true)
    expect(q(root, 'year-2026')!.disabled).toBe(false)
    expect(q(root, 'next')!.disabled).toBe(true)
    unmount()
  })

  it('allows the future when the limit is off', async () => {
    const { root, unmount } = await renderDemo('month-year-picker', { config: { limitPast: false } })
    expect(q(root, 'next')!.disabled).toBe(false)
    expect(q(root, 'day-2026-12-19')!.disabled).toBe(false)
    await click(root, 'next')
    expect(gridName(root)).toBe('January 2027')
    unmount()
  })
})

describe('month and year picker: month mode', () => {
  it('starts at the months and completes the selection with a month', async () => {
    const { root, unmount } = await renderDemo('month-year-picker', { config: { granularity: 'month' } })
    expect(gridName(root)).toBe('Months of 2026')
    expect(q(root, 'level')!.getAttribute('aria-label')).toBe('2026, choose a year')
    await click(root, 'level')
    expect(gridName(root)).toBe('Years 2016 to 2027')
    await click(root, 'year-2019')
    expect(gridName(root)).toBe('Months of 2019')
    await click(root, 'month-2019-03')
    // No day level: the month is the selection.
    expect(gridName(root)).toBe('Months of 2019')
    expect(root.querySelector('[data-demo^="day-"]')).toBeNull()
    expect(q(root, 'value')!.textContent).toContain('March 2019')
    expect(q(root, 'value')!.textContent).toContain('1 – 31 March 2019')
    expect(announcement(root)).toBe('Selected March 2019')
    expect(counter(root)).toContain('Target reached in 3 clicks')
    unmount()
  })

  it('goes up with Escape and down with Enter, which selects at the month level', async () => {
    const { root, unmount } = await renderDemo('month-year-picker', { config: { granularity: 'month' } })
    q(root, 'month-2026-12')!.focus()
    await press('ArrowLeft')
    expect(document.activeElement).toBe(q(root, 'month-2026-11'))
    await press('Escape')
    expect(gridName(root)).toBe('Years 2016 to 2027')
    expect(document.activeElement).toBe(q(root, 'year-2026'))
    await press('ArrowLeft')
    await press('Enter')
    expect(gridName(root)).toBe('Months of 2025')
    expect(document.activeElement).toBe(q(root, 'month-2025-11'))
    await press('Enter')
    expect(q(root, 'value')!.textContent).toContain('November 2025')
    unmount()
  })
})

describe('month and year picker: keyboard in the day calendar', () => {
  it('keeps the cursor across levels: Escape twice, page, Enter twice', async () => {
    const { root, unmount } = await renderDemo('month-year-picker')
    q(root, 'day-2026-12-18')!.focus()
    await press('PageUp')
    expect(document.activeElement).toBe(q(root, 'day-2026-11-18'))
    await press('PageUp', { shiftKey: true })
    expect(gridName(root)).toBe('November 2025')
    await press('Escape')
    expect(gridName(root)).toBe('Months of 2025')
    expect(document.activeElement).toBe(q(root, 'month-2025-11'))
    await press('Escape')
    expect(document.activeElement).toBe(q(root, 'year-2025'))
    await press('Escape') // the top level: nothing above
    expect(gridName(root)).toBe('Years 2016 to 2027')
    await press('PageUp')
    expect(document.activeElement).toBe(q(root, 'year-2013'))
    await press('Enter')
    await press('Enter')
    expect(gridName(root)).toBe('November 2013')
    expect(document.activeElement).toBe(q(root, 'day-2013-11-18'))
    await press('Enter')
    expect(q(root, 'value')!.textContent).toContain('18 November 2013')
    // Keyboard activation is not a click.
    expect(counter(root)).toContain('0 clicks')
    unmount()
  })

  it('has one tab stop per grid', async () => {
    const { root, unmount } = await renderDemo('month-year-picker')
    const cells = [...root.querySelectorAll<HTMLElement>('[role="grid"][aria-label] [data-cell]')]
    expect(cells.filter((cell) => cell.tabIndex === 0).map((cell) => cell.dataset.demo)).toEqual(['day-2026-12-18'])
    unmount()
  })
})

describe('month and year picker: zoom', () => {
  afterEach(() => vi.restoreAllMocks())

  it('zooms out and in with transform and opacity, with an inert copy of the outgoing level', async () => {
    const calls: Array<{ element: Element; frames: Keyframe[]; options: KeyframeAnimationOptions }> = []
    vi.spyOn(Element.prototype, 'animate').mockImplementation(function (this: Element, frames, options) {
      calls.push({ element: this, frames: frames as Keyframe[], options: options as KeyframeAnimationOptions })
      const animation = { cancel() {}, finished: new Promise(() => {}) }
      return animation as unknown as Animation
    })
    const { root, unmount } = await renderDemo('month-year-picker')
    await click(root, 'level')
    const ghost = root.querySelector('[data-demo="grid"] [aria-hidden="true"][inert]')
    expect(ghost).not.toBeNull()
    expect(ghost!.querySelector('[data-demo]')).toBeNull()
    expect(calls).toHaveLength(2)
    // Going up: the months come in from larger, the days leave smaller.
    expect(calls[0].frames[0]).toEqual({ opacity: 0, transform: 'scale(1.22)' })
    expect(calls[1].frames[1]).toEqual({ opacity: 0, transform: 'scale(0.82)' })
    expect(calls[0].options.duration).toBe(260)
    // Anchored at December: third column, fourth row of the month grid.
    expect((calls[0].element as HTMLElement).style.transformOrigin).toMatch(/^83\.33\d*% 87\.5%$/)
    await click(root, 'month-2026-06')
    expect(calls[2].frames[0]).toEqual({ opacity: 0, transform: 'scale(0.82)' })
    unmount()
  })

  it('swaps levels at once with reduced motion or without the zoom', async () => {
    for (const options of [{ reducedMotion: true }, { config: { zoom: false } }]) {
      const animate = vi.spyOn(Element.prototype, 'animate')
      const { root, unmount } = await renderDemo('month-year-picker', options)
      await click(root, 'level')
      expect(gridName(root)).toBe('Months of 2026')
      expect(root.querySelector('[data-demo="grid"] [inert]')).toBeNull()
      expect(animate).not.toHaveBeenCalled()
      unmount()
      vi.restoreAllMocks()
    }
  })
})

describe('month and year picker: baseline', () => {
  it('steps one month per click and counts the clicks still needed', async () => {
    const { root, unmount } = await renderDemo('month-year-picker', { variant: 'baseline' })
    expect(q(root, 'level')).toBeNull()
    expect(counter(root)).toContain('At least 466 more clicks')
    for (let i = 0; i < 3; i++) await click(root, 'prev')
    expect(root.querySelector('[data-demo="heading"]')!.textContent).toBe('September 2026')
    expect(counter(root)).toContain('3 clicks')
    expect(counter(root)).toContain('At least 463 more clicks')
    // A click from the keyboard is not counted.
    await act(async () => fireEvent.click(q(root, 'prev')!))
    expect(counter(root)).toContain('3 clicks')
    unmount()
  })

  it('is a month stepper in month mode', async () => {
    const { root, unmount } = await renderDemo('month-year-picker', { variant: 'baseline', config: { granularity: 'month' } })
    expect(q(root, 'value')!.textContent).toContain('December 2026')
    expect(q(root, 'next')!.disabled).toBe(true)
    await click(root, 'prev')
    expect(q(root, 'value')!.textContent).toContain('November 2026')
    expect(counter(root)).toContain('At least 92 more clicks')
    unmount()
  })
})

describe('month and year picker: pacing', () => {
  const length = (config: Partial<typeof defaults>, variant: 'enhanced' | 'baseline', size: 'stage' | 'card') =>
    flattenScript(script(new ScriptBuilder(), { config: { ...defaults, ...config }, variant, size })).reduce((sum, step) => sum + step.duration, 0)

  it('plays 5 to 12 s in the stage and 3 to 5 s in the card, for every granularity and page size', () => {
    for (const granularity of ['day', 'month'])
      for (const yearsPerPage of [12, 16, 20, 24]) {
        for (const variant of ['enhanced', 'baseline'] as const) {
          for (const duration of [160, 260, 480]) {
            const stage = length({ granularity, yearsPerPage, duration }, variant, 'stage')
            expect(stage, `${granularity}/${yearsPerPage}/${variant}/${duration}`).toBeGreaterThanOrEqual(5000)
            expect(stage, `${granularity}/${yearsPerPage}/${variant}/${duration}`).toBeLessThanOrEqual(12000)
          }
        }
        for (const duration of [160, 260, 480]) {
          const card = length({ granularity, yearsPerPage, duration }, 'enhanced', 'card')
          expect(card, `card ${granularity}/${yearsPerPage}/${duration}`).toBeGreaterThanOrEqual(3000)
          expect(card, `card ${granularity}/${yearsPerPage}/${duration}`).toBeLessThanOrEqual(5000)
        }
      }
  })
})
