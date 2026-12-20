import { dayParts, type WeekStart } from '@/lib/calendar'
import type { UsageRecord } from '../protocol'
import {
  autoGranularity,
  daysIn,
  granularityChoices,
  localDay,
  previousRange,
  recordsIn,
  resolveRange,
  seriesOf,
  shiftSteps,
  stepsOf,
  summaryOf,
  type DayRange,
  type Series,
  type Step,
  type Summary,
} from './aggregate'
import { stepLabel, tickLabel } from './format'
import type { Granularity, RangeChoice, StepChoice } from './options'

/** Everything the sections of the statistics page are computed from: the chosen range, cut into steps, and the range before it. */
export interface View {
  /** The moment the records were read: "now" for everything here. */
  now: number
  today: number
  /** The day of the oldest request there is, or null without requests. */
  first: number | null
  range: DayRange
  granularity: Granularity
  /** The steps this range can be shown in. */
  choices: Granularity[]
  /** The requests of the range, in the order they started. */
  records: UsageRecord[]
  summary: Summary
  /**
   * The period of the same length directly before, step for step. null when it was not counted in full: a
   * comparison with half a period would mislead. Counting began at some moment of the day of the oldest
   * request, so that day counts as half, and only a period that begins after it was counted in full.
   */
  before: { range: DayRange; summary: Summary; series: Series; labels: string[] } | null
  steps: Step[]
  series: Series
  /** The full name of each step, and a short one for the axis. Written in the language that was active when the view was built. */
  labels: string[]
  ticks: string[]
  /**
   * The steps that hold counted time: from `since` (included) to `begun` (excluded). The steps before end before
   * the oldest request, when nothing was counted yet; the steps after have not begun. Neither is a zero.
   */
  since: number
  begun: number
}

export interface ViewOptions {
  /** Every record of the ledger, in the order of `sortRecords`. */
  sorted: readonly UsageRecord[]
  now: number
  choice: RangeChoice
  /** The range chosen by hand, as ISO dates. */
  from: string
  to: string
  step: StepChoice
  weekStart: WeekStart
}

export function buildView({ sorted, now, choice, from, to, step, weekStart }: ViewOptions): View {
  const today = localDay(now)
  const first = sorted.length ? localDay(sorted[0].at) : null
  const range = resolveRange(choice, from, to, today, first)
  const choices = granularityChoices(range, weekStart)
  // A step that does not fit the range (hours over a year) gives way to the fitting one.
  const granularity = step !== 'auto' && choices.includes(step) ? step : autoGranularity(range)
  const steps = stepsOf(range, granularity, weekStart)
  const records = recordsIn(sorted, range)
  const years = dayParts(range.from).y !== dayParts(range.to).y

  const earlier = previousRange(range)
  const earlierSteps = shiftSteps(steps, daysIn(range))
  const before =
    first !== null && first < earlier.from
      ? { range: earlier, summary: summaryOf(recordsIn(sorted, earlier)), series: seriesOf(sorted, earlierSteps), labels: earlierSteps.map((entry) => stepLabel(entry, granularity)) }
      : null

  // The first step that ends after the oldest request. A period that ends before that request has none.
  const counted = sorted.length ? steps.findIndex((entry) => entry.end > sorted[0].at) : 0

  return {
    now,
    today,
    first,
    range,
    granularity,
    choices,
    records,
    summary: summaryOf(records),
    before,
    steps,
    series: seriesOf(sorted, steps),
    labels: steps.map((entry) => stepLabel(entry, granularity)),
    ticks: steps.map((entry) => tickLabel(entry, granularity, years)),
    since: counted === -1 ? steps.length : counted,
    begun: steps.filter((entry) => entry.start <= now).length,
  }
}
