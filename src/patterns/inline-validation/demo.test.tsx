import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

describe('inline validation', () => {
  it('uses every id once and describes the field by its status while checking', async () => {
    const { root, unmount } = await renderDemo('inline-validation', { config: { validateOn: 'input', debounce: 1200 } })
    const input = root.querySelector<HTMLInputElement>('[data-demo="input-username"]')!
    await act(async () => {
      fireEvent.change(input, { target: { value: 'maya.k2' } })
    })
    expect(root.querySelector('[data-demo="spinner"]')).not.toBeNull()
    const ids = Array.from(root.querySelectorAll('[id]')).map((element) => element.id)
    expect(new Set(ids).size).toBe(ids.length)
    const described = input.getAttribute('aria-describedby')!.split(' ')
    for (const id of described) expect(root.querySelector(`[id="${id}"]`)).not.toBeNull()
    expect(described.length).toBeGreaterThan(1)
    unmount()
  })
})
