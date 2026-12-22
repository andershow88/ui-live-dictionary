import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

const lifted = (root: HTMLElement) => [...root.querySelectorAll('[data-lifted="true"]')].map((el) => el.getAttribute('data-demo'))

describe('drag-lift: a keyboard pick-up does not block the pointer', () => {
  it('a press on another item puts the held one back and lifts the pressed one', async () => {
    const { root, unmount } = await renderDemo('drag-lift')
    const items = [...root.querySelectorAll<HTMLElement>('[data-demo^="item-"]')]
    act(() => items[0].focus())
    fireEvent.keyDown(items[0], { key: ' ' })
    expect(lifted(root)).toEqual([items[0].dataset.demo])
    fireEvent.pointerDown(items[1], { button: 0, clientX: 10, clientY: 10, pointerId: 1 })
    expect(lifted(root)).toEqual([items[1].dataset.demo])
    unmount()
  })

  it('Tab away from a held item cancels the pick-up', async () => {
    const { root, unmount } = await renderDemo('drag-lift')
    const items = [...root.querySelectorAll<HTMLElement>('[data-demo^="item-"]')]
    act(() => items[0].focus())
    fireEvent.keyDown(items[0], { key: ' ' })
    expect(lifted(root)).toHaveLength(1)
    fireEvent.blur(items[0], { relatedTarget: items[1] })
    expect(lifted(root)).toEqual([])
    unmount()
  })
})
