import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEMO_TODAY, dayIndex, isoDate } from '@/lib/calendar'
import { renderDemo } from '@/tests/pattern-contract'
import { durationText, entriesFor, periodLabel, relativeLabel, summaryText } from './demo'

const SLUG = 'date-stepper'
const q = (root: HTMLElement, name: string) => root.querySelector<HTMLElement>(`[data-demo="${name}"]`)
const box = (root: HTMLElement) => q(root, 'date-box')!
const relative = (root: HTMLElement) => q(root, 'relative')!.textContent ?? ''
const dateText = (root: HTMLElement) => q(root, 'date-text')!.textContent ?? ''
const shown = (root: HTMLElement) => q(root, 'panel')!.getAttribute('data-day')
const status = (root: HTMLElement) => (root.querySelector('[role="status"]')!.textContent ?? '').replace(/\u00A0/g, '').trim()
const cell = (root: HTMLElement, day: number) => q(root, `day-${isoDate(day)}`)!

async function click(element: Element) {
  await act(async () => fireEvent.click(element))
}
async function key(element: Element, name: string, init: KeyboardEventInit = {}) {
  await act(async () => fireEvent.keyDown(element, { key: name, ...init }))
}

/** Records Element.animate() calls on the content layers. */
function recordAnimations() {
  const calls: { element: Element; frames: Keyframe[]; options: KeyframeAnimationOptions }[] = []
  vi.spyOn(Element.prototype, 'animate').mockImplementation(function (this: Element, frames, options) {
    calls.push({ element: this, frames: frames as Keyframe[], options: options as KeyframeAnimationOptions })
    const animation = { cancel() {}, finish() {}, finished: new Promise<Animation>(() => {}) }
    return animation as unknown as Animation
  })
  return calls
}

describe('date stepper: labels and sample data', () => {
  it('names the day relative to today, or not at all further away', () => {
    expect(relativeLabel(DEMO_TODAY, 'day')).toBe('Today')
    expect(relativeLabel(DEMO_TODAY - 1, 'day')).toBe('Yesterday')
    expect(relativeLabel(DEMO_TODAY + 1, 'day')).toBe('Tomorrow')
    expect(relativeLabel(DEMO_TODAY - 2, 'day')).toBeNull()
    // In weeks: 14–20 Dec is this week, so Monday 21 Dec is next week.
    expect(relativeLabel(dayIndex(2026, 11, 14), 'week')).toBe('This week')
    expect(relativeLabel(dayIndex(2026, 11, 21), 'week')).toBe('Next week')
    expect(relativeLabel(dayIndex(2026, 11, 13), 'week')).toBe('Last week')
    expect(relativeLabel(dayIndex(2026, 11, 28), 'week')).toBeNull()
  })

  it('announces the full date, and ISO week numbers across the new year', () => {
    expect(periodLabel(DEMO_TODAY - 1, 'day')).toBe('Thursday, 17 December 2026, yesterday')
    expect(periodLabel(dayIndex(2026, 10, 30), 'day')).toBe('Monday, 30 November 2026')
    expect(periodLabel(dayIndex(2026, 11, 31), 'week')).toBe('Week 53, 28 December 2026 – 3 January 2027')
    expect(periodLabel(dayIndex(2027, 0, 4), 'week')).toBe('Week 1, 4 – 10 January 2027')
  })

  it('derives the same entries from a day every time: none on weekends, none after today', () => {
    expect(entriesFor(DEMO_TODAY - 1)).toEqual(entriesFor(DEMO_TODAY - 1))
    expect(entriesFor(DEMO_TODAY)).toHaveLength(3)
    expect(entriesFor(dayIndex(2026, 11, 12))).toEqual([]) // Saturday
    expect(entriesFor(dayIndex(2026, 11, 13))).toEqual([]) // Sunday
    expect(entriesFor(DEMO_TODAY + 3)).toEqual([]) // Monday, but after today
    for (let day = DEMO_TODAY - 30; day < DEMO_TODAY; day++) {
      for (const entry of entriesFor(day)) {
        expect(entry.start).toBeGreaterThanOrEqual(9 * 60)
        expect(entry.start + entry.minutes).toBeLessThanOrEqual(18 * 60 + 30)
      }
    }
    expect(summaryText(DEMO_TODAY + 3, 'day')).toBe('Nothing tracked yet')
    expect(summaryText(dayIndex(2026, 11, 12), 'day')).toBe('No time tracked')
    expect(durationText(45)).toBe('45 min')
    expect(durationText(120)).toBe('2 h')
    expect(durationText(255)).toBe('4 h 15 min')
  })
})

describe('date stepper: stepping', () => {
  it('starts on today, steps a day back and forward, and names each day', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    expect(relative(root)).toContain('Today')
    expect(relative(root)).toContain('Friday')
    expect(dateText(root)).toBe('18 December 2026')

    await click(q(root, 'prev')!)
    expect(relative(root)).toContain('Yesterday')
    expect(dateText(root)).toBe('17 December 2026')
    expect(status(root)).toMatch(/^Thursday, 17 December 2026, yesterday\. \d+ entries, /)

    await click(q(root, 'prev')!)
    expect(relative(root)).toBe('Wednesday')
    await click(q(root, 'next')!)
    await click(q(root, 'next')!)
    await click(q(root, 'next')!)
    expect(relative(root)).toContain('Tomorrow')
    expect(dateText(root)).toBe('19 December 2026')
    expect(root.textContent).toContain('Nothing tracked yet')
    unmount()
  })

  it('crosses a month end and a year end', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    await click(box(root))
    await click(cell(root, dayIndex(2026, 11, 1)))
    await click(q(root, 'prev')!)
    expect(dateText(root)).toBe('30 November 2026')
    expect(shown(root)).toBe('2026-11-30')

    await click(box(root))
    await click(q(root, 'calendar-next')!)
    await click(q(root, 'calendar-next')!)
    expect(q(root, 'calendar')!.textContent).toContain('January 2027')
    await click(cell(root, dayIndex(2027, 0, 1)))
    expect(dateText(root)).toBe('1 January 2027')
    await click(q(root, 'prev')!)
    expect(dateText(root)).toBe('31 December 2026')
    await click(q(root, 'next')!)
    expect(shown(root)).toBe('2027-01-01')
    unmount()
  })

  it('steps whole weeks across the new year in the week unit', async () => {
    const { root, unmount } = await renderDemo(SLUG, { config: { unit: 'week' } })
    expect(relative(root)).toContain('This week')
    expect(relative(root)).toContain('Week 51')
    expect(dateText(root)).toBe('14 – 20 Dec 2026')
    expect(q(root, 'prev')!.getAttribute('aria-label')).toBe('Previous week')

    await click(q(root, 'next')!)
    expect(relative(root)).toContain('Next week')
    await click(q(root, 'next')!)
    expect(relative(root)).toBe('Week 53')
    expect(dateText(root)).toBe('28 Dec – 3 Jan 2027')
    await click(q(root, 'next')!)
    expect(relative(root)).toBe('Week 1')
    expect(dateText(root)).toBe('4 – 10 Jan 2027')
    expect(q(root, 'date-text')!.getAttribute('datetime')).toBe('2027-W01')
    unmount()
  })
})

describe('date stepper: Today', () => {
  it('rests while today is shown and returns from anywhere', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    const today = q(root, 'today')!
    expect(today.getAttribute('aria-disabled')).toBe('true')
    // Still focusable: aria-disabled, not disabled.
    expect(today.hasAttribute('disabled')).toBe(false)
    await click(today)
    expect(status(root)).toBe('')

    await click(q(root, 'prev')!)
    await click(q(root, 'prev')!)
    expect(today.hasAttribute('aria-disabled')).toBe(false)
    await click(today)
    expect(dateText(root)).toBe('18 December 2026')
    expect(status(root)).toMatch(/^Friday, 18 December 2026, today\./)
    expect(today.getAttribute('aria-disabled')).toBe('true')

    await click(q(root, 'next')!)
    expect(today.hasAttribute('aria-disabled')).toBe(false)
    unmount()
  })

  it('counts the whole current week as today in the week unit', async () => {
    const { root, unmount } = await renderDemo(SLUG, { config: { unit: 'week' } })
    expect(q(root, 'today')!.getAttribute('aria-disabled')).toBe('true')
    await click(q(root, 'prev')!)
    expect(q(root, 'today')!.hasAttribute('aria-disabled')).toBe(false)
    await click(q(root, 'today')!)
    expect(dateText(root)).toBe('14 – 20 Dec 2026')
    unmount()
  })
})

describe('date stepper: no future dates', () => {
  it('blocks the next arrow at today and says why', async () => {
    const { root, unmount } = await renderDemo(SLUG, { config: { limitToToday: true } })
    const next = q(root, 'next')!
    expect(next.getAttribute('aria-disabled')).toBe('true')
    await click(next)
    expect(dateText(root)).toBe('18 December 2026')
    expect(status(root)).toBe('No dates after today')
    await key(q(root, 'prev')!, 'ArrowRight')
    expect(dateText(root)).toBe('18 December 2026')

    await click(q(root, 'prev')!)
    expect(next.hasAttribute('aria-disabled')).toBe(false)
    await click(next)
    expect(dateText(root)).toBe('18 December 2026')
    unmount()
  })

  it('makes later days in the calendar unavailable', async () => {
    const { root, unmount } = await renderDemo(SLUG, { config: { limitToToday: true } })
    await click(box(root))
    const tomorrow = cell(root, DEMO_TODAY + 1)
    expect(tomorrow.getAttribute('aria-disabled')).toBe('true')
    expect(tomorrow.getAttribute('aria-label')).toContain('not available')
    expect(q(root, 'calendar-next')!.getAttribute('aria-disabled')).toBe('true')
    await click(tomorrow)
    expect(q(root, 'calendar')).not.toBeNull()
    expect(dateText(root)).toBe('18 December 2026')
    await click(cell(root, DEMO_TODAY - 4))
    expect(dateText(root)).toBe('14 December 2026')
    unmount()
  })
})

describe('date stepper: calendar jump', () => {
  it('opens from the date box, focuses the shown day, and jumps', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    expect(box(root).tagName).toBe('BUTTON')
    expect(box(root).getAttribute('aria-expanded')).toBe('false')
    await click(box(root))
    expect(box(root).getAttribute('aria-expanded')).toBe('true')
    expect(q(root, 'calendar')!.getAttribute('role')).toBe('dialog')
    expect(document.activeElement).toBe(cell(root, DEMO_TODAY))
    expect(cell(root, DEMO_TODAY).closest('td')!.getAttribute('aria-selected')).toBe('true')

    await click(q(root, 'calendar-previous')!)
    await click(cell(root, dayIndex(2026, 10, 11)))
    expect(q(root, 'calendar')).toBeNull()
    expect(relative(root)).toBe('Wednesday')
    expect(dateText(root)).toBe('11 November 2026')
    expect(status(root)).toMatch(/^Wednesday, 11 November 2026\./)
    expect(document.activeElement).toBe(box(root))
    unmount()
  })

  it('moves focus in the grid with the keys, chooses with Enter and closes with Escape', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    await click(box(root))
    await key(cell(root, DEMO_TODAY), 'ArrowLeft')
    expect(document.activeElement).toBe(cell(root, DEMO_TODAY - 1))
    // Moving focus does not change the date yet.
    expect(dateText(root)).toBe('18 December 2026')
    await key(cell(root, DEMO_TODAY - 1), 'PageUp')
    expect(document.activeElement).toBe(cell(root, dayIndex(2026, 10, 17)))
    await key(cell(root, dayIndex(2026, 10, 17)), 'Enter')
    expect(dateText(root)).toBe('17 November 2026')
    expect(document.activeElement).toBe(box(root))

    await click(box(root))
    await key(cell(root, dayIndex(2026, 10, 17)), 'Escape')
    expect(q(root, 'calendar')).toBeNull()
    expect(document.activeElement).toBe(box(root))
    expect(dateText(root)).toBe('17 November 2026')
    unmount()
  })

  it('leaves the date box as plain text without the calendar jump', async () => {
    const { root, unmount } = await renderDemo(SLUG, { config: { calendarJump: false } })
    expect(box(root).tagName).toBe('DIV')
    expect(root.querySelector('[aria-haspopup]')).toBeNull()
    unmount()
  })
})

describe('date stepper: keyboard', () => {
  it('steps with the arrow keys and returns with T while focus is in the toolbar', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    const prev = q(root, 'prev')!
    await key(prev, 'ArrowLeft')
    await key(prev, 'ArrowLeft')
    expect(dateText(root)).toBe('16 December 2026')
    await key(q(root, 'today')!, 'ArrowRight')
    expect(dateText(root)).toBe('17 December 2026')
    await key(box(root), 't')
    expect(dateText(root)).toBe('18 December 2026')
    // Shortcuts with modifiers belong to the browser.
    await key(prev, 'ArrowLeft', { ctrlKey: true })
    await key(prev, 'ArrowLeft', { altKey: true })
    expect(dateText(root)).toBe('18 December 2026')
    unmount()
  })

  it('ignores the keys outside the toolbar', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    await key(root, 'ArrowLeft')
    await key(q(root, 'content')!, 'ArrowLeft')
    await key(document.body, 't')
    expect(dateText(root)).toBe('18 December 2026')
    unmount()
  })

  it('steps quietly while a key repeats and announces where it stopped', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    const prev = q(root, 'prev')!
    await key(prev, 'ArrowLeft')
    expect(status(root)).toMatch(/^Thursday, 17 December 2026/)
    await key(prev, 'ArrowLeft', { repeat: true })
    await key(prev, 'ArrowLeft', { repeat: true })
    expect(dateText(root)).toBe('15 December 2026')
    expect(status(root)).toMatch(/^Thursday, 17 December 2026/)
    await act(async () => fireEvent.keyUp(prev, { key: 'ArrowLeft' }))
    expect(status(root)).toMatch(/^Tuesday, 15 December 2026\./)
    unmount()
  })
})

describe('date stepper: hold to repeat', () => {
  afterEach(() => vi.useRealTimers())

  it('steps on press, repeats while held, and stops on release', async () => {
    // Demo timers run on the stage clock, which follows animation frames.
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    const { root, unmount } = await renderDemo(SLUG)
    const prev = q(root, 'prev')!
    await act(async () => fireEvent.pointerDown(prev, { button: 0 }))
    expect(shown(root)).toBe(isoDate(DEMO_TODAY - 1))
    await act(() => vi.advanceTimersByTimeAsync(300))
    expect(shown(root)).toBe(isoDate(DEMO_TODAY - 1))
    // After the pause, then every 160 ms.
    await act(() => vi.advanceTimersByTimeAsync(150))
    expect(shown(root)).toBe(isoDate(DEMO_TODAY - 2))
    await act(() => vi.advanceTimersByTimeAsync(170))
    expect(shown(root)).toBe(isoDate(DEMO_TODAY - 3))
    expect(status(root)).toMatch(/^Thursday, 17 December 2026/)

    await act(async () => fireEvent.pointerUp(prev, { button: 0 }))
    // The click that ends a pointer press does not step again.
    await act(async () => fireEvent.click(prev, { detail: 1 }))
    expect(shown(root)).toBe(isoDate(DEMO_TODAY - 3))
    expect(status(root)).toMatch(/^Tuesday, 15 December 2026\./)
    await act(() => vi.advanceTimersByTimeAsync(1000))
    expect(shown(root)).toBe(isoDate(DEMO_TODAY - 3))
    unmount()
  })

  it('stops at the limit while held', async () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    const { root, unmount } = await renderDemo(SLUG, { config: { limitToToday: true } })
    await key(q(root, 'prev')!, 'ArrowLeft')
    await key(q(root, 'prev')!, 'ArrowLeft')
    const next = q(root, 'next')!
    await act(async () => fireEvent.pointerDown(next, { button: 0 }))
    await act(() => vi.advanceTimersByTimeAsync(2000))
    expect(shown(root)).toBe(isoDate(DEMO_TODAY))
    await act(async () => fireEvent.pointerUp(next, { button: 0 }))
    unmount()
  })

  it('steps once per click when hold to repeat is off', async () => {
    const { root, unmount } = await renderDemo(SLUG, { config: { holdToRepeat: false } })
    const prev = q(root, 'prev')!
    await act(async () => {
      fireEvent.pointerDown(prev, { button: 0 })
      fireEvent.pointerUp(prev, { button: 0 })
      fireEvent.click(prev, { detail: 1 })
    })
    expect(shown(root)).toBe(isoDate(DEMO_TODAY - 1))
    unmount()
  })
})

describe('date stepper: motion', () => {
  afterEach(() => vi.restoreAllMocks())

  const slides = (calls: ReturnType<typeof recordAnimations>, root: HTMLElement) => calls.filter((call) => q(root, 'content')!.contains(call.element))

  it('slides the content in the direction of travel', async () => {
    const calls = recordAnimations()
    const { root, unmount } = await renderDemo(SLUG)
    await click(q(root, 'prev')!)
    const [enter, leave] = slides(calls, root)
    // Back: the earlier day comes in from the left, the old one leaves to the right.
    expect(enter.frames[0].transform).toBe('translateX(-32px)')
    expect(enter.options.duration).toBe(260)
    expect(leave.frames[1].transform).toBe('translateX(32px)')
    expect(leave.element.getAttribute('aria-hidden')).toBe('true')

    calls.length = 0
    await click(q(root, 'next')!)
    expect(slides(calls, root)[0].frames[0].transform).toBe('translateX(32px)')
    unmount()
  })

  it('crossfades without movement with reduced motion, and swaps at once without the slide', async () => {
    const calls = recordAnimations()
    const reduced = await renderDemo(SLUG, { reducedMotion: true })
    await click(q(reduced.root, 'prev')!)
    const fades = slides(calls, reduced.root)
    expect(fades.length).toBeGreaterThan(0)
    expect(fades.every((call) => call.frames.every((frame) => !('transform' in frame)))).toBe(true)
    reduced.unmount()

    calls.length = 0
    const still = await renderDemo(SLUG, { config: { slide: false } })
    await click(q(still.root, 'prev')!)
    expect(slides(calls, still.root)).toHaveLength(0)
    expect(still.root.querySelectorAll('[data-demo="content"] > *')).toHaveLength(1)
    still.unmount()
  })
})

describe('date stepper: baseline and card', () => {
  it('offers only a date field that must be opened for every change', async () => {
    const { root, unmount } = await renderDemo(SLUG, { variant: 'baseline' })
    expect(q(root, 'prev')).toBeNull()
    expect(q(root, 'today')).toBeNull()
    const field = q(root, 'field')!
    expect(field.textContent).toContain('18/12/2026')
    await click(field)
    await click(cell(root, DEMO_TODAY - 1))
    expect(field.textContent).toContain('17/12/2026')
    expect(q(root, 'calendar')).toBeNull()
    expect(shown(root)).toBe(isoDate(DEMO_TODAY - 1))
    unmount()
  })

  it('keeps the arrows, the date and Today on the card, without the header and the key hint', async () => {
    const { root, unmount } = await renderDemo(SLUG, { size: 'card' })
    expect(q(root, 'prev')).not.toBeNull()
    expect(q(root, 'today')).not.toBeNull()
    expect(dateText(root)).toBe('18 December 2026')
    expect(root.textContent).not.toContain('Timesheet')
    expect(root.querySelector('kbd')).toBeNull()
    unmount()
  })
})
