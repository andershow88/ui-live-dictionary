import type { GlossaryEntry } from './types'
import { ANIMATION_ENTRIES } from './animation'
import { VISUAL_ENTRIES } from './visual'
import { DEVELOPMENT_ENTRIES } from './development'
import { PERFORMANCE_ENTRIES } from './performance'
import { INTERACTION_ENTRIES } from './interaction'

/** All glossary entries, sorted alphabetically by term. Entries live in one file per category. */
export const GLOSSARY: GlossaryEntry[] = [
  ...ANIMATION_ENTRIES,
  ...VISUAL_ENTRIES,
  ...DEVELOPMENT_ENTRIES,
  ...PERFORMANCE_ENTRIES,
  ...INTERACTION_ENTRIES,
].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }))

const byId = new Map(GLOSSARY.map((entry) => [entry.id, entry]))

export function getGlossaryEntry(id: string | undefined): GlossaryEntry | undefined {
  return id ? byId.get(id) : undefined
}

/** Lower-cased term, alias and id → entry id. The first entry to claim a key keeps it. */
export const GLOSSARY_INDEX: ReadonlyMap<string, string> = (() => {
  const index = new Map<string, string>()
  for (const entry of GLOSSARY) {
    for (const key of [entry.term, ...entry.aliases, entry.id]) {
      const normalised = key.toLowerCase()
      if (!index.has(normalised)) index.set(normalised, entry.id)
    }
  }
  return index
})()

if (import.meta.env?.DEV) {
  for (const entry of GLOSSARY) {
    for (const related of entry.relatedTerms) {
      if (!byId.has(related)) console.warn(`[glossary] "${entry.id}" relates to unknown term "${related}"`)
    }
  }
}
