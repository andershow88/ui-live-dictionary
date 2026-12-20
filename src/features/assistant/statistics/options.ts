/**
 * What can be chosen on the statistics page. Kept apart from the computation (aggregate.ts) so that the
 * assistant's preferences, which remember the choice, do not load it.
 */
export const RANGE_PRESETS = ['today', '7d', '30d', '90d', 'month', 'year', 'all'] as const
export type RangePreset = (typeof RANGE_PRESETS)[number]
/** A preset, or a range the user typed. */
export const RANGE_CHOICES = [...RANGE_PRESETS, 'custom'] as const
export type RangeChoice = (typeof RANGE_CHOICES)[number]

/** The length of one step on the time axis. */
export const GRANULARITIES = ['hour', 'day', 'week', 'month'] as const
export type Granularity = (typeof GRANULARITIES)[number]
/** 'auto' picks the step that fits the length of the range. */
export const STEP_CHOICES = ['auto', ...GRANULARITIES] as const
export type StepChoice = (typeof STEP_CHOICES)[number]

/** What a chart or a ranking measures. */
export const MEASURES = ['cost', 'tokens', 'requests'] as const
export type Measure = (typeof MEASURES)[number]

/** The highest monthly budget that can be set, in USD. */
export const MAX_BUDGET = 100_000
