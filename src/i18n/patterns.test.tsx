/**
 * Every pattern is complete in German: metadata (index.de.ts), documentation (docs.de.ts) and the texts of
 * the demonstration (demo.de.ts).
 *
 *   npx vitest run src/i18n/patterns.test.tsx                               — all patterns
 *   I18N_PATTERNS=tooltip,popover npx vitest run src/i18n/patterns.test.tsx — some
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { DemoStage } from '@/components/preview/DemoStage'
import { DemoController } from '@/engine/playback/controller'
import { ScriptBuilder } from '@/engine/script/builder'
import { PATTERNS } from '@/registry/patterns'
import { hasTranslatedDocs, patternFor } from '@/registry/localize'
import type { AnyPattern, DemoVariant } from '@/registry/types'
import { useSettings } from '@/stores/settings'
import { alternateConfig } from '@/tests/pattern-contract'
import { bundleOf, loadLanguage } from './core'
import type { Keep } from './demo'
import { hasWord, markers, scanSource } from './scan'

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const only = (env.I18N_PATTERNS ?? '').split(',').map((entry) => entry.trim()).filter(Boolean)
const patterns = PATTERNS.filter((pattern) => only.length === 0 || only.includes(pattern.slug))

const catalogs = import.meta.glob<{ default: Record<string, string>; keep?: Keep }>('../patterns/*/demo.de.ts')
const demoSources = import.meta.glob<string>('../patterns/*/demo.tsx', { query: '?raw', import: 'default' })
const docsTexts = import.meta.glob<{ implementation: (config: unknown) => Record<string, { explanation: string; notes?: string[] }> }>('../patterns/*/docs.de.ts')

const needsTranslation = hasWord

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** `{count} Tage` matches "7 Tage". */
const asPattern = (value: string) => new RegExp(`^${value.split(/\{\w+\}/).map(escape).join('[\\s\\S]+?')}$`)
const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()
/** A sentence with markup (`t.rich`) is shown as several text nodes: one per part between the tags. */
const shownParts = (value: string) => (/<\/?\w+\/?>/.test(value) ? value.split(/<\/?\w+\/?>/).map(normalize).filter(Boolean) : [value])

async function germanTexts(pattern: AnyPattern, size: 'stage' | 'card', variant: DemoVariant) {
  const controller = new DemoController({ mode: size === 'card' ? 'thumbnail' : 'manual' })
  const view = render(
    <div style={{ width: size === 'card' ? 320 : 880, height: size === 'card' ? 190 : 520 }}>
      <DemoStage pattern={pattern} controller={controller} config={pattern.defaults} variant={variant} size={size} />
    </div>,
  )
  for (let i = 0; i < 20 && !view.container.querySelector('[data-demo-root]'); i++) {
    await act(() => new Promise((resolve) => queueMicrotask(() => resolve(undefined))))
    await act(async () => {
      await pattern.demo()
    })
  }
  const root = view.container.querySelector('[data-demo-root]')
  const texts: string[] = []
  if (root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement?.closest('style, script')) continue
      texts.push(normalize(node.textContent ?? ''))
    }
    for (const element of root.querySelectorAll('[aria-label], [placeholder], [title], [alt], [aria-valuetext], [aria-roledescription]')) {
      for (const name of ['aria-label', 'placeholder', 'title', 'alt', 'aria-valuetext', 'aria-roledescription']) {
        const value = element.getAttribute(name)
        if (value) texts.push(normalize(value))
      }
    }
  }
  controller.dispose()
  cleanup()
  return { mounted: !!root, texts: [...new Set(texts)].filter(needsTranslation) }
}

beforeAll(async () => {
  await loadLanguage('de')
  act(() => useSettings.setState({ language: 'de' }))
})
afterAll(() => {
  act(() => useSettings.setState({ language: 'en' }))
})

describe.each(patterns.map((pattern) => pattern.slug))('%s in German', (slug) => {
  const english = PATTERNS.find((pattern) => pattern.slug === slug)!

  it('translates the metadata completely (index.de.ts)', () => {
    const translation = bundleOf('de')?.patterns[slug]
    expect(translation, 'index.de.ts is missing').toBeDefined()
    const t = translation!
    for (const [field, text] of Object.entries({ shortDescription: t.shortDescription, description: t.description, performanceNote: t.performanceNote, interactionLabel: t.interactionLabel, trigger: t.trigger, instruction: t.instruction })) {
      expect(text.trim().length, field).toBeGreaterThan(3)
    }
    expect(t.shortDescription.length, 'shortDescription is shown on the card: at most 160 characters').toBeLessThanOrEqual(160)
    if (t.name !== undefined) expect(t.name.trim().length).toBeGreaterThan(1)
    expect(t.searchKeywords.length).toBeGreaterThan(0)
    expect(t.tags.length).toBeGreaterThan(0)
    expect(t.techniques.length, 'techniques: same length as the English list').toBe(english.techniques.length)
    expect(Object.keys(t.parameters).sort(), 'parameters').toEqual(english.parameters.map((parameter) => parameter.key).sort())
    for (const parameter of english.parameters) {
      const text = t.parameters[parameter.key]
      expect(text?.label.trim().length, `${parameter.key}.label`).toBeGreaterThan(0)
      expect(!!text?.description, `${parameter.key}.description`).toBe(!!parameter.description)
      expect(!!text?.group, `${parameter.key}.group`).toBe(!!parameter.group)
      if (parameter.type === 'select' || parameter.type === 'segmented') {
        expect(Object.keys(text?.options ?? {}).sort(), `${parameter.key}.options`).toEqual(parameter.options.map((option) => option.value).sort())
      } else {
        expect(text?.options, `${parameter.key}.options`).toBeUndefined()
      }
    }
    expect(Object.keys(t.presets).sort(), 'presets').toEqual(english.presets.map((preset) => preset.id).sort())
    for (const preset of english.presets) expect(!!t.presets[preset.id]?.description, `preset ${preset.id}.description`).toBe(!!preset.description)
    expect(!!t.comparison, 'comparison').toBe(!!english.comparison)
    expect(Object.keys(t.related).sort(), 'related').toEqual(english.relatedPatterns.map((related) => related.slug).sort())
    for (const reason of Object.values(t.related)) expect(reason.trim().length).toBeGreaterThan(10)
  })

  it('translates the documentation completely (docs.de.ts)', async () => {
    expect(hasTranslatedDocs(slug), 'docs.de.ts is missing').toBe(true)
    const source = await english.docs()
    const docs = await patternFor(slug, 'de')!.docs()
    const lengths = (value: unknown): unknown => {
      if (Array.isArray(value)) return value.map(lengths)
      if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, lengths(entry)]))
      return typeof value === 'string' ? (value.trim() ? 'text' : 'EMPTY') : typeof value
    }
    // Same sections, the same number of list entries, nothing empty.
    expect(lengths(docs.documentation)).toEqual(lengths(source.documentation))
    expect(docs.documentation.references).toEqual(source.documentation.references)

    const examples = source.implementation(english.defaults)
    const translated = await docsTexts[`../patterns/${slug}/docs.de.ts`]()
    const texts = translated.implementation(english.defaults)
    expect(Object.keys(texts).sort(), 'implementation: one entry per example id').toEqual(examples.map((example) => example.id).sort())
    for (const example of examples) {
      expect(texts[example.id].explanation.trim().length, `${example.id}.explanation`).toBeGreaterThan(10)
      expect(texts[example.id].notes?.length ?? 0, `${example.id}.notes`).toBe(example.notes?.length ?? 0)
    }
    expect(docs.implementation(english.defaults).map((example) => example.code)).toEqual(examples.map((example) => example.code))

    const prompt = docs.prompt(english.defaults)
    expect(prompt.length).toBeGreaterThan(200)
    expect(prompt, 'the prompt is still English').not.toBe(source.prompt(english.defaults))
    const changed = alternateConfig(english)
    if (changed && source.prompt(changed) !== source.prompt(english.defaults)) expect(docs.prompt(changed), 'the German prompt ignores the configuration').not.toBe(prompt)
  })

  it('translates every text of the demonstration (demo.de.ts)', async () => {
    const load = catalogs[`../patterns/${slug}/demo.de.ts`]
    expect(load, 'demo.de.ts is missing').toBeDefined()
    const catalog = await load()
    const de = catalog.default
    const keep = catalog.keep ?? []
    const demo = await english.demo()
    expect(typeof demo.t, 'demo.tsx must export `t = demoText({ de })`').toBe('function')

    const scan = scanSource('demo.tsx', await demoSources[`../patterns/${slug}/demo.tsx`]())
    const kept = (text: string) => keep.some((entry) => (typeof entry === 'string' ? entry === text : entry.test(text)))
    expect(scan.raw.map((finding) => `demo.tsx:${finding.line}  ${finding.text}`), 'wrap these in t(…)').toEqual([])
    expect(
      scan.expressions.filter((finding) => !kept(finding.text)).map((finding) => `demo.tsx:${finding.line}  ${finding.text}`),
      'text chosen inside a JSX expression: wrap each in t(…), or list it in `keep` if it is identical in German on purpose',
    ).toEqual([])
    expect(
      scan.prose.filter((finding) => !Object.hasOwn(de, finding.text) && !kept(finding.text)).map((finding) => `demo.tsx:${finding.line}  ${finding.text}`),
      'English text literals: each needs an entry in demo.de.ts (and t(…) where it is shown), or belongs in `keep` if it is identical in German on purpose',
    ).toEqual([])
    const keys = [...scan.keys, ...scan.scriptKeys]
    expect(keys.filter((key) => !Object.hasOwn(de, key.text)).map((key) => `demo.tsx:${key.line}  ${key.text}`), 'missing in demo.de.ts').toEqual([])
    expect(Object.keys(de).filter((key) => !scan.literals.has(key)), 'entries of demo.de.ts that demo.tsx does not use').toEqual([])
    expect(Object.entries(de).filter(([key, value]) => markers(key) !== markers(value) || !value.trim()).map(([key]) => key), 'placeholders differ').toEqual([])

    // What the German demo actually shows comes from the catalogue (or is declared in `keep`).
    const values = Object.values(de).flatMap(shownParts).map(asPattern)
    const allowed = (text: string) => values.some((value) => value.test(text)) || kept(text)
    const pattern = patternFor(slug, 'de')!
    const runs: Array<['stage' | 'card', DemoVariant]> = [['stage', 'enhanced'], ['card', 'enhanced']]
    if (english.supports.comparison) runs.push(['stage', 'baseline'])
    for (const [size, variant] of runs) {
      const { mounted, texts } = await germanTexts(pattern, size, variant)
      expect(mounted, `${size}/${variant} mounts`).toBe(true)
      expect(texts.filter((text) => !allowed(text)), `${size}/${variant}: shown but neither in demo.de.ts nor in keep`).toEqual([])
      // The script builds in German too.
      expect(() => demo.script(new ScriptBuilder(demo.t), { config: english.defaults, variant, size })).not.toThrow()
    }
  })
})
