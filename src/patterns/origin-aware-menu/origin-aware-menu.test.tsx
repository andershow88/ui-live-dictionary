import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('origin aware menu', () => {
  it('closes when Tab moves the focus out of the open menu', async () => {
    const { root, unmount } = await renderDemo('origin-aware-menu')
    const trigger = root.querySelector<HTMLElement>('[data-demo="trigger-new"]')!
    await act(async () => fireEvent.click(trigger))
    const menu = root.querySelector('[data-demo="menu"]')!
    expect(menu.getAttribute('data-state')).toBe('open')
    await act(async () => fireEvent.keyDown(trigger, { key: 'Tab' }))
    expect(menu.getAttribute('data-state')).toBe('closed')
    unmount()
  })
})
