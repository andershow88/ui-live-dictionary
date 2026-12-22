import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

const open = async (root: HTMLElement) => {
  await act(async () => fireEvent.click(root.querySelector('[data-demo="trigger"]')!))
  return root.querySelector<HTMLElement>('[data-demo="panel"]')!
}
const byLabel = (panel: HTMLElement, label: string) => [...panel.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === label)!

describe('date range picker: keyboard', () => {
  it('keeps one day in the tab order after paging away from the focused month', async () => {
    const { root, unmount } = await renderDemo('date-range-picker')
    const panel = await open(root)
    for (let i = 0; i < 3; i++) await act(async () => fireEvent.click(byLabel(panel, 'Next month')))
    const days = [...panel.querySelectorAll<HTMLElement>('[data-day]')]
    expect(days.filter((d) => d.tabIndex === 0)).toHaveLength(1)
    unmount()
  })

  it('closes on Escape from a control that is not a day', async () => {
    const { root, unmount } = await renderDemo('date-range-picker')
    const panel = await open(root)
    expect(panel.getAttribute('data-state')).toBe('open')
    await act(async () => fireEvent.keyDown(panel.querySelector('[data-demo="clear"]')!, { key: 'Escape' }))
    expect(panel.getAttribute('data-state')).toBe('closed')
    unmount()
  })
})
