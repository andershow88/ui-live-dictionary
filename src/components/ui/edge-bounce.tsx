import { createElement, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/use-appearance'
import { EdgeBounce, type Edge } from '@/lib/edge-bounce'
import { cn } from '@/lib/utils'

/*
 * A scroll area with a soft edge. Scrolling is the browser's own: find in page, the keyboard, a focus that scrolls into
 * view, the scrollbar and assistive technology work as in any other. What is added happens beyond the two ends only
 * (src/lib/edge-bounce.ts, where the values that decide the feel are): the content is moved with a transform, and
 * with nothing else.
 *
 *   scroller   overflow-y: auto, overscroll-behavior: contain: the page behind never scrolls along
 *   └ frame    cuts off what is moved beyond it, so the height that can be scrolled never changes
 *     └ content  the one element that moves
 */

/**
 * A platform that bounces by itself does so in every scroll area: once one of them has seen it, this stays off in all
 * of them until the application is loaded again. Every area hears of it with the next event it gets, whether it was
 * open at that moment or is opened later.
 */
let platformBounces = false

/** The distance of a wheel event along the scroll axis, in px: a mouse can report lines or pages instead. */
const pixels = (event: WheelEvent, page: number): number => (event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * page : event.deltaY)

/**
 * The soft edge for one scroll area. `scroller` is the element that scrolls, `content` the one element in it that is
 * moved. `signal` names the edge that was reached while motion is reduced: nothing moves then, and whoever draws the
 * area marks that edge for a moment.
 */
export function useEdgeBounce() {
  const scroller = useRef<HTMLElement>(null)
  const content = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [signal, setSignal] = useState<Edge | null>(null)
  const model = useRef<EdgeBounce | null>(null)
  /** Brings the page in line with the model: after an event, and when the model was changed from outside. */
  const follow = useRef<(() => void) | null>(null)

  useEffect(() => {
    const element = scroller.current
    const moved = content.current
    if (!element || !moved) return
    const bounce = new EdgeBounce()
    model.current = bounce
    let frame = 0
    let timer = 0
    let shown = 0
    let page = 0
    let marked: Edge | null = null
    // Read when the size changes and never inside a frame: while the content moves, nothing is measured.
    const measure = () => {
      page = element.clientHeight
      bounce.setExtent(element.scrollHeight - page)
    }
    const show = () => {
      const y = bounce.offset
      if (y === shown) return
      shown = y
      // At rest nothing is written here: the content has the transform of its class, which moves it by exactly nothing
      // and keeps it off a layer of its own.
      moved.style.transform = y === 0 ? '' : `translate3d(0, ${y.toFixed(2)}px, 0)`
      moved.style.willChange = y === 0 ? '' : 'transform'
    }
    const tick = (now: number) => {
      frame = 0
      const more = bounce.frame(now)
      show()
      if (more) frame = requestAnimationFrame(tick)
    }
    // The mark is the model's: it shows the edge the model names, and goes when the model lets go of it (its time is
    // over, or motion is not reduced any more), not only when its own time is up.
    const mark = () => {
      if (bounce.signal !== marked) {
        marked = bounce.signal
        setSignal(marked)
      }
      window.clearTimeout(timer)
      if (!bounce.signal) return
      timer = window.setTimeout(
        () => {
          bounce.signal = null
          mark()
        },
        Math.max(0, bounce.signalUntil - performance.now()),
      )
    }
    const react = () => {
      if (bounce.native) platformBounces = true
      show()
      mark()
      // Frames run only while something moves.
      if (bounce.active && !frame) frame = requestAnimationFrame(tick)
    }
    /**
     * Whether the platform bounces by itself, as this scroll area or another one has seen. Nothing is done here then:
     * no event is looked at, nothing is measured, and what was showing when another area saw it is taken away.
     */
    const yielded = () => {
      if (platformBounces && !bounce.native) {
        bounce.yieldToPlatform()
        react()
      }
      return bounce.native
    }
    const onWheel = (event: WheelEvent) => {
      // The person's wheel only: one that a script dispatches (the pointer of a demonstration inside the area) scrolls
      // nothing, and what a demonstration does is never the person's input. A pinch arrives as a wheel with the
      // control key held, and a wheel across is not for this axis.
      if (!event.isTrusted || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || yielded()) return
      bounce.wheel(pixels(event, page), event.timeStamp)
      react()
    }
    const onScroll = (event: Event) => {
      if (yielded()) return
      const top = element.scrollTop
      // Outside what was measured last: measured again before it is taken for a platform that bounces by itself.
      if (top < -1 || top > bounce.max + 1) measure()
      bounce.scroll(top, event.timeStamp)
      react()
    }
    measure()
    bounce.place(element.scrollTop)
    // Passive: nothing here ever keeps the browser from scrolling.
    element.addEventListener('wheel', onWheel, { passive: true })
    element.addEventListener('scroll', onScroll, { passive: true })
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    sizes?.observe(element)
    sizes?.observe(moved)
    follow.current = react
    return () => {
      element.removeEventListener('wheel', onWheel)
      element.removeEventListener('scroll', onScroll)
      sizes?.disconnect()
      cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      moved.style.transform = ''
      moved.style.willChange = ''
      // A mark that was showing goes with the timer that would have taken it away.
      setSignal(null)
      model.current = null
      follow.current = null
    }
  }, [])

  // After the effect above: the model it has made hears of the setting as it is now, and of every change.
  useEffect(() => {
    model.current?.setReducedMotion(reduced)
    follow.current?.()
  }, [reduced])

  // An edge is only marked while motion is reduced: a mark that was still showing goes with the setting.
  return { scroller, content, signal: reduced ? signal : null }
}

/**
 * A scroll area with a soft edge, ready to use. `className` places the area in its layout; `scrollerClassName` and
 * `contentClassName` style the element that scrolls and the one that holds the content. Everything else (a role, a
 * label, data attributes) goes to the element that scrolls.
 */
export function EdgeBounceScroller({
  as = 'div',
  className,
  scrollerClassName,
  contentClassName,
  children,
  ...props
}: {
  as?: 'div' | 'nav' | 'section' | 'aside'
  scrollerClassName?: string
  contentClassName?: string
} & React.HTMLAttributes<HTMLElement> & Record<`data-${string}`, string | boolean | undefined>) {
  const { scroller, content, signal } = useEdgeBounce()
  return (
    <div className={cn('relative min-h-0', className)} data-edge-bounce="">
      {createElement(
        as,
        { ...props, ref: scroller, className: cn('h-full overflow-y-auto overscroll-contain', scrollerClassName) },
        // Across, a focus ring may reach beyond the frame; along the scroll axis the frame cuts off.
        <div className="overflow-x-visible overflow-y-clip">
          {/* A transform from the start, one that moves nothing: giving an element its first transform, and taking the
              last one away, makes the browser lay it out again. This way a bounce changes a value and nothing else. */}
          <div ref={content as React.RefObject<HTMLDivElement | null>} className={cn('[transform:translateY(0)]', contentClassName)} data-edge-bounce-content="">
            {children}
          </div>
        </div>,
      )}
      {/* Reduced motion: nothing moves, and the edge that was reached shows for a moment. */}
      {(['top', 'bottom'] as const).map((edge) => (
        <span
          key={edge}
          aria-hidden
          data-edge-signal={edge}
          data-shown={signal === edge || undefined}
          className={cn('pointer-events-none absolute inset-x-0 h-0.5 bg-accent-blue opacity-0 transition-opacity duration-150 ease-out data-shown:opacity-100', edge === 'top' ? 'top-0' : 'bottom-0')}
        />
      ))}
    </div>
  )
}
