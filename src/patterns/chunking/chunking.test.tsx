import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

const setNative = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!

/** What the browser does for a text edit: the new text, the caret, and an input event with its inputType. */
async function edit(input: HTMLInputElement, text: string, caret: number, inputType = 'insertText') {
  await act(async () => {
    setNative.call(input, text)
    input.setSelectionRange(caret, caret)
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType }))
  })
}

async function mountWith(text: string) {
  const mounted = await renderDemo('chunking', { config: { format: 'licence', separator: 'dash' } })
  const input = mounted.root.querySelector<HTMLInputElement>('[data-demo="input"]')!
  await edit(input, text, text.length)
  return { ...mounted, input }
}

describe('chunking: editing in the middle', () => {
  it('Delete in front of a separator removes the next character and keeps the caret', async () => {
    const { input, unmount } = await mountWith('ABCDEFGH')
    expect(input.value).toBe('ABCD-EFGH')
    // The caret stood in front of the dash, Delete took the dash: the text is the same string without it.
    await edit(input, 'ABCDEFGH', 4, 'deleteContentForward')
    expect(input.value).toBe('ABCD-FGH')
    expect(input.selectionStart).toBe(4)
    unmount()
  })

  it('a rejected character leaves the caret where it was', async () => {
    const { input, unmount } = await mountWith('ABCDEFGH')
    await edit(input, 'AB!CD-EFGH', 3)
    expect(input.value).toBe('ABCD-EFGH')
    expect(input.selectionStart).toBe(2)
    unmount()
  })

  it('cut puts the value without separators on the clipboard and reformats what is left', async () => {
    const { input, unmount } = await mountWith('ABCDEFGH')
    input.setSelectionRange(2, 8)
    const data: Record<string, string> = {}
    await act(async () => {
      fireEvent.cut(input, { clipboardData: { setData: (type: string, value: string) => (data[type] = value) } })
    })
    expect(data['text/plain']).toBe('CDEFG')
    expect(input.value).toBe('ABH')
    expect(input.selectionStart).toBe(2)
    unmount()
  })
})

describe('chunking: the example-string choice', () => {
  it('is one tab stop and the arrow keys move the choice', async () => {
    const { root, unmount } = await renderDemo('chunking')
    const radios = [...root.querySelectorAll<HTMLElement>('[role="radio"]')]
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1])
    await act(async () => fireEvent.keyDown(radios[0], { key: 'ArrowRight' }))
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false'])
    expect(radios.map((r) => r.tabIndex)).toEqual([-1, 0, -1])
    unmount()
  })
})
