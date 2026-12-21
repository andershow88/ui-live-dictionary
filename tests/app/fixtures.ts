import { spawn, type ChildProcess } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { _electron, expect, test as base, type ElectronApplication, type Page } from '@playwright/test'

/*
 * Launches the desktop application for a test. Every launch gets a home of its own (ULD_TEST_HOME): the application
 * uses it as HOME, as its profile (<home>/profile) and as its downloads folder (<home>/downloads), drops what the
 * environment says about access to the API, opens its window without taking the keyboard and parks it beyond the
 * edge of the screen.
 * The scripted assistant answers (ASSISTANT_MOCK=1) unless a test asks for the real mode, which still never sends
 * a request: see security.spec.ts.
 *
 * With ULD_APP=packaged the packaged variant for the tests is launched instead of `electron .` (npm run
 * app:test:packaged builds it first: release/test/…/UI Live Dictionary Test.app, which opens to a debugger and
 * starts only with a home of its own); with ULD_APP_EXECUTABLE any other executable of the application. The specs
 * are the same.
 */

export const ROOT = path.resolve(import.meta.dirname, '..', '..')
export const ORIGIN = 'ui-live-dictionary://app'
export const SETTINGS_KEY = 'ui-live-dictionary:settings'
export const CLIENT = { 'x-assistant-client': 'ui-live-dictionary' }
/** A 1 × 1 PNG. */
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')

/** The executable of the packaged variant for the tests (scripts/package-desktop.mjs --test). */
export const TEST_VARIANT = path.join(ROOT, 'release', 'test', 'mac-arm64', 'UI Live Dictionary Test.app', 'Contents', 'MacOS', 'UI Live Dictionary Test')
/** The packaged executable the specs run against, or null for `electron .` in the project folder. */
export const PACKAGED = process.env.ULD_APP_EXECUTABLE || (process.env.ULD_APP === 'packaged' ? TEST_VARIANT : null)

const logs = new WeakMap<ElectronApplication, string[]>()
const processes = new WeakMap<ElectronApplication, ChildProcess>()

/** Quits the application the way the person does; one that does not answer within a while is ended. */
async function quitApp(app: ElectronApplication) {
  const child = processes.get(app)
  if (!child) return
  const ended = new Promise<void>((resolve) => (child.exitCode !== null ? resolve() : child.once('exit', () => resolve())))
  await Promise.race([app.close().catch(() => undefined), new Promise((resolve) => setTimeout(resolve, 15_000))])
  const state = await Promise.race([ended.then(() => 'exited'), new Promise((resolve) => setTimeout(() => resolve('running'), 2_000))])
  if (state === 'running') child.kill('SIGKILL')
}

export interface LaunchOptions {
  /** The home of the application. Default: the one of this test (a restart with the same home keeps everything). */
  home?: string
  colorScheme?: 'light' | 'dark'
  /** Settings written into the application's own storage before the page starts (a page reload follows). */
  settings?: Record<string, unknown>
  /** false: the real assistant (still with a home of its own and without a key). Never send a request then. */
  mock?: boolean
  /** 'onscreen': the window stays in view (still without the keyboard focus). */
  window?: 'onscreen'
}

export interface Running {
  electronApp: ElectronApplication
  page: Page
  home: string
  /** Quits the application (the home stays). */
  quit: () => Promise<void>
}

export interface Desktop {
  /** The temporary home of this test. */
  home: string
  launch: (options?: LaunchOptions) => Promise<Running>
  /** Starts the application and returns at once, before its page has said anything (for what a start remembers). */
  launchRaw: (options?: LaunchOptions) => Promise<ElectronApplication>
  /** The command and the environment for a process of the same application (a second instance). */
  command: (home?: string) => { file: string; args: string[]; env: NodeJS.ProcessEnv }
}

function environment(home: string, options: LaunchOptions): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [name, value] of Object.entries(process.env)) if (value !== undefined) env[name] = value
  // Nothing of the person who runs the tests reaches the application: no access to the API in any form, no
  // setting of the assistant, no switch of these tests, and nothing that would turn the application into Node.
  for (const name of Object.keys(env)) if (/^(ANTHROPIC_|ASSISTANT_|ULD_)/.test(name) || name === 'ELECTRON_RUN_AS_NODE' || name === 'NODE_OPTIONS') delete env[name]
  // ULD_TEST_HOME is what the application goes by. HOME says the same in the words of the system: should the
  // application ever stop listening to the first, it still would not find the folders of whoever runs the tests.
  env.HOME = home
  env.ULD_TEST_HOME = home
  if (options.mock !== false) env.ASSISTANT_MOCK = '1'
  if (options.window === 'onscreen') env.ULD_TEST_WINDOW = 'onscreen'
  return env
}

/** Where the electron binary of the project is (what `require('electron')` returns in Node). */
function electronBinary(): string {
  return createRequire(import.meta.url)('electron') as string
}

export async function seed(page: Page, settings: Record<string, unknown>) {
  await page.evaluate(
    ({ key, state }) => localStorage.setItem(key, JSON.stringify({ state, version: 1 })),
    { key: SETTINGS_KEY, state: { language: 'en', previewAutoplay: 'off', ...settings } },
  )
  await page.reload()
}

export const test = base.extend<{ desktop: Desktop }>({
  // Playwright reads the fixtures a fixture needs from its first argument: it has to be a destructuring pattern.
  // eslint-disable-next-line no-empty-pattern
  desktop: async ({}, use) => {
    const home = await mkdtemp(path.join(os.tmpdir(), 'uld-app-test-'))
    const running: Running[] = []
    const desktop: Desktop = {
      home,
      async launchRaw(options = {}) {
        const electronApp = await _electron.launch({
          // --user-data-dir names the profile once more, in the words of the browser engine (see `environment`).
          ...(PACKAGED ? { executablePath: PACKAGED, args: [`--user-data-dir=${path.join(options.home ?? home, 'profile')}`] } : { args: ['.', `--user-data-dir=${path.join(options.home ?? home, 'profile')}`], cwd: ROOT }),
          env: environment(options.home ?? home, options),
          colorScheme: options.colorScheme ?? 'light',
          timeout: 30_000,
        })
        // What the process says on its own is kept, to be shown when a start fails.
        const said: string[] = []
        electronApp.process().stdout?.on('data', (chunk: Buffer) => said.push(String(chunk)))
        electronApp.process().stderr?.on('data', (chunk: Buffer) => said.push(String(chunk)))
        logs.set(electronApp, said)
        processes.set(electronApp, electronApp.process())
        running.push({ electronApp, page: undefined as unknown as Page, home: options.home ?? home, quit: () => quitApp(electronApp) })
        return electronApp
      },
      async launch(options = {}) {
        const useHome = options.home ?? home
        const electronApp = await desktop.launchRaw(options)
        const page = await electronApp.firstWindow().catch((error: Error) => {
          throw new Error(`${error.message}\nThe process said:\n${(logs.get(electronApp) ?? []).join('').slice(-3000)}`)
        })
        await page.waitForLoadState('domcontentloaded')
        // The first start of a home has nothing stored: write the settings of the test, then show the page again.
        const hadSettings = await page.evaluate((key) => localStorage.getItem(key) !== null, SETTINGS_KEY)
        if (options.settings || !hadSettings) await seed(page, options.settings ?? {})
        await expect(page.locator('[data-app-shell]')).toBeVisible()
        const handle: Running = {
          electronApp,
          page,
          home: useHome,
          quit: () => quitApp(electronApp),
        }
        running[running.findIndex((entry) => entry.electronApp === electronApp)] = handle
        return handle
      },
      command(useHome = home) {
        const env = environment(useHome, {})
        const profile = `--user-data-dir=${path.join(useHome, 'profile')}`
        return PACKAGED ? { file: PACKAGED, args: [profile], env } : { file: electronBinary(), args: [ROOT, profile], env }
      },
    }
    try {
      await use(desktop)
    } finally {
      await Promise.all(running.map((handle) => handle.quit()))
      await rm(home, { recursive: true, force: true })
    }
  },
})

export { expect }

/** Starts a process of the application without Playwright (a second instance). */
export function spawnApp(command: { file: string; args: string[]; env: NodeJS.ProcessEnv }): ChildProcess {
  return spawn(command.file, command.args, { cwd: ROOT, env: command.env, stdio: 'ignore' })
}

/** Shows a page of the application: `open(page, '/patterns/tooltip')`. */
export async function open(page: Page, route = '/') {
  await page.goto(`${ORIGIN}${route}`)
  await expect(page.locator('[data-app-shell]')).toBeVisible()
}

export function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    const text = message.text()
    if (/clipboard/i.test(text)) return
    errors.push(`console: ${text}`)
  })
  return errors
}

/** The main process's record of what happened outside the window (desktop/test-hooks.ts). */
export interface OutsideRecord {
  opened: string[]
  revealed: string[]
  saved: Array<{ suggested: string; file: string | null }>
  menus: string[][]
  messages: string[]
}
export const record = (app: ElectronApplication) =>
  app.evaluate(() => {
    const hooks = (globalThis as unknown as { __uldTest: OutsideRecord }).__uldTest
    return { opened: [...hooks.opened], revealed: [...hooks.revealed], saved: hooks.saved.map((entry) => ({ ...entry })), menus: hooks.menus.map((menu) => [...menu]), messages: [...hooks.messages] }
  })

/** Gives the answers of the next dialogs that ask for a file or a folder: a path, or null for "cancelled". */
export const choose = (app: ElectronApplication, ...answers: Array<string | null>) =>
  app.evaluate((_electron, list) => {
    ;(globalThis as unknown as { __uldTest: { choices: Array<string | null> } }).__uldTest.choices.push(...list)
  }, answers)


/** Presses an item of the menu bar by its id, as a click on it would (never a pop-up, never a shortcut). */
export const pressMenu = (app: ElectronApplication, id: string) =>
  app.evaluate(({ Menu }, itemId) => {
    const item = Menu.getApplicationMenu()!.getMenuItemById(itemId)
    if (!item) throw new Error(`No menu item ${itemId}`)
    item.click()
  }, id)

/** The labels of the menu bar's top level, once it exists. */
export const menuBar = (app: ElectronApplication) => app.evaluate(({ Menu }) => Menu.getApplicationMenu()?.items.map((item) => item.label) ?? [])

/**
 * Waits until the application in the page listens for the menu's commands (it is loaded a moment after the shell).
 * A command that arrives earlier is kept for it only while nobody else listens.
 */
export async function untilListening(page: Page, app: ElectronApplication) {
  await pressMenu(app, 'find')
  const bar = page.getByRole('search', { name: /Find on this page|Auf dieser Seite suchen/ })
  await expect(bar).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(bar).toHaveCount(0)
}
