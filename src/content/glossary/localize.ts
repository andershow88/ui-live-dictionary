import { useEffect, useSyncExternalStore } from 'react'
import { compareText, useLanguage } from '@/i18n'
import type { Language } from '@/i18n/language'
import { GLOSSARY, GLOSSARY_INDEX, getGlossaryEntry } from './entries'
import type { GlossaryEntry, GlossaryEntryTranslation, GlossaryTranslations } from './types'

/**
 * The glossary in the application language. English is the source (`./entries`); a language adds one file per
 * English content file in `./<language>/` with the texts of each entry (see `GlossaryEntryTranslation`). The
 * translation is its own chunk, loaded only when the language is shown.
 */
export interface LocalizedGlossary {
  readonly language: Language
  /** All entries with their texts in `language`, sorted alphabetically for that language. */
  readonly GLOSSARY: readonly GlossaryEntry[]
  /** Lower-cased term, alias and id → entry id; the English terms and aliases are keys in every language. */
  readonly GLOSSARY_INDEX: ReadonlyMap<string, string>
  getGlossaryEntry(id: string | undefined): GlossaryEntry | undefined
}

const ENGLISH: LocalizedGlossary = { language: 'en', GLOSSARY, GLOSSARY_INDEX, getGlossaryEntry }

const loaders: Partial<Record<Language, () => Promise<{ default: GlossaryTranslations }>>> = {
  de: () => import('./de'),
}

const translations: Partial<Record<Language, GlossaryTranslations>> = {}
const pending: Partial<Record<Language, Promise<void>>> = {}
const cache = new Map<Language, LocalizedGlossary>()
const listeners = new Set<() => void>()
let version = 0

/** Whether `glossaryFor(language)` returns the texts of `language` (and not the English fallback). */
export function hasGlossaryLanguage(language: Language): boolean {
  return !loaders[language] || Boolean(translations[language])
}

/** Loads the texts of `language` once; later calls share the same promise. English needs nothing. */
export function loadGlossaryLanguage(language: Language): Promise<void> {
  const load = loaders[language]
  if (!load || translations[language]) return Promise.resolve()
  pending[language] ??= load().then(
    (module) => {
      translations[language] = module.default
      version += 1
      for (const listener of listeners) listener()
    },
    (error: unknown) => {
      delete pending[language]
      throw error
    },
  )
  return pending[language]
}

const unique = (values: string[]) => [...new Set(values)]

function localizeEntry(entry: GlossaryEntry, translation: GlossaryEntryTranslation | undefined): GlossaryEntry {
  if (!translation) return entry
  const term = translation.term ?? entry.term
  // The English term becomes an alias when the language has its own, so it stays findable and linkable.
  const aliases = unique([...(translation.aliases ?? []), ...(term === entry.term ? [] : [entry.term]), ...entry.aliases]).filter(
    (alias) => alias.toLowerCase() !== term.toLowerCase(),
  )
  return { ...entry, term, aliases, short: translation.short, detail: translation.detail, example: translation.example }
}

/** Terms and ids first, then aliases, so that a term always belongs to its own entry. */
function buildIndex(entries: readonly GlossaryEntry[]): Map<string, string> {
  const index = new Map<string, string>()
  const claim = (key: string, id: string) => {
    const normalised = key.toLowerCase()
    if (!index.has(normalised)) index.set(normalised, id)
  }
  for (const entry of entries) {
    claim(entry.term, entry.id)
    claim(entry.id, entry.id)
  }
  for (const entry of entries) for (const alias of entry.aliases) claim(alias, entry.id)
  return index
}

/**
 * The glossary with its texts in `language`, sorted with `compareText` (call it while `language` is the active
 * language, as the hooks do). Until the translation has loaded this is the English glossary; nothing is cached
 * then, so the translation appears once it is there.
 */
export function glossaryFor(language: Language): LocalizedGlossary {
  if (language === 'en') return ENGLISH
  const cached = cache.get(language)
  if (cached) return cached
  const translation = translations[language]
  if (!translation) return ENGLISH
  const entries = GLOSSARY.map((entry) => localizeEntry(entry, translation[entry.id])).sort((a, b) => compareText(a.term, b.term))
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  const result: LocalizedGlossary = {
    language,
    GLOSSARY: entries,
    GLOSSARY_INDEX: buildIndex(entries),
    getGlossaryEntry: (id) => (id ? byId.get(id) : undefined),
  }
  cache.set(language, result)
  return result
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getVersion = () => version

/**
 * The glossary in the application language, for everything that shows or searches it. The component re-renders
 * when the language changes and when its translation arrives (English is shown until then).
 */
export function useLocalizedGlossary(): LocalizedGlossary {
  const language = useLanguage()
  useSyncExternalStore(subscribe, getVersion, getVersion)
  const missing = !hasGlossaryLanguage(language)
  useEffect(() => {
    if (!missing) return
    loadGlossaryLanguage(language).catch((error: unknown) => console.warn(`[glossary] ${language} could not be loaded`, error))
  }, [language, missing])
  return glossaryFor(language)
}
