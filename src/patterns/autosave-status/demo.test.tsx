import { act, fireEvent } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('autosave status: announcements', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] }))
  afterEach(() => vi.useRealTimers())

  it('changes the live region again when the same outcome is announced twice in a row', async () => {
    const { root, unmount } = await renderDemo('autosave-status')
    const body = root.querySelector<HTMLTextAreaElement>('[data-demo="body"]')!
    const region = () => Array.from(root.querySelectorAll('[role="status"]')).find((node) => node.classList.contains('sr-only'))!
    const edit = async (value: string) => {
      fireEvent.change(body, { target: { value } })
      await act(() => vi.advanceTimersByTimeAsync(8000))
    }
    await edit('first')
    const first = region().textContent
    expect(first?.trim()).toBe('All changes saved.')
    await edit('second')
    const second = region().textContent
    expect(second?.trim()).toBe('All changes saved.')
    expect(second).not.toBe(first)
    unmount()
  })
})
