import type { AnyPattern, PatternDefinition, PatternConfig } from './types'
import type { CategoryId } from './categories'
import { CATEGORIES } from './categories'

/**
 * Pattern registry. Every folder in src/patterns/ with an index.ts that default-exports a
 * definePattern(...) result is discovered automatically — no other file needs to change when a
 * pattern is added. The registry feeds the library, sidebar counts, search, command palette,
 * favorites, collections, inspector, related patterns and direct URLs.
 */
const modules = import.meta.glob<{ default: PatternDefinition<PatternConfig> }>('../patterns/*/index.ts', { eager: true })

function load(): AnyPattern[] {
  const list: AnyPattern[] = []
  for (const [path, module] of Object.entries(modules)) {
    const definition = module.default
    if (!definition || typeof definition !== 'object') {
      console.warn(`[registry] ${path} has no default export`)
      continue
    }
    list.push(definition)
  }
  return list.sort((a, b) => a.number - b.number)
}

export const PATTERNS: readonly AnyPattern[] = load()

const bySlug = new Map(PATTERNS.map((pattern) => [pattern.slug, pattern]))

export function getPattern(slug: string | undefined): AnyPattern | undefined {
  return slug ? bySlug.get(slug) : undefined
}

export function patternsInCategory(categoryId: CategoryId): AnyPattern[] {
  return PATTERNS.filter((pattern) => pattern.categories.includes(categoryId))
}

export function categoryCounts(): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const category of CATEGORIES) counts[category.id] = 0
  for (const pattern of PATTERNS) for (const id of pattern.categories) counts[id] = (counts[id] ?? 0) + 1
  return counts
}

/** Categories that contain at least one pattern (empty categories are never shown). */
export function visibleCategories() {
  const counts = categoryCounts()
  return CATEGORIES.filter((category) => (counts[category.id] ?? 0) > 0)
}
