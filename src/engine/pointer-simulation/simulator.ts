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

const TABBABLE = [
  'a[href]', 'area[href]', 'button', 'input:not([type="hidden"])', 'select', 'textarea', 'summary',
  'iframe', '[contenteditable=""]', '[contenteditable="true"]', '[tabindex]',
].join(',')

function isTabbable(element: HTMLElement, root: HTMLElement) {
  if (element.tabIndex < 0) return false
  if (element.matches(':disabled')) return false
  for (let node: HTMLElement | null = element; node && node !== root; node = node.parentElement) {
    if (node.hasAttribute('inert') || node.hidden) return false
  }
  if (!element.getClientRects().length) return false
  const style = getComputedStyle(element)
  return style.visibility !== 'hidden' && style.display !== 'none'
}

/**
 * The tabbable elements inside a demo root in sequential focus order: positive tabindex first, then
 * document order. Of each named radio group only the checked radio (or the first) is a stop.
 */
/** The tab stops inside `root` in document order (one per radio group). */
function tabStopsIn(root: HTMLElement): HTMLElement[] {
  const candidates = [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter((element) => isTabbable(element, root))
  const radioStops = new Map<string, HTMLInputElement>()
  for (const element of candidates) {
    if (!(element instanceof HTMLInputElement) || element.type !== 'radio' || !element.name) continue
    const stop = radioStops.get(element.name)
    if (!stop || (!stop.checked && element.checked)) radioStops.set(element.name, element)
  }
  return candidates.filter((element) =>
    !(element instanceof HTMLInputElement && element.type === 'radio' && element.name) || radioStops.get(element.name) === element)
}

export function tabbablesIn(root: HTMLElement): HTMLElement[] {
  return tabStopsIn(root)
    .map((element, index) => ({ element, index }))
    .sort((a, b) => {
      const ta = a.element.tabIndex, tb = b.element.tabIndex
      if (ta > 0 || tb > 0) {
        if (ta > 0 && tb > 0 && ta !== tb) return ta - tb
        if (ta > 0 !== tb > 0) return ta > 0 ? -1 : 1
      }
      return a.index - b.index
    })
    .map(({ element }) => element)
}

/** The element that Tab (or Shift+Tab) moves to from `current`, wrapping within the demo root. */
export function nextTabbable(root: HTMLElement, current: Element | null, backwards = false): HTMLElement | null {
  const order = tabbablesIn(root)
  if (!order.length) return null
  const index = current ? order.indexOf(current as HTMLElement) : -1
  if (index === -1) {
    // Focus sits on a non-tabbable element (or nowhere): continue from its position in the document, whatever the
    // tabindex of the neighbouring stops (as browsers do), and wrap when there is none in that direction.
    if (current) {
      const stops = tabStopsIn(root)
      if (backwards) {
        const before = stops.findLast((element) => current.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_PRECEDING)
        return before ?? order[order.length - 1]
      }
      return stops.find((element) => current.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) ?? order[0]
    }
    return backwards ? order[order.length - 1] : order[0]
  }
  return order[(index + (backwards ? -1 : 1) + order.length) % order.length]
}

/** The element that has real focus inside the demo root, or the emulated focus of an inert preview. */
export function focusedElementIn(root: HTMLElement): Element | null {
  const active = document.activeElement
  if (active && active !== root && root.contains(active)) return active
  const virtual = virtualFocus.get(root)
  return virtual && virtual.isConnected && root.contains(virtual) ? virtual : null
}

/*
 * Emulated pointer capture for simulated pointers (see capturePointer in engine/hooks). Every simulator uses the
 * same pointer ids, and two stages can play at the same time (Compare), so a capture belongs to the demo it was
 * made in: one stage capturing or releasing must not take over or drop the other's.
 */
const simulatedCaptures = new WeakMap<Node, Map<number, Element>>()

/** The demo an element belongs to (the document outside any demo, e.g. in unit tests). */
function captureScope(element: Element): Node {
  return element.closest('[data-demo-root]') ?? element.ownerDocument
}

export function setSimulatedCapture(element: Element, pointerId: number) {
  const scope = captureScope(element)
  let captures = simulatedCaptures.get(scope)
  if (!captures) simulatedCaptures.set(scope, (captures = new Map()))
  captures.set(pointerId, element)
}

/** The element holding the simulated capture of `pointerId` in the demo that contains `within`. */
export function simulatedCapture(within: Element, pointerId: number): Element | null {
  return simulatedCaptures.get(captureScope(within))?.get(pointerId) ?? null
}

export function releaseSimulatedCapture(within: Element, pointerId?: number) {
  const scope = captureScope(within)
  if (pointerId === undefined) simulatedCaptures.delete(scope)
  else simulatedCaptures.get(scope)?.delete(pointerId)
}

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
    const captured = simulatedCapture(this.root, this.pointerId)
    if (captured) {
      releaseSimulatedCapture(this.root, this.pointerId)
      this.firePointer(captured, 'lostpointercapture')
    }
    if (options.click !== false && hit && this.downTarget) {
      const clickTarget = commonAncestor(this.downTarget, hit)
      if (clickTarget && this.root.contains(clickTarget)) this.fireMouse(clickTarget, 'click')
    }
    this.downTarget = null
    if (this.kind === 'touch') this.setHover(null)
  }

  /**
   * A secondary-button click (right click): pointerdown/mousedown and `contextmenu` on press (the macOS
   * order), then pointerup/mouseup. Like a real right click it fires no `click`.
   */
  contextMenu() {
    if (this.pressed) return
    const hit = this.hitTest()
    if (!hit) return
    const down = { button: 2, buttons: 2 }
    this.firePointer(hit, 'pointerdown', down)
    if (this.kind === 'mouse') this.fireMouse(hit, 'mousedown', down)
    this.fireMouse(hit, 'contextmenu', down)
    const up = { button: 2, buttons: 0 }
    this.firePointer(hit, 'pointerup', up)
    if (this.kind === 'mouse') this.fireMouse(hit, 'mouseup', up)
  }

  /** Aborts an active press (pointercancel), e.g. when a demonstration is stopped mid-drag. */
  cancel() {
    if (!this.pressed) return
    const target = this.captureTarget() ?? this.downTarget ?? this.hover
    this.pressed = false
    this.overlay.updatePointer({ pressed: false, holdProgress: null })
    if (target && target.isConnected) this.firePointer(target, 'pointercancel')
    releaseSimulatedCapture(this.root, this.pointerId)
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
    const captured = simulatedCapture(this.root, this.pointerId)
    return captured && captured.isConnected ? captured : null
  }

  private updateHover() {
    this.setHover(this.hitTest())
  }

  private setHover(next: Element | null) {
    const previous = this.hover
    if (previous === next) return
    this.hover = next
    // The simulated pointer never leaves the stage: over nothing, it is over the element that holds the demo. React
    // derives enter/leave handlers from out/over events, and a null relatedTarget means "left the window" to it, so
    // the application around the demo would see the real pointer leave or enter (a library card would stop its
    // looping preview). With the stage element as the other side, enter/leave stop at the demo root.
    const outside = this.root.parentElement
    const from = previous && previous.isConnected ? previous : null
    if (from) {
      const to = next ?? outside
      this.firePointer(from, 'pointerout', { relatedTarget: to })
      if (this.kind === 'mouse') this.fireMouse(from, 'mouseout', { relatedTarget: to })
      for (const element of leaveChain(from, next, this.root)) {
        this.firePointer(element, 'pointerleave', { relatedTarget: to, bubbles: false })
        if (this.kind === 'mouse') this.fireMouse(element, 'mouseleave', { relatedTarget: to, bubbles: false })
      }
    } else if (next && outside) {
      // Entering from outside the demo: React computes the enter handlers from this out event, and ignores the over
      // event below because its relatedTarget belongs to React.
      this.firePointer(outside, 'pointerout', { relatedTarget: next })
      if (this.kind === 'mouse') this.fireMouse(outside, 'mouseout', { relatedTarget: next })
    }
    if (next) {
      const source = from ?? outside
      this.firePointer(next, 'pointerover', { relatedTarget: source })
      if (this.kind === 'mouse') this.fireMouse(next, 'mouseover', { relatedTarget: source })
      for (const element of leaveChain(next, from, this.root).reverse()) {
        this.firePointer(element, 'pointerenter', { relatedTarget: source, bubbles: false })
        if (this.kind === 'mouse') this.fireMouse(element, 'mouseenter', { relatedTarget: source, bubbles: false })
      }
    }
  }

  private baseInit(extra: EventExtras = {}): MouseEventInit {
    return {
      bubbles: extra.bubbles ?? true,
      cancelable: true,
      composed: true,
      clientX: this.x,
      clientY: this.y,
      screenX: this.x,
      screenY: this.y,
      button: extra.button ?? 0,
      buttons: extra.buttons ?? (this.pressed ? 1 : 0),
      relatedTarget: extra.relatedTarget ?? null,
      view: window,
    }
  }

  private firePointer(target: Element, type: string, extra: EventExtras = {}) {
    const init = {
      ...this.baseInit(extra),
      pointerId: this.pointerId,
      pointerType: this.kind,
      isPrimary: true,
      width: this.kind === 'touch' ? 24 : 1,
      height: this.kind === 'touch' ? 24 : 1,
      pressure: (extra.buttons ?? (this.pressed ? 1 : 0)) ? 0.5 : 0,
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
  private fireMouse(target: Element, type: string, extra: EventExtras = {}) {
    const init = { ...this.baseInit(extra), detail: type === 'click' ? 1 : 0 }
    return target.dispatchEvent(new MouseEvent(type, init))
  }
}

interface EventExtras {
  relatedTarget?: Element | null
  bubbles?: boolean
  /** Overrides for a non-primary button (right click). */
  button?: number
  buttons?: number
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
