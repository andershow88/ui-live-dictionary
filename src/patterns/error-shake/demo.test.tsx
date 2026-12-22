import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('error shake', () => {
  it('can be tried again after a successful sign-in', async () => {
    const { root, unmount } = await renderDemo('error-shake')
    const input = root.querySelector<HTMLInputElement>('[data-demo="password"]')!
    const submit = root.querySelector<HTMLButtonElement>('[data-demo="submit"]')!
    const wait = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))
    fireEvent.change(input, { target: { value: 'correct-horse' } })
    fireEvent.click(submit)
    await wait(700)
    expect(submit.textContent).toContain('Signed in')
    // Typing a different password and submitting again runs the check again.
    fireEvent.change(input, { target: { value: 'wrong' } })
    fireEvent.click(submit)
    await wait(700)
    expect(root.querySelector('[data-demo="error"]')).not.toBeNull()
    unmount()
  })
})
