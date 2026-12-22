import { translate } from '@/i18n/core'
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
 *  - Events end at the root element of the document (`dispatchScripted`): listeners on `document` and `window`
 *    hear the person only.
 *  - The keyboard focus is the person's while they use it (`focusInUse`): a script takes the real focus only for
 *    somebody who used the pointer last, in a window that is in front. Otherwise it emulates its own.
 *  - While a script drives a demo, the demo hears of the changes of focus that the demonstration makes and of no
 *    other: what the person or the window does to the real focus is kept from it (`onRealFocusEvent`).
 *  - A layer of the shell that keeps the person's pointer away from the page (`pointer-events: none` on the
 *    body) does not keep the script's pointer away from its demo (`hitTest`).
 *  - A synthetic pointerId (not an active hardware pointer) is used, so setPointerCapture throws
 *    instead of capturing the user's real mouse. Use `capturePointer()` from the engine, which
 *    records the capture so that the simulator can emulate it.
 */

export const SIMULATED_POINTER_IDS: Record<PointerKind, number> = { mouse: 4101, touch: 4102 }

/**
 * Dispatches an event of a script. The application around a demonstration must not take it for the person's: a
 * menu, a popover, a select or a dialog of the shell that is open while a demonstration plays would close on the
 * script's next press, as on a press outside it. The event therefore ends at the root element of the document.
 * React has delivered it by then (its listeners sit on the application root and on the containers of portals, all
 * of them below), and what listens on `document` or `window` while the event rises never hears it.
 *
 * Returns false when the event was cancelled, like `dispatchEvent`.
 */
export function dispatchScripted(target: EventTarget, event: Event): boolean {
  const top = event.bubbles && target instanceof Node ? target.ownerDocument?.documentElement : null
  if (!top) return target.dispatchEvent(event)
  const end = (heard: Event) => {
    if (heard === event) heard.stopPropagation()
  }
  top.addEventListener(event.type, end)
  // What the event sets off is the demonstration's doing, a change of the real focus included (see `ownMoves`).
  ownMoves++
  try {
    return target.dispatchEvent(event)
  } finally {
    ownMoves--
    top.removeEventListener(event.type, end)
  }
}

/*
 * Card previews render their demo root `inert`: no tab stops, hidden from assistive technology and
 * unreachable by the real pointer. Inert content is also excluded from hit testing and cannot take
 * focus, so the simulator (a) lifts `inert` for the duration of one synchronous hit test and
 * (b) emulates focus with focus/focusin/blur/focusout events. The user's real focus never moves.
 *
 * The emulated focus is complete: a demo's own `element.focus()` and `element.blur()` take part in it (see
 * `focusPatch`), a demo asks `focusWithin()` instead of `document.activeElement` and `showsFocus()` instead of
 * `:focus-visible`, and the element that has it carries `data-emulated-focus`, which the `focus`, `focus-visible`
 * and `focus-within` variants of the stylesheet answer like the real focus (`src/index.css`). A demonstration
 * therefore runs and looks the same with emulated focus as with the real one, apart from the text cursor and the
 * highlight of selected text, which only a real focus has.
 */
const virtualFocus = new WeakMap<Element, HTMLElement>()

/** On the element with the emulated focus: "visible" where a real focus would match `:focus-visible`, else "". */
const FOCUS_MARK = 'data-emulated-focus'

/**
 * Elements whose focus a browser shows (`:focus-visible`) however they got it. For somebody who uses the pointer,
 * these are the only ones on which a focus moved by a script shows, whatever had the focus before: measured in
 * Chromium and WebKit (a button, a link, a checkbox, a slider and an element with `tabindex` do not show it).
 */
const ALWAYS_FOCUS_VISIBLE =
  'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=button]):not([type=submit]):not([type=reset]):not([type=image]), textarea, select, [contenteditable=""], [contenteditable="true"]'

/** The focus events the engine sends in place of the browser, so that it can tell them from a real focus. */
const emulatedEvents = new WeakSet<Event>()

function inertHost(root: Element): HTMLElement | null {
  return root.closest<HTMLElement>('[inert]')
}

function demoRootOf(element: Element): HTMLElement | null {
  return element.closest<HTMLElement>('[data-demo-root]')
}

function sendFocusEvent(target: HTMLElement, type: 'focus' | 'focusin' | 'blur' | 'focusout', relatedTarget: HTMLElement | null) {
  const event = new FocusEvent(type, { bubbles: type === 'focusin' || type === 'focusout', relatedTarget })
  emulatedEvents.add(event)
  dispatchScripted(target, event)
}

/**
 * Controls a person goes on using with the keyboard once the focus is on them, also after a click: fields, value
 * controls, choices moved with the arrow keys. (An arrow key after a click on a slider must move the slider; with
 * the focus taken into a playing demonstration it would be a shortcut of the page.)
 */
const HELD_FOCUS =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"], [role="searchbox"], [role="combobox"], [role="spinbutton"], [role="slider"], [role="radio"], [role="checkbox"], [role="switch"], [role="tab"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]'

/** What the shell has open over the page: dialogs and popovers, menus, selects. */
const OPEN_LAYER = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [role="menu"][data-state="open"], [role="listbox"][data-state="open"]'

/** Keys that say nothing about how somebody moves through the page. */
const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'OS', 'Fn', 'CapsLock', 'NumLock', 'ScrollLock'])

/** True after the person pressed the pointer, until a key follows. False at first: nobody has used the pointer yet. */
let pointerInUse = false
/** The key the person pressed last. */
let personKey = ''

/**
 * Follows how the person gives input (`keydown` and `pointerdown` on the window call it, see `focusPatch`): with the pointer after
 * a press, with the keyboard after a key. Events of a script are not the person's, and a key with ⌘, Ctrl or Alt
 * is a command, not a way through the page.
 */
export function notePersonInput(event: Event) {
  if (!event.isTrusted) return
  if (event.type !== 'keydown') {
    pointerInUse = true
    return
  }
  const { key, metaKey, ctrlKey, altKey } = event as KeyboardEvent
  if (metaKey || ctrlKey || altKey || MODIFIER_KEYS.has(key)) return
  pointerInUse = false
  personKey = key
}

/**
 * Whether the keyboard focus is the person's, so that a script must not take it. A script takes the real focus only
 * for somebody who uses the pointer (their last input was a press), in a window that is in front; the focus is in use
 *  - for everybody else: somebody who works with the keyboard (the focus is their place in the page, and a screen
 *    reader reads out where it goes), and whoever has opened the page and done nothing yet. A run that holds the
 *    real focus when a key follows keeps it (Space pauses it without blurring the field it is typing into) and
 *    gives it up when that key is Tab: the person asks for the focus;
 *  - while it is in a field or on a value control outside the demo, also after a click on it (a number typed
 *    into a parameter, a slider moved with the arrow keys);
 *  - while a layer of the shell is open that does not hold the demo (a menu, a select, a popover, a dialog),
 *    wherever in it the focus is right now: a popover would close as on a focus outside it.
 * The script then emulates its focus, as it does in a card preview. Somebody who clicks Play has the focus on a
 * plain button, or on nothing: it is free, and the demonstration shows real focus.
 */
export function focusInUse(root: HTMLElement): boolean {
  const page = root.ownerDocument
  // A window in the background gives no focus events: a real focus would tell the demo nothing.
  if (!page.hasFocus()) return true
  const active = page.activeElement
  const inside = !!active && root.contains(active)
  if (!pointerInUse && !(inside && personKey !== 'Tab')) return true
  if (active && active !== page.body && !inside && active.closest(HELD_FOCUS)) return true
  for (const layer of page.querySelectorAll(OPEN_LAYER)) {
    // Not Quick Look around its own demo, and not what a demonstration shows as its content.
    if (!layer.contains(root) && !layer.closest('[data-demo-root]')) return true
  }
  return false
}

/**
 * Moves the emulated focus of `root` to `element` with the events, and in the order, of a real change of focus:
 * `blur` and `focusout` for the element that had it, `focus` and `focusin` for the new one. As in a browser, a
 * handler that moves the focus itself while it hears one of them ends the change that was under way (a field that
 * takes the focus back in its blur handler keeps it).
 */
function emulateFocus(root: HTMLElement, element: HTMLElement) {
  const previous = virtualFocus.get(root) ?? null
  if (previous === element) return
  // What the real focus of a run shows, so that a demonstration looks the same with either (see the list).
  const visible = element.matches(ALWAYS_FOCUS_VISIBLE)
  if (previous) {
    virtualFocus.delete(root)
    previous.removeAttribute(FOCUS_MARK)
    if (previous.isConnected) {
      sendFocusEvent(previous, 'blur', element)
      if (virtualFocus.has(root)) return
      sendFocusEvent(previous, 'focusout', element)
      if (virtualFocus.has(root)) return
    }
  }
  virtualFocus.set(root, element)
  element.setAttribute(FOCUS_MARK, visible ? 'visible' : '')
  sendFocusEvent(element, 'focus', previous)
  if (virtualFocus.get(root) !== element) return
  sendFocusEvent(element, 'focusin', previous)
}

/** Ends an emulated focus: its element hears what an element that loses the focus hears. `next` takes the focus. */
function endEmulatedFocus(root: HTMLElement, next: HTMLElement | null) {
  const emulated = virtualFocus.get(root)
  if (!emulated) return
  virtualFocus.delete(root)
  emulated.removeAttribute(FOCUS_MARK)
  if (emulated === next || !emulated.isConnected) return
  sendFocusEvent(emulated, 'blur', next)
  sendFocusEvent(emulated, 'focusout', next)
}

/**
 * Whether `element.focus()` would focus the element if its demo were not inert: it is focusable, enabled,
 * rendered, and not inside a part the demo itself has made inert or hidden. The emulation leaves alone what a
 * browser leaves alone.
 */
function canTakeFocus(element: HTMLElement, root: HTMLElement): boolean {
  if (!element.isConnected || !element.matches(TABBABLE) || element.matches(':disabled')) return false
  for (let node: HTMLElement | null = element; node && node !== root; node = node.parentElement) {
    if (node.hasAttribute('inert') || node.hidden || getComputedStyle(node).display === 'none') return false
  }
  return getComputedStyle(element).visibility !== 'hidden'
}

type NativeFocus = (this: HTMLElement, options?: FocusOptions) => void
type NativeBlur = (this: HTMLElement) => void
interface FocusPatch {
  focus: NativeFocus
  blur: NativeBlur
  onFocus: (element: HTMLElement, options?: FocusOptions) => void
  onBlur: (element: HTMLElement) => void
  /** What the window hears on the way down: changes of the real focus, and the person's keys and presses. */
  onWindowEvent: (event: Event) => void
}
const WINDOW_EVENTS = ['focus', 'focusin', 'blur', 'focusout', 'keydown', 'pointerdown']
const FOCUS_PATCH = Symbol.for('ui-live-dictionary.focus')

/**
 * `element.focus()` and `element.blur()` do nothing inside an inert part of the page, so a demo that moves the
 * focus itself (into the field it has just shown, back to the button that opened a menu) would not take part in
 * an emulated focus: its handlers would never hear a focus, and the script's next key would go to the wrong
 * element. The two methods are therefore wrapped once: inside a demo whose focus is emulated they move the
 * emulated focus, and everywhere else they are the browser's own. The wrappers, and the listeners on the window
 * that go with them, are installed once and stay when this module is loaded again (hot reload, a test that resets
 * its modules): the newest instance answers them, and an older one hears nothing any more. (An older instance that
 * kept its own listeners would hold back focus events the newer one has let through.)
 */
function focusPatch(): FocusPatch | null {
  if (typeof HTMLElement === 'undefined') return null
  const proto = HTMLElement.prototype as HTMLElement & { [FOCUS_PATCH]?: FocusPatch }
  let patch = proto[FOCUS_PATCH]
  if (!patch) {
    const installed: FocusPatch = { focus: proto.focus, blur: proto.blur, onFocus: () => undefined, onBlur: () => undefined, onWindowEvent: () => undefined }
    proto.focus = function focus(this: HTMLElement, options?: FocusOptions) {
      installed.onFocus(this, options)
    }
    proto.blur = function blur(this: HTMLElement) {
      installed.onBlur(this)
    }
    for (const type of WINDOW_EVENTS) window.addEventListener(type, (event) => installed.onWindowEvent(event), true)
    proto[FOCUS_PATCH] = patch = installed
  }
  return patch
}

const natives = focusPatch()

/** Above zero while the demonstration itself moves the real focus: a script's step, or the demo's own code. */
let ownMoves = 0
/** Above zero while the engine drops a real focus that the demo must not hear of. */
let silentMoves = 0

function ownMove(move: () => void) {
  ownMoves++
  try {
    move()
  } finally {
    ownMoves--
  }
}

/** The element of a driven demo whose real focus the demo has heard of, and whether a browser showed it. */
const realFocus = new WeakMap<Element, { element: HTMLElement; visible: boolean }>()

if (natives) {
  natives.onFocus = (element, options) => {
    const root = demoRootOf(element)
    // The shell moves its own focus (a search field, the button a menu returns to): not the demonstration's doing.
    if (!root) return natives.focus.call(element, options)
    // Driven only: in manual mode and at rest a demo is an ordinary part of the page.
    if (inertHost(root) || (root.hasAttribute('data-demo-driven') && focusInUse(root))) {
      if (canTakeFocus(element, root)) emulateFocus(root, element)
      return
    }
    ownMove(() => natives.focus.call(element, options))
  }
  natives.onBlur = (element) => {
    const root = demoRootOf(element)
    if (!root) return natives.blur.call(element)
    if (virtualFocus.get(root) === element) endEmulatedFocus(root, null)
    ownMove(() => natives.blur.call(element))
  }
}

/** Takes over a focus the demo believes it has: the element keeps it as an emulated focus, without any event. */
function carryFocus(root: HTMLElement, element: HTMLElement, visible: boolean) {
  virtualFocus.set(root, element)
  element.setAttribute(FOCUS_MARK, visible || element.matches(ALWAYS_FOCUS_VISIBLE) ? 'visible' : '')
}

/*
 * While a script drives a demo, the demo hears of exactly the changes of focus that the demonstration makes: the
 * script's steps and the demo's own `focus()` and `blur()`. What the person or the window does to the real focus
 * meanwhile is not part of the demonstration. Somebody who clicks a control of the shell, tabs away or looks at
 * another window takes the real focus from the field the script is typing into; without this the field would
 * hear a blur and save, close or validate in the middle of its demonstration. Such a blur is kept from the demo,
 * and the element keeps the focus as an emulated one. At rest and in manual mode nothing is held back.
 */
function onRealFocusEvent(event: Event) {
  if (emulatedEvents.has(event)) return
  const target = event.target
  const root = target instanceof HTMLElement ? demoRootOf(target) : null
  if (!root || !(target instanceof HTMLElement)) return
  const entering = event.type === 'focus' || event.type === 'focusin'
  if (silentMoves > 0) {
    event.stopImmediatePropagation()
    return
  }
  if (!root.hasAttribute('data-demo-driven') || ownMoves > 0) {
    // The demo hears it. An emulated focus that is still there ends where the real one begins.
    if (event.type === 'focusin') {
      endEmulatedFocus(root, target)
      realFocus.set(root, { element: target, visible: target.matches(':focus-visible') })
    } else if (event.type === 'focusout' && realFocus.get(root)?.element === target) realFocus.delete(root)
    return
  }
  if (!entering) {
    // `blur` and `focusout` of one loss get the same answer: it depends on the element alone.
    const held = realFocus.get(root)
    if (held?.element === target) realFocus.delete(root)
    // An element that the demo has disabled or hidden loses the focus for good, and the demo may hear of it.
    if (!canTakeFocus(target, root)) return
    // The person or the window took the real focus away: the demo keeps its own.
    if (held?.element === target && !virtualFocus.has(root)) carryFocus(root, target, held.visible)
    event.stopImmediatePropagation()
    return
  }
  event.stopImmediatePropagation()
  if (event.type !== 'focusin') return
  // The window is in front again and gives the focus back to an element of the demo. If the demonstration has
  // gone on meanwhile, that focus is out of date: the real focus leaves the demo without a word.
  if (virtualFocus.get(root) === target) {
    virtualFocus.delete(root)
    target.removeAttribute(FOCUS_MARK)
    realFocus.set(root, { element: target, visible: target.matches(':focus-visible') })
  } else if (natives) {
    silentMoves++
    try {
      natives.blur.call(target)
    } finally {
      silentMoves--
    }
  }
}

const focusWatchers = new Set<() => void>()

/**
 * Calls `changed` whenever the answer of `focusInUse` may have changed: the focus moved, the person pressed a key
 * or the pointer, the window came to the front or went to the back.
 */
export function watchFocusInUse(changed: () => void): () => void {
  focusWatchers.add(changed)
  return () => focusWatchers.delete(changed)
}

function focusMayHaveChanged() {
  for (const changed of [...focusWatchers]) changed()
}

if (natives) {
  natives.onWindowEvent = (event) => {
    if (event.type === 'keydown' || event.type === 'pointerdown') {
      if (!event.isTrusted) return
      notePersonInput(event)
      focusMayHaveChanged()
      return
    }
    // What happened is known to the watchers before a held-back event ends here.
    if (!emulatedEvents.has(event)) focusMayHaveChanged()
    onRealFocusEvent(event)
  }
}

/**
 * Moves focus to `element`, or emulates it (without taking the real focus) inside an inert preview and while the
 * person's focus is in use elsewhere.
 */
export function simulateFocus(root: HTMLElement, element: HTMLElement) {
  if (inertHost(root) || focusInUse(root)) {
    emulateFocus(root, element)
    return
  }
  // A focus that was emulated meanwhile ends where the real one begins.
  endEmulatedFocus(root, element)
  ownMove(() => (natives ? natives.focus.call(element, { preventScroll: true }) : element.focus({ preventScroll: true })))
}

/**
 * The element inside `container` that has the focus: the real one, or the emulated one of a demo that is driven
 * without the page's focus. Null when the focus is elsewhere. A demo asks this instead of
 * `document.activeElement`, which knows nothing of an emulated focus.
 */
export function focusWithin(container: Element | null | undefined): HTMLElement | null {
  if (!container) return null
  const root = demoRootOf(container)
  const focused = root ? (root.ownerDocument.activeElement === root ? root : focusedElementIn(root)) : container.ownerDocument.activeElement
  return focused instanceof HTMLElement && container.contains(focused) ? focused : null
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
  if (virtual && virtual.isConnected && root.contains(virtual)) return virtual
  // The demo became inert while it had the real focus, and the browser dropped that focus without an event: the
  // demo still believes in it, and the script goes on with the same element.
  const held = realFocus.get(root)
  if (!held || !root.hasAttribute('data-demo-driven') || !root.contains(held.element) || !canTakeFocus(held.element, root)) return null
  realFocus.delete(root)
  carryFocus(root, held.element, held.visible)
  return held.element
}

/**
 * A run is over: an emulated focus ends, and a real focus that the run left inside the demo returns to where it
 * was before (`origin`), or to nothing. The demo hears the blur either way.
 */
export function returnFocus(root: HTMLElement, origin: HTMLElement | null) {
  endEmulatedFocus(root, null)
  const active = root.ownerDocument.activeElement
  if (!(active instanceof HTMLElement) || !root.contains(active)) return
  ownMove(() => {
    if (origin?.isConnected && !origin.closest('[inert]')) (natives?.focus ?? origin.focus).call(origin, { preventScroll: true })
    else (natives?.blur ?? active.blur).call(active)
  })
}

/**
 * Whether the focus `element` has is one that is shown: it matches `:focus-visible`, or it has the emulated focus
 * of a demo and a real focus would match. A demo asks this instead of `element.matches(':focus-visible')`.
 */
export function showsFocus(element: Element): boolean {
  return element.matches(':focus-visible') || element.getAttribute(FOCUS_MARK) === 'visible'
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

/** `overflow` values that cut off what lies outside the box. */
const CLIPS = new Set(['hidden', 'clip', 'auto', 'scroll'])

const FOCUSABLE_INPUT = 'input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, [contenteditable="true"]'

export class PointerSimulator {
  readonly root: HTMLElement
  private overlay: OverlayStore
  kind: PointerKind = 'mouse'
  /**
   * Position relative to the top-left corner of the demo root, in screen pixels. It is kept in the demo's own
   * space, not the window's: the page can scroll while a demonstration plays, and the pointer has to stay on the
   * same spot of the demo, or the next press lands on whatever has moved underneath it.
   */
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

  show(kind: PointerKind, x?: number, y?: number) {
    this.kind = kind
    if (x !== undefined && y !== undefined) {
      this.x = x
      this.y = y
    }
    this.overlay.updatePointer({ visible: true, kind, x: this.x, y: this.y })
    if (kind === 'mouse') this.updateHover()
  }

  hide() {
    if (this.pressed) this.cancel()
    this.setHover(null)
    this.overlay.updatePointer({ visible: false, pressed: false, holdProgress: null, scrolling: false })
  }

  moveTo(x: number, y: number) {
    this.x = x
    this.y = y
    this.overlay.updatePointer({ x, y })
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
    // Asked before anybody hears of the release: a handler that lets go of the pointer does not change where the click goes.
    const capturing = this.captureTarget()
    const target = capturing ?? (this.kind === 'touch' ? this.downTarget : null) ?? hit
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
    if (options.click !== false && this.downTarget) {
      // As in a browser: the click of a captured press goes to the element that captured it, not to a button inside
      // it, and wherever it is released. A demo that captures too early therefore fails for the script as it fails for a
      // person.
      const clickTarget = capturing ?? (hit && commonAncestor(this.downTarget, hit))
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
    dispatchScripted(
      target,
      new WheelEvent('wheel', {
        bubbles: true,
        cancelable: true,
        composed: true,
        deltaX,
        deltaY,
        deltaMode: 0,
        ...this.client(),
      }),
    )
  }

  /** Where the pointer is in the window right now (client coordinates): measured on use, never stored. */
  private client() {
    const rect = this.root.getBoundingClientRect()
    return { clientX: rect.left + this.x, clientY: rect.top + this.y }
  }

  /** Element under the simulated pointer, restricted to the demo root. */
  hitTest(): Element | null {
    if (typeof document.elementsFromPoint !== 'function') return null
    const host = inertHost(this.root)
    const { clientX, clientY } = this.client()
    // A modal layer of the shell (a menu, a select, a dialog) switches pointer events off for the page under it.
    // That keeps the person's pointer out; the demonstration goes on under the layer, and its own pointer must
    // still find the demo, or every press of the script misses for as long as the layer is open.
    const shielded = getComputedStyle(this.root).pointerEvents === 'none'
    const own = this.root.style.pointerEvents
    if (shielded) this.root.style.pointerEvents = 'auto'
    try {
      let elements: Element[]
      if (host) host.inert = false
      try {
        elements = document.elementsFromPoint(clientX, clientY)
      } finally {
        if (host) host.inert = true
      }
      for (const element of elements) {
        if (element.closest('[data-sim-ignore]')) continue
        if (this.root.contains(element)) return element
      }
      return this.hitByLayout(clientX, clientY)
    } finally {
      if (shielded) this.root.style.pointerEvents = own
    }
  }

  /**
   * The browser's hit test only sees what is on screen. A demonstration keeps playing when part of it is scrolled
   * out of view (a small window, a page scrolled down to the controls), and a press there must still reach its
   * element, or the demo falls out of step with its script. So when nothing of the demo can be hit at the pointer
   * although the pointer is inside the demo, the element is found from the layout: the last one in document order
   * on the highest layer whose box holds the point, that takes pointer events and is not clipped away.
   */
  private hitByLayout(x: number, y: number): Element | null {
    // Box by box: text that wraps has one box per line, and the rectangle around all of them also covers places
    // where the text is not (the end of the line before it, the start of the line after it).
    const holds = (element: Element) =>
      Array.from(element.getClientRects()).some((rect) => rect.width > 0 && rect.height > 0 && x >= rect.left && x < rect.right && y >= rect.top && y < rect.bottom)
    if (!holds(this.root)) return null
    let best: Element = this.root
    let bestLayer = -Infinity
    for (const element of this.root.querySelectorAll('*')) {
      if (!holds(element) || element.closest('[data-sim-ignore]')) continue
      const style = getComputedStyle(element)
      if (style.pointerEvents === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') continue
      let layer = 0
      let reachable = true
      for (let node: Element | null = element; node && reachable; node = node === this.root ? null : node.parentElement) {
        const own = node === element ? style : getComputedStyle(node)
        const z = Number.parseInt(own.zIndex, 10)
        if (!Number.isNaN(z)) layer = Math.max(layer, z)
        // Inert content takes no input (the root's own `inert` is the stage keeping the reader's pointer out).
        if (node !== this.root && node.hasAttribute('inert')) reachable = false
        // An ancestor that clips its content hides what lies outside its own box.
        if (node !== element && (CLIPS.has(own.overflowX) || CLIPS.has(own.overflowY)) && !holds(node)) reachable = false
      }
      if (reachable && layer >= bestLayer) {
        best = element
        bestLayer = layer
      }
    }
    return best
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
    const { clientX, clientY } = this.client()
    return {
      bubbles: extra.bubbles ?? true,
      cancelable: true,
      composed: true,
      clientX,
      clientY,
      screenX: clientX,
      screenY: clientY,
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
    dispatchScripted(target, event)
    return event
  }

  /** Returns false when the event was cancelled. */
  private fireMouse(target: Element, type: string, extra: EventExtras = {}) {
    const init = { ...this.baseInit(extra), detail: type === 'click' ? 1 : 0 }
    return dispatchScripted(target, new MouseEvent(type, init))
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

/** Key caps shown in the overlay. Named keys are read in the application language when the key is pressed. */
const KEY_LABELS: Record<string, string | (() => string)> = {
  ArrowDown: '↓',
  ArrowUp: '↑',
  ArrowLeft: '←',
  ArrowRight: '→',
  Enter: () => translate.c('key', 'Return'),
  Escape: 'Esc',
  ' ': () => translate.c('key', 'Space'),
  Tab: 'Tab',
  Backspace: '⌫',
  Home: () => translate.c('key', 'Home'),
  End: () => translate.c('key', 'End'),
  PageUp: () => translate.c('key', 'PageUp'),
  PageDown: () => translate.c('key', 'PageDown'),
}

export function keyLabel(key: string, modifiers: KeyModifiers = {}) {
  const parts: string[] = []
  if (modifiers.metaKey) parts.push('⌘')
  if (modifiers.ctrlKey) parts.push('⌃')
  if (modifiers.altKey) parts.push('⌥')
  if (modifiers.shiftKey) parts.push('⇧')
  const label = KEY_LABELS[key]
  parts.push(typeof label === 'function' ? label() : (label ?? (key.length === 1 ? key.toUpperCase() : key)))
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
  return dispatchScripted(target, event)
}

/** Sets an input's value the way typing does, so React's onChange fires. */
export function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string, data: string | null) {
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set
  setter?.call(element, value)
  const init = { bubbles: true, cancelable: false, data, inputType: data === null ? 'deleteContentBackward' : 'insertText' }
  dispatchScripted(element, typeof InputEvent === 'function' ? new InputEvent('input', init) : new Event('input', init))
}
