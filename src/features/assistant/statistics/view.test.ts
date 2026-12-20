// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { dayIndex, isoDate } from '@/lib/calendar'
import type { UsageRecord } from '../protocol'
import { sortRecords } from './aggregate'
import { buildView, type ViewOptions } from './view'

/** A moment on this computer's clock. */
const at = (year: number, month: number, day: number, hour = 12, minute = 0) => new Date(year, month - 1, day, hour, minute).getTime()
const day = (year: number, month: number, date: number) => dayIndex(year, month - 1, date)
let next = 0
const record = (when: number, extra: Partial<UsageRecord> = {}): UsageRecord => ({ v: 1, id: `r${next++}`, at: when, ms: 2000, model: 'claude-fable-5-2', effort: 'high', input: 1000, cacheRead: 0, cacheWrite: 0, output: 100, searches: 0, cost: 0.01, outcome: 'ok', ...extra })

/** Saturday 19 December 2026, half past three in the afternoon. */
const NOW = at(2026, 12, 19, 15, 30)
const view = (records: UsageRecord[], options: Partial<ViewOptions> = {}) => buildView({ sorted: sortRecords(records), now: NOW, choice: '30d', from: '', to: '', step: 'auto', weekStart: 'monday', ...options })

describe('the view of a period', () => {
  it('cuts the last 30 days into days and names each of them', () => {
    const result = view([record(at(2026, 10, 1)), record(at(2026, 12, 19, 9))])
    expect(result.range).toEqual({ from: day(2026, 11, 20), to: day(2026, 12, 19) })
    expect(result.granularity).toBe('day')
    expect(result.steps).toHaveLength(30)
    expect(result.labels).toHaveLength(30)
    expect(result.ticks).toHaveLength(30)
    expect(result.records).toHaveLength(1)
    expect(result.summary.totals.requests).toBe(1)
    expect(result.series.total[29].requests).toBe(1)
    expect(result.today).toBe(day(2026, 12, 19))
    expect(result.first).toBe(day(2026, 10, 1))
  })

  it('cuts today into hours and knows which have begun', () => {
    const result = view([record(at(2026, 12, 1)), record(at(2026, 12, 19, 9, 10))], { choice: 'today' })
    expect(result.granularity).toBe('hour')
    expect(result.steps).toHaveLength(24)
    // 15:30: the hours from 0 to 15 have begun, the ones from 16 on have not.
    expect(result.begun).toBe(16)
    expect(result.since).toBe(0)
    expect(result.series.total[9].requests).toBe(1)
  })

  it('leaves the steps before the oldest request out of the counted time', () => {
    // Counting began on 6 October: the weeks of the year before that hold no counted time.
    const result = view([record(at(2026, 10, 6, 10)), record(at(2026, 12, 18))], { choice: 'year' })
    expect(result.granularity).toBe('week')
    const first = result.steps[result.since]
    expect(first.from <= day(2026, 10, 6) && day(2026, 10, 6) <= first.to).toBe(true)
    expect(result.since).toBeGreaterThan(30)
    expect(result.begun).toBe(result.steps.length)
    // Nothing is lost by it: the steps from `since` on hold every request.
    expect(result.series.total.slice(result.since).reduce((sum, totals) => sum + totals.requests, 0)).toBe(2)
  })

  it('counts every step from the first one when the period begins after the oldest request', () => {
    expect(view([record(at(2026, 9, 1)), record(at(2026, 12, 18))]).since).toBe(0)
  })

  it('has no counted step in a period that ends before the oldest request', () => {
    const result = view([record(at(2026, 12, 18))], { choice: 'custom', from: '2026-11-01', to: '2026-11-10' })
    expect(result.records).toHaveLength(0)
    expect(result.since).toBe(result.steps.length)
  })

  it('compares with the period before only when that was counted in full', () => {
    // The 30 days before 20 November begin on 21 October. Counting began the day before: all of them were counted.
    const counted = view([record(at(2026, 10, 20, 23, 59)), record(at(2026, 10, 21, 8)), record(at(2026, 12, 1))])
    expect(counted.before?.range).toEqual({ from: day(2026, 10, 21), to: day(2026, 11, 19) })
    expect(counted.before?.summary.totals.requests).toBe(1)
    expect(counted.before?.series.total[0].requests).toBe(1)
    expect(counted.before?.labels).toHaveLength(30)

    // Counting began on the first of those days, at some moment of it: what came earlier that day was never counted.
    expect(view([record(at(2026, 10, 21, 0, 0)), record(at(2026, 12, 1))]).before).toBeNull()
    // One day later, and a part of that period was never counted.
    expect(view([record(at(2026, 10, 22, 8)), record(at(2026, 12, 1))]).before).toBeNull()
    // The day after the first request: today is not compared with a yesterday that was counted from the afternoon on.
    expect(view([record(at(2026, 12, 18, 14)), record(at(2026, 12, 19, 9))], { choice: 'today' }).before).toBeNull()
    expect(view([record(at(2026, 12, 17, 14)), record(at(2026, 12, 19, 9))], { choice: 'today' }).before?.range).toEqual({ from: day(2026, 12, 18), to: day(2026, 12, 18) })
    expect(view([]).before).toBeNull()
    // "All time" begins with the oldest request: there is nothing before it.
    expect(view([record(at(2026, 10, 1)), record(at(2026, 12, 1))], { choice: 'all' }).before).toBeNull()
  })

  it('gives way to the fitting step when the chosen one does not fit the period', () => {
    const records = [record(at(2026, 6, 1))]
    // Hours over 90 days would be 2,160 steps.
    expect(view(records, { choice: '90d', step: 'hour' }).granularity).toBe('day')
    expect(view(records, { choice: '90d', step: 'hour' }).choices).toEqual(['day', 'week', 'month'])
    expect(view(records, { choice: '90d', step: 'week' }).granularity).toBe('week')
    expect(view(records, { choice: 'today', step: 'month' }).granularity).toBe('hour')
    expect(view(records, { choice: '7d', step: 'hour' }).granularity).toBe('hour')
  })

  it('takes a period chosen by hand from its two dates', () => {
    const result = view([record(at(2026, 12, 3))], { choice: 'custom', from: '2026-12-01', to: '2026-12-07' })
    expect([isoDate(result.range.from), isoDate(result.range.to)]).toEqual(['2026-12-01', '2026-12-07'])
    expect(result.steps).toHaveLength(7)
    expect(result.records).toHaveLength(1)
  })

  it('begins weeks on the day the language expects', () => {
    const records = [record(at(2026, 1, 5))]
    const monday = view(records, { choice: 'custom', from: '2026-12-01', to: '2026-12-19', step: 'week', weekStart: 'monday' })
    const sunday = view(records, { choice: 'custom', from: '2026-12-01', to: '2026-12-19', step: 'week', weekStart: 'sunday' })
    // 1 December 2026 is a Tuesday.
    expect(monday.steps.map((step) => isoDate(step.from))).toEqual(['2026-12-01', '2026-12-07', '2026-12-14'])
    expect(sunday.steps.map((step) => isoDate(step.from))).toEqual(['2026-12-01', '2026-12-06', '2026-12-13'])
  })

  it('shows an empty ledger as an empty period, not as an error', () => {
    const result = view([])
    expect(result.first).toBeNull()
    expect(result.records).toEqual([])
    expect(result.summary.totals.requests).toBe(0)
    expect(result.since).toBe(0)
    expect(result.begun).toBe(30)
  })
})
