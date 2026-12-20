import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { loadLanguage, translatorFor } from '@/i18n'
import { activateLanguage } from '@/i18n/language'
import { getCategory } from '@/registry/categories'
import { PATTERNS } from '@/registry/patterns'
import type { AnyPattern } from '@/registry/types'
import { EMPTY_FILTERS } from '@/stores/filters'
import type { SortKey } from '@/stores/settings'
import { computeResults } from './results'

const library = { favorites: {}, recent: [], collections: [], statuses: {}, viewCounts: {} }
const sorted = (patterns: readonly AnyPattern[], sort: SortKey) =>
  computeResults(patterns, { scope: { kind: 'all' }, query: '', filters: EMPTY_FILTERS, sort, library }).map((result) => result.pattern)
const firstCategory = (pattern: AnyPattern) => getCategory(pattern.categories[0])!.label

describe('library sorting', () => {
  beforeAll(() => loadLanguage('de'))
  afterEach(() => activateLanguage('en'))

  it('keeps the English order of names and categories', () => {
    const byName = [...PATTERNS].sort((a, b) => a.name.localeCompare(b.name))
    expect(sorted(PATTERNS, 'name-asc').map((p) => p.slug)).toEqual(byName.map((p) => p.slug))
    expect(sorted(PATTERNS, 'name-desc').map((p) => p.slug)).toEqual(byName.reverse().map((p) => p.slug))
    const byCategory = [...PATTERNS].sort((a, b) => firstCategory(a).localeCompare(firstCategory(b)) || a.number - b.number)
    expect(sorted(PATTERNS, 'category').map((p) => p.slug)).toEqual(byCategory.map((p) => p.slug))
  })

  it('sorts by the names and category labels as they read in German', () => {
    activateLanguage('de')
    const t = translatorFor('de')
    // Ä sorts with A in German (after "Ab", before "B"); a code-unit comparison would put it last.
    const named = ['Bühne', 'Ärmel', 'Abend'].map((name, index) => ({ ...PATTERNS[index], name, language: 'de' as const }))
    expect(sorted(named, 'name-asc').map((p) => p.name)).toEqual(['Abend', 'Ärmel', 'Bühne'])

    const byCategory = sorted(PATTERNS, 'category')
    const labels = byCategory.map((p) => t(firstCategory(p)))
    expect(labels).not.toEqual(byCategory.map(firstCategory))
    for (let i = 1; i < labels.length; i++) expect(labels[i - 1].localeCompare(labels[i], 'de'), `${labels[i - 1]} → ${labels[i]}`).toBeLessThanOrEqual(0)
  })
})
