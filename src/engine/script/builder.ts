import { POINTER_EASING, cubicBezier } from '../animation/easing'
import { screenScale } from '../animation/flip'
import { dispatchKey, focusedElementIn, keyLabel, nextTabbable, setNativeValue, simulateFocus } from '../pointer-simulation/simulator'
import type { KeyModifiers } from '../pointer-simulation/simulator'
import type { DemoApi, Point, PointerKind, ScriptItem, ScriptRuntime, ScriptStep, Target } from './types'

/**
 * Builder for automatic demonstrations. Every method returns a step (or a list of steps) with a
 * nominal duration, so the total length and chapter markers are known before playback starts.
 *
 *   export const script: ScriptFactory<Config> = (b, { config }) => [
 *     b.caption('Move the pointer towards the button'),
 *     b.pointer('mouse'),
 *     b.moveTo('[data-demo="button"]', { duration: 900 }),
 *     b.orbit('[data-demo="button"]', { radius: 36, duration: 1800 }),
 *     b.notice('The button follows the pointer', { target: '[data-demo="button"]' }),
 *     b.moveTo({ at: [0.9, 0.85] }),
 *     b.wait(600),
 *   ]
 *
 * All timing runs on the stage's DemoClock, so Pause, Resume and Playback Speed apply.
 */

const DEFAULT_START: Target = { at: [0.88, 0.86] }
const smooth = cubicBezier(0.4, 0, 0.2, 1)

function step(kind: string, duration: number, run: ScriptStep['run'], label?: string, detail?: string): ScriptStep {
  return { kind, duration, run, label, detail }
}

/** How long a notice stands unless the script says otherwise, in ms at normal speed. */
export const NOTICE_HOLD = 2200

/** The arguments of a step as text. Of a function only its source counts: what it has captured cannot be seen. */
const said = (...parts: unknown[]): string => JSON.stringify(parts, (_key, value: unknown) => (typeof value === 'function' ? String(value) : value))

/**
 * A scripted press has to reach the element it names. When that element is covered, hidden from the simulator
 * (`data-sim-ignore`), missing, not rendered or has moved away, the events go to something else and the step
 * silently demonstrates nothing. A miss marks the demo root with `data-script-miss` (the end-to-end suite fails
 * on it) and is logged during development. Positions, offsets and anchors outside the element name a place,
 * not an element, and are not checked; neither is anything while the demo itself is not rendered (jsdom).
 *
 * Returns false when the named element does not exist at all. The press is then skipped: the pointer never
 * travelled anywhere, so pressing would act on whatever happens to be under it (often the previous target).
 */
function verifyLanding(rt: ScriptRuntime, target: Target | undefined, action: string): boolean {
  if (target === undefined || !rt.root.getClientRects().length) return true
  if (typeof target === 'object' && !('selector' in target)) return true
  const element = rt.resolveElement(target)
  if (!element && typeof target === 'function') return true
  if (typeof target === 'object' && element && (target.offset || target.anchor?.some((value) => value < 0 || value > 1))) return true
  const hit = rt.pointer.hitTest()
  if (element && hit && element.contains(hit)) return true
  const name = typeof target === 'string' ? target : typeof target === 'function' ? 'a function target' : target.selector
  rt.root.setAttribute('data-script-miss', `${action} ${name}`)
  if (import.meta.env.DEV) {
    const reached = hit ? `<${hit.tagName.toLowerCase()}${hit.getAttribute('data-demo') ? ` data-demo="${hit.getAttribute('data-demo')}"` : ''}>` : 'nothing'
    console.warn(`[demo script] The ${action} on ${name} ${element ? `reached ${reached} instead of its target` : 'was skipped: no such element'}.`)
  }
  return !!element
}

function clickStep(press: number, target: Target | undefined, action: string): ScriptStep {
  return step('click', press + 60, async (rt) => {
    await ensurePointer(rt, rt.pointer.kind)
    if (!verifyLanding(rt, target, action)) {
      await rt.sleep(press + 60)
      return
    }
    if (rt.settings.showClickIndicators) {
      const id = rt.overlay.addRipple(rt.pointer.x, rt.pointer.y, rt.pointer.kind)
      void rt.clock.sleep(700, rt.signal).then(() => rt.overlay.removeRipple(id), () => rt.overlay.removeRipple(id))
    }
    rt.pointer.down()
    await rt.sleep(press)
    rt.pointer.up()
    await rt.sleep(60)
  }, undefined, said(target, action))
}

function pressStep(target: Target | undefined): ScriptStep {
  return step('press', 0, async (rt) => {
    await ensurePointer(rt, rt.pointer.kind)
    if (!verifyLanding(rt, target, 'press')) return
    if (rt.settings.showClickIndicators) {
      const id = rt.overlay.addRipple(rt.pointer.x, rt.pointer.y, rt.pointer.kind)
      void rt.clock.sleep(700, rt.signal).then(() => rt.overlay.removeRipple(id), () => rt.overlay.removeRipple(id))
    }
    rt.pointer.down()
  }, undefined, said(target))
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

async function ensurePointer(rt: ScriptRuntime, kind: PointerKind = 'mouse') {
  if (rt.overlay.pointer.visible && rt.pointer.kind === kind) return
  const start = rt.resolve(DEFAULT_START) ?? { x: 0, y: 0 }
  const from = rt.overlay.pointer.visible ? { x: rt.pointer.x, y: rt.pointer.y } : start
  rt.pointer.show(kind, from.x, from.y)
}

async function travel(rt: ScriptRuntime, to: Point, duration: number, easing: (t: number) => number, curve: number) {
  const from = { x: rt.pointer.x, y: rt.pointer.y }
  const dx = to.x - from.x
  const dy = to.y - from.y
  // Control point offset perpendicular to the path gives a natural, slightly curved movement.
  const control = { x: (from.x + to.x) / 2 - dy * curve, y: (from.y + to.y) / 2 + dx * curve }
  const trail = rt.pointer.pressed ? [{ x: from.x, y: from.y }] : null
  await rt.animate(
    duration,
    (t) => {
      const u = 1 - t
      const x = u * u * from.x + 2 * u * t * control.x + t * t * to.x
      const y = u * u * from.y + 2 * u * t * control.y + t * t * to.y
      rt.pointer.moveTo(x, y)
      if (trail) {
        trail.push({ x, y })
        rt.overlay.setTrail(trail.slice())
      }
    },
    easing,
  )
}

export class ScriptBuilder {
  /** `translate` turns the English texts of captions, notices and chapter marks into the application language. */
  private readonly translate: (text: string) => string

  constructor(translate: (text: string) => string = (text) => text) {
    this.translate = translate
  }

  /** Shows the simulated pointer (mouse arrow or touch indicator). */
  pointer(kind: PointerKind = 'mouse', from: Target = DEFAULT_START): ScriptStep {
    return step('pointer', 0, (rt) => {
      const point = rt.resolve(from) ?? rt.resolve(DEFAULT_START) ?? { x: 0, y: 0 }
      rt.pointer.show(kind, point.x, point.y)
    })
  }

  hidePointer(): ScriptStep {
    return step('hide-pointer', 0, (rt) => {
      rt.pointer.hide()
      rt.overlay.setTrail(null)
    })
  }

  moveTo(target: Target, options: { duration?: number; easing?: (t: number) => number; curve?: number; kind?: PointerKind } = {}): ScriptStep {
    const duration = options.duration ?? 700
    return step('move', duration, async (rt) => {
      await ensurePointer(rt, options.kind ?? rt.pointer.kind)
      const point = rt.resolve(target)
      if (!point) {
        await rt.sleep(duration)
        return
      }
      await travel(rt, point, duration, options.easing ?? POINTER_EASING, options.curve ?? 0.12)
    }, undefined, said(target, options))
  }

  /** Moves through several targets along a smooth Catmull–Rom curve. */
  path(targets: Target[], options: { duration?: number; easing?: (t: number) => number } = {}): ScriptStep {
    const duration = options.duration ?? 1400
    return step('path', duration, async (rt) => {
      await ensurePointer(rt, rt.pointer.kind)
      const points = [{ x: rt.pointer.x, y: rt.pointer.y }, ...targets.map((target) => rt.resolve(target)).filter((p): p is Point => !!p)]
      if (points.length < 2) {
        await rt.sleep(duration)
        return
      }
      const segments = points.length - 1
      await rt.animate(
        duration,
        (t) => {
          const scaled = Math.min(segments - 1e-6, t * segments)
          const index = Math.floor(scaled)
          const local = scaled - index
          const p0 = points[Math.max(0, index - 1)]
          const p1 = points[index]
          const p2 = points[index + 1]
          const p3 = points[Math.min(points.length - 1, index + 2)]
          const catmull = (a: number, b: number, c: number, d: number) =>
            0.5 * (2 * b + (-a + c) * local + (2 * a - 5 * b + 4 * c - d) * local * local + (-a + 3 * b - 3 * c + d) * local * local * local)
          rt.pointer.moveTo(catmull(p0.x, p1.x, p2.x, p3.x), catmull(p0.y, p1.y, p2.y, p3.y))
        },
        options.easing ?? smooth,
      )
    }, undefined, said(targets, options))
  }

  /** Circles around a target — useful for proximity and position-based effects. */
  orbit(target: Target, options: { radius?: number; radiusY?: number; turns?: number; duration?: number; startAngle?: number } = {}): ScriptStep {
    const duration = options.duration ?? 1800
    return step('orbit', duration, async (rt) => {
      await ensurePointer(rt, rt.pointer.kind)
      const center = rt.resolve(target)
      if (!center) {
        await rt.sleep(duration)
        return
      }
      const rx = options.radius ?? 40
      const ry = options.radiusY ?? rx
      const turns = options.turns ?? 1
      const start = options.startAngle ?? Math.atan2(rt.pointer.y - center.y, rt.pointer.x - center.x)
      const from = { x: rt.pointer.x, y: rt.pointer.y }
      await rt.animate(
        duration,
        (t) => {
          const angle = start + t * turns * Math.PI * 2
          const ox = center.x + Math.cos(angle) * rx
          const oy = center.y + Math.sin(angle) * ry
          // Blend in from the current position during the first 15 % for a seamless start.
          const blend = Math.min(1, t / 0.15)
          rt.pointer.moveTo(lerp(from.x, ox, blend), lerp(from.y, oy, blend))
        },
        (t) => t,
      )
    }, undefined, said(target, options))
  }

  hover(target: Target, options: { duration?: number; dwell?: number } = {}): ScriptItem[] {
    return [this.moveTo(target, { duration: options.duration }), this.wait(options.dwell ?? 600)]
  }

  /** Clicks at the current position, or moves to `target` first. */
  click(target?: Target, options: { moveDuration?: number; pressDuration?: number } = {}): ScriptItem[] {
    return [target ? this.moveTo(target, { duration: options.moveDuration ?? 650 }) : null, clickStep(options.pressDuration ?? 110, target, 'click')]
  }

  /** A right click (secondary button) — fires `contextmenu`, no `click`. Moves to `target` first if given. */
  rightClick(target?: Target, options: { moveDuration?: number } = {}): ScriptItem[] {
    return [
      target ? this.moveTo(target, { duration: options.moveDuration ?? 650 }) : null,
      step('right-click', 170, async (rt) => {
        await ensurePointer(rt, rt.pointer.kind)
        if (!verifyLanding(rt, target, 'right click')) {
          await rt.sleep(170)
          return
        }
        if (rt.settings.showClickIndicators) {
          const id = rt.overlay.addRipple(rt.pointer.x, rt.pointer.y, rt.pointer.kind)
          void rt.clock.sleep(700, rt.signal).then(() => rt.overlay.removeRipple(id), () => rt.overlay.removeRipple(id))
        }
        rt.overlay.updatePointer({ pressed: true })
        rt.pointer.contextMenu()
        await rt.sleep(110)
        rt.overlay.updatePointer({ pressed: false })
        await rt.sleep(60)
      }, undefined, said(target)),
    ]
  }

  /** A touch tap (shows the touch indicator). */
  tap(target?: Target, options: { moveDuration?: number } = {}): ScriptItem[] {
    return [
      step('touch', 0, async (rt) => ensurePointer(rt, 'touch')),
      target ? this.moveTo(target, { duration: options.moveDuration ?? 600, kind: 'touch' }) : null,
      clickStep(90, target, 'tap'),
    ]
  }

  press(target?: Target, options: { moveDuration?: number } = {}): ScriptItem[] {
    return [target ? this.moveTo(target, { duration: options.moveDuration ?? 650 }) : null, pressStep(target)]
  }

  release(options: { click?: boolean } = {}): ScriptStep {
    return step('release', 0, (rt) => {
      rt.pointer.up({ click: options.click })
      rt.overlay.setTrail(null)
    }, undefined, said(options))
  }

  /** Keeps the pointer pressed for `ms`, showing a hold-progress ring. */
  hold(ms: number, options: { showProgress?: boolean } = {}): ScriptStep {
    return step('hold', ms, async (rt) => {
      const show = options.showProgress ?? true
      await rt.animate(ms, (t) => {
        if (show) rt.overlay.updatePointer({ holdProgress: t })
      }, (t) => t)
      rt.overlay.updatePointer({ holdProgress: null })
    })
  }

  /** Moves while pressed (requires a preceding press). Shows the drag path. */
  drag(to: Target, options: { duration?: number; easing?: (t: number) => number; curve?: number } = {}): ScriptStep {
    const duration = options.duration ?? 800
    return step('drag', duration, async (rt) => {
      const point = rt.resolve(to)
      if (!point) {
        await rt.sleep(duration)
        return
      }
      await travel(rt, point, duration, options.easing ?? smooth, options.curve ?? 0.04)
    }, undefined, said(to, options))
  }

  /**
   * Relative drag by pixels from the current position (while pressed). The distance is in layout pixels, like the
   * demo's own thresholds and sizes: on a stage that is shown scaled the pointer travels the scaled distance.
   */
  dragBy(dx: number, dy: number, options: { duration?: number; easing?: (t: number) => number } = {}): ScriptStep {
    const duration = options.duration ?? 600
    return step('drag', duration, async (rt) => {
      const scale = screenScale(rt.root)
      const to = { x: rt.pointer.x + dx * scale, y: rt.pointer.y + dy * scale }
      await travel(rt, to, duration, options.easing ?? smooth, 0)
    }, undefined, said(dx, dy, options))
  }

  dragFromTo(from: Target, to: Target, options: { duration?: number; holdBefore?: number; holdAfter?: number; kind?: PointerKind } = {}): ScriptItem[] {
    return [
      options.kind === 'touch' ? step('touch', 0, async (rt) => ensurePointer(rt, 'touch')) : null,
      this.moveTo(from, { duration: 650 }),
      pressStep(from),
      this.wait(options.holdBefore ?? 220),
      this.drag(to, { duration: options.duration ?? 900 }),
      this.wait(options.holdAfter ?? 150),
      this.release({ click: false }),
    ]
  }

  /** Touch swipe across a target by dx/dy layout pixels (see dragBy). */
  swipe(target: Target, options: { dx: number; dy?: number; duration?: number; holdAfter?: number; release?: boolean }): ScriptItem[] {
    return [
      step('touch', 0, async (rt) => ensurePointer(rt, 'touch')),
      this.moveTo(target, { duration: 600, kind: 'touch' }),
      pressStep(target),
      this.wait(80),
      this.dragBy(options.dx, options.dy ?? 0, { duration: options.duration ?? 450, easing: cubicBezier(0.3, 0, 0.3, 1) }),
      this.wait(options.holdAfter ?? 60),
      options.release === false ? null : this.release({ click: false }),
    ]
  }

  /**
   * Scrolls a container inside the demo (never the page). `to` may be a pixel offset, 'start',
   * 'end' or a target element to bring to the top of the container.
   */
  scroll(container: Target, options: { to?: number | 'start' | 'end' | Target; by?: number; duration?: number; axis?: 'x' | 'y'; easing?: (t: number) => number; showIndicator?: boolean }): ScriptStep {
    const duration = options.duration ?? 1200
    return step('scroll', duration, async (rt) => {
      const element = rt.resolveElement(container)
      if (!(element instanceof HTMLElement)) {
        await rt.sleep(duration)
        return
      }
      const axis = options.axis ?? 'y'
      const prop = axis === 'y' ? 'scrollTop' : 'scrollLeft'
      const max = axis === 'y' ? element.scrollHeight - element.clientHeight : element.scrollWidth - element.clientWidth
      const start = element[prop]
      let end = start
      if (typeof options.by === 'number') end = start + options.by
      else if (options.to === 'start') end = 0
      else if (options.to === 'end') end = max
      else if (typeof options.to === 'number') end = options.to
      else if (options.to) {
        const child = rt.resolveElement(options.to)
        if (child) {
          const childRect = child.getBoundingClientRect()
          const rect = element.getBoundingClientRect()
          end = start + (axis === 'y' ? childRect.top - rect.top : childRect.left - rect.left) - 8
        }
      }
      end = Math.max(0, Math.min(max, end))
      const previousBehavior = element.style.scrollBehavior
      element.style.scrollBehavior = 'auto'
      if (options.showIndicator !== false) rt.overlay.updatePointer({ scrolling: true })
      try {
        await rt.animate(duration, (t) => {
          element[prop] = start + (end - start) * t
        }, options.easing ?? smooth)
      } finally {
        element.style.scrollBehavior = previousBehavior
        rt.overlay.updatePointer({ scrolling: false })
      }
    }, undefined, said(container, options))
  }

  /** Dispatches wheel events at the pointer (for custom wheel handling such as overscroll). */
  wheel(deltaY: number, options: { steps?: number; interval?: number; deltaX?: number } = {}): ScriptStep {
    const steps = options.steps ?? 8
    const interval = options.interval ?? 40
    return step('wheel', steps * interval, async (rt) => {
      rt.overlay.updatePointer({ scrolling: true })
      try {
        for (let i = 0; i < steps; i++) {
          rt.pointer.wheel((options.deltaX ?? 0) / steps, deltaY / steps)
          await rt.sleep(interval)
        }
      } finally {
        rt.overlay.updatePointer({ scrolling: false })
      }
    }, undefined, said(deltaY, options))
  }

  /** Presses a key on the focused element inside the demo (or `target`). Shows a key cap. */
  key(key: string, options: { target?: Target; modifiers?: KeyModifiers; hold?: number } = {}): ScriptStep {
    const hold = options.hold ?? 90
    return step('key', hold + 260, async (rt) => {
      const element = keyTarget(rt, options.target)
      const id = rt.overlay.addKey(keyLabel(key, options.modifiers))
      dispatchKey(element, key, 'keydown', options.modifiers)
      await rt.sleep(hold)
      dispatchKey(element, key, 'keyup', options.modifiers)
      void rt.clock.sleep(900, rt.signal).then(() => rt.overlay.removeKey(id), () => rt.overlay.removeKey(id))
      await rt.sleep(260)
    }, undefined, said(key, options))
  }

  /**
   * Presses Tab (Shift+Tab with `shift`) like a keyboard user. Synthetic key events have no default
   * action, so the step performs the sequential focus navigation itself: unless the demo handles the key
   * (a focus trap calls preventDefault), focus moves to `to`, or else to the next (previous) tabbable
   * element inside the demo in tab order, wrapping at the ends. The keyup goes to the new focus.
   */
  tab(options: { shift?: boolean; to?: Target; hold?: number } = {}): ScriptStep {
    const hold = options.hold ?? 90
    const modifiers: KeyModifiers = options.shift ? { shiftKey: true } : {}
    return step('key', hold + 260, async (rt) => {
      const current = focusedElementIn(rt.root)
      const id = rt.overlay.addKey(keyLabel('Tab', modifiers))
      if (dispatchKey(current ?? rt.root, 'Tab', 'keydown', modifiers)) {
        const next = options.to ? rt.resolveElement(options.to) : nextTabbable(rt.root, current, Boolean(options.shift))
        if (next instanceof HTMLElement) simulateFocus(rt.root, next)
      }
      await rt.sleep(hold)
      dispatchKey(focusedElementIn(rt.root) ?? rt.root, 'Tab', 'keyup', modifiers)
      void rt.clock.sleep(900, rt.signal).then(() => rt.overlay.removeKey(id), () => rt.overlay.removeKey(id))
      await rt.sleep(260)
    }, undefined, said(options))
  }

  /** Types text into an input or textarea inside the demo, character by character. */
  type(target: Target, text: string, options: { perChar?: number } = {}): ScriptStep {
    const perChar = options.perChar ?? 80
    return step('type', perChar * text.length + 100, async (rt) => {
      const element = rt.resolveElement(target)
      if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) {
        await rt.sleep(perChar * text.length)
        return
      }
      simulateFocus(rt.root, element)
      for (const char of text) {
        dispatchKey(element, char, 'keydown')
        setNativeValue(element, element.value + char, char)
        dispatchKey(element, char, 'keyup')
        await rt.sleep(perChar)
      }
      await rt.sleep(100)
    }, undefined, said(target, text))
  }

  /** Clears an input (as if the user selected all and deleted). */
  clear(target: Target): ScriptStep {
    return step('clear', 120, async (rt) => {
      const element = rt.resolveElement(target)
      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) setNativeValue(element, '', null)
      await rt.sleep(120)
    }, undefined, said(target))
  }

  focus(target: Target): ScriptStep {
    return step('focus', 0, (rt) => {
      const element = rt.resolveElement(target)
      if (element instanceof HTMLElement) simulateFocus(rt.root, element)
    }, undefined, said(target))
  }

  wait(ms: number): ScriptStep {
    return step('wait', ms, async (rt) => rt.sleep(ms))
  }

  /** Instructional caption at the bottom of the canvas (null hides it). */
  caption(text: string | null): ScriptStep {
    const shown = text === null ? null : this.translate(text)
    return step('caption', 0, (rt) => {
      if (rt.settings.showCaptions) rt.overlay.setCaption(shown)
    }, undefined, said(shown))
  }

  /**
   * "What to Notice" annotation pointing at a target. Non-blocking: playback continues while the
   * note is visible for `hold` ms, or until the next one takes its place (one at a time: leave each the time to be
   * read, at least 1.2 s). Only shown when annotations are enabled. Without a visible target (none given,
   * missing, hidden at this stage size or outside the demo) it is a general note at the top of the stage.
   */
  notice(text: string, options: { target?: Target; placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto'; hold?: number } = {}): ScriptStep {
    const shown = this.translate(text)
    return step('notice', 0, (rt) => {
      if (!rt.settings.showNotices) return
      const element = options.target ? rt.resolveElement(options.target) : null
      const rect = element?.getBoundingClientRect()
      // A target that is hidden at this stage size (no box) or lies outside the demo gets a general note, like a
      // missing one: an anchored label would point at nothing.
      const root = rt.root.getBoundingClientRect()
      const visible = !!rect && (rect.width > 0 || rect.height > 0) && rect.right > root.left && rect.left < root.right && rect.bottom > root.top && rect.top < root.bottom
      const id = rt.overlay.addNotice({
        text: shown,
        anchor: rect && visible ? { left: rect.left - root.left, top: rect.top - root.top, width: rect.width, height: rect.height } : null,
        placement: options.placement ?? 'auto',
      })
      void rt.clock.sleep(options.hold ?? NOTICE_HOLD, rt.signal).then(
        () => rt.overlay.removeNotice(id),
        () => rt.overlay.removeNotice(id),
      )
    }, undefined, said(shown, options))
  }

  /** Calls the demo's imperative API (registered with useDemoApi) — for data-driven demos. */
  call(fn: (context: { api: DemoApi; root: HTMLElement }) => void | Promise<void>, options: { duration?: number; label?: string } = {}): ScriptStep {
    const duration = options.duration ?? 0
    return step(
      'call',
      duration,
      async (rt) => {
        await fn({ api: rt.api, root: rt.root })
        if (duration > 0) await rt.sleep(duration)
      },
      options.label === undefined ? undefined : this.translate(options.label),
    )
  }

  /** Waits until a condition holds (checked every frame) or the timeout elapses. */
  waitFor(predicate: (root: HTMLElement, api: DemoApi) => boolean, options: { timeout?: number } = {}): ScriptStep {
    const timeout = options.timeout ?? 2000
    return step('wait-for', timeout, async (rt) => {
      const started = rt.clock.time
      while (!predicate(rt.root, rt.api) && rt.clock.time - started < timeout) {
        await rt.sleep(16)
      }
    })
  }

  /** Plays the demo's registered timeline (useDemoTimeline) from `from` to `to`. Seekable. */
  timeline(options: { duration: number; from?: number; to?: number; easing?: (t: number) => number }): ScriptStep {
    return step('timeline', options.duration, async (rt) => {
      const from = options.from ?? 0
      const to = options.to ?? 1
      if (!rt.timeline) {
        await rt.sleep(options.duration)
        return
      }
      const timeline = rt.timeline
      await rt.animate(options.duration, (t) => timeline.render(from + (to - from) * t), options.easing ?? ((t) => t))
    })
  }

  /** Chapter marker on the progress bar. */
  mark(label: string): ScriptStep {
    return step('mark', 0, () => {}, this.translate(label))
  }

  /** Runs several steps at the same time; duration is the longest of them. */
  parallel(...items: ScriptItem[]): ScriptStep {
    const steps = flattenScript(items)
    const duration = Math.max(0, ...steps.map((s) => s.duration))
    return step('parallel', duration, async (rt) => {
      await Promise.all(steps.map((s) => s.run(rt)))
    }, undefined, scriptOutline(steps))
  }
}

function keyTarget(rt: ScriptRuntime, target?: Target): Element {
  if (target) {
    const element = rt.resolveElement(target)
    if (element) return element
  }
  return focusedElementIn(rt.root) ?? rt.root
}

/** The steps of a script as text, to tell whether another configuration asks for another demonstration. */
export const scriptOutline = (steps: readonly ScriptStep[]): string => said(steps.map((entry) => [entry.kind, entry.duration, entry.label, entry.detail]))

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
