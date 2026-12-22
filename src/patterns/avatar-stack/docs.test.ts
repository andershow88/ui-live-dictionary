import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('avatar-stack: code examples', () => {
  it('the hover selector reaches the avatars, not the stack itself', () => {
    const css = example('css')
    expect(css).toContain('.stack:hover .avatar,\n.stack:focus-within .avatar {')
    expect(css).not.toMatch(/\.stack:hover,/)
  })
})
