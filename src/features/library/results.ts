import type { AnyPattern } from '@/registry/types'
import type { CategoryId } from '@/registry/categories'
import { getCategory } from '@/registry/categories'
import { DIFFICULTY_ORDER } from '@/registry/taxonomy'
import type { LibraryData } from '@/stores/library'
import type { LibraryFilters, SupportFilter } from '@/stores/filters'
import type { SortKey } from '@/stores/settings'
import { searchPatterns } from '@/features/search/search'
import { compareText, translate, type Language } from '@/i18n'
import type { SearchField } from '@/features/search/search'

export type LibraryScope =
  | { kind: 'all' }
  | { kind: 'category'; id: CategoryId }
  | { kind: 'favorites' }
  | { kind: 'recent' }
  | { kind: 'collection'; id: string }

export interface LibraryResult {
  pattern: AnyPattern
  score: number
  matchedField: SearchField | null
  matchedText: string
}

const SUPPORT_CHECKS: Record<SupportFilter, (p: AnyPattern) => boolean> = {
  manual: (p) => p.supports.manual,
  playback: (p) => p.supports.playback,
  comparison: (p) => p.supports.comparison,
  'reduced-motion': (p) => p.supports.reducedMotionAlternative,
  'step-through': (p) => p.supports.stepThrough,
}

function anyOf<T>(selected: T[], values: T[]) {
  return selected.length === 0 || selected.some((value) => values.includes(value))
}

export function scopePatterns(patterns: readonly AnyPattern[], scope: LibraryScope, library: Pick<LibraryData, 'favorites' | 'recent' | 'collections'>): AnyPattern[] {
  switch (scope.kind) {
    case 'all':
      return [...patterns]
    case 'category':
      return patterns.filter((p) => p.categories.includes(scope.id))
    case 'favorites':
      return patterns.filter((p) => library.favorites[p.slug] !== undefined)
    case 'recent': {
      const bySlug = new Map(patterns.map((p) => [p.slug, p]))
      return library.recent.map((entry) => bySlug.get(entry.slug)).filter((p): p is AnyPattern => !!p)
    }
    case 'collection': {
      const collection = library.collections.find((c) => c.id === scope.id)
      if (!collection) return []
      const bySlug = new Map(patterns.map((p) => [p.slug, p]))
      return collection.slugs.map((slug) => bySlug.get(slug)).filter((p): p is AnyPattern => !!p)
    }
  }
}

export function applyFilters(patterns: AnyPattern[], filters: LibraryFilters, library: Pick<LibraryData, 'favorites' | 'statuses' | 'collections'>) {
  return patterns.filter((p) => {
    const c = p.classification
    if (!anyOf(filters.categories, p.categories)) return false
    if (!anyOf(filters.types, c.types)) return false
    if (!anyOf(filters.triggers, c.triggers)) return false
    if (!anyOf(filters.motion, c.motion)) return false
    if (!anyOf(filters.platforms, c.platforms)) return false
    if (!anyOf(filters.environments, c.environments)) return false
    if (filters.difficulty.length && !filters.difficulty.includes(p.difficulty)) return false
    if (filters.statuses.length) {
      const status = library.statuses[p.slug]
      if (!status || !filters.statuses.includes(status)) return false
    }
    if (filters.collections.length) {
      const inCollection = library.collections.some((col) => filters.collections.includes(col.id) && col.slugs.includes(p.slug))
      if (!inCollection) return false
    }
    if (filters.supports.length && !filters.supports.every((s) => SUPPORT_CHECKS[s](p))) return false
    if (filters.favoritesOnly && library.favorites[p.slug] === undefined) return false
    return true
  })
}

export function sortPatterns(
  results: LibraryResult[],
  sort: SortKey | 'relevance',
  library: Pick<LibraryData, 'favorites' | 'recent' | 'viewCounts'>,
  scope: LibraryScope,
): LibraryResult[] {
  const list = [...results]
  const byNumber = (a: LibraryResult, b: LibraryResult) => a.pattern.number - b.pattern.number
  const recentIndex = new Map(library.recent.map((entry, index) => [entry.slug, index]))
  switch (sort) {
    case 'relevance':
      return list.sort((a, b) => b.score - a.score || byNumber(a, b))
    case 'name-asc':
      return list.sort((a, b) => compareText(a.pattern.name, b.pattern.name))
    case 'name-desc':
      return list.sort((a, b) => compareText(b.pattern.name, a.pattern.name))
    case 'recently-viewed':
      return list.sort((a, b) => (recentIndex.get(a.pattern.slug) ?? 1e6) - (recentIndex.get(b.pattern.slug) ?? 1e6) || byNumber(a, b))
    case 'recently-added':
      return list.sort((a, b) => b.pattern.addedAt.localeCompare(a.pattern.addedAt) || b.pattern.number - a.pattern.number)
    case 'recently-updated':
      return list.sort((a, b) => b.pattern.updatedAt.localeCompare(a.pattern.updatedAt) || byNumber(a, b))
    case 'most-viewed':
      return list.sort((a, b) => (library.viewCounts[b.pattern.slug] ?? 0) - (library.viewCounts[a.pattern.slug] ?? 0) || byNumber(a, b))
    case 'difficulty':
      return list.sort((a, b) => DIFFICULTY_ORDER.indexOf(a.pattern.difficulty) - DIFFICULTY_ORDER.indexOf(b.pattern.difficulty) || byNumber(a, b))
    case 'category': {
      // By the label as it is shown, in the application language.
      const label = (result: LibraryResult) => {
        const category = getCategory(result.pattern.categories[0])
        return category ? translate(category.label) : ''
      }
      return list.sort((a, b) => compareText(label(a), label(b)) || byNumber(a, b))
    }
    case 'favorites-first':
      return list.sort((a, b) => Number(library.favorites[b.pattern.slug] !== undefined) - Number(library.favorites[a.pattern.slug] !== undefined) || byNumber(a, b))
    case 'default':
    default:
      // Recently viewed and collections keep their own order by default.
      if (scope.kind === 'recent' || scope.kind === 'collection') return list
      return list.sort(byNumber)
  }
}

export function computeResults(
  patterns: readonly AnyPattern[],
  options: {
    scope: LibraryScope
    query: string
    filters: LibraryFilters
    sort: SortKey | 'relevance'
    library: Pick<LibraryData, 'favorites' | 'recent' | 'collections' | 'statuses' | 'viewCounts'>
    /** The language to search in (the application language); by default the language of `patterns`. */
    language?: Language
  },
): LibraryResult[] {
  const scoped = applyFilters(scopePatterns(patterns, options.scope, options.library), options.filters, options.library)
  const query = options.query.trim()
  let results: LibraryResult[]
  if (query) {
    const matches = searchPatterns(patterns, query, { language: options.language })
    const allowed = new Set(scoped.map((p) => p.slug))
    results = matches
      .filter((m) => allowed.has(m.item.slug))
      .map((m) => ({ pattern: m.item, score: m.score, matchedField: m.matchedField, matchedText: m.matchedText }))
  } else {
    results = scoped.map((pattern) => ({ pattern, score: 0, matchedField: null, matchedText: '' }))
  }
  return sortPatterns(results, query && options.sort === 'default' ? 'relevance' : options.sort, options.library, options.scope)
}
