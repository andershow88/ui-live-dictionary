import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

const del = (root: HTMLElement, id: string) => root.querySelector<HTMLElement>(`[data-demo="delete-${id}"]`)!
const names = (root: HTMLElement) => [...root.querySelectorAll('[data-demo="list"] [data-flip-id]')].map((li) => li.getAttribute('data-flip-id'))

describe('list item removal', () => {
  it('hands the focus to the next row when the focused row is deleted', async () => {
    const { root, unmount } = await renderDemo('list-item-removal', { variant: 'baseline' })
    del(root, 'report').focus()
    await act(async () => fireEvent.click(del(root, 'report')))
    expect(document.activeElement).toBe(del(root, 'roadmap'))
    unmount()
  })

  it('restores several deletions one after the other, each at its own place', async () => {
    const { root, unmount } = await renderDemo('list-item-removal', { variant: 'baseline' })
    const before = names(root)
    await act(async () => fireEvent.click(del(root, 'report')))
    await act(async () => fireEvent.click(del(root, 'assets')))
    expect(names(root)).toHaveLength(before.length - 2)
    await act(async () => fireEvent.click(root.querySelector('[data-demo="undo"]')!))
    await act(async () => fireEvent.click(root.querySelector('[data-demo="undo"]')!))
    expect(names(root)).toEqual(before)
    unmount()
  })
})
