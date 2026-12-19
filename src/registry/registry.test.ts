import { describe, expect, it } from 'vitest'
import { PATTERNS, getPattern, categoryCounts, visibleCategories } from './patterns'
import { CATEGORY_GROUPS, CATEGORY_IDS, groupOfCategory } from './categories'
import { DIFFICULTIES, ENVIRONMENTS, MOTION_TYPES, NAME_STATUSES, PATTERN_TYPES, PERFORMANCE_CLASSES, PLATFORMS, TRIGGERS } from './taxonomy'
import { sanitizeConfig, validateValue } from '@/engine/configuration/schema'
import { describePatternContract } from '@/tests/pattern-contract'

/** The 38 required entries of spec §11, in order. */
const REQUIRED = [
  'magnetic-button', 'hover-feedback', 'toggle-squash', 'press-and-hold', 'confirmation-pulse', 'liquid-heart',
  'pointer-spotlight', 'custom-cursor', 'tilt-card', 'velocity-tilt', 'circular-theme-reveal', 'odometer',
  'text-scramble', 'checkmark-draw', 'icon-crossfade', 'mask-reveal', 'shared-element-transition', 'staged-focus',
  'skeleton-to-content', 'button-to-progress', 'drag-lift', 'swipe-actions', 'list-item-removal',
  'rubber-band-overscroll', 'cover-flow', 'avatar-stack', 'toast-stack', 'sliding-indicator', 'origin-aware-menu',
  'dropdown-menu', 'expandable-search', 'scroll-reveal', 'sticky-navigation', 'smooth-scrolling', 'back-to-top',
  'fitts-law', 'hick-hyman-law', 'doherty-threshold',
]

describe('pattern registry', () => {
  it('contains all 38 required patterns in collection order', () => {
    expect(PATTERNS.slice(0, REQUIRED.length).map((p) => p.slug)).toEqual(REQUIRED)
    PATTERNS.forEach((pattern, index) => expect(pattern.number).toBe(index + 1))
  })

  it('has unique ids, slugs, numbers and names', () => {
    for (const key of ['id', 'slug', 'number', 'name'] as const) {
      const values = PATTERNS.map((p) => p[key])
      expect(new Set(values).size, key).toBe(values.length)
    }
    for (const pattern of PATTERNS) expect(pattern.id).toBe(pattern.slug)
  })

  it('uses kebab-case slugs', () => {
    for (const pattern of PATTERNS) expect(pattern.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('resolves every related pattern and never relates a pattern to itself', () => {
    for (const pattern of PATTERNS) {
      expect(pattern.relatedPatterns.length, pattern.slug).toBeGreaterThan(0)
      for (const related of pattern.relatedPatterns) {
        expect(getPattern(related.slug), `${pattern.slug} → ${related.slug}`).toBeDefined()
        expect(related.slug).not.toBe(pattern.slug)
        expect(related.reason.length).toBeGreaterThan(10)
      }
    }
  })

  it('uses only taxonomy values', () => {
    for (const p of PATTERNS) {
      expect(p.categories.length, p.slug).toBeGreaterThan(0)
      for (const c of p.categories) expect(CATEGORY_IDS).toContain(c)
      for (const v of p.classification.types) expect(Object.keys(PATTERN_TYPES)).toContain(v)
      for (const v of p.classification.triggers) expect(Object.keys(TRIGGERS)).toContain(v)
      for (const v of p.classification.motion) expect(Object.keys(MOTION_TYPES)).toContain(v)
      for (const v of p.classification.platforms) expect(Object.keys(PLATFORMS)).toContain(v)
      for (const v of p.classification.environments) expect(Object.keys(ENVIRONMENTS)).toContain(v)
      expect(Object.keys(PERFORMANCE_CLASSES)).toContain(p.classification.performance)
      expect(Object.keys(DIFFICULTIES)).toContain(p.difficulty)
      expect(Object.keys(NAME_STATUSES)).toContain(p.nameStatus)
    }
  })

  it('keeps the original supplied names (including the original spelling)', () => {
    expect(getPattern('list-item-removal')?.originalName).toBe('Delete collapase')
    expect(getPattern('circular-theme-reveal')?.originalName).toBe('Dark mode wipe')
    expect(getPattern('hick-hyman-law')?.originalName).toBe('Hicks Law')
    expect(getPattern('fitts-law')?.name).toBe('Fitts’s Law')
  })

  it('has complete metadata for every pattern', () => {
    for (const p of PATTERNS) {
      expect(p.shortDescription.length, p.slug).toBeGreaterThan(20)
      expect(p.shortDescription.length, `${p.slug} short description ≤ 140`).toBeLessThanOrEqual(140)
      expect(p.description.length, p.slug).toBeGreaterThan(60)
      expect(p.instruction.length, p.slug).toBeGreaterThan(10)
      expect(p.searchKeywords.length, p.slug).toBeGreaterThan(0)
      expect(p.supports.playback).toBe(true)
      expect(p.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      if (p.supports.comparison) expect(p.comparison, `${p.slug} comparison labels`).toBeDefined()
    }
  })

  it('has valid defaults and presets for every parameter schema', () => {
    for (const p of PATTERNS) {
      const keys = new Set(p.parameters.map((parameter) => parameter.key))
      expect(keys.size, `${p.slug} duplicate parameter keys`).toBe(p.parameters.length)
      const urlKeys = p.parameters.map((parameter) => parameter.urlKey ?? parameter.key)
      expect(new Set(urlKeys).size, `${p.slug} duplicate URL keys`).toBe(urlKeys.length)
      for (const parameter of p.parameters) {
        expect(validateValue(parameter, p.defaults[parameter.key]), `${p.slug}.${parameter.key} default`).toBe(p.defaults[parameter.key])
      }
      for (const preset of p.presets) {
        for (const [key, value] of Object.entries(preset.values)) {
          const parameter = p.parameters.find((x) => x.key === key)
          expect(parameter, `${p.slug} preset ${preset.id} unknown key ${key}`).toBeDefined()
          expect(validateValue(parameter!, value), `${p.slug} preset ${preset.id}.${key}`).toBe(value)
        }
      }
      expect(sanitizeConfig(p.parameters, p.defaults, {})).toEqual(p.defaults)
    }
  })

  it('shows only categories that contain patterns, with correct counts', () => {
    const counts = categoryCounts()
    for (const category of visibleCategories()) expect(counts[category.id]).toBeGreaterThan(0)
    const total = PATTERNS.reduce((n, p) => n + p.categories.length, 0)
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(total)
  })

  it('files every category under exactly one main category of the sidebar', () => {
    const filed = CATEGORY_GROUPS.flatMap((group) => group.categories)
    expect([...filed].sort()).toEqual([...CATEGORY_IDS].sort())
    for (const id of CATEGORY_IDS) expect(groupOfCategory(id)?.categories, id).toContain(id)
    expect(new Set(CATEGORY_GROUPS.map((group) => group.id)).size).toBe(CATEGORY_GROUPS.length)
  })

  it('reaches every pattern from the sidebar, and every main category holds patterns', () => {
    const visible = new Set(visibleCategories().map((category) => category.id))
    for (const pattern of PATTERNS) expect(pattern.categories.some((id) => visible.has(id)), pattern.slug).toBe(true)
    for (const group of CATEGORY_GROUPS) expect(group.categories.some((id) => visible.has(id)), group.id).toBe(true)
  })
})

describe('pattern contract', () => {
  for (const pattern of PATTERNS) describePatternContract(pattern.slug)
})
