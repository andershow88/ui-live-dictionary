import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('press-and-hold: code examples', () => {
  it('the hook cancels a pending frame before it starts another, so a quick re-press runs one loop', () => {
    const react = example('react')
    expect(react).toMatch(/const start = [^\n]*cancelAnimationFrame\(frame\.current\)[^\n]*requestAnimationFrame/)
    expect(react).toMatch(/const cancel = [^\n]*cancelAnimationFrame\(frame\.current\)[^\n]*requestAnimationFrame/)
    expect(react).toContain('onBlur: cancel')
  })
  it('the script example names nothing that a browser script already owns', () => {
    expect(example('typescript')).not.toMatch(/const status\b/)
  })
})
