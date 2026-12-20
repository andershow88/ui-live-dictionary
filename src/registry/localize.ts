import { bundleOf } from '@/i18n/core'
import { useLanguage } from '@/i18n'
import type { Language } from '@/i18n/language'
import { PATTERNS, getPattern } from './patterns'
import type { AnyPattern, DocsModule, ParameterDefinition, PatternConfig, PatternDocumentation } from './types'

/**
 * Translations of the patterns. English is the source (`index.ts`, `docs.ts`, `demo.tsx`); a language adds
 * three files next to them:
 *
 *   index.de.ts — the metadata below (part of the language's bundle, loaded with the language)
 *   docs.de.ts  — the documentation, the texts of the code examples and the AI prompt (loaded with the docs)
 *   demo.de.ts  — the texts of the demonstration (see src/i18n/demo.ts)
 *
 * Identifiers (slug, categories, classification, parameter keys, preset ids) and code are never translated.
 */
export interface ParameterTranslation {
  label: string
  description?: string
  group?: string
  /** Select and segmented parameters: option value → label. */
  options?: Record<string, string>
}

export interface PatternTranslation {
  /**
   * Only when the language has its own established term (Accordion → Akkordeon). Otherwise leave it out: the
   * English name stays the display name and a descriptive translation goes into `aliases`.
   */
  name?: string
  /** Terms people search for in this language. The English name and aliases stay searchable automatically. */
  aliases: string[]
  shortDescription: string
  description: string
  tags: string[]
  searchKeywords: string[]
  performanceNote: string
  interactionLabel: string
  trigger: string
  /** Same order and length as the English list. */
  techniques: string[]
  /** One entry per parameter key. */
  parameters: Record<string, ParameterTranslation>
  /** One entry per preset id. */
  presets: Record<string, { name: string; description?: string }>
  /** Required when the pattern has a comparison. */
  comparison?: { baselineLabel: string; enhancedLabel: string; description: string }
  instruction: string
  /** Related pattern slug → reason. */
  related: Record<string, string>
}

/** Identity helper for `index.de.ts`. */
export function definePatternTranslation(translation: PatternTranslation): PatternTranslation {
  return translation
}

export interface ExampleTranslation {
  /** Only when the tab label contains words (most are product names such as "React + TypeScript"). */
  label?: string
  explanation: string
  /** Same order and length as the English notes. */
  notes?: string[]
}

/** `docs.de.ts`. References (titles of the linked pages) and code come from the English module. */
export interface DocsTranslation<C extends PatternConfig = PatternConfig> {
  documentation: Omit<PatternDocumentation, 'references'>
  /** Example id → texts. */
  implementation: (config: C) => Record<string, ExampleTranslation>
  prompt: (config: C) => string
}

const translatedDocs = import.meta.glob<DocsTranslation>('../patterns/*/docs.de.ts')

export function hasTranslatedDocs(slug: string): boolean {
  return `../patterns/${slug}/docs.de.ts` in translatedDocs
}

async function localizedDocs(pattern: AnyPattern, language: Language): Promise<DocsModule<PatternConfig>> {
  const english = await pattern.docs()
  const load = language === 'de' ? translatedDocs[`../patterns/${pattern.slug}/docs.de.ts`] : undefined
  if (!load) return english
  const translated = await load()
  return {
    ...english,
    documentation: { ...translated.documentation, references: english.documentation.references },
    implementation: (config) => {
      const texts = translated.implementation(config)
      return english.implementation(config).map((example) => {
        const text = texts[example.id]
        return text ? { ...example, label: text.label ?? example.label, explanation: text.explanation, notes: text.notes ?? example.notes } : example
      })
    },
    prompt: translated.prompt,
  }
}

const unique = (values: string[]) => [...new Set(values)]

function localize(pattern: AnyPattern, translation: PatternTranslation | undefined, language: Language): AnyPattern {
  if (!translation) return pattern
  const parameters = pattern.parameters.map((parameter): ParameterDefinition => {
    const text = translation.parameters[parameter.key]
    if (!text) return parameter
    const base = { ...parameter, label: text.label, description: text.description ?? parameter.description, group: text.group ?? parameter.group }
    if (base.type === 'select' || base.type === 'segmented') {
      return { ...base, options: base.options.map((option) => ({ value: option.value, label: text.options?.[option.value] ?? option.label })) }
    }
    return base
  })
  const name = translation.name ?? pattern.name
  return {
    ...pattern,
    language,
    name,
    aliases: unique([...translation.aliases, ...(name === pattern.name ? [] : [pattern.name]), ...pattern.aliases]).filter((alias) => alias !== name),
    shortDescription: translation.shortDescription,
    description: translation.description,
    tags: translation.tags,
    searchKeywords: translation.searchKeywords,
    classification: { ...pattern.classification, performanceNote: translation.performanceNote },
    interactionLabel: translation.interactionLabel,
    trigger: translation.trigger,
    techniques: translation.techniques.length === pattern.techniques.length ? translation.techniques : pattern.techniques,
    parameters,
    presets: pattern.presets.map((preset) => {
      const text = translation.presets[preset.id]
      return text ? { ...preset, name: text.name, description: text.description ?? preset.description } : preset
    }),
    comparison: pattern.comparison && translation.comparison ? { ...translation.comparison } : pattern.comparison,
    instruction: translation.instruction,
    relatedPatterns: pattern.relatedPatterns.map((related) => ({ slug: related.slug, reason: translation.related[related.slug] ?? related.reason })),
    docs: () => localizedDocs(pattern, language),
  }
}

interface Localized {
  list: readonly AnyPattern[]
  bySlug: Map<string, AnyPattern>
}

const cache = new Map<Language, Localized>()
const ENGLISH: Localized = { list: PATTERNS, bySlug: new Map(PATTERNS.map((pattern) => [pattern.slug, pattern])) }

function localized(language: Language): Localized {
  if (language === 'en') return ENGLISH
  const cached = cache.get(language)
  if (cached) return cached
  const bundle = bundleOf(language)
  // Not loaded (yet): English, and nothing is cached so the translation appears once it is there.
  if (!bundle) return ENGLISH
  const list = PATTERNS.map((pattern) => localize(pattern, bundle.patterns[pattern.slug], language))
  const result: Localized = { list, bySlug: new Map(list.map((pattern) => [pattern.slug, pattern])) }
  cache.set(language, result)
  return result
}

/** All patterns with their texts in `language`, in dictionary order. The array is stable per language. */
export function patternsFor(language: Language): readonly AnyPattern[] {
  return localized(language).list
}

export function patternFor(slug: string | undefined, language: Language): AnyPattern | undefined {
  return slug ? localized(language).bySlug.get(slug) : undefined
}

/** The English source of a (possibly translated) pattern: for search, which matches both languages. */
export function sourcePattern(pattern: AnyPattern): AnyPattern {
  return pattern.language && pattern.language !== 'en' ? (getPattern(pattern.slug) ?? pattern) : pattern
}

/** All patterns in the application language; the component re-renders when the language changes. */
export function usePatterns(): readonly AnyPattern[] {
  return patternsFor(useLanguage())
}

export function usePattern(slug: string | undefined): AnyPattern | undefined {
  return patternFor(slug, useLanguage())
}

/** `find(slug)` for components that look up several patterns. */
export function usePatternLookup(): (slug: string | undefined) => AnyPattern | undefined {
  const language = useLanguage()
  return (slug) => patternFor(slug, language)
}
