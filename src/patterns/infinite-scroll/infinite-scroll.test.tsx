import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

const pause = (ms: number) => act(async () => void (await new Promise((resolve) => setTimeout(resolve, ms))))

describe('infinite scroll', () => {
  it('keeps the focus in the list when "Load more" is pressed and puts it on the first new row', async () => {
    const { root, unmount } = await renderDemo('infinite-scroll', { config: { latency: 200, pageSize: 5, pages: 6, autoLoads: 0 } })
    const button = root.querySelector<HTMLElement>('[data-demo="load-more"]')!
    button.focus()
    await act(async () => fireEvent.click(button))
    expect(root.querySelector('[data-demo="load-more"]')).toBeNull()
    expect(document.activeElement).toBe(root.querySelector('[data-demo="scroller"]'))
    await pause(500)
    expect(document.activeElement?.getAttribute('data-idx')).toBe('10')
    unmount()
  })

  it('leaves the focus alone when it has gone somewhere else while the page was loading', async () => {
    const { root, unmount } = await renderDemo('infinite-scroll', { config: { latency: 200, pageSize: 5, pages: 6, autoLoads: 0 } })
    const elsewhere = document.body.appendChild(document.createElement('button'))
    const button = root.querySelector<HTMLElement>('[data-demo="load-more"]')!
    button.focus()
    await act(async () => fireEvent.click(button))
    elsewhere.focus()
    await pause(500)
    expect(root.querySelector('[data-idx="10"]')).not.toBeNull()
    expect(document.activeElement).toBe(elsewhere)
    elsewhere.remove()
    unmount()
  })
})
