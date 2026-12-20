import type { ComponentType } from 'react'
import type { CategoryId } from './categories'
import type {
  Difficulty,
  Environment,
  MotionType,
  NameStatus,
  PatternType,
  PerformanceClass,
  Platform,
  Trigger,
} from './taxonomy'
import type { ScriptFactory } from '@/engine/script/types'
import type { DemoText } from '@/i18n/demo'
import type { Language } from '@/i18n/language'

/* ———————————————————— Configuration ———————————————————— */

export type ConfigValue = number | string | boolean
export type PatternConfig = Record<string, ConfigValue>

interface ParameterBase {
  /** Key in the configuration object. */
  key: string
  label: string
  /** One sentence explaining the practical effect; shown as a tooltip. */
  description?: string
  /** Optional heading used to group controls in the parameter inspector. */
  group?: string
  /** Short query-string key for shareable URLs (defaults to `key`). */
  urlKey?: string
}

export interface NumberParameter extends ParameterBase {
  type: 'number'
  min: number
  max: number
  step: number
  unit?: 'ms' | 'px' | 'deg' | '%' | '×' | 's' | 'items' | ''
  /** Decimal places shown in the value label. Defaults to the precision of `step`. */
  precision?: number
}

export interface SelectParameter extends ParameterBase {
  type: 'select' | 'segmented'
  options: ReadonlyArray<{ value: string; label: string }>
}

export interface BooleanParameter extends ParameterBase {
  type: 'boolean'
}

export interface ColorParameter extends ParameterBase {
  type: 'color'
}

/** A CSS easing selector: value is a CSS easing string such as `cubic-bezier(0.22, 1, 0.36, 1)`. */
export interface EasingParameter extends ParameterBase {
  type: 'easing'
}

export type ParameterDefinition =
  | NumberParameter
  | SelectParameter
  | BooleanParameter
  | ColorParameter
  | EasingParameter

export interface PatternPreset<C extends PatternConfig = PatternConfig> {
  id: string
  /** e.g. Subtle, Balanced, Expressive, Snappy, Smooth, Bouncy */
  name: string
  description?: string
  values: Partial<C>
}

/* ———————————————————— Demonstration ———————————————————— */

/**
 * automatic — the scripted demonstration drives the demo (real events through the simulated pointer).
 * manual    — the user interacts directly.
 * step      — Step Through: the demo renders the state of `step`.
 * thumbnail — idle library card preview (non-interactive, may autoplay on hover).
 */
export type DemoMode = 'automatic' | 'manual' | 'step' | 'thumbnail'

/**
 * Comparison variants (spec §17). `enhanced` is the pattern itself; `baseline` is the
 * "without / abrupt / poor" version shown on the left in comparison mode.
 */
export type DemoVariant = 'enhanced' | 'baseline'

export interface DemoProps<C extends PatternConfig = PatternConfig> {
  config: C
  mode: DemoMode
  variant: DemoVariant
  /** Current Step Through index when mode === 'step'. */
  step: number
  /** Rendering context — card previews are small and must stay legible. */
  size: 'card' | 'stage'
}

export interface StepDefinition {
  title: string
  description: string
  /** CSS selector (inside the demo root) of the element that changes in this step. */
  highlight?: string
  /** The property or concept that changes, shown as a label, e.g. "transform: scale(0.96)". */
  property?: string
}

export interface DemoModule<C extends PatternConfig = PatternConfig> {
  default: ComponentType<DemoProps<C>>
  /** The automatic demonstration. */
  script: ScriptFactory<C>
  /** Step Through stages (only for patterns with supports.stepThrough). */
  steps?: StepDefinition[]
  /**
   * The demo's texts in the application language (`export const t = demoText({ de })`). The stage uses it for
   * the captions, notices and chapter marks of the script and for the Step Through texts.
   */
  t?: DemoText
}

/* ———————————————————— Documentation ———————————————————— */

export interface Reference {
  title: string
  url: string
  /** e.g. 'MDN', 'W3C', 'WAI-ARIA APG', 'Apple HIG', 'Research' */
  source: string
}

export interface PatternDocumentation {
  overview: {
    whatItIs: string
    howItWorks: string
    trigger: string
    whyUseful: string
    userExperience: string
    commonlyUsed: string[]
  }
  technical: {
    animationProperties: string[]
    implementationTechniques: string[]
    suggestedTiming: string
    suggestedEasing: string
    performance: string[]
    accessibility: string[]
    /** Browser support notes for APIs that are new or not universal. Never invent data. */
    compatibility?: string[]
  }
  bestPractices: {
    whenToUse: string[]
    whenNotToUse: string[]
    recommendedBehavior: string[]
    commonMistakes: string[]
    mobile: string[]
    reducedMotion: string
  }
  useCases: Array<{ context: string; example: string }>
  /** Why an informal source name was interpreted the way it was (spec §39). */
  interpretationNote?: string
  references: Reference[]
}

export type CodeLanguage = 'html' | 'css' | 'js' | 'ts' | 'tsx' | 'jsx' | 'json' | 'bash'

export interface ImplementationExample {
  id: string
  /** Tab label, e.g. "CSS", "React + TypeScript", "Motion for React" */
  label: string
  language: CodeLanguage
  code: string
  explanation: string
  dependencies?: string[]
  notes?: string[]
}

export interface DocsModule<C extends PatternConfig = PatternConfig> {
  documentation: PatternDocumentation
  /** Generated from the live configuration so the code always matches the preview. */
  implementation: (config: C) => ImplementationExample[]
  /** Ready-to-use prompt for AI coding assistants, reflecting the live configuration. */
  prompt: (config: C) => string
  /** Plain CSS when CSS alone expresses the technique (enables "Copy CSS"). */
  css?: (config: C) => string
}

/* ———————————————————— Pattern definition ———————————————————— */

export interface RelatedPattern {
  slug: string
  /** One short sentence: why this pattern is related. */
  reason: string
}

export interface PatternSupports {
  /** Has an automatic demonstration (required: true for every pattern). */
  playback: true
  manual: boolean
  /** Before/after comparison with a `baseline` variant. */
  comparison: boolean
  stepThrough: boolean
  /** The demonstration is a pure function of time and can be scrubbed. */
  seek: boolean
  /** The demo reacts to the preview width (responsive preview sizes are offered). */
  responsivePreview: boolean
  /** A reduced-motion alternative is demonstrated when reduced motion is preferred. */
  reducedMotionAlternative: boolean
}

export interface PatternDefinition<C extends PatternConfig = PatternConfig> {
  /** Stable identifier, equal to the slug. */
  id: string
  slug: string
  /** Set on translated copies (see registry/localize.ts); the definitions in src/patterns are English and omit it. */
  language?: Language
  /** Position in the collection: 1–38 for the original set; later patterns continue the sequence. */
  number: number
  name: string
  nameStatus: NameStatus
  /**
   * The exact name from the original source collection (patterns 1–38), kept as a searchable alias.
   * Patterns added later have no source name and omit it.
   */
  originalName?: string
  aliases: string[]
  shortDescription: string
  description: string
  categories: CategoryId[]
  tags: string[]
  /** Natural-language phrases people use, e.g. "button follows mouse". */
  searchKeywords: string[]
  classification: {
    types: PatternType[]
    triggers: Trigger[]
    motion: MotionType[]
    platforms: Platform[]
    environments: Environment[]
    performance: PerformanceClass
    /** Why the effect is cheap or expensive. */
    performanceNote: string
  }
  /** Short label shown on cards, e.g. "Pointer Interaction". */
  interactionLabel: string
  /** Human-readable trigger, e.g. "Pointer movement within an activation radius". */
  trigger: string
  difficulty: Difficulty
  techniques: string[]
  cssProperties: string[]
  jsApis: string[]
  parameters: ParameterDefinition[]
  defaults: C
  presets: PatternPreset<C>[]
  supports: PatternSupports
  comparison?: {
    baselineLabel: string
    enhancedLabel: string
    description: string
  }
  /** Contextual instruction for manual mode, e.g. "Move your pointer around the button." */
  instruction: string
  relatedPatterns: RelatedPattern[]
  /** ISO dates — power "Recently Added" / "Recently Updated" sorting. */
  addedAt: string
  updatedAt: string
  demo: () => Promise<DemoModule<C>>
  docs: () => Promise<DocsModule<C>>
}

export type AnyPattern = PatternDefinition<PatternConfig>

/** Identity helper that preserves the configuration type for authoring. */
export function definePattern<C extends PatternConfig>(definition: PatternDefinition<C>): PatternDefinition<C> {
  return definition
}
