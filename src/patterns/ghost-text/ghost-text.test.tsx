import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('ghost text', () => {
  it('does not bring the suggestion back while the caret is not at the end of the text', async () => {
    const { root, unmount } = await renderDemo('ghost-text', { config: { pauseDelay: 300 } })
    const body = root.querySelector<HTMLTextAreaElement>('[data-demo="body"]')!
    await act(async () => body.focus())
    expect(root.querySelector('[data-demo="ghost"]')).not.toBeNull()
    body.setSelectionRange(body.value.length - 3, body.value.length - 3)
    await act(async () => fireEvent.keyDown(body, { key: 'ArrowLeft' }))
    expect(root.querySelector('[data-demo="ghost"]')).toBeNull()
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 600))))
    expect(root.querySelector('[data-demo="ghost"]')).toBeNull()
    unmount()
  })

  it('moves the mirror with the text area when it scrolls', async () => {
    const { root, unmount } = await renderDemo('ghost-text')
    const body = root.querySelector<HTMLTextAreaElement>('[data-demo="body"]')!
    const mirror = root.querySelector<HTMLElement>('[data-demo="mirror"]')!
    body.scrollTop = 40
    await act(async () => fireEvent.scroll(body))
    expect(mirror.scrollTop).toBe(body.scrollTop)
    unmount()
  })
})
