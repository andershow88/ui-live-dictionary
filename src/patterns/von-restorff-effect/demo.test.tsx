import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('von restorff effect: the choice groups', () => {
  it('has one tab stop per group and moves the choice with the arrow keys', async () => {
    const { root, unmount } = await renderDemo('von-restorff-effect')
    const radios = () => Array.from(root.querySelectorAll<HTMLElement>('[data-demo^="plan-"][role="radio"]'))
    expect(radios().filter((radio) => radio.tabIndex === 0)).toHaveLength(1)
    const checked = radios().find((radio) => radio.getAttribute('aria-checked') === 'true')!
    await act(async () => fireEvent.keyDown(checked, { key: 'ArrowRight' }))
    const now = radios().find((radio) => radio.getAttribute('aria-checked') === 'true')!
    expect(now).not.toBe(checked)
    expect(now.tabIndex).toBe(0)
    expect(radios().filter((radio) => radio.tabIndex === 0)).toHaveLength(1)
    unmount()
  })
})
