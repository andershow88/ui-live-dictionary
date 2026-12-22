import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('tilt-card: code examples', () => {
  it('the transition stays out of the way of a spring that writes every frame', () => {
    expect(example('css')).toContain('.tilt-card:not([data-spring])')
    expect(example('typescript')).toContain("card.dataset.spring = ''")
  })
})
