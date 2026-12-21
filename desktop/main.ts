import './test-home.ts'
import { readFileSync } from 'node:fs'
import { mkdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { app, BrowserWindow, clipboard, dialog, Menu, nativeTheme, screen, session, shell } from 'electron'
import { CONFIG_DIRECTORY } from '../server/assistant/credentials.ts'
import type { DesktopBuild, DesktopCommand } from '../src/lib/desktop-app.ts'
import { BUILD_ARGUMENT, CHANNEL } from './channels.ts'
import { desktopConfigStore } from './config.ts'
import { contextMenuTemplate } from './context-menu.ts'
import { desktopAssistant, requestsDirectoryOf, type DesktopAssistantOptions } from './context.ts'
import { downloadHandler, freeName, sweepDownloads } from './downloads.ts'
import { registerIpc } from './ipc.ts'
import { labelsFor, type Labels } from './labels.ts'
import { leaving } from './leave.ts'
import { systemParts } from './look.ts'
import { MENU_ID, menuTemplate } from './menu.ts'
import { ORIGIN, routeOfLink } from './origin.ts'
import { registerApplicationScheme, serveApplication, type Served } from './protocol.ts'
import { DRIVING_SWITCHES, isOutsideLink, lockDown, mayBeDriven } from './security.ts'
import { desktopSettings } from './settings.ts'
import { staticSite } from './static.ts'
import { TEST_HOME } from './test-home.ts'
import { testHooks } from './test-hooks.ts'
import { BACKGROUND, MIN_SIZE, languageOf, placeWindow, windowStateStore, type Appearance } from './window-state.ts'

/**
 * The desktop application (macOS): one window that shows the built application, served by the application's own
 * protocol, with the assistant's endpoints running in this process. See docs/ARCHITECTURE.md, Desktop application.
 */
const PRODUCT = 'UI Live Dictionary'
/** Automated tests run beside whoever uses the computer: the window opens without taking the keyboard. */
const QUIET = !!TEST_HOME && process.env.ULD_TEST_FOREGROUND !== '1'
/** …and out of their way: all but a corner of it lies beyond the edge of the screen (ULD_TEST_WINDOW=onscreen keeps it in view). */
const PARKED = QUIET && process.env.ULD_TEST_WINDOW !== 'onscreen'
const MOCK = process.env.ASSISTANT_MOCK === '1'
/** The window buttons sit in the sidebar, level with the top bar of the page (src/index.css, Desktop application). */
const WINDOW_BUTTONS = { x: 18, y: 17 }

app.setName(PRODUCT)
if (TEST_HOME) {
  app.setPath('userData', path.join(TEST_HOME, 'profile'))
  app.setPath('downloads', path.join(TEST_HOME, 'downloads'))
} else if (!app.isPackaged) {
  // A run from the project folder has a profile of its own: the favourites, settings, conversations and window
  // of the installed application are never touched. The configuration folder (key file, statistics, the two
  // settings) is shared, as with the dev server.
  app.setPath('userData', path.join(app.getPath('appData'), `${PRODUCT} (Development)`))
}
if (!mayBeDriven({ packaged: app.isPackaged, testHome: TEST_HOME })) {
  // The installed application is not driven from outside. A switch that asks for a debugging port is dropped
  // before the browser engine reads it (measured with Electron 45: the port then stays closed), and an
  // application that was started with one does not start at all.
  const asked = DRIVING_SWITCHES.filter((name) => app.commandLine.hasSwitch(name))
  for (const name of DRIVING_SWITCHES) app.commandLine.removeSwitch(name)
  if (asked.length > 0) {
    console.error(`${PRODUCT} does not start with a debugging port (--${asked[0]}).`)
    app.exit(1)
  }
}
if (QUIET) {
  // The window of a test is drawn and its timers run although it is behind other windows.
  app.commandLine.appendSwitch('disable-renderer-backgrounding')
  app.commandLine.appendSwitch('disable-backgrounding-occluded-windows')
  app.commandLine.appendSwitch('disable-features', 'MacWebContentsOcclusion')
}
app.enableSandbox()
registerApplicationScheme()

/**
 * The configuration folder: the key file, the usage ledger and the two settings of this application. A test has
 * one in its own home, named here and not left to what the home folder happens to be when a module loads.
 */
const CONFIGURATION = TEST_HOME ? path.join(TEST_HOME, '.config', 'ui-live-dictionary') : CONFIG_DIRECTORY

const root = app.getAppPath()
const state = windowStateStore(app.getPath('userData'))
let appearance: Appearance = state.get().appearance ?? { language: 'en', theme: 'light' }
/** Menus and dialogs of the system are shown in the theme of the application (look.ts). */
const native = systemParts(nativeTheme, () => appearance.theme)
let label: Labels = labelsFor(appearance.language, PRODUCT)
let served: Served | null = null
let mainWindow: BrowserWindow | null = null
/** Notes where the window is, at once (createWindow sets it): for an end without the window's own `close`. */
let rememberWindow: (() => void) | null = null
/**
 * The end of the application (leave.ts): a request that is still being answered is cut off, and it is noted in the
 * usage ledger before the process goes, however often somebody asks to quit in the meantime.
 */
const leave = leaving({
  serving: () => served !== null,
  begin: () => {
    // A window that is destroyed is not asked and does not say `close`: where it is, is noted here.
    rememberWindow?.()
    for (const window of BrowserWindow.getAllWindows()) window.destroy()
    served?.hangUp()
  },
  settle: () => served?.idle(3000) ?? Promise.resolve(),
  quit: () => app.quit(),
})
/** Commands for a page that is still loading. They are delivered, in their order, once it has loaded. */
const queued: DesktopCommand[] = []
/** A link that opened the application before it was ready. */
let pendingRoute: string | null = null
/** Where the last file was saved in this run: the next save dialog opens there. */
let saveDirectory: string | null = null

function readJson<Value>(file: string, fallback: Value): Value {
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as Value
  } catch {
    return fallback
  }
}

const exists = (file: string) => stat(file).then(
  () => true,
  () => false,
)

/** A link that leads out of the application opens in the person's browser. */
function openOutside(url: string): void {
  if (!isOutsideLink(url)) return
  if (testHooks) testHooks.opened.push(url)
  else void shell.openExternal(url)
}

function send(command: DesktopCommand): void {
  if (!mainWindow || mainWindow.isDestroyed()) return
  const contents = mainWindow.webContents
  // A page that is still loading would not hear it: the command waits (createWindow delivers it). Once loaded,
  // the page keeps a command until the application in it listens (preload.ts).
  if (!contents.isLoadingMainFrame()) contents.send(CHANNEL.command, command)
  else if (queued.length < 20) queued.push(command)
}

/**
 * Without its window the application would run on unseen. It says that it cannot go on (and why, to whoever
 * started it from a terminal or from a test) and ends.
 */
function giveUp(error: unknown): void {
  console.error('The application could not be started:', error)
  if (testHooks) testHooks.messages.push(label('startFailedTitle'))
  else dialog.showErrorBox(label('startFailedTitle'), label('startFailedDetail'))
  app.exit(1)
}

/** Brings the application to the person, on a page if one is named. */
function show(route: string | null): void {
  // On its way out, the application opens no window any more.
  if (leave.begun()) return
  if (!app.isReady()) {
    pendingRoute = route ?? pendingRoute
    return
  }
  if (!mainWindow) {
    try {
      createWindow(route ?? '/')
    } catch (error) {
      giveUp(error)
    }
    return
  }
  // The application in the window goes there itself: what it is doing (an answer that is being written) goes on.
  if (route) send({ type: 'navigate', path: route })
  if (QUIET) return
  if (mainWindow.isMinimized()) mainWindow.restore()
  mainWindow.show()
  mainWindow.focus()
}

function updateHistoryItems(): void {
  const menu = Menu.getApplicationMenu()
  const history = mainWindow && !mainWindow.isDestroyed() ? mainWindow.webContents.navigationHistory : null
  const back = menu?.getMenuItemById(MENU_ID.back)
  const forward = menu?.getMenuItemById(MENU_ID.forward)
  if (back) back.enabled = !!history?.canGoBack()
  if (forward) forward.enabled = !!history?.canGoForward()
}

function buildMenu(): void {
  const template = menuTemplate(
    label,
    { app: PRODUCT, developer: !app.isPackaged },
    {
      navigate: (route) => show(route),
      command: send,
      back: () => mainWindow?.webContents.navigationHistory.goBack(),
      forward: () => mainWindow?.webContents.navigationHistory.goForward(),
    },
  )
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
  updateHistoryItems()
}

/** The application in the window says what it looks like: the menu bar and the window follow. */
function applyAppearance(next: Appearance): void {
  const languageChanged = next.language !== appearance.language
  appearance = next
  state.set({ appearance })
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setBackgroundColor(BACKGROUND[next.theme])
  if (languageChanged) {
    label = labelsFor(next.language, PRODUCT)
    buildMenu()
  }
}

function report(message: 'saveFailedTitle' | 'windowFailedTitle', detail: 'saveFailedDetail' | 'windowFailedDetail'): void {
  if (testHooks) return void testHooks.messages.push(label(message))
  const options = { type: 'error' as const, message: label(message), detail: label(detail), buttons: [label('ok')] }
  void native.during(() => (mainWindow && !mainWindow.isDestroyed() ? dialog.showMessageBox(mainWindow, options) : dialog.showMessageBox(options))).catch((error: unknown) => console.error('[desktop]', error))
}

/** Asks where a file the application saves should go. */
async function whereToSave(suggested: string): Promise<string | null> {
  if (testHooks) {
    if (testHooks.saveTo === null) {
      testHooks.saved.push({ suggested, file: null })
      return null
    }
    const directory = app.getPath('downloads')
    await mkdir(directory, { recursive: true })
    return freeName(directory, suggested, exists)
  }
  const options = { title: label('saveTitle'), defaultPath: path.join(saveDirectory ?? app.getPath('downloads'), suggested) }
  const result = await native.during(() => (mainWindow && !mainWindow.isDestroyed() ? dialog.showSaveDialog(mainWindow, options) : dialog.showSaveDialog(options)))
  if (result.canceled || !result.filePath) return null
  saveDirectory = path.dirname(result.filePath)
  return result.filePath
}

/** Asks for a file or a folder with the system's dialog. */
async function choose(kind: 'file' | 'folder'): Promise<string | null> {
  if (testHooks) return testHooks.choices.shift() ?? null
  const options =
    kind === 'file'
      ? { title: label('chooseKeyFileTitle'), message: label('chooseKeyFileMessage'), buttonLabel: label('choose'), defaultPath: app.getPath('home'), properties: ['openFile' as const, 'showHiddenFiles' as const, 'treatPackageAsDirectory' as const] }
      : { title: label('chooseProjectFolderTitle'), message: label('chooseProjectFolderMessage'), buttonLabel: label('choose'), defaultPath: app.getPath('home'), properties: ['openDirectory' as const] }
  const result = await native.during(() => (mainWindow && !mainWindow.isDestroyed() ? dialog.showOpenDialog(mainWindow, options) : dialog.showOpenDialog(options)))
  return result.canceled ? null : (result.filePaths[0] ?? null)
}

function createWindow(route = '/'): BrowserWindow {
  const placement = placeWindow(
    state.get().bounds,
    screen.getAllDisplays().map((display) => display.workArea),
    screen.getPrimaryDisplay().workArea,
  )
  const build = readJson<DesktopBuild | null>(path.join(root, 'dist-desktop', 'build.json'), null)
  const window = new BrowserWindow({
    ...placement,
    minWidth: MIN_SIZE.width,
    minHeight: MIN_SIZE.height,
    show: false,
    title: PRODUCT,
    backgroundColor: BACKGROUND[appearance.theme],
    // No title bar of the system: the window buttons sit in the application's own sidebar.
    titleBarStyle: 'hidden',
    trafficLightPosition: WINDOW_BUTTONS,
    webPreferences: {
      preload: path.join(root, 'dist-desktop', 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      backgroundThrottling: !QUIET,
      additionalArguments: build ? [`${BUILD_ARGUMENT}${encodeURIComponent(JSON.stringify(build))}`] : [],
    },
  })
  const contents = window.webContents

  window.once('ready-to-show', () => {
    if (!QUIET) return void window.show()
    if (PARKED) {
      // Shown where nobody looks: the system keeps a corner of the window on the screen.
      window.setOpacity(0)
      window.showInactive()
      const { width, height } = window.getBounds()
      window.setBounds({ x: 100_000, y: 100_000, width, height })
      window.setOpacity(1)
    } else {
      window.showInactive()
    }
  })

  // Where the window is and how large: remembered shortly after it stops changing, and when it closes.
  let timer: NodeJS.Timeout | null = null
  const remember = () => {
    if (PARKED || window.isDestroyed() || window.isFullScreen() || window.isMinimized()) return
    state.set({ bounds: window.getNormalBounds() })
  }
  const rememberSoon = () => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(remember, 400)
  }
  window.on('resize', rememberSoon)
  window.on('move', rememberSoon)
  const rememberNow = () => {
    if (timer) clearTimeout(timer)
    timer = null
    remember()
  }
  rememberWindow = rememberNow
  window.on('close', rememberNow)
  window.on('closed', () => {
    if (timer) clearTimeout(timer)
    if (rememberWindow === rememberNow) rememberWindow = null
    if (mainWindow === window) mainWindow = null
    queued.length = 0
    // Nobody waits for an answer of the assistant any more.
    served?.hangUp()
    updateHistoryItems()
  })
  window.on('enter-full-screen', () => contents.send(CHANNEL.fullScreen, true))
  window.on('leave-full-screen', () => contents.send(CHANNEL.fullScreen, false))

  // A page that is replaced (a reload) no longer waits for what it had asked the assistant. What it waits for
  // is noted when the navigation starts, while only that page exists, and hung up once the next page is there.
  let asked: (() => void) | null = null
  contents.on('did-start-navigation', (details) => {
    if (!details.isMainFrame || details.isSameDocument) return
    asked = served?.present() ?? null
    failedToLoad = false
  })
  contents.on('did-navigate', () => {
    asked?.()
    asked = null
    updateHistoryItems()
  })
  contents.on('did-navigate-in-page', updateHistoryItems)

  // Commands that waited for the page (send) are delivered when it has loaded. One can arrive between the end
  // of the load and the moment the window stops counting as loading, so both moments deliver. A page that
  // failed to load hears nothing: its commands wait for the next one.
  let failedToLoad = false
  const deliverQueued = () => {
    if (failedToLoad || contents.isDestroyed()) return
    for (const command of queued.splice(0)) contents.send(CHANNEL.command, command)
  }
  contents.on('did-fail-load', (_event, code, _description, _url, isMainFrame) => {
    // -3: a load that was given up for another one, or that became a download.
    if (isMainFrame && code !== -3) failedToLoad = true
  })
  contents.on('did-finish-load', deliverQueued)
  contents.on('did-stop-loading', deliverQueued)
  contents.on('context-menu', (_event, params) => {
    const template = contextMenuTemplate(
      label,
      {
        isEditable: params.isEditable,
        selectionText: params.selectionText,
        outsideLink: params.linkURL && isOutsideLink(params.linkURL) ? params.linkURL : null,
        misspelledWord: params.misspelledWord,
        dictionarySuggestions: params.dictionarySuggestions,
        editFlags: params.editFlags,
      },
      { replaceMisspelling: (word) => contents.replaceMisspelling(word), openLink: openOutside, copyLink: (url) => clipboard.writeText(url) },
    )
    if (template.length === 0) return
    if (testHooks) return void testHooks.menus.push(template.map((item) => (item.type === 'separator' ? '-' : (item.label ?? ''))))
    Menu.buildFromTemplate(template).popup({ window, callback: native.open() })
  })

  // A window whose page stopped working is loaded again; if that does not help, the person is told.
  let recovered = 0
  contents.on('render-process-gone', (_event, details) => {
    served?.hangUp()
    if (details.reason === 'clean-exit' || window.isDestroyed()) return
    if (Date.now() - recovered > 30_000) {
      recovered = Date.now()
      contents.reload()
    } else {
      report('windowFailedTitle', 'windowFailedDetail')
    }
  })

  window.loadURL(`${ORIGIN}${route}`).catch((error: unknown) => {
    // A load that another one took the place of is no failure.
    if ((error as { code?: string } | null)?.code === 'ERR_ABORTED' || window.isDestroyed()) return
    console.error('[desktop]', error)
    report('windowFailedTitle', 'windowFailedDetail')
  })
  mainWindow = window
  return window
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  if (QUIET) app.setActivationPolicy('accessory')
  lockDown({
    openOutside,
    openInside: (url) => {
      const route = routeOfLink(url)
      if (route) send({ type: 'navigate', path: route })
    },
    fullScreen: !QUIET,
  })

  app.on('second-instance', () => show(null))
  app.on('open-url', (event, link) => {
    event.preventDefault()
    show(routeOfLink(link))
  })
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
  app.on('activate', () => show(null))

  app.on('before-quit', (event) => leave.ask(event))

  void app.whenReady().then(() => {
    // A first start has nothing remembered: the language and the theme the application in the window will choose
    // (its language follows the locale of the application, its theme the system). It says so itself a moment later.
    if (!state.get().appearance) {
      appearance = { language: languageOf([app.getLocale()]), theme: nativeTheme.shouldUseDarkColors ? 'dark' : 'light' }
      label = labelsFor(appearance.language, PRODUCT)
    }

    const options: DesktopAssistantOptions = {
      mock: MOCK,
      configDirectory: CONFIGURATION,
      dataDirectory: app.getPath('userData'),
      mockRequestsDirectory: path.join(TEST_HOME ?? app.getPath('temp'), 'ui-live-dictionary-assistant-mock', 'pattern-requests'),
      patterns: new Set(readJson<string[]>(path.join(root, 'dist-desktop', 'patterns.json'), [])),
      // Test mode keeps its choices for the run and never writes the configuration file.
      config: desktopConfigStore(MOCK ? null : CONFIGURATION),
    }
    served = serveApplication(staticSite(path.join(root, 'dist')), desktopAssistant(options))
    if (testHooks) testHooks.waiting = served.waiting

    registerIpc({
      window: () => mainWindow,
      appearance: applyAppearance,
      requestGivenUp: (id) => served?.hangUp(id),
      settings: desktopSettings({
        mock: MOCK,
        config: options.config,
        requestsDirectory: () => requestsDirectoryOf(options),
        chooseFile: () => choose('file'),
        chooseFolder: () => choose('folder'),
        reveal: async (folder) => {
          if (testHooks) return void testHooks.revealed.push(folder)
          const problem = await shell.openPath(folder)
          if (problem) throw new Error('The folder could not be shown.')
        },
      }),
    })

    // Files on their way wait in the application's own profile: a run that ended in the middle of a save left
    // one behind, which is cleared here (one instance per profile, so nothing of another run is touched).
    const saving = path.join(app.getPath('userData'), 'saving')
    sweepDownloads(saving)
    const download = downloadHandler({
      temporary: saving,
      where: whereToSave,
      saved: (file, suggested) => {
        if (testHooks) testHooks.saved.push({ suggested, file })
        // The Downloads stack in the Dock answers a file that arrives in the Downloads folder.
        else app.dock?.downloadFinished(file)
      },
      failed: () => report('saveFailedTitle', 'saveFailedDetail'),
    })
    session.defaultSession.on('will-download', (event, item) => void download(event, item))

    buildMenu()
    createWindow(pendingRoute ?? '/')
    pendingRoute = null
  }).catch(giveUp)
}
