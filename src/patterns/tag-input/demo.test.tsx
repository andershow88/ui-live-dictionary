import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('tag input: input methods', () => {
  it('does not turn the text of a composition into a chip on Enter', async () => {
    const { root, unmount } = await renderDemo('tag-input')
    const input = root.querySelector<HTMLInputElement>('[data-demo="tag-input"]')!
    const chips = () => root.querySelectorAll('[data-demo^="chip-"]').length
    const before = chips()
    await act(async () => {
      fireEvent.change(input, { target: { value: 'kan' } })
      fireEvent.keyDown(input, { key: 'Enter', isComposing: true, keyCode: 229 })
    })
    expect(chips()).toBe(before)
    expect(input.value).toBe('kan')
    await act(async () => fireEvent.keyDown(input, { key: 'Enter' }))
    expect(chips()).toBe(before + 1)
    unmount()
  })
})
