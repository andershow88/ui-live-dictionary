import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('streaming-response: code examples', () => {
  it('creates its AbortController inside the effect, so a second run (Strict Mode, a new prompt) is not born aborted', () => {
    const react = example('react')
    expect(react).not.toContain('useRef(new AbortController())')
    expect(react).toMatch(/useEffect\(\(\) => \{\s*\/\/[^\n]*\n\s*const controller = new AbortController\(\)/)
    expect(react).toContain('response.ok')
    expect(react).toContain("setPhase('failed')")
  })
})
