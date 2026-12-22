import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('progressive-image: code examples', () => {
  it('the picture shows without JavaScript and without an inline handler', () => {
    const html = example('html-css')
    expect(html).not.toContain('onload=')
    expect(html).toContain('<noscript>')
    expect(html).toContain('img.complete')
    expect(html).not.toContain('/* ~20px')
  })
})
