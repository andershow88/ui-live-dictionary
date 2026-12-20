import type { Reference } from '@/registry/types'
import { msg } from '@/i18n/core'

/** Labels are translated where they are shown: `t(GLOSSARY_CATEGORIES[id])`. */
export const GLOSSARY_CATEGORIES = {
  'animation-fundamentals': msg('Animation Fundamentals'),
  'visual-properties': msg('Visual Properties'),
  'development-techniques': msg('Development Techniques'),
  performance: msg('Performance'),
  'interaction-design': msg('Interaction Design'),
} as const
export type GlossaryCategory = keyof typeof GLOSSARY_CATEGORIES

export interface GlossaryEntry {
  /** kebab-case, used in /glossary/:id */
  id: string
  /** Correct technical term, e.g. "FLIP", "Cumulative Layout Shift" */
  term: string
  /** Other spellings/abbreviations, e.g. ["CLS"]; also used to auto-link terms in documentation */
  aliases: string[]
  category: GlossaryCategory
  /** One sentence. */
  short: string
  /** 2–4 short paragraphs separated by blank lines. */
  detail: string
  /** A concrete, practical example. */
  example: string
  /** Optional id of a small visual demonstration in src/components/glossary/term-demos.tsx */
  demo?: string
  /** Pattern slugs from the registry. */
  relatedPatterns: string[]
  /** Glossary ids. */
  relatedTerms: string[]
  /** Implementation references — only real, authoritative URLs. */
  references: Reference[]
}

/**
 * The texts of one entry in another language, by entry id in `src/content/glossary/<language>/<file>.ts` (one file
 * per English content file). Ids, category, demo, related patterns and terms, and references (with the titles of
 * the linked pages) come from the English entry and are never repeated.
 */
export interface GlossaryEntryTranslation {
  /**
   * Only when the language has its own established term (Accessibility → Barrierefreiheit). Otherwise leave it
   * out: the English term stays the term. The English term and aliases stay findable either way.
   */
  term?: string
  /** Additional spellings and search terms in this language (plurals, compounds). */
  aliases?: string[]
  short: string
  /** The same number of paragraphs (separated by blank lines) as the English text. */
  detail: string
  example: string
}

/** Entry id → texts. */
export type GlossaryTranslations = Readonly<Record<string, GlossaryEntryTranslation>>
