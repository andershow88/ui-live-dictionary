import { describe, expect, it } from 'vitest'
import pattern from './index'

describe('password strength meter: parameters', () => {
  it('counts the minimum length in characters, not in "items"', () => {
    const minLength = pattern.parameters.find((parameter) => parameter.key === 'minLength')!
    expect(minLength).toMatchObject({ unit: '' })
    expect(minLength.description).toMatch(/character/)
  })
})
