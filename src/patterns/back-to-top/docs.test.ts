import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('back-to-top: code examples', () => {
  it('declares nothing that a classic script already owns, and gives the scroll area its context', () => {
    expect(example('typescript')).not.toMatch(/const top\b/)
    expect(example('css')).toContain('.scroll-area { position: relative; }')
    expect(example('react')).toContain('cancelAnimationFrame')
    expect(example('react')).toMatch(/useEffect\(\(\) => cancel, \[\]\)/)
  })
})
