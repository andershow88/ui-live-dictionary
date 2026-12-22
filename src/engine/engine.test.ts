import { describe, expect, it, vi } from 'vitest'
import { dampingRatio, overshoot, settlingTime, solveSpring, stepSpring } from './animation/spring'
import { cubicBezier, parseCssEasing, PENNER, steps, toLinearCss } from './animation/easing'
import { decodeConfigFromSearch, encodeConfigToSearch, formatValue, sanitizeConfig, validateValue } from './configuration/schema'
import { captureLayout, layoutBox, layoutPoint, screenScale } from './animation/flip'
import { DemoClock } from './clock'
import { nextTabbable, tabbablesIn } from './pointer-simulation/simulator'
import { resolveTargetPoint } from './playback/controller'
import { OverlayStore } from './pointer-simulation/overlay-store'
import { flattenScript, ScriptBuilder } from './script/builder'
import type { ScriptRuntime } from './script/types'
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

  it('takes an easing only if CSS does', () => {
    const easing = { key: 'ease', label: 'Easing', type: 'easing', default: 'ease' } as unknown as ParameterDefinition
    for (const text of ['ease', 'ease-in-out', 'cubic-bezier(0.2, -0.5, .8, 1.6)', 'cubic-bezier(0,0,1,1)', 'steps(4)', 'steps(1, jump-end)', 'steps(2, jump-none)', ' linear ']) expect(validateValue(easing, text), text).toBe(text.trim())
    for (const text of ['steps(0)', 'steps(3, foo)', 'steps(1, jump-none)', 'steps(1.5)', 'cubic-bezier(5, 0, 5, 1)', 'cubic-bezier(-0.1, 0, 1, 1)', 'cubic-bezier(1.2.3, 0, .5, 1)', 'cubic-bezier(0, 0, 1)', 'ease;color:red', ''])
      expect(validateValue(easing, text), text).toBeUndefined()
  })

  it('keeps a colour in six digits, the only form a colour field knows', () => {
    const color = { key: 'tint', label: 'Tint', type: 'color', default: '#112233' } as unknown as ParameterDefinition
    expect(['#FFF', '#0a9', ' #AbCdEf '].map((text) => validateValue(color, text))).toEqual(['#ffffff', '#00aa99', '#abcdef'])
    for (const text of ['fff', '#ffff', '#12345g', 'red', '']) expect(validateValue(color, text), text).toBeUndefined()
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

describe('sequential focus navigation (ScriptBuilder.tab)', () => {
  function fixture(html: string) {
    const root = document.createElement('div')
    root.innerHTML = html
    document.body.append(root)
    // jsdom has no layout: treat everything outside [data-hidden] as rendered.
    vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
      return (this.closest('[data-hidden]') ? [] : [{}]) as unknown as DOMRectList
    })
    return root
  }
  const ids = (elements: Element[]) => elements.map((element) => element.id)

  it('orders positive tabindex first, then document order, and skips what is not tabbable', () => {
    const root = fixture(`
      <button id="a">A</button>
      <a id="no-href">x</a>
      <a id="link" href="#x">Link</a>
      <input id="b" />
      <button id="disabled" disabled>D</button>
      <fieldset disabled><input id="in-disabled-fieldset" /></fieldset>
      <div id="minus" tabindex="-1">-1</div>
      <div id="zero" tabindex="0">0</div>
      <div id="two" tabindex="2">2</div>
      <div id="one" tabindex="1">1</div>
      <div inert><button id="inert">I</button></div>
      <div data-hidden><button id="hidden">H</button></div>
      <input id="r1" type="radio" name="g" /><input id="r2" type="radio" name="g" checked /><input id="r3" type="radio" name="g" />`)
    expect(ids(tabbablesIn(root))).toEqual(['one', 'two', 'a', 'link', 'b', 'zero', 'r2'])
    root.remove()
    vi.restoreAllMocks()
  })

  it('moves forwards and backwards, wraps, and continues from a non-tabbable focus', () => {
    const root = fixture('<button id="a">A</button><p id="text" tabindex="-1">T</p><button id="b">B</button><button id="c">C</button>')
    const byId = (id: string) => root.querySelector(`#${id}`)
    expect(nextTabbable(root, null)?.id).toBe('a')
    expect(nextTabbable(root, null, true)?.id).toBe('c')
    expect(nextTabbable(root, byId('a'))?.id).toBe('b')
    expect(nextTabbable(root, byId('c'))?.id).toBe('a')
    expect(nextTabbable(root, byId('a'), true)?.id).toBe('c')
    expect(nextTabbable(root, byId('text'))?.id).toBe('b')
    expect(nextTabbable(root, byId('text'), true)?.id).toBe('a')
    root.remove()
    vi.restoreAllMocks()
  })

  it('continues from a non-tabbable focus in document order, even past a positive tabindex', () => {
    const root = fixture('<p id="intro" tabindex="-1">I</p><button id="a">A</button><button id="b">B</button><p id="note" tabindex="-1">N</p><button id="late" tabindex="1">L</button>')
    const byId = (id: string) => root.querySelector(`#${id}`)
    expect(ids(tabbablesIn(root))).toEqual(['late', 'a', 'b'])
    expect(nextTabbable(root, byId('intro'))?.id).toBe('a')
    expect(nextTabbable(root, byId('intro'), true)?.id).toBe('b')
    expect(nextTabbable(root, byId('note'))?.id).toBe('late')
    expect(nextTabbable(root, byId('note'), true)?.id).toBe('b')
    root.remove()
    vi.restoreAllMocks()
  })
})

describe('scripted presses', () => {
  /** A rendered root and a pointer that reports `#target` under it; only the pressing steps run (no travel). */
  function setup() {
    const root = document.createElement('div')
    root.innerHTML = '<button id="target">Save</button><button id="other">Other</button>'
    document.body.append(root)
    vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(() => [{}] as unknown as DOMRectList)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const pointer = { kind: 'mouse', x: 10, y: 10, hitTest: () => root.querySelector('#target'), down: vi.fn(), up: vi.fn(), contextMenu: vi.fn() }
    const rt = {
      root,
      pointer,
      overlay: { pointer: { visible: true }, updatePointer: vi.fn(), addRipple: vi.fn(), removeRipple: vi.fn(), setTrail: vi.fn() },
      settings: { showClickIndicators: false, showCaptions: false, showNotices: false },
      sleep: () => Promise.resolve(),
      resolveElement: (target: unknown) => (typeof target === 'string' ? root.querySelector(target) : null),
    } as unknown as ScriptRuntime
    const run = async (items: ReturnType<ScriptBuilder['click']>) => {
      for (const step of flattenScript(items).filter((s) => ['click', 'press', 'right-click', 'release'].includes(s.kind))) await step.run(rt)
    }
    return { root, pointer, run, warn }
  }

  it('press the element they name and record nothing', async () => {
    const { root, pointer, run } = setup()
    const b = new ScriptBuilder()
    await run(b.click('#target'))
    await run(b.press('#target'))
    expect(pointer.down).toHaveBeenCalledTimes(2)
    expect(pointer.up).toHaveBeenCalledTimes(1)
    expect(root.hasAttribute('data-script-miss')).toBe(false)
    vi.restoreAllMocks()
  })

  it('record a press that reaches another element, and still press', async () => {
    const { root, pointer, run } = setup()
    await run(new ScriptBuilder().click('#other'))
    expect(pointer.down).toHaveBeenCalledTimes(1)
    expect(root.getAttribute('data-script-miss')).toBe('click #other')
    vi.restoreAllMocks()
  })

  it('skip a press whose element does not exist instead of acting on whatever is under the pointer', async () => {
    const { root, pointer, run, warn } = setup()
    const b = new ScriptBuilder()
    await run(b.click('#missing'))
    expect(root.getAttribute('data-script-miss')).toBe('click #missing')
    await run(b.rightClick({ selector: '#missing', offset: [4, 0] }))
    await run(b.press('#missing'))
    await run(b.dragFromTo('#missing', '#target'))
    // The drag's release still runs; PointerSimulator.up() ignores a pointer that was never pressed.
    expect(pointer.down).not.toHaveBeenCalled()
    expect(pointer.contextMenu).not.toHaveBeenCalled()
    expect(root.getAttribute('data-script-miss')).toBe('press #missing')
    expect(warn).toHaveBeenCalledWith('[demo script] The click on #missing was skipped: no such element.')
    vi.restoreAllMocks()
  })
})

describe('notices', () => {
  it('stand one at a time: the next takes the place of the one before, whose end then changes nothing', () => {
    const overlay = new OverlayStore()
    const first = overlay.addNotice({ text: 'First', anchor: null, placement: 'auto' })
    const second = overlay.addNotice({ text: 'Second', anchor: null, placement: 'auto' })
    const shown = () => overlay.getSnapshot().notices.map((notice) => notice.text)
    expect(shown()).toEqual(['Second'])
    // The time of the first runs out while the second stands.
    overlay.removeNotice(first)
    expect(shown()).toEqual(['Second'])
    overlay.removeNotice(second)
    expect(shown()).toEqual([])
  })

  const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect

  it('point at a visible target and become general notes when the target is hidden, outside the demo or missing', async () => {
    const root = document.createElement('div')
    root.innerHTML = '<span id="shown"></span><span id="hidden"></span><span id="away"></span>'
    document.body.append(root)
    // The demo root is 480 × 400 at the origin; `hidden` has no box (display: none), `away` lies to its right.
    const boxes: Record<string, DOMRect> = { shown: box(20, 30, 100, 20), hidden: box(0, 0, 0, 0), away: box(700, 30, 100, 20) }
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return boxes[this.id] ?? box(0, 0, 480, 400)
    })
    const added: Array<{ text: string; anchor: unknown }> = []
    const rt = {
      root,
      settings: { showNotices: true },
      overlay: { addNotice: (notice: { text: string; anchor: unknown }) => added.push(notice), removeNotice: vi.fn() },
      resolveElement: (target: unknown) => (typeof target === 'string' ? root.querySelector(target) : null),
      clock: { sleep: () => new Promise(() => {}) },
    } as unknown as ScriptRuntime
    const b = new ScriptBuilder()
    for (const target of ['#shown', '#hidden', '#away', '#missing']) await b.notice(target, { target }).run(rt)
    expect(added.map((notice) => [notice.text, notice.anchor])).toEqual([
      ['#shown', { left: 20, top: 30, width: 100, height: 20 }],
      ['#hidden', null],
      ['#away', null],
      ['#missing', null],
    ])
    root.remove()
    vi.restoreAllMocks()
  })
})

describe('a stage that is shown scaled', () => {
  const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect

  /** A demo root 400 × 300 layout pixels at (50, 20) in the window, shown at `scale`, with a part at (100, 60) of 80 × 40. */
  function setup(scale: number) {
    const root = document.createElement('div')
    root.innerHTML = '<button id="part">Part</button>'
    document.body.append(root)
    const part = root.querySelector<HTMLElement>('#part')!
    Object.defineProperty(root, 'offsetWidth', { configurable: true, value: 400 })
    const boxes = new Map<Element, DOMRect>([
      [root, box(50, 20, 400 * scale, 300 * scale)],
      [part, box(50 + 100 * scale, 20 + 60 * scale, 80 * scale, 40 * scale)],
    ])
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return boxes.get(this) ?? box(0, 0, 0, 0)
    })
    return { root, part }
  }

  it('measures boxes and pointer positions in layout pixels', () => {
    for (const scale of [1, 0.6, 1.5]) {
      const { root, part } = setup(scale)
      const measured = layoutBox(part, root)
      for (const [key, value] of Object.entries({ left: 100, top: 60, width: 80, height: 40, right: 180, bottom: 100 })) expect(measured[key as keyof typeof measured], `${key} at ${scale}`).toBeCloseTo(value, 6)
      const point = layoutPoint({ clientX: 50 + 140 * scale, clientY: 20 + 80 * scale }, root)
      expect(point.x, `x at ${scale}`).toBeCloseTo(140, 6)
      expect(point.y, `y at ${scale}`).toBeCloseTo(80, 6)
      root.remove()
      vi.restoreAllMocks()
    }
  })

  it('reads the pixel values of a script as layout pixels', () => {
    for (const scale of [1, 0.6, 1.5]) {
      const { root } = setup(scale)
      const at = (target: Parameters<typeof resolveTargetPoint>[1]) => {
        const point = resolveTargetPoint(root, target)!
        // Screen pixels from the root's corner, shown here as layout pixels.
        return [point.x / scale, point.y / scale].map((value) => Math.round(value * 1000) / 1000)
      }
      expect(at('#part'), `centre at ${scale}`).toEqual([140, 80])
      expect(at({ selector: '#part', anchor: [0, 1] }), `anchor at ${scale}`).toEqual([100, 100])
      expect(at({ selector: '#part', offset: [24, -8] }), `offset at ${scale}`).toEqual([164, 72])
      expect(at({ at: [0.5, 0.5], offset: [10, 10] }), `fraction and offset at ${scale}`).toEqual([210, 160])
      expect(at({ point: { x: 40, y: 80 } }), `point at ${scale}`).toEqual([40, 80])
      // A function measures on screen itself: its point is taken as it is.
      expect(resolveTargetPoint(root, () => ({ x: 30, y: 12 })), `function at ${scale}`).toEqual({ x: 30, y: 12 })
      root.remove()
      vi.restoreAllMocks()
    }
  })

  it('drags by a distance in layout pixels', async () => {
    for (const scale of [1, 0.6, 1.5]) {
      const { root } = setup(scale)
      const pointer = { kind: 'touch', x: 200, y: 100, pressed: true, moveTo: vi.fn() }
      const rt = {
        root,
        pointer,
        overlay: { setTrail: vi.fn() },
        animate: async (_duration: number, frame: (t: number) => void) => frame(1),
      } as unknown as ScriptRuntime
      await new ScriptBuilder().dragBy(-100, 50).run(rt)
      const [x, y] = pointer.moveTo.mock.calls.at(-1)!
      expect(x, `x at ${scale}`).toBeCloseTo(200 - 100 * scale, 6)
      expect(y, `y at ${scale}`).toBeCloseTo(100 + 50 * scale, 6)
      root.remove()
      vi.restoreAllMocks()
    }
  })
})

describe('FLIP layout animation', () => {
  const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect

  /** A container with one moving item, the screen boxes it reports, and the keyframes play() wrote. */
  function setup(zoom: number) {
    const root = document.createElement('div')
    root.innerHTML = '<div data-flip-id="a"></div><div data-flip-id="b"></div>'
    document.body.append(root)
    const [a, b] = [...root.children] as HTMLElement[]
    // Layout size 400 px; on screen the stage zoom multiplies every box.
    Object.defineProperty(root, 'offsetWidth', { configurable: true, value: 400 })
    const boxes = new Map<Element, DOMRect>([
      [root, box(0, 0, 400 * zoom, 300 * zoom)],
      [a, box(100 * zoom, 50 * zoom, 120 * zoom, 40 * zoom)],
      [b, box(10 * zoom, 10 * zoom, 120 * zoom, 40 * zoom)],
    ])
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return boxes.get(this) ?? box(0, 0, 0, 0)
    })
    const keyframes = new Map<string, Keyframe[]>()
    for (const element of [a, b])
      element.animate = vi.fn((frames: Keyframe[]) => {
        keyframes.set(element.dataset.flipId!, frames)
        return {} as Animation
      }) as unknown as HTMLElement['animate']
    return { root, a, b, boxes, keyframes, zoom }
  }

  it('moves an item from its old place in layout pixels, at any stage zoom', () => {
    for (const zoom of [1, 0.5, 1.5]) {
      const { root, a, b, boxes, keyframes } = setup(zoom)
      const snapshot = captureLayout(root)
      // The item moves 80 px left and 30 px up in layout pixels; the other one stays put.
      boxes.set(a, box(20 * zoom, 20 * zoom, 120 * zoom, 40 * zoom))
      const animations = snapshot.play(root, { duration: 300 })
      expect(animations, `zoom ${zoom}`).toHaveLength(1)
      expect(keyframes.get('a')?.[0].transform, `zoom ${zoom}`).toBe('translate(80px, 30px) scale(1, 1)')
      expect(b.animate).not.toHaveBeenCalled()
      root.remove()
      vi.restoreAllMocks()
    }
  })

  it('reads the zoom from the container and ignores the rounding of an unscaled one', () => {
    const element = document.createElement('div')
    Object.defineProperty(element, 'offsetWidth', { configurable: true, value: 400 })
    const spy = vi.spyOn(element, 'getBoundingClientRect')
    spy.mockReturnValue(box(0, 0, 400.4, 10))
    expect(screenScale(element)).toBe(1)
    spy.mockReturnValue(box(0, 0, 300, 10))
    expect(screenScale(element)).toBe(0.75)
    expect(screenScale(document)).toBe(1)
    expect(screenScale(null)).toBe(1)
    vi.restoreAllMocks()
  })
})
