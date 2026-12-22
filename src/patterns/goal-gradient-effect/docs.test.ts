import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('goal-gradient-effect: code examples', () => {
  it('the progressbar has an accessible name', () => {
    expect(example('react')).toMatch(/role="progressbar"\s+aria-label="/)
  })
})
