import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('velocity-tilt: code examples', () => {
  it('the element that rotates gets its own perspective', () => {
    expect(example('motion-react')).toContain('transformPerspective: 700')
  })
})
