import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('optimistic ui', () => {
  it('keeps the checkbox focusable while its request is out and ignores a second press', async () => {
    const { root, unmount } = await renderDemo('optimistic-ui', { config: { latency: 300, failOn: 0 } })
    const box = root.querySelector<HTMLElement>('[data-demo="check-1"]')!
    const was = box.getAttribute('aria-checked')
    box.focus()
    await act(async () => fireEvent.click(box))
    expect(box.hasAttribute('disabled')).toBe(false)
    expect(box.getAttribute('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(box)
    const toggled = box.getAttribute('aria-checked')
    expect(toggled).not.toBe(was)
    await act(async () => fireEvent.click(box)) // still pending: nothing happens
    expect(box.getAttribute('aria-checked')).toBe(toggled)
    unmount()
  })
})
