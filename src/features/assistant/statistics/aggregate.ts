import { dayIndex, dayParts, firstOfMonth, monthKey, parseIsoDate, startOfWeek, type WeekStart } from '@/lib/calendar'
import type { UsageRecord } from '../protocol'
import type { Granularity, Measure, RangeChoice, RangePreset } from './options'

/**
 * The arithmetic of the statistics page: which requests fall into a range, how the range is cut into steps,
 * and what the requests of a step add up to. Pure functions over the records of the usage ledger.
 *
 * Days are the day numbers of calendar.ts (whole calendar days). A request belongs to the day it started on in
 * the time zone of this computer, so "today" is the user's today, and a day with a clock change is one day.
 */

/** The calendar day a moment falls on, here. */
export function localDay(ms: number): number {
  const date = new Date(ms)
  return dayIndex(date.getFullYear(), date.getMonth(), date.getDate())
}

/** The moment an hour of a calendar day starts, here. An hour the clock skips starts when the next one does. */
export function momentOf(day: number, hour = 0): number {
  const { y, m, d } = dayParts(day)
  return new Date(y, m, d, hour).getTime()
}

/** Whole days, both included. */
export interface DayRange {
  from: number
  to: number
}

export const daysIn = (range: DayRange) => range.to - range.from + 1

/** `first` is the day of the oldest request, for "all time"; without requests that is today. */
export function presetRange(preset: RangePreset, today: number, first: number | null): DayRange {
  switch (preset) {
    case 'today':
      return { from: today, to: today }
    case '7d':
      return { from: today - 6, to: today }
    case '30d':
      return { from: today - 29, to: today }
    case '90d':
      return { from: today - 89, to: today }
    case 'month':
      return { from: firstOfMonth(monthKey(today)), to: today }
    case 'year':
      return { from: dayIndex(dayParts(today).y, 0, 1), to: today }
    case 'all':
      return { from: Math.min(first ?? today, today), to: today }
  }
}

/** A range chosen by hand is at most this long (ten years): beyond that, steps of a month no longer fit the axis. */
export const MAX_CUSTOM_DAYS = 3660

/**
 * The range a choice stands for. A range chosen by hand comes as two ISO dates: it never reaches past today,
 * never ends before it starts, and a date that is missing or unreadable falls back to the last 30 days.
 */
export function resolveRange(choice: RangeChoice, from: string, to: string, today: number, first: number | null): DayRange {
  if (choice !== 'custom') return presetRange(choice, today, first)
  const end = Math.min(parseIsoDate(to) ?? today, today)
  const start = Math.min(parseIsoDate(from) ?? end - 29, end)
  return { from: Math.max(start, end - (MAX_CUSTOM_DAYS - 1)), to: end }
}

/** The days of the same number directly before the range: what its numbers are compared with. */
export const previousRange = (range: DayRange): DayRange => ({ from: range.from - daysIn(range), to: range.from - 1 })

/** The records in the order they started. */
export const sortRecords = (records: readonly UsageRecord[]): UsageRecord[] => [...records].sort((a, b) => a.at - b.at)

/** First index whose request started at `ms` or later. `sorted` is in the order of `sortRecords`. */
function firstAtOrAfter(sorted: readonly UsageRecord[], ms: number): number {
  let low = 0
  let high = sorted.length
  while (low < high) {
    const middle = (low + high) >> 1
    if (sorted[middle].at < ms) low = middle + 1
    else high = middle
  }
  return low
}

/** The requests that started within the range. `sorted` is in the order of `sortRecords`. */
export function recordsIn(sorted: readonly UsageRecord[], range: DayRange): UsageRecord[] {
  return sorted.slice(firstAtOrAfter(sorted, momentOf(range.from)), firstAtOrAfter(sorted, momentOf(range.to + 1)))
}

/* ——— Steps on the time axis ——— */

/** More steps than this are not drawn: the bars would be thinner than a pixel. */
export const MAX_STEPS = 200

/** How many steps a range is cut into. For hours it is the most there can be: a day on which the clock skips an hour has one less. */
export function stepCount(range: DayRange, granularity: Granularity, weekStart: WeekStart): number {
  const days = daysIn(range)
  if (granularity === 'hour') return days * 24
  if (granularity === 'day') return days
  if (granularity === 'week') return (startOfWeek(range.to, weekStart) - startOfWeek(range.from, weekStart)) / 7 + 1
  return monthKey(range.to) - monthKey(range.from) + 1
}

/** The step that fits the length of a range: hours for a day or two, days up to a quarter, then weeks, then months. */
export function autoGranularity(range: DayRange): Granularity {
  const days = daysIn(range)
  if (days <= 2) return 'hour'
  if (days <= 92) return 'day'
  if (days <= 731) return 'week'
  return 'month'
}

/** The steps a range can be shown in: those that give at least two and at most `MAX_STEPS` steps, and always the fitting one. */
export function granularityChoices(range: DayRange, weekStart: WeekStart): Granularity[] {
  const fitting = autoGranularity(range)
  return (['hour', 'day', 'week', 'month'] as const).filter((granularity) => {
    const count = stepCount(range, granularity, weekStart)
    return granularity === fitting || (count >= 2 && count <= MAX_STEPS)
  })
}

/** One step of the time axis: an hour of a day, a day, or the days of a week or a month that lie in the range. */
export interface Step {
  from: number
  to: number
  /** Only for steps of an hour. */
  hour?: number
  /** Start (included) and end (excluded) as moments. */
  start: number
  end: number
}

export function stepsOf(range: DayRange, granularity: Granularity, weekStart: WeekStart): Step[] {
  const steps: Step[] = []
  if (granularity === 'hour') {
    for (let day = range.from; day <= range.to; day++) {
      for (let hour = 0; hour < 24; hour++) {
        const start = momentOf(day, hour)
        const end = momentOf(day, hour + 1)
        // An hour the clock skips is no hour of that day. One the clock repeats is one step of two hours: it has one name.
        if (end > start) steps.push({ from: day, to: day, hour, start, end })
      }
    }
    return steps
  }
  let from = range.from
  while (from <= range.to) {
    const next = granularity === 'day' ? from + 1 : granularity === 'week' ? startOfWeek(from, weekStart) + 7 : firstOfMonth(monthKey(from) + 1)
    const to = Math.min(next - 1, range.to)
    steps.push({ from, to, start: momentOf(from), end: momentOf(to + 1) })
    from = next
  }
  return steps
}

/**
 * The same steps `days` days earlier: the previous period, step for step. An hour that the clock skips on a day of the
 * range is an ordinary hour on the earlier day: it belongs to the step before it there, so that nothing is left out.
 */
export function shiftSteps(steps: readonly Step[], days: number): Step[] {
  return steps.map((step, index) => {
    const from = step.from - days
    const to = step.to - days
    if (step.hour === undefined) return { from, to, start: momentOf(from), end: momentOf(to + 1) }
    const next = steps[index + 1]
    const until = next?.from === step.from && next.hour !== undefined ? next.hour : 24
    return { from, to, hour: step.hour, start: momentOf(from, step.hour), end: momentOf(from, until) }
  })
}

/* ——— Sums ——— */

export interface Totals {
  /** Every request that was sent, however it ended. */
  requests: number
  answered: number
  declined: number
  stopped: number
  failed: number
  /** Input tokens that were billed in full: neither read from the cache nor written to it. */
  input: number
  cacheRead: number
  cacheWrite: number
  output: number
  /** The part of `output` the model spent on reasoning, where the API reported it. */
  thinking: number
  searches: number
  /** USD: the sum of the estimates there are. */
  cost: number
  /** Requests without a cost estimate; they are missing in `cost`. */
  unpriced: number
  /** Requests whose numbers are incomplete (stopped or broken off before the API reported the output). */
  partial: number
  /** Time the answered requests took in total, in milliseconds. */
  ms: number
}

export const emptyTotals = (): Totals => ({ requests: 0, answered: 0, declined: 0, stopped: 0, failed: 0, input: 0, cacheRead: 0, cacheWrite: 0, output: 0, thinking: 0, searches: 0, cost: 0, unpriced: 0, partial: 0, ms: 0 })

function count(totals: Totals, record: UsageRecord): void {
  totals.requests += 1
  if (record.outcome === 'ok') {
    totals.answered += 1
    totals.ms += record.ms
  } else totals[record.outcome] += 1
  totals.input += record.input
  totals.cacheRead += record.cacheRead
  totals.cacheWrite += record.cacheWrite
  totals.output += record.output
  totals.thinking += record.thinking ?? 0
  totals.searches += record.searches
  if (record.cost === null) totals.unpriced += 1
  else totals.cost += record.cost
  if (record.partial) totals.partial += 1
}

export function totalsOf(records: readonly UsageRecord[]): Totals {
  const totals = emptyTotals()
  for (const record of records) count(totals, record)
  return totals
}

/** Everything the model read: billed in full, read from the cache, or written to it. */
export const inputOf = (totals: Totals) => totals.input + totals.cacheRead + totals.cacheWrite
export const tokensOf = (totals: Totals) => inputOf(totals) + totals.output

export function measureOf(totals: Totals, measure: Measure): number {
  return measure === 'cost' ? totals.cost : measure === 'tokens' ? tokensOf(totals) : totals.requests
}

/** A share between 0 and 1, or null when there is nothing to take a share of. */
export const share = (part: number, whole: number): number | null => (whole > 0 ? part / whole : null)

/**
 * The change from `before` to `now` as a fraction (0.25 = a quarter more). null when there was nothing before:
 * a growth "from nothing" has no percentage.
 */
export const change = (now: number, before: number): number | null => (before > 0 ? (now - before) / before : null)

/* ——— Over time ——— */

export interface Series {
  steps: Step[]
  /** One sum per step. */
  total: Totals[]
  /** The same per model that was asked, in the order the models first appear. */
  byModel: Map<string, Totals[]>
}

/** `sorted` is in the order of `sortRecords`; requests outside the steps are left out. */
export function seriesOf(sorted: readonly UsageRecord[], steps: readonly Step[]): Series {
  const total = steps.map(emptyTotals)
  const byModel = new Map<string, Totals[]>()
  let index = steps.length ? firstAtOrAfter(sorted, steps[0].start) : sorted.length
  for (const [position, step] of steps.entries()) {
    for (; index < sorted.length && sorted[index].at < step.end; index++) {
      const record = sorted[index]
      // An hour the clock skipped has no length: its requests belong to the next step.
      if (record.at < step.start) continue
      count(total[position], record)
      let model = byModel.get(record.model)
      if (!model) byModel.set(record.model, (model = steps.map(emptyTotals)))
      count(model[position], record)
    }
  }
  return { steps: [...steps], total, byModel }
}

/** Running sums: the value of each step plus everything before it. */
export function cumulative(values: readonly number[]): number[] {
  let sum = 0
  return values.map((value) => (sum += value))
}

/* ——— Rankings ——— */

export interface Group {
  key: string
  totals: Totals
  /** When the newest request of the group started. */
  last: number
}

/** Sums per key, largest first by `measure`. A request whose key is null is left out. */
export function groupsOf(records: readonly UsageRecord[], key: (record: UsageRecord) => string | null, measure: Measure): Group[] {
  const groups = new Map<string, Group>()
  for (const record of records) {
    const name = key(record)
    if (name === null) continue
    let group = groups.get(name)
    if (!group) groups.set(name, (group = { key: name, totals: emptyTotals(), last: record.at }))
    count(group.totals, record)
    group.last = Math.max(group.last, record.at)
  }
  return [...groups.values()].sort((a, b) => measureOf(b.totals, measure) - measureOf(a.totals, measure) || b.totals.requests - a.totals.requests || b.last - a.last)
}

/* ——— A range at a glance ——— */

export interface Summary {
  totals: Totals
  /** Conversations with at least one request (requests of a version that did not name its conversation count as none). */
  conversations: number
  /** The requests that name their conversation: the ones an average per conversation is made of. */
  inConversations: number
  /** Days with at least one request. */
  activeDays: number
}

export function summaryOf(records: readonly UsageRecord[]): Summary {
  const conversations = new Set<string>()
  const days = new Set<number>()
  let inConversations = 0
  for (const record of records) {
    if (record.conversation) {
      conversations.add(record.conversation)
      inConversations += 1
    }
    days.add(localDay(record.at))
  }
  return { totals: totalsOf(records), conversations: conversations.size, inConversations, activeDays: days.size }
}

/* ——— Budget ——— */

export interface BudgetState {
  /** Estimated cost of the month so far. */
  spent: number
  /** `spent` as a share of the budget; can exceed 1. */
  used: number
  /** What the month would cost at the pace so far, or null while there is too little to go by. */
  projected: number | null
  /** Requests of the month without a cost estimate: they are missing in `spent` and in the projection. */
  unpriced: number
}

/** At least this much of the month must be counted before a projection says anything. */
const PROJECTION_MIN_MS = 24 * 60 * 60 * 1000

/**
 * Where the current month stands against a budget. The projection continues the pace of the part of the month
 * that was counted: from the start of the month, or from the first request of the ledger if that came later.
 */
export function budgetState(sorted: readonly UsageRecord[], budget: number, now: number): BudgetState {
  const today = localDay(now)
  const first = firstOfMonth(monthKey(today))
  const next = firstOfMonth(monthKey(today) + 1)
  const start = momentOf(first)
  const end = momentOf(next)
  const month = totalsOf(recordsIn(sorted, { from: first, to: next - 1 }))
  const spent = month.cost
  const counted = now - Math.max(start, sorted.length ? sorted[0].at : now)
  const projected = counted >= PROJECTION_MIN_MS && now < end ? spent + (spent / counted) * (end - now) : null
  return { spent, used: budget > 0 ? spent / budget : 0, projected, unpriced: month.unpriced }
}
