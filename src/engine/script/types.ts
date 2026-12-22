import type { DemoClock } from '../clock'
import type { OverlayStore, PointerKind } from '../pointer-simulation/overlay-store'
import type { PointerSimulator } from '../pointer-simulation/simulator'
import type { DemoVariant, PatternConfig } from '@/registry/types'

/** A place in a demo: screen pixels from the top-left corner of the demo root. */
export type Point = { x: number; y: number }

/**
 * Where the simulated pointer should go. Coordinates are resolved at run time, so targets
 * follow elements that move.
 *
 *  - `'[data-demo="save"]'`                        centre of the first match inside the demo root
 *  - `{ selector, anchor: [0.9, 0.5] }`            a point inside the element (fractions of its box)
 *  - `{ selector, offset: [24, -8] }`              centre (or anchor) plus an offset in layout pixels
 *  - `{ at: [0.5, 0.25] }`                         fractions of the demo root's box
 *  - `{ point: { x: 40, y: 80 } }`                 layout pixels from the demo root's top-left corner
 *  - `(root) => Element | Point | null`            custom resolution (a Point is measured on screen from the
 *                                                  root's top-left corner, as getBoundingClientRect() reports it)
 */
export type Target =
  | string
  | { selector: string; anchor?: [number, number]; offset?: [number, number]; index?: number }
  | { at: [number, number]; offset?: [number, number] }
  | { point: Point }
  | ((root: HTMLElement) => Element | Point | null)

export type DemoApi = Record<string, (...args: never[]) => unknown>

export interface DemoTimeline {
  /** Natural duration in ms at 1× speed. */
  duration: number
  /** Renders the demonstration at progress p (0–1). Must be a pure function of p. */
  render: (progress: number) => void
}

export interface StageSettings {
  showCaptions: boolean
  showNotices: boolean
  showClickIndicators: boolean
}

export interface ScriptRuntime {
  root: HTMLElement
  clock: DemoClock
  signal: AbortSignal
  pointer: PointerSimulator
  overlay: OverlayStore
  settings: StageSettings
  /** Imperative API registered by the demo through useDemoApi(). */
  api: DemoApi
  timeline: DemoTimeline | null
  sleep(ms: number): Promise<void>
  /** Drives `onFrame` with eased progress 0→1 over `duration` ms of engine time. */
  animate(duration: number, onFrame: (progress: number) => void, easing?: (t: number) => number): Promise<void>
  /** Resolves a target to a place in the demo (relative to the demo root, so it survives a scrolling page). */
  resolve(target: Target): Point | null
  resolveElement(target: Target): Element | null
  throwIfAborted(): void
}

export interface ScriptStep {
  kind: string
  /** Nominal duration at 1× speed (used for progress and markers). */
  duration: number
  /** Chapter label shown on the progress bar. */
  label?: string
  /** What the step does, as text: a script whose steps say the same is the same script (`scriptOutline`). */
  detail?: string
  run(runtime: ScriptRuntime): Promise<void> | void
}

export type ScriptItem = ScriptStep | ScriptItem[] | null | false | undefined

export interface ScriptContext<C extends PatternConfig = PatternConfig> {
  config: C
  variant: DemoVariant
  size: 'card' | 'stage'
}

export type ScriptFactory<C extends PatternConfig = PatternConfig> = (
  b: import('./builder').ScriptBuilder,
  context: ScriptContext<C>,
) => ScriptItem[]

export type { PointerKind }
