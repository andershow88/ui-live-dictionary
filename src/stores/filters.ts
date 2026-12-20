import { CATEGORY_IDS } from '@/registry/categories'
import type { CategoryId } from '@/registry/categories'
import { DIFFICULTIES, ENVIRONMENTS, MOTION_TYPES, PATTERN_TYPES, PERSONAL_STATUSES, PLATFORMS, TRIGGERS } from '@/registry/taxonomy'
import type { Difficulty, Environment, MotionType, PatternType, PersonalStatus, Platform, Trigger } from '@/registry/taxonomy'
import { asStringArray, isRecord } from '@/lib/storage'
import { msg } from '@/i18n/core'

export type SupportFilter = 'manual' | 'playback' | 'comparison' | 'reduced-motion' | 'step-through'

export const SUPPORT_FILTERS: Record<SupportFilter, string> = {
  manual: msg('Manual Interaction'),
  playback: msg('Automatic Playback'),
  comparison: msg('Comparison Mode'),
  'reduced-motion': msg('Reduced-Motion Alternative'),
  'step-through': msg('Step Through'),
}

export interface LibraryFilters {
  categories: CategoryId[]
  types: PatternType[]
  triggers: Trigger[]
  motion: MotionType[]
  difficulty: Difficulty[]
  platforms: Platform[]
  environments: Environment[]
  statuses: PersonalStatus[]
  collections: string[]
  supports: SupportFilter[]
  favoritesOnly: boolean
}

export const EMPTY_FILTERS: LibraryFilters = {
  categories: [],
  types: [],
  triggers: [],
  motion: [],
  difficulty: [],
  platforms: [],
  environments: [],
  statuses: [],
  collections: [],
  supports: [],
  favoritesOnly: false,
}

export type FilterDimension = Exclude<keyof LibraryFilters, 'favoritesOnly'>

/** Labels (of the dimensions and their options) are English source texts, translated where shown: `t(dimension.label)`. */
export const FILTER_DIMENSIONS: Array<{ key: FilterDimension; label: string; param: string; options: () => Array<{ value: string; label: string }> }> = [
  { key: 'types', label: msg('Pattern Type'), param: 'type', options: () => entries(PATTERN_TYPES) },
  { key: 'triggers', label: msg('Trigger'), param: 'trigger', options: () => entries(TRIGGERS) },
  { key: 'motion', label: msg('Motion Type'), param: 'motion', options: () => entries(MOTION_TYPES) },
  { key: 'difficulty', label: msg('Difficulty'), param: 'difficulty', options: () => entries(DIFFICULTIES) },
  { key: 'platforms', label: msg('Platform'), param: 'platform', options: () => entries(PLATFORMS) },
  { key: 'environments', label: msg('Implementation'), param: 'tech', options: () => entries(ENVIRONMENTS) },
  { key: 'statuses', label: msg('Personal Status'), param: 'status', options: () => entries(PERSONAL_STATUSES) },
  { key: 'supports', label: msg('Capabilities'), param: 'supports', options: () => entries(SUPPORT_FILTERS) },
]

function entries(record: Record<string, string>) {
  return Object.entries(record).map(([value, label]) => ({ value, label }))
}

function pick<T extends string>(raw: unknown, allowed: readonly string[]): T[] {
  return asStringArray(raw).filter((value) => allowed.includes(value)) as T[]
}

export function sanitizeFilters(raw: unknown): LibraryFilters {
  const s = isRecord(raw) ? raw : {}
  return {
    categories: pick<CategoryId>(s.categories, CATEGORY_IDS),
    types: pick<PatternType>(s.types, Object.keys(PATTERN_TYPES)),
    triggers: pick<Trigger>(s.triggers, Object.keys(TRIGGERS)),
    motion: pick<MotionType>(s.motion, Object.keys(MOTION_TYPES)),
    difficulty: pick<Difficulty>(s.difficulty, Object.keys(DIFFICULTIES)),
    platforms: pick<Platform>(s.platforms, Object.keys(PLATFORMS)),
    environments: pick<Environment>(s.environments, Object.keys(ENVIRONMENTS)),
    statuses: pick<PersonalStatus>(s.statuses, Object.keys(PERSONAL_STATUSES)),
    collections: asStringArray(s.collections).slice(0, 50),
    supports: pick<SupportFilter>(s.supports, Object.keys(SUPPORT_FILTERS)),
    favoritesOnly: s.favoritesOnly === true,
  }
}

export function countActiveFilters(filters: LibraryFilters): number {
  let count = filters.favoritesOnly ? 1 : 0
  for (const dimension of FILTER_DIMENSIONS) count += filters[dimension.key].length
  count += filters.categories.length + filters.collections.length
  return count
}

/** Filters ↔ URL query string (spec §28: preserve search and filter state). */
export function filtersToSearch(filters: LibraryFilters, query: string, sort: string | null): URLSearchParams {
  const params = new URLSearchParams()
  if (query.trim()) params.set('q', query.trim())
  if (filters.categories.length) params.set('category', filters.categories.join(','))
  for (const dimension of FILTER_DIMENSIONS) {
    const values = filters[dimension.key]
    if (values.length) params.set(dimension.param, values.join(','))
  }
  if (filters.collections.length) params.set('collection', filters.collections.join(','))
  if (filters.favoritesOnly) params.set('favorites', '1')
  if (sort) params.set('sort', sort)
  return params
}

export function filtersFromSearch(params: URLSearchParams): { filters: LibraryFilters; query: string; sort: string | null } {
  const split = (key: string) => (params.get(key) ?? '').split(',').filter(Boolean)
  const raw: Record<string, unknown> = { categories: split('category'), collections: split('collection'), favoritesOnly: params.get('favorites') === '1' }
  for (const dimension of FILTER_DIMENSIONS) raw[dimension.key] = split(dimension.param)
  return { filters: sanitizeFilters(raw), query: params.get('q') ?? '', sort: params.get('sort') }
}
