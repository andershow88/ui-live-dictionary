import { beforeAll, describe, expect, it } from 'vitest'
import { loadLanguage } from '@/i18n'
import { bundleOf } from '@/i18n/core'
import { PATTERNS, getPattern } from '@/registry/patterns'
import { checkDuplicate, nameKeys, slugOf } from './duplicates'

/**
 * A test that asks about every name of every pattern takes as long as the library is large (some seconds), and
 * longer while the other test files run beside it: it gets more time than the few seconds of an ordinary test.
 */
const WHOLE_LIBRARY = { timeout: 60_000 }

const proposal = (name: string, extra: { slug?: string; aliases?: string[]; closest?: string[] } = {}) => ({ name, slug: extra.slug ?? slugOf(name), aliases: extra.aliases ?? [], closest: extra.closest ?? [] })

describe('checkDuplicate against the library', () => {
  it('finds the same slug', () => {
    expect(checkDuplicate(proposal('Something Else Entirely', { slug: 'tooltip' }), []).exact).toEqual({ kind: 'pattern', slug: 'tooltip', name: 'Tooltip', reason: 'slug' })
  })

  it('finds the same name however it is written', () => {
    for (const [name, slug] of [
      ['tooltip', 'tooltip'],
      ['Tool-Tip', 'tooltip'],
      ['Tooltip Pattern', 'tooltip'],
      ['The Tooltips', 'tooltip'],
      ['Magnetic Button Effect', 'magnetic-button'],
      ['Button, Magnetic', 'magnetic-button'],
      ['Drop-down Menu', 'dropdown-menu'],
      ['DATE RANGE PICKER', 'date-range-picker'],
    ] as const) {
      expect(checkDuplicate(proposal(name, { slug: 'a-new-slug' }), []).exact, name).toMatchObject({ kind: 'pattern', slug, reason: 'name' })
    }
  })

  it('finds a name that is one of a pattern’s other names, for every pattern', WHOLE_LIBRARY, () => {
    // Other names are not unique across the library (two patterns can share a loose synonym), so the check
    // only has to find *a* pattern for each of them.
    for (const pattern of PATTERNS) {
      for (const alias of pattern.aliases) {
        expect(checkDuplicate(proposal(alias, { slug: 'a-new-slug' }), []).exact, `${pattern.slug}: ${alias}`).not.toBeNull()
      }
    }
  })

  it('finds every pattern by its own name and slug', WHOLE_LIBRARY, () => {
    for (const pattern of PATTERNS) {
      expect(checkDuplicate(proposal(pattern.name, { slug: 'a-new-slug' }), []).exact?.kind, pattern.name).toBe('pattern')
      expect(checkDuplicate(proposal('Zyx Qwv', { slug: pattern.slug }), []).exact).toMatchObject({ slug: pattern.slug, reason: 'slug' })
    }
  })

  it('finds a proposal whose other name is an existing pattern', () => {
    expect(checkDuplicate(proposal('Hint Bubble', { aliases: ['Tooltip'] }), []).exact).toMatchObject({ slug: 'tooltip', reason: 'alias' })
  })

  it('lets a new pattern through and lists what to compare it with', () => {
    const check = checkDuplicate(proposal('Zyx Orbit Dial', { closest: ['range-slider', 'not-a-pattern'] }), [])
    expect(check.exact).toBeNull()
    expect(check.similar).toContain('range-slider')
    expect(check.similar).not.toContain('not-a-pattern')
    expect(check.similar.length).toBeLessThanOrEqual(4)
    expect(check.similar.every((slug) => getPattern(slug))).toBe(true)
  })

  it('lists patterns with an overlapping name as similar, not as the same', () => {
    // Invented names on purpose: an example that names a plausible pattern stops being one when it is added.
    const check = checkDuplicate(proposal('Tooltip Carousel Zyx'), [])
    expect(check.exact).toBeNull()
    expect(check.similar).toContain('tooltip')
  })

  it('never lists the exact match among the similar ones', () => {
    const check = checkDuplicate(proposal('Tooltip', { closest: ['tooltip', 'popover'] }), [])
    expect(check.exact?.slug).toBe('tooltip')
    expect(check.similar).not.toContain('tooltip')
  })
})

describe('checkDuplicate against open requests', () => {
  // A request for something the library does not have (an invented name, see above).
  const requests = [{ slug: 'zyx-orbit-dial', name: 'Zyx Orbit Dial' }]

  it('finds the same slug or name', () => {
    expect(checkDuplicate(proposal('Circular Knob Qwv', { slug: 'zyx-orbit-dial' }), requests).exact).toEqual({ kind: 'request', slug: 'zyx-orbit-dial', name: 'Zyx Orbit Dial', reason: 'slug' })
    expect(checkDuplicate(proposal('Zyx-Orbit-Dial Component', { slug: 'another-slug' }), requests).exact).toEqual({ kind: 'request', slug: 'zyx-orbit-dial', name: 'Zyx Orbit Dial', reason: 'name' })
  })

  it('lists a request with a similar name for comparison', () => {
    const check = checkDuplicate(proposal('Zyx Orbit Stepper'), requests)
    expect(check.exact).toBeNull()
    expect(check.requested).toEqual(requests)
  })

  it('prefers a library pattern over a request', () => {
    expect(checkDuplicate(proposal('Tooltip'), [{ slug: 'tooltip', name: 'Tooltip' }]).exact?.kind).toBe('pattern')
  })
})

describe('checkDuplicate with the German names', () => {
  beforeAll(async () => {
    await loadLanguage('de')
  })

  it('finds a pattern by its German name and its German other names', WHOLE_LIBRARY, () => {
    const german = bundleOf('de')
    expect(german).toBeTruthy()
    let named = 0
    for (const pattern of PATTERNS) {
      const translation = german!.patterns[pattern.slug]
      for (const name of [translation?.name, ...(translation?.aliases ?? [])]) {
        if (!name) continue
        named++
        expect(checkDuplicate(proposal(name, { slug: 'a-new-slug' }), []).exact, `${pattern.slug}: ${name}`).not.toBeNull()
      }
    }
    expect(named).toBeGreaterThan(0)
  })
})

describe('names and slugs', () => {
  it('compares names without case, punctuation, word order, plural endings and filler words', () => {
    // Two spellings per name; names are the same when they agree on one of them.
    expect(nameKeys('Magnetic Button Effect')).toEqual(['button magnetic', 'magneticbutton'])
    expect(nameKeys('button, magnetic')[0]).toBe(nameKeys('Magnetic Button Effect')[0])
    expect(nameKeys('Drop-down Menus')).toContain(nameKeys('Dropdown Menu')[1])
    expect(nameKeys('')).toEqual([])
    // A name that consists only of filler words still compares by them.
    expect(nameKeys('The Effect')).not.toEqual([])
  })

  it('derives a slug from a name', () => {
    expect(slugOf('Segmented Date Field')).toBe('segmented-date-field')
    expect(slugOf('  Größe & Maß!  ')).toBe('grosse-and-mass')
    expect(slugOf('Café déjà vu')).toBe('cafe-deja-vu')
    expect(slugOf('x'.repeat(63) + ' yz')).toBe('x'.repeat(63))
    expect(slugOf('!!!')).toBe('')
  })
})
