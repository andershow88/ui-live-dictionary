import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('typing indicator', () => {
  it('does not send while an input method is still composing', async () => {
    const { root, unmount } = await renderDemo('typing-indicator')
    const input = root.querySelector<HTMLInputElement>('input')!
    const count = () => root.querySelectorAll('[data-demo="message"]').length
    const before = count()
    await act(async () => fireEvent.change(input, { target: { value: 'こんにちは' } }))
    await act(async () => fireEvent.keyDown(input, { key: 'Enter', isComposing: true }))
    expect(count()).toBe(before)
    await act(async () => fireEvent.keyDown(input, { key: 'Enter' }))
    expect(count()).toBe(before + 1)
    unmount()
  })
})
