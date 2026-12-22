import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('confirmation pulse', () => {
  it('says the result in a live region, not only with motion', async () => {
    const { root, unmount } = await renderDemo('confirmation-pulse')
    const button = root.querySelector<HTMLElement>('[data-demo="pulse-save"]')!
    const status = button.parentElement!.querySelector('[role="status"]')!
    expect(status.textContent).toBe('')
    await act(async () => fireEvent.click(button))
    expect(status.textContent).toBe('Save: done')
    unmount()
  })

  it('has no live region on the baseline, where nothing is confirmed', async () => {
    const { root, unmount } = await renderDemo('confirmation-pulse', { variant: 'baseline' })
    const button = root.querySelector<HTMLElement>('[data-demo="pulse-save"]')!
    await act(async () => fireEvent.click(button))
    expect(button.parentElement!.querySelector('[role="status"]')!.textContent).toBe('')
    unmount()
  })
})
