import { describe, expect, it } from 'vitest'
import { defaults } from './index'
import { implementation } from './docs'

const example = (id: string) => {
  const found = implementation(defaults).find((entry) => entry.id === id)
  if (!found) throw new Error(`no example ${id}`)
  return found.code
}

describe('drag-lift: code examples', () => {
  it('uses the constants it declares and ends the drag when the touch is cancelled', () => {
    const react = example('react-ts')
    expect(react).toContain('LIFT_ROTATION}deg) scale(${LIFT_SCALE}')
    expect(react).toContain('duration: SETTLE_MS')
    expect(react).not.toContain('const SETTLE = ')
    expect(react).toContain('onPointerCancel')
  })
})
