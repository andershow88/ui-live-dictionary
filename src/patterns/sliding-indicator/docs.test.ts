import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('sliding-indicator: code examples', () => {
  it('cancels a pending frame on unmount and does not touch a missing indicator', () => {
    const react = example('react')
    expect(react).toContain('cancelAnimationFrame(anim.current.frame)')
    expect(react).toContain('if (!el) return')
  })
})
