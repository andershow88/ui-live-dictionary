import { act, createEvent, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DEMO_TODAY, dayIndex, isoDate } from '@/lib/calendar'
import { renderDemo } from '@/tests/pattern-contract'
import { FLICK_SPEED, dayAfterWeekChange, dayForKey, entriesFor, monthLabel, releaseChangesWeek, weekNumber, weekRange } from './demo'

const day = (year: number, month: number, date: number) => dayIndex(year, month - 1, date)
/** The time of the test's own pointer events, in milliseconds (see `drag`). */
let dragClock = 0

async function strip(config: Record<string, string | number | boolean> = {}, options: { reducedMotion?: boolean } = {}) {
  const demo = await renderDemo('week-strip', { config, reducedMotion: options.reducedMotion })
  const { root } = demo
  const grid = () => root.querySelector<HTMLElement>('[data-demo="week"]')!
  const selected = () => grid().querySelector<HTMLElement>('[aria-selected="true"] button')!.dataset.demo
  const label = () => root.querySelector('[data-demo="month-label"]')!.textContent
  const button = (name: string) => root.querySelector<HTMLButtonElement>(`[data-demo="${name}"]`)!
  const dayButton = (index: number) => root.querySelector<HTMLButtonElement>(`[data-demo="day-${isoDate(index)}"]`)
  const live = () => root.querySelector('output')!.textContent
  /**
   * A drag of `dx` pixels that takes `ms` milliseconds. The strip measures the speed of a release from the
   * events' time stamps, so the test sets them: with the real ones the result would depend on how fast the
   * test happens to run (a slow machine would turn every short drag into a flick, or the other way round).
   */
  const drag = (dx: number, ms = 400) => {
    const target = root.querySelector<HTMLElement>('[data-demo="strip"]')!
    const start = (dragClock += 1000)
    const send = (event: Event, at: number) => {
      Object.defineProperty(event, 'timeStamp', { value: at })
      fireEvent(target, event)
    }
    const at = (x: number) => ({ clientX: x, clientY: 20, pointerId: 7, pointerType: 'touch', buttons: 1 })
    send(createEvent.pointerDown(target, at(300)), start)
    send(createEvent.pointerMove(target, at(300 + dx / 2)), start + ms / 2)
    send(createEvent.pointerMove(target, at(300 + dx)), start + ms)
    send(createEvent.pointerUp(target, { ...at(300 + dx), buttons: 0 }), start + ms)
  }
  const key = (name: string) => fireEvent.keyDown(document.activeElement!, { key: name })
  return { ...demo, grid, selected, label, button, dayButton, live, drag, key }
}

describe('week strip: dates and labels', () => {
  it('names one month, two months of a year, or two years', () => {
    expect(monthLabel(day(2026, 12, 14))).toBe('December 2026')
    expect(monthLabel(day(2026, 11, 30))).toBe('Nov – Dec 2026')
    expect(monthLabel(day(2026, 12, 28))).toBe('Dec 2026 – Jan 2027')
    expect(monthLabel(day(2026, 12, 27))).toBe('Dec 2026 – Jan 2027')
    expect(monthLabel(day(2027, 1, 4))).toBe('January 2027')
  })

  it('writes the week as a range for the grid label and the announcements', () => {
    expect(weekRange(day(2026, 12, 14))).toBe('14 – 20 December 2026')
    expect(weekRange(day(2026, 11, 30))).toBe('30 November – 6 December 2026')
    expect(weekRange(day(2026, 12, 28))).toBe('28 December 2026 – 3 January 2027')
  })

  it('shows the ISO week, for Sunday-first weeks the week of their Monday', () => {
    expect(weekNumber(day(2026, 12, 14), 'monday')).toBe(51)
    expect(weekNumber(day(2026, 12, 28), 'monday')).toBe(53)
    expect(weekNumber(day(2027, 1, 4), 'monday')).toBe(1)
    expect(weekNumber(day(2026, 12, 13), 'sunday')).toBe(51)
    expect(weekNumber(day(2027, 1, 3), 'sunday')).toBe(1)
  })

  it('has a deterministic agenda with free days in every week', () => {
    expect(entriesFor(DEMO_TODAY).map((entry) => entry.title)).toEqual(['Release 4.2 go/no-go', 'Design review', 'Team dinner'])
    for (const first of [day(2026, 12, 14), day(2026, 12, 21), day(2026, 12, 28)]) {
      const busy = Array.from({ length: 7 }, (_, i) => entriesFor(first + i).length > 0)
      expect(busy.filter(Boolean).length, isoDate(first)).toBeGreaterThanOrEqual(4)
      expect(busy.filter((value) => !value).length, isoDate(first)).toBeGreaterThanOrEqual(2)
    }
    for (let d = day(2026, 12, 1); d < day(2027, 2, 1); d++) {
      const starts = entriesFor(d).map((entry) => entry.start)
      expect(starts).toEqual([...starts].sort())
    }
  })
})

describe('week strip: rules', () => {
  it('changes the week past the threshold or on a quick flick, never on a slow short drag', () => {
    expect(releaseChangesWeek(-56, 0, 56)).toBe(true)
    expect(releaseChangesWeek(57, 0, 56)).toBe(true)
    expect(releaseChangesWeek(-55, 0, 56)).toBe(false)
    expect(releaseChangesWeek(-30, -FLICK_SPEED, 56)).toBe(true)
    expect(releaseChangesWeek(-30, FLICK_SPEED, 56)).toBe(false) // flicked back against the drag
    expect(releaseChangesWeek(-8, -2, 56)).toBe(false) // too short even for a flick
  })

  it('moves by day across the ends of the week, by week with Page keys, and to the week’s edges with Home and End', () => {
    const sunday = day(2026, 12, 20)
    expect(dayForKey('ArrowRight', sunday, 'monday')).toBe(day(2026, 12, 21))
    expect(dayForKey('ArrowLeft', day(2026, 12, 14), 'monday')).toBe(day(2026, 12, 13))
    expect(dayForKey('PageDown', DEMO_TODAY, 'monday')).toBe(day(2026, 12, 25))
    expect(dayForKey('PageUp', DEMO_TODAY, 'monday')).toBe(day(2026, 12, 11))
    expect(dayForKey('Home', DEMO_TODAY, 'monday')).toBe(day(2026, 12, 14))
    expect(dayForKey('End', DEMO_TODAY, 'monday')).toBe(sunday)
    expect(dayForKey('Home', DEMO_TODAY, 'sunday')).toBe(day(2026, 12, 13))
    expect(dayForKey('End', DEMO_TODAY, 'sunday')).toBe(day(2026, 12, 19))
    expect(dayForKey('Enter', DEMO_TODAY, 'monday')).toBeNull()
  })

  it('keeps the weekday or picks the first day after a week change', () => {
    expect(dayAfterWeekChange(DEMO_TODAY, 1, 'monday', 'same-weekday')).toBe(day(2026, 12, 25))
    expect(dayAfterWeekChange(DEMO_TODAY, 1, 'monday', 'first-day')).toBe(day(2026, 12, 21))
    expect(dayAfterWeekChange(DEMO_TODAY, -1, 'sunday', 'first-day')).toBe(day(2026, 12, 6))
  })
})

describe('week strip: behaviour', () => {
  it('starts on today with full accessible names', async () => {
    const s = await strip()
    expect(s.label()).toBe('December 2026')
    expect(s.grid().getAttribute('aria-label')).toBe('Week of 14 – 20 December 2026')
    expect(s.selected()).toBe('day-2026-12-18')
    const today = s.dayButton(DEMO_TODAY)!
    expect(today.getAttribute('aria-label')).toBe('Friday, 18 December 2026, today, 3 events')
    expect(today.getAttribute('aria-current')).toBe('date')
    expect(today.tabIndex).toBe(0)
    expect(s.dayButton(day(2026, 12, 20))!.getAttribute('aria-label')).toBe('Sunday, 20 December 2026, no events')
    expect(s.dayButton(day(2026, 12, 20))!.tabIndex).toBe(-1)
    expect(s.root.querySelector('[data-demo="week-number"]')!.textContent).toContain('W51')
    expect(s.root.querySelectorAll('[data-demo="day-entries"] li')).toHaveLength(3)
    // The neighbouring weeks are rendered for the drag but are not in the accessibility tree.
    expect(s.root.querySelectorAll('[data-demo="strip"] [aria-hidden="true"][inert]')).toHaveLength(2)
    s.unmount()
  })

  it('keeps the weekday letters out of the day buttons, so that the visible text of a button is part of its name', async () => {
    const s = await strip()
    const week = [14, 15, 16, 17, 18, 19, 20].map((date) => s.dayButton(day(2026, 12, date))!)
    // What a button shows is its number, and the name spoken for it contains that number as a word of its own.
    expect(week.map((button) => button.textContent)).toEqual(['14', '15', '16', '17', '18', '19', '20'])
    for (const button of week) expect(button.getAttribute('aria-label')!.split(/[\s,]+/)).toContain(button.textContent)
    // The letters are a layer over the days: visible, outside the buttons, and nothing a screen reader meets twice.
    const letters = s.grid().querySelector<HTMLElement>('[data-demo="letters"]')!
    expect(letters.getAttribute('aria-hidden')).toBe('true')
    expect(letters.textContent).toBe('MTWTFSS')
    expect(letters.querySelector('button')).toBeNull()
    expect(letters.className).toContain('pointer-events-none')
    // The copy inside the indicator shows the whole face and is hidden as well.
    const indicator = s.grid().querySelector<HTMLElement>('[data-demo="indicator"]')!
    expect(indicator.getAttribute('aria-hidden')).toBe('true')
    expect(indicator.textContent).toBe('M14T15W16T17F18S19S20')
    s.unmount()

    const sunday = await strip({ weekStart: 'sunday' })
    expect(sunday.grid().querySelector('[data-demo="letters"]')!.textContent).toBe('SMTWTFS')
    sunday.unmount()
  })

  it('changes weeks across the month and the year end, and names both months for a week that spans two', async () => {
    const s = await strip()
    fireEvent.click(s.button('next-week'))
    expect(s.grid().getAttribute('aria-label')).toBe('Week of 21 – 27 December 2026')
    expect(s.selected()).toBe('day-2026-12-25')
    expect(s.live()).toBe('Week of 21 – 27 December 2026. Friday, 25 December 2026 selected.')
    fireEvent.click(s.button('next-week'))
    expect(s.label()).toBe('Dec 2026 – Jan 2027')
    expect(s.grid().getAttribute('aria-label')).toBe('Week of 28 December 2026 – 3 January 2027')
    expect(s.selected()).toBe('day-2027-01-01')
    expect(s.root.querySelector('[data-demo="week-number"]')!.textContent).toContain('W53')
    fireEvent.click(s.button('next-week'))
    expect(s.label()).toBe('January 2027')
    for (let i = 0; i < 5; i++) fireEvent.click(s.button('prev-week'))
    expect(s.label()).toBe('Nov – Dec 2026')
    expect(s.selected()).toBe('day-2026-12-04')
    s.unmount()
  })

  it('selects the first day of the new week when configured', async () => {
    const s = await strip({ swipeSelects: 'first-day' })
    fireEvent.click(s.button('next-week'))
    expect(s.selected()).toBe('day-2026-12-21')
    fireEvent.click(s.button('prev-week'))
    expect(s.selected()).toBe('day-2026-12-14')
    s.unmount()
  })

  it('changes the week only when a drag passes the threshold', async () => {
    const s = await strip()
    s.drag(-40)
    expect(s.grid().getAttribute('aria-label')).toBe('Week of 14 – 20 December 2026')
    s.drag(-55)
    expect(s.selected()).toBe('day-2026-12-18')
    s.drag(-60)
    expect(s.selected()).toBe('day-2026-12-25')
    s.drag(70)
    expect(s.selected()).toBe('day-2026-12-18')
    s.drag(3) // inside the dead zone: a tap, not a drag
    expect(s.selected()).toBe('day-2026-12-18')
    s.unmount()

    const firm = await strip({ dragThreshold: 96 })
    firm.drag(-80)
    expect(firm.selected()).toBe('day-2026-12-18')
    firm.drag(-100)
    expect(firm.selected()).toBe('day-2026-12-25')
    firm.unmount()
  })

  it('changes the week on a quick flick that stays below the threshold', async () => {
    const s = await strip()
    // 30 px in 40 ms is faster than the flick speed; the same distance in 400 ms is not.
    s.drag(-30, 400)
    expect(s.selected()).toBe('day-2026-12-18')
    s.drag(-30, 40)
    expect(s.selected()).toBe('day-2026-12-25')
    s.drag(30, 40)
    expect(s.selected()).toBe('day-2026-12-18')
    // Too short to count, however fast.
    s.drag(-8, 10)
    expect(s.selected()).toBe('day-2026-12-18')
    s.unmount()
  })

  it('works from the keyboard and continues into the neighbouring weeks', async () => {
    const s = await strip()
    act(() => s.dayButton(DEMO_TODAY)!.focus())
    s.key('End')
    expect(s.selected()).toBe('day-2026-12-20')
    expect(document.activeElement?.getAttribute('data-demo')).toBe('day-2026-12-20')
    s.key('ArrowRight')
    expect(s.grid().getAttribute('aria-label')).toBe('Week of 21 – 27 December 2026')
    expect(document.activeElement?.getAttribute('data-demo')).toBe('day-2026-12-21')
    expect(s.live()).toBe('Week of 21 – 27 December 2026')
    s.key('ArrowLeft')
    expect(document.activeElement?.getAttribute('data-demo')).toBe('day-2026-12-20')
    s.key('Home')
    expect(s.selected()).toBe('day-2026-12-14')
    s.key('ArrowLeft')
    expect(s.grid().getAttribute('aria-label')).toBe('Week of 7 – 13 December 2026')
    expect(document.activeElement?.getAttribute('data-demo')).toBe('day-2026-12-13')
    s.key('PageDown')
    expect(document.activeElement?.getAttribute('data-demo')).toBe('day-2026-12-20')
    s.key('PageDown')
    s.key('PageDown')
    expect(s.label()).toBe('Dec 2026 – Jan 2027')
    expect(document.activeElement?.getAttribute('data-demo')).toBe('day-2027-01-03')
    s.key('PageUp')
    expect(document.activeElement?.getAttribute('data-demo')).toBe('day-2026-12-27')
    // Only the focused day is a tab stop.
    expect(s.grid().querySelectorAll('button[tabindex="0"]')).toHaveLength(1)
    s.unmount()
  })

  it('returns to today with the Today button, which stays focusable while today is shown', async () => {
    const s = await strip()
    const today = s.button('today')
    expect(today.getAttribute('aria-disabled')).toBe('true')
    expect(today.disabled).toBe(false)
    fireEvent.click(s.button('next-week'))
    fireEvent.click(s.button('next-week'))
    expect(today.getAttribute('aria-disabled')).toBe('false')
    fireEvent.click(today)
    expect(s.selected()).toBe('day-2026-12-18')
    expect(s.label()).toBe('December 2026')
    fireEvent.click(s.dayButton(day(2026, 12, 15))!)
    expect(s.live()).toBe('Tuesday, 15 December 2026 selected.')
    fireEvent.click(today)
    expect(s.selected()).toBe('day-2026-12-18')
    s.unmount()
  })

  it('follows the week start and the display options', async () => {
    const s = await strip({ weekStart: 'sunday', showWeekNumber: false, showDots: false })
    expect(s.grid().getAttribute('aria-label')).toBe('Week of 13 – 19 December 2026')
    expect(s.grid().querySelector('button')!.dataset.demo).toBe('day-2026-12-13')
    expect(s.root.querySelector('[data-demo="week-number"]')).toBeNull()
    expect(s.grid().querySelectorAll('.bg-accent-blue')).toHaveLength(0)
    s.unmount()
  })

  it('changes weeks with reduced motion too', async () => {
    const s = await strip({}, { reducedMotion: true })
    s.drag(-80)
    expect(s.selected()).toBe('day-2026-12-25')
    s.unmount()
  })

  it('shows a calm empty state on a free day', async () => {
    const s = await strip()
    fireEvent.click(s.dayButton(day(2026, 12, 20))!)
    expect(s.root.querySelector('[data-demo="agenda"]')!.textContent).toContain('No events')
    s.unmount()
  })
})

describe('week strip: month grid baseline', () => {
  it('shows the whole month and only the first entry of the day', async () => {
    const { root, unmount } = await renderDemo('week-strip', { variant: 'baseline' })
    expect(root.querySelector('[data-demo="month-label"]')!.textContent).toBe('December 2026')
    expect(root.querySelectorAll('[role="grid"] button')).toHaveLength(31)
    expect(root.querySelectorAll('[data-demo="day-entries"] li')).toHaveLength(1)
    expect(root.querySelector('[data-demo="agenda"]')!.textContent).toContain('+2 more events')
    fireEvent.click(root.querySelector('[data-demo="next-month"]')!)
    expect(root.querySelector('[data-demo="month-label"]')!.textContent).toBe('January 2027')
    unmount()
  })
})
