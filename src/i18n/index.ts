import { useSettings } from '@/stores/settings'
import { loadLanguage, translatorFor, type Translator } from './core'
import type { Language } from './language'

export { LANGUAGES, LOCALES, getLanguage, type Language } from './language'
export { loadLanguage, msg, translate, translatorFor, type Dictionary, type Translator, type Vars } from './core'
export { activeLocale, compareText, formatCurrency, formatDate, formatList, formatNumber, formatPercent, formatTime } from './format'

/** The application language; the component re-renders when it changes. */
export function useLanguage(): Language {
  return useSettings((state) => state.language)
}

/**
 * The translator of the current language: `const t = useT()` then `t('Settings')`. See `Translator` for
 * plurals (`t.n`), context (`t.c`) and markup (`t.rich`). Always name the variable `t`: the translation tests
 * find the texts by that name.
 */
export function useT(): Translator {
  return translatorFor(useLanguage())
}

/** Loads the language if needed, then switches the whole application to it. */
export async function changeLanguage(language: Language): Promise<void> {
  try {
    await loadLanguage(language)
  } catch (error) {
    console.warn(`[i18n] ${language} could not be loaded`, error)
    return
  }
  useSettings.getState().update({ language })
}
