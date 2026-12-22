import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

const star = (root: HTMLElement, id: number) => root.querySelector<HTMLElement>(`[data-demo="star-${id}"]`)!
const pause = (ms: number) => act(async () => void (await new Promise((resolve) => setTimeout(resolve, ms))))

describe('connection status', () => {
  it('counts the edits made while the reconnect is under way', async () => {
    const { root, unmount } = await renderDemo('connection-status', { config: { retryBase: 100, failedAttempts: 0, syncedDuration: 2000 } })
    await act(async () => fireEvent.click(root.querySelector('[data-demo="switch"]')!))
    await act(async () => fireEvent.click(star(root, 1)))
    await act(async () => fireEvent.click(root.querySelector('[data-demo="switch"]')!)) // reconnect starts
    await act(async () => fireEvent.click(star(root, 2)))
    await act(async () => fireEvent.click(star(root, 3)))
    await pause(400)
    expect(root.querySelector('[data-demo="banner"]')!.textContent).toContain('3 changes synced')
    unmount()
  })

  it('has no live region on the side that tells nobody anything', async () => {
    const { root, unmount } = await renderDemo('connection-status', { variant: 'baseline' })
    expect(root.querySelector('[data-demo="banner-region"]')!.hasAttribute('aria-live')).toBe(false)
    unmount()
  })
})
