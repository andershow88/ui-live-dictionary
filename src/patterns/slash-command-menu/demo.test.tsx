import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('slash command menu', () => {
  it('the compact card shows its open menu without announcing it', async () => {
    const { root, unmount } = await renderDemo('slash-command-menu', { size: 'card' })
    expect(root.querySelector('[role="listbox"]')).not.toBeNull()
    expect(root.querySelector('[role="status"]')?.textContent).toBe('')
    unmount()
  })
})
