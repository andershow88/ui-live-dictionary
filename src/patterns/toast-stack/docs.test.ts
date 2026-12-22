import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('toast-stack: code examples', () => {
  it('a press on a button inside the toast does not start the swipe (a captured press takes the click away)', () => {
    const react = example('react')
    expect(react).toMatch(/closest\('button'\)\) return[\s\S]*setPointerCapture/)
    expect(react).toContain('onPointerCancel')
  })
})
