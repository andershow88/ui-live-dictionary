import { describe, expect, it } from 'vitest'
import { getPattern } from '@/registry/patterns'
import { GLOSSARY } from '@/content/glossary/entries'
import { LEARNING_PATHS } from './paths'

describe('learning paths', () => {
  it('have unique ids, a title, a description and at least three steps', () => {
    const ids = LEARNING_PATHS.map((path) => path.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const path of LEARNING_PATHS) {
      expect(path.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(path.title.length, path.id).toBeGreaterThan(3)
      expect(path.description.length, path.id).toBeGreaterThan(20)
      expect(path.steps.length, path.id).toBeGreaterThanOrEqual(3)
    }
  })

  it('point only to existing patterns and glossary entries, each once per path', () => {
    const terms = new Set(GLOSSARY.map((entry) => entry.id))
    for (const path of LEARNING_PATHS) {
      const seen = new Set<string>()
      for (const step of path.steps) {
        const key = step.kind === 'pattern' ? `pattern:${step.slug}` : step.kind === 'glossary' ? `term:${step.id}` : `lab:${step.tool}`
        expect(seen.has(key), `${path.id} repeats ${key}`).toBe(false)
        seen.add(key)
        expect(step.note.length, `${path.id} ${key} note`).toBeGreaterThan(10)
        if (step.kind === 'pattern') expect(getPattern(step.slug), `${path.id} → ${step.slug}`).toBeDefined()
        if (step.kind === 'glossary') expect(terms.has(step.id), `${path.id} → ${step.id}`).toBe(true)
      }
    }
  })
})
