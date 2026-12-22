import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('tree-view: code examples', () => {
  it('only the item that has the focus itself becomes the roving tab stop (focus events bubble)', () => {
    expect(example('react')).toContain('if (e.target === e.currentTarget) setFocusKey(node.key)')
  })
})
