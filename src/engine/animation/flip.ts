/**
 * FLIP (First, Last, Invert, Play) layout animation with the Web Animations API.
 *
 *   const flip = captureLayout(container.children)   // First
 *   setState(...)                                      // DOM changes → Last
 *   useLayoutEffect(() => flip.play())                 // Invert + Play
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

export function captureLayout(root: ParentNode): FlipSnapshot {
  const first = new Map<string, DOMRect>()
  root.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((element) => {
    first.set(element.dataset.flipId!, element.getBoundingClientRect())
  })
  return {
    play: (currentRoot, options = {}) => {
      const animations: Animation[] = []
      currentRoot.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((element) => {
        const before = first.get(element.dataset.flipId!)
        if (!before || typeof element.animate !== 'function') return
        const after = element.getBoundingClientRect()
        const dx = before.left - after.left
        const dy = before.top - after.top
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
