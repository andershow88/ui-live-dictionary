import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Page } from '@playwright/test'
import { choose, CLIENT, expect, menuBar, open, ORIGIN, record, test, trackErrors, untilListening } from './fixtures.ts'

/*
 * What the window can reach, and what it cannot. Outside the window nothing happens during a test: links, folders,
 * saved files and menus are recorded by the application (desktop/test-hooks.ts) instead of being opened or shown.
 */

test.describe('the window has no access to the computer', () => {
  test('no Node, and the bridge has exactly the keys of its contract', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const facts = await page.evaluate(() => ({
      require: typeof require,
      process: typeof process,
      module: typeof module,
      exports: typeof exports,
      buffer: typeof Buffer,
      keys: Object.keys(window.uldDesktop!).sort(),
      settings: Object.keys(window.uldDesktop!.settings).sort(),
      platform: window.uldDesktop!.platform,
      frozen: Object.isFrozen(window.uldDesktop),
    }))
    expect(facts).toMatchObject({ require: 'undefined', process: 'undefined', module: 'undefined', exports: 'undefined', buffer: 'undefined', platform: 'mac' })
    expect(facts.keys).toEqual(['build', 'onCommand', 'onFullScreen', 'platform', 'requestGivenUp', 'setAppearance', 'settings'])
    expect(facts.settings).toEqual(['chooseKeyFile', 'chooseProjectFolder', 'clearKeyFile', 'clearProjectFolder', 'get', 'showRequestsFolder'])
  })

  test('the endpoints refuse a request without the application\'s header', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const answers = await page.evaluate(async (client) => {
      const status = async (path: string, headers?: Record<string, string>) => (await fetch(path, { headers })).status
      return {
        bare: await status('/api/assistant/status'),
        bareRequests: await status('/api/assistant/requests'),
        client: await status('/api/assistant/status', client),
        wrongClient: await status('/api/assistant/status', { 'x-assistant-client': 'somebody-else' }),
      }
    }, CLIENT)
    expect([403, 404]).toContain(answers.bare)
    expect([403, 404]).toContain(answers.bareRequests)
    expect(answers.client).toBe(200)
    expect([403, 404]).toContain(answers.wrongClient)
  })

  test('an address into the endpoints is not a page of the application', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const status = await page.evaluate(async () => (await fetch('/api/nothing-here')).status)
    expect(status).not.toBe(200)
  })
})

test.describe('the window leaves nothing to the web', () => {
  const anchors = (page: Page) =>
    page.evaluate(() => {
      const holder = document.createElement('div')
      holder.id = 'outside-links'
      holder.style.cssText = 'position:fixed;left:200px;bottom:20px;z-index:99999;background:white;padding:8px;display:flex;gap:16px'
      holder.innerHTML = '<a id="blank" href="https://example.com/blank" target="_blank">blank</a><a id="same" href="https://example.com/same">same</a><a id="mail" href="mailto:nobody@example.com">mail</a>'
      document.body.append(holder)
      ;(window as unknown as { __marker: string }).__marker = 'still here'
    })

  test('a link to the web opens nothing in the window and is recorded', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/about')
    await anchors(page)
    // Pressed from the page: Playwright's own click would wait for a navigation that the application cancels.
    for (const id of ['blank', 'same', 'mail']) await page.evaluate((anchor) => document.getElementById(anchor)!.click(), id)
    await expect.poll(async () => (await record(electronApp)).opened).toEqual(['https://example.com/blank', 'https://example.com/same', 'mailto:nobody@example.com'])
    expect(page.url()).toBe(`${ORIGIN}/about`)
    expect(await page.evaluate(() => (window as unknown as { __marker?: string }).__marker)).toBe('still here')
    expect(electronApp.windows()).toHaveLength(1)
    expect(await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(1)
  })

  test('window.open returns null and is recorded; assigning an address does not navigate', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/about')
    await page.evaluate(() => {
      ;(window as unknown as { __marker: string }).__marker = 'still here'
    })
    expect(await page.evaluate(() => window.open('https://example.com/popup'))).toBeNull()
    await expect.poll(async () => (await record(electronApp)).opened).toEqual(['https://example.com/popup'])

    // A file is never shown, and nothing is recorded for it: it is not a link out. The https address after it is
    // the sync point: when it has been recorded the file address has been dealt with before it.
    await page.evaluate(() => {
      location.href = 'file:///etc/hosts'
    })
    await page.evaluate(() => {
      location.href = 'https://example.com/assigned'
    })
    await expect.poll(async () => (await record(electronApp)).opened).toEqual(['https://example.com/popup', 'https://example.com/assigned'])
    expect(page.url()).toBe(`${ORIGIN}/about`)
    expect(await page.evaluate(() => (window as unknown as { __marker?: string }).__marker)).toBe('still here')
    expect(await page.evaluate(() => window.open('file:///etc/hosts'))).toBeNull()
    expect((await record(electronApp)).opened).toHaveLength(2)
  })

  test('the window reaches no network: the policy of the page refuses a request, and so does the application', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    // Every address here leads nowhere whatever happens (`.invalid` is a reserved name that never resolves): no
    // test reaches a server, also not when one of the two layers below fails.
    const outcome = await page.evaluate(async () => {
      const refused: string[] = []
      document.addEventListener('securitypolicyviolation', (event) => refused.push(`${event.effectiveDirective} ${event.blockedURI}`))
      const attempt = async (url: string) => fetch(url).then(() => 'reached', () => 'failed')
      const results = { https: await attempt('https://outside.invalid/a'), http: await attempt('http://outside.invalid/b'), socket: await new Promise((resolve) => {
        try {
          const socket = new WebSocket('wss://outside.invalid/c')
          socket.addEventListener('open', () => resolve('reached'))
          socket.addEventListener('error', () => resolve('failed'))
        } catch {
          resolve('failed')
        }
      }), file: await attempt('file:///etc/hosts') }
      return { results, refused }
    })
    expect(outcome.results).toEqual({ https: 'failed', http: 'failed', socket: 'failed', file: 'failed' })
    // First layer: the policy of the page stopped each of them before a request existed. (The address of a file
    // is not among them: `fetch` knows no such scheme, so there was nothing for the policy to stop.)
    expect(outcome.refused).toEqual(['connect-src https://outside.invalid/a', 'connect-src http://outside.invalid/b', 'connect-src wss://outside.invalid/c'])

    // Second layer, asked where there is no page and no policy: the application itself cancels a request to the
    // outside. "Blocked by client" is its own answer; a name that could not be resolved would read differently.
    const direct = await electronApp.evaluate(async ({ session }) => {
      const attempt = (url: string) => session.defaultSession.fetch(url).then(() => 'reached', (error: Error) => error.message)
      return { https: await attempt('https://outside.invalid/d'), http: await attempt('http://outside.invalid/e') }
    })
    expect(direct).toEqual({ https: 'net::ERR_BLOCKED_BY_CLIENT', http: 'net::ERR_BLOCKED_BY_CLIENT' })
  })

  test('nothing is granted but writing to the clipboard', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const states = await page.evaluate(async () => {
      const ask = async (name: string) => navigator.permissions.query({ name: name as PermissionName }).then((result) => result.state, () => 'unsupported')
      return {
        notifications: await ask('notifications'),
        geolocation: await ask('geolocation'),
        camera: await ask('camera'),
        microphone: await ask('microphone'),
        clipboardRead: await ask('clipboard-read'),
        clipboardWrite: await ask('clipboard-write'),
        position: await new Promise((resolve) => navigator.geolocation.getCurrentPosition(() => resolve('granted'), () => resolve('refused'))),
        media: await navigator.mediaDevices.getUserMedia({ video: true }).then(() => 'granted', () => 'refused'),
      }
    })
    expect(states).toEqual({ notifications: 'denied', geolocation: 'denied', camera: 'denied', microphone: 'denied', clipboardRead: 'denied', clipboardWrite: 'granted', position: 'refused', media: 'refused' })
  })

  test('a command-click on a pattern card shows the pattern in the same window', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/patterns')
    const card = page.locator('[data-pattern-card]').first()
    const href = await card.locator('a').first().getAttribute('href')
    expect(href).toMatch(/^\/patterns\/[\w-]+/)
    await card.locator('a').first().click({ modifiers: ['Meta'] })
    await expect(page).toHaveURL(`${ORIGIN}${href}`)
    await expect(page.locator('[data-stage-size="stage"]').first()).toBeVisible()
    expect(await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(1)
    expect(electronApp.windows()).toHaveLength(1)
    expect((await record(electronApp)).opened).toEqual([])
  })
})

for (const language of ['en', 'de'] as const) {
  test.describe(`context menu (${language})`, () => {
    const names = language === 'en' ? { copy: 'Copy', cut: 'Cut', paste: 'Paste', all: 'Select All' } : { copy: 'Kopieren', cut: 'Ausschneiden', paste: 'Einsetzen', all: 'Alles auswählen' }

    test('is recorded, never shown: selected text offers Copy, a text field the edit items, nothing offers none', async ({ desktop }) => {
      const { page, electronApp } = await desktop.launch({ settings: { language } })
      // The words of the menus are those of the application's language: wait until the menu bar has them.
      await expect.poll(() => menuBar(electronApp)).toContain(language === 'en' ? 'File' : 'Ablage')
      await open(page, '/about')
      // Nothing selected, nothing editable: no menu.
      await page.evaluate(() => getSelection()!.removeAllRanges())
      await page.locator('main').click({ button: 'right', position: { x: 4, y: 4 } })
      // Selected text.
      await page.evaluate(() => {
        const p = document.createElement('p')
        p.id = 'selected'
        p.textContent = 'Some words that are selected'
        document.querySelector('main')!.prepend(p)
        getSelection()!.selectAllChildren(p)
      })
      await page.locator('#selected').click({ button: 'right' })
      await expect.poll(async () => (await record(electronApp)).menus).toEqual([[names.copy]])

      // A text field.
      await open(page, '/assistant')
      const composer = page.locator('[data-composer] textarea')
      await expect(composer).toBeVisible()
      await composer.fill('words')
      await composer.click({ button: 'right' })
      await expect.poll(async () => (await record(electronApp)).menus).toEqual([[names.copy], [names.cut, names.copy, names.paste, names.all]])

      // Again on nothing: still the two that were recorded. A click on the page's empty area ends the sequence.
      await page.evaluate(() => getSelection()!.removeAllRanges())
      await page.locator('[data-composer]').evaluate((element) => element.blur?.())
      await page.locator('main').click({ button: 'right', position: { x: 2, y: 2 } })
      // The next command's round trip: a recorded menu would be there by now.
      await page.locator('#selected').count()
      expect((await record(electronApp)).menus).toHaveLength(2)
    })
  })
}

test.describe('files dropped on the window', () => {
  test('a dropped file never navigates the window, outside the assistant', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/patterns')
    const before = page.url()
    await page.evaluate(() => {
      const data = new DataTransfer()
      data.items.add(new File(['hello'], 'hello.txt', { type: 'text/plain' }))
      for (const type of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(type, { dataTransfer: data, bubbles: true, cancelable: true }))
    })
    // The same round trip as any other command; the address is unchanged.
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    expect(page.url()).toBe(before)
    expect(await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(1)
    expect((await record(electronApp)).opened).toEqual([])
  })
})

test.describe('links into the application', () => {
  const open_ = (app: import('@playwright/test').ElectronApplication, link: string) =>
    app.evaluate(({ app: application }, url) => application.emit('open-url', { preventDefault() {} }, url), link)

  test('a link to a pattern shows it with its query', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open_(electronApp, 'ui-live-dictionary://app/patterns/tooltip?speed=2')
    await expect(page).toHaveURL(`${ORIGIN}/patterns/tooltip?speed=2`)
    await expect(page.getByRole('heading', { level: 1, name: 'Tooltip' })).toBeVisible()
    expect(await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(1)
  })

  test('a link into the endpoints, to another host or to the web changes nothing', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/glossary')
    await untilListening(page, electronApp)
    await page.evaluate(() => {
      const seen: string[] = []
      ;(window as unknown as { __seen: string[] }).__seen = seen
      window.uldDesktop!.onCommand((command) => seen.push(command.type === 'navigate' ? command.path : command.type))
    })
    for (const link of ['ui-live-dictionary://app/api/assistant/status', 'ui-live-dictionary://other/patterns/tooltip', 'https://example.com/patterns/tooltip', 'ui-live-dictionary://app:8080/patterns/tooltip', 'not a link']) await open_(electronApp, link)
    // The last link is the sync point: when its command has arrived the earlier ones were dealt with.
    await open_(electronApp, 'ui-live-dictionary://app/learn')
    await expect.poll(() => page.evaluate(() => (window as unknown as { __seen: string[] }).__seen)).toEqual(['/learn'])
    await expect(page).toHaveURL(`${ORIGIN}/learn`)
    expect((await record(electronApp)).opened).toEqual([])
  })

  test('"Copy share link" in the inspector yields a link into the application', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await open(page, '/patterns/tooltip')
    // The test never writes the clipboard of the computer.
    await page.evaluate(() => {
      const copied: string[] = []
      ;(window as unknown as { __copied: string[] }).__copied = copied
      Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: async (text: string) => void copied.push(text) })
    })
    await page.getByRole('button', { name: 'Copy share link' }).click()
    await expect.poll(() => page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)).toHaveLength(1)
    const [link] = await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)
    expect(link).toMatch(/^ui-live-dictionary:\/\/app\/patterns\/tooltip(\?.*)?$/)
  })
})

test.describe('the key is out of reach', () => {
  /** A made-up key, put together at run time: never a real one. */
  const fakeKey = () => ['sk', 'ant', 'api03', 'x'.repeat(40)].join('-')

  test('a key chosen in the settings is configured, and appears nowhere in the window', async ({ desktop }) => {
    const key = fakeKey()
    const keyFile = path.join(desktop.home, 'keys', 'shared.env')
    await mkdir(path.dirname(keyFile), { recursive: true })
    await writeFile(keyFile, `# a made-up key for a test\nANTHROPIC_API_KEY=${key}\n`)
    // The real assistant (no scripted answers), still in a home of its own and without a key from the environment.
    // This test never presses "Test connection" and never sends a message: nothing here calls the API.
    const { page, electronApp } = await desktop.launch({ mock: false })
    const errors = trackErrors(page)
    const statusBefore = await page.evaluate(async (client) => (await fetch('/api/assistant/status', { headers: client })).json(), CLIENT)
    expect(statusBefore).toMatchObject({ ok: true, mock: false, key: { configured: false } })

    await open(page, '/settings')
    await choose(electronApp, keyFile)
    await page.locator('#ai').getByRole('button', { name: 'Choose…' }).first().click()
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'Shared key file chosen' })).toBeVisible()
    await expect(page.locator('#ai')).toContainText('~/keys/shared.env')

    const status = await page.evaluate(async (client) => (await fetch('/api/assistant/status', { headers: client })).json(), CLIENT)
    expect(status).toMatchObject({ ok: true, mock: false, key: { configured: true } })

    const [statusText, html, settings, storage] = await page.evaluate(async (client) => {
      const text = await (await fetch('/api/assistant/status', { headers: client })).text()
      const stored: Record<string, string | null> = {}
      for (let index = 0; index < localStorage.length; index += 1) stored[localStorage.key(index)!] = localStorage.getItem(localStorage.key(index)!)
      return [text, document.documentElement.outerHTML, JSON.stringify(await window.uldDesktop!.settings.get()), JSON.stringify(stored)]
    }, CLIENT)
    for (const [name, text] of Object.entries({ statusText, html, settings, storage })) {
      expect(text, name).not.toContain(key)
      expect(text, name).not.toContain('x'.repeat(20))
      // The settings page itself shows the shape of a key as a hint; only the other texts must have none.
      if (name !== 'html') expect(text, name).not.toMatch(/sk-ant-/)
    }
    // The settings name the place of the file, with the home folder shortened.
    expect(settings).toContain('~/keys/shared.env')
    expect(settings).not.toContain(desktop.home)
    expect(html).not.toContain(desktop.home)

    // The choice is kept beside the key file, inside the test's own home (never in the real configuration).
    const kept = JSON.parse(await readFile(path.join(desktop.home, '.config', 'ui-live-dictionary', 'desktop.json'), 'utf8')) as { envFile?: string }
    expect(kept.envFile).toBe(keyFile)
    expect(await readFile(path.join(desktop.home, '.config', 'ui-live-dictionary', 'desktop.json'), 'utf8')).not.toContain(key)
    expect(errors.filter((message) => !/Failed to load resource/.test(message))).toEqual([])
  })
})
