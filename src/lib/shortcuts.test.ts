import { afterEach, describe, expect, it, vi } from 'vitest'
import { eventToDescriptor, ignoreScriptedEscape, modalOpen, shouldHandleShortcut } from './shortcuts'

/**
 * A key press of the person on `target`. A test cannot dispatch one (the browser alone marks an event as trusted),
 * so the guard gets what it reads of the event.
 */
function pressOn(target: Element, key = ' ') {
  return { key, target, isTrusted: true, defaultPrevented: false, isComposing: false } as unknown as KeyboardEvent
}

function page(html: string) {
  document.body.innerHTML = html
  return (selector: string) => document.querySelector(selector)!
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('shortcuts: an open layer of the shell pauses them, a demonstration never does', () => {
  it('counts the dialogs, menus and selects of the shell', () => {
    for (const role of ['dialog', 'alertdialog', 'menu', 'listbox']) {
      page(`<main><button id="b">Play</button></main><div role="${role}" data-state="open"></div>`)
      expect(modalOpen(), role).toBe(true)
    }
    page('<main></main><div role="menu" data-state="closed"></div>')
    expect(modalOpen()).toBe(false)
  })

  it('does not count the dialog, menu or listbox a demonstration shows', () => {
    for (const role of ['dialog', 'alertdialog', 'menu', 'listbox']) {
      page(`<main><div data-demo-root><div role="${role}" data-state="open"><button>Inside</button></div></div></main>`)
      expect(modalOpen(), role).toBe(false)
    }
    // Both at once: the layer of the shell decides.
    page('<main><div data-demo-root><div role="menu" data-state="open"></div></div></main><div role="dialog" data-state="open"></div>')
    expect(modalOpen()).toBe(true)
  })

  it('counts Quick Look, a dialog of the shell that holds a demonstration', () => {
    page('<div role="dialog" data-state="open"><div data-demo-root><div role="menu" data-state="open"></div></div></div>')
    expect(modalOpen()).toBe(true)
  })

  it('plays and pauses with Space while the demonstration shows a menu of its own', () => {
    const find = page('<main><div id="shell" tabindex="0"></div><div data-demo-root data-demo-driven><div role="menu" data-state="open"><button id="item">Item</button></div></div></main>')
    // From the page, and from the focus a script has put into the demo it drives.
    expect(shouldHandleShortcut(pressOn(find('#shell')))).toBe(true)
    expect(shouldHandleShortcut(pressOn(find('#item')))).toBe(true)
  })

  it('still keeps shortcuts away while a menu of the shell is open, unless they are meant for it', () => {
    const find = page('<main><div id="shell" tabindex="0"></div></main><div role="menu" data-state="open"></div>')
    expect(shouldHandleShortcut(pressOn(find('#shell')))).toBe(false)
    expect(shouldHandleShortcut(pressOn(find('#shell')), { allowInModal: true })).toBe(true)
  })

  it('never acts on a key that a script pressed', () => {
    const find = page('<main><div id="shell" tabindex="0"></div></main>')
    const scripted = new KeyboardEvent('keydown', { key: ' ', bubbles: true })
    find('#shell').dispatchEvent(scripted)
    expect(shouldHandleShortcut(scripted)).toBe(false)
  })
})

describe('Escape for a layer of the shell', () => {
  it('keeps the layer open when a script pressed it, and tells the layer nothing', () => {
    const own = vi.fn()
    const scripted = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    ignoreScriptedEscape(own)(scripted)
    // A layer closes unless its Escape was prevented.
    expect(scripted.defaultPrevented).toBe(true)
    expect(own).not.toHaveBeenCalled()
  })

  it('hands the person’s Escape on and leaves it alone', () => {
    const own = vi.fn()
    let prevented = false
    const person = { key: 'Escape', isTrusted: true, preventDefault: () => (prevented = true) } as unknown as KeyboardEvent
    ignoreScriptedEscape(own)(person)
    expect(own).toHaveBeenCalledWith(person)
    expect(prevented).toBe(false)
    // Without a handler of its own the layer simply closes.
    expect(() => ignoreScriptedEscape()(person)).not.toThrow()
  })
})

describe('the name of a key', () => {
  const press = (key: string, modifiers: Partial<Record<'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey', boolean>> = {}) =>
    eventToDescriptor({ key, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...modifiers } as unknown as KeyboardEvent)
  const on = (platform: string) => vi.spyOn(navigator, 'platform', 'get').mockReturnValue(platform)
  afterEach(() => vi.restoreAllMocks())

  it('says which modifiers were held, so that a key of the system is never taken for a plain one', () => {
    on('MacIntel')
    expect([press('f'), press('k', { metaKey: true }), press('f', { ctrlKey: true }), press(' ', { ctrlKey: true }), press('F', { shiftKey: true })]).toEqual(['f', 'mod+k', 'ctrl+f', 'ctrl+space', 'shift+f'])
    on('Win32')
    expect([press('f'), press('k', { ctrlKey: true }), press('r', { metaKey: true }), press('?', { shiftKey: true })]).toEqual(['f', 'mod+k', 'meta+r', '?'])
  })
})
