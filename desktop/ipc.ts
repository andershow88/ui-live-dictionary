import { ipcMain, type BrowserWindow, type IpcMainEvent, type IpcMainInvokeEvent } from 'electron'
import { REQUEST_ID_PATTERN } from '../src/features/assistant/protocol.ts'
import { CHANNEL } from './channels.ts'
import { isApplicationUrl } from './security.ts'
import type { SettingsService } from './settings.ts'
import { parseAppearance, type Appearance } from './window-state.ts'

/**
 * What the window may ask of the application around it: its appearance for the menu bar and the window, and
 * the settings of the desktop application. Each message is checked where it arrives:
 *
 *   - it must come from the top page of the application's own window, showing the application's own address;
 *   - what it carries is parsed, never trusted (the window names no path and no command).
 */
export interface IpcOptions {
  /** The window messages may come from. */
  window: () => BrowserWindow | null
  appearance: (appearance: Appearance) => void
  /** The page gave up the request to the assistant that carries this name. */
  requestGivenUp: (id: string) => void
  settings: SettingsService
}

/** The name of a request as the page states it, or null for anything else. */
export function parseRequestId(value: unknown): string | null {
  return typeof value === 'string' && REQUEST_ID_PATTERN.test(value) ? value : null
}

/**
 * What the window is told when something it asked for failed. The reason stays in this process: the message of
 * a failure of the system names files and folders with their whole path, and the window is given no path.
 */
export const FAILED = 'The request could not be completed.'

/** Whether a message comes from where the application's own page runs. */
export function isOwnPage(sender: { ownWindow: boolean; topFrame: boolean; url: string | undefined }): boolean {
  return sender.ownWindow && sender.topFrame && !!sender.url && isApplicationUrl(sender.url)
}

export function registerIpc(options: IpcOptions): void {
  const own = (event: IpcMainEvent | IpcMainInvokeEvent): boolean => {
    const window = options.window()
    const frame = event.senderFrame
    return isOwnPage({ ownWindow: !!window && !window.isDestroyed() && event.sender === window.webContents, topFrame: !!frame && frame === event.sender.mainFrame, url: frame?.url })
  }
  const answer = <Result>(channel: string, respond: () => Result | Promise<Result>) => {
    ipcMain.handle(channel, async (event) => {
      if (!own(event)) throw new Error('Not allowed.')
      try {
        return await respond()
      } catch (error) {
        console.error('[desktop]', channel, error)
        throw new Error(FAILED)
      }
    })
  }

  ipcMain.on(CHANNEL.appearance, (event, value: unknown) => {
    if (!own(event)) return
    const appearance = parseAppearance(value)
    if (appearance) options.appearance(appearance)
  })
  ipcMain.on(CHANNEL.requestGivenUp, (event, value: unknown) => {
    if (!own(event)) return
    const id = parseRequestId(value)
    if (id) options.requestGivenUp(id)
  })
  answer(CHANNEL.windowState, () => ({ fullScreen: options.window()?.isFullScreen() ?? false }))
  answer(CHANNEL.settingsGet, () => options.settings.describe())
  answer(CHANNEL.chooseKeyFile, () => options.settings.chooseKeyFile())
  answer(CHANNEL.clearKeyFile, () => options.settings.clearKeyFile())
  answer(CHANNEL.chooseProjectFolder, () => options.settings.chooseProjectFolder())
  answer(CHANNEL.clearProjectFolder, () => options.settings.clearProjectFolder())
  answer(CHANNEL.showRequestsFolder, () => options.settings.showRequestsFolder())
}
