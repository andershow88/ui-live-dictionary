import type { OverlayStore, PointerKind } from './overlay-store'

/**
 * Simulated pointer that drives a demonstration through the browser's own event system.
 *
 * It hit-tests with document.elementsFromPoint and dispatches the same sequence of events a real
 * mouse or finger produces (pointerover/enter → pointermove → pointerdown → pointerup → click →
 * pointerout/leave, plus the compatibility mouse events for a mouse). React and native listeners
 * therefore run unchanged — the automatic demonstration uses the demo's real interaction logic.
 *
 * Isolation:
 *  - Only elements inside the demo root are ever targeted.
 *  - Events carry isTrusted = false; global keyboard shortcuts ignore untrusted events.
 *  - A synthetic pointerId (not an active hardware pointer) is used, so setPointerCapture throws
 *    instead of capturing the user's real mouse. Use `capturePointer()` from the engine, which
 *    records the capture so that the simulator can emulate it.
 */

export const SIMULATED_POINTER_IDS: Record<PointerKind, number> = { mouse: 4101, touch: 4102 }

/*
 * Card previews render their demo root `inert`: no tab stops, hidden from assistive technology and
 * unreachable by the real pointer. Inert content is also excluded from hit testing and cannot take
 * focus, so the simulator (a) lifts `inert` for the duration of one synchronous hit test and
 * (b) emulates focus with focus/focusin/blur/focusout events. The user's real focus never moves.
 */
const virtualFocus = new WeakMap<Element, HTMLElement>()

function inertHost(root: Element): HTMLElement | null {
  return root.closest<HTMLElement>('[inert]')
}

/** Moves focus to `element`, or emulates it inside an inert preview (without stealing real focus). */
export function simulateFocus(root: HTMLElement, element: HTMLElement) {
  if (!inertHost(root)) {
    element.focus({ preventScroll: true })
    return
  }
  const previous = virtualFocus.get(root)
  if (previous === element) return
  if (previous?.isConnected) {
    previous.dispatchEvent(new FocusEvent('blur', { relatedTarget: element }))
    previous.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: element }))
  }
  virtualFocus.set(root, element)
  element.dispatchEvent(new FocusEvent('focus', { relatedTarget: previous ?? null }))
  element.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: previous ?? null }))
}

/** The element that has real focus inside the demo root, or the emulated focus of an inert preview. */
export function focusedElementIn(root: HTMLElement): Element | null {
  const active = document.activeElement
  if (active && active !== root && root.contains(active)) return active
  const virtual = virtualFocus.get(root)
  return virtual && virtual.isConnected && root.contains(virtual) ? virtual : null
}

/** Emulated pointer capture for simulated pointers (see capturePointer in engine/hooks). */
export const simulatedCaptures = new Map<number, Element>()

const FOCUSABLE_INPUT = 'input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable="true"]'

export class PointerSimulator {
  readonly root: HTMLElement
  private overlay: OverlayStore
  kind: PointerKind = 'mouse'
  /** Client coordinates. */
  x = 0
  y = 0
  pressed = false
  private hover: Element | null = null
  private downTarget: Element | null = null

  constructor(root: HTMLElement, overlay: OverlayStore) {
    this.root = root
    this.overlay = overlay
  }

  get pointerId() {
    return SIMULATED_POINTER_IDS[this.kind]
  }

  show(kind: PointerKind, clientX?: number, clientY?: number) {
    this.kind = kind
    if (clientX !== undefined && clientY !== undefined) {
      this.x = clientX
      this.y = clientY
    }
    this.overlay.updatePointer({ visible: true, kind, clientX: this.x, clientY: this.y })
    if (kind === 'mouse') this.updateHover()
  }

  hide() {
    if (this.pressed) this.cancel()
    this.setHover(null)
    this.overlay.updatePointer({ visible: false, pressed: false, holdProgress: null, scrolling: false })
  }

  moveTo(clientX: number, clientY: number) {
    this.x = clientX
    this.y = clientY
    this.overlay.updatePointer({ clientX, clientY })
    // A finger that is not touching the screen produces no events.
    if (this.kind === 'touch' && !this.pressed) return
    const hit = this.hitTest()
    if (this.kind === 'mouse' || this.pressed) this.setHover(hit)
    const target = this.captureTarget() ?? (this.kind === 'touch' ? this.downTarget : null) ?? hit
    if (!target) return
    this.firePointer(target, 'pointermove')
    if (this.kind === 'mouse') this.fireMouse(target, 'mousemove')
  }

  down() {
    if (this.pressed) return
    const hit = this.hitTest()
    if (this.kind === 'touch') this.setHover(hit)
    this.pressed = true
    this.downTarget = hit
    this.overlay.updatePointer({ pressed: true })
    if (!hit) return
    const pointerEvent = this.firePointer(hit, 'pointerdown')
    let prevented = pointerEvent.defaultPrevented
    if (this.kind === 'mouse') prevented = !this.fireMouse(hit, 'mousedown') || prevented
    if (!prevented) {
      const focusable = hit.closest(FOCUSABLE_INPUT)
      if (focusable instanceof HTMLElement && this.root.contains(focusable)) simulateFocus(this.root, focusable)
    }
  }

  up(options: { click?: boolean } = {}) {
    if (!this.pressed) return
    const hit = this.hitTest()
    const target = this.captureTarget() ?? (this.kind === 'touch' ? this.downTarget : null) ?? hit
    this.pressed = false
    this.overlay.updatePointer({ pressed: false, holdProgress: null })
    if (target) {
      this.firePointer(target, 'pointerup')
      if (this.kind === 'mouse') this.fireMouse(target, 'mouseup')
    }
    const captured = simulatedCaptures.get(this.pointerId)
    if (captured) {
      simulatedCaptures.delete(this.pointerId)
      this.firePointer(captured, 'lostpointercapture')
    }
    if (options.click !== false && hit && this.downTarget) {
      const clickTarget = commonAncestor(this.downTarget, hit)
      if (clickTarget && this.root.contains(clickTarget)) this.fireMouse(clickTarget, 'click')
    }
    this.downTarget = null
    if (this.kind === 'touch') this.setHover(null)
  }

  /** Aborts an active press (pointercancel), e.g. when a demonstration is stopped mid-drag. */
  cancel() {
    if (!this.pressed) return
    const target = this.captureTarget() ?? this.downTarget ?? this.hover
    this.pressed = false
    this.overlay.updatePointer({ pressed: false, holdProgress: null })
    if (target && target.isConnected) this.firePointer(target, 'pointercancel')
    simulatedCaptures.delete(this.pointerId)
    this.downTarget = null
  }

  wheel(deltaX: number, deltaY: number) {
    const target = this.hitTest()
    if (!target) return
    target.dispatchEvent(
      new WheelEvent('wheel', {
        bubbles: true,
        cancelable: true,
        composed: true,
        deltaX,
        deltaY,
        deltaMode: 0,
        clientX: this.x,
        clientY: this.y,
      }),
    )
  }

  /** Element under the simulated pointer, restricted to the demo root. */
  hitTest(): Element | null {
    if (typeof document.elementsFromPoint !== 'function') return null
    const host = inertHost(this.root)
    let elements: Element[]
    if (host) host.inert = false
    try {
      elements = document.elementsFromPoint(this.x, this.y)
    } finally {
      if (host) host.inert = true
    }
    for (const element of elements) {
      if (element.closest('[data-sim-ignore]')) continue
      if (this.root.contains(element)) return element
    }
    return null
  }

  private captureTarget(): Element | null {
    const captured = simulatedCaptures.get(this.pointerId)
    return captured && captured.isConnected ? captured : null
  }

  private updateHover() {
    this.setHover(this.hitTest())
  }

  private setHover(next: Element | null) {
    const previous = this.hover
    if (previous === next) return
    this.hover = next
    if (previous && previous.isConnected) {
      this.firePointer(previous, 'pointerout', { relatedTarget: next })
      if (this.kind === 'mouse') this.fireMouse(previous, 'mouseout', { relatedTarget: next })
      for (const element of leaveChain(previous, next, this.root)) {
        this.firePointer(element, 'pointerleave', { relatedTarget: next, bubbles: false })
        if (this.kind === 'mouse') this.fireMouse(element, 'mouseleave', { relatedTarget: next, bubbles: false })
      }
    }
    if (next) {
      this.firePointer(next, 'pointerover', { relatedTarget: previous })
      if (this.kind === 'mouse') this.fireMouse(next, 'mouseover', { relatedTarget: previous })
      for (const element of leaveChain(next, previous, this.root).reverse()) {
        this.firePointer(element, 'pointerenter', { relatedTarget: previous, bubbles: false })
        if (this.kind === 'mouse') this.fireMouse(element, 'mouseenter', { relatedTarget: previous, bubbles: false })
      }
    }
  }

  private baseInit(extra: { relatedTarget?: Element | null; bubbles?: boolean } = {}): MouseEventInit {
    return {
      bubbles: extra.bubbles ?? true,
      cancelable: true,
      composed: true,
      clientX: this.x,
      clientY: this.y,
      screenX: this.x,
      screenY: this.y,
      button: 0,
      buttons: this.pressed ? 1 : 0,
      relatedTarget: extra.relatedTarget ?? null,
      view: window,
    }
  }

  private firePointer(target: Element, type: string, extra: { relatedTarget?: Element | null; bubbles?: boolean } = {}) {
    const init = {
      ...this.baseInit(extra),
      pointerId: this.pointerId,
      pointerType: this.kind,
      isPrimary: true,
      width: this.kind === 'touch' ? 24 : 1,
      height: this.kind === 'touch' ? 24 : 1,
      pressure: this.pressed ? 0.5 : 0,
    }
    const event =
      typeof PointerEvent === 'function' ? new PointerEvent(type, init) : new MouseEvent(type, init as MouseEventInit)
    if (typeof PointerEvent !== 'function') {
      Object.defineProperty(event, 'pointerId', { value: this.pointerId })
      Object.defineProperty(event, 'pointerType', { value: this.kind })
    }
    target.dispatchEvent(event)
    return event
  }

  /** Returns false when the event was cancelled. */
  private fireMouse(target: Element, type: string, extra: { relatedTarget?: Element | null; bubbles?: boolean } = {}) {
    const init = { ...this.baseInit(extra), detail: type === 'click' ? 1 : 0 }
    return target.dispatchEvent(new MouseEvent(type, init))
  }
}

/** Elements from `from` up to (and including) the root that do not contain `to`. */
function leaveChain(from: Element, to: Element | null, root: Element): Element[] {
  const chain: Element[] = []
  let node: Element | null = from
  while (node) {
    if (to && node.contains(to)) break
    chain.push(node)
    if (node === root) break
    node = node.parentElement
  }
  return chain
}

function commonAncestor(a: Element, b: Element): Element | null {
  let node: Element | null = a
  while (node) {
    if (node.contains(b)) return node
    node = node.parentElement
  }
  return null
}

/* ——— Keyboard ——— */

const KEY_LABELS: Record<string, string> = {
  ArrowDown: '↓',
  ArrowUp: '↑',
  ArrowLeft: '←',
  ArrowRight: '→',
  Enter: 'Return',
  Escape: 'Esc',
  ' ': 'Space',
  Tab: 'Tab',
  Backspace: '⌫',
  Home: 'Home',
  End: 'End',
}

export function keyLabel(key: string, modifiers: KeyModifiers = {}) {
  const parts: string[] = []
  if (modifiers.metaKey) parts.push('⌘')
  if (modifiers.ctrlKey) parts.push('⌃')
  if (modifiers.altKey) parts.push('⌥')
  if (modifiers.shiftKey) parts.push('⇧')
  parts.push(KEY_LABELS[key] ?? (key.length === 1 ? key.toUpperCase() : key))
  return parts.join(' ')
}

export interface KeyModifiers {
  shiftKey?: boolean
  metaKey?: boolean
  ctrlKey?: boolean
  altKey?: boolean
}

function codeFor(key: string) {
  if (key.length === 1) {
    if (/[a-z]/i.test(key)) return `Key${key.toUpperCase()}`
    if (/\d/.test(key)) return `Digit${key}`
    if (key === ' ') return 'Space'
  }
  return key
}

export function dispatchKey(target: Element, key: string, type: 'keydown' | 'keyup', modifiers: KeyModifiers = {}) {
  const event = new KeyboardEvent(type, {
    key,
    code: codeFor(key),
    bubbles: true,
    cancelable: true,
    composed: true,
    ...modifiers,
  })
  return target.dispatchEvent(event)
}

/** Sets an input's value the way typing does, so React's onChange fires. */
export function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string, data: string | null) {
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set
  setter?.call(element, value)
  const init = { bubbles: true, cancelable: false, data, inputType: data === null ? 'deleteContentBackward' : 'insertText' }
  element.dispatchEvent(typeof InputEvent === 'function' ? new InputEvent('input', init) : new Event('input', init))
}
