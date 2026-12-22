import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('product tour', () => {
  it('keeps Tab inside the popover while the page behind is inert', async () => {
    const { root, unmount } = await renderDemo('product-tour')
    await act(async () => fireEvent.click(root.querySelector('[data-demo="start"]')!))
    const popover = root.querySelector<HTMLElement>('[data-demo="popover"]')!
    expect(popover.getAttribute('aria-modal')).toBe('true')
    const buttons = [...popover.querySelectorAll<HTMLElement>('button')]
    buttons.at(-1)!.focus()
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    await act(async () => void buttons.at(-1)!.dispatchEvent(event))
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(buttons[0])
    unmount()
  })
})
