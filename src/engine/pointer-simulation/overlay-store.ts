/**
 * State for the presentation overlay that sits above a demonstration: simulated pointer,
 * click/press indicators, drag trail, key caps, captions, "What to Notice" annotations and
 * Step Through highlights. The overlay never receives pointer events.
 *
 * Pointer position changes every frame, so it is pushed imperatively to a registered listener
 * (direct style writes) instead of re-rendering React. Discrete changes use a versioned snapshot.
 */

export type PointerKind = 'mouse' | 'touch'

/*
 * Every position in this store is relative to the top-left corner of the demo root, in screen pixels: the overlay
 * lies over the demo and moves with it, so what it shows stays in place when the page scrolls.
 */

export interface PointerVisual {
  x: number
  y: number
  visible: boolean
  kind: PointerKind
  pressed: boolean
  /** Shows a scroll glyph next to the pointer. */
  scrolling: boolean
  /** Press-and-hold progress ring 0–1, or null. */
  holdProgress: number | null
}

export interface OverlayRipple {
  id: number
  x: number
  y: number
  kind: PointerKind
}

export interface OverlayKey {
  id: number
  label: string
}

export interface OverlayNotice {
  id: number
  text: string
  /** Rect of the annotated element (null = general note). */
  anchor: { left: number; top: number; width: number; height: number } | null
  placement: 'top' | 'bottom' | 'left' | 'right' | 'auto'
}

export interface OverlaySnapshot {
  version: number
  caption: string | null
  ripples: OverlayRipple[]
  keys: OverlayKey[]
  notices: OverlayNotice[]
  trail: Array<{ x: number; y: number }> | null
  pointerVisible: boolean
  pointerKind: PointerKind
}

type PointerListener = (pointer: PointerVisual) => void

let nextId = 1

export class OverlayStore {
  pointer: PointerVisual = {
    x: 0,
    y: 0,
    visible: false,
    kind: 'mouse',
    pressed: false,
    scrolling: false,
    holdProgress: null,
  }
  private snapshot: OverlaySnapshot = {
    version: 0,
    caption: null,
    ripples: [],
    keys: [],
    notices: [],
    trail: null,
    pointerVisible: false,
    pointerKind: 'mouse',
  }
  private listeners = new Set<() => void>()
  private pointerListeners = new Set<PointerListener>()

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getSnapshot = () => this.snapshot

  onPointer(listener: PointerListener) {
    this.pointerListeners.add(listener)
    listener(this.pointer)
    return () => {
      this.pointerListeners.delete(listener)
    }
  }

  updatePointer(patch: Partial<PointerVisual>) {
    const visibilityChanged =
      (patch.visible !== undefined && patch.visible !== this.pointer.visible) ||
      (patch.kind !== undefined && patch.kind !== this.pointer.kind)
    this.pointer = { ...this.pointer, ...patch }
    for (const listener of Array.from(this.pointerListeners)) listener(this.pointer)
    if (visibilityChanged) this.patch({ pointerVisible: this.pointer.visible, pointerKind: this.pointer.kind })
  }

  setCaption(caption: string | null) {
    if (caption === this.snapshot.caption) return
    this.patch({ caption })
  }

  addRipple(x: number, y: number, kind: PointerKind) {
    const ripple = { id: nextId++, x, y, kind }
    this.patch({ ripples: [...this.snapshot.ripples.slice(-3), ripple] })
    return ripple.id
  }

  removeRipple(id: number) {
    this.patch({ ripples: this.snapshot.ripples.filter((ripple) => ripple.id !== id) })
  }

  addKey(label: string) {
    const key = { id: nextId++, label }
    this.patch({ keys: [...this.snapshot.keys.slice(-4), key] })
    return key.id
  }

  removeKey(id: number) {
    this.patch({ keys: this.snapshot.keys.filter((key) => key.id !== id) })
  }

  /** One notice at a time: two on a small stage lie on each other, and nobody reads both. */
  addNotice(notice: Omit<OverlayNotice, 'id'>) {
    const entry = { ...notice, id: nextId++ }
    this.patch({ notices: [entry] })
    return entry.id
  }

  removeNotice(id: number) {
    this.patch({ notices: this.snapshot.notices.filter((notice) => notice.id !== id) })
  }

  setTrail(trail: Array<{ x: number; y: number }> | null) {
    this.patch({ trail })
  }

  /** Clears every transient element (used on stop, reset and unmount). */
  clear() {
    this.pointer = { ...this.pointer, visible: false, pressed: false, scrolling: false, holdProgress: null }
    for (const listener of Array.from(this.pointerListeners)) listener(this.pointer)
    this.patch({ caption: null, ripples: [], keys: [], notices: [], trail: null, pointerVisible: false })
  }

  private patch(partial: Partial<OverlaySnapshot>) {
    this.snapshot = { ...this.snapshot, ...partial, version: this.snapshot.version + 1 }
    for (const listener of Array.from(this.listeners)) listener()
  }
}
