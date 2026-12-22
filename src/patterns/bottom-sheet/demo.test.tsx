import { act, createEvent, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

// A press that is captured by an ancestor sends its click to that ancestor: the handle button inside the drag zone
// would never hear it. The zone must capture the pointer only once the pointer has moved past the click threshold.
describe('bottom sheet: pointer capture', () => {
  const capture = vi.fn()
  const original = HTMLElement.prototype.setPointerCapture
  afterEach(() => {
    capture.mockReset()
    HTMLElement.prototype.setPointerCapture = original
  })

  async function sheet() {
    HTMLElement.prototype.setPointerCapture = capture
    const demo = await renderDemo('bottom-sheet')
    const zone = demo.root.querySelector<HTMLElement>('[data-demo="drag-zone"]')!
    const handle = demo.root.querySelector<HTMLElement>('[data-demo="handle"]')!
    const sheetEl = demo.root.querySelector<HTMLElement>('[data-demo="sheet"]')!
    const send = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', y: number, target: HTMLElement = zone, buttons = type === 'pointerUp' ? 0 : 1) =>
      act(() => {
        fireEvent(target, createEvent[type](target, { clientX: 100, clientY: y, pointerId: 3, pointerType: 'mouse', button: 0, buttons }))
      })
    return { ...demo, zone, handle, sheetEl, send }
  }

  it('does not capture on the press and captures once the pointer has moved', async () => {
    const { send, unmount } = await sheet()
    await send('pointerDown', 300)
    expect(capture).not.toHaveBeenCalled()
    await send('pointerMove', 298)
    expect(capture).not.toHaveBeenCalled()
    await send('pointerMove', 280)
    expect(capture).toHaveBeenCalledTimes(1)
    await send('pointerUp', 280)
    unmount()
  })

  it('takes a press that was released outside for over: a pointer that only passes by drags nothing', async () => {
    const { zone, send, unmount } = await sheet()
    await send('pointerDown', 300)
    // Back over the sheet without a button held: the release happened elsewhere, and nobody told the sheet.
    await send('pointerMove', 200, zone, 0)
    await send('pointerMove', 120, zone, 0)
    expect(capture).not.toHaveBeenCalled()
    unmount()
  })

  it('a click on the handle cycles the detent; only the click right after a drag is swallowed', async () => {
    const { send, handle, sheetEl, unmount } = await sheet()
    const now = vi.spyOn(performance, 'now')
    now.mockReturnValue(1000)
    expect(sheetEl.dataset.detent).toBe('peek')
    await send('pointerDown', 300)
    await send('pointerUp', 300)
    fireEvent.click(handle)
    expect(sheetEl.dataset.detent).toBe('half')
    // A drag ...
    await send('pointerDown', 300)
    await send('pointerMove', 296)
    await send('pointerMove', 290)
    await send('pointerUp', 290)
    const afterDrag = sheetEl.dataset.detent
    // ... is followed at once by the mouse's click, which must not cycle the height ...
    now.mockReturnValue(1100)
    fireEvent.click(handle)
    expect(sheetEl.dataset.detent).toBe(afterDrag)
    // ... but a later Enter or click on the handle (no press in between) must.
    now.mockReturnValue(5000)
    fireEvent.click(handle)
    expect(sheetEl.dataset.detent).not.toBe(afterDrag)
    now.mockRestore()
    unmount()
  })
})
