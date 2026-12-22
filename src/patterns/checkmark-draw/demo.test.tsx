import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

// jsdom does not reflect `inert` into an attribute: read the property up the tree.
const isInert = (element: HTMLElement) => {
  for (let node: HTMLElement | null = element; node; node = node.parentElement) if ((node as HTMLElement & { inert?: boolean }).inert) return true
  return false
}

describe('checkmark-draw: the layer that is not shown is out of reach', () => {
  it('at rest the result layer is inert and the order layer is not', async () => {
    const { root, unmount } = await renderDemo('checkmark-draw', { reducedMotion: true })
    const pay = root.querySelector<HTMLElement>('[data-demo="pay"]')!
    const done = root.querySelector<HTMLElement>('[data-demo="done"]')!
    expect(isInert(done)).toBe(true)
    expect(isInert(pay)).toBe(false)
    act(() => fireEvent.click(pay))
    unmount()
  })
})
