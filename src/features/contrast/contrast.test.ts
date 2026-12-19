import { describe, expect, it } from 'vitest'
import { checks, composite, contrastRatio, formatRatio, oklchToRgb, parseHex, relativeLuminance, rgbToOklch, suggestForeground, toHex } from './contrast'

const hex = (value: string) => {
  const parsed = parseHex(value)
  if (!parsed) throw new Error(`invalid ${value}`)
  return parsed
}

describe('WCAG 2.2 contrast', () => {
  it('matches the defined extremes', () => {
    expect(relativeLuminance(hex('#000'))).toBe(0)
    expect(relativeLuminance(hex('#fff'))).toBeCloseTo(1, 12)
    expect(contrastRatio(hex('#000'), hex('#fff'))).toBeCloseTo(21, 10)
    expect(contrastRatio(hex('#fff'), hex('#000'))).toBeCloseTo(21, 10)
    expect(contrastRatio(hex('#3a7bd5'), hex('#3a7bd5'))).toBe(1)
  })

  it('computes known grey values on white', () => {
    // #767676 is the lightest grey that reaches 4.5 : 1 on white; #777777 just misses it.
    expect(contrastRatio(hex('#767676'), hex('#fff'))).toBeCloseTo(4.54, 2)
    expect(contrastRatio(hex('#777777'), hex('#fff'))).toBeCloseTo(4.48, 2)
    expect(checks(contrastRatio(hex('#777777'), hex('#fff')))).toEqual({ normalAA: false, normalAAA: false, largeAA: true, largeAAA: false, nonText: true })
  })

  it('never displays a failing ratio as the threshold', () => {
    expect(formatRatio(4.4999)).toBe('4.49')
    expect(formatRatio(4.5 - 1e-12)).toBe('4.49')
    expect(formatRatio(7 - 1e-12)).toBe('6.99')
    expect(formatRatio(4.5)).toBe('4.50')
    expect(formatRatio(21)).toBe('21.00')
    // Binary floating point: 4.35 × 100 is 434.999…, which plain truncation would show as 4.34.
    expect(formatRatio(4.35)).toBe('4.35')
    expect(formatRatio(1.13)).toBe('1.13')
    expect(formatRatio(2.3)).toBe('2.30')
    expect(checks(4.4999).normalAA).toBe(false)
    expect(checks(4.5).normalAA).toBe(true)
  })
})

describe('colour parsing and compositing', () => {
  it('parses 3, 4, 6 and 8 digit hex', () => {
    expect(parseHex('#abc')).toEqual({ r: 170, g: 187, b: 204, a: 1 })
    expect(parseHex(' #AABBCC ')).toEqual({ r: 170, g: 187, b: 204, a: 1 })
    expect(parseHex('#11223344')?.a).toBeCloseTo(0x44 / 255, 10)
    expect(parseHex('#0008')?.a).toBeCloseTo(0x88 / 255, 10)
    expect(parseHex('#12345')).toBeNull()
    expect(parseHex('red')).toBeNull()
    expect(toHex({ r: 170, g: 187.4, b: 300 })).toBe('#aabbff')
  })

  it('composites a translucent colour over its background', () => {
    expect(composite({ r: 0, g: 0, b: 0, a: 0.5 }, { r: 255, g: 255, b: 255 })).toEqual({ r: 128, g: 128, b: 128 })
    expect(composite({ r: 10, g: 20, b: 30, a: 1 }, { r: 255, g: 255, b: 255 })).toEqual({ r: 10, g: 20, b: 30 })
  })
})

describe('OKLCH', () => {
  it('converts sRGB red to the published OKLCH value', () => {
    const red = rgbToOklch({ r: 255, g: 0, b: 0 })
    expect(red.l).toBeCloseTo(0.628, 3)
    expect(red.c).toBeCloseTo(0.2577, 3)
    expect(red.h).toBeCloseTo(29.23, 1)
    expect(rgbToOklch({ r: 255, g: 255, b: 255 }).l).toBeCloseTo(1, 4)
  })

  it('round-trips sRGB colours', () => {
    for (const value of ['#000000', '#ffffff', '#3a7bd5', '#e5484d', '#30a46c', '#f5d90a', '#6e56cf', '#7c818c']) {
      const rgb = hex(value)
      const back = oklchToRgb(rgbToOklch(rgb))
      expect(Math.abs(back.r - rgb.r), value).toBeLessThan(0.01)
      expect(Math.abs(back.g - rgb.g), value).toBeLessThan(0.01)
      expect(Math.abs(back.b - rgb.b), value).toBeLessThan(0.01)
    }
  })

  it('maps out-of-gamut colours into sRGB by reducing chroma', () => {
    const rgb = oklchToRgb({ l: 0.7, c: 0.4, h: 145 })
    for (const channel of [rgb.r, rgb.g, rgb.b]) {
      expect(channel).toBeGreaterThanOrEqual(0)
      expect(channel).toBeLessThanOrEqual(255)
    }
  })
})

describe('suggestForeground', () => {
  const white = { r: 255, g: 255, b: 255 }

  it('finds the closest passing grey, keeping the hue', () => {
    const suggestion = suggestForeground(hex('#777777'), white, 4.5)
    expect(suggestion?.hex).toBe('#767676')
    expect(suggestion!.ratio).toBeGreaterThanOrEqual(4.5)
    expect(suggestion!.deltaL).toBeLessThan(0)
  })

  it('keeps the hue of a coloured text and reaches AAA', () => {
    const blue = hex('#5b8def')
    const suggestion = suggestForeground(blue, white, 7)
    expect(suggestion).not.toBeNull()
    expect(suggestion!.ratio).toBeGreaterThanOrEqual(7)
    expect(Math.abs(rgbToOklch(suggestion!.rgb).h - rgbToOklch(blue).h)).toBeLessThan(4)
  })

  it('lightens text on a dark background', () => {
    const suggestion = suggestForeground(hex('#555b66'), hex('#1c1c1c'), 4.5)
    expect(suggestion!.deltaL).toBeGreaterThan(0)
    expect(suggestion!.ratio).toBeGreaterThanOrEqual(4.5)
  })

  it('returns null when the colour already passes or the target cannot be reached', () => {
    expect(suggestForeground(hex('#000'), white, 4.5)).toBeNull()
    // On mid grey even black (5.3 : 1) and white (3.9 : 1) stay below 7 : 1.
    expect(suggestForeground(hex('#a0a0a0'), hex('#808080'), 7)).toBeNull()
  })
})
