import { act, fireEvent } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderDemo } from '@/tests/pattern-contract'

const q = (root: HTMLElement, name: string) => root.querySelector<HTMLElement>(`[data-demo="${name}"]`)!

async function type(root: HTMLElement, value: string, caret = value.length) {
  const area = q(root, 'input') as HTMLTextAreaElement
  await act(async () => {
    area.focus()
    fireEvent.change(area, { target: { value, selectionStart: caret, selectionEnd: caret } })
    area.setSelectionRange(caret, caret)
    fireEvent.select(area)
  })
  return area
}

describe('mention autocomplete', () => {
  it('keeps the pills on the right letters when the posted text is trimmed', async () => {
    const { root, unmount } = await renderDemo('mention-autocomplete')
    await type(root, '  hi @ma')
    await act(async () => fireEvent.click(q(root, 'option-maya')))
    await act(async () => fireEvent.click(q(root, 'submit')))
    const pill = q(root, 'comment-10').querySelector('[data-demo="pill"]')
    expect(pill?.textContent).toBe('@Maya Lindqvist')
    unmount()
  })

  it('does not split a character of two code units with Backspace', async () => {
    const { root, unmount } = await renderDemo('mention-autocomplete')
    const area = await type(root, 'a\u{1F600}')
    await act(async () => fireEvent.keyDown(area, { key: 'Backspace' }))
    expect(area.value).toBe('a')
    unmount()
  })

  it('leaves word and line deletion to the browser', async () => {
    const { root, unmount } = await renderDemo('mention-autocomplete')
    const area = await type(root, 'hello world')
    const notPrevented = fireEvent.keyDown(area, { key: 'Backspace', ctrlKey: true })
    expect(notPrevented).toBe(true)
    unmount()
  })

  it('lets an input method that is composing keep Enter', async () => {
    const { root, unmount } = await renderDemo('mention-autocomplete')
    const area = await type(root, 'Hi @ma')
    expect(q(root, 'menu').hidden).toBe(false)
    await act(async () => fireEvent.keyDown(area, { key: 'Enter', isComposing: true, keyCode: 229 }))
    expect(area.value).toBe('Hi @ma')
    unmount()
  })
})
