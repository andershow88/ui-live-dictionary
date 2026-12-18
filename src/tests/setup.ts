import '@testing-library/jest-dom/vitest'

/*
 * jsdom lacks several browser APIs the demonstration stage relies on. These are inert stand-ins so
 * components can mount; behaviour that depends on real layout or animation is covered by Playwright.
 */
if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList
  }

  class InertObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
  window.ResizeObserver ??= InertObserver as unknown as typeof ResizeObserver
  window.IntersectionObserver ??= InertObserver as unknown as typeof IntersectionObserver

  if (!('PointerEvent' in window)) {
    class PointerEventPolyfill extends MouseEvent {
      pointerId: number
      pointerType: string
      isPrimary: boolean
      width = 1
      height = 1
      pressure: number
      constructor(type: string, init: PointerEventInit = {}) {
        super(type, init)
        this.pointerId = init.pointerId ?? 1
        this.pointerType = init.pointerType ?? 'mouse'
        this.isPrimary = init.isPrimary ?? true
        this.pressure = init.pressure ?? 0
      }
    }
    ;(window as unknown as { PointerEvent: typeof PointerEventPolyfill }).PointerEvent = PointerEventPolyfill
  }

  const proto = Element.prototype as Element & { animate?: unknown; getAnimations?: unknown }
  if (!proto.animate) {
    proto.animate = function animate() {
      const animation = {
        playState: 'finished',
        playbackRate: 1,
        currentTime: 0,
        startTime: 0,
        effect: null,
        pending: false,
        id: '',
        onfinish: null,
        oncancel: null,
        finished: Promise.resolve(),
        ready: Promise.resolve(),
        play() {},
        pause() {},
        cancel() {},
        finish() {},
        reverse() {},
        persist() {},
        commitStyles() {},
        updatePlaybackRate(rate: number) {
          animation.playbackRate = rate
        },
        addEventListener() {},
        removeEventListener() {},
      }
      animation.finished = Promise.resolve(animation as never)
      return animation as unknown as Animation
    }
  }
  if (!proto.getAnimations) proto.getAnimations = () => []
  if (!document.getAnimations) document.getAnimations = () => []
  document.elementFromPoint ??= () => null
  document.elementsFromPoint ??= () => []
  Element.prototype.scrollTo ??= function scrollTo() {}
  Element.prototype.scrollIntoView ??= function scrollIntoView() {}
}
