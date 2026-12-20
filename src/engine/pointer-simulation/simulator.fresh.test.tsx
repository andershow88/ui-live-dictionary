import { cleanup, render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { focusInUse, notePersonInput, simulateFocus } from './simulator'

/*
 * The state of a page that was just opened, before any input. It has a file of its own: the engine remembers how
 * the person gave input last, and no other test may have said so before this one.
 */
it('the keyboard focus is in use as long as nobody has used the pointer', () => {
  const view = render(
    <div>
      <button type="button">Play</button>
      <div data-demo-root="">
        <input aria-label="Name" />
      </div>
    </div>,
  )
  const root = view.container.querySelector<HTMLElement>('[data-demo-root]')!
  const play = view.getByRole('button')
  const field = view.getByRole('textbox')
  expect(focusInUse(root)).toBe(true)
  play.focus()
  expect(focusInUse(root)).toBe(true)
  simulateFocus(root, field)
  expect(document.activeElement).toBe(play)

  notePersonInput({ type: 'pointerdown', isTrusted: true } as Event)
  expect(focusInUse(root)).toBe(false)
  simulateFocus(root, field)
  expect(document.activeElement).toBe(field)
})

/*
 * On the development server the module is loaded again whenever the engine is edited. The wrappers of focus() and
 * blur() and the listeners on the window are installed once and answer to the newest instance. An older instance
 * that still listened would know nothing of the newer one's own changes of focus and hold their events back.
 */
it('a module that is loaded again takes over completely: the demo still hears the focus changes of its demonstration', async () => {
  cleanup()
  vi.resetModules()
  const again = await import('./simulator')
  expect(again.simulateFocus).not.toBe(simulateFocus)

  const log: string[] = []
  const heard = (name: string) => ({ 'aria-label': name, onFocus: () => log.push(`${name} focus`), onBlur: () => log.push(`${name} blur`) })
  const view = render(
    <div>
      <button type="button">Loop</button>
      <div data-demo-root="" data-demo-driven="">
        <input {...heard('first')} />
        <input {...heard('second')} />
      </div>
    </div>,
  )
  const root = view.container.querySelector<HTMLElement>('[data-demo-root]')!
  const [first, second] = view.getAllByRole('textbox')
  // The newer instance starts like a page that was just opened: it has heard of no input yet.
  expect(again.focusInUse(root)).toBe(true)
  again.notePersonInput({ type: 'pointerdown', isTrusted: true } as Event)
  expect(again.focusInUse(root)).toBe(false)

  again.simulateFocus(root, first)
  again.simulateFocus(root, second)
  expect(document.activeElement).toBe(second)
  expect(log).toEqual(['first focus', 'first blur', 'second focus'])

  // What the person does is still kept from the demo, by the newer instance.
  view.getByRole('button').focus()
  expect(log).toEqual(['first focus', 'first blur', 'second focus'])
  expect(again.focusWithin(root)).toBe(second)
})
