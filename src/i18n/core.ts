import { createElement, Fragment, type ReactNode } from 'react'
import type { PatternTranslation } from '@/registry/localize'
import { LOCALES, getLanguage, type Language } from './language'

/** English source text → translation. A key of the form `context|Text` belongs to `t.c('context', 'Text')`. */
export type Dictionary = Readonly<Record<string, string>>
export type Vars = Readonly<Record<string, string | number>>

/** Everything one language adds: the texts of the application and the translated pattern metadata. */
export interface LanguageBundle {
  dictionary: Dictionary
  patterns: Readonly<Record<string, PatternTranslation>>
}

const bundles: Partial<Record<Language, LanguageBundle>> = {}
let pending: Promise<void> | null = null

/** English is the source language and needs no bundle; German is one lazily loaded chunk. */
export function loadLanguage(language: Language): Promise<void> {
  if (language === 'en' || bundles[language]) return Promise.resolve()
  pending ??= import('./de').then(
    (module) => {
      bundles.de = module.default
    },
    (error: unknown) => {
      pending = null
      throw error
    },
  )
  return pending
}

export function bundleOf(language: Language): LanguageBundle | undefined {
  return bundles[language]
}

/** Replaces `{name}` placeholders. Unknown placeholders stay visible, so a missing value is noticed. */
export function fill(text: string, vars?: Vars): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (Object.hasOwn(vars, name) ? String(vars[name]) : match))
}

function lookup(language: Language, key: string): string | undefined {
  return language === 'en' ? undefined : bundles[language]?.dictionary[key]
}

export type Tags = Readonly<Record<string, (children: ReactNode) => ReactNode>>

/** Turns `Press <k>K</k> to search` into nodes; a tag without a renderer keeps its content. */
export function renderTags(text: string, tags: Tags): ReactNode {
  const parts: ReactNode[] = []
  const pattern = /<(\w+)>([\s\S]*?)<\/\1>|<(\w+)\/>/g
  let last = 0
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    const name = match[1] ?? match[3]
    const inner = match[1] !== undefined ? renderTags(match[2], tags) : null
    const render = tags[name]
    parts.push(createElement(Fragment, { key: parts.length }, render ? render(inner) : inner))
    last = match.index + match[0].length
  }
  if (last === 0) return text
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export interface Translator {
  /** `t('Settings')`, `t('{count} selected', { count })`. The English text is the key. */
  (text: string, vars?: Vars): string
  /** Singular or plural by `count`; `{count}` is available in both: `t.n(n, '{count} pattern', '{count} patterns')`. */
  n(count: number, one: string, other: string, vars?: Vars): string
  /** The same English text with another meaning: `t.c('state', 'Open')` reads the key `state|Open`. */
  c(context: string, text: string, vars?: Vars): string
  /** Text with markup: `t.rich('Press <k>K</k> to search', { k: (children) => <kbd>{children}</kbd> })`. */
  rich(text: string, tags: Tags, vars?: Vars): ReactNode
  readonly language: Language
  /** For `Intl` and `toLocaleString`. */
  readonly locale: string
}

function createTranslator(language: () => Language): Translator {
  const t = ((text: string, vars?: Vars) => fill(lookup(language(), text) ?? text, vars)) as Translator & { language: Language; locale: string }
  t.n = (count, one, other, vars) => t(count === 1 ? one : other, { count, ...vars })
  t.c = (context, text, vars) => fill(lookup(language(), `${context}|${text}`) ?? text, vars)
  t.rich = (text, tags, vars) => renderTags(t(text, vars), tags)
  Object.defineProperty(t, 'language', { get: language })
  Object.defineProperty(t, 'locale', { get: () => LOCALES[language()] })
  return t
}

const translators: Record<Language, Translator> = {
  en: createTranslator(() => 'en'),
  de: createTranslator(() => 'de'),
}

/** A translator that always answers in `language` (stable identity, so it is safe in dependency lists). */
export function translatorFor(language: Language): Translator {
  return translators[language]
}

/**
 * For code outside React (stores, document titles, pure helpers): translates into the language that is active
 * when it is called. Components use `useT()` instead, which re-renders them when the language changes.
 */
export const translate: Translator = createTranslator(getLanguage)

/**
 * Marks a text for translation without translating it: for labels in module-level data
 * (`{ value: 'grid', label: msg('Grid') }`). The place that shows it calls `t(option.label)`.
 */
export function msg<T extends string>(text: T): T {
  return text
}
