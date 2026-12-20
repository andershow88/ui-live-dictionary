/**
 * FLIP (First, Last, Invert, Play) layout animation with the Web Animations API.
 *
 *   const flip = captureLayout(container)              // First
 *   setState(...)                                      // DOM changes → Last
 *   useLayoutEffect(() => flip.play(container))        // Invert + Play
 *
 * Elements are matched by their `data-flip-id` attribute. Only transform is animated, so the
 * animation stays on the compositor. The stage keeps these animations in sync with playback
 * speed and pause automatically.
 */

export interface FlipOptions {
  duration?: number
  easing?: string
  /** Also animate size changes with scale (can distort text; off by default). */
  scale?: boolean
}

export interface FlipSnapshot {
  play: (root: ParentNode, options?: FlipOptions) => Animation[]
}

/**
 * Screen pixels per layout pixel at `element`. The inspector can zoom the stage with a CSS scale, and
 * getBoundingClientRect() measures on screen while a transform or a left/top offset is written in
 * layout pixels, so distances measured on screen are divided by this factor before they are applied.
 */
export function screenScale(element: ParentNode | null | undefined): number {
  if (!(element instanceof HTMLElement) || !element.offsetWidth) return 1
  const scale = element.getBoundingClientRect().width / element.offsetWidth
  // offsetWidth is rounded to whole pixels: an unscaled element must not drift by that rounding.
  return Math.abs(scale - 1) < 0.02 ? 1 : scale
}

/** A box inside a demo in layout pixels: the unit that left, top, width, height and transforms are written in. */
export interface LayoutBox {
  left: number
  top: number
  width: number
  height: number
  right: number
  bottom: number
}

/**
 * The box of `element` measured from the top-left corner of `origin` (the demo root, or the ancestor a floating
 * part is positioned in), in layout pixels. A stage is shown scaled when it is zoomed, in a small window and in
 * small card previews; getBoundingClientRect() measures what is on screen, so a demo that places something from a
 * measurement takes it from here instead of subtracting two screen rectangles.
 */
export function layoutBox(element: Element, origin: Element): LayoutBox {
  const scale = screenScale(origin)
  const from = origin.getBoundingClientRect()
  const rect = element.getBoundingClientRect()
  const left = (rect.left - from.left) / scale
  const top = (rect.top - from.top) / scale
  const width = rect.width / scale
  const height = rect.height / scale
  return { left, top, width, height, right: left + width, bottom: top + height }
}

/**
 * Where a pointer event (or any client position) lies, measured from the top-left corner of `origin` in layout
 * pixels: clientX/clientY are screen pixels, like the rectangles above.
 */
export function layoutPoint(position: { clientX: number; clientY: number }, origin: Element): { x: number; y: number } {
  const scale = screenScale(origin)
  const from = origin.getBoundingClientRect()
  return { x: (position.clientX - from.left) / scale, y: (position.clientY - from.top) / scale }
}

export function captureLayout(root: ParentNode): FlipSnapshot {
  const first = new Map<string, DOMRect>()
  root.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((element) => {
    first.set(element.dataset.flipId!, element.getBoundingClientRect())
  })
  return {
    play: (currentRoot, options = {}) => {
      const animations: Animation[] = []
      const k = screenScale(currentRoot)
      currentRoot.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((element) => {
        const before = first.get(element.dataset.flipId!)
        if (!before || typeof element.animate !== 'function') return
        const after = element.getBoundingClientRect()
        const dx = (before.left - after.left) / k
        const dy = (before.top - after.top) / k
        const sx = options.scale && after.width ? before.width / after.width : 1
        const sy = options.scale && after.height ? before.height / after.height : 1
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && sx === 1 && sy === 1) return
        animations.push(
          element.animate(
            [
              { transformOrigin: 'top left', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
              { transformOrigin: 'top left', transform: 'translate(0, 0) scale(1, 1)' },
            ],
            { duration: options.duration ?? 320, easing: options.easing ?? 'cubic-bezier(0.22, 1, 0.36, 1)' },
          ),
        )
      })
      return animations
    },
  }
}
