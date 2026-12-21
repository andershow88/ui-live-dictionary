// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { LABELS, isAppLanguage, labelsFor, type LabelKey } from './labels.ts'

const keys = Object.keys(LABELS.en) as LabelKey[]

describe('the texts of the menu bar and the dialogs', () => {
  it('exist in both languages', () => {
    expect(Object.keys(LABELS.de).sort()).toEqual([...keys].sort())
    for (const language of ['en', 'de'] as const) for (const key of keys) expect(LABELS[language][key].trim(), `${language}.${key}`).not.toBe('')
  })

  it('are translated: German differs from English except where the word is the same', () => {
    const same = keys.filter((key) => LABELS.de[key] === LABELS.en[key])
    expect(same).toEqual(['ok'])
  })

  it('name the application in the same places in both languages', () => {
    for (const key of keys) expect(LABELS.de[key].includes('{app}'), key).toBe(LABELS.en[key].includes('{app}'))
    expect(labelsFor('en', 'UI Live Dictionary')('quit')).toBe('Quit UI Live Dictionary')
    expect(labelsFor('de', 'UI Live Dictionary')('quit')).toBe('UI Live Dictionary beenden')
    expect(labelsFor('de', 'UI Live Dictionary')('about')).toBe('Über UI Live Dictionary')
  })

  it('follow the conventions of each language for an item that opens something', () => {
    // English sets the ellipsis against the word, German after a space.
    expect(LABELS.en.settings).toBe('Settings…')
    expect(LABELS.en.findOnPage).toBe('Find…')
    expect(LABELS.de.settings).toBe('Einstellungen …')
    expect(LABELS.de.findOnPage).toBe('Suchen …')
    for (const language of ['en', 'de'] as const) for (const key of keys) expect(LABELS[language][key], `${language}.${key}`).not.toContain('...')
  })

  it('address the person informally in German', () => {
    for (const key of keys) expect(LABELS.de[key], key).not.toMatch(/\b(Sie|Ihre?[nmrs]?)\b/)
  })

  it('fall back to English for a language the application does not have', () => {
    expect(labelsFor('fr' as never, 'App')('quit')).toBe('Quit App')
    expect(isAppLanguage('de')).toBe(true)
    expect(isAppLanguage('en')).toBe(true)
    for (const value of ['fr', '', 'DE', null, undefined, 1, {}]) expect(isAppLanguage(value)).toBe(false)
  })
})
