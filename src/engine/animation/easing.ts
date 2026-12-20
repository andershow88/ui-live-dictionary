/**
 * Easing functions.
 *
 * Two families are kept strictly apart (spec §30A):
 *  - Native CSS easing values: keywords, cubic-bezier(), steps() and linear() — usable directly
 *    in CSS transitions/animations and the Web Animations API.
 *  - Mathematical easing functions (Robert Penner's equations: Sine, Quad, Cubic, …, Elastic,
 *    Bounce). Sine–Back can be expressed exactly or closely as cubic-bezier(); Elastic and Bounce
 *    cannot, and are exported to CSS as a sampled linear() approximation.
 */

import { msg } from '@/i18n/core'

export type EasingFn = (t: number) => number

/* ——— Cubic Bézier (same algorithm as browsers: Newton–Raphson with bisection fallback) ——— */

export function cubicBezier(x1: number, y1: number, x2: number, y2: number): EasingFn {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx

  const solveX = (x: number) => {
    let t = x
    for (let i = 0; i < 8; i++) {
      const error = sampleX(t) - x
      if (Math.abs(error) < 1e-6) return t
      const d = sampleDX(t)
      if (Math.abs(d) < 1e-6) break
      t -= error / d
    }
    let lo = 0
    let hi = 1
    t = x
    while (lo < hi) {
      const value = sampleX(t)
      if (Math.abs(value - x) < 1e-6) return t
      if (x > value) lo = t
      else hi = t
      t = (lo + hi) / 2
      if (hi - lo < 1e-7) break
    }
    return t
  }

  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    return sampleY(solveX(x))
  }
}

export function steps(count: number, position: 'jump-start' | 'jump-end' | 'jump-none' | 'jump-both' = 'jump-end'): EasingFn {
  return (t: number) => {
    if (t >= 1) return 1
    if (t <= 0) return position === 'jump-start' || position === 'jump-both' ? 1 / (position === 'jump-both' ? count + 1 : count) : 0
    switch (position) {
      case 'jump-start':
        return Math.min(1, Math.ceil(t * count) / count)
      case 'jump-none':
        return count <= 1 ? 0 : Math.floor(t * count) / (count - 1)
      case 'jump-both':
        return (Math.floor(t * count) + 1) / (count + 1)
      default:
        return Math.floor(t * count) / count
    }
  }
}

/* ——— Penner equations ——— */

const c1 = 1.70158
const c2 = c1 * 1.525
const c3 = c1 + 1
const c4 = (2 * Math.PI) / 3
const c5 = (2 * Math.PI) / 4.5

function bounceOut(x: number) {
  const n1 = 7.5625
  const d1 = 2.75
  if (x < 1 / d1) return n1 * x * x
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375
  return n1 * (x -= 2.625 / d1) * x + 0.984375
}

export const PENNER: Record<string, EasingFn> = {
  easeInSine: (x) => 1 - Math.cos((x * Math.PI) / 2),
  easeOutSine: (x) => Math.sin((x * Math.PI) / 2),
  easeInOutSine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  easeInQuad: (x) => x * x,
  easeOutQuad: (x) => 1 - (1 - x) * (1 - x),
  easeInOutQuad: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  easeInCubic: (x) => x * x * x,
  easeOutCubic: (x) => 1 - Math.pow(1 - x, 3),
  easeInOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  easeInQuart: (x) => x * x * x * x,
  easeOutQuart: (x) => 1 - Math.pow(1 - x, 4),
  easeInOutQuart: (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2),
  easeInQuint: (x) => x * x * x * x * x,
  easeOutQuint: (x) => 1 - Math.pow(1 - x, 5),
  easeInOutQuint: (x) => (x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2),
  easeInExpo: (x) => (x === 0 ? 0 : Math.pow(2, 10 * x - 10)),
  easeOutExpo: (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  easeInOutExpo: (x) =>
    x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
  easeInCirc: (x) => 1 - Math.sqrt(1 - Math.pow(x, 2)),
  easeOutCirc: (x) => Math.sqrt(1 - Math.pow(x - 1, 2)),
  easeInOutCirc: (x) =>
    x < 0.5 ? (1 - Math.sqrt(1 - Math.pow(2 * x, 2))) / 2 : (Math.sqrt(1 - Math.pow(-2 * x + 2, 2)) + 1) / 2,
  easeInBack: (x) => c3 * x * x * x - c1 * x * x,
  easeOutBack: (x) => 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2),
  easeInOutBack: (x) =>
    x < 0.5
      ? (Math.pow(2 * x, 2) * ((c2 + 1) * 2 * x - c2)) / 2
      : (Math.pow(2 * x - 2, 2) * ((c2 + 1) * (x * 2 - 2) + c2) + 2) / 2,
  easeInElastic: (x) => (x === 0 ? 0 : x === 1 ? 1 : -Math.pow(2, 10 * x - 10) * Math.sin((x * 10 - 10.75) * c4)),
  easeOutElastic: (x) => (x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1),
  easeInOutElastic: (x) =>
    x === 0
      ? 0
      : x === 1
        ? 1
        : x < 0.5
          ? -(Math.pow(2, 20 * x - 10) * Math.sin((20 * x - 11.125) * c5)) / 2
          : (Math.pow(2, -20 * x + 10) * Math.sin((20 * x - 11.125) * c5)) / 2 + 1,
  easeInBounce: (x) => 1 - bounceOut(1 - x),
  easeOutBounce: bounceOut,
  easeInOutBounce: (x) => (x < 0.5 ? (1 - bounceOut(1 - 2 * x)) / 2 : (1 + bounceOut(2 * x - 1)) / 2),
}

/* ——— Catalogue used by the Motion Lab and by `easing` parameters ——— */

export interface EasingPreset {
  id: string
  label: string
  /** 'css' = native CSS value; 'math' = mathematical function (CSS export is exact bezier or approximation). */
  kind: 'css' | 'math'
  family: string
  fn: EasingFn
  /** CSS value. For math easings this is either an equivalent cubic-bezier or a linear() approximation. */
  css: string
  /** True when `css` is an approximation of the mathematical function. */
  approximate: boolean
}

const bez = (a: number, b: number, c: number, d: number) => ({ fn: cubicBezier(a, b, c, d), css: `cubic-bezier(${a}, ${b}, ${c}, ${d})` })

/** Samples an easing function into a CSS linear() value. */
export function toLinearCss(fn: EasingFn, samples = 40): string {
  const points: string[] = []
  for (let i = 0; i <= samples; i++) {
    const t = i / samples
    points.push(round(fn(t), 4).toString())
  }
  return `linear(${points.join(', ')})`
}

function round(value: number, digits: number) {
  const f = Math.pow(10, digits)
  return Math.round(value * f) / f
}

const linear: EasingFn = (t) => t

/** Cubic-bezier fits for Penner curves as published on easings.net (Sine–Back). */
const PENNER_BEZIER: Record<string, [number, number, number, number]> = {
  easeInSine: [0.12, 0, 0.39, 0],
  easeOutSine: [0.61, 1, 0.88, 1],
  easeInOutSine: [0.37, 0, 0.63, 1],
  easeInQuad: [0.11, 0, 0.5, 0],
  easeOutQuad: [0.5, 1, 0.89, 1],
  easeInOutQuad: [0.45, 0, 0.55, 1],
  easeInCubic: [0.32, 0, 0.67, 0],
  easeOutCubic: [0.33, 1, 0.68, 1],
  easeInOutCubic: [0.65, 0, 0.35, 1],
  easeInQuart: [0.5, 0, 0.75, 0],
  easeOutQuart: [0.25, 1, 0.5, 1],
  easeInOutQuart: [0.76, 0, 0.24, 1],
  easeInQuint: [0.64, 0, 0.78, 0],
  easeOutQuint: [0.22, 1, 0.36, 1],
  easeInOutQuint: [0.83, 0, 0.17, 1],
  easeInExpo: [0.7, 0, 0.84, 0],
  easeOutExpo: [0.16, 1, 0.3, 1],
  easeInOutExpo: [0.87, 0, 0.13, 1],
  easeInCirc: [0.55, 0, 1, 0.45],
  easeOutCirc: [0, 0.55, 0.45, 1],
  easeInOutCirc: [0.85, 0, 0.15, 1],
  easeInBack: [0.36, 0, 0.66, -0.56],
  easeOutBack: [0.34, 1.56, 0.64, 1],
  easeInOutBack: [0.68, -0.6, 0.32, 1.6],
}

function pennerPreset(id: string, family: string, direction: string): EasingPreset {
  const fn = PENNER[id]
  const fit = PENNER_BEZIER[id]
  return {
    id,
    label: `${family} ${direction}`,
    kind: 'math',
    family,
    fn,
    css: fit ? `cubic-bezier(${fit.join(', ')})` : toLinearCss(fn, 60),
    approximate: true,
  }
}

export const EASING_PRESETS: EasingPreset[] = [
  { id: 'linear', label: 'Linear', kind: 'css', family: 'CSS', fn: linear, css: 'linear', approximate: false },
  { id: 'ease', label: 'Ease', kind: 'css', family: 'CSS', ...bez(0.25, 0.1, 0.25, 1), css: 'ease', approximate: false },
  { id: 'ease-in', label: 'Ease In', kind: 'css', family: 'CSS', ...bez(0.42, 0, 1, 1), css: 'ease-in', approximate: false },
  { id: 'ease-out', label: 'Ease Out', kind: 'css', family: 'CSS', ...bez(0, 0, 0.58, 1), css: 'ease-out', approximate: false },
  { id: 'ease-in-out', label: 'Ease In Out', kind: 'css', family: 'CSS', ...bez(0.42, 0, 0.58, 1), css: 'ease-in-out', approximate: false },
  { id: 'expressive-out', label: 'Expressive Out', kind: 'css', family: 'Custom', ...bez(0.22, 1, 0.36, 1), approximate: false },
  { id: 'standard', label: 'Standard', kind: 'css', family: 'Custom', ...bez(0.2, 0, 0, 1), approximate: false },
  { id: 'steps-5', label: 'Steps (5)', kind: 'css', family: 'CSS', fn: steps(5, 'jump-end'), css: 'steps(5, jump-end)', approximate: false },
  ...['Sine', 'Quad', 'Cubic', 'Quart', 'Quint', 'Expo', 'Circ', 'Back', 'Elastic', 'Bounce'].flatMap((family) => [
    pennerPreset(`easeIn${family}`, family, 'In'),
    pennerPreset(`easeOut${family}`, family, 'Out'),
    pennerPreset(`easeInOut${family}`, family, 'In Out'),
  ]),
]

/** Easing choices offered by `easing` parameters (CSS values only, so they work in transitions). Labels are translated where shown: `t(option.label)`. */
export const CSS_EASING_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'linear', label: msg('Linear') },
  { value: 'ease', label: msg('Ease') },
  { value: 'ease-in', label: msg('Ease In') },
  { value: 'ease-out', label: msg('Ease Out') },
  { value: 'ease-in-out', label: msg('Ease In Out') },
  { value: 'cubic-bezier(0.22, 1, 0.36, 1)', label: msg('Expressive Out') },
  { value: 'cubic-bezier(0.2, 0, 0, 1)', label: msg('Standard') },
  { value: 'cubic-bezier(0.65, 0, 0.35, 1)', label: msg('Cubic In Out') },
  { value: 'cubic-bezier(0.34, 1.56, 0.64, 1)', label: msg('Back Out (overshoot)') },
  { value: 'cubic-bezier(0.5, 1, 0.89, 1)', label: msg('Quad Out') },
]

/** Parses a CSS easing value into a function (keywords, cubic-bezier, steps, linear()). */
export function parseCssEasing(value: string): EasingFn {
  const v = value.trim()
  const keyword = EASING_PRESETS.find((preset) => preset.kind === 'css' && preset.css === v)
  if (keyword) return keyword.fn
  const bezierMatch = v.match(/^cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)$/)
  if (bezierMatch) {
    const [a, b, c, d] = bezierMatch.slice(1).map(Number)
    return cubicBezier(a, b, c, d)
  }
  const stepsMatch = v.match(/^steps\(\s*(\d+)\s*(?:,\s*(jump-start|jump-end|jump-none|jump-both|start|end)\s*)?\)$/)
  if (stepsMatch) {
    const raw = stepsMatch[2] ?? 'jump-end'
    const position = raw === 'start' ? 'jump-start' : raw === 'end' ? 'jump-end' : (raw as 'jump-start')
    return steps(Number(stepsMatch[1]), position)
  }
  const linearMatch = v.match(/^linear\((.+)\)$/)
  if (linearMatch) {
    const values = linearMatch[1].split(',').map((part) => Number.parseFloat(part))
    if (values.every((n) => Number.isFinite(n)) && values.length >= 2) {
      return (t: number) => {
        if (t <= 0) return values[0]
        if (t >= 1) return values[values.length - 1]
        const position = t * (values.length - 1)
        const index = Math.floor(position)
        const fraction = position - index
        return values[index] + (values[index + 1] - values[index]) * fraction
      }
    }
  }
  return linear
}

/** Named easing used by the script engine for simulated pointer movement. */
export const POINTER_EASING = cubicBezier(0.45, 0.05, 0.25, 1)
