import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('resizable-panels: code examples', () => {
  it('ArrowLeft does not open a collapsed pane, the collapsed pane is inert and a cancelled touch ends the drag', () => {
    const react = example('react-ts')
    expect(react).toContain('if (size > 0) set(Math.max(MIN')
    expect(react).toContain('inert={size === 0}')
    expect(react).toContain('onPointerCancel')
  })
})
