import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('bulk-selection: the roving tab stop survives removed rows', () => {
  it('after archiving the last rows one row checkbox is still reachable by Tab', async () => {
    const { root, unmount } = await renderDemo('bulk-selection')
    const checks = () => [...root.querySelectorAll<HTMLInputElement>('input[data-demo^="check-"]')]
    expect(checks().length).toBeGreaterThan(6)
    const total = checks().length
    for (const index of [total - 2, total - 1]) {
      act(() => checks()[index].focus())
      fireEvent.click(checks()[index])
    }
    fireEvent.click(root.querySelector('[data-demo="archive"]')!)
    expect(checks()).toHaveLength(total - 2)
    expect(checks().filter((box) => box.tabIndex === 0)).toHaveLength(1)
    unmount()
  })
})
