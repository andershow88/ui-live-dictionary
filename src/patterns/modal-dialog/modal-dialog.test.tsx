import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('modal dialog: the trigger', () => {
  it('opens only through the button\'s own activation, so Enter cannot open and close it again', async () => {
    const { root, unmount } = await renderDemo('modal-dialog', { config: { initialFocus: 'safe' } })
    const trigger = root.querySelector<HTMLElement>('[data-demo="trigger"]')!
    // A keydown alone must not open it: the browser's click that follows Enter lands on the focused Cancel button otherwise.
    await act(async () => fireEvent.keyDown(trigger, { key: 'Enter' }))
    expect(root.querySelector('[data-demo="page"]')!.hasAttribute('inert')).toBe(false)
    await act(async () => fireEvent.click(trigger))
    expect(root.querySelector('[data-demo="page"]')!.hasAttribute('inert')).toBe(true)
    unmount()
  })
})
