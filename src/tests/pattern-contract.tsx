/**
 * The contract every pattern must satisfy. Used by `src/registry/registry.test.ts` for all registered
 * patterns and by the test file that `npm run pattern:create` generates for a new pattern.
 */
import { StrictMode } from 'react'
import { describe, expect, it } from 'vitest'
import { act, cleanup, render } from '@testing-library/react'
import { getPattern } from '@/registry/patterns'
import { CATEGORY_IDS } from '@/registry/categories'
import { DIFFICULTIES, ENVIRONMENTS, MOTION_TYPES, NAME_STATUSES, PATTERN_TYPES, PERFORMANCE_CLASSES, PLATFORMS, TRIGGERS } from '@/registry/taxonomy'
import { sanitizeConfig, validateValue } from '@/engine/configuration/schema'
import { NOTICE_HOLD, ScriptBuilder } from '@/engine/script/builder'
import type { ScriptItem, ScriptStep } from '@/engine/script/types'
import { DemoController } from '@/engine/playback/controller'
import { DemoStage } from '@/components/preview/DemoStage'
import type { AnyPattern, DemoVariant, PatternConfig } from '@/registry/types'

export function flattenScript(items: ScriptItem[]): ScriptStep[] {
  const out: ScriptStep[] = []
  const visit = (item: ScriptItem) => {
    if (!item) return
    if (Array.isArray(item)) item.forEach(visit)
    else out.push(item)
  }
  items.forEach(visit)
  return out
}

/** A valid configuration that differs from the defaults in the first numeric/boolean/select parameter. */
export function alternateConfig(pattern: AnyPattern): PatternConfig | null {
  for (const parameter of pattern.parameters) {
    const current = pattern.defaults[parameter.key]
    let next: unknown
    if (parameter.type === 'number') next = current === parameter.max ? parameter.min : parameter.max
    else if (parameter.type === 'boolean') next = !current
    else if ((parameter.type === 'select' || parameter.type === 'segmented') && parameter.options.length > 1)
      next = parameter.options.find((option) => option.value !== current)?.value
    if (next === undefined) continue
    return sanitizeConfig(pattern.parameters, pattern.defaults, { ...pattern.defaults, [parameter.key]: next })
  }
  return null
}

/** Both sides are the same experiment under other conditions, measured and explained the same way. */
const SAME_ON_BOTH_SIDES = new Set(['fitts-law', 'hick-hyman-law'])

/** The shortest time a notice may stand, at normal speed: about eight words, for somebody who also watches the demonstration. */
const READING_TIME = 1200

/** The text of a caption or a notice: the first thing its description names. */
const textOf = (step: ScriptStep): string | null => (step.detail ? (JSON.parse(step.detail) as [string | null])[0] : null)

/** Every configuration that differs from the defaults in one setting: each switch, each option, both ends of each number. */
export function singleSettings(pattern: AnyPattern): Array<{ name: string; config: PatternConfig }> {
  return pattern.parameters.flatMap((parameter) => {
    const current = pattern.defaults[parameter.key]
    const values: unknown[] =
      parameter.type === 'boolean' ? [!current]
      : parameter.type === 'number' ? [parameter.min, parameter.max]
      : parameter.type === 'select' || parameter.type === 'segmented' ? parameter.options.map((option) => option.value)
      : []
    return values
      .filter((value) => value !== current)
      .map((value) => ({ name: `${parameter.key}=${String(value)}`, config: sanitizeConfig(pattern.parameters, pattern.defaults, { ...pattern.defaults, [parameter.key]: value }) }))
  })
}

/**
 * Mounts as the application does on the development server: in strict mode, where React runs the effects of a mount
 * twice. `strict: false` mounts as the production build does.
 */
async function mount(pattern: AnyPattern, size: 'stage' | 'card', variant: DemoVariant, strict = true) {
  const controller = new DemoController({ mode: size === 'card' ? 'thumbnail' : 'manual' })
  const stage = (
    <div style={{ width: size === 'card' ? 320 : 880, height: size === 'card' ? 190 : 520 }}>
      <DemoStage pattern={pattern} controller={controller} config={pattern.defaults} variant={variant} size={size} />
    </div>
  )
  const view = render(strict ? <StrictMode>{stage}</StrictMode> : stage)
  // Let the lazy demo module resolve and effects run.
  for (let i = 0; i < 20 && !view.container.querySelector('[data-demo-root]') && !view.container.querySelector('[role="alert"]'); i++) {
    await act(() => new Promise((resolve) => queueMicrotask(() => resolve(undefined))))
    await act(async () => {
      await pattern.demo()
    })
  }
  const failure = view.container.querySelector('[role="alert"]')
  const root = view.container.querySelector('[data-demo-root]')
  const errorText = failure?.textContent ?? ''
  // A demo at rest has not been asked for anything: the keyboard focus stays where the person has it.
  const active = document.activeElement
  const focused = root && active && active !== root && root.contains(active) ? describeElement(active) : root?.querySelector('[data-emulated-focus]') ? `${describeElement(root.querySelector('[data-emulated-focus]')!)} (emulated)` : ''
  const text = root?.textContent ?? ''
  controller.dispose()
  cleanup()
  return { errorText, rendered: !!root && !failure, content: root?.innerHTML.length ?? 0, focused, text }
}

const describeElement = (element: Element) => `<${element.tagName.toLowerCase()}${element.getAttribute('data-demo') ? ` data-demo="${element.getAttribute('data-demo')}"` : ''}>`

/**
 * Renders a pattern's demo inside a real DemoStage (manual mode) for behaviour tests. jsdom has no
 * layout, so assert on state and DOM, not on geometry.
 */
export async function renderDemo(slug: string, options: { size?: 'stage' | 'card'; variant?: DemoVariant; config?: Partial<PatternConfig>; reducedMotion?: boolean } = {}) {
  const pattern = getPattern(slug)
  if (!pattern) throw new Error(`Unknown pattern ${slug}`)
  const size = options.size ?? 'stage'
  const controller = new DemoController({ mode: 'manual' })
  const stage = (config?: Partial<PatternConfig>) => (
    <div style={{ width: size === 'card' ? 320 : 880, height: size === 'card' ? 190 : 520 }}>
      <DemoStage
        pattern={pattern}
        controller={controller}
        config={sanitizeConfig(pattern.parameters, pattern.defaults, { ...pattern.defaults, ...config })}
        variant={options.variant ?? 'enhanced'}
        size={size}
        reducedMotion={options.reducedMotion}
      />
    </div>
  )
  const view = render(stage(options.config))
  await act(async () => {
    await pattern.demo()
  })
  for (let i = 0; i < 20 && !view.container.querySelector('[data-demo-root]'); i++)
    await act(() => new Promise((resolve) => queueMicrotask(() => resolve(undefined))))
  const root = view.container.querySelector<HTMLElement>('[data-demo-root]')
  if (!root) throw new Error(`${slug}: the demo did not mount`)
  return {
    root,
    controller,
    /** Changes parameters while the demo is shown, as the Configure panel does. */
    configure: (config: Partial<PatternConfig>) => act(() => view.rerender(stage({ ...options.config, ...config }))),
    unmount: () => {
      view.unmount()
      controller.dispose()
    },
  }
}

export function describePatternContract(slug: string) {
  describe(slug, () => {
    const pattern = getPattern(slug)

    it('is registered with complete, valid metadata', () => {
      expect(pattern, `${slug} is not registered`).toBeDefined()
      const p = pattern!
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(p.shortDescription.length).toBeGreaterThan(20)
      expect(p.shortDescription.length).toBeLessThanOrEqual(140)
      expect(p.description.length).toBeGreaterThan(60)
      expect(p.instruction.length).toBeGreaterThan(10)
      expect(p.searchKeywords.length).toBeGreaterThan(0)
      expect(p.categories.length).toBeGreaterThan(0)
      for (const c of p.categories) expect(CATEGORY_IDS).toContain(c)
      for (const v of p.classification.types) expect(Object.keys(PATTERN_TYPES)).toContain(v)
      for (const v of p.classification.triggers) expect(Object.keys(TRIGGERS)).toContain(v)
      for (const v of p.classification.motion) expect(Object.keys(MOTION_TYPES)).toContain(v)
      for (const v of p.classification.platforms) expect(Object.keys(PLATFORMS)).toContain(v)
      for (const v of p.classification.environments) expect(Object.keys(ENVIRONMENTS)).toContain(v)
      expect(Object.keys(PERFORMANCE_CLASSES)).toContain(p.classification.performance)
      expect(Object.keys(DIFFICULTIES)).toContain(p.difficulty)
      expect(Object.keys(NAME_STATUSES)).toContain(p.nameStatus)
      expect(p.supports.playback).toBe(true)
      if (p.supports.comparison) expect(p.comparison).toBeDefined()
      expect(p.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      for (const related of p.relatedPatterns) {
        expect(getPattern(related.slug), `related ${related.slug}`).toBeDefined()
        expect(related.slug).not.toBe(p.slug)
        expect(related.reason.length).toBeGreaterThan(10)
      }
    })

    it('has a valid configuration schema, defaults and presets', () => {
      const p = pattern!
      const keys = p.parameters.map((parameter) => parameter.key)
      expect(new Set(keys).size).toBe(keys.length)
      const urlKeys = p.parameters.map((parameter) => parameter.urlKey ?? parameter.key)
      expect(new Set(urlKeys).size).toBe(urlKeys.length)
      for (const parameter of p.parameters) expect(validateValue(parameter, p.defaults[parameter.key]), `default ${parameter.key}`).toBe(p.defaults[parameter.key])
      expect(Object.keys(p.defaults).sort()).toEqual([...keys].sort())
      for (const preset of p.presets)
        for (const [key, value] of Object.entries(preset.values)) {
          const parameter = p.parameters.find((x) => x.key === key)
          expect(parameter, `preset ${preset.id}: unknown key ${key}`).toBeDefined()
          expect(validateValue(parameter!, value), `preset ${preset.id}.${key}`).toBe(value)
        }
    })

    it('documents the pattern completely', async () => {
      const docs = await pattern!.docs()
      const d = docs.documentation
      for (const text of [d.overview.whatItIs, d.overview.howItWorks, d.overview.trigger, d.overview.whyUseful, d.overview.userExperience])
        expect(text.length).toBeGreaterThan(20)
      expect(d.technical.implementationTechniques.length).toBeGreaterThan(0)
      expect(d.technical.accessibility.length).toBeGreaterThan(0)
      expect(d.bestPractices.whenToUse.length).toBeGreaterThan(0)
      expect(d.bestPractices.whenNotToUse.length).toBeGreaterThan(0)
      expect(d.bestPractices.commonMistakes.length).toBeGreaterThan(0)
      expect(d.bestPractices.reducedMotion.length).toBeGreaterThan(10)
      expect(d.useCases.length).toBeGreaterThan(0)
      for (const reference of d.references) expect(reference.url).toMatch(/^https:\/\//)
    })

    it('generates implementation code and an AI prompt from the live configuration', async () => {
      const p = pattern!
      const docs = await p.docs()
      const examples = docs.implementation(p.defaults)
      expect(examples.length).toBeGreaterThan(0)
      for (const example of examples) expect(example.code.trim().length).toBeGreaterThan(40)
      expect(docs.prompt(p.defaults).length).toBeGreaterThan(200)
      const changed = alternateConfig(p)
      if (changed) {
        const render = (config: PatternConfig) => docs.prompt(config) + docs.implementation(config).map((e) => e.code).join('\n') + (docs.css?.(config) ?? '')
        expect(render(changed), 'prompt/code ignore the configuration').not.toBe(render(p.defaults))
      }
    })

    it('has automatic demonstrations for the stage and the card preview', async () => {
      const p = pattern!
      const demo = await p.demo()
      expect(typeof demo.default).toBe('function')
      const variants: DemoVariant[] = p.supports.comparison ? ['enhanced', 'baseline'] : ['enhanced']
      for (const size of ['stage', 'card'] as const)
        for (const variant of variants) {
          const steps = flattenScript(demo.script(new ScriptBuilder(), { config: p.defaults, variant, size }))
          const total = steps.reduce((sum, step) => sum + step.duration, 0)
          expect(steps.length, `${size}/${variant} steps`).toBeGreaterThan(1)
          expect(total, `${size}/${variant} duration`).toBeGreaterThan(800)
          expect(total, `${size}/${variant} duration`).toBeLessThan(30_000)
        }
      if (p.supports.stepThrough) expect(demo.steps?.length ?? 0).toBeGreaterThan(1)
    })

    it('has an automatic demonstration for every setting', async () => {
      const p = pattern!
      const demo = await p.demo()
      const variants: DemoVariant[] = p.supports.comparison ? ['enhanced', 'baseline'] : ['enhanced']
      const settings = [{ name: 'defaults', config: p.defaults }, ...singleSettings(p)]
      for (const { name, config } of settings)
        for (const size of ['stage', 'card'] as const)
          for (const variant of variants) {
            const steps = flattenScript(demo.script(new ScriptBuilder(), { config, variant, size }))
            const run = `${name}, ${size}/${variant}`
            expect(steps.filter((step) => !Number.isFinite(step.duration) || step.duration < 0).map((step) => step.kind), `${run}: steps without a duration`).toEqual([])
            expect(steps.reduce((sum, step) => sum + step.duration, 0), `${run} duration`).toBeGreaterThan(500)
            // A notice points at something; one that only repeats the caption below it says nothing.
            let caption: string | null = null
            for (const step of steps) {
              if (step.kind === 'caption') caption = textOf(step)
              else if (step.kind === 'notice') expect(textOf(step), `${run}: a notice repeats the caption`).not.toBe(caption)
            }
          }
    })

    it.runIf(pattern?.supports.comparison)('tells on the baseline side what happens there', async () => {
      const p = pattern!
      const demo = await p.demo()
      const said = (variant: DemoVariant) =>
        flattenScript(demo.script(new ScriptBuilder(), { config: p.defaults, variant, size: 'stage' }))
          .filter((step) => step.kind === 'caption' || step.kind === 'notice')
          .map(textOf)
          .filter((text) => text !== null)
      const enhanced = new Set(said('enhanced'))
      const own = said('baseline').filter((text) => !enhanced.has(text))
      // The same sentences on both sides are wrong on one of them: "the menu works from the keyboard" next to one that does not.
      if (SAME_ON_BOTH_SIDES.has(slug)) expect(own).toEqual([])
      else expect(own.length, 'every sentence of the baseline is one of the enhanced side').toBeGreaterThan(0)
    })

    it('leaves every notice on the screen long enough to be read', async () => {
      const p = pattern!
      const demo = await p.demo()
      const hurried: string[] = []
      for (const variant of (p.supports.comparison ? ['enhanced', 'baseline'] : ['enhanced']) as DemoVariant[]) {
        const steps = flattenScript(demo.script(new ScriptBuilder(), { config: p.defaults, variant, size: 'stage' }))
        const notices: Array<{ at: number; hold: number; text: string | null }> = []
        let at = 0
        for (const step of steps) {
          if (step.kind === 'notice') notices.push({ at, hold: (JSON.parse(step.detail!) as [string, { hold?: number }])[1].hold ?? NOTICE_HOLD, text: textOf(step) })
          at += step.duration
        }
        // A notice ends with its time, with the next notice or with the demonstration, whichever comes first.
        notices.forEach((notice, i) => {
          const shown = Math.min(notice.hold, (notices[i + 1]?.at ?? at) - notice.at)
          if (shown < READING_TIME) hurried.push(`${variant}: ${Math.round(shown)} ms for “${notice.text}”`)
        })
      }
      expect(hurried).toEqual([])
    })

    it('mounts in the stage and as a card preview without errors', async () => {
      const p = pattern!
      const runs: Array<['stage' | 'card', DemoVariant]> = [['stage', 'enhanced'], ['card', 'enhanced']]
      if (p.supports.comparison) runs.push(['stage', 'baseline'])
      for (const [size, variant] of runs) {
        const result = await mount(p, size, variant)
        expect(result.errorText, `${size}/${variant}`).toBe('')
        expect(result.rendered, `${size}/${variant} rendered`).toBe(true)
        expect(result.content, `${size}/${variant} has content`).toBeGreaterThan(50)
        expect(result.focused, `${size}/${variant} takes the focus when it mounts`).toBe('')
        // An effect that skips its first run with a flag runs once too often in strict mode: the demo would start
        // with other content on the development server than in the build (a status message nobody caused).
        const built = await mount(p, size, variant, false)
        expect(result.text, `${size}/${variant} starts with other content in strict mode than without`).toBe(built.text)
      }
    })
  })
}
