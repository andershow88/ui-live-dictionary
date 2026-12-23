import { describe, expect, it } from 'vitest'
import { rubberBand, rubberBandInverse } from './rubber-band'

/** The values the sidebar starts with. (The pattern starts with the same resistance and a limit of 140 px.) */
const [c, d] = [0.55, 80]

describe('rubberBand', () => {
  it('is (1 − 1 / (x · c / d + 1)) · d', () => {
    expect(rubberBand(0, c, d)).toBe(0)
    expect(rubberBand(100, c, d)).toBeCloseTo(32.5926, 4)
    expect(rubberBand(400, c, d)).toBeCloseTo(58.6667, 4)
    expect(rubberBand(2000, c, d)).toBeCloseTo(74.5763, 4)
    // Other values, worked out by hand: (1 − 1 / (200 · 0.3 / 40 + 1)) · 40 = 24.
    expect(rubberBand(200, 0.3, 40)).toBeCloseTo(24, 10)
  })

  it('follows the first pixels by the coefficient, and every further one by less', () => {
    expect(rubberBand(1, c, d) / 1).toBeGreaterThan(c * 0.99)
    expect(rubberBand(1, c, d) / 1).toBeLessThan(c)
    let [before, step] = [0, Number.POSITIVE_INFINITY]
    for (let x = 10; x <= 5000; x += 10) {
      const now = rubberBand(x, c, d)
      expect(now).toBeGreaterThan(before)
      expect(now - before).toBeLessThan(step)
      step = now - before
      before = now
    }
  })

  it('comes close to the limit and never reaches it', () => {
    expect(rubberBand(1e6, c, d)).toBeGreaterThan(d * 0.999)
    expect(rubberBand(1e6, c, d)).toBeLessThan(d)
    expect(rubberBand(1e12, 1, 40)).toBeLessThan(40)
  })

  it('follows further with a higher coefficient, and scales with the limit', () => {
    expect(rubberBand(100, 0.8, d)).toBeGreaterThan(rubberBand(100, 0.55, d))
    expect(rubberBand(100, 0.55, d)).toBeGreaterThan(rubberBand(100, 0.3, d))
    // Twice the travel against twice the limit is twice the offset.
    expect(rubberBand(200, c, 160)).toBeCloseTo(2 * rubberBand(100, c, 80), 10)
  })
})

describe('rubberBandInverse', () => {
  it('is the travel that an offset stands for', () => {
    for (const x of [0, 1, 7.5, 100, 400, 2000]) expect(rubberBandInverse(rubberBand(x, c, d), c, d)).toBeCloseTo(x, 6)
    expect(rubberBandInverse(24, 0.3, 40)).toBeCloseTo(200, 8)
    expect(rubberBandInverse(0, c, d)).toBe(0)
  })

  it('has an answer for an offset at the limit and beyond it, which no travel reaches', () => {
    const most = rubberBandInverse(d * 0.999, c, d)
    expect(Number.isFinite(most)).toBe(true)
    expect(rubberBandInverse(d, c, d)).toBe(most)
    expect(rubberBandInverse(d * 3, c, d)).toBe(most)
    // From there the band goes on as from any other travel.
    expect(rubberBand(most, c, d)).toBeCloseTo(d * 0.999, 6)
  })
})
