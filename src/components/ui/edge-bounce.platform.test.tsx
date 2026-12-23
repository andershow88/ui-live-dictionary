import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fromPerson, hearPeople } from '@/tests/person-events'

/*
 * A platform that bounces by itself (src/components/ui/edge-bounce.tsx): once a scroll position outside its range was
 * seen, the effect is off in every scroll area until the page is loaded again. That is a flag of the module, so it
 * outlives a test: every test here loads the module anew (`load`) and starts with the flag down, whatever ran before.
 * The order of the tests does not matter.
 */
const measured = { max: 600, top: 0 }
const reads = { count: 0 }
/** What every load has put on the page: removed after each test, as the testing library does it for one load only. */
const cleanups: Array<() => void> = []
const natives = ['clientHeight', 'scrollHeight', 'scrollTop'].map((name) => [name, Object.getOwnPropertyDescriptor(Element.prototype, name)!] as const)

/** The module, the page around it and the settings, all of one load: a new load has the flag of the platform down. */
async function load() {
  vi.resetModules()
  const [{ act, cleanup, render, screen }, { EdgeBounceScroller }, { DEFAULT_SETTINGS, useSettings }, { EDGE_BOUNCE }] = await Promise.all([
    import('@testing-library/react'),
    import('./edge-bounce'),
    import('@/stores/settings'),
    import('@/lib/edge-bounce'),
  ])
  cleanups.push(cleanup)
  useSettings.setState({ ...DEFAULT_SETTINGS, reducedMotion: 'allow' })
  const timed = <E extends Event>(event: E): E => Object.defineProperty(event, 'timeStamp', { value: performance.now() })
  /** The wheel of a person: the scroll area listens to no other (`hearPeople` below). */
  const wheel = (element: HTMLElement, deltaY: number) => act(() => void element.dispatchEvent(fromPerson(timed(new WheelEvent('wheel', { deltaY, bubbles: true })))))
  const scrolled = (element: HTMLElement) => act(() => void element.dispatchEvent(timed(new Event('scroll'))))
  const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
  const offset = (moved: HTMLElement) => Number(/translate3d\(0(?:px)?, (-?[\d.]+)px/.exec(moved.style.transform)?.[1] ?? 0)
  const setup = ({ max = 600, top = 0, label = 'Main navigation' } = {}) => {
    Object.assign(measured, { max, top })
    render(
      <EdgeBounceScroller as="nav" aria-label={label}>
        <a href="#one">One</a>
      </EdgeBounceScroller>,
    )
    const scroller = screen.getByRole('navigation', { name: label })
    const moved = scroller.querySelector<HTMLElement>('[data-edge-bounce-content]')!
    return { scroller, moved, setTop: (value: number) => (measured.top = value) }
  }
  /** Pushes against the edge the area stands at until the content is stretched. */
  const stretch = (scroller: HTMLElement, moved: HTMLElement, delta: number) => {
    for (let push = 0; push < 8; push++) {
      wheel(scroller, delta)
      pass(16)
    }
    expect(offset(moved)).not.toBe(0)
  }
  /** Whether a push against the top edge moves the content, in an area that is mounted now. */
  const bounces = () => {
    const area = setup({ top: 0 })
    wheel(area.scroller, -20)
    pass(60)
    const result = offset(area.moved) > 0
    cleanup()
    return result
  }
  return { act, cleanup, setup, wheel, scrolled, pass, offset, stretch, bounces, useSettings, EDGE_BOUNCE }
}

/** Puts the listeners of the page back as they were (`hearPeople`). */
let unhear = () => {}

beforeEach(() => {
  vi.useFakeTimers()
  unhear = hearPeople(['wheel'])
  reads.count = 0
  Object.defineProperty(Element.prototype, 'clientHeight', { configurable: true, get(this: Element) { if (this.tagName === 'NAV') reads.count++; return this.tagName === 'NAV' ? 300 : 0 } })
  Object.defineProperty(Element.prototype, 'scrollHeight', { configurable: true, get(this: Element) { if (this.tagName === 'NAV') reads.count++; return this.tagName === 'NAV' ? 300 + measured.max : 0 } })
  Object.defineProperty(Element.prototype, 'scrollTop', { configurable: true, get(this: Element) { return this.tagName === 'NAV' ? measured.top : 0 }, set() {} })
})
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup()
  vi.useRealTimers()
  unhear()
  for (const [name, descriptor] of natives) Object.defineProperty(Element.prototype, name, descriptor)
})

describe('a platform that bounces by itself', () => {
  it('has the effect working before anything was seen', async () => {
    const { cleanup, bounces } = await load()
    expect(bounces()).toBe(true)
    // And again, in a second area: nothing in a normal scroll has switched it off.
    expect(bounces()).toBe(true)
    cleanup()
  })

  it('does not take content that has grown since it was measured for a platform that bounces: it is measured again', async () => {
    const { cleanup, setup, scrolled, wheel, pass, offset, bounces } = await load()
    const { scroller, moved, setTop } = setup({ max: 600, top: 0 })
    // The observer has not told yet: the area still has 600 as its greatest position, the content has 1200.
    measured.max = 1200
    setTop(900)
    reads.count = 0
    scrolled(scroller)
    expect(reads.count).toBeGreaterThan(0)
    // Nothing was stretched, and the area bounces at the new bottom, and in the next area.
    expect(moved.style.transform).toBe('')
    setTop(1200)
    scrolled(scroller)
    for (let push = 0; push < 8; push++) {
      wheel(scroller, 10)
      pass(16)
    }
    expect(offset(moved)).toBeLessThan(0)
    cleanup()
    expect(bounces()).toBe(true)
  })

  it('measures a position that is only just outside its range, and takes it for a platform bounce only beyond one pixel', async () => {
    for (const outside of [-1.5, 601.5]) {
      const { cleanup, setup, scrolled, bounces } = await load()
      const { scroller, setTop } = setup({ max: 600, top: 0 })
      for (const top of [-1, 601, 0, 600]) {
        setTop(top)
        reads.count = 0
        scrolled(scroller)
        expect(reads.count, `a position of ${top} is inside the range`).toBe(0)
      }
      setTop(outside)
      reads.count = 0
      scrolled(scroller)
      expect(reads.count, `a position of ${outside} is outside`).toBeGreaterThan(0)
      cleanup()
      // That was a platform bounce: it is off now.
      expect(bounces(), `after a position of ${outside}`).toBe(false)
    }
  })

  it('looks at nothing any more once the platform bounces: no size is read, however far the platform stretches the content', async () => {
    const { setup, scrolled, wheel, pass } = await load()
    const { scroller, moved, setTop } = setup({ max: 600, top: 0 })
    setTop(-14)
    scrolled(scroller)
    // The platform's own bounce goes on, frame by frame, and comes again with every push: none of it is measured.
    reads.count = 0
    for (const top of [-40, -62, -70, -55, -31, -12, -3, 0]) {
      setTop(top)
      scrolled(scroller)
      wheel(scroller, -20)
      pass(16)
    }
    setTop(640)
    scrolled(scroller)
    expect(reads.count).toBe(0)
    expect(moved.getAttribute('style') ?? '').toBe('')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('switches the effect off in a scroll area that was open all along, with the next thing that area hears', async () => {
    for (const next of ['a wheel', 'a scroll'] as const) {
      const { cleanup, setup, scrolled, wheel, pass, offset, stretch } = await load()
      const open = setup({ top: 0, label: 'Open all along' })
      // It works there, and it is in the middle of a stretch when another area sees the platform bounce.
      stretch(open.scroller, open.moved, -20)
      const seen = setup({ top: 0 })
      seen.setTop(-14)
      scrolled(seen.scroller)
      expect(offset(open.moved), next).toBeGreaterThan(0)
      // (Both areas read the same position here: the one that was open is told that it stands at its start.)
      seen.setTop(0)
      if (next === 'a wheel') wheel(open.scroller, -20)
      else scrolled(open.scroller)
      expect(open.moved.style.transform, next).toBe('')
      expect(open.moved.style.willChange, next).toBe('')
      for (let push = 0; push < 8; push++) {
        wheel(open.scroller, -20)
        pass(16)
      }
      expect(open.moved.style.transform, next).toBe('')
      pass(1000)
      expect(vi.getTimerCount(), next).toBe(0)
      cleanup()
    }
  })

  for (const [edge, outside, mounted, delta] of [
    ['below the start', -14, 0, -20],
    ['beyond the greatest position', 614, 600, 10],
  ] as const) {
    describe(`the position is ${edge}`, () => {
      it('switches the effect off and takes away a transform that is showing', async () => {
        const { cleanup, setup, scrolled, wheel, pass, offset, stretch } = await load()
        const { scroller, moved, setTop } = setup({ top: mounted })
        stretch(scroller, moved, delta)
        expect(moved.style.willChange).toBe('transform')
        setTop(outside)
        scrolled(scroller)
        expect(moved.style.transform).toBe('')
        expect(moved.style.willChange).toBe('')
        pass(500)
        expect(offset(moved)).toBe(0)
        expect(vi.getTimerCount()).toBe(0)
        // It stays off for later wheels, also after the position is back in range.
        wheel(scroller, delta)
        pass(60)
        expect(moved.style.transform).toBe('')
        setTop(mounted)
        scrolled(scroller)
        for (let push = 0; push < 8; push++) {
          wheel(scroller, delta)
          pass(16)
        }
        expect(moved.style.transform).toBe('')
        expect(vi.getTimerCount()).toBe(0)
        cleanup()
      })

      it('stays off in a scroll area that is mounted later', async () => {
        const { cleanup, setup, scrolled, wheel, pass, stretch } = await load()
        const first = setup({ top: mounted })
        stretch(first.scroller, first.moved, delta)
        first.setTop(outside)
        scrolled(first.scroller)
        cleanup()
        const later = setup({ top: mounted })
        for (let push = 0; push < 8; push++) {
          wheel(later.scroller, delta)
          pass(16)
        }
        expect(later.moved.style.transform).toBe('')
        expect(later.moved.style.willChange).toBe('')
        expect(vi.getTimerCount()).toBe(0)
      })

      it('shows no mark for an edge while motion is reduced, once the platform bounces', async () => {
        const { cleanup, setup, scrolled, wheel, useSettings, act } = await load()
        act(() => useSettings.setState({ reducedMotion: 'reduce' }))
        const { scroller, setTop } = setup({ top: mounted })
        setTop(outside)
        scrolled(scroller)
        setTop(mounted)
        scrolled(scroller)
        wheel(scroller, delta)
        expect(scroller.parentElement!.querySelectorAll('[data-shown]')).toHaveLength(0)
        expect(vi.getTimerCount()).toBe(0)
        cleanup()
      })
    })
  }
})
