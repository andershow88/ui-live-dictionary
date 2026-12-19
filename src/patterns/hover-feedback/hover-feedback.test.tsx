import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ScriptBuilder, flattenScript } from '@/engine/script/builder'
import type { ScriptRuntime } from '@/engine/script/types'
import type { DemoVariant } from '@/registry/types'
import { renderDemo } from '@/tests/pattern-contract'
import { script, underlineStyle } from './demo'
import { defaults } from './index'
import type { HoverFeedbackConfig } from './index'

const underline: HoverFeedbackConfig = { ...defaults, treatment: 'underline', duration: 240 }

/** The captions and notice texts a script shows, in order. */
async function textsOf(config: HoverFeedbackConfig, variant: DemoVariant) {
  const texts: string[] = []
  const rt = {
    root: document.createElement('div'),
    settings: { showCaptions: true, showNotices: true },
    overlay: {
      setCaption: (text: string | null) => text && texts.push(text),
      addNotice: (notice: { text: string }) => texts.push(notice.text),
      removeNotice: () => {},
    },
    resolveElement: () => null,
    clock: { sleep: () => new Promise(() => {}) },
  } as unknown as ScriptRuntime
  for (const step of flattenScript(script(new ScriptBuilder(), { config, variant, size: 'stage' })))
    if (step.kind === 'caption' || step.kind === 'notice') await step.run(rt)
  return texts
}

describe('hover feedback: underline sweep', () => {
  it('grows from the left when shown and shrinks towards the right when hidden', () => {
    expect(underlineStyle(underline, { shown: true, enabled: true, reduced: false })).toMatchObject({
      transform: 'scaleX(1)',
      transformOrigin: 'left',
      transitionProperty: 'transform',
      transitionDuration: '240ms',
      transitionTimingFunction: underline.easing,
    })
    expect(underlineStyle(underline, { shown: false, enabled: true, reduced: false })).toMatchObject({ transform: 'scaleX(0)', transformOrigin: 'right' })
  })

  it('fades for at most 150 ms with reduced motion, and never animates without feedback', () => {
    const reduced = underlineStyle(underline, { shown: true, enabled: true, reduced: true })
    expect(reduced).toMatchObject({ opacity: 1, transitionProperty: 'opacity', transitionDuration: '150ms' })
    expect(reduced.transform).toBeUndefined()
    expect(underlineStyle({ ...underline, duration: 90 }, { shown: false, enabled: true, reduced: true })).toMatchObject({ opacity: 0, transitionDuration: '90ms' })
    expect(underlineStyle(underline, { shown: false, enabled: false, reduced: false }).transitionProperty).toBe('none')
  })

  it('makes the line thicker with the intensity, from 1 to 4 px', () => {
    const height = (intensity: number) => underlineStyle({ ...underline, intensity }, { shown: true, enabled: true, reduced: false }).height
    expect([0.5, 0.8, 1, 1.5, 2].map(height)).toEqual([1, 1.5, 2, 3, 4])
  })

  it('shows text links for the underline treatment and the file panel for the others', async () => {
    const links = await renderDemo('hover-feedback', { config: { treatment: 'underline' } })
    expect(links.root.querySelectorAll('nav a')).toHaveLength(4)
    expect(links.root.querySelector('[data-demo="inline-link"]')).not.toBeNull()
    expect(links.root.querySelector('[data-demo="row-1"]')).toBeNull()
    links.unmount()
    const panel = await renderDemo('hover-feedback')
    expect(panel.root.querySelector('[data-demo="row-1"]')).not.toBeNull()
    expect(panel.root.querySelector('[data-demo="links"]')).toBeNull()
    panel.unmount()
  })

  it('sweeps in on hover and on keyboard focus, but not after a click or in the baseline', async () => {
    const { root, unmount } = await renderDemo('hover-feedback', { config: { treatment: 'underline' } })
    const link = root.querySelector<HTMLAnchorElement>('[data-demo="link-1"]')!
    expect(link.dataset.underline).toBe('hidden')
    fireEvent.pointerEnter(link)
    expect(link.dataset.underline).toBe('shown')
    fireEvent.pointerLeave(link)
    expect(link.dataset.underline).toBe('hidden')
    // Keyboard mode is on until the pointer is pressed, as with a scripted or real Tab.
    act(() => link.focus())
    expect(link.dataset.underline).toBe('shown')
    act(() => link.blur())
    expect(link.dataset.underline).toBe('hidden')
    // Focus that comes with a pointer press is not keyboard focus. jsdom matches :focus-visible on every focus; a
    // browser does not after a mouse press, so the test answers as a browser would.
    act(() => link.blur())
    const matches = Element.prototype.matches
    const spy = vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector: string) {
      return selector === ':focus-visible' ? false : matches.call(this, selector)
    })
    fireEvent.pointerDown(link)
    act(() => link.focus())
    expect(link.dataset.underline).toBe('hidden')
    spy.mockRestore()
    unmount()

    const baseline = await renderDemo('hover-feedback', { config: { treatment: 'underline' }, variant: 'baseline' })
    const plain = baseline.root.querySelector<HTMLAnchorElement>('[data-demo="link-1"]')!
    fireEvent.pointerEnter(plain)
    expect(plain.dataset.underline).toBe('hidden')
    baseline.unmount()
  })
})

describe('hover feedback: captions say what happens', () => {
  it('describes press feedback only when it is on', async () => {
    expect(await textsOf(defaults, 'enhanced')).toContain('Pressing adds a second, shorter feedback state')
    const off = await textsOf({ ...defaults, pressFeedback: false }, 'enhanced')
    expect(off).toContain('Press feedback is off: pressing keeps the hover state')
    expect(off).not.toContain('Pressing adds a second, shorter feedback state')
  })

  it('claims no feedback on the baseline side', async () => {
    const texts = await textsOf(defaults, 'baseline')
    expect(texts).toContain('No hover feedback: the row looks exactly as before')
    expect(texts).toContain('Pressing changes nothing either')
    expect(texts.some((text) => /treatment|confirms the target|eases/.test(text))).toBe(false)
  })

  it('describes the sweep, an instant underline and the baseline for links', async () => {
    expect(await textsOf(underline, 'enhanced')).toContain('Over a navigation link, an underline sweeps in from the left')
    expect(await textsOf({ ...underline, duration: 0 }, 'enhanced')).toContain('Over a navigation link, an underline appears at once')
    const baseline = await textsOf(underline, 'baseline')
    expect(baseline).toContain('Over a navigation link, nothing changes')
    expect(baseline.some((text) => /sweep/.test(text))).toBe(false)
  })
})
