import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'
import { DEMO_TODAY, dayIndex, weekdayPosition } from '@/lib/calendar'
import type { WeekStart } from '@/lib/calendar'
import { cellLabel, commitsOn, heatmapRange, monthlyTotals, monthSpans, moveActive, stepOf, stepRanges, summarize, weekColumns } from './demo'

const SLUG = 'calendar-heatmap'
const RANGES = [3, 6, 12] as const
const WEEK_STARTS: WeekStart[] = ['monday', 'sunday']

describe('calendar heatmap: grid model', () => {
  it('ends today and starts the day after the same date months ago', () => {
    expect(heatmapRange(3)).toEqual({ start: dayIndex(2026, 8, 19), end: DEMO_TODAY })
    expect(heatmapRange(6)).toEqual({ start: dayIndex(2026, 5, 19), end: DEMO_TODAY })
    expect(heatmapRange(12)).toEqual({ start: dayIndex(2025, 11, 19), end: DEMO_TODAY })
  })

  it.each(RANGES.flatMap((months) => WEEK_STARTS.map((weekStart) => [months, weekStart] as const)))(
    '%i months, weeks from %s: whole week columns, first and last only partly filled',
    (months, weekStart) => {
      const { start, end } = heatmapRange(months)
      const columns = weekColumns(start, end, weekStart)
      expect(columns).toHaveLength({ 3: 14, 6: 27, 12: 53 }[months])
      for (const column of columns) expect(weekdayPosition(column, weekStart)).toBe(0)
      // The range starts on a Friday or Saturday and ends on Friday 18 December: both edge columns are partial.
      expect(start).toBeGreaterThan(columns[0])
      expect(start).toBeLessThanOrEqual(columns[0] + 6)
      expect(end).toBeGreaterThanOrEqual(columns[columns.length - 1])
      expect(end).toBeLessThan(columns[columns.length - 1] + 6)
      // Month labels cover every column exactly once.
      expect(monthSpans(columns).reduce((sum, span) => sum + span.span, 0)).toBe(columns.length)
    },
  )

  it('labels a column with the month of its middle day', () => {
    const { start, end } = heatmapRange(6)
    const spans = monthSpans(weekColumns(start, end, 'monday'))
    // Week of 29 June – 5 July: its Thursday is 2 July, so it belongs to July.
    expect(spans.map((span) => span.key % 12)).toEqual([5, 6, 7, 8, 9, 10, 11])
    expect(spans[0].span).toBe(2)
  })

  it('maps values to steps in equal intervals up to the maximum, with zero as its own step', () => {
    expect(stepRanges(14, 4)).toEqual([
      [1, 3],
      [4, 7],
      [8, 10],
      [11, 14],
    ])
    expect([0, 1, 3, 4, 7, 8, 10, 11, 14].map((value) => stepOf(value, 14, 4))).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4])
    for (const levels of [3, 4, 5]) {
      const ranges = stepRanges(14, levels)
      expect(ranges).toHaveLength(levels)
      for (let value = 1; value <= 14; value++) {
        const [from, to] = ranges[stepOf(value, 14, levels) - 1]
        expect(value >= from && value <= to, `${value} in ${levels} steps`).toBe(true)
      }
    }
    // A maximum below the number of steps still gives every step a value.
    expect(stepOf(2, 2, 5)).toBe(2)
  })

  it('generates the same sample activity every time, with a weekly rhythm and quiet stretches', () => {
    const { start, end } = heatmapRange(12)
    let weekdays = 0
    let weekends = 0
    for (let day = start; day <= end; day++) {
      const dow = new Date(day * 86_400_000).getUTCDay()
      if (dow === 0 || dow === 6) weekends += commitsOn(day)
      else weekdays += commitsOn(day)
    }
    expect(weekdays).toBeGreaterThan(weekends * 10)
    // The summer holiday is quiet.
    let august = 0
    for (let day = dayIndex(2026, 7, 3); day <= dayIndex(2026, 7, 14); day++) august += commitsOn(day)
    expect(august).toBeLessThanOrEqual(3)
    expect(commitsOn(DEMO_TODAY + 1)).toBe(0)
    expect(commitsOn(DEMO_TODAY)).toBeGreaterThan(0)
  })

  it('adds up totals per range and per month', () => {
    for (const months of RANGES) {
      const { start, end } = heatmapRange(months)
      let total = 0
      let active = 0
      for (let day = start; day <= end; day++) {
        total += commitsOn(day)
        if (commitsOn(day) > 0) active++
      }
      const summary = summarize(start, end)
      expect(summary.total).toBe(total)
      expect(summary.active).toBe(active)
      const rows = monthlyTotals(start, end)
      expect(rows).toHaveLength(months + 1)
      expect(rows.reduce((sum, row) => sum + row.total, 0)).toBe(total)
    }
  })
})

describe('calendar heatmap: keyboard model', () => {
  const year = heatmapRange(12) // Friday 19 December 2025 – Friday 18 December 2026
  const move = (key: string, day: number, weekStart: WeekStart = 'monday', ctrl = false) => moveActive(key, day, year, weekStart, ctrl)
  const tuesday = dayIndex(2026, 11, 15)

  it('moves by day in a column and by week across columns', () => {
    expect(move('ArrowUp', tuesday)).toBe(tuesday - 1)
    expect(move('ArrowDown', tuesday)).toBe(tuesday + 1)
    expect(move('ArrowLeft', tuesday)).toBe(tuesday - 7)
    expect(move('ArrowRight', dayIndex(2026, 11, 8))).toBe(tuesday)
  })

  it('stops at the edges of the grid and of the range', () => {
    // Top and bottom rows: Monday and Sunday with Monday-first weeks, Sunday and Saturday with Sunday-first weeks.
    expect(move('ArrowUp', dayIndex(2026, 11, 14))).toBeNull()
    expect(move('ArrowDown', dayIndex(2026, 11, 13))).toBeNull()
    expect(move('ArrowUp', dayIndex(2026, 11, 13), 'sunday')).toBeNull()
    expect(move('ArrowDown', dayIndex(2026, 11, 12), 'sunday')).toBeNull()
    // Before the first day and after today.
    expect(move('ArrowUp', year.start)).toBeNull()
    expect(move('ArrowLeft', year.start + 3)).toBeNull()
    expect(move('ArrowDown', DEMO_TODAY)).toBeNull()
    expect(move('ArrowRight', tuesday)).toBeNull()
  })

  it('Home and End go to the ends of the week, clamped to the range; with Ctrl to the ends of the range', () => {
    expect(move('Home', tuesday)).toBe(dayIndex(2026, 11, 14))
    expect(move('Home', tuesday, 'sunday')).toBe(dayIndex(2026, 11, 13))
    expect(move('End', tuesday)).toBe(DEMO_TODAY)
    expect(move('Home', year.start + 1)).toBe(year.start)
    expect(move('End', dayIndex(2026, 11, 8))).toBe(dayIndex(2026, 11, 13))
    expect(move('Home', tuesday, 'monday', true)).toBe(year.start)
    expect(move('End', year.start, 'monday', true)).toBe(DEMO_TODAY)
  })

  it('Page Up and Page Down move up to four weeks in the same row', () => {
    expect(move('PageUp', tuesday)).toBe(tuesday - 28)
    expect(move('PageDown', dayIndex(2026, 10, 17))).toBe(tuesday)
    expect(move('PageDown', dayIndex(2026, 11, 7))).toBe(dayIndex(2026, 11, 14))
    expect(move('PageDown', dayIndex(2026, 11, 14))).toBeNull()
    expect(move('PageUp', year.start + 7)).toBe(year.start)
    expect(move('PageUp', year.start)).toBeNull()
  })

  it('ignores other keys', () => {
    expect(move('a', tuesday)).toBeUndefined()
    expect(move('Tab', tuesday)).toBeUndefined()
  })
})

describe('calendar heatmap: demo', () => {
  const grid = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-demo="grid"]')!
  const cellOf = (root: HTMLElement, day: number) => root.querySelector<HTMLElement>(`[data-day="${day}"]`)!
  const activeDay = (root: HTMLElement) => Number(root.querySelector(`[id="${grid(root).getAttribute('aria-activedescendant')}"]`)?.getAttribute('data-day'))

  it.each(RANGES.flatMap((months) => WEEK_STARTS.map((weekStart) => [months, weekStart] as const)))(
    'renders %i months with weeks from %s: one named cell per day, empty places outside the range',
    async (months, weekStart) => {
      const { root, unmount } = await renderDemo(SLUG, { config: { range: String(months), weekStart } })
      const { start, end } = heatmapRange(months)
      const columns = weekColumns(start, end, weekStart)
      const rows = [...grid(root).querySelectorAll('tbody tr')]
      expect(rows).toHaveLength(7)
      for (const row of rows) expect(row.querySelectorAll('td')).toHaveLength(columns.length)
      expect(root.querySelectorAll('[data-day]')).toHaveLength(end - start + 1)
      // First column: the places before the first day are empty; last column: the places after today.
      const first = rows.map((row) => row.querySelectorAll('td')[0])
      const last = rows.map((row) => row.querySelectorAll('td')[columns.length - 1])
      expect(first.filter((td) => !td.hasAttribute('data-day'))).toHaveLength(start - columns[0])
      expect(last.filter((td) => !td.hasAttribute('data-day'))).toHaveLength(columns[columns.length - 1] + 6 - end)
      for (const td of [...first, ...last].filter((element) => !element.hasAttribute('data-day'))) expect(td.getAttribute('aria-hidden')).toBe('true')
      // The first row is the first weekday of the week.
      expect(rows[0].querySelector('th')?.textContent).toContain(weekStart === 'monday' ? 'Monday' : 'Sunday')
      unmount()
    },
  )

  it('names every cell with its count and date, and today as today', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    const today = cellOf(root, DEMO_TODAY)
    expect(today.getAttribute('aria-label')).toBe(`${commitsOn(DEMO_TODAY)} commits on Friday, 18 December 2026, today`)
    expect(cellOf(root, dayIndex(2026, 11, 13)).getAttribute('aria-label')).toBe('No commits on Sunday, 13 December 2026')
    const one = [...root.querySelectorAll<HTMLElement>('[data-day]')].find((cell) => commitsOn(Number(cell.dataset.day)) === 1)!
    expect(one.getAttribute('aria-label')).toMatch(/^1 commit on \w+day, \d+ \w+ 20\d\d$/)
    for (const cell of root.querySelectorAll<HTMLElement>('[data-day]')) expect(cell.getAttribute('aria-label')).toBe(cellLabel(Number(cell.dataset.day)))
    unmount()
  })

  it('tints every cell by its step and shows the total of the range', async () => {
    const { root, unmount } = await renderDemo(SLUG, { config: { levels: 5 } })
    const { start, end } = heatmapRange(6)
    const { total, max } = summarize(start, end)
    for (const cell of root.querySelectorAll<HTMLElement>('[data-day]')) expect(Number(cell.dataset.step)).toBe(stepOf(commitsOn(Number(cell.dataset.day)), max, 5))
    expect(root.querySelector('[data-demo="total"]')?.textContent).toContain(`${total.toLocaleString('en-US')} commits in the last 6 months`)
    // The legend has a text equivalent for the empty step and each of the five tints.
    expect(root.querySelectorAll('[data-demo="legend"] .sr-only')).toHaveLength(6)
    unmount()
  })

  it('is one tab stop whose active cell follows the arrow keys and stops at the edges', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    const table = grid(root)
    expect(table.tabIndex).toBe(0)
    expect(root.querySelectorAll('[data-day][tabindex]')).toHaveLength(0)
    expect(activeDay(root)).toBe(DEMO_TODAY)
    await act(async () => fireEvent.focus(table))
    await act(async () => fireEvent.keyDown(table, { key: 'ArrowDown' }))
    expect(activeDay(root)).toBe(DEMO_TODAY)
    await act(async () => fireEvent.keyDown(table, { key: 'ArrowRight' }))
    expect(activeDay(root)).toBe(DEMO_TODAY)
    await act(async () => fireEvent.keyDown(table, { key: 'ArrowLeft' }))
    expect(activeDay(root)).toBe(DEMO_TODAY - 7)
    await act(async () => fireEvent.keyDown(table, { key: 'PageUp' }))
    expect(activeDay(root)).toBe(DEMO_TODAY - 35)
    await act(async () => fireEvent.keyDown(table, { key: 'Home', ctrlKey: true }))
    expect(activeDay(root)).toBe(heatmapRange(6).start)
    unmount()
  })

  it('shows the tooltip for the keyboard and hides it on Escape', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    const table = grid(root)
    await act(async () => fireEvent.focus(table))
    expect(root.querySelector('[data-demo="tooltip"]')).toBeNull()
    await act(async () => fireEvent.keyDown(table, { key: 'ArrowUp' }))
    const tooltip = root.querySelector('[data-demo="tooltip"]')!
    expect(tooltip.textContent).toBe(`${commitsOn(DEMO_TODAY - 1)} commitsThu 17 Dec 2026`)
    expect(tooltip.getAttribute('aria-hidden')).toBe('true')
    await act(async () => fireEvent.keyDown(table, { key: 'Escape' }))
    expect(root.querySelector('[data-demo="tooltip"]')).toBeNull()
    unmount()
  })

  it('chooses a day with Enter or a click and lists its commits', async () => {
    const { root, unmount } = await renderDemo(SLUG)
    const table = grid(root)
    const details = () => root.querySelector('[data-demo="details"]')!
    expect(details().querySelector('h3')?.textContent).toBe(`${commitsOn(DEMO_TODAY)} commits on Friday, 18 December 2026`)
    expect(cellOf(root, DEMO_TODAY).getAttribute('aria-selected')).toBe('true')

    await act(async () => fireEvent.focus(table))
    await act(async () => fireEvent.keyDown(table, { key: 'ArrowUp' }))
    await act(async () => fireEvent.keyDown(table, { key: 'ArrowUp' }))
    await act(async () => fireEvent.keyDown(table, { key: 'ArrowUp' }))
    await act(async () => fireEvent.keyDown(table, { key: 'Enter' }))
    const tuesday = dayIndex(2026, 11, 15)
    expect(details().querySelector('h3')?.textContent).toBe(`${commitsOn(tuesday)} commits on Tuesday, 15 December 2026`)
    expect(cellOf(root, tuesday).getAttribute('aria-selected')).toBe('true')
    expect(cellOf(root, DEMO_TODAY).getAttribute('aria-selected')).toBe('false')
    expect(details().querySelectorAll('li').length).toBe(Math.min(3, commitsOn(tuesday)))
    expect(root.querySelector('output')?.textContent).toBe('Commits of Tuesday, 15 December 2026 listed below')

    const sunday = dayIndex(2026, 11, 13)
    await act(async () => fireEvent.click(cellOf(root, sunday)))
    expect(details().querySelector('h3')?.textContent).toBe('No commits on Sunday, 13 December 2026')
    expect(details().textContent).toContain('Nothing was pushed on this day.')
    unmount()
  })

  it('compares with monthly totals that add up to the same total', async () => {
    const { root, unmount } = await renderDemo(SLUG, { variant: 'baseline', config: { range: '12' } })
    const { start, end } = heatmapRange(12)
    const rows = root.querySelectorAll('[data-demo="months"] li')
    expect(rows).toHaveLength(13)
    expect(rows[0].textContent).toBe(`December 2025${monthlyTotals(start, end)[0].total} commits`)
    expect(root.querySelector('[data-demo="grid"]')).toBeNull()
    expect(root.querySelector('[data-demo="total"]')?.textContent).toContain(`${summarize(start, end).total.toLocaleString('en-US')} commits`)
    unmount()
  })

  it('keeps the card to six months, without weekday labels or a list', async () => {
    const { root, unmount } = await renderDemo(SLUG, { size: 'card', config: { range: '12' } })
    const { start, end } = heatmapRange(6)
    expect(root.querySelectorAll('[data-day]')).toHaveLength(end - start + 1)
    expect(root.querySelector('[data-demo="details"]')).toBeNull()
    expect(grid(root).hasAttribute('tabindex')).toBe(false)
    unmount()
  })
})
