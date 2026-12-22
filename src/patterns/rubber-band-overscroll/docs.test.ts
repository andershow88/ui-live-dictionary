import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('rubber-band-overscroll: code examples', () => {
  it('converts wheel lines to pixels and returns a function that removes everything', () => {
    const ts = example('typescript')
    expect(ts).toContain('e.deltaMode === 1')
    expect(ts).toContain('return () => { stop.abort()')
  })
})
