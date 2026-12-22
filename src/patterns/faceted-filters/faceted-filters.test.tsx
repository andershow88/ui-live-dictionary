import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'
import { exitDuration } from './demo'

type Call = { element: Element; frames: Keyframe[]; options: KeyframeAnimationOptions; finish: () => void }

/** Records the demo's Element.animate() calls; each animation runs until its `finish()` is called. */
function recordAnimations() {
  const calls: Call[] = []
  vi.spyOn(Element.prototype, 'animate').mockImplementation(function (this: Element, frames, options) {
    let finish = () => {}
    const animation = { cancel() {}, finish() {}, pause() {}, play() {} } as unknown as Animation & { finished: Promise<Animation> }
    animation.finished = new Promise<Animation>((resolve) => (finish = () => resolve(animation)))
    calls.push({ element: this, frames: frames as Keyframe[], options: options as KeyframeAnimationOptions, finish })
    return animation
  })
  return calls
}

const AURELLE = '[data-demo="opt-brand-aurelle"]'
const layerOf = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-demo="results"] + [data-sim-ignore]')

describe('faceted filters: results that drop out', () => {
  afterEach(() => vi.restoreAllMocks())

  it('fades a copy of every result that drops out above the list, then removes it', async () => {
    const calls = recordAnimations()
    const { root, unmount } = await renderDemo('faceted-filters')
    const layer = layerOf(root)!
    expect(layer.getAttribute('aria-hidden')).toBe('true')

    await act(async () => fireEvent.click(root.querySelector(AURELLE)!))
    // 4 of the 18 headphones are by Aurelle: 14 leave.
    expect(root.querySelectorAll('[data-demo="results"] [data-flip-id]')).toHaveLength(4)
    const ghosts = [...layer.children]
    expect(ghosts).toHaveLength(14)
    // Copies keep the look but carry no list semantics and no FLIP id.
    expect(ghosts.every((ghost) => ghost.tagName === 'DIV' && !ghost.hasAttribute('data-flip-id'))).toBe(true)
    expect(layer.querySelectorAll('li, [data-flip-id], [data-demo]')).toHaveLength(0)
    expect(ghosts.map((ghost) => ghost.textContent)).toContain('Kestrel K1Over-ear·4.8$329')

    const exits = calls.filter((call) => call.element.parentElement === layer)
    expect(exits).toHaveLength(14)
    expect(exits[0].frames).toEqual([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.96)' }])
    expect(exits[0].options).toMatchObject({ duration: exitDuration(320), fill: 'forwards' })

    await act(async () => exits.forEach((exit) => exit.finish()))
    expect(layer.children).toHaveLength(0)
    unmount()
  })

  it('makes no copies when results only come back', async () => {
    recordAnimations()
    const { root, unmount } = await renderDemo('faceted-filters')
    await act(async () => fireEvent.click(root.querySelector(AURELLE)!))
    const layer = layerOf(root)!
    layer.replaceChildren()
    await act(async () => fireEvent.click(root.querySelector('[data-demo="clear-all"]')!))
    expect(root.querySelectorAll('[data-demo="results"] [data-flip-id]')).toHaveLength(18)
    expect(layer.children).toHaveLength(0)
    unmount()
  })

  it('only fades, briefly, with reduced motion', async () => {
    const calls = recordAnimations()
    const { root, unmount } = await renderDemo('faceted-filters', { reducedMotion: true })
    await act(async () => fireEvent.click(root.querySelector(AURELLE)!))
    const exits = calls.filter((call) => call.element.parentElement === layerOf(root))
    expect(exits).toHaveLength(14)
    for (const exit of exits) {
      expect(exit.frames).toEqual([{ opacity: 1 }, { opacity: 0 }])
      expect(exit.options.duration).toBe(140)
    }
    unmount()
  })

  it('has no exit layer in the baseline form', async () => {
    const { root, unmount } = await renderDemo('faceted-filters', { variant: 'baseline' })
    expect(layerOf(root)).toBeNull()
    unmount()
  })

  it('keeps exits shorter than the move, with a floor', () => {
    expect(exitDuration(320)).toBe(192)
    expect(exitDuration(700)).toBe(420)
    expect(exitDuration(100)).toBe(80)
  })
})

describe('faceted filters: the focus when a chip goes away', () => {
  afterEach(() => vi.restoreAllMocks())

  it('moves to a neighbouring chip, then to the option, and "Clear all" lands on an option', async () => {
    recordAnimations()
    const { root, unmount } = await renderDemo('faceted-filters')
    await act(async () => fireEvent.click(root.querySelector(AURELLE)!))
    await act(async () => fireEvent.click(root.querySelector('[data-demo="opt-type-over-ear"]')!))
    const brandChip = root.querySelector<HTMLElement>('[data-demo="chip-brand-aurelle"]')!
    brandChip.focus()
    await act(async () => fireEvent.click(brandChip))
    expect(document.activeElement).toBe(root.querySelector('[data-demo="chip-type-over-ear"]'))
    const last = root.querySelector<HTMLElement>('[data-demo="chip-type-over-ear"]')!
    await act(async () => fireEvent.click(last))
    expect(document.activeElement).toBe(root.querySelector('[data-demo="opt-type-over-ear"]'))
    await act(async () => fireEvent.click(root.querySelector(AURELLE)!))
    root.querySelector<HTMLElement>('[data-demo="clear-all"]')!.focus()
    await act(async () => fireEvent.click(root.querySelector('[data-demo="clear-all"]')!))
    expect(document.activeElement?.getAttribute('data-demo')).toMatch(/^opt-/)
    unmount()
  })
})
