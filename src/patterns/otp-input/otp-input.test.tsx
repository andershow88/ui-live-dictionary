import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'
import { wrongCode } from './demo'

describe('one-time code input: recovery after a rejected code', () => {
  // Demo timers run on the stage clock, which follows animation frames.
  beforeEach(() => vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] }))
  afterEach(() => vi.useRealTimers())

  async function rejected() {
    const demo = await renderDemo('otp-input')
    const input = demo.root.querySelector<HTMLInputElement>('[data-demo="otp-input"]')!
    fireEvent.change(input, { target: { value: wrongCode(6) } })
    // Auto-submit, then the default 900 ms verification.
    await act(() => vi.advanceTimersByTimeAsync(1000))
    expect(demo.root.textContent).toContain('That code is incorrect')
    expect(input.value).toBe(wrongCode(6))
    return { ...demo, input }
  }

  it('shows the rejected digits briefly, then clears the field', async () => {
    const { input, unmount } = await rejected()
    await act(() => vi.advanceTimersByTimeAsync(800))
    expect(input.value).toBe('')
    unmount()
  })

  it('keeps an edit made while the rejected digits are still shown', async () => {
    const { input, unmount } = await rejected()
    fireEvent.change(input, { target: { value: wrongCode(6).slice(0, 5) } })
    await act(() => vi.advanceTimersByTimeAsync(800))
    expect(input.value).toBe(wrongCode(6).slice(0, 5))
    unmount()
  })
})

describe('one-time code input: a shorter code chosen while digits are typed', () => {
  it('keeps the digits that fit, so the code can still be completed and checked', async () => {
    const { root, unmount, configure } = await renderDemo('otp-input', { config: { length: 6, autoSubmit: false } })
    const input = () => root.querySelector<HTMLInputElement>('[data-demo="otp-input"]')!
    fireEvent.change(input(), { target: { value: '12345' } })
    expect(input().value).toBe('12345')
    configure({ length: 4 })
    expect(input().value).toBe('1234')
    unmount()
  })
})
