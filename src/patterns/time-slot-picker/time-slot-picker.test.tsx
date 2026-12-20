import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'
import { isoDate } from '@/lib/calendar'
import { DAYS, OPENING, busyQuarters, checkRequest, clockRange, clockTime, freeCount, nextFreeDay, partOf, slotsFor } from './demo'

const [FRIDAY, MONDAY, TUESDAY, WEDNESDAY, THURSDAY] = DAYS

const dayButton = (root: HTMLElement, day: number) => root.querySelector<HTMLElement>(`[data-demo="day-${isoDate(day)}"]`)!
const slotButton = (root: HTMLElement, minute: number) => root.querySelector<HTMLElement>(`[data-demo="slot-${minute}"]`)
const checkedSlots = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('[data-minute][aria-checked="true"]')].map((element) => Number(element.dataset.minute))
const announcement = (root: HTMLElement) => root.querySelector('output')?.textContent ?? ''
const summary = (root: HTMLElement) => root.querySelector('[data-demo="summary"]')?.textContent ?? ''
const confirmButton = (root: HTMLElement) => root.querySelector<HTMLButtonElement>('[data-demo="confirm"]')!
const click = (element: HTMLElement) => act(() => void fireEvent.click(element))
const press = (element: HTMLElement, key: string) => act(() => void fireEvent.keyDown(element, { key }))

describe('time slot picker: sample availability', () => {
  it('offers the next five working days from today', () => {
    expect(DAYS.map(isoDate)).toEqual(['2026-12-18', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24'])
  })

  it('derives availability from the day number, the same on every call', () => {
    for (const day of DAYS) expect([...busyQuarters(day)].sort()).toEqual([...busyQuarters(day)].sort())
    expect([...busyQuarters(MONDAY)].sort((a, b) => a - b)).toEqual([570, 585, 795, 810, 825, 840, 855, 870, 885])
  })

  it.each([
    [15, 36],
    [30, 18],
    [60, 9],
  ])('generates back-to-back %i-minute slots inside the opening hours', (length, count) => {
    const slots = slotsFor(MONDAY, length)
    expect(slots).toHaveLength(count)
    for (const slot of slots) {
      expect(slot.end - slot.start).toBe(length)
      const interval = OPENING.find(([from, to]) => slot.start >= from && slot.end <= to)
      expect(interval, `${slot.start} lies inside the opening hours`).toBeDefined()
      expect((slot.start - interval![0]) % length).toBe(0)
    }
    expect(slots[0].start).toBe(540)
    expect(slots.some((slot) => slot.start < 780 && slot.end > 720), 'nothing during the lunch break').toBe(false)
  })

  it('marks a longer slot free only when every shorter slot inside it is free', () => {
    for (const day of DAYS) {
      const quarters = slotsFor(day, 15)
      for (const slot of slotsFor(day, 60)) {
        const inside = quarters.filter((quarter) => quarter.start >= slot.start && quarter.end <= slot.end)
        expect(slot.free, `${isoDate(day)} ${slot.start}`).toBe(inside.every((quarter) => quarter.free))
      }
    }
  })

  it('assigns parts of the day', () => {
    expect([540, 705, 780, 1005, 1020, 1125].map(partOf)).toEqual(['morning', 'morning', 'afternoon', 'afternoon', 'evening', 'evening'])
    const parts = slotsFor(MONDAY, 30).map((slot) => slot.part)
    expect(parts.filter((part) => part === 'morning')).toHaveLength(6)
    expect(parts.filter((part) => part === 'afternoon')).toHaveLength(8)
    expect(parts.filter((part) => part === 'evening')).toHaveLength(4)
  })

  it('has exactly one fully booked day, and points from it to the next free day', () => {
    for (const length of [15, 30, 60]) {
      expect(DAYS.map((day) => freeCount(day, length) === 0)).toEqual([false, false, true, false, false])
      expect(nextFreeDay(TUESDAY, length)).toBe(WEDNESDAY)
    }
    expect(nextFreeDay(THURSDAY, 30)).toBe(FRIDAY)
  })
})

describe('time slot picker: clocks', () => {
  it('formats times on the 24-hour and the 12-hour clock', () => {
    expect(clockTime(540, '24h')).toBe('09:00')
    expect(clockTime(1110, '24h')).toBe('18:30')
    expect(clockTime(540, '12h')).toBe('9:00 AM')
    expect(clockTime(720, '12h')).toBe('12:00 PM')
    expect(clockTime(780, '12h')).toBe('1:00 PM')
    expect(clockTime(0, '12h')).toBe('12:00 AM')
  })

  it('formats ranges, with one AM/PM marker when both ends share it', () => {
    expect(clockRange(600, 630, '24h')).toBe('10:00 – 10:30')
    expect(clockRange(540, 570, '12h')).toBe('9:00 – 9:30 AM')
    expect(clockRange(690, 720, '12h')).toBe('11:30 AM – 12:00 PM')
    expect(clockRange(1080, 1140, '12h')).toBe('6:00 – 7:00 PM')
  })

  it('shows the slots on the configured clock', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker', { config: { clock: '12h' } })
    expect(slotButton(root, 780)?.textContent).toBe('1:00 PM')
    unmount()
    const demo = await renderDemo('time-slot-picker', { config: { clock: '24h' } })
    expect(slotButton(demo.root, 780)?.textContent).toBe('13:00')
    demo.unmount()
  })
})

describe('time slot picker: choosing', () => {
  it('starts on today without a time; Confirm waits for a choice', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    expect(dayButton(root, FRIDAY).getAttribute('aria-checked')).toBe('true')
    expect(dayButton(root, FRIDAY).textContent).toContain('Today')
    expect(checkedSlots(root)).toEqual([])
    expect(summary(root)).toContain('Choose a time')
    expect(confirmButton(root).disabled).toBe(true)
    unmount()
  })

  it('keeps taken slots visible but unavailable, or hides them', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    // Friday 10:00 is taken.
    const taken = slotButton(root, 600)!
    expect(taken.getAttribute('aria-disabled')).toBe('true')
    expect(taken.textContent).toContain('unavailable')
    expect(taken.tabIndex).toBe(-1)
    await click(taken)
    expect(checkedSlots(root)).toEqual([])
    unmount()

    const hidden = await renderDemo('time-slot-picker', { config: { showTaken: false } })
    expect(slotButton(hidden.root, 600)).toBeNull()
    expect(hidden.root.querySelectorAll('[data-minute][data-free="false"]')).toHaveLength(0)
    expect(hidden.root.querySelectorAll('[data-minute]')).toHaveLength(freeCount(FRIDAY, 30))
    hidden.unmount()
  })

  it('summarises the day, the start and end time and the time zone', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    await click(dayButton(root, MONDAY))
    await click(slotButton(root, 600)!)
    expect(checkedSlots(root)).toEqual([600])
    expect(summary(root)).toContain('Monday, 21 December · 10:00 – 10:30')
    expect(summary(root)).toContain('Central European Time (UTC+1)')
    expect(confirmButton(root).disabled).toBe(false)
    expect(confirmButton(root).getAttribute('aria-describedby')).toBe(root.querySelector('[data-demo="summary"]')!.id)
    unmount()
  })

  it('keeps the time on a day where it is free and drops it where it is not', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    await click(dayButton(root, MONDAY))
    await click(slotButton(root, 600)!)

    await click(dayButton(root, WEDNESDAY))
    expect(checkedSlots(root)).toEqual([600])
    expect(summary(root)).toContain('Wednesday, 23 December · 10:00 – 10:30')
    expect(announcement(root)).toBe('Wednesday, 23 December: 13 free times. 10:00 is still selected.')

    // 10:00 is taken on Friday: the choice is cleared, and it stays cleared on the way back.
    await click(dayButton(root, FRIDAY))
    expect(checkedSlots(root)).toEqual([])
    expect(announcement(root)).toBe('Friday, 18 December: 8 free times. 10:00 is not free on this day, so it was cleared.')
    await click(dayButton(root, MONDAY))
    expect(checkedSlots(root)).toEqual([])
    unmount()
  })

  it('drops an hour slot on a day where part of that hour is taken', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker', { config: { slotLength: '60' } })
    await click(dayButton(root, MONDAY))
    await click(slotButton(root, 600)!)
    expect(summary(root)).toContain('10:00 – 11:00')
    await click(dayButton(root, THURSDAY))
    // Thursday 10:45–11:30 is busy, so the hour from 10:00 is taken.
    expect(checkedSlots(root)).toEqual([])
    unmount()
  })

  it('says when a day is fully booked and offers the next free day', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    expect(dayButton(root, TUESDAY).textContent).toContain('Full')
    expect(dayButton(root, TUESDAY).textContent).toContain('Tuesday, 22 December, fully booked')
    await click(dayButton(root, MONDAY))
    await click(slotButton(root, 600)!)
    await click(dayButton(root, TUESDAY))
    const full = root.querySelector('[data-demo="day-full"]')
    expect(full?.textContent).toContain('Tuesday is fully booked')
    expect(root.querySelector('[data-demo="time-group"]')).toBeNull()
    expect(summary(root)).toContain('Choose another day')
    expect(announcement(root)).toBe('Tuesday, 22 December is fully booked. 10:00 is not free on this day, so it was cleared.')
    await click(root.querySelector<HTMLElement>('[data-demo="next-available"]')!)
    expect(dayButton(root, WEDNESDAY).getAttribute('aria-checked')).toBe('true')
    expect(document.activeElement).toBe(dayButton(root, WEDNESDAY))
    unmount()
  })

  it('groups the slots by part of the day, or lists them in one grid', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker', { config: { columns: 3 } })
    expect([...root.querySelectorAll('legend')].map((legend) => legend.textContent)).toEqual(['Morning1 free', 'Afternoon4 free', 'Evening3 free'])
    expect(root.querySelector<HTMLElement>('[data-demo="time-group"] .grid')!.style.gridTemplateColumns).toMatch(/^repeat\(3, minmax\(0(px)?, 1fr\)\)$/)
    unmount()
    const flat = await renderDemo('time-slot-picker', { config: { groupByPart: false } })
    expect(flat.root.querySelectorAll('legend')).toHaveLength(0)
    expect(flat.root.querySelectorAll('[data-demo="time-group"] .grid')).toHaveLength(1)
    flat.unmount()
  })

  it('opens the card preview on a chosen slot', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker', { size: 'card' })
    expect(dayButton(root, MONDAY).getAttribute('aria-checked')).toBe('true')
    expect(checkedSlots(root)).toEqual([600])
    expect(summary(root)).toContain('Mon, 21 Dec · 10:00 – 10:30')
    unmount()
  })
})

describe('time slot picker: keyboard', () => {
  it('moves through the days as one radio group, wrapping at the ends', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    const tabStops = () => [...root.querySelectorAll<HTMLElement>('[data-demo^="day-2"]')].filter((element) => element.tabIndex === 0)
    expect(tabStops()).toEqual([dayButton(root, FRIDAY)])
    dayButton(root, FRIDAY).focus()
    await press(dayButton(root, FRIDAY), 'ArrowRight')
    expect(dayButton(root, MONDAY).getAttribute('aria-checked')).toBe('true')
    expect(document.activeElement).toBe(dayButton(root, MONDAY))
    expect(tabStops()).toEqual([dayButton(root, MONDAY)])
    await press(dayButton(root, MONDAY), 'ArrowUp')
    await press(dayButton(root, FRIDAY), 'ArrowLeft')
    expect(dayButton(root, THURSDAY).getAttribute('aria-checked')).toBe('true')
    await press(dayButton(root, THURSDAY), 'ArrowDown')
    expect(dayButton(root, FRIDAY).getAttribute('aria-checked')).toBe('true')
    expect(document.activeElement).toBe(dayButton(root, FRIDAY))
    unmount()
  })

  it('moves through the free slots as one radio group, skipping taken ones', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    await click(dayButton(root, MONDAY))
    const slotStops = () => [...root.querySelectorAll<HTMLElement>('[data-minute]')].filter((element) => element.tabIndex === 0).map((element) => Number(element.dataset.minute))
    // Nothing chosen yet: the first free slot is the tab stop.
    expect(slotStops()).toEqual([540])
    const first = slotButton(root, 540)!
    first.focus()
    // 9:30 is taken on Monday and is skipped.
    await press(first, 'ArrowRight')
    expect(checkedSlots(root)).toEqual([600])
    expect(document.activeElement).toBe(slotButton(root, 600))
    expect(slotStops()).toEqual([600])
    await press(slotButton(root, 600)!, 'ArrowLeft')
    expect(checkedSlots(root)).toEqual([540])
    // From the first free slot, Up wraps to the last one.
    await press(slotButton(root, 540)!, 'ArrowUp')
    expect(checkedSlots(root)).toEqual([1110])
    await press(slotButton(root, 1110)!, 'ArrowDown')
    expect(checkedSlots(root)).toEqual([540])
    unmount()
  })

  it('checks the focused slot with Space', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    await click(dayButton(root, MONDAY))
    await press(slotButton(root, 540)!, ' ')
    expect(checkedSlots(root)).toEqual([540])
    unmount()
  })
})

describe('time slot picker: confirming', () => {
  afterEach(() => vi.useRealTimers())

  it('shows a pending state, then a confirmation that can be left again', async () => {
    // Demo timers run on the stage clock, which follows animation frames.
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    const { root, unmount } = await renderDemo('time-slot-picker')
    await click(dayButton(root, MONDAY))
    await click(slotButton(root, 600)!)
    await click(confirmButton(root))
    expect(confirmButton(root).textContent).toContain('Booking…')
    await act(() => vi.advanceTimersByTimeAsync(800))
    const booked = root.querySelector('[data-demo="booked"]')
    expect(booked?.textContent).toContain('Booking confirmed')
    expect(booked?.textContent).toContain('Monday, 21 December 2026')
    expect(booked?.textContent).toContain('10:00 – 10:30')
    expect(announcement(root)).toBe('Booking confirmed: Monday, 21 December 2026, 10:00 – 10:30, Central European Time (UTC+1).')
    expect(document.activeElement?.textContent).toBe('Booking confirmed')
    await click(root.querySelector<HTMLElement>('[data-demo="change"]')!)
    expect(checkedSlots(root)).toEqual([600])
    unmount()
  })
})

describe('time slot picker: motion', () => {
  it('slides the day indicator, or moves it without a transition with reduced motion', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker')
    const indicator = () => root.querySelector<HTMLElement>('[data-demo="day-indicator"]')!
    expect(indicator().style.transition).toContain('transform')
    await click(dayButton(root, WEDNESDAY))
    expect(indicator().style.transform).toMatch(/300%.*24px|3 \* \(100% \+ 8px\)/)
    unmount()
    const reduced = await renderDemo('time-slot-picker', { reducedMotion: true })
    expect(reduced.root.querySelector<HTMLElement>('[data-demo="day-indicator"]')!.style.transition).toBe('none')
    reduced.unmount()
  })
})

describe('time slot picker: baseline', () => {
  it('judges a requested time only against opening hours and busy times', () => {
    expect(checkRequest(MONDAY, 600, 30)).toBe('free')
    expect(checkRequest(MONDAY, 840, 30)).toBe('taken')
    expect(checkRequest(MONDAY, 820, 15)).toBe('taken')
    expect(checkRequest(MONDAY, 750, 30)).toBe('closed')
    expect(checkRequest(MONDAY, 1125, 30)).toBe('closed')
    expect(checkRequest(FRIDAY + 1, 600, 30)).toBe('closed')
  })

  it('accepts any time and reports only after Book that it is taken', async () => {
    const { root, unmount } = await renderDemo('time-slot-picker', { variant: 'baseline' })
    const time = root.querySelector<HTMLInputElement>('[data-demo="time"]')!
    const outcome = () => root.querySelector('[data-demo="outcome"]')?.textContent ?? ''
    await act(() => void fireEvent.change(time, { target: { value: '14:00' } }))
    expect(outcome()).toBe('')
    await click(root.querySelector<HTMLElement>('[data-demo="book"]')!)
    expect(outcome()).toBe('Sorry, 14:00 on Monday, 21 December is already taken. Try another time.')
    await act(() => void fireEvent.change(time, { target: { value: '15:00' } }))
    await click(root.querySelector<HTMLElement>('[data-demo="book"]')!)
    expect(outcome()).toBe('Booked: Monday, 21 December, 15:00 – 15:30.')
    unmount()
  })
})
