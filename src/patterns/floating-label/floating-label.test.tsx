import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ScriptBuilder, flattenScript } from '@/engine/script/builder'
import type { ScriptRuntime } from '@/engine/script/types'
import type { DemoVariant } from '@/registry/types'
import { renderDemo } from '@/tests/pattern-contract'
import { css, implementation, prompt } from './docs'
import { isFloating, labelTransform, script } from './demo'
import { defaults } from './index'
import type { FloatingLabelConfig } from './index'

const field = (root: HTMLElement, key: string) => root.querySelector<HTMLElement>(`[data-demo="field-${key}"]`)!
const input = (root: HTMLElement, key: string) => root.querySelector<HTMLInputElement>(`[data-demo="input-${key}"]`)!
const label = (root: HTMLElement, key: string) => root.querySelector<HTMLLabelElement>(`[data-demo="label-${key}"]`)

/** The captions and notice texts a script shows, in order. */
async function textsOf(config: FloatingLabelConfig, variant: DemoVariant) {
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

describe('floating label: position', () => {
  it('floats while the field has focus or holds a value', () => {
    expect(isFloating(false, '')).toBe(false)
    expect(isFloating(true, '')).toBe(true)
    expect(isFloating(false, 'Ava')).toBe(true)
  })

  it('rests centred and floats up by the field’s distance at the configured size', () => {
    expect(labelTransform(false, 75)).toBe('translateY(-50%) scale(1)')
    expect(labelTransform(true, 75)).toBe('translateY(calc(-50% - var(--float-y))) scale(0.75)')
    expect(labelTransform(true, 85)).toContain('scale(0.85)')
  })
})

describe('floating label: demo', () => {
  it('names every field with a real label that moves up on focus and stays while the field holds a value', async () => {
    const { root, unmount } = await renderDemo('floating-label')
    for (const key of ['name', 'email', 'company']) {
      expect(field(root, key).dataset.floating).toBe('false')
      // The label names the input for assistive technology, and no placeholder competes with it.
      expect(label(root, key)!.htmlFor).toBe(input(root, key).id)
      expect(input(root, key).placeholder).toBe('')
    }
    const name = input(root, 'name')
    act(() => name.focus())
    expect(field(root, 'name').dataset.floating).toBe('true')
    expect(label(root, 'name')!.style.transform).toBe(labelTransform(true, defaults.floatedScale))
    fireEvent.change(name, { target: { value: 'Ava Thompson' } })
    act(() => name.blur())
    expect(field(root, 'name').dataset.floating).toBe('true')

    // An empty field returns its label to rest when it loses focus.
    const company = input(root, 'company')
    act(() => company.focus())
    expect(field(root, 'company').dataset.floating).toBe('true')
    act(() => company.blur())
    expect(field(root, 'company').dataset.floating).toBe('false')
    expect(label(root, 'company')!.style.transform).toBe(labelTransform(false, defaults.floatedScale))
    unmount()
  })

  it('floats onto the border of an outlined field and to the top inside a filled one', async () => {
    const outlined = await renderDemo('floating-label')
    expect(field(outlined.root, 'name').className).toContain('[--float-y:calc(var(--h)/2)]')
    expect(label(outlined.root, 'name')!.className).toContain('bg-card')
    outlined.unmount()
    const filled = await renderDemo('floating-label', { config: { fieldStyle: 'filled' } })
    expect(field(filled.root, 'name').className).toContain('[--float-y:calc(var(--h)/4)]')
    expect(label(filled.root, 'name')!.className).not.toContain('bg-card')
    // The value moves down so the floated label never covers it.
    expect(input(filled.root, 'name').className).toContain('pt-[calc(var(--h)*0.3)]')
    filled.unmount()
  })

  it('uses the placeholder as the only label in the baseline', async () => {
    const { root, unmount } = await renderDemo('floating-label', { variant: 'baseline' })
    expect(root.querySelectorAll('label')).toHaveLength(0)
    expect(input(root, 'name').placeholder).toBe('Full name')
    expect(input(root, 'company').placeholder).toBe('Company (optional)')
    expect(field(root, 'name').dataset.floating).toBeUndefined()
    unmount()
  })

  it('shows a floated and a resting label in the card preview', async () => {
    const { root, unmount } = await renderDemo('floating-label', { size: 'card' })
    expect(input(root, 'name').value).toBe('Ava Thompson')
    expect(field(root, 'name').dataset.floating).toBe('true')
    expect(field(root, 'email').dataset.floating).toBe('false')
    expect(root.querySelector('[data-demo="field-company"]')).toBeNull()
    unmount()
  })

  it('changes place at once and fades the label in with reduced motion', async () => {
    const animate = vi.spyOn(Element.prototype, 'animate')
    const { root, unmount } = await renderDemo('floating-label', { reducedMotion: true })
    const name = label(root, 'name')!
    expect(name.style.transitionProperty).toBe('color')
    animate.mockClear()
    act(() => input(root, 'name').focus())
    const fades = animate.mock.calls.filter(([, options]) => typeof options === 'object' && options.duration === 120)
    expect(fades).toHaveLength(1)
    expect(fades[0][0]).toEqual([{ opacity: 0 }, { opacity: 1 }])
    expect(animate.mock.contexts[animate.mock.calls.indexOf(fades[0])]).toBe(name)
    unmount()
    animate.mockRestore()

    const full = await renderDemo('floating-label')
    expect(label(full.root, 'name')!.style.transitionProperty).toBe('transform, color')
    full.unmount()
  })

  it('checks the required fields when the form is sent', async () => {
    const { root, unmount } = await renderDemo('floating-label')
    const submit = root.querySelector<HTMLButtonElement>('[data-demo="submit"]')!
    fireEvent.click(submit)
    expect(root.querySelector('[role="status"]')!.textContent).toBe('Add your name and email')
    fireEvent.change(input(root, 'name'), { target: { value: 'Ava Thompson' } })
    fireEvent.change(input(root, 'email'), { target: { value: 'ava@example.com' } })
    expect(root.querySelector('[role="status"]')!.textContent).toBe('')
    fireEvent.click(submit)
    expect(root.querySelector('[role="status"]')!.textContent).toBe('Details complete')
    unmount()
  })
})

describe('floating label: captions and code', () => {
  it('says where the label goes for each field style', async () => {
    expect(await textsOf(defaults, 'enhanced')).toContain('The label moves onto the border and stays visible')
    expect(await textsOf({ ...defaults, fieldStyle: 'filled' }, 'enhanced')).toContain('The label moves to the top of the field and stays visible')
  })

  it('claims no label on the baseline side', async () => {
    const texts = await textsOf(defaults, 'baseline')
    expect(texts).toContain('The first character removes the placeholder')
    expect(texts.some((text) => /\blabel\b/i.test(text))).toBe(false)
  })

  it('generates code for the configured field style, size and timing', () => {
    const outlined = css(defaults)
    expect(outlined).toContain('translateY(calc(-50% - var(--field-height) / 2)) scale(0.75)')
    expect(outlined).toContain('background: var(--card); /* covers the border')
    expect(outlined).toContain('transition: transform 180ms cubic-bezier(0.2, 0, 0, 1)')
    expect(outlined).toMatch(/\n\.field input:autofill \+ label \{/)
    const filled = css({ ...defaults, fieldStyle: 'filled', floatedScale: 85 })
    expect(filled).toContain('translateY(calc(-50% - var(--field-height) / 4)) scale(0.85)')
    expect(filled).toContain('padding: calc(var(--field-height) * 0.3) 0.75rem 0;')
    expect(implementation(defaults)[0].code).toBe(outlined)
    expect(prompt({ ...defaults, fieldStyle: 'filled' })).toContain('Filled field')
  })
})
