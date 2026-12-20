import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_PREFIX } from '@/lib/storage'
import { DEFAULT_PREFERENCES, clampBudget, clampWebSearchMax, useAssistantPreferences } from './preferences'
import { LIMITS } from './protocol'
import { MAX_BUDGET } from './statistics/options'

const KEY = `${STORAGE_PREFIX}assistant`
const stored = () => JSON.parse(localStorage.getItem(KEY) ?? 'null') as { state: Record<string, unknown>; version: number } | null
/** What the store holds after reading `state` from storage. */
async function read(state: unknown) {
  localStorage.setItem(KEY, JSON.stringify({ state, version: 1 }))
  await useAssistantPreferences.persist.rehydrate()
  return useAssistantPreferences.getState()
}

describe('assistant preferences', () => {
  beforeEach(() => {
    localStorage.clear()
    useAssistantPreferences.setState({ ...DEFAULT_PREFERENCES })
  })
  afterEach(() => localStorage.clear())

  it('starts with the last 30 days, a step that fits, and no budget', () => {
    expect(DEFAULT_PREFERENCES).toMatchObject({ statisticsRange: '30d', statisticsFrom: '', statisticsTo: '', statisticsStep: 'auto', budget: 0 })
  })

  it('keeps a budget in whole cents within what can be set', () => {
    expect(clampBudget(20)).toBe(20)
    expect(clampBudget(12.345)).toBe(12.35)
    expect(clampBudget(0.004)).toBe(0)
    expect(clampBudget(MAX_BUDGET + 1)).toBe(MAX_BUDGET)
    for (const nothing of [0, -5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) expect(clampBudget(nothing)).toBe(0)
  })

  it('keeps the number of searches a whole number the server accepts', () => {
    expect(clampWebSearchMax(3.4)).toBe(3)
    expect(clampWebSearchMax(0)).toBe(DEFAULT_PREFERENCES.webSearchMax)
    expect(clampWebSearchMax(-2)).toBe(1)
    expect(clampWebSearchMax(1e6)).toBe(LIMITS.webSearchMaxUses)
  })

  it('remembers what the statistics page was set to', () => {
    useAssistantPreferences.getState().set({ statisticsRange: 'custom', statisticsFrom: '2026-12-01', statisticsTo: '2026-12-07', statisticsStep: 'week', budget: 25 })
    expect(stored()?.state).toMatchObject({ statisticsRange: 'custom', statisticsFrom: '2026-12-01', statisticsTo: '2026-12-07', statisticsStep: 'week', budget: 25 })
  })

  it('reads the statistics choices back', async () => {
    expect(await read({ statisticsRange: 'year', statisticsFrom: '2026-01-01', statisticsTo: '2026-03-31', statisticsStep: 'month', budget: 40 })).toMatchObject({
      statisticsRange: 'year',
      statisticsFrom: '2026-01-01',
      statisticsTo: '2026-03-31',
      statisticsStep: 'month',
      budget: 40,
    })
  })

  it('replaces what it cannot read by the defaults, one value at a time', async () => {
    const state = await read({ model: 'claude-opus-5-5', statisticsRange: 'decade', statisticsFrom: '1.12.2026', statisticsTo: 20261207, statisticsStep: 'minute', budget: 'a lot' })
    expect(state).toMatchObject({ model: 'claude-opus-5-5', statisticsRange: '30d', statisticsFrom: '', statisticsTo: '', statisticsStep: 'auto', budget: 0 })
    expect((await read({ budget: -3 })).budget).toBe(0)
    expect((await read({ budget: 1e9 })).budget).toBe(MAX_BUDGET)
    expect((await read({ budget: 9.999 })).budget).toBe(10)
    for (const broken of [null, 'text', 7, []]) expect(await read(broken)).toMatchObject(DEFAULT_PREFERENCES)
  })

  it('never writes more than its own values', () => {
    useAssistantPreferences.setState({ budget: 5, somethingElse: 'x' } as never)
    expect(Object.keys(stored()!.state).sort()).toEqual(Object.keys(DEFAULT_PREFERENCES).sort())
  })

  it('resets the settings of the assistant and keeps what belongs to the statistics page', () => {
    const { set, reset } = useAssistantPreferences.getState()
    set({ model: 'claude-sonnet-5-5', effort: 'low', webSearch: true, showThinking: false, listOpen: false, statisticsRange: 'custom', statisticsFrom: '2026-11-01', statisticsTo: '2026-11-30', statisticsStep: 'day', budget: 15 })
    reset()
    expect(useAssistantPreferences.getState()).toMatchObject({
      model: DEFAULT_PREFERENCES.model,
      effort: DEFAULT_PREFERENCES.effort,
      webSearch: DEFAULT_PREFERENCES.webSearch,
      showThinking: DEFAULT_PREFERENCES.showThinking,
      // Chosen elsewhere than on the settings page:
      listOpen: false,
      statisticsRange: 'custom',
      statisticsFrom: '2026-11-01',
      statisticsTo: '2026-11-30',
      statisticsStep: 'day',
      budget: 15,
    })
  })
})
