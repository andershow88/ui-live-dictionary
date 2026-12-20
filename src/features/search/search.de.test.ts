import { beforeAll, describe, expect, it } from 'vitest'
import { loadLanguage, translatorFor } from '@/i18n'
import { getCategory } from '@/registry/categories'
import { DIFFICULTIES } from '@/registry/taxonomy'
import { getPattern } from '@/registry/patterns'
import type { AnyPattern } from '@/registry/types'
import { highlightSegments, indexDocument, indexPattern, normalize, searchIndex, searchPatterns } from './search'

/**
 * German search on hand-made German patterns (the real translations are written separately): the German texts
 * of a pattern, its English name, aliases, tags and keywords, and German spelling variants.
 */
function german(slug: string, texts: Partial<AnyPattern>): AnyPattern {
  const english = getPattern(slug)
  if (!english) throw new Error(`unknown pattern ${slug}`)
  return { ...english, language: 'de', aliases: [], tags: [], searchKeywords: [], ...texts }
}

const dateRange = german('date-range-picker', {
  aliases: ['Datumsbereichsauswahl', 'Zeitraumauswahl'],
  shortDescription: 'Ein Kalender, in dem du Anfang und Ende eines Zeitraums wählst.',
  description: 'Zwei Klicks legen Anfangs- und Enddatum fest; Voreinstellungen wählen häufige Zeiträume.',
  tags: ['Kalender', 'Zeitraum', 'Buchung'],
  searchKeywords: ['Datumsbereich wählen', 'Anreise und Abreise'],
  interactionLabel: 'Klicken und Tastatur',
  trigger: 'Klick auf ein Datum',
})

const resizable = german('resizable-panels', {
  aliases: ['Geteilte Ansicht'],
  shortDescription: 'Ein Trenner zwischen zwei Bereichen ändert ihre Größe.',
  description: 'Ziehe den Trenner, um die Größe der Bereiche zu ändern; die Pfeiltasten verschieben ihn schrittweise.',
  tags: ['Trenner', 'Größe ändern'],
  searchKeywords: ['Bereiche in der Größe ändern'],
  interactionLabel: 'Ziehen',
  trigger: 'Ziehen am Trenner',
})

const fixtures: readonly AnyPattern[] = [dateRange, resizable]
const ids = (query: string) => searchPatterns(fixtures, query, { language: 'de' }).map((match) => match.id)

describe('German normalisation', () => {
  it('treats ä/ae/a, ö/oe/o, ü/ue/u and ß/ss as equal and ignores case', () => {
    for (const spelling of ['Größe', 'groesse', 'grosse', 'GRÖSSE', 'GROESSE']) expect(normalize(spelling, 'de')).toBe('grosse')
    expect(normalize('Übergänge', 'de')).toBe(normalize('uebergaenge', 'de'))
    expect(normalize('Übergänge', 'de')).toBe(normalize('Ubergange', 'de'))
    expect(normalize('Schließen', 'de')).toBe(normalize('schliessen', 'de'))
  })

  it('leaves English normalisation as it was', () => {
    expect(normalize('queue')).toBe('queue')
    expect(normalize('Crème Brûlée')).toBe('creme brulee')
  })
})

describe('German pattern search', () => {
  it('finds a pattern by its German alias and by its English name', () => {
    expect(ids('Datumsbereichsauswahl')[0]).toBe('date-range-picker')
    expect(ids('Zeitraum')[0]).toBe('date-range-picker')
    expect(ids('date range')[0]).toBe('date-range-picker')
    expect(ids('Date Range Picker')[0]).toBe('date-range-picker')
  })

  it('finds a pattern by its English aliases, tags and search keywords', () => {
    expect(ids('Window Splitter')[0]).toBe('resizable-panels')
    expect(ids('splitter')).toContain('resizable-panels')
    expect(ids('check in check out calendar')[0]).toBe('date-range-picker')
  })

  it('finds a pattern by its German tags, keywords and descriptions', () => {
    expect(ids('Buchung')).toEqual(['date-range-picker'])
    expect(ids('Anreise')).toEqual(['date-range-picker'])
    expect(ids('Trenner')[0]).toBe('resizable-panels')
  })

  it('matches every spelling of umlauts and ß', () => {
    for (const query of ['Größe', 'größe', 'groesse', 'grosse', 'GRÖSSE', 'Groesse aendern', 'größe ändern']) {
      expect(ids(query), query).toContain('resizable-panels')
      expect(ids(query), query).not.toContain('date-range-picker')
    }
    expect(ids('waehlen')).toContain('date-range-picker')
    expect(ids('wahlen')).toContain('date-range-picker')
  })

  it('ignores German filler words in natural-language queries', () => {
    expect(ids('wie mache ich einen Zeitraum')[0]).toBe('date-range-picker')
    expect(ids('die Größe der Bereiche ändern')[0]).toBe('resizable-panels')
  })

  it('searches in the language of the given patterns when none is passed', () => {
    expect(searchPatterns(fixtures, 'Zeitraumauswahl').map((match) => match.id)).toEqual(['date-range-picker'])
    expect(searchPatterns(fixtures, 'groesse').map((match) => match.id)).toContain('resizable-panels')
  })

  it('returns the German pattern and explains the match with the German text', () => {
    const [match] = searchPatterns(fixtures, 'Zeitraumauswahl', { language: 'de' })
    expect(match.item).toBe(dateRange)
    expect(match.matchedField).toBe('alias')
    expect(match.matchedText).toBe('Zeitraumauswahl')
  })

  it('indexes the English texts only once for patterns without a translation', () => {
    const english = getPattern('date-range-picker')!
    const texts = (language: 'en' | 'de', field: string) =>
      indexPattern(english, language)
        .fields.filter((entry) => entry.field === field)
        .map((entry) => entry.text)
    for (const field of ['name', 'alias', 'keyword', 'tag']) expect(texts('de', field), field).toEqual(texts('en', field))
  })

  it('normalises queries for other documents like the documents themselves', () => {
    const docs = [indexDocument('resize', 'resize', [['name', 'Größe ändern']], 'de'), indexDocument('close', 'close', [['name', 'Schließen']], 'de')]
    expect(searchIndex(docs, 'groesse aendern').map((match) => match.id)).toEqual(['resize'])
    expect(searchIndex(docs, 'schliessen').map((match) => match.id)).toEqual(['close'])
  })
})

describe('German highlighting', () => {
  const marked = (text: string, query: string) =>
    highlightSegments(text, query, 'de')
      .filter((segment) => segment.match)
      .map((segment) => segment.text)

  it('marks the matched part of the text that is shown', () => {
    expect(marked('Größe ändern', 'gross')).toEqual(['Größ'])
    expect(marked('Größe ändern', 'groesse')).toEqual(['Größe'])
    expect(marked('Größe ändern', 'aendern')).toEqual(['ändern'])
    expect(marked('Übergänge zwischen Seiten', 'ueber')).toEqual(['Über'])
    expect(marked('Datumsbereich wählen', 'datum')).toEqual(['Datum'])
  })

  it('keeps the text intact', () => {
    const text = 'Ziehe den Trenner, um die Größe zu ändern.'
    expect(
      highlightSegments(text, 'größe', 'de')
        .map((segment) => segment.text)
        .join(''),
    ).toBe(text)
  })
})

describe('German labels', () => {
  beforeAll(() => loadLanguage('de'))

  it('indexes category and taxonomy labels in the language shown', () => {
    const t = translatorFor('de')
    const doc = indexPattern(dateRange, 'de')
    const texts = (field: string) => doc.fields.filter((entry) => entry.field === field).map((entry) => entry.text)
    expect(texts('category')).toEqual(dateRange.categories.map((id) => t(getCategory(id)!.label)))
    expect(texts('classification')).toContain(t(DIFFICULTIES[dateRange.difficulty]))
    expect(texts('classification')).toContain('Klicken und Tastatur')

    const english = indexPattern(getPattern('date-range-picker')!)
    expect(english.fields.filter((entry) => entry.field === 'category').map((entry) => entry.text)).toEqual(dateRange.categories.map((id) => getCategory(id)!.label))
  })

  it('finds a pattern by its category label in German', () => {
    const label = translatorFor('de')(getCategory('forms-input')!.label)
    expect(ids(label)).toContain('date-range-picker')
  })
})
