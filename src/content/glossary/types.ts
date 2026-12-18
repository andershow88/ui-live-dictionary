import type { Reference } from '@/registry/types'

export const GLOSSARY_CATEGORIES = {
  'animation-fundamentals': 'Animation Fundamentals',
  'visual-properties': 'Visual Properties',
  'development-techniques': 'Development Techniques',
  performance: 'Performance',
  'interaction-design': 'Interaction Design',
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
