import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('cover-flow: code examples', () => {
  it('only the covers take presses, keys do not scroll the page and everything can be removed', () => {
    const ts = example('typescript')
    expect(ts).toContain("scene.style.pointerEvents = 'none'")
    expect(ts).toContain('e.preventDefault()')
    expect(ts).toContain('destroy:')
    expect(ts).toContain('if (e.button !== 0) return')
  })
})
