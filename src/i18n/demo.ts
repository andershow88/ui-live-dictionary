import type { ReactNode } from 'react'
import { fill, renderTags, type Dictionary, type Tags, type Vars } from './core'
import { getLanguage } from './language'

/**
 * Texts of one demonstration. A demo keeps its English texts in the source and its German ones in
 * `demo.de.ts`, next to it:
 *
 *   import { demoText } from '@/i18n/demo'
 *   import de from './demo.de'
 *   export const t = demoText({ de })
 *
 *   <button>{t('Add task')}</button>   ·   t('{done} of {total} done', { done, total })   ·   t.n(n, '{count} day', '{count} days')
 *   t.rich('<b>Release notes</b> are <i>ready</i>.', { b: (children) => <strong>{children}</strong>, i: (children) => <em>{children}</em> })
 *
 * The stage remounts a demo when the language changes, so `t` may be called anywhere: in components, in
 * helpers and in the script. Captions, notices and chapter marks of the script and the Step Through texts
 * are translated by the stage through the same catalogue; they stay plain English strings in the source.
 */
export interface DemoText {
  (text: string, vars?: Vars): string
  n(count: number, one: string, other: string, vars?: Vars): string
  /** A sentence with markup inside: the whole sentence is one entry, the tags mark the formatted parts. */
  rich(text: string, tags: Tags, vars?: Vars): ReactNode
}

export function demoText(catalogs: { de: Dictionary }): DemoText {
  const find = (text: string) => (getLanguage() === 'de' ? catalogs.de[text] : undefined) ?? text
  const t = ((text: string, vars?: Vars) => fill(find(text), vars)) as DemoText
  t.n = (count, one, other, vars) => fill(find(count === 1 ? one : other), { count, ...vars })
  t.rich = (text, tags, vars) => renderTags(fill(find(text), vars), tags)
  return t
}

/**
 * Texts a demo shows identically in both languages on purpose (names of people and products, file names,
 * code) and computed texts such as formatted dates: `export const keep: Keep = ['Maya Chen', /^INV-\d+$/]`.
 * Only the translation tests read it.
 */
export type Keep = ReadonlyArray<string | RegExp>
