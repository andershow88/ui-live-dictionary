import { searchPatterns, stem } from '@/features/search/search'
import { bundleOf } from '@/i18n/core'
import { PATTERNS } from '@/registry/patterns'
import type { AnyPattern } from '@/registry/types'
import type { DuplicateCheck, DuplicateMatch, Proposal } from './types'

/**
 * Decides whether a proposed pattern is already in the library. This is plain code on purpose: the model
 * suggests, but whether something is a duplicate must not depend on a model's judgement.
 *
 * Exact (the proposal is blocked): the same slug, or the same name as an existing pattern's name or one of its
 * other names, in English or German, ignoring case, punctuation, word order, plural endings and filler words
 * ("Magnetic Button Effect" is "Magnetic Button", "Drop-down Menu" is "Dropdown Menu"). The same holds
 * against requests that are already noted.
 *
 * Similar (shown to the user for comparison, who then decides): overlapping names, shared other names, the
 * best matches of the library search for the proposal's names and for each word of its name, and the patterns
 * the model named as closest.
 */
const FILLER = new Set(['effect', 'effects', 'pattern', 'patterns', 'animation', 'animations', 'interaction', 'interactions', 'component', 'components', 'ui', 'ux', 'the', 'a', 'an', 'of', 'for', 'with', 'and', 'on', 'in', 'to'])

/** The words of a name that carry meaning, as written (all of them if it has no others). */
function meaningful(name: string): string[] {
  const all = name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
  const kept = all.filter((word) => !FILLER.has(word))
  return kept.length ? kept : all
}

const words = (name: string) => meaningful(name).map(stem)

/** Two spellings of a name: its words in any order, and its letters without spaces. Equal on either means the same name. */
export function nameKeys(name: string): string[] {
  const list = words(name)
  return list.length ? [[...list].sort().join(' '), list.join('')] : []
}

const sameName = (a: string, b: string) => {
  const keys = nameKeys(b)
  return nameKeys(a).some((key) => keys.includes(key))
}

function overlap(a: string, b: string): number {
  const left = new Set(words(a))
  const right = new Set(words(b))
  if (!left.size || !right.size) return 0
  let shared = 0
  for (const word of left) if (right.has(word)) shared++
  return shared / (left.size + right.size - shared)
}

interface Names {
  names: string[]
  others: string[]
}

/** A pattern's names in both languages (German only once its texts are loaded). */
function namesOf(pattern: AnyPattern): Names {
  const german = bundleOf('de')?.patterns[pattern.slug]
  return {
    names: [pattern.name, pattern.originalName, german?.name].filter((name): name is string => !!name),
    others: [...pattern.aliases, ...(german?.aliases ?? [])],
  }
}

export function checkDuplicate(
  proposal: Pick<Proposal, 'name' | 'slug' | 'aliases' | 'closest'>,
  requests: ReadonlyArray<{ slug: string; name: string }>,
  patterns: readonly AnyPattern[] = PATTERNS,
): DuplicateCheck {
  let exact: DuplicateMatch | null = null
  const scores = new Map<string, number>()
  const note = (slug: string, score: number) => scores.set(slug, Math.max(scores.get(slug) ?? 0, score))

  for (const pattern of patterns) {
    const { names, others } = namesOf(pattern)
    const match = (reason: DuplicateMatch['reason']): DuplicateMatch => ({ kind: 'pattern', slug: pattern.slug, name: pattern.name, reason })
    if (pattern.slug === proposal.slug) exact ??= match('slug')
    else if (names.some((name) => sameName(name, proposal.name))) exact ??= match('name')
    else if (others.some((name) => sameName(name, proposal.name)) || proposal.aliases.some((alias) => names.some((name) => sameName(name, alias)))) exact ??= match('alias')

    if (proposal.aliases.some((alias) => others.some((name) => sameName(name, alias)))) note(pattern.slug, 0.9)
    const shared = Math.max(...names.map((name) => overlap(name, proposal.name)))
    if (shared >= 0.5) note(pattern.slug, shared * 0.85)
  }

  const requested: DuplicateCheck['requested'] = []
  for (const request of requests) {
    if (request.slug === proposal.slug) exact ??= { kind: 'request', slug: request.slug, name: request.name, reason: 'slug' }
    else if (sameName(request.name, proposal.name)) exact ??= { kind: 'request', slug: request.slug, name: request.name, reason: 'name' }
    // Requests are few and have no descriptions to search: one shared word of two is enough to mention one.
    else if (overlap(request.name, proposal.name) >= 0.3) requested.push({ slug: request.slug, name: request.name })
  }

  // The library search finds what shares words in descriptions, tags and keywords, not only in names.
  const queries = [proposal.name, ...proposal.aliases.slice(0, 3)]
  queries.forEach((query, position) => {
    searchPatterns(patterns, query, { limit: position === 0 ? 3 : 2, language: 'en' }).forEach((found, rank) => note(found.item.slug, 0.4 - rank * 0.05 - position * 0.02))
  })
  // Each word on its own: "Date Stepper" should bring up the date patterns even when the search for the whole
  // name is taken up by matches for "step".
  for (const word of new Set(meaningful(proposal.name))) {
    if (word.length >= 4) searchPatterns(patterns, word, { limit: 2, language: 'en' }).forEach((found, rank) => note(found.item.slug, 0.32 - rank * 0.06))
  }
  const known = new Set(patterns.map((pattern) => pattern.slug))
  for (const slug of proposal.closest) if (known.has(slug)) note(slug, 0.45)

  const similar = [...scores.entries()]
    .filter(([slug]) => slug !== exact?.slug)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .map(([slug]) => slug)
  return { exact, similar, requested }
}

/** `Segmented Date Field` → `segmented-date-field`. */
export function slugOf(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
    .replace(/-+$/g, '')
}
