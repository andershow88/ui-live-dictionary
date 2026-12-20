import { useEffect, useState } from 'react'
import { getLanguage, useLanguage, type Language } from '@/i18n'
import type { LocalizedGlossary } from './localize'

type GlossaryModule = typeof import('./localize')

let loaded: GlossaryModule | null = null
let pending: Promise<GlossaryModule> | null = null

function loadModule(): Promise<GlossaryModule> {
  pending ??= import('./localize').then(
    (module) => (loaded = module),
    (error: unknown) => {
      // A failed load is not kept: the next caller tries again.
      pending = null
      throw error
    },
  )
  return pending
}

/**
 * Loads the glossary content (its own chunk) and, for a translated language, its texts (one more chunk, never part
 * of the English path); later calls share the same promises. Falls back to English if the texts cannot be loaded.
 */
export async function loadGlossary(language: Language = getLanguage()): Promise<LocalizedGlossary> {
  const module = await loadModule()
  try {
    await module.loadGlossaryLanguage(language)
  } catch (error) {
    console.warn(`[glossary] ${language} could not be loaded`, error)
  }
  return module.glossaryFor(language)
}

function ready(language: Language): LocalizedGlossary | null {
  return loaded?.hasGlossaryLanguage(language) ? loaded.glossaryFor(language) : null
}

/**
 * The glossary in the application language (see `LocalizedGlossary`), or `null` until it has loaded. Mounting the
 * hook starts the load; after a language change the previous language is returned until the new one is there.
 */
export function useGlossary(): LocalizedGlossary | null {
  const language = useLanguage()
  const [glossary, setGlossary] = useState<LocalizedGlossary | null>(() => ready(language))
  const current = ready(language)
  useEffect(() => {
    if (current) return
    let active = true
    void loadGlossary(language).then(
      (result) => {
        if (active) setGlossary(result)
      },
      // Without the glossary the texts stay as they are, without their terms; the next mount tries again.
      (error: unknown) => console.warn('[glossary] could not be loaded', error),
    )
    return () => {
      active = false
    }
  }, [language, current])
  return current ?? glossary
}
