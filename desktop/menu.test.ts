// @vitest-environment node
import type { MenuItemConstructorOptions } from 'electron'
import { describe, expect, it } from 'vitest'
import type { DesktopCommand } from '../src/lib/desktop-app.ts'
import { contextMenuTemplate, type ContextMenuQuestion } from './context-menu.ts'
import { LABELS, labelsFor } from './labels.ts'
import { MENU_ID, TAKEN, menuTemplate, type MenuActions } from './menu.ts'

const APP = 'UI Live Dictionary'

function recording() {
  const done: string[] = []
  const actions: MenuActions = {
    navigate: (path) => done.push(`navigate ${path}`),
    command: (command: DesktopCommand) => done.push(`command ${command.type}`),
    back: () => done.push('back'),
    forward: () => done.push('forward'),
  }
  return { done, actions }
}

/** Every item of a menu, the ones in submenus included. */
function flatten(items: MenuItemConstructorOptions[]): MenuItemConstructorOptions[] {
  return items.flatMap((item) => [item, ...(Array.isArray(item.submenu) ? flatten(item.submenu) : [])])
}

const build = (language: 'en' | 'de', developer = false) => {
  const { done, actions } = recording()
  const template = menuTemplate(labelsFor(language, APP), { app: APP, developer }, actions)
  return { done, template, items: flatten(template) }
}

const press = (item: MenuItemConstructorOptions | undefined) => (item?.click as (() => void) | undefined)?.()

describe('the menu bar', () => {
  it('has the menus of a Mac application, in their usual order', () => {
    expect(build('en').template.map((menu) => menu.label)).toEqual([APP, 'File', 'Edit', 'View', 'Go', 'Window', 'Help'])
    expect(build('de').template.map((menu) => menu.label)).toEqual([APP, 'Ablage', 'Bearbeiten', 'Darstellung', 'Gehe zu', 'Fenster', 'Hilfe'])
  })

  it('is the same menu in both languages', () => {
    const shape = (items: MenuItemConstructorOptions[]) => items.map((item) => [item.type ?? 'item', item.role ?? '', item.id ?? '', item.accelerator ?? '', item.visible ?? true].join('|'))
    expect(shape(build('de').items)).toEqual(shape(build('en').items))
  })

  it('gives every item a text in the language of the application', () => {
    const english = new Set(Object.values(LABELS.en).map((text) => text.replaceAll('{app}', APP)))
    const german = new Set(Object.values(LABELS.de).map((text) => text.replaceAll('{app}', APP)))
    for (const [language, own, other] of [['en', english, german], ['de', german, english]] as const) {
      for (const item of build(language, true).items) {
        if (item.type === 'separator') continue
        expect(item.label, `${language}: an item without a text (${item.role ?? item.id})`).toBeTruthy()
        if (item.label === APP) continue
        expect(own.has(item.label ?? ''), `${language}: ${item.label}`).toBe(true)
        // "OK" aside, no text is the same in both languages: an English one in the German menu would show here.
        expect(other.has(item.label ?? ''), `${language}: ${item.label}`).toBe(false)
      }
    }
  })

  it('leaves the keys of the application in the window alone, and uses no key twice', () => {
    const accelerators = build('en', true).items.map((item) => item.accelerator).filter((value): value is string => typeof value === 'string')
    const normal = (accelerator: string) => accelerator.replace('CommandOrControl', 'Command').replace('Cmd', 'Command').split('+').sort().join('+').toLowerCase()
    expect(new Set(accelerators.map(normal)).size).toBe(accelerators.length)
    for (const taken of TAKEN) expect(accelerators.map(normal)).not.toContain(normal(taken))
    // The keys the menu bar is there for.
    expect(accelerators).toEqual(['Command+,', 'Command+F', 'Command+G', 'Shift+Command+G', 'Command+=', 'Command+[', 'Command+]'])
  })

  it('opens the pages of the application', () => {
    const { done, items } = build('en')
    for (const id of ['about', 'settings', 'go-patterns', 'go-favorites', 'go-assistant']) press(items.find((item) => item.id === id))
    expect(done).toEqual(['navigate /about', 'navigate /settings', 'navigate /patterns', 'navigate /favorites', 'navigate /assistant'])
  })

  it('asks the application in the window for its search on the page and its shortcuts', () => {
    const { done, items } = build('de')
    for (const id of ['find', 'find-next', 'find-previous', 'shortcuts']) press(items.find((item) => item.id === id))
    expect(done).toEqual(['command find', 'command find-next', 'command find-previous', 'command shortcuts'])
  })

  it('steps through the history', () => {
    const { done, items } = build('en')
    press(items.find((item) => item.id === MENU_ID.back))
    press(items.find((item) => item.id === MENU_ID.forward))
    expect(done).toEqual(['back', 'forward'])
  })

  it('leaves to the system what the system does for every application', () => {
    const roles = build('en').items.map((item) => item.role).filter(Boolean)
    expect(roles).toEqual(['services', 'hide', 'hideOthers', 'unhide', 'quit', 'close', 'undo', 'redo', 'cut', 'copy', 'paste', 'pasteAndMatchStyle', 'delete', 'selectAll', 'reload', 'resetZoom', 'zoomIn', 'zoomIn', 'zoomOut', 'togglefullscreen', 'window', 'minimize', 'zoom', 'front', 'help'])
  })

  it('offers the developer tools only in a run from the project folder', () => {
    expect(build('en').items.some((item) => item.role === 'toggleDevTools')).toBe(false)
    expect(build('en', true).items.some((item) => item.role === 'toggleDevTools')).toBe(true)
  })
})

describe('the context menu', () => {
  const nothing: ContextMenuQuestion = { isEditable: false, selectionText: '', outsideLink: null, misspelledWord: '', dictionarySuggestions: [], editFlags: { canCut: false, canCopy: false, canPaste: false, canSelectAll: false } }
  const actions = () => {
    const done: string[] = []
    return { done, actions: { replaceMisspelling: (word: string) => done.push(`replace ${word}`), openLink: (url: string) => done.push(`open ${url}`), copyLink: (url: string) => done.push(`copy ${url}`) } }
  }
  const texts = (items: MenuItemConstructorOptions[]) => items.map((item) => (item.type === 'separator' ? '-' : item.label))
  const label = labelsFor('de', APP)

  it('does not exist where there is nothing to offer', () => {
    expect(contextMenuTemplate(label, nothing, actions().actions)).toEqual([])
    expect(contextMenuTemplate(label, { ...nothing, selectionText: '   ' }, actions().actions)).toEqual([])
    // A misspelled word outside a field cannot be corrected.
    expect(contextMenuTemplate(label, { ...nothing, misspelledWord: 'Fehlr', dictionarySuggestions: ['Fehler'] }, actions().actions)).toEqual([])
  })

  it('copies selected text', () => {
    const items = contextMenuTemplate(label, { ...nothing, selectionText: 'Tooltip', editFlags: { ...nothing.editFlags, canCopy: true } }, actions().actions)
    expect(items).toEqual([{ label: 'Kopieren', role: 'copy', enabled: true }])
  })

  it('edits in a text field, as far as the field allows', () => {
    const items = contextMenuTemplate(label, { ...nothing, isEditable: true, editFlags: { canCut: false, canCopy: false, canPaste: true, canSelectAll: true } }, actions().actions)
    expect(items.map((item) => [item.label, item.role, item.enabled])).toEqual([
      ['Ausschneiden', 'cut', false],
      ['Kopieren', 'copy', false],
      ['Einsetzen', 'paste', true],
      ['Alles auswählen', 'selectAll', true],
    ])
  })

  it('offers the corrections of a misspelled word first', () => {
    const { done, actions: record } = actions()
    const items = contextMenuTemplate(label, { ...nothing, isEditable: true, misspelledWord: 'Fehlr', dictionarySuggestions: ['Fehler', 'Fehl', 'Feld', 'Fell', 'Fels', 'Fehde'] }, record)
    expect(texts(items)).toEqual(['Fehler', 'Fehl', 'Feld', 'Fell', 'Fels', '-', 'Ausschneiden', 'Kopieren', 'Einsetzen', 'Alles auswählen'])
    press(items[0])
    expect(done).toEqual(['replace Fehler'])
  })

  it('opens or copies a link that leads out of the application', () => {
    const { done, actions: record } = actions()
    const items = contextMenuTemplate(labelsFor('en', APP), { ...nothing, outsideLink: 'https://example.com/a', selectionText: 'a link', editFlags: { ...nothing.editFlags, canCopy: true } }, record)
    expect(texts(items)).toEqual(['Open Link in Browser', 'Copy Link', '-', 'Copy'])
    press(items[0])
    press(items[1])
    expect(done).toEqual(['open https://example.com/a', 'copy https://example.com/a'])
  })
})
