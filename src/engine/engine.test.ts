import { describe, expect, it, vi } from 'vitest'
import { dampingRatio, overshoot, settlingTime, solveSpring, stepSpring } from './animation/spring'
import { cubicBezier, parseCssEasing, PENNER, steps, toLinearCss } from './animation/easing'
import { decodeConfigFromSearch, encodeConfigToSearch, formatValue, sanitizeConfig, validateValue } from './configuration/schema'
import { DemoClock } from './clock'
import type { ParameterDefinition } from '@/registry/types'

describe('spring physics', () => {
  it('classifies damping', () => {
    expect(dampingRatio({ stiffness: 100, damping: 20, mass: 1 })).toBeCloseTo(1)
    expect(dampingRatio({ stiffness: 300, damping: 10, mass: 1 })).toBeLessThan(1)
  })

  /** Independent reference: RK4 with 0.1 ms steps. */
  function reference(config: { stiffness: number; damping: number; mass: number }, to: number, tMs: number) {
    let x = -to
    let v = 0
    const h = 0.0001
    const f = (px: number, pv: number) => (-config.stiffness * px - config.damping * pv) / config.mass
    for (let t = 0; t < tMs / 1000 - 1e-9; t += h) {
      const k1x = v, k1v = f(x, v)
      const k2x = v + (h / 2) * k1v, k2v = f(x + (h / 2) * k1x, v + (h / 2) * k1v)
      const k3x = v + (h / 2) * k2v, k3v = f(x + (h / 2) * k2x, v + (h / 2) * k2v)
      const k4x = v + h * k3v, k4v = f(x + h * k3x, v + h * k3v)
      x += (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x)
      v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v)
    }
    return to + x
  }

  it.each([
    ['under-damped', { stiffness: 300, damping: 12, mass: 1 }],
    ['critically damped', { stiffness: 100, damping: 20, mass: 1 }],
    ['over-damped', { stiffness: 100, damping: 60, mass: 1 }],
    ['heavy', { stiffness: 170, damping: 26, mass: 2.5 }],
  ])('frame-by-frame stepping matches an RK4 reference (%s)', (_label, config) => {
    const state = { x: 0, v: 0 }
    for (let frame = 1; frame <= 30; frame++) {
      stepSpring(state, 100, config, 16)
      if (frame % 10 === 0) expect(Math.abs(state.x - reference(config, 100, frame * 16))).toBeLessThan(0.01)
    }
  })

  it('is frame-rate independent', () => {
    const config = { stiffness: 300, damping: 14, mass: 1 }
    const at60 = { x: 0, v: 0 }
    const at144 = { x: 0, v: 0 }
    for (let i = 0; i < 30; i++) stepSpring(at60, 100, config, 1000 / 60)
    for (let i = 0; i < 72; i++) stepSpring(at144, 100, config, 1000 / 144)
    expect(at60.x).toBeCloseTo(at144.x, 6)
    expect(solveSpring(config, 0, 100)(0.5).position).toBeCloseTo(at60.x, 6)
  })

  it('reports overshoot only for oscillating springs', () => {
    expect(overshoot({ stiffness: 300, damping: 10, mass: 1 })).toBeGreaterThan(0.2)
    expect(overshoot({ stiffness: 100, damping: 40, mass: 1 })).toBe(0)
  })

  it('settles faster with appropriate damping than with very low damping', () => {
    expect(settlingTime({ stiffness: 300, damping: 30, mass: 1 })).toBeLessThan(settlingTime({ stiffness: 300, damping: 4, mass: 1 }))
  })

  it('comes to rest and snaps exactly to the target', () => {
    const state = { x: 0, v: 0 }
    let rest = false
    for (let i = 0; i < 400 && !rest; i++) rest = stepSpring(state, 50, { stiffness: 300, damping: 26, mass: 1 }, 16)
    expect(rest).toBe(true)
    expect(state.x).toBe(50)
  })
})

describe('easing', () => {
  it('cubic-bezier hits the endpoints and matches known values', () => {
    const ease = cubicBezier(0.25, 0.1, 0.25, 1)
    expect(ease(0)).toBe(0)
    expect(ease(1)).toBe(1)
    expect(ease(0.5)).toBeCloseTo(0.8024, 3)
    const linear = cubicBezier(0, 0, 1, 1)
    for (const t of [0.1, 0.33, 0.7]) expect(linear(t)).toBeCloseTo(t, 4)
  })

  it('steps() follows the CSS jump terms', () => {
    expect(steps(4, 'jump-end')(0.3)).toBeCloseTo(0.25)
    expect(steps(4, 'jump-start')(0.3)).toBeCloseTo(0.5)
    expect(steps(4, 'jump-end')(1)).toBe(1)
  })

  it('every Penner easing starts at 0 and ends at 1', () => {
    for (const [name, fn] of Object.entries(PENNER)) {
      expect(fn(0), name).toBeCloseTo(0, 5)
      expect(fn(1), name).toBeCloseTo(1, 5)
    }
  })

  it('exports valid linear() CSS', () => {
    const css = toLinearCss(PENNER.easeOutBounce ?? Object.values(PENNER)[0], 20)
    expect(css.startsWith('linear(')).toBe(true)
    expect(css.endsWith(')')).toBe(true)
  })

  it('parses CSS easing keywords and functions', () => {
    expect(parseCssEasing('linear')(0.4)).toBeCloseTo(0.4)
    expect(parseCssEasing('ease-out')(0.5)).toBeGreaterThan(0.5)
    expect(parseCssEasing('cubic-bezier(0.4, 0, 0.2, 1)')(0)).toBe(0)
  })
})

describe('configuration schema', () => {
  const schema: ParameterDefinition[] = [
    { key: 'strength', label: 'Strength', type: 'number', min: 0, max: 1, step: 0.01, urlKey: 'strength' },
    { key: 'radius', label: 'Radius', type: 'number', min: 40, max: 240, step: 1, unit: 'px', urlKey: 'radius' },
    { key: 'mode', label: 'Mode', type: 'select', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] },
    { key: 'glow', label: 'Glow', type: 'boolean' },
  ]
  const defaults = { strength: 0.35, radius: 120, mode: 'a', glow: true }

  it('clamps and rounds numbers, rejects invalid options', () => {
    expect(validateValue(schema[0], 7)).toBe(1)
    expect(validateValue(schema[0], '0.123')).toBe(0.12)
    expect(validateValue(schema[2], 'zzz')).toBeUndefined()
    expect(validateValue(schema[3], 'false')).toBe(false)
  })

  it('round-trips through the URL (spec §28 example)', () => {
    const config = { strength: 0.22, radius: 120, mode: 'b', glow: true }
    const params = encodeConfigToSearch(schema, defaults, config)
    expect(params.toString()).toBe('strength=0.22&mode=b')
    expect(decodeConfigFromSearch(schema, defaults, params).config).toEqual(config)
  })

  it('ignores malformed URL values', () => {
    const { config } = decodeConfigFromSearch(schema, defaults, new URLSearchParams('strength=abc&radius=9999&mode=evil'))
    expect(config).toEqual({ ...defaults, radius: 240 })
  })

  it('sanitizes arbitrary input to a complete configuration', () => {
    expect(sanitizeConfig(schema, defaults, null)).toEqual(defaults)
    expect(sanitizeConfig(schema, defaults, { strength: -5, extra: 1 })).toEqual({ ...defaults, strength: 0 })
  })

  it('formats values with units', () => {
    expect(formatValue(schema[1], 120)).toBe('120 px')
    expect(formatValue(schema[3], false)).toBe('Off')
  })
})

describe('DemoClock', () => {
  it('scales sleeps by playback speed and honours pause', async () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    const clock = new DemoClock()
    clock.setSpeed(2)
    let done = false
    void clock.sleep(1000).then(() => (done = true))
    await vi.advanceTimersByTimeAsync(400)
    expect(done).toBe(false)
    clock.setPaused(true)
    await vi.advanceTimersByTimeAsync(1000)
    expect(done).toBe(false)
    clock.setPaused(false)
    await vi.advanceTimersByTimeAsync(200)
    expect(done).toBe(true)
    clock.dispose()
    vi.useRealTimers()
  })

  it('rejects sleeps when aborted', async () => {
    const clock = new DemoClock()
    const controller = new AbortController()
    const promise = clock.sleep(5000, controller.signal)
    controller.abort()
    await expect(promise).rejects.toThrow()
    clock.dispose()
  })
})
