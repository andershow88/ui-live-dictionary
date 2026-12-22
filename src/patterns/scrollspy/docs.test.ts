import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('scrollspy: code examples', () => {
  it('measures the section against the scroller, not against its offsetParent', () => {
    for (const id of ['typescript']) {
      const code = example(id)
      expect(code).not.toContain('section.offsetTop')
      expect(code).toContain('getBoundingClientRect().top - scroller.getBoundingClientRect().top')
    }
  })
})
