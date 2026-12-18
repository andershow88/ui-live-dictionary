import { describe, expect, it } from 'vitest'
import { TERM_DEMO_IDS } from '@/components/glossary/term-demos'
import { getPattern } from '@/registry/patterns'
import { GLOSSARY, GLOSSARY_INDEX, getGlossaryEntry } from './entries'
import { GLOSSARY_CATEGORIES } from './types'

describe('glossary', () => {
  it('has unique kebab-case ids', () => {
    const ids = GLOSSARY.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('is sorted alphabetically by term', () => {
    const terms = GLOSSARY.map((entry) => entry.term)
    const sorted = [...terms].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    expect(terms).toEqual(sorted)
  })

  it('every entry is complete', () => {
    for (const entry of GLOSSARY) {
      expect(entry.term.trim(), entry.id).not.toBe('')
      expect(Object.keys(GLOSSARY_CATEGORIES), entry.id).toContain(entry.category)
      expect(entry.short.trim().length, `${entry.id} short`).toBeGreaterThan(10)
      expect(entry.detail.trim().length, `${entry.id} detail`).toBeGreaterThan(entry.short.length)
      expect(entry.example.trim().length, `${entry.id} example`).toBeGreaterThan(10)
    }
  })

  it('related patterns, related terms and demos resolve', () => {
    for (const entry of GLOSSARY) {
      for (const slug of entry.relatedPatterns) expect(getPattern(slug), `${entry.id} → pattern ${slug}`).toBeDefined()
      for (const id of entry.relatedTerms) {
        expect(getGlossaryEntry(id), `${entry.id} → term ${id}`).toBeDefined()
        expect(id, `${entry.id} relates to itself`).not.toBe(entry.id)
      }
      if (entry.demo) expect(TERM_DEMO_IDS, `${entry.id} → demo ${entry.demo}`).toContain(entry.demo)
    }
  })

  it('references are titled https links with a source', () => {
    for (const entry of GLOSSARY) {
      for (const reference of entry.references) {
        expect(reference.url, entry.id).toMatch(/^https:\/\/[^\s]+$/)
        expect(reference.title.trim(), entry.id).not.toBe('')
        expect(reference.source?.trim(), entry.id).toBeTruthy()
      }
    }
  })

  it('every term, alias and id links to an entry, and terms are never claimed by another entry', () => {
    for (const entry of GLOSSARY) {
      expect(GLOSSARY_INDEX.get(entry.id.toLowerCase())).toBe(entry.id)
      expect(GLOSSARY_INDEX.get(entry.term.toLowerCase()), entry.term).toBe(entry.id)
      for (const alias of entry.aliases) expect(GLOSSARY_INDEX.has(alias.toLowerCase()), alias).toBe(true)
    }
  })
})
