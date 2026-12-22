import { describe, expect, it } from 'vitest'
import { fuzzyMatch } from './utils'

describe('fuzzyMatch', () => {
  it('finds a subsequence even when the first word start leads nowhere', () => {
    // "ot": the "o" of "Overview" is a word start, but no "t" follows it.
    expect(fuzzyMatch('ot', 'Go to Overview')).not.toBeNull()
    expect(fuzzyMatch('pp', 'Copy project link')).not.toBeNull()
    expect(fuzzyMatch('ab', 'xa b_a')).not.toBeNull()
    expect(fuzzyMatch('at', 'dark light appearance mode')).not.toBeNull()
  })

  it('still rejects what is not a subsequence, and returns the matched positions', () => {
    expect(fuzzyMatch('zz', 'Go to Overview')).toBeNull()
    expect(fuzzyMatch('vo', 'Go to Overview')).toBeNull()
    const result = fuzzyMatch('gto', 'Go to Overview')
    expect(result?.indices.map((i) => 'go to overview'[i]).join('')).toBe('gto')
  })

  it('keeps preferring a word start when the rest still matches', () => {
    const result = fuzzyMatch('nw', 'New project wizard')
    expect(result?.indices).toEqual([0, 12])
  })
})
