/**
 * The application language. Kept free of imports so the settings store, the registry and the demos can all
 * depend on it without cycles.
 */
export type Language = 'en' | 'de'

/** In the order of the switch in the sidebar. */
export const LANGUAGES: ReadonlyArray<{ id: Language; label: string; short: string }> = [
  { id: 'de', label: 'Deutsch', short: 'DE' },
  { id: 'en', label: 'English', short: 'EN' },
]

export const LANGUAGE_IDS: readonly Language[] = LANGUAGES.map((language) => language.id)

/** Locales for Intl formatting and sorting. */
export const LOCALES: Record<Language, string> = { en: 'en-US', de: 'de-DE' }

let active: Language = 'en'

/** The language texts are currently shown in. Read at call time by `translate`, the formatters and the demos. */
export function getLanguage(): Language {
  return active
}

/** Called by the settings store whenever the language changes (and once at start). */
export function activateLanguage(language: Language) {
  active = language
  if (typeof document !== 'undefined') document.documentElement.lang = language
}

/** First visit: German for a German browser, otherwise English. */
export function detectLanguage(): Language {
  const preferred = typeof navigator !== 'undefined' && typeof navigator.language === 'string' ? navigator.language : ''
  return /^de\b/i.test(preferred) ? 'de' : 'en'
}
