/**
 * Colour contrast according to WCAG 2.2 (definitions "relative luminance" and "contrast ratio";
 * success criteria 1.4.3, 1.4.6 and 1.4.11), plus OKLCH conversions used to suggest the closest text
 * colour that reaches a target ratio while keeping its hue.
 */

/** 8-bit sRGB channels (0–255). */
export interface Rgb {
  r: number
  g: number
  b: number
}

export interface Oklch {
  l: number
  c: number
  h: number
}

/** WCAG 2.2 thresholds. Ratios are compared unrounded: 4.499 : 1 does not reach 4.5 : 1. */
export const THRESHOLDS = {
  normalAA: 4.5,
  normalAAA: 7,
  largeAA: 3,
  largeAAA: 4.5,
  nonText: 3,
} as const

/** sRGB transfer function as used in the WCAG 2.2 definition of relative luminance (threshold 0.04045). */
export function srgbToLinear(channel8: number): number {
  const c = channel8 / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function linearToSrgb(linear: number): number {
  const c = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055
  return c * 255
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
}

/** (L1 + 0.05) / (L2 + 0.05), L1 being the lighter colour: 1 … 21. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const [light, dark] = la >= lb ? [la, lb] : [lb, la]
  return (light + 0.05) / (dark + 0.05)
}

/**
 * Shown with two decimals, truncated so that a failing ratio is never displayed as the threshold. The tiny
 * allowance absorbs binary floating-point error (4.35 × 100 = 434.999…); a ratio that still falls short of a
 * threshold is never shown at or above it.
 */
export function formatRatio(ratio: number): string {
  let hundredths = Math.floor(ratio * 100 + 1e-9)
  for (const threshold of new Set(Object.values(THRESHOLDS))) {
    if (ratio < threshold && hundredths >= Math.round(threshold * 100)) hundredths = Math.round(threshold * 100) - 1
  }
  return (hundredths / 100).toFixed(2)
}

export interface ContrastChecks {
  normalAA: boolean
  normalAAA: boolean
  largeAA: boolean
  largeAAA: boolean
  nonText: boolean
}

export function checks(ratio: number): ContrastChecks {
  return {
    normalAA: ratio >= THRESHOLDS.normalAA,
    normalAAA: ratio >= THRESHOLDS.normalAAA,
    largeAA: ratio >= THRESHOLDS.largeAA,
    largeAAA: ratio >= THRESHOLDS.largeAAA,
    nonText: ratio >= THRESHOLDS.nonText,
  }
}

/** #rgb, #rgba, #rrggbb or #rrggbbaa → channels (alpha 0–1). */
export function parseHex(value: string): (Rgb & { a: number }) | null {
  const match = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.exec(value.trim())
  if (!match) return null
  let hex = match[1]!
  if (hex.length <= 4) hex = [...hex].map((digit) => digit + digit).join('')
  const n = (index: number) => parseInt(hex.slice(index, index + 2), 16)
  return { r: n(0), g: n(2), b: n(4), a: hex.length === 8 ? n(6) / 255 : 1 }
}

export function toHex({ r, g, b }: Rgb): string {
  const part = (channel: number) => Math.round(Math.min(255, Math.max(0, channel))).toString(16).padStart(2, '0')
  return `#${part(r)}${part(g)}${part(b)}`
}

/** Source-over compositing of a translucent colour onto an opaque one (8-bit sRGB). */
export function composite(top: Rgb & { a: number }, bottom: Rgb): Rgb {
  const mix = (t: number, b: number) => Math.round(t * top.a + b * (1 - top.a))
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b) }
}

/* ——— OKLab / OKLCH (Björn Ottosson, 2020) ——— */

function rgbToOklab({ r, g, b }: Rgb) {
  const lr = srgbToLinear(r), lg = srgbToLinear(g), lb = srgbToLinear(b)
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  }
}

/** Linear-light sRGB (unclamped, 0–1 inside the gamut). */
function oklabToLinear(L: number, a: number, b: number) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return {
    r: 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  }
}

export function rgbToOklch(rgb: Rgb): Oklch {
  const { L, a, b } = rgbToOklab(rgb)
  const c = Math.hypot(a, b)
  const h = c < 1e-7 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360
  return { l: L, c, h }
}

const EPSILON = 1e-6
const inGamut = (v: { r: number; g: number; b: number }) =>
  v.r >= -EPSILON && v.r <= 1 + EPSILON && v.g >= -EPSILON && v.g <= 1 + EPSILON && v.b >= -EPSILON && v.b <= 1 + EPSILON

/** OKLCH → 8-bit sRGB. Out-of-gamut colours keep lightness and hue and lose chroma until they fit. */
export function oklchToRgb({ l, c, h }: Oklch): Rgb {
  const radians = (h * Math.PI) / 180
  const at = (chroma: number) => oklabToLinear(l, chroma * Math.cos(radians), chroma * Math.sin(radians))
  let linear = at(c)
  if (!inGamut(linear)) {
    let low = 0
    let high = c
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2
      if (inGamut(at(mid))) low = mid
      else high = mid
    }
    linear = at(low)
  }
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  return { r: linearToSrgb(clamp(linear.r)), g: linearToSrgb(clamp(linear.g)), b: linearToSrgb(clamp(linear.b)) }
}

const round = (rgb: Rgb): Rgb => ({ r: Math.round(rgb.r), g: Math.round(rgb.g), b: Math.round(rgb.b) })

export interface Suggestion {
  rgb: Rgb
  hex: string
  ratio: number
  /** OKLCH lightness change from the original colour (negative = darker). */
  deltaL: number
}

/**
 * The closest text colour (smallest OKLCH lightness change, same hue, chroma reduced only where the sRGB
 * gamut requires it) that reaches `target` against `background`. Null when no lightness of this hue can.
 */
export function suggestForeground(foreground: Rgb, background: Rgb, target: number): Suggestion | null {
  if (contrastRatio(foreground, background) >= target) return null
  const start = rgbToOklch(foreground)
  // Greys stay grey: a numerically tiny chroma would otherwise round into a faint tint.
  if (start.c < 1e-4) start.c = 0
  const candidate = (l: number) => round(oklchToRgb({ ...start, l }))
  const passes = (l: number) => contrastRatio(candidate(l), background) >= target
  const search = (direction: -1 | 1): Suggestion | null => {
    const step = 0.0025 * direction
    let previous = start.l
    for (let k = 1; ; k++) {
      const clamped = Math.min(1, Math.max(0, start.l + step * k))
      if (passes(clamped)) {
        // Bisect between the last failing and the first passing lightness.
        let fail = previous
        let pass = clamped
        for (let i = 0; i < 20; i++) {
          const mid = (fail + pass) / 2
          if (passes(mid)) pass = mid
          else fail = mid
        }
        const rgb = candidate(pass)
        return { rgb, hex: toHex(rgb), ratio: contrastRatio(rgb, background), deltaL: pass - start.l }
      }
      previous = clamped
      if (clamped === 0 || clamped === 1) return null
    }
  }
  const darker = search(-1)
  const lighter = search(1)
  if (darker && lighter) return Math.abs(darker.deltaL) <= Math.abs(lighter.deltaL) ? darker : lighter
  return darker ?? lighter
}
