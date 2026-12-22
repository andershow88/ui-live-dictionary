import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('button-to-progress: code examples', () => {
  it('names the button and speaks progress in quarters', () => {
    const react = example('react')
    expect(react).toContain('aria-label={phase ===')
    expect(react).toContain('Math.floor(progress * 4) * 25')
  })
})
