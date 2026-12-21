import { describe, expect, it } from 'vitest'
import { PATTERNS } from '@/registry/patterns'
import { editDistance, highlightSegments, normalize, searchPatterns, stem } from './search'

const top = (query: string, n = 3) => searchPatterns(PATTERNS, query, { limit: n }).map((m) => m.id)

describe('search primitives', () => {
  it('normalizes punctuation, case, apostrophes and diacritics', () => {
    expect(normalize("Fitts's Law")).toBe('fittss law')
    expect(normalize('Hick–Hyman Law')).toBe('hick hyman law')
    expect(normalize('clip-path')).toBe('clip path')
    expect(normalize('Crème Brûlée')).toBe('creme brulee')
  })
  it('stems common suffixes', () => {
    expect(stem('rolling')).toBe(stem('roll'))
    expect(stem('follows')).toBe(stem('follow'))
    expect(stem('dragging')).toBe(stem('drag'))
  })
  it('computes edit distance with transpositions', () => {
    expect(editDistance('magnetic', 'magentic')).toBe(1)
    expect(editDistance('collapse', 'collapase')).toBe(1)
    expect(editDistance('abc', 'xyz', 1)).toBeGreaterThan(1)
  })

  it('keeps edit distances exact when its reused rows grow and shrink', () => {
    const long = 'a'.repeat(90)
    expect(editDistance(long, `${long}b`)).toBe(1)
    expect(editDistance(`${long}bc`, `${long}cb`)).toBe(1)
    // Shorter words after a long pair must not see stale values from the larger rows.
    expect(editDistance('magnetic', 'magentic')).toBe(1)
    expect(editDistance('ab', 'ba')).toBe(1)
    expect(editDistance('kitten', 'sitting', 3)).toBe(3)
    expect(editDistance('', 'ab')).toBe(2)
    expect(editDistance('same', 'same')).toBe(0)
  })
  it('highlights matching words', () => {
    const segments = highlightSegments('Magnetic Button', 'magnet')
    expect(segments.some((s) => s.match && s.text.toLowerCase() === 'magnet')).toBe(true)
  })
})

describe('spec §12 / §41C search queries', () => {
  const cases: Array<[string, string]> = [
    ['magnetic', 'magnetic-button'],
    ['button follows mouse', 'magnetic-button'],
    ['numbers rolling', 'odometer'],
    ['number counter', 'odometer'],
    ['rolling digits', 'odometer'],
    ['expand card into page', 'shared-element-transition'],
    ['expandable card', 'shared-element-transition'],
    ['delete animation', 'list-item-removal'],
    ['delete collapase', 'list-item-removal'],
    ['delete collapse', 'list-item-removal'],
    ['dark mode circle', 'circular-theme-reveal'],
    ['dark mode wipe', 'circular-theme-reveal'],
    ['text decode', 'text-scramble'],
    ['tap pill glide', 'sliding-indicator'],
    ['cursor light', 'pointer-spotlight'],
    ['swipe', 'swipe-actions'],
    ['loading skeleton', 'skeleton-to-content'],
    ['Fitts', 'fitts-law'],
    ['Hicks Law', 'hick-hyman-law'],
    ['Doherty', 'doherty-threshold'],
    ['hover', 'hover-feedback'],
  ]
  it.each(cases)('“%s” returns %s among the top results', (query, slug) => {
    expect(top(query)).toContain(slug)
  })

  it('“clip-path” returns reveal and masking techniques', () => {
    const results = searchPatterns(PATTERNS, 'clip-path').map((m) => m.id)
    expect(results).toContain('mask-reveal')
    expect(results).toContain('circular-theme-reveal')
  })

  it('“spring” returns patterns that use spring-based motion', () => {
    const results = searchPatterns(PATTERNS, 'spring').map((m) => m.id)
    const springPatterns = PATTERNS.filter((p) => p.classification.motion.includes('spring')).map((p) => p.slug)
    expect(springPatterns.length).toBeGreaterThan(3)
    for (const slug of springPatterns) expect(results).toContain(slug)
  })

  it('tolerates typos', () => {
    expect(top('magentic button')).toContain('magnetic-button')
    expect(top('odometr')).toContain('odometer')
  })

  // Every name of every pattern: some seconds, and more while other test files run beside it.
  it('finds every pattern by its original supplied name and by every alias', { timeout: 60_000 }, () => {
    for (const pattern of PATTERNS) {
      if (pattern.originalName) expect(top(pattern.originalName, 5), `original name “${pattern.originalName}”`).toContain(pattern.slug)
      for (const alias of pattern.aliases) expect(top(alias, 6), `alias “${alias}” of ${pattern.slug}`).toContain(pattern.slug)
    }
  })

  it('returns nothing for gibberish', () => {
    expect(searchPatterns(PATTERNS, 'qwxzv kjhgf')).toHaveLength(0)
  })
})
