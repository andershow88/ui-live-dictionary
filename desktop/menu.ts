import type { MenuItemConstructorOptions } from 'electron'
import type { DesktopCommand } from '../src/lib/desktop-app.ts'
import type { Labels } from './labels.ts'

/**
 * The menu bar. Everything in it is either something the system does for every application (hide, quit, cut,
 * copy, paste, minimise…) or a way into the application the window shows: a page, a step in its history, its
 * search on the page.
 *
 * The application's own shortcuts (search and commands, collapsing the sidebar, see TAKEN) are not listed with a
 * key here: a key in the menu bar would be taken by the menu before the application hears of it.
 */
export interface MenuActions {
  /** Shows a page of the application. */
  navigate: (path: string) => void
  /** Asks the application in the window to do something. */
  command: (command: DesktopCommand) => void
  back: () => void
  forward: () => void
}

export interface MenuOptions {
  /** The name of the application. */
  app: string
  /** A run from the project folder: the developer tools are offered. */
  developer: boolean
}

/** Keys the application in the window answers itself (src/app/layout/AppShell.tsx). The menu bar never claims them. */
export const TAKEN = ['Command+K', 'Command+B'] as const

/** Ids of the items the application changes while it runs. */
export const MENU_ID = { back: 'go-back', forward: 'go-forward' } as const

export function menuTemplate(label: Labels, options: MenuOptions, actions: MenuActions): MenuItemConstructorOptions[] {
  const separator: MenuItemConstructorOptions = { type: 'separator' }
  return [
    {
      // The system shows the name of the application here, whatever this label says.
      label: options.app,
      submenu: [
        { id: 'about', label: label('about'), click: () => actions.navigate('/about') },
        separator,
        { id: 'settings', label: label('settings'), accelerator: 'Command+,', click: () => actions.navigate('/settings') },
        separator,
        { label: label('services'), role: 'services' },
        separator,
        { label: label('hide'), role: 'hide' },
        { label: label('hideOthers'), role: 'hideOthers' },
        { label: label('showAll'), role: 'unhide' },
        separator,
        { label: label('quit'), role: 'quit' },
      ],
    },
    {
      label: label('file'),
      submenu: [{ label: label('closeWindow'), role: 'close' }],
    },
    {
      label: label('edit'),
      submenu: [
        { label: label('undo'), role: 'undo' },
        { label: label('redo'), role: 'redo' },
        separator,
        { label: label('cut'), role: 'cut' },
        { label: label('copy'), role: 'copy' },
        { label: label('paste'), role: 'paste' },
        { label: label('pasteAndMatchStyle'), role: 'pasteAndMatchStyle' },
        { label: label('delete'), role: 'delete' },
        { label: label('selectAll'), role: 'selectAll' },
        separator,
        {
          label: label('find'),
          submenu: [
            { id: 'find', label: label('findOnPage'), accelerator: 'Command+F', click: () => actions.command({ type: 'find' }) },
            { id: 'find-next', label: label('findNext'), accelerator: 'Command+G', click: () => actions.command({ type: 'find-next' }) },
            { id: 'find-previous', label: label('findPrevious'), accelerator: 'Shift+Command+G', click: () => actions.command({ type: 'find-previous' }) },
          ],
        },
      ],
    },
    {
      label: label('view'),
      submenu: [
        { label: label('reload'), role: 'reload' },
        separator,
        { label: label('actualSize'), role: 'resetZoom' },
        { label: label('zoomIn'), role: 'zoomIn' },
        // The plus sign needs Shift on an English keyboard: the same key without it zooms in too.
        { label: label('zoomIn'), role: 'zoomIn', accelerator: 'Command+=', visible: false },
        { label: label('zoomOut'), role: 'zoomOut' },
        separator,
        { label: label('fullScreen'), role: 'togglefullscreen' },
        ...(options.developer ? [separator, { label: label('developerTools'), role: 'toggleDevTools' } satisfies MenuItemConstructorOptions] : []),
      ],
    },
    {
      label: label('go'),
      submenu: [
        { id: MENU_ID.back, label: label('back'), accelerator: 'Command+[', click: actions.back },
        { id: MENU_ID.forward, label: label('forward'), accelerator: 'Command+]', click: actions.forward },
        separator,
        { id: 'go-patterns', label: label('allPatterns'), click: () => actions.navigate('/patterns') },
        { id: 'go-favorites', label: label('favorites'), click: () => actions.navigate('/favorites') },
        { id: 'go-assistant', label: label('assistant'), click: () => actions.navigate('/assistant') },
      ],
    },
    {
      label: label('window'),
      role: 'window',
      submenu: [
        { label: label('minimize'), role: 'minimize' },
        { label: label('zoom'), role: 'zoom' },
        separator,
        { label: label('bringAllToFront'), role: 'front' },
      ],
    },
    {
      label: label('help'),
      role: 'help',
      submenu: [{ id: 'shortcuts', label: label('shortcuts'), click: () => actions.command({ type: 'shortcuts' }) }],
    },
  ]
}
