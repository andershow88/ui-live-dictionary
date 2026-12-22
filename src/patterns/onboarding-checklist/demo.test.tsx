import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'
import { documentation, implementation } from './docs'
import { defaults } from './index'

describe('onboarding checklist', () => {
  it('announces nothing while the demo is at rest', async () => {
    const { root, unmount } = await renderDemo('onboarding-checklist')
    expect(root.querySelector('[role="status"]')?.textContent).toBe('')
    unmount()
  })

  it('ships the copied HTML with an open, usable list (inert only on the collapsed success region)', () => {
    const html = implementation(defaults).find((example) => example.id === 'html')!.code
    expect(html).not.toMatch(/class="list-wrap"[^>]*inert/)
    expect(html).toMatch(/class="success"[^>]*inert/)
    const ts = implementation(defaults).find((example) => example.id === 'typescript')!.code
    expect(ts).toContain('.inert =')
    expect(documentation).toBeDefined()
  })
})
