// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { dayIndex } from '@/lib/calendar'
import type { UsageRecord } from '../protocol'
import {
  MAX_STEPS,
  autoGranularity,
  budgetState,
  change,
  cumulative,
  daysIn,
  granularityChoices,
  groupsOf,
  inputOf,
  localDay,
  measureOf,
  momentOf,
  presetRange,
  previousRange,
  recordsIn,
  resolveRange,
  MAX_CUSTOM_DAYS,
  seriesOf,
  share,
  shiftSteps,
  sortRecords,
  stepCount,
  stepsOf,
  summaryOf,
  tokensOf,
  totalsOf,
} from './aggregate'

/** A moment on this computer's clock. */
const at = (year: number, month: number, day: number, hour = 12, minute = 0) => new Date(year, month - 1, day, hour, minute).getTime()
const day = (year: number, month: number, date: number) => dayIndex(year, month - 1, date)
let next = 0
const record = (when: number, extra: Partial<UsageRecord> = {}): UsageRecord => ({ v: 1, id: `r${next++}`, at: when, ms: 2000, model: 'claude-fable-5-2', effort: 'high', input: 1000, cacheRead: 0, cacheWrite: 0, output: 100, searches: 0, cost: 0.012, outcome: 'ok', ...extra })

describe('a period chosen by hand', () => {
  const today = day(2026, 12, 19)

  it('is the days between its two dates, both included', () => {
    expect(resolveRange('custom', '2026-12-01', '2026-12-07', today, null)).toEqual({ from: day(2026, 12, 1), to: day(2026, 12, 7) })
    expect(resolveRange('custom', '2026-12-07', '2026-12-07', today, null)).toEqual({ from: day(2026, 12, 7), to: day(2026, 12, 7) })
  })

  it('never reaches past today and never ends before it starts', () => {
    expect(resolveRange('custom', '2026-12-10', '2027-03-01', today, null)).toEqual({ from: day(2026, 12, 10), to: today })
    expect(resolveRange('custom', '2026-12-15', '2026-12-10', today, null)).toEqual({ from: day(2026, 12, 10), to: day(2026, 12, 10) })
    expect(resolveRange('custom', '2027-01-05', '2027-02-01', today, null)).toEqual({ from: today, to: today })
  })

  it('falls back to the last 30 days where a date is missing or unreadable', () => {
    expect(resolveRange('custom', '', '', today, null)).toEqual({ from: today - 29, to: today })
    expect(resolveRange('custom', 'soon', '2026-12-10', today, null)).toEqual({ from: day(2026, 12, 10) - 29, to: day(2026, 12, 10) })
    expect(resolveRange('custom', '2026-13-45', '31.12.2026', today, null)).toEqual({ from: today - 29, to: today })
  })

  it('is at most ten years long', () => {
    const range = resolveRange('custom', '1990-01-01', '2026-12-19', today, null)
    expect(range.to).toBe(today)
    expect(daysIn(range)).toBe(MAX_CUSTOM_DAYS)
  })

  it('leaves the other choices to their preset', () => {
    expect(resolveRange('7d', '2026-01-01', '2026-01-02', today, null)).toEqual(presetRange('7d', today, null))
    expect(resolveRange('all', '', '', today, day(2026, 10, 6))).toEqual({ from: day(2026, 10, 6), to: today })
  })
})

describe('days and moments', () => {
  it('puts a moment on the calendar day of this computer', () => {
    expect(localDay(at(2026, 12, 18, 0, 0))).toBe(day(2026, 12, 18))
    expect(localDay(at(2026, 12, 18, 23, 59))).toBe(day(2026, 12, 18))
    expect(localDay(at(2026, 12, 19, 0, 0))).toBe(day(2026, 12, 19))
    expect(momentOf(day(2026, 12, 18))).toBe(at(2026, 12, 18, 0))
    expect(momentOf(day(2026, 12, 18), 14)).toBe(at(2026, 12, 18, 14))
    expect(localDay(momentOf(day(2024, 2, 29)))).toBe(day(2024, 2, 29))
  })
})

describe('ranges', () => {
  const today = day(2026, 12, 19)

  it('turns a preset into whole days that end today', () => {
    expect(presetRange('today', today, null)).toEqual({ from: today, to: today })
    expect(presetRange('7d', today, null)).toEqual({ from: day(2026, 12, 13), to: today })
    expect(presetRange('30d', today, null)).toEqual({ from: day(2026, 11, 20), to: today })
    expect(presetRange('90d', today, null)).toEqual({ from: day(2026, 9, 21), to: today })
    expect(presetRange('month', today, null)).toEqual({ from: day(2026, 12, 1), to: today })
    expect(presetRange('year', today, null)).toEqual({ from: day(2026, 1, 1), to: today })
    for (const preset of ['7d', '30d', '90d'] as const) expect(daysIn(presetRange(preset, today, null))).toBe(Number.parseInt(preset))
  })

  it('starts "all time" on the day of the first request', () => {
    expect(presetRange('all', today, day(2026, 10, 3))).toEqual({ from: day(2026, 10, 3), to: today })
    expect(presetRange('all', today, null)).toEqual({ from: today, to: today })
    // A clock that was set back: never a range that ends before it starts.
    expect(presetRange('all', today, today + 3)).toEqual({ from: today, to: today })
  })

  it('compares with the days of the same number directly before', () => {
    expect(previousRange({ from: day(2026, 12, 13), to: today })).toEqual({ from: day(2026, 12, 6), to: day(2026, 12, 12) })
    expect(previousRange({ from: today, to: today })).toEqual({ from: today - 1, to: today - 1 })
    expect(daysIn(previousRange(presetRange('month', today, null)))).toBe(19)
  })

  it('finds the requests of a range, the first and the last moment of its days included', () => {
    const records = sortRecords([record(at(2026, 12, 19, 23, 59)), record(at(2026, 12, 12, 23, 59)), record(at(2026, 12, 13, 0, 0)), record(at(2026, 12, 20, 0, 0)), record(at(2026, 12, 15))])
    expect(records.map((entry) => entry.at)).toEqual([...records.map((entry) => entry.at)].sort((a, b) => a - b))
    const range = { from: day(2026, 12, 13), to: day(2026, 12, 19) }
    expect(recordsIn(records, range).map((entry) => entry.at)).toEqual([at(2026, 12, 13, 0, 0), at(2026, 12, 15), at(2026, 12, 19, 23, 59)])
    expect(recordsIn([], range)).toEqual([])
    expect(recordsIn(records, { from: day(2027, 1, 1), to: day(2027, 1, 31) })).toEqual([])
  })
})

describe('steps', () => {
  it('chooses hours for a day or two, days up to a quarter, weeks up to two years, then months', () => {
    const of = (days: number) => autoGranularity({ from: 1000, to: 1000 + days - 1 })
    expect([1, 2, 3, 92, 93, 731, 732].map(of)).toEqual(['hour', 'hour', 'day', 'day', 'week', 'week', 'month'])
  })

  it('cuts a range into hours, days, weeks and months', () => {
    const range = { from: day(2026, 11, 28), to: day(2026, 12, 19) }
    expect(stepsOf({ from: range.to, to: range.to }, 'hour', 'monday')).toHaveLength(24)
    expect(stepsOf(range, 'day', 'monday')).toHaveLength(22)
    // 28 Nov 2026 is a Saturday: the first week of the range has two days, the last one six.
    expect(stepsOf(range, 'week', 'monday').map((step) => [step.from - range.from, step.to - step.from + 1])).toEqual([[0, 2], [2, 7], [9, 7], [16, 6]])
    expect(stepsOf(range, 'week', 'sunday').map((step) => step.to - step.from + 1)).toEqual([1, 7, 7, 7])
    expect(stepsOf(range, 'month', 'monday').map((step) => [step.from, step.to])).toEqual([[day(2026, 11, 28), day(2026, 11, 30)], [day(2026, 12, 1), day(2026, 12, 19)]])
  })

  it('leaves no moment of the range out and counts none twice', () => {
    const range = { from: day(2026, 3, 20), to: day(2026, 4, 10) }
    // The hours that occur on the clocks of this computer, found by walking through the range: where the
    // clock changes in it, an hour is missing or comes twice, and either way it is one step or none.
    const hours = new Set<string>()
    for (let moment = momentOf(range.from); moment < momentOf(range.to + 1); moment += 15 * 60_000) hours.add(`${localDay(moment)} ${new Date(moment).getHours()}`)
    for (const granularity of ['hour', 'day', 'week', 'month'] as const) {
      const steps = stepsOf(range, granularity, 'monday')
      if (granularity === 'hour') {
        expect(steps).toHaveLength(hours.size)
        expect(steps.length).toBeLessThanOrEqual(stepCount(range, 'hour', 'monday'))
        expect(new Set(steps.map((step) => `${step.from} ${step.hour}`))).toEqual(hours)
      } else expect(steps).toHaveLength(stepCount(range, granularity, 'monday'))
      expect(steps[0].start).toBe(momentOf(range.from))
      expect(steps.at(-1)!.end).toBe(momentOf(range.to + 1))
      for (let index = 1; index < steps.length; index++) expect(steps[index].start, `${granularity} ${index}`).toBe(steps[index - 1].end)
    }
  })

  it('offers the steps that give between two and the most steps that can be drawn, and always the fitting one', () => {
    const of = (days: number) => granularityChoices({ from: day(2026, 12, 19) - days + 1, to: day(2026, 12, 19) }, 'monday')
    expect(of(1)).toEqual(['hour'])
    expect(of(7)).toEqual(['hour', 'day', 'week'])
    expect(of(30)).toEqual(['day', 'week', 'month'])
    expect(of(90)).toEqual(['day', 'week', 'month'])
    expect(of(365)).toEqual(['week', 'month'])
    expect(of(4000)).toEqual(['month'])
    expect(MAX_STEPS).toBe(200)
  })

  it('moves the steps back by whole days for the previous period', () => {
    const range = { from: day(2026, 12, 13), to: day(2026, 12, 19) }
    const steps = stepsOf(range, 'day', 'monday')
    expect(shiftSteps(steps, 7)).toEqual(stepsOf(previousRange(range), 'day', 'monday'))
    const hours = stepsOf({ from: range.to, to: range.to }, 'hour', 'monday')
    expect(shiftSteps(hours, 1)).toEqual(stepsOf({ from: range.to - 1, to: range.to - 1 }, 'hour', 'monday'))
    // Weeks keep their lengths, so step n is compared with step n.
    const weeks = stepsOf({ from: day(2026, 11, 28), to: day(2026, 12, 19) }, 'week', 'monday')
    expect(shiftSteps(weeks, 22).map((step) => step.to - step.from + 1)).toEqual(weeks.map((step) => step.to - step.from + 1))
  })
})

describe('a day on which the clock changes', () => {
  const zone = process.env.TZ
  beforeAll(() => {
    process.env.TZ = 'Europe/Berlin'
  })
  afterAll(() => {
    if (zone === undefined) delete process.env.TZ
    else process.env.TZ = zone
  })

  it('is one day of 23 or 25 hours, and no request is lost or counted twice', () => {
    // 29 March 2026: 02:00 does not exist. 25 October 2026: 02:00 comes twice.
    for (const [date, length] of [[day(2026, 3, 29), 23], [day(2026, 10, 25), 25]] as const) {
      const range = { from: date, to: date }
      expect((momentOf(date + 1) - momentOf(date)) / 3_600_000).toBe(length)
      const steps = stepsOf(range, 'hour', 'monday')
      // The hour that does not exist is no step; the hour that comes twice is one step of two hours.
      expect(steps).toHaveLength(length === 23 ? 23 : 24)
      expect(steps.map((step) => (step.end - step.start) / 3_600_000).filter((hours) => hours !== 1)).toEqual(length === 23 ? [] : [2])
      expect(steps.map((step) => step.hour)).toEqual(length === 23 ? [0, 1, ...Array.from({ length: 21 }, (_, index) => index + 3)] : Array.from({ length: 24 }, (_, index) => index))
      // Every step starts where the one before ended, and at a moment of its own: no two share a name.
      for (const [index, step] of steps.entries()) if (index) expect(step.start).toBe(steps[index - 1].end)
      expect(steps.reduce((sum, step) => sum + (step.end - step.start), 0) / 3_600_000).toBe(length)
      // One request every ten minutes through the whole day.
      const records = Array.from({ length: length * 6 }, (_, index) => record(momentOf(date) + index * 600_000))
      expect(recordsIn(records, range)).toHaveLength(records.length)
      const series = seriesOf(records, steps)
      expect(series.total.reduce((sum, totals) => sum + totals.requests, 0)).toBe(records.length)
      expect(seriesOf(records, stepsOf(range, 'day', 'monday')).total[0].requests).toBe(records.length)
    }
  })

  it('leaves nothing out of the period before when the clock skips an hour in the current one', () => {
    // 29 March 2026 has no hour 2; the day before has one, and its requests belong to the step before it.
    const today = day(2026, 3, 29)
    const before = { from: today - 1, to: today - 1 }
    const records = Array.from({ length: 24 * 6 }, (_, index) => record(momentOf(today - 1) + index * 600_000))
    const steps = shiftSteps(stepsOf({ from: today, to: today }, 'hour', 'monday'), 1)
    expect(steps).toHaveLength(23)
    const series = seriesOf(records, steps)
    expect(series.total.reduce((sum, totals) => sum + totals.requests, 0)).toBe(summaryOf(recordsIn(records, before)).totals.requests)
    expect(series.total.slice(0, 4).map((totals) => totals.requests)).toEqual([6, 12, 6, 6])
    // The other way round, the day with the skipped hour is the earlier one: no step of it has requests that are not there.
    const after = shiftSteps(stepsOf({ from: today + 1, to: today + 1 }, 'hour', 'monday'), 1)
    const short = Array.from({ length: 23 * 6 }, (_, index) => record(momentOf(today) + index * 600_000))
    expect(seriesOf(short, after).total.reduce((sum, totals) => sum + totals.requests, 0)).toBe(short.length)
  })

  it('keeps a request just before midnight on its own day across the change', () => {
    const records = [record(new Date(2026, 2, 28, 23, 59).getTime()), record(new Date(2026, 2, 29, 23, 59).getTime()), record(new Date(2026, 2, 30, 0, 1).getTime())]
    const series = seriesOf(records, stepsOf({ from: day(2026, 3, 28), to: day(2026, 3, 30) }, 'day', 'monday'))
    expect(series.total.map((totals) => totals.requests)).toEqual([1, 1, 1])
  })
})

describe('sums', () => {
  const records = [
    record(at(2026, 12, 18, 9), { input: 1000, cacheRead: 4000, cacheWrite: 500, output: 300, thinking: 120, searches: 2, cost: 0.05, ms: 3000, conversation: 'chat-a' }),
    record(at(2026, 12, 18, 10), { model: 'claude-opus-5-5', effort: 'low', input: 200, output: 50, cost: 0.002, ms: 1000, conversation: 'chat-a' }),
    record(at(2026, 12, 19, 11), { model: 'claude-haiku-5-5', input: 300, output: 40, cost: null, conversation: 'chat-b' }),
    record(at(2026, 12, 19, 12), { outcome: 'stopped', partial: true, input: 700, output: 0, cost: 0.0056, ms: 900 }),
    record(at(2026, 12, 19, 13), { outcome: 'failed', error: 'overloaded', input: 0, output: 0, cost: 0, ms: 400 }),
    record(at(2026, 12, 19, 14), { outcome: 'declined', stop: 'refusal', input: 800, output: 0, cost: 0, ms: 500 }),
  ]

  it('adds the requests of a range up', () => {
    const totals = totalsOf(records)
    expect(totals).toEqual({ requests: 6, answered: 3, declined: 1, stopped: 1, failed: 1, input: 3000, cacheRead: 4000, cacheWrite: 500, output: 390, thinking: 120, searches: 2, cost: 0.05 + 0.002 + 0.0056, unpriced: 1, partial: 1, ms: 3000 + 1000 + 2000 })
    expect(inputOf(totals)).toBe(7500)
    expect(tokensOf(totals)).toBe(7890)
    expect(measureOf(totals, 'cost')).toBe(totals.cost)
    expect(measureOf(totals, 'tokens')).toBe(7890)
    expect(measureOf(totals, 'requests')).toBe(6)
    expect(totalsOf([]).requests).toBe(0)
  })

  it('counts conversations and days with requests', () => {
    expect(summaryOf(records)).toMatchObject({ conversations: 2, activeDays: 2 })
    expect(summaryOf([])).toMatchObject({ conversations: 0, inConversations: 0, activeDays: 0 })
    // Requests that name no conversation are none of the requests per conversation.
    const named = [record(at(2026, 12, 18, 9), { conversation: 'c-a' }), record(at(2026, 12, 18, 10), { conversation: 'c-a' })]
    const nameless = [1, 2, 3].map((hour) => record(at(2026, 12, 18, hour), { conversation: undefined }))
    expect(summaryOf([...nameless, ...named])).toMatchObject({ conversations: 1, inConversations: 2, totals: { requests: 5 } })
  })

  it('gives shares and changes only where there is something to compare with', () => {
    expect(share(1, 4)).toBe(0.25)
    expect(share(0, 0)).toBeNull()
    expect(change(150, 100)).toBe(0.5)
    expect(change(50, 100)).toBe(-0.5)
    expect(change(10, 0)).toBeNull()
    expect(change(0, 0)).toBeNull()
  })

  it('puts each request into its step, in total and per model', () => {
    const steps = stepsOf({ from: day(2026, 12, 17), to: day(2026, 12, 19) }, 'day', 'monday')
    const series = seriesOf(sortRecords(records), steps)
    expect(series.total.map((totals) => totals.requests)).toEqual([0, 2, 4])
    expect([...series.byModel.keys()]).toEqual(['claude-fable-5-2', 'claude-opus-5-5', 'claude-haiku-5-5'])
    expect(series.byModel.get('claude-fable-5-2')!.map((totals) => totals.requests)).toEqual([0, 1, 3])
    expect(series.byModel.get('claude-opus-5-5')!.map((totals) => totals.cost)).toEqual([0, 0.002, 0])
    // Requests outside the steps are left out.
    expect(seriesOf(sortRecords(records), steps.slice(0, 2)).total.map((totals) => totals.requests)).toEqual([0, 2])
    expect(seriesOf(sortRecords(records), steps.slice(2)).total.map((totals) => totals.requests)).toEqual([4])
    expect(seriesOf(sortRecords(records), [])).toEqual({ steps: [], total: [], byModel: new Map() })
  })

  it('sums up over the steps', () => {
    expect(cumulative([1, 0, 2, 3])).toEqual([1, 1, 3, 6])
    expect(cumulative([])).toEqual([])
  })

  it('ranks models, thinking depths and conversations by what is measured', () => {
    expect(groupsOf(records, (entry) => entry.model, 'cost').map((group) => [group.key, group.totals.requests])).toEqual([['claude-fable-5-2', 4], ['claude-opus-5-5', 1], ['claude-haiku-5-5', 1]])
    expect(groupsOf(records, (entry) => entry.model, 'requests')[0]).toMatchObject({ key: 'claude-fable-5-2', last: at(2026, 12, 19, 14) })
    expect(groupsOf(records, (entry) => entry.effort, 'tokens').map((group) => group.key)).toEqual(['high', 'low'])
    // A request without a conversation is in no conversation.
    expect(groupsOf(records, (entry) => entry.conversation ?? null, 'cost').map((group) => [group.key, group.totals.requests])).toEqual([['chat-a', 2], ['chat-b', 1]])
    // Equal by the measure: the one with more requests first, then the newer one.
    const tied = [record(1, { model: 'a', cost: 1 }), record(2, { model: 'b', cost: 0.5 }), record(3, { model: 'b', cost: 0.5 }), record(4, { model: 'c', cost: 1 })]
    expect(groupsOf(tied, (entry) => entry.model, 'cost').map((group) => group.key)).toEqual(['b', 'c', 'a'])
  })
})

describe('the budget of the month', () => {
  const now = at(2026, 12, 19, 12)
  const spentOn = (...dates: number[]) => dates.map((date) => record(at(2026, 12, date), { cost: 1 }))

  it('adds up what the current month cost and compares it with the budget', () => {
    const records = sortRecords([record(at(2026, 11, 30, 23, 59), { cost: 5 }), ...spentOn(1, 10, 19)])
    const state = budgetState(records, 12, now)
    expect(state.spent).toBe(3)
    expect(state.used).toBe(0.25)
  })

  it('projects the pace of the month so far to its end', () => {
    // Counted since before the month: 18.5 of 31 days are over.
    const records = sortRecords([record(at(2026, 11, 20), { cost: 5 }), ...spentOn(1, 10, 19)])
    expect(budgetState(records, 12, now).projected).toBeCloseTo((3 / 18.5) * 31, 8)
  })

  it('takes the pace from the first request when counting began in the middle of the month', () => {
    // First request on the 15th at noon: four days counted, 12.5 days to go.
    const records = sortRecords(spentOn(15, 17))
    expect(budgetState(records, 12, now).projected).toBeCloseTo(2 + (2 / 4) * 12.5, 8)
  })

  it('makes no projection from less than a day of numbers, and none without requests', () => {
    expect(budgetState(sortRecords([record(at(2026, 12, 19, 9), { cost: 1 })]), 12, now)).toEqual({ spent: 1, used: 1 / 12, projected: null, unpriced: 0 })
    expect(budgetState([], 12, now)).toEqual({ spent: 0, used: 0, projected: null, unpriced: 0 })
    expect(budgetState([], 0, now).used).toBe(0)
  })

  it('names the requests of the month that have no estimate: they are missing in what was spent', () => {
    const records = sortRecords([record(at(2026, 11, 28), { cost: null }), ...spentOn(1, 10), record(at(2026, 12, 12), { cost: null }), record(at(2026, 12, 19, 9), { cost: null })])
    const state = budgetState(records, 12, now)
    expect(state.spent).toBe(2)
    // The one of November is not this month's.
    expect(state.unpriced).toBe(2)
  })
})
