import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { compareText } from '@/i18n'
import { activateLanguage } from '@/i18n/language'
import { GLOSSARY } from './entries'
import { ANIMATION_ENTRIES } from './animation'
import { VISUAL_ENTRIES } from './visual'
import { DEVELOPMENT_ENTRIES } from './development'
import { PERFORMANCE_ENTRIES } from './performance'
import { INTERACTION_ENTRIES } from './interaction'
import german from './de'
import germanAnimation from './de/animation'
import germanVisual from './de/visual'
import germanDevelopment from './de/development'
import germanPerformance from './de/performance'
import germanInteraction from './de/interaction'
import { glossaryFor, loadGlossaryLanguage } from './localize'
import type { GlossaryEntry, GlossaryTranslations } from './types'

const FILES: Array<[string, GlossaryEntry[], GlossaryTranslations]> = [
  ['animation', ANIMATION_ENTRIES, germanAnimation],
  ['visual', VISUAL_ENTRIES, germanVisual],
  ['development', DEVELOPMENT_ENTRIES, germanDevelopment],
  ['performance', PERFORMANCE_ENTRIES, germanPerformance],
  ['interaction', INTERACTION_ENTRIES, germanInteraction],
]

/** Translations add search terms of their own, so `aliases` is not a list to match item by item. */
const ADDITIVE = new Set(['aliases'])
const paragraphs = (text: string) => text.split(/\n\s*\n/).length

describe('glossary in German', () => {
  it('translates every English entry, file by file, and nothing else', () => {
    for (const [name, english, translated] of FILES) {
      expect(Object.keys(translated).sort(), name).toEqual(english.map((entry) => entry.id).sort())
    }
    expect(Object.keys(german).sort()).toEqual(GLOSSARY.map((entry) => entry.id).sort())
  })

  it('fills every translated field', () => {
    for (const entry of GLOSSARY) {
      const text = german[entry.id]
      expect(text, entry.id).toBeDefined()
      for (const field of ['short', 'detail', 'example'] as const) expect(text[field].trim(), `${entry.id} ${field}`).not.toBe('')
      if (text.term !== undefined) {
        expect(text.term.trim(), `${entry.id} term`).not.toBe('')
        expect(text.term, `${entry.id}: set term only when it differs from the English one`).not.toBe(entry.term)
      }
      for (const alias of text.aliases ?? []) expect(alias.trim(), `${entry.id} alias`).not.toBe('')
      expect(text.short, `${entry.id} short`).not.toBe(entry.short)
      expect(text.detail, `${entry.id} detail`).not.toBe(entry.detail)
    }
  })

  it('keeps the shape of the English entry: list lengths and paragraphs', () => {
    for (const entry of GLOSSARY) {
      const text = german[entry.id] as unknown as Record<string, unknown>
      for (const [field, value] of Object.entries(text)) {
        const source = (entry as unknown as Record<string, unknown>)[field]
        if (ADDITIVE.has(field) || !Array.isArray(value)) continue
        expect(Array.isArray(source) ? source.length : undefined, `${entry.id} ${field}`).toBe(value.length)
      }
      expect(paragraphs(german[entry.id].detail), `${entry.id} detail paragraphs`).toBe(paragraphs(entry.detail))
    }
  })

  describe('merged with the English entries', () => {
    beforeAll(async () => {
      activateLanguage('de')
      await loadGlossaryLanguage('de')
    })
    afterAll(() => activateLanguage('en'))

    it('lists every entry once, sorted alphabetically for German', () => {
      const { GLOSSARY: entries } = glossaryFor('de')
      expect(glossaryFor('de').language).toBe('de')
      expect(entries.map((entry) => entry.id).sort()).toEqual(GLOSSARY.map((entry) => entry.id).sort())
      const terms = entries.map((entry) => entry.term)
      expect(terms).toEqual([...terms].sort(compareText))
    })

    it('shares ids, cross-references, demos and references with English', () => {
      const { getGlossaryEntry } = glossaryFor('de')
      for (const entry of GLOSSARY) {
        const localized = getGlossaryEntry(entry.id)
        expect(localized, entry.id).toBeDefined()
        const { term: _term, aliases: _aliases, short: _short, detail: _detail, example: _example, ...shared } = localized!
        const { term: _t, aliases: _a, short: _s, detail: _d, example: _e, ...source } = entry
        expect(shared, entry.id).toEqual(source)
      }
    })

    it('finds every entry by its German and its English terms and aliases', () => {
      const { GLOSSARY: entries, GLOSSARY_INDEX } = glossaryFor('de')
      for (const entry of entries) expect(GLOSSARY_INDEX.get(entry.term.toLowerCase()), entry.term).toBe(entry.id)
      for (const entry of GLOSSARY) {
        expect(GLOSSARY_INDEX.has(entry.term.toLowerCase()), entry.term).toBe(true)
        for (const alias of entry.aliases) expect(GLOSSARY_INDEX.has(alias.toLowerCase()), alias).toBe(true)
        const localized = glossaryFor('de').getGlossaryEntry(entry.id)!
        expect([localized.term, ...localized.aliases], entry.id).toContain(entry.term)
      }
    })
  })
})
