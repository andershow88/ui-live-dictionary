import { contextBridge, ipcRenderer } from 'electron'
import type { DesktopApp, DesktopBuild, DesktopChoice, DesktopCommand, DesktopSettings } from '../src/lib/desktop-app.ts'
import { BUILD_ARGUMENT, CHANNEL } from './channels.ts'

/**
 * The only thing the window knows about the desktop application around it (src/lib/desktop-app.ts describes it
 * for the application in the window). The window has no access to Node or to the application's files: what it
 * may ask for is listed here, and each request is checked where it arrives (ipc.ts).
 */
function readBuild(): DesktopBuild | null {
  const argument = process.argv.find((value) => value.startsWith(BUILD_ARGUMENT))
  if (!argument) return null
  try {
    const value: unknown = JSON.parse(decodeURIComponent(argument.slice(BUILD_ARGUMENT.length)))
    if (!value || typeof value !== 'object') return null
    const { version, commit, built } = value as Record<string, unknown>
    if (typeof version !== 'string' || typeof built !== 'string') return null
    return { version, commit: typeof commit === 'string' ? commit : null, built }
  } catch {
    return null
  }
}

type CommandListener = (command: DesktopCommand) => void
type FullScreenListener = (fullScreen: boolean) => void

const commandListeners = new Set<CommandListener>()
/** Commands that arrived before the application listened: a link that opened the window is not lost. */
const waiting: DesktopCommand[] = []
ipcRenderer.on(CHANNEL.command, (_event, command: DesktopCommand) => {
  if (commandListeners.size === 0) {
    if (waiting.length < 20) waiting.push(command)
    return
  }
  for (const listener of commandListeners) listener(command)
})

const fullScreenListeners = new Set<FullScreenListener>()
ipcRenderer.on(CHANNEL.fullScreen, (_event, fullScreen: unknown) => {
  for (const listener of fullScreenListeners) listener(fullScreen === true)
})

const api: DesktopApp = {
  platform: 'mac',
  build: readBuild(),
  setAppearance: (appearance) => ipcRenderer.send(CHANNEL.appearance, { language: appearance.language, theme: appearance.theme }),
  onCommand(listener) {
    commandListeners.add(listener)
    for (const command of waiting.splice(0)) listener(command)
    return () => void commandListeners.delete(listener)
  },
  onFullScreen(listener) {
    fullScreenListeners.add(listener)
    // What the window is like now; changes follow as messages.
    void ipcRenderer.invoke(CHANNEL.windowState).then(
      (state: { fullScreen?: unknown }) => {
        if (fullScreenListeners.has(listener)) listener(state?.fullScreen === true)
      },
      () => undefined,
    )
    return () => void fullScreenListeners.delete(listener)
  },
  requestGivenUp: (id) => ipcRenderer.send(CHANNEL.requestGivenUp, id),
  settings: {
    get: () => ipcRenderer.invoke(CHANNEL.settingsGet) as Promise<DesktopSettings>,
    chooseKeyFile: () => ipcRenderer.invoke(CHANNEL.chooseKeyFile) as Promise<DesktopChoice>,
    clearKeyFile: () => ipcRenderer.invoke(CHANNEL.clearKeyFile) as Promise<DesktopSettings>,
    chooseProjectFolder: () => ipcRenderer.invoke(CHANNEL.chooseProjectFolder) as Promise<DesktopChoice>,
    clearProjectFolder: () => ipcRenderer.invoke(CHANNEL.clearProjectFolder) as Promise<DesktopSettings>,
    showRequestsFolder: () => ipcRenderer.invoke(CHANNEL.showRequestsFolder) as Promise<void>,
  },
}

contextBridge.exposeInMainWorld('uldDesktop', api)
