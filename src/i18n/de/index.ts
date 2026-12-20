import type { PatternTranslation } from '@/registry/localize'
import type { Dictionary, LanguageBundle } from '../core'

/**
 * German. One lazily loaded chunk: the texts of the application (one file per area in ./texts, so areas can be
 * worked on independently) and the metadata of every pattern (src/patterns/<slug>/index.de.ts).
 */
const areas = import.meta.glob<{ default: Dictionary }>('./texts/*.ts', { eager: true })
const patternFiles = import.meta.glob<{ default: PatternTranslation }>('../../patterns/*/index.de.ts', { eager: true })

const dictionary: Record<string, string> = {}
/** The same English text translated differently in two areas: resolved with a context (`t.c`). Tested to be empty. */
export const conflicts: string[] = []

for (const [path, module] of Object.entries(areas)) {
  for (const [key, value] of Object.entries(module.default)) {
    if (Object.hasOwn(dictionary, key) && dictionary[key] !== value) conflicts.push(`"${key}": "${dictionary[key]}" ≠ "${value}" (${path})`)
    dictionary[key] = value
  }
}

const patterns: Record<string, PatternTranslation> = {}
for (const [path, module] of Object.entries(patternFiles)) {
  const slug = path.split('/').at(-2)
  if (slug) patterns[slug] = module.default
}

const bundle: LanguageBundle = { dictionary, patterns }
export default bundle
