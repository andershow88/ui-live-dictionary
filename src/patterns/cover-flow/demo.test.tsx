import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('cover-flow: only the covers take presses', () => {
  it('the preserve-3d plane that holds them does not take them: it would be hit before every cover behind it', async () => {
    const { root, unmount } = await renderDemo('cover-flow')
    const cover = root.querySelector<HTMLElement>('[data-demo="cover-0"]')!
    expect(cover.parentElement!.className).toContain('pointer-events-none')
    expect(cover.style.pointerEvents).not.toBe('none')
    unmount()
  })

  it('covers are not announced as buttons (the keyboard model is on the group)', async () => {
    const { root, unmount } = await renderDemo('cover-flow')
    expect(root.querySelectorAll('[data-demo^="cover-"][role="button"]')).toHaveLength(0)
    unmount()
  })
})
