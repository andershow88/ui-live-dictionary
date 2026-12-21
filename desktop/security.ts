import { app, session, shell } from 'electron'
import { ORIGIN } from './origin.ts'

/** Whether an address belongs to the application itself. */
export function isApplicationUrl(url: string): boolean {
  return url === ORIGIN || url.startsWith(`${ORIGIN}/`)
}

/** Where a link out of the application may lead: the web and mail. Never a file or another program. */
export function isOutsideLink(url: string): boolean {
  try {
    return ['https:', 'http:', 'mailto:'].includes(new URL(url).protocol)
  } catch {
    return false
  }
}

/** The switches with which a browser engine is driven from outside (remote debugging). */
export const DRIVING_SWITCHES = ['remote-debugging-port', 'remote-debugging-pipe', 'remote-debugging-address']

/**
 * The installed application cannot be driven from outside. Only a run with a home of its own (an automated test)
 * or one from the project folder (development) can be.
 */
export function mayBeDriven(run: { packaged: boolean; testHome: string | null }): boolean {
  return !run.packaged || !!run.testHome
}

/**
 * The window shows the application and nothing else.
 *
 *   - It never navigates away: a link to the web opens in the person's browser, and a file dropped on the
 *     window is not opened in it.
 *   - It opens no further windows and embeds no other content. A page of the application that is asked for in a
 *     new window is shown in the one there is.
 *   - It is granted nothing a website could ask for (camera, microphone, location, notifications…). The two
 *     exceptions are what the application's own buttons do: writing to the clipboard (the copy buttons) and
 *     filling the screen (the full-screen view of a demonstration).
 *   - It reaches no network. The application's files and the assistant's endpoints come from the application's
 *     own protocol; the content security policy already says so to the page (static.ts), and here the browser
 *     engine is told the same, whatever a page says.
 */
/** Every address a window could load from outside the application. None of them is ever loaded. */
export const OUTSIDE_ADDRESSES = ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*', 'ftp://*/*', 'file:///*']

export interface LockDownOptions {
  /** What happens to a link that leads out of the application. */
  openOutside?: (url: string) => void
  /** What happens to a page of the application that was asked for in a new window (a ⌘-click on a link). */
  openInside?: (url: string) => void
  /** Whether a page may fill the screen. Not while an automated test runs beside somebody's work. */
  fullScreen?: boolean
}

/** Whether the application's own page is granted something a page has to ask for. */
export function isGranted(permission: string, url: string | undefined, fullScreen: boolean): boolean {
  if (originOf(url) !== ORIGIN) return false
  return permission === 'clipboard-sanitized-write' || (fullScreen && permission === 'fullscreen')
}

export function lockDown({ openOutside = (url) => void shell.openExternal(url), openInside, fullScreen = true }: LockDownOptions = {}): void {
  app.on('web-contents-created', (_event, contents) => {
    contents.setWindowOpenHandler(({ url }) => {
      // There is one window: a page of the application that was asked for in a new one is shown in this one.
      if (isApplicationUrl(url)) openInside?.(url)
      else if (isOutsideLink(url)) openOutside(url)
      return { action: 'deny' }
    })
    contents.on('will-navigate', (event, url) => {
      if (isApplicationUrl(url)) return
      event.preventDefault()
      if (isOutsideLink(url)) openOutside(url)
    })
    contents.on('will-attach-webview', (event) => event.preventDefault())
  })
  const allowed = (permission: string, url: string | undefined) => isGranted(permission, url, fullScreen)
  // The session exists once the application is ready; no window is created before that.
  void app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((contents, permission, callback) => callback(allowed(permission, contents.getURL())))
    session.defaultSession.setPermissionCheckHandler((contents, permission, requestingOrigin) => allowed(permission, requestingOrigin || contents?.getURL()))
    session.defaultSession.webRequest.onBeforeRequest({ urls: OUTSIDE_ADDRESSES }, (_details, callback) => callback({ cancel: true }))
  })
}

/** Scheme and host of an address. (`URL.origin` is "null" for a scheme that only this application knows.) */
function originOf(url: string | undefined): string | undefined {
  if (!url) return undefined
  try {
    const parsed = new URL(url)
    return `${parsed.protocol}//${parsed.host}`
  } catch {
    return undefined
  }
}
