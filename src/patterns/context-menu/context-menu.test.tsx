import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

const tile = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`[data-demo="file-${id}"]`)!
const wrap = (root: HTMLElement) => root.querySelector('[data-demo="menu-wrap"]')!
const menu = (root: HTMLElement) => root.querySelector('[role="menu"]')

describe('context menu', () => {
  it('opens on a mouse right-click after a touch long press has opened it before', async () => {
    const { root, unmount } = await renderDemo('context-menu', { config: { longPressMs: 400 } })
    const first = tile(root, root.querySelector('[data-flip-id]')!.getAttribute('data-flip-id')!)
    // A touch press that stays down until the timer fires (the demo's timers follow the engine clock).
    await act(async () => fireEvent.pointerDown(first, { pointerType: 'touch', clientX: 20, clientY: 20 }))
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 600))
    })
    expect(wrap(root).getAttribute('data-state')).toBe('open') // the long press fired
    await act(async () => fireEvent.pointerUp(first, { pointerType: 'touch' }))
    await act(async () => fireEvent.keyDown(menu(root)!, { key: 'Escape' }))
    expect(wrap(root).getAttribute('data-state')).toBe('closed')
    await act(async () => fireEvent.pointerDown(first, { pointerType: 'mouse', button: 2 }))
    await act(async () => fireEvent.contextMenu(first, { clientX: 30, clientY: 30 }))
    expect(wrap(root).getAttribute('data-state')).toBe('open')
    unmount()
  })

  it('a second Duplicate of the same file adds a second copy', async () => {
    const { root, unmount } = await renderDemo('context-menu')
    const before = root.querySelectorAll('[data-flip-id]').length
    const first = root.querySelector<HTMLElement>('[data-flip-id]')!
    for (let i = 0; i < 2; i++) {
      await act(async () => fireEvent.contextMenu(first, { clientX: 30, clientY: 30 }))
      await act(async () => fireEvent.click(root.querySelector('[data-demo="item-duplicate"]')!))
    }
    expect(root.querySelectorAll('[data-flip-id]').length).toBe(before + 2)
    unmount()
  })
})
