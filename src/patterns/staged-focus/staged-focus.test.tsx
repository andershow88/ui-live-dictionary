import { act, fireEvent } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('staged focus: closing', () => {
  afterEach(() => vi.restoreAllMocks())

  it('returns the focus to the trigger after Escape, once the background is no longer inert', async () => {
    // jsdom ignores inert; a browser does not focus an element inside an inert subtree.
    const focus = HTMLElement.prototype.focus
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (this: HTMLElement, ...args) {
      if (!this.closest('[inert]')) focus.apply(this, args)
    })
    const { root, unmount } = await renderDemo('staged-focus')
    const trigger = root.querySelector<HTMLElement>('[data-demo="trigger"]')!
    trigger.focus()
    await act(async () => fireEvent.click(trigger))
    const input = root.querySelector<HTMLElement>('[data-demo="input"]')!
    expect(root.querySelector('[data-demo="app"]')!.hasAttribute('inert')).toBe(true)
    await act(async () => fireEvent.keyDown(input, { key: 'Escape' }))
    expect(root.querySelector('[data-demo="app"]')!.hasAttribute('inert')).toBe(false)
    expect(document.activeElement).toBe(trigger)
    unmount()
  })
})
