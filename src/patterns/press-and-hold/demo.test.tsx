import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('press-and-hold: a key hold ends when the focus leaves', () => {
  it('cancels the hold on blur, and the next key press starts a new hold', async () => {
    const { root, unmount } = await renderDemo('press-and-hold')
    const button = root.querySelector<HTMLElement>('[data-demo="hold-button"]')!
    act(() => button.focus())
    fireEvent.keyDown(button, { key: ' ' })
    expect(button.dataset.phase).toBe('holding')
    fireEvent.blur(button)
    expect(button.dataset.phase).not.toBe('holding')
    // Without the reset keyHeld stayed true and swallowed this press.
    fireEvent.keyDown(button, { key: ' ' })
    expect(button.dataset.phase).toBe('holding')
    unmount()
  })

  it('baseline: a release without its own press is no click', async () => {
    const { root, unmount } = await renderDemo('press-and-hold', { variant: 'baseline' })
    const button = root.querySelector<HTMLElement>('[data-demo="hold-button"]')!
    fireEvent.pointerUp(button, { button: 0 })
    expect(button.dataset.phase).toBe('idle')
    fireEvent.pointerDown(button, { button: 0 })
    fireEvent.pointerUp(button, { button: 0 })
    expect(button.dataset.phase).toBe('done')
    unmount()
  })
})
