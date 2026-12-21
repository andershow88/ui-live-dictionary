// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

/** Electron as far as the rules of the window use it: what they register is kept, so a test can call it. */
const electron = vi.hoisted(() => {
  type Listener = (...args: never[]) => unknown
  const state = {
    created: [] as Listener[],
    ready: [] as Array<() => void>,
    request: null as Listener | null,
    check: null as Listener | null,
    blocked: null as { filter: { urls: string[] }; listener: Listener } | null,
    external: [] as string[],
  }
  return {
    state,
    module: {
      app: {
        on: (name: string, listener: Listener) => void (name === 'web-contents-created' && state.created.push(listener)),
        whenReady: () => ({ then: (run: () => void) => void state.ready.push(run) }),
      },
      session: {
        defaultSession: {
          setPermissionRequestHandler: (listener: Listener) => void (state.request = listener),
          setPermissionCheckHandler: (listener: Listener) => void (state.check = listener),
          webRequest: { onBeforeRequest: (filter: { urls: string[] }, listener: Listener) => void (state.blocked = { filter, listener }) },
        },
      },
      shell: { openExternal: (url: string) => (state.external.push(url), Promise.resolve()) },
    },
  }
})
vi.mock('electron', () => electron.module)

const { DRIVING_SWITCHES, OUTSIDE_ADDRESSES, isApplicationUrl, isGranted, isOutsideLink, lockDown, mayBeDriven } = await import('./security.ts')

const APP = 'ui-live-dictionary://app'

/** A page (web contents) as the rules see it: what they register is kept. */
function fakeContents() {
  const listeners = new Map<string, (...args: unknown[]) => void>()
  let opener: ((details: { url: string }) => { action: string }) | null = null
  return {
    contents: {
      setWindowOpenHandler: (handler: (details: { url: string }) => { action: string }) => void (opener = handler),
      on: (name: string, listener: (...args: unknown[]) => void) => void listeners.set(name, listener),
    },
    /** A new window is asked for (target="_blank", window.open, a ⌘-click). */
    open: (url: string) => opener!({ url }),
    /** The page is about to leave for an address. Returns whether that was prevented. */
    navigate: (url: string) => {
      const event = { prevented: false, preventDefault: () => void (event.prevented = true) }
      listeners.get('will-navigate')!(event, url)
      return event.prevented
    },
    attachWebview: () => {
      const event = { prevented: false, preventDefault: () => void (event.prevented = true) }
      listeners.get('will-attach-webview')!(event)
      return event.prevented
    },
  }
}

/** Applies the rules and hands back a page they apply to, with what was opened where. */
function locked(options: { fullScreen?: boolean; defaults?: boolean } = {}) {
  const outside: string[] = []
  const inside: string[] = []
  lockDown(options.defaults ? {} : { openOutside: (url) => void outside.push(url), openInside: (url) => void inside.push(url), fullScreen: options.fullScreen })
  const page = fakeContents()
  for (const listener of electron.state.created) (listener as unknown as (event: unknown, contents: unknown) => void)({}, page.contents)
  for (const run of electron.state.ready.splice(0)) run()
  return { page, outside, inside }
}

beforeEach(() => {
  electron.state.created.length = 0
  electron.state.ready.length = 0
  electron.state.external.length = 0
  electron.state.request = electron.state.check = electron.state.blocked = null
})

describe('driving the application from outside', () => {
  it('is not possible with the installed application', () => {
    expect(mayBeDriven({ packaged: true, testHome: null })).toBe(false)
    expect(mayBeDriven({ packaged: true, testHome: '' })).toBe(false)
  })

  it('is possible for an automated test, which has a home of its own, and in development', () => {
    expect(mayBeDriven({ packaged: true, testHome: '/tmp/uld-test' })).toBe(true)
    expect(mayBeDriven({ packaged: false, testHome: null })).toBe(true)
    expect(mayBeDriven({ packaged: false, testHome: '/tmp/uld-test' })).toBe(true)
  })

  it('names the switches of remote debugging', () => {
    expect(DRIVING_SWITCHES).toEqual(['remote-debugging-port', 'remote-debugging-pipe', 'remote-debugging-address'])
  })
})

describe('an address of the application', () => {
  it('is its own protocol and host', () => {
    for (const url of [APP, `${APP}/`, `${APP}/patterns/tooltip?speed=2#docs`, `${APP}/api/assistant/status`]) expect(isApplicationUrl(url), url).toBe(true)
  })

  it('is nothing that only looks like it', () => {
    for (const url of ['ui-live-dictionary://application/', 'ui-live-dictionary://app.example.com/', 'ui-live-dictionary://app@example.com/', 'ui-live-dictionary://app:8080/', 'ui-live-dictionary://other/', 'https://app/', 'https://example.com/?next=ui-live-dictionary://app/', `blob:${APP}/0b1c`, 'UI-LIVE-DICTIONARY://APP/', '', 'about:blank']) {
      expect(isApplicationUrl(url), url).toBe(false)
    }
  })
})

describe('a link out of the application', () => {
  it('may lead to the web and to mail', () => {
    for (const url of ['https://example.com/', 'http://example.com/a?b=c', 'mailto:someone@example.com', 'HTTPS://EXAMPLE.COM']) expect(isOutsideLink(url), url).toBe(true)
  })

  it('never leads to a file, a program or a script', () => {
    for (const url of ['file:///etc/hosts', 'javascript:alert(1)', 'data:text/html,<p>x', 'blob:https://example.com/1', 'ftp://example.com/', 'smb://server/share', 'x-apple.systempreferences:', 'vscode://file/x', 'tel:+491234', `${APP}/settings`, 'example.com', '/patterns', '', 'not an address']) {
      expect(isOutsideLink(url), url).toBe(false)
    }
  })
})

describe('what the page is granted', () => {
  it('may write to the clipboard and fill the screen, and nothing else', () => {
    for (const url of [`${APP}/`, `${APP}/patterns/tooltip`, APP]) {
      expect(isGranted('clipboard-sanitized-write', url, true)).toBe(true)
      expect(isGranted('fullscreen', url, true)).toBe(true)
      for (const permission of ['clipboard-read', 'media', 'geolocation', 'notifications', 'midi', 'midiSysex', 'pointerLock', 'openExternal', 'display-capture', 'mediaKeySystem', 'hid', 'serial', 'usb', 'fileSystem', 'idle-detection', 'window-management', 'storage-access', 'top-level-storage-access', 'speaker-selection', 'unknown', '']) {
        expect(isGranted(permission, url, true), permission).toBe(false)
      }
    }
  })

  it('does not fill the screen where that is switched off', () => {
    expect(isGranted('fullscreen', `${APP}/`, false)).toBe(false)
    expect(isGranted('clipboard-sanitized-write', `${APP}/`, false)).toBe(true)
  })

  it('grants nothing to anything but the application', () => {
    for (const url of ['https://example.com/', 'http://127.0.0.1:5317/', 'file:///Volumes/Disk/page.html', 'ui-live-dictionary://other/', 'ui-live-dictionary://app.example.com/', 'ui-live-dictionary://app:8080/', 'about:blank', 'null', 'not an address', '', undefined]) {
      for (const permission of ['clipboard-sanitized-write', 'fullscreen']) expect(isGranted(permission, url, true), `${permission} ${url}`).toBe(false)
    }
  })
})

describe('the rules of the window', () => {
  it('opens no second window: a page of the application is shown in the one there is', () => {
    const { page, inside, outside } = locked()
    expect(page.open(`${APP}/patterns/tooltip?speed=2`)).toEqual({ action: 'deny' })
    expect(inside).toEqual([`${APP}/patterns/tooltip?speed=2`])
    expect(outside).toEqual([])
  })

  it('hands a link to the web or to mail to the system instead of opening it', () => {
    const { page, inside, outside } = locked()
    expect(page.open('https://example.com/docs')).toEqual({ action: 'deny' })
    expect(page.open('mailto:someone@example.com')).toEqual({ action: 'deny' })
    expect(outside).toEqual(['https://example.com/docs', 'mailto:someone@example.com'])
    expect(inside).toEqual([])
  })

  it('opens nothing at all for any other address', () => {
    const { page, inside, outside } = locked()
    for (const url of ['file:///etc/hosts', 'javascript:alert(1)', 'data:text/html,<p>x', 'about:blank', 'smb://server/share', 'ui-live-dictionary://other/', '']) expect(page.open(url), url).toEqual({ action: 'deny' })
    expect(inside).toEqual([])
    expect(outside).toEqual([])
  })

  it('lets the page move between its own addresses', () => {
    const { page, outside } = locked()
    expect(page.navigate(`${APP}/settings`)).toBe(false)
    expect(page.navigate(`${APP}/`)).toBe(false)
    expect(outside).toEqual([])
  })

  it('never lets the window leave the application: a web address goes to the browser', () => {
    const { page, outside } = locked()
    expect(page.navigate('https://example.com/')).toBe(true)
    expect(outside).toEqual(['https://example.com/'])
  })

  it('does not open a file that was dropped on the window, in it or anywhere else', () => {
    const { page, outside } = locked()
    for (const url of ['file:///Volumes/Disk/picture.png', 'file:///etc/hosts', 'data:text/html,<p>x', 'ui-live-dictionary://other/']) expect(page.navigate(url), url).toBe(true)
    expect(outside).toEqual([])
  })

  it('embeds no other content', () => {
    expect(locked().page.attachWebview()).toBe(true)
  })

  it('answers what a page asks for by the same rule, for the page that asks', () => {
    locked()
    const request = electron.state.request as unknown as (contents: { getURL: () => string }, permission: string, callback: (granted: boolean) => void) => void
    const check = electron.state.check as unknown as (contents: { getURL: () => string } | null, permission: string, requestingOrigin: string) => boolean
    const asked = (url: string, permission: string) => {
      let granted: boolean | null = null
      request({ getURL: () => url }, permission, (value) => (granted = value))
      return granted
    }
    expect(asked(`${APP}/patterns`, 'clipboard-sanitized-write')).toBe(true)
    expect(asked(`${APP}/patterns`, 'fullscreen')).toBe(true)
    expect(asked(`${APP}/patterns`, 'notifications')).toBe(false)
    expect(asked(`${APP}/patterns`, 'media')).toBe(false)
    expect(asked('https://example.com/', 'clipboard-sanitized-write')).toBe(false)

    expect(check({ getURL: () => `${APP}/` }, 'clipboard-sanitized-write', `${APP}/`)).toBe(true)
    expect(check({ getURL: () => `${APP}/` }, 'geolocation', `${APP}/`)).toBe(false)
    // The origin that asks decides, not the page it is embedded in.
    expect(check({ getURL: () => `${APP}/` }, 'clipboard-sanitized-write', 'https://example.com')).toBe(false)
    // Without an origin the page itself is what asks; without a page nothing is granted.
    expect(check({ getURL: () => `${APP}/` }, 'clipboard-sanitized-write', '')).toBe(true)
    expect(check(null, 'clipboard-sanitized-write', '')).toBe(false)
  })

  it('does not let a page fill the screen where that is switched off', () => {
    locked({ fullScreen: false })
    const check = electron.state.check as unknown as (contents: { getURL: () => string } | null, permission: string, requestingOrigin: string) => boolean
    expect(check({ getURL: () => `${APP}/` }, 'fullscreen', `${APP}/`)).toBe(false)
    expect(check({ getURL: () => `${APP}/` }, 'clipboard-sanitized-write', `${APP}/`)).toBe(true)
  })

  it('cancels every request to an address outside the application', () => {
    locked()
    const blocked = electron.state.blocked!
    expect(blocked.filter.urls).toEqual(OUTSIDE_ADDRESSES)
    for (const scheme of ['http', 'https', 'ws', 'wss', 'ftp', 'file']) expect(OUTSIDE_ADDRESSES.some((pattern) => pattern.startsWith(`${scheme}:`)), scheme).toBe(true)
    // The application's own protocol is not among them.
    expect(OUTSIDE_ADDRESSES.some((pattern) => pattern.startsWith('ui-live-dictionary'))).toBe(false)
    let answer: unknown = null
    ;(blocked.listener as unknown as (details: unknown, callback: (response: unknown) => void) => void)({ url: 'https://example.com/' }, (response) => (answer = response))
    expect(answer).toEqual({ cancel: true })
  })

  it('by default opens a link in the person’s browser and fills the screen when asked', () => {
    const { page } = locked({ defaults: true })
    expect(page.open('https://example.com/')).toEqual({ action: 'deny' })
    expect(electron.state.external).toEqual(['https://example.com/'])
    // Without somebody to show it, a page of the application asked for in a new window is simply not opened.
    expect(page.open(`${APP}/settings`)).toEqual({ action: 'deny' })
    expect(electron.state.external).toEqual(['https://example.com/'])
    const check = electron.state.check as unknown as (contents: { getURL: () => string } | null, permission: string, requestingOrigin: string) => boolean
    expect(check({ getURL: () => `${APP}/` }, 'fullscreen', `${APP}/`)).toBe(true)
  })
})
