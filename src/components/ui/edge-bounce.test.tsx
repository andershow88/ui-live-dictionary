import { Activity, Profiler, StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, renderHook, screen } from '@testing-library/react'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { EDGE_BOUNCE } from '@/lib/edge-bounce'
import { fromPerson, hearPeople } from '@/tests/person-events'
import { EdgeBounceScroller, useEdgeBounce } from './edge-bounce'

/*
 * The scroll area around the model (src/lib/edge-bounce.test.ts has the physics): what it puts into the page, what it
 * writes to it and when, and that it leaves nothing behind. The numbers a browser would measure are given here.
 */
/** What a browser would measure of the element that scrolls. */
const measured = { max: 600, top: 0, height: 300 }
/** How often the size of the element that scrolls was read: it is read when the size changes, never otherwise. */
const reads = { count: 0 }
/** A ResizeObserver whose callback the test calls itself: what a browser does when the size has changed. */
class StubResizeObserver {
  static all: StubResizeObserver[] = []
  observed: Element[] = []
  disconnected = false
  callback: ResizeObserverCallback
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback
    StubResizeObserver.all.push(this)
  }
  observe(element: Element) {
    this.observed.push(element)
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true
  }
  takeRecords() {
    return []
  }
}
/** The size changed: what the observer is told in a browser. */
const resized = () => act(() => StubResizeObserver.all.forEach((observer) => observer.callback([], observer as unknown as ResizeObserver)))
const natives = ['clientHeight', 'scrollHeight', 'scrollTop'].map((name) => [name, Object.getOwnPropertyDescriptor(Element.prototype, name)!] as const)

function setup({ max = 600, top = 0, strict = false } = {}) {
  Object.assign(measured, { max, top })
  const tree = (
    <EdgeBounceScroller as="nav" aria-label="Main navigation" className="outer" scrollerClassName="scrolls" contentClassName="content" data-collapsed="">
      <a href="#one">One</a>
    </EdgeBounceScroller>
  )
  const view = render(strict ? <StrictMode>{tree}</StrictMode> : tree)
  const scroller = screen.getByRole('navigation', { name: 'Main navigation' })
  return { view, scroller, moved: scroller.querySelector<HTMLElement>('[data-edge-bounce-content]')!, setTop: (value: number) => (measured.top = value) }
}

/** An event with the time of the test's clock, as the frames have it (in a browser both come from the same clock). */
const timed = <E extends Event>(event: E): E => Object.defineProperty(event, 'timeStamp', { value: performance.now() })
/** The wheel of a person: the scroll area listens to no other (`hearPeople` below). */
const wheel = (element: HTMLElement, deltaY: number, init: WheelEventInit = {}) => act(() => void element.dispatchEvent(fromPerson(timed(new WheelEvent('wheel', { deltaY, bubbles: true, ...init })))))
/** A wheel event that a script dispatches, as the pointer of a demonstration does: no browser scrolls for it. */
const scriptedWheel = (element: HTMLElement, deltaY: number) => act(() => void element.dispatchEvent(timed(new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true }))))
const scrolled = (element: HTMLElement) => act(() => void element.dispatchEvent(timed(new Event('scroll'))))
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
const offset = (moved: HTMLElement) => Number(/translate3d\(0(?:px)?, (-?[\d.]+)px/.exec(moved.style.transform)?.[1] ?? 0)

/** A fast arrival at an edge that the wheel drove: the position runs the last stretch in one frame, as a flick does. */
function arrive(scroller: HTMLElement, setTop: (value: number) => void, from: number, to: number) {
  wheel(scroller, to > from ? 10 : -10)
  setTop(from)
  scrolled(scroller)
  pass(16)
  setTop(to)
  scrolled(scroller)
}
const reduceMotion = (value: 'reduce' | 'allow') => act(() => useSettings.setState({ reducedMotion: value }))
const mark = (scroller: HTMLElement, edge: 'top' | 'bottom') => scroller.parentElement!.querySelector(`[data-edge-signal="${edge}"]`)!
const shown = (scroller: HTMLElement) => (['top', 'bottom'] as const).filter((edge) => mark(scroller, edge).hasAttribute('data-shown'))

/** Puts the listeners of the page back as they were (`hearPeople`). */
let unhear = () => {}

beforeEach(() => {
  vi.useFakeTimers()
  unhear = hearPeople(['wheel'])
  StubResizeObserver.all = []
  vi.stubGlobal('ResizeObserver', StubResizeObserver)
  reads.count = 0
  useSettings.setState({ ...DEFAULT_SETTINGS, reducedMotion: 'allow' })
  const scrolls = (element: Element) => element.tagName === 'NAV'
  Object.defineProperty(Element.prototype, 'clientHeight', { configurable: true, get(this: Element) { if (scrolls(this)) reads.count++; return scrolls(this) ? measured.height : 0 } })
  Object.defineProperty(Element.prototype, 'scrollHeight', { configurable: true, get(this: Element) { if (scrolls(this)) reads.count++; return scrolls(this) ? measured.height + measured.max : 0 } })
  Object.defineProperty(Element.prototype, 'scrollTop', { configurable: true, get(this: Element) { return scrolls(this) ? measured.top : 0 }, set() {} })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  unhear()
  for (const [name, descriptor] of natives) Object.defineProperty(Element.prototype, name, descriptor)
})

describe('a scroll area with a soft edge', () => {
  it('is the element that scrolls, with the content in one element inside a frame that cuts off', () => {
    const { view, scroller, moved } = setup()
    // The label and everything else belong to the element that scrolls: it is the landmark.
    expect(scroller.tagName).toBe('NAV')
    expect(scroller).toHaveAttribute('data-collapsed', '')
    expect(scroller.className).toContain('overflow-y-auto')
    expect(scroller.className).toContain('overscroll-contain')
    expect(scroller.className).toContain('scrolls')
    expect(moved.className).toContain('content')
    expect(moved.parentElement!.className).toContain('overflow-y-clip')
    expect(moved.parentElement!.parentElement).toBe(scroller)
    expect(view.container.firstElementChild!.className).toContain('outer')
    // At rest: nothing written, nothing running.
    expect(moved.getAttribute('style') ?? '').toBe('')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('has what the bounce and its layout rely on: a transform from the start, a frame that lets a focus ring out sideways, a height that can shrink', () => {
    const { view, scroller, moved } = setup()
    // A transform that moves nothing, from the start: a bounce then changes a value, and nothing is laid out anew.
    expect(moved).toHaveClass('[transform:translateY(0)]')
    expect(moved.parentElement).toHaveClass('overflow-x-visible', 'overflow-y-clip')
    expect(scroller).toHaveClass('h-full')
    const outer = view.container.firstElementChild!
    expect(outer).toHaveAttribute('data-edge-bounce', '')
    expect(outer).toHaveClass('relative', 'min-h-0')
    // The marks of the two edges: for the eyes only, at their own edge, and never in the way of the pointer.
    for (const [edge, other] of [
      ['top', 'bottom'],
      ['bottom', 'top'],
    ] as const) {
      const line = mark(scroller, edge)
      expect(line.parentElement).toBe(outer)
      expect(line).toHaveAttribute('aria-hidden', 'true')
      expect(line).toHaveClass('pointer-events-none', 'absolute', 'inset-x-0', `${edge}-0`, 'opacity-0', 'transition-opacity', 'duration-150', 'data-shown:opacity-100')
      expect(line).not.toHaveClass(`${other}-0`)
      expect(line).not.toHaveAttribute('data-shown')
    }
  })

  it('is a plain element unless it is told what it is', () => {
    render(
      <EdgeBounceScroller data-testid="plain">
        <a href="#one">One</a>
      </EdgeBounceScroller>,
    )
    expect(screen.getByTestId('plain').tagName).toBe('DIV')
    expect(screen.getByTestId('plain')).toHaveClass('overflow-y-auto', 'overscroll-contain')
  })

  it('asks the browser for its frames: one at a time, none at rest, and it gives back the one it holds when it goes', () => {
    const asked = vi.spyOn(window, 'requestAnimationFrame')
    const given = vi.spyOn(window, 'cancelAnimationFrame')
    const { view, scroller } = setup({ top: 600 })
    expect(asked).not.toHaveBeenCalled()
    wheel(scroller, 10)
    wheel(scroller, 10)
    expect(asked).toHaveBeenCalledTimes(1)
    // Each frame asks for the next for as long as something moves.
    pass(16)
    expect(asked).toHaveBeenCalledTimes(2)
    pass(16)
    expect(asked).toHaveBeenCalledTimes(3)
    const held = asked.mock.results.at(-1)!.value as number
    view.unmount()
    expect(given).toHaveBeenCalledWith(held)
    pass(1000)
    expect(asked).toHaveBeenCalledTimes(3)
  })

  it('moves the content with a transform and nothing else, and takes it away again at rest', () => {
    const { scroller, moved } = setup({ top: 600 })
    for (let push = 0; push < 12; push++) {
      wheel(scroller, 10)
      pass(16)
    }
    expect(offset(moved)).toBeLessThan(-10)
    expect(moved.style.willChange).toBe('transform')
    expect(moved.style.cssText.replace(/translate3d\([^)]*\)/, '')).toBe('transform: ; will-change: transform;')
    pass(EDGE_BOUNCE.wheelQuiet + 700)
    expect(moved.style.transform).toBe('')
    expect(moved.style.willChange).toBe('')
    // No frame is asked for once it is still.
    expect(vi.getTimerCount()).toBe(0)
  })

  it('leaves alone what is not a wheel along its axis: a pinch, a wheel across', () => {
    const { scroller, moved } = setup({ top: 0 })
    wheel(scroller, -30, { ctrlKey: true })
    wheel(scroller, -5, { deltaX: 40 })
    pass(50)
    expect(moved.style.transform).toBe('')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('listens to the wheel of a person only: one that a script dispatches stretches nothing, marks nothing and drives no bounce', () => {
    const { scroller, moved, setTop } = setup({ top: 0 })
    // Against the edge the content stands at, as the pointer of a demonstration inside the area would send it.
    for (let push = 0; push < 12; push++) {
      scriptedWheel(scroller, -20)
      pass(16)
    }
    expect(moved.style.transform).toBe('')
    expect(vi.getTimerCount()).toBe(0)
    // No browser scrolls for such an event. A scroll that happens to follow it is not the wheel's, and does not bounce.
    scriptedWheel(scroller, 10)
    setTop(520)
    scrolled(scroller)
    pass(16)
    setTop(600)
    scrolled(scroller)
    pass(60)
    expect(moved.style.transform).toBe('')
    // With reduced motion no edge is marked either.
    reduceMotion('reduce')
    for (let push = 0; push < 4; push++) scriptedWheel(scroller, 20)
    pass(0)
    expect(shown(scroller)).toEqual([])
    expect(vi.getTimerCount()).toBe(0)
    // The same from a person: marked, and stretched once motion is allowed again.
    wheel(scroller, 20)
    expect(shown(scroller)).toEqual(['bottom'])
    reduceMotion('allow')
    for (let push = 0; push < 12; push++) {
      wheel(scroller, 20)
      pass(16)
    }
    expect(offset(moved)).toBeLessThan(-10)
  })

  it('reads a wheel that reports lines as the distance it scrolls', () => {
    const { scroller, moved } = setup({ top: 0 })
    wheel(scroller, -3, { deltaMode: 1 })
    pass(60)
    // Three lines are 48 px of travel, not 3.
    expect(offset(moved)).toBeGreaterThan(10)
  })

  it('does nothing when nothing can scroll', () => {
    const { scroller, moved } = setup({ max: 0 })
    wheel(scroller, 40)
    wheel(scroller, -40)
    pass(60)
    expect(moved.style.transform).toBe('')
  })

  it('moves down at the top and up at the bottom when the wheel drives a fast arrival, and comes to rest', () => {
    const bottom = setup({ top: 0 })
    arrive(bottom.scroller, bottom.setTop, 520, 600)
    pass(48)
    expect(offset(bottom.moved)).toBeLessThan(0)
    pass(2000)
    expect(bottom.moved.style.transform).toBe('')
    expect(vi.getTimerCount()).toBe(0)
    cleanup()
    const top = setup({ top: 600 })
    arrive(top.scroller, top.setTop, 80, 0)
    pass(48)
    expect(offset(top.moved)).toBeGreaterThan(0)
    pass(2000)
    expect(top.moved.style.transform).toBe('')
  })

  it('does not bounce at an arrival that no wheel drove: the keyboard, a focus, a finger', () => {
    const { scroller, moved, setTop } = setup({ top: 0 })
    setTop(520)
    scrolled(scroller)
    pass(16)
    setTop(600)
    scrolled(scroller)
    pass(100)
    expect(moved.style.transform).toBe('')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('counts a wheel that is as much across as along as a wheel along', () => {
    const { scroller, moved } = setup({ top: 0 })
    wheel(scroller, -20, { deltaX: 20 })
    pass(60)
    expect(offset(moved)).toBeGreaterThan(0)
  })

  it('starts only one frame at a time and none while nothing moves', () => {
    const { scroller } = setup({ top: 600 })
    wheel(scroller, 10)
    wheel(scroller, 10)
    wheel(scroller, 10)
    expect(vi.getTimerCount()).toBe(1)
    pass(1000)
    expect(vi.getTimerCount()).toBe(0)
    // A wheel in the middle of the content is for the browser alone.
    cleanup()
    const middle = setup({ top: 300 })
    wheel(middle.scroller, 10)
    scrolled(middle.scroller)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('moves again at a second push after the first one has come to rest', () => {
    const { scroller, moved } = setup({ top: 600 })
    for (let round = 0; round < 2; round++) {
      for (let push = 0; push < 8; push++) {
        wheel(scroller, 10)
        pass(16)
      }
      expect(offset(moved)).toBeLessThan(-5)
      pass(EDGE_BOUNCE.wheelQuiet + 1500)
      expect(moved.style.transform).toBe('')
    }
  })

  it('writes the transform when the offset has changed and never when it has not', () => {
    const { scroller, moved } = setup({ top: 0 })
    const writes: string[] = []
    const style = moved.style
    const original = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(style), 'transform')!
    Object.defineProperty(style, 'transform', {
      configurable: true,
      get: () => original.get!.call(style),
      set: (value: string) => {
        writes.push(value)
        original.set!.call(style, value)
      },
    })
    // Events and frames at rest: nothing is written, not even an empty value.
    wheel(scroller, 10)
    scrolled(scroller)
    pass(100)
    expect(writes).toEqual([])
    // Every value is written once, and the transform is a translate3d with two decimals.
    wheel(scroller, -20)
    pass(16)
    expect(writes.length).toBeGreaterThan(0)
    for (const value of writes) expect(value).toMatch(/^translate3d\(0, \d+\.\d{2}px, 0\)$/)
    pass(16)
    const last = writes.length
    pass(EDGE_BOUNCE.wheelQuiet + 1500)
    expect(last).toBeGreaterThan(0)
    expect(writes.at(-1)).toBe('')
  })

  it('hands the content back when motion becomes reduced while it is stretched', () => {
    const { scroller, moved } = setup({ top: 600 })
    for (let push = 0; push < 6; push++) {
      wheel(scroller, 10)
      pass(16)
    }
    expect(offset(moved)).toBeLessThan(0)
    reduceMotion('reduce')
    expect(moved.style.transform).toBe('')
    expect(moved.style.willChange).toBe('')
    pass(500)
    expect(moved.style.transform).toBe('')
  })

  it('reads a wheel that reports pages as the height of the area, lines as 16 px, and pixels as they are', () => {
    const run = (deltaY: number, deltaMode: number) => {
      // Frames come on the beat of the clock: every run starts on the same one, so the numbers can be compared.
      pass((16 - (performance.now() % 16)) % 16)
      const { scroller, moved } = setup({ top: 0 })
      wheel(scroller, deltaY, { deltaMode })
      pass(60)
      const result = offset(moved)
      cleanup()
      return result
    }
    const reference = run(-60, 0)
    expect(reference).toBeGreaterThan(10)
    // 0.2 of a page of 300 px, and 3.75 lines of 16 px, are both 60 px.
    expect(run(-0.2, 2)).toBe(reference)
    expect(run(-3.75, 1)).toBe(reference)
    // Neither is read as pixels.
    expect(run(-0.2, 0)).toBeLessThan(reference / 2)
    // The page is the height of the area as measured last.
    Object.assign(measured, { height: 150 })
    pass((16 - (performance.now() % 16)) % 16)
    const { scroller, moved } = setup({ top: 0 })
    wheel(scroller, -0.4, { deltaMode: 2 })
    pass(60)
    expect(offset(moved)).toBe(reference)
    measured.height = 300
  })

  it('does not read the size inside a frame, nor for a wheel or a scroll inside its range', () => {
    const { scroller, setTop } = setup({ top: 0 })
    expect(reads.count).toBeGreaterThan(0)
    reads.count = 0
    wheel(scroller, -20)
    for (let frame = 0; frame < 30; frame++) pass(16)
    setTop(300)
    scrolled(scroller)
    setTop(600)
    scrolled(scroller)
    arrive(scroller, setTop, 520, 600)
    for (let frame = 0; frame < 150; frame++) pass(16)
    expect(reads.count).toBe(0)
  })

  describe('the size of the area changes', () => {
    it('observes the element that scrolls and the content, and lets go of both when unmounted', () => {
      const { scroller, moved, view } = setup()
      expect(StubResizeObserver.all).toHaveLength(1)
      const observer = StubResizeObserver.all[0]
      expect(observer.observed).toHaveLength(2)
      expect(observer.observed).toContain(scroller)
      expect(observer.observed).toContain(moved)
      expect(observer.disconnected).toBe(false)
      view.unmount()
      expect(observer.disconnected).toBe(true)
    })

    it('measures again when it is told, and not otherwise', () => {
      setup()
      reads.count = 0
      resized()
      expect(reads.count).toBeGreaterThan(0)
    })

    it('lets go of a stretch when the content shrinks until everything fits: with the next frame, and nothing bounces after', () => {
      const { scroller, moved } = setup({ top: 600 })
      for (let push = 0; push < 6; push++) {
        wheel(scroller, 10)
        pass(16)
      }
      expect(offset(moved)).toBeLessThan(0)
      measured.max = 0
      resized()
      // The content is moved by the frame, not by the measuring.
      expect(offset(moved)).toBeLessThan(0)
      pass(16)
      expect(moved.style.transform).toBe('')
      expect(moved.style.willChange).toBe('')
      expect(vi.getTimerCount()).toBe(0)
      wheel(scroller, 10)
      pass(100)
      expect(moved.style.transform).toBe('')
      expect(vi.getTimerCount()).toBe(0)
    })

    it('counts the new greatest position when the content grows', () => {
      const { scroller, moved, setTop } = setup({ top: 600 })
      measured.max = 1200
      resized()
      // 600 is no edge any more.
      for (let push = 0; push < 6; push++) {
        wheel(scroller, 10)
        pass(16)
      }
      expect(moved.style.transform).toBe('')
      // The new bottom is one.
      arrive(scroller, setTop, 1120, 1200)
      pass(48)
      expect(offset(moved)).toBeLessThan(0)
    })

    it('learns a size that the area had before anything was observed: nothing scrolls, then the content grows', () => {
      const { scroller, moved } = setup({ max: 0, top: 0 })
      wheel(scroller, -20)
      pass(60)
      expect(moved.style.transform).toBe('')
      measured.max = 600
      resized()
      wheel(scroller, -20)
      pass(60)
      expect(offset(moved)).toBeGreaterThan(0)
    })

    it('works without a ResizeObserver', () => {
      vi.stubGlobal('ResizeObserver', undefined)
      const { scroller, moved } = setup({ top: 0 })
      wheel(scroller, -20)
      pass(60)
      expect(offset(moved)).toBeGreaterThan(0)
    })
  })

  describe('unmounted in the middle of a bounce', () => {
    it('leaves no frame and no timer, clears the style and ignores what comes later: a stretch', () => {
      const { scroller, moved, view } = setup({ top: 600 })
      for (let push = 0; push < 6; push++) {
        wheel(scroller, 10)
        pass(16)
      }
      expect(offset(moved)).toBeLessThan(0)
      expect(vi.getTimerCount()).toBe(1)
      view.unmount()
      expect(vi.getTimerCount()).toBe(0)
      expect(moved.getAttribute('style') ?? '').not.toMatch(/translate|will-change: transform/)
      expect(moved.style.transform).toBe('')
      expect(moved.style.willChange).toBe('')
      expect(() => {
        wheel(scroller, 10)
        wheel(scroller, 10)
        scrolled(scroller)
        pass(1000)
      }).not.toThrow()
      expect(moved.style.transform).toBe('')
      expect(vi.getTimerCount()).toBe(0)
    })

    it('leaves no frame and no timer: a spring that has not come to rest', () => {
      const { scroller, moved, view, setTop } = setup({ top: 0 })
      arrive(scroller, setTop, 520, 600)
      pass(32)
      expect(offset(moved)).not.toBe(0)
      view.unmount()
      expect(vi.getTimerCount()).toBe(0)
      expect(moved.style.transform).toBe('')
      setTop(0)
      arrive(scroller, setTop, 80, 0)
      pass(500)
      expect(moved.style.transform).toBe('')
      expect(vi.getTimerCount()).toBe(0)
    })

    it('leaves no timer when it is unmounted while the mark shows', () => {
      reduceMotion('reduce')
      const { scroller, view } = setup({ top: 600 })
      wheel(scroller, 10)
      expect(shown(scroller)).toEqual(['bottom'])
      expect(vi.getTimerCount()).toBe(1)
      view.unmount()
      expect(vi.getTimerCount()).toBe(0)
    })

    it('removes both listeners: they are not there twice after a strict-mode mount either', () => {
      const { scroller, moved } = setup({ top: 600, strict: true })
      // Strict mode mounts twice and unmounts the first: one model is left, with one frame.
      wheel(scroller, 10)
      expect(vi.getTimerCount()).toBe(1)
      for (let push = 0; push < 6; push++) {
        wheel(scroller, 10)
        pass(16)
      }
      expect(offset(moved)).toBeLessThan(0)
    })
  })

  describe('listeners', () => {
    it('are passive, for the wheel and the scroll', () => {
      const added = vi.spyOn(EventTarget.prototype, 'addEventListener')
      const { scroller } = setup()
      const own = added.mock.calls.filter((_call, index) => added.mock.contexts[index] === scroller)
      expect(own.map((call) => call[0]).sort()).toEqual(['scroll', 'wheel'])
      for (const call of own) expect(call[2]).toEqual({ passive: true })
    })

    it('remove exactly what they added', () => {
      const added = vi.spyOn(EventTarget.prototype, 'addEventListener')
      const removed = vi.spyOn(EventTarget.prototype, 'removeEventListener')
      const { scroller, view } = setup()
      view.unmount()
      for (const type of ['wheel', 'scroll']) {
        const index = added.mock.calls.findIndex((call, at) => call[0] === type && added.mock.contexts[at] === scroller)
        const away = removed.mock.calls.find((call, at) => call[0] === type && removed.mock.contexts[at] === scroller)
        expect(away?.[1]).toBe(added.mock.calls[index][1])
      }
    })

    it('never prevent the default of a wheel or a scroll, however far the content is stretched', () => {
      const { scroller, setTop } = setup({ top: 600 })
      const events: Event[] = []
      for (let push = 0; push < 10; push++) {
        const event = fromPerson(timed(new WheelEvent('wheel', { deltaY: 10, bubbles: true, cancelable: true })))
        events.push(event)
        act(() => void scroller.dispatchEvent(event))
        pass(16)
      }
      for (const delta of [-5, 40]) {
        const event = fromPerson(timed(new WheelEvent('wheel', { deltaY: delta, bubbles: true, cancelable: true })))
        events.push(event)
        act(() => void scroller.dispatchEvent(event))
      }
      const moving = timed(new Event('scroll', { cancelable: true }))
      events.push(moving)
      setTop(300)
      act(() => void scroller.dispatchEvent(moving))
      const spy = vi.spyOn(Event.prototype, 'preventDefault')
      wheel(scroller, 10)
      expect(spy).not.toHaveBeenCalled()
      expect(events.some((event) => event.defaultPrevented)).toBe(false)
    })
  })

  describe('reduced motion: the mark at the edge that was reached', () => {
    beforeEach(() => reduceMotion('reduce'))

    it('shows the bottom after a push against it and moves nothing', () => {
      const { scroller, moved } = setup({ top: 600 })
      expect(shown(scroller)).toEqual([])
      wheel(scroller, 10)
      expect(shown(scroller)).toEqual(['bottom'])
      pass(200)
      expect(moved.style.transform).toBe('')
      expect(moved.style.willChange).toBe('')
    })

    it('shows the top after a push against it', () => {
      const { scroller, moved } = setup({ top: 0 })
      wheel(scroller, -10)
      expect(shown(scroller)).toEqual(['top'])
      expect(moved.style.transform).toBe('')
    })

    it('shows the edge of a fast arrival, bottom and top', () => {
      const bottom = setup({ top: 0 })
      arrive(bottom.scroller, bottom.setTop, 520, 600)
      expect(shown(bottom.scroller)).toEqual(['bottom'])
      pass(100)
      expect(bottom.moved.style.transform).toBe('')
      expect(vi.getTimerCount()).toBe(1)
      cleanup()
      const top = setup({ top: 600 })
      arrive(top.scroller, top.setTop, 80, 0)
      expect(shown(top.scroller)).toEqual(['top'])
      expect(top.moved.style.transform).toBe('')
    })

    it('is there from the start when motion is reduced at the mount', () => {
      // The model is told at the start: the push is a mark, not a stretch.
      const { scroller, moved } = setup({ top: 600 })
      wheel(scroller, 10)
      pass(16)
      expect(moved.style.transform).toBe('')
      expect(shown(scroller)).toEqual(['bottom'])
    })

    it('goes by itself after EDGE_BOUNCE.edgeSignal ms, and not before', () => {
      const { scroller } = setup({ top: 600 })
      wheel(scroller, 10)
      pass(EDGE_BOUNCE.edgeSignal - 1)
      expect(shown(scroller)).toEqual(['bottom'])
      pass(1)
      expect(shown(scroller)).toEqual([])
      expect(vi.getTimerCount()).toBe(0)
    })

    it('goes at once when the event that marked it is older than the time of the mark', () => {
      const { scroller } = setup({ top: 600 })
      const old = fromPerson(Object.defineProperty(new WheelEvent('wheel', { deltaY: 10 }), 'timeStamp', { value: performance.now() - 2 * EDGE_BOUNCE.edgeSignal }))
      act(() => void scroller.dispatchEvent(old))
      pass(0)
      expect(shown(scroller)).toEqual([])
      expect(vi.getTimerCount()).toBe(0)
    })

    it('stays for as long as the wheel pushes: every push starts its time again', () => {
      const { scroller } = setup({ top: 600 })
      for (let push = 0; push < 10; push++) {
        wheel(scroller, 10)
        pass(100)
      }
      // 1000 ms after the first push, 100 after the last.
      expect(shown(scroller)).toEqual(['bottom'])
      expect(vi.getTimerCount()).toBe(1)
      pass(EDGE_BOUNCE.edgeSignal - 101)
      expect(shown(scroller)).toEqual(['bottom'])
      pass(1)
      expect(shown(scroller)).toEqual([])
    })

    it('counts the time from the event, not from the moment it is handled', () => {
      const { scroller } = setup({ top: 600 })
      const early = fromPerson(Object.defineProperty(new WheelEvent('wheel', { deltaY: 10 }), 'timeStamp', { value: performance.now() - 300 }))
      act(() => void scroller.dispatchEvent(early))
      pass(EDGE_BOUNCE.edgeSignal - 301)
      expect(shown(scroller)).toEqual(['bottom'])
      pass(1)
      expect(shown(scroller)).toEqual([])
    })

    it('takes the mark away in the same commit as the setting, not one render later', () => {
      const { scroller } = setup({ top: 600 })
      wheel(scroller, 10)
      // What the page still has to do at the moment the attribute goes: the timer of the mark is still waiting if the
      // mark went with the setting itself, and has been cleared if it waited for the model to say so.
      const timers: number[] = []
      const remove = Element.prototype.removeAttribute
      vi.spyOn(Element.prototype, 'removeAttribute').mockImplementation(function (this: Element, name: string) {
        if (name === 'data-shown') timers.push(vi.getTimerCount())
        remove.call(this, name)
      })
      reduceMotion('allow')
      expect(timers).toEqual([1])
    })

    it('does not render again for a push that marks the edge that is marked already', () => {
      let commits = 0
      Object.assign(measured, { max: 600, top: 600 })
      render(
        <Profiler id="area" onRender={() => commits++}>
          <EdgeBounceScroller as="nav" aria-label="Main navigation">
            <a href="#one">One</a>
          </EdgeBounceScroller>
        </Profiler>,
      )
      const scroller = screen.getByRole('navigation', { name: 'Main navigation' })
      wheel(scroller, 10)
      const marked = commits
      for (let push = 0; push < 5; push++) {
        pass(10)
        wheel(scroller, 10)
      }
      expect(shown(scroller)).toEqual(['bottom'])
      expect(commits).toBe(marked)
    })

    it('has no timer when no edge was reached', () => {
      const { scroller, setTop } = setup({ top: 300 })
      wheel(scroller, 10)
      setTop(310)
      scrolled(scroller)
      expect(vi.getTimerCount()).toBe(0)
      expect(shown(scroller)).toEqual([])
    })

    it('goes at once when motion is allowed again, with no timer left', () => {
      const { scroller } = setup({ top: 600 })
      wheel(scroller, 10)
      expect(shown(scroller)).toEqual(['bottom'])
      pass(100)
      reduceMotion('allow')
      expect(shown(scroller)).toEqual([])
      expect(vi.getTimerCount()).toBe(0)
    })

    it('does not come back when motion is reduced again within that time', () => {
      const { scroller } = setup({ top: 600 })
      wheel(scroller, 10)
      pass(100)
      reduceMotion('allow')
      reduceMotion('reduce')
      expect(shown(scroller)).toEqual([])
      pass(50)
      expect(shown(scroller)).toEqual([])
      pass(EDGE_BOUNCE.edgeSignal)
      expect(shown(scroller)).toEqual([])
      expect(vi.getTimerCount()).toBe(0)
    })

    it('does not come back either when it is reduced again later, with the model already without it', () => {
      const { scroller } = setup({ top: 600 })
      wheel(scroller, 10)
      reduceMotion('allow')
      pass(EDGE_BOUNCE.edgeSignal + 100)
      reduceMotion('reduce')
      expect(shown(scroller)).toEqual([])
    })

    it('marks again at the next push after it has gone', () => {
      const { scroller } = setup({ top: 600 })
      wheel(scroller, 10)
      pass(EDGE_BOUNCE.edgeSignal)
      expect(shown(scroller)).toEqual([])
      pass(EDGE_BOUNCE.wheelQuiet)
      wheel(scroller, 10)
      expect(shown(scroller)).toEqual(['bottom'])
    })

    it('changes from one edge to the other', () => {
      const { scroller, setTop } = setup({ top: 600 })
      wheel(scroller, 10)
      expect(shown(scroller)).toEqual(['bottom'])
      setTop(0)
      scrolled(scroller)
      wheel(scroller, -10)
      expect(shown(scroller)).toEqual(['top'])
    })

    it('is never shown by a motion that is allowed', () => {
      reduceMotion('allow')
      const { scroller, setTop } = setup({ top: 600 })
      for (let push = 0; push < 10; push++) {
        wheel(scroller, 10)
        expect(shown(scroller)).toEqual([])
        pass(16)
      }
      setTop(0)
      arrive(scroller, setTop, 80, 0)
      pass(32)
      expect(shown(scroller)).toEqual([])
    })

    it('keeps the transform away when motion is reduced after the stretch started and a push follows', () => {
      reduceMotion('allow')
      const { scroller, moved } = setup({ top: 600 })
      wheel(scroller, 10)
      pass(16)
      reduceMotion('reduce')
      wheel(scroller, 10)
      pass(16)
      expect(moved.style.transform).toBe('')
      expect(shown(scroller)).toEqual(['bottom'])
    })
  })

  describe('hidden and shown again: the effects go and come back, what was rendered stays (`Activity`)', () => {
    const tree = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <EdgeBounceScroller as="nav" aria-label="Main navigation">
          <a href="#one">One</a>
        </EdgeBounceScroller>
      </Activity>
    )
    function hideable(top: number) {
      Object.assign(measured, { max: 600, top })
      const view = render(tree('visible'))
      const scroller = screen.getByRole('navigation', { name: 'Main navigation' })
      return { view, scroller, moved: scroller.querySelector<HTMLElement>('[data-edge-bounce-content]')! }
    }

    it('follows the motion setting as it is when it is shown again, not as it was when it was made', () => {
      const { view, scroller, moved } = hideable(600)
      view.rerender(tree('hidden'))
      reduceMotion('reduce')
      view.rerender(tree('visible'))
      wheel(scroller, 10)
      pass(16)
      expect(moved.style.transform).toBe('')
      expect(shown(scroller)).toEqual(['bottom'])
      // And the other way round.
      view.rerender(tree('hidden'))
      reduceMotion('allow')
      view.rerender(tree('visible'))
      for (let push = 0; push < 8; push++) {
        wheel(scroller, 10)
        pass(16)
      }
      expect(offset(moved)).toBeLessThan(-5)
      expect(shown(scroller)).toEqual([])
    })

    it('takes a mark that was showing away with the timer that would have done it', () => {
      reduceMotion('reduce')
      const { view, scroller } = hideable(600)
      wheel(scroller, 10)
      expect(shown(scroller)).toEqual(['bottom'])
      view.rerender(tree('hidden'))
      expect(vi.getTimerCount()).toBe(0)
      view.rerender(tree('visible'))
      expect(shown(scroller)).toEqual([])
      pass(EDGE_BOUNCE.edgeSignal * 2)
      expect(shown(scroller)).toEqual([])
      // The next push marks the edge again, and that mark goes by itself.
      wheel(scroller, 10)
      expect(shown(scroller)).toEqual(['bottom'])
      pass(EDGE_BOUNCE.edgeSignal + 10)
      expect(shown(scroller)).toEqual([])
    })

    it('lets go of a stretch, and bounces again afterwards', () => {
      const { view, scroller, moved } = hideable(600)
      for (let push = 0; push < 8; push++) {
        wheel(scroller, 10)
        pass(16)
      }
      expect(offset(moved)).toBeLessThan(-5)
      view.rerender(tree('hidden'))
      expect(moved.style.transform).toBe('')
      expect(moved.style.willChange).toBe('')
      expect(vi.getTimerCount()).toBe(0)
      view.rerender(tree('visible'))
      expect(moved.style.transform).toBe('')
      for (let push = 0; push < 8; push++) {
        wheel(scroller, 10)
        pass(16)
      }
      expect(offset(moved)).toBeLessThan(-5)
    })
  })

  describe('without an element', () => {
    it('does nothing when the hook is not given an element to scroll', () => {
      const { result } = renderHook(() => useEdgeBounce())
      expect(result.current.signal).toBeNull()
      expect(vi.getTimerCount()).toBe(0)
    })
  })
})
