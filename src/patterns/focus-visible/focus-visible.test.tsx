import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('focus visible', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('places the ring again when the layout changes under it', async () => {
    let notify: () => void = () => {}
    vi.stubGlobal('ResizeObserver', class { constructor(callback: () => void) { notify = callback } observe() {} disconnect() {} unobserve() {} })
    const { root, unmount } = await renderDemo('focus-visible')
    const field = root.querySelector<HTMLElement>('[data-demo="name"]')!
    const ring = root.querySelector<HTMLElement>('[data-demo="ring"]')!
    // jsdom has no layout: give the field a position that changes.
    let left = 20
    field.getBoundingClientRect = () => ({ left, top: 40, right: left + 100, bottom: 70, width: 100, height: 30, x: left, y: 40, toJSON() {} }) as DOMRect
    await act(async () => fireEvent.focus(field, { target: field }))
    field.focus()
    await act(async () => fireEvent.focusIn(field))
    const before = ring.style.transform
    left = 90
    await act(async () => notify())
    expect(ring.style.transform).not.toBe(before)
    unmount()
  })
})
