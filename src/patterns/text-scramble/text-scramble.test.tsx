import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'
import { revealRanks } from './scramble'

describe('text scramble', () => {
  it('ranks characters outside the basic plane by code point, spaces left out', () => {
    // "a😀 b": the emoji is one position, the space has no rank
    const ranks = revealRanks('a😀 b', 'left-to-right', 1)
    expect(ranks).toEqual([0, 1, 0, 2])
  })

  it('says a new message once in a live region and nothing at rest', async () => {
    const { root, unmount } = await renderDemo('text-scramble')
    const status = root.querySelector('[role="status"]')!
    expect(status.textContent).toBe('')
    await act(async () => fireEvent.click(root.querySelector('[data-demo="message-1"]')!))
    expect(status.textContent).toBe('Your export is ready to download.')
    // The same message once more has to change the region, or a screen reader would say nothing.
    await act(async () => fireEvent.click(root.querySelector('[data-demo="decode"]')!))
    expect(status.textContent).not.toBe('Your export is ready to download.')
    expect(status.textContent!.trim()).toBe('Your export is ready to download.')
    unmount()
  })
})
