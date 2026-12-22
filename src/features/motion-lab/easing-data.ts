import { EASING_PRESETS, cubicBezier, steps, toLinearCss, type EasingFn } from '@/engine/animation/easing'
import { msg, type Vars } from '@/i18n'

export type Bez = [number, number, number, number]
/** How far the values of a cubic-bezier may be set beyond the start (0) and the end (1). CSS itself knows no limit. */
export const BEZIER_Y = [-2, 3] as const
export type StepPosition = 'jump-end' | 'jump-start' | 'jump-none' | 'jump-both'

/** The native CSS keywords; each is defined by the CSS spec as an exact cubic-bezier(). */
export const CSS_KEYWORDS: ReadonlyArray<{ id: string; label: string; css: string; bez: Bez }> = [
  { id: 'linear', label: 'Linear', css: 'linear', bez: [0, 0, 1, 1] },
  { id: 'ease', label: 'Ease', css: 'ease', bez: [0.25, 0.1, 0.25, 1] },
  { id: 'ease-in', label: 'Ease In', css: 'ease-in', bez: [0.42, 0, 1, 1] },
  { id: 'ease-out', label: 'Ease Out', css: 'ease-out', bez: [0, 0, 0.58, 1] },
  { id: 'ease-in-out', label: 'Ease In Out', css: 'ease-in-out', bez: [0.42, 0, 0.58, 1] },
]

export const MATH_FAMILIES = ['Sine', 'Quad', 'Cubic', 'Quart', 'Quint', 'Expo', 'Circ', 'Back', 'Elastic', 'Bounce'] as const
export type MathFamily = (typeof MATH_FAMILIES)[number]
export type MathDir = 'In' | 'Out' | 'InOut'

/** JavaScript source of each Penner equation (t = progress 0…1), as implemented in the engine. */
export const MATH_SOURCE: Record<string, string> = {
  easeInSine: 'const easeInSine = (t) => 1 - Math.cos((t * Math.PI) / 2)',
  easeOutSine: 'const easeOutSine = (t) => Math.sin((t * Math.PI) / 2)',
  easeInOutSine: 'const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2',
  easeInQuad: 'const easeInQuad = (t) => t * t',
  easeOutQuad: 'const easeOutQuad = (t) => 1 - (1 - t) * (1 - t)',
  easeInOutQuad: 'const easeInOutQuad = (t) =>\n  t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2',
  easeInCubic: 'const easeInCubic = (t) => t ** 3',
  easeOutCubic: 'const easeOutCubic = (t) => 1 - (1 - t) ** 3',
  easeInOutCubic: 'const easeInOutCubic = (t) =>\n  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2',
  easeInQuart: 'const easeInQuart = (t) => t ** 4',
  easeOutQuart: 'const easeOutQuart = (t) => 1 - (1 - t) ** 4',
  easeInOutQuart: 'const easeInOutQuart = (t) =>\n  t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2',
  easeInQuint: 'const easeInQuint = (t) => t ** 5',
  easeOutQuint: 'const easeOutQuint = (t) => 1 - (1 - t) ** 5',
  easeInOutQuint: 'const easeInOutQuint = (t) =>\n  t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2',
  easeInExpo: 'const easeInExpo = (t) => (t === 0 ? 0 : 2 ** (10 * t - 10))',
  easeOutExpo: 'const easeOutExpo = (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t))',
  easeInOutExpo:
    'const easeInOutExpo = (t) =>\n  t === 0 ? 0 : t === 1 ? 1\n  : t < 0.5 ? 2 ** (20 * t - 10) / 2\n  : (2 - 2 ** (-20 * t + 10)) / 2',
  easeInCirc: 'const easeInCirc = (t) => 1 - Math.sqrt(1 - t ** 2)',
  easeOutCirc: 'const easeOutCirc = (t) => Math.sqrt(1 - (t - 1) ** 2)',
  easeInOutCirc:
    'const easeInOutCirc = (t) =>\n  t < 0.5\n    ? (1 - Math.sqrt(1 - (2 * t) ** 2)) / 2\n    : (Math.sqrt(1 - (-2 * t + 2) ** 2) + 1) / 2',
  easeInBack: 'const c1 = 1.70158, c3 = c1 + 1\nconst easeInBack = (t) => c3 * t ** 3 - c1 * t ** 2',
  easeOutBack: 'const c1 = 1.70158, c3 = c1 + 1\nconst easeOutBack = (t) => 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2',
  easeInOutBack:
    'const c2 = 1.70158 * 1.525\nconst easeInOutBack = (t) =>\n  t < 0.5\n    ? ((2 * t) ** 2 * ((c2 + 1) * 2 * t - c2)) / 2\n    : ((2 * t - 2) ** 2 * ((c2 + 1) * (2 * t - 2) + c2) + 2) / 2',
  easeInElastic:
    'const c4 = (2 * Math.PI) / 3\nconst easeInElastic = (t) =>\n  t === 0 ? 0 : t === 1 ? 1\n  : -(2 ** (10 * t - 10)) * Math.sin((t * 10 - 10.75) * c4)',
  easeOutElastic:
    'const c4 = (2 * Math.PI) / 3\nconst easeOutElastic = (t) =>\n  t === 0 ? 0 : t === 1 ? 1\n  : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1',
  easeInOutElastic:
    'const c5 = (2 * Math.PI) / 4.5\nconst easeInOutElastic = (t) =>\n  t === 0 ? 0 : t === 1 ? 1\n  : t < 0.5\n    ? -(2 ** (20 * t - 10) * Math.sin((20 * t - 11.125) * c5)) / 2\n    : (2 ** (-20 * t + 10) * Math.sin((20 * t - 11.125) * c5)) / 2 + 1',
  easeInBounce: 'const easeInBounce = (t) => 1 - easeOutBounce(1 - t)',
  easeOutBounce:
    'const easeOutBounce = (t) => {\n  const n = 7.5625, d = 2.75\n  if (t < 1 / d) return n * t * t\n  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75\n  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375\n  return n * (t -= 2.625 / d) * t + 0.984375\n}',
  easeInOutBounce:
    'const easeInOutBounce = (t) =>\n  t < 0.5\n    ? (1 - easeOutBounce(1 - 2 * t)) / 2\n    : (1 + easeOutBounce(2 * t - 1)) / 2',
}

export function parseBezier(css: string): Bez | null {
  const m = css.match(/^cubic-bezier\(\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)\s*\)$/)
  return m ? ([Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])] as Bez) : null
}

export function bezierCss(b: readonly number[]): string {
  return `cubic-bezier(${b.map((n) => Number(n.toFixed(2))).join(', ')})`
}

export interface ResolvedEasing {
  fn: EasingFn
  css: string
  label: string
  kind: 'css' | 'math'
  /** cubic-bezier control points when the curve is (or is fitted by) a cubic-bezier. */
  bez: Bez | null
  /** For math easings with a bezier fit: the fitted curve, drawn dashed. */
  fit: EasingFn | null
  /** Maximum deviation between the exact function and its cubic-bezier fit. */
  fitError: number | null
  /** Alternative export as a sampled linear() value (math easings only). */
  linearCss: string | null
  /** English text (translated where shown: `t(note.text, note.vars)`). */
  note: { text: string; vars?: Vars }
  mathId: string | null
}

export type EasingSelection =
  | { kind: 'css'; id: string }
  | { kind: 'math'; family: MathFamily; dir: MathDir }

export function resolveEasing(sel: EasingSelection, custom: Bez, stepCount: number, stepPos: StepPosition): ResolvedEasing {
  if (sel.kind === 'css') {
    if (sel.id === 'custom') {
      const css = bezierCss(custom)
      return { fn: cubicBezier(...custom), css, label: msg('Custom cubic-bezier'), kind: 'css', bez: custom, fit: null, fitError: null, linearCss: null, mathId: null, note: { text: msg('Native CSS cubic-bezier(x1, y1, x2, y2). x values must stay within 0–1; y values may overshoot.') } }
    }
    if (sel.id === 'steps') {
      const css = `steps(${stepCount}, ${stepPos})`
      return { fn: steps(stepCount, stepPos), css, label: msg('Steps'), kind: 'css', bez: null, fit: null, fitError: null, linearCss: null, mathId: null, note: { text: msg('Native CSS steps(): the value jumps between discrete levels instead of interpolating smoothly.') } }
    }
    const keyword = CSS_KEYWORDS.find((k) => k.id === sel.id) ?? CSS_KEYWORDS[0]
    const note =
      keyword.id === 'linear'
        ? { text: msg('Native CSS keyword. Constant velocity; equivalent to cubic-bezier(0, 0, 1, 1).') }
        : { text: msg('Native CSS keyword. Defined by the CSS specification as {value}.'), vars: { value: bezierCss(keyword.bez) } }
    return { fn: cubicBezier(...keyword.bez), css: keyword.css, label: keyword.label, kind: 'css', bez: keyword.bez, fit: null, fitError: null, linearCss: null, mathId: null, note }
  }
  const id = `ease${sel.dir}${sel.family}`
  const preset = EASING_PRESETS.find((p) => p.id === id)!
  const fit = parseBezier(preset.css)
  let fitError: number | null = null
  let fitFn: EasingFn | null = null
  if (fit) {
    fitFn = cubicBezier(...fit)
    fitError = 0
    for (let i = 0; i <= 200; i++) fitError = Math.max(fitError, Math.abs(preset.fn(i / 200) - fitFn(i / 200)))
  }
  const linearCss = toLinearCss(preset.fn, 60)
  return {
    fn: preset.fn,
    css: preset.css,
    label: preset.label,
    kind: 'math',
    bez: fit,
    fit: fitFn,
    fitError,
    linearCss,
    note: fit
      ? { text: msg('Mathematical function, not a native CSS value. The CSS value is a cubic-bezier() fit of the curve (an approximation), shown dashed.') }
      : { text: msg('Mathematical function, not a native CSS value. {family} cannot be expressed as one cubic-bezier(); the CSS value is a 60-segment linear() approximation.'), vars: { family: sel.family } },
    mathId: id,
  }
}
