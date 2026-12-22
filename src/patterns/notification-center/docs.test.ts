import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('notification-center: code examples', () => {
  it('the React example sets what the CSS example styles', () => {
    const react = example('react')
    expect(react).toContain('data-changed')
    expect(react).toContain('className="note"')
    expect(react).toContain('data-new=')
    expect(react).toContain('const BellIcon')
  })
})
