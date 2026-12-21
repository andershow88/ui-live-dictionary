// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { SettingsService } from './settings.ts'

/** A message the application hears, and a question it answers. */
type Heard = (event: unknown, value?: unknown) => void
type Asked = (event: unknown) => Promise<unknown>

// The module under test registers its handlers with Electron: here they are kept, and called as Electron would.
const registered = vi.hoisted(() => ({ on: new Map<string, Heard>(), handle: new Map<string, Asked>() }))
vi.mock('electron', () => ({
  ipcMain: {
    on: (channel: string, listener: Heard) => void registered.on.set(channel, listener),
    handle: (channel: string, listener: Asked) => void registered.handle.set(channel, listener),
  },
  app: { on: () => undefined, whenReady: () => new Promise(() => undefined) },
  session: {},
  shell: {},
}))

const { FAILED, isOwnPage, parseRequestId, registerIpc } = await import('./ipc.ts')
const { CHANNEL } = await import('./channels.ts')

/** The application's window, and messages as its page and as others would send them. */
function around(settings: Partial<SettingsService> = {}) {
  const page = { url: 'ui-live-dictionary://app/assistant' }
  const contents = { mainFrame: page }
  const window = { isDestroyed: () => false, webContents: contents, isFullScreen: () => true }
  const givenUp: string[] = []
  const appearances: unknown[] = []
  registerIpc({
    window: () => window as never,
    appearance: (appearance) => void appearances.push(appearance),
    requestGivenUp: (id) => void givenUp.push(id),
    settings: settings as SettingsService,
  })
  return {
    givenUp,
    appearances,
    /** The top page of the window. What it shows can be changed. */
    page,
    fromPage: { sender: contents, senderFrame: page },
    /** A frame inside the page, showing the application's address. */
    fromFrame: { sender: contents, senderFrame: { url: 'ui-live-dictionary://app/assistant' } },
    /** Another window's page. */
    fromElsewhere: { sender: { mainFrame: page }, senderFrame: page },
  }
}

afterEach(() => {
  registered.on.clear()
  registered.handle.clear()
  vi.restoreAllMocks()
})

describe('a message to the application', () => {
  it('is heard from the top page of its own window, showing the application', () => {
    for (const url of ['ui-live-dictionary://app/', 'ui-live-dictionary://app/settings', 'ui-live-dictionary://app/patterns/tooltip?variant=rich#usage', 'ui-live-dictionary://app']) {
      expect(isOwnPage({ ownWindow: true, topFrame: true, url }), url).toBe(true)
    }
  })

  it('is ignored from another window', () => {
    expect(isOwnPage({ ownWindow: false, topFrame: true, url: 'ui-live-dictionary://app/' })).toBe(false)
  })

  it('is ignored from a frame inside the page', () => {
    expect(isOwnPage({ ownWindow: true, topFrame: false, url: 'ui-live-dictionary://app/' })).toBe(false)
  })

  it('is ignored from a page that is not the application', () => {
    for (const url of ['https://example.com/', 'http://127.0.0.1:5317/', 'file:///Volumes/Disk/page.html', 'data:text/html,<p>hello', 'about:blank', 'ui-live-dictionary://other/', 'ui-live-dictionary://app.example.com/', 'ui-live-dictionary://application/', 'blob:ui-live-dictionary://app/0b1c', '', undefined]) {
      expect(isOwnPage({ ownWindow: true, topFrame: true, url }), String(url)).toBe(false)
    }
  })
})

describe('what the window asks of the application', () => {
  it('is answered for its own page only', async () => {
    const { page, fromPage, fromFrame, fromElsewhere } = around()
    const state = registered.handle.get(CHANNEL.windowState)!
    expect(await state(fromPage)).toEqual({ fullScreen: true })
    await expect(state(fromFrame)).rejects.toThrow('Not allowed.')
    await expect(state(fromElsewhere)).rejects.toThrow('Not allowed.')
    // Should the window ever show something else, that page is not answered.
    page.url = 'https://example.com/'
    await expect(state(fromPage)).rejects.toThrow('Not allowed.')
  })

  it('hears the appearance from its own page, parsed', () => {
    const { appearances, fromPage, fromElsewhere } = around()
    const heard = registered.on.get(CHANNEL.appearance)!
    heard(fromElsewhere, { language: 'de', theme: 'dark' })
    heard(fromPage, { language: 'fr', theme: 'dark' })
    heard(fromPage, 'dark')
    expect(appearances).toEqual([])
    heard(fromPage, { language: 'de', theme: 'dark', more: 'ignored' })
    expect(appearances).toEqual([{ language: 'de', theme: 'dark' }])
  })

  it('fails without saying where: a path of the computer never reaches the window', async () => {
    // As the system reports a folder it could not make, or a file it could not write.
    const reason = "EACCES: permission denied, mkdir '/Volumes/Disk/private/pattern-requests'"
    const logged = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { fromPage } = around({
      showRequestsFolder: () => Promise.reject(new Error(reason)),
      clearKeyFile: () => {
        throw new Error(reason)
      },
    })
    for (const channel of [CHANNEL.showRequestsFolder, CHANNEL.clearKeyFile]) {
      const failure = await registered.handle.get(channel)!(fromPage).then(
        () => null,
        (error: unknown) => error,
      )
      expect(failure, channel).toBeInstanceOf(Error)
      expect((failure as Error).message, channel).toBe(FAILED)
      expect(String((failure as Error).stack), channel).not.toContain('/Volumes/')
    }
    // The reason is not lost: it is in the application's own log.
    expect(logged).toHaveBeenCalledTimes(2)
    expect(String(logged.mock.calls[0]?.[2])).toContain(reason)
  })

  it('hears which request to the assistant the page gave up, from its own page and well-formed only', () => {
    const { givenUp, fromPage, fromFrame, fromElsewhere } = around()
    const heard = registered.on.get(CHANNEL.requestGivenUp)!
    const name = '0b1c2d3e-0000-4000-8000-000000000000'
    heard(fromFrame, name)
    heard(fromElsewhere, name)
    expect(givenUp).toEqual([])
    for (const value of [undefined, null, 7, {}, [name], '', 'short', 'with space-0000', '../../0000-0000', `${name}\n`, 'x'.repeat(65)]) heard(fromPage, value)
    expect(givenUp).toEqual([])
    heard(fromPage, name)
    expect(givenUp).toEqual([name])
  })
})

describe('parseRequestId', () => {
  it('keeps a random id and nothing else', () => {
    expect(parseRequestId('0b1c2d3e-0000-4000-8000-000000000000')).toBe('0b1c2d3e-0000-4000-8000-000000000000')
    expect(parseRequestId('abcd1234')).toBe('abcd1234')
    for (const value of ['abc', '-abcd1234', 'abcd 1234', 'abcd/1234', 'abcd1234\n', 'x'.repeat(65), 12345678, null, undefined, {}]) expect(parseRequestId(value), String(value)).toBeNull()
  })
})
