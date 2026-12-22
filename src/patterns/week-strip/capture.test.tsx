import { act, createEvent, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

// A press that is captured by the strip sends its click to the strip: the day button inside it would never hear it.
describe('week strip: pointer capture', () => {
  const capture = vi.fn()
  const original = HTMLElement.prototype.setPointerCapture
  afterEach(() => {
    capture.mockReset()
    HTMLElement.prototype.setPointerCapture = original
  })

  it('captures the pointer only once it has moved past the 4 px threshold', async () => {
    HTMLElement.prototype.setPointerCapture = capture
    const { root, unmount } = await renderDemo('week-strip')
    const strip = root.querySelector<HTMLElement>('[data-demo="strip"]')!
    const send = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', x: number, buttons = type === 'pointerUp' ? 0 : 1) =>
      act(() => {
        fireEvent(strip, createEvent[type](strip, { clientX: x, clientY: 20, pointerId: 5, pointerType: 'mouse', button: 0, buttons }))
      })
    await send('pointerDown', 300)
    expect(capture).not.toHaveBeenCalled()
    await send('pointerMove', 302)
    expect(capture).not.toHaveBeenCalled()
    await send('pointerMove', 320)
    expect(capture).toHaveBeenCalledTimes(1)
    await send('pointerUp', 320)
    // Pressed again and released outside the strip: a pointer that comes back without a button held drags nothing.
    await send('pointerDown', 300)
    await send('pointerMove', 380, 0)
    await send('pointerMove', 420, 0)
    expect(capture).toHaveBeenCalledTimes(1)
    unmount()
  })
})
