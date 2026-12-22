import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('live region: what is announced', () => {
  const type = async (root: HTMLElement, text: string) => {
    const input = root.querySelector<HTMLInputElement>('[data-demo="filter-input"]')!
    for (let end = 1; end <= text.length; end++) await act(async () => void fireEvent.change(input, { target: { value: text.slice(0, end) } }))
  }
  const counts = (root: HTMLElement) => [...root.querySelectorAll('[data-demo="counts"] b')].map((count) => Number(count.textContent))
  const region = (root: HTMLElement) => root.querySelector('[data-demo="polite-region"]')!

  it('is a new number of results; the same text again changes nothing in the region, and nothing is spoken', async () => {
    const { root, unmount } = await renderDemo('live-region', { config: { debounceMs: 0 } })
    await type(root, 'ceram')
    // 7, 3, 2, 2 and 2 results: five updates that can be seen, three that can be heard.
    expect(region(root).textContent).toBe('2 results')
    expect(counts(root)).toEqual([5, 3])
    expect([...root.querySelectorAll('[data-demo="log"] li')].map((entry) => entry.textContent)).toHaveLength(3)
    unmount()
  })
})
