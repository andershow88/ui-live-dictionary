import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('range slider: typed prices', () => {
  it('rejects text that is not a whole number instead of reading digits out of it', async () => {
    const { root, unmount } = await renderDemo('range-slider')
    const input = root.querySelector<HTMLInputElement>('[data-demo="input-min"]')!
    const before = input.value
    for (const text of ['12.5', '-50', '1e3']) {
      await act(async () => {
        fireEvent.focus(input)
        fireEvent.change(input, { target: { value: text } })
        fireEvent.keyDown(input, { key: 'Enter' })
      })
      expect(input.value).toBe(before)
    }
    await act(async () => {
      fireEvent.focus(input)
      fireEvent.change(input, { target: { value: '$150' } })
      fireEvent.keyDown(input, { key: 'Enter' })
    })
    expect(input.value).toBe('150')
    unmount()
  })
})
