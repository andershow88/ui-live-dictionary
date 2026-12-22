import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_PREFIX, asBoolean, asEnum, asNumber, followOtherWindows, isRecord, safeStorage } from '@/lib/storage'
import { DEFAULT_EFFORT, DEFAULT_MODEL, DEFAULT_WEB_SEARCH_MAX, EFFORTS, LIMITS, isModelId, type Effort } from './protocol'
import { MAX_BUDGET, RANGE_CHOICES, STEP_CHOICES, type RangeChoice, type StepChoice } from './statistics/options'
import type { AnswerLanguage } from './types'

export const ANSWER_LANGUAGES = ['auto', 'en', 'de'] as const satisfies readonly AnswerLanguage[]

/** A whole number of searches within what the server accepts. */
export const clampWebSearchMax = (value: number): number => Math.min(LIMITS.webSearchMaxUses, Math.max(1, Math.round(value) || DEFAULT_WEB_SEARCH_MAX))

/**
 * How the assistant answers. The same values are set in the composer and in Settings → AI assistant: there is
 * one set, not a default and an override.
 */
export interface AssistantPreferences {
  /**
   * The id of the chosen model. The list of models can change after the choice (and is not known yet when this is
   * read), so what is asked is the entry the id stands for: `resolveModel` in protocol.ts.
   */
  model: string
  /** Thinking depth: how much the model reasons before and while it answers. */
  effort: Effort
  /** The language of the answers: the one the user writes in ('auto'), or always the same one. */
  answerLanguage: AnswerLanguage
  /** Let the model search the web (billed per search). */
  webSearch: boolean
  /** The most searches the model may run in one request. A conversation keeps the limit it started with. */
  webSearchMax: number
  /** Show summaries of the model's reasoning above an answer. */
  showThinking: boolean
  /** Let the API retry on another model when a safety filter declines a request. */
  fallback: boolean
  /** The list of conversations next to the thread is open. */
  listOpen: boolean
  /** Statistics: the range last chosen. 'custom' is the range from `statisticsFrom` to `statisticsTo` (ISO dates). */
  statisticsRange: RangeChoice
  statisticsFrom: string
  statisticsTo: string
  /** Statistics: the length of a step on the time axis. */
  statisticsStep: StepChoice
  /** What the assistant may cost per month, in USD: the statistics compare the month with it. 0: no budget. It never stops a request. */
  budget: number
}

export const DEFAULT_PREFERENCES: AssistantPreferences = {
  model: DEFAULT_MODEL,
  effort: DEFAULT_EFFORT,
  answerLanguage: 'auto',
  webSearch: false,
  webSearchMax: DEFAULT_WEB_SEARCH_MAX,
  showThinking: true,
  fallback: true,
  listOpen: true,
  statisticsRange: '30d',
  statisticsFrom: '',
  statisticsTo: '',
  statisticsStep: 'auto',
  budget: 0,
}

/** A budget within what can be set, in whole cents. */
export const clampBudget = (value: number): number => (Number.isFinite(value) && value > 0 ? Math.min(MAX_BUDGET, Math.round(value * 100) / 100) : 0)

const isoDate = (value: unknown): string => (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '')

/** What a persisted or imported value becomes: unknown values fall back to the default, numbers are clamped. */
export function sanitize(state: unknown): AssistantPreferences {
  const s = isRecord(state) ? state : {}
  const d = DEFAULT_PREFERENCES
  return {
    model: isModelId(s.model) ? s.model : d.model,
    effort: asEnum(s.effort, EFFORTS, d.effort),
    answerLanguage: asEnum(s.answerLanguage, ANSWER_LANGUAGES, d.answerLanguage),
    webSearch: asBoolean(s.webSearch, d.webSearch),
    webSearchMax: clampWebSearchMax(asNumber(s.webSearchMax, d.webSearchMax)),
    showThinking: asBoolean(s.showThinking, d.showThinking),
    fallback: asBoolean(s.fallback, d.fallback),
    listOpen: asBoolean(s.listOpen, d.listOpen),
    statisticsRange: asEnum(s.statisticsRange, RANGE_CHOICES, d.statisticsRange),
    statisticsFrom: isoDate(s.statisticsFrom),
    statisticsTo: isoDate(s.statisticsTo),
    statisticsStep: asEnum(s.statisticsStep, STEP_CHOICES, d.statisticsStep),
    budget: clampBudget(asNumber(s.budget, d.budget)),
  }
}

interface Actions {
  set: (change: Partial<AssistantPreferences>) => void
  reset: () => void
}

export const useAssistantPreferences = create<AssistantPreferences & Actions>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      set: (change) => set(change),
      // Back to the defaults of the settings page. What is chosen elsewhere (the open list, the statistics page and its budget) stays.
      reset: () =>
        set((state) => ({
          ...DEFAULT_PREFERENCES,
          listOpen: state.listOpen,
          statisticsRange: state.statisticsRange,
          statisticsFrom: state.statisticsFrom,
          statisticsTo: state.statisticsTo,
          statisticsStep: state.statisticsStep,
          budget: state.budget,
        })),
    }),
    {
      name: `${STORAGE_PREFIX}assistant`,
      version: 1,
      storage: safeStorage(sanitize),
      partialize: (state) => sanitize(state),
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
    },
  ),
)

followOtherWindows(useAssistantPreferences)
