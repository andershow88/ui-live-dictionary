import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import type { ElectronApplication } from '@playwright/test'
import { LABELS, labelsFor, type AppLanguage, type LabelKey } from '../../desktop/labels.ts'
import { expect, open, test } from './fixtures.ts'

/*
 * The menu bar and the commands in it. A native menu is never popped up and accelerators are never relied on
 * (Playwright's keyboard does not reach the menu bar of macOS): items are read and clicked in the main process.
 */

const PRODUCT = 'UI Live Dictionary'

interface Item {
  label: string
  id: string
  role: string | undefined
  type: string
  accelerator: string | null
  enabled: boolean
  visible: boolean
  submenu?: Item[]
}

const tree = (app: ElectronApplication): Promise<Item[]> =>
  app.evaluate(({ Menu }) => {
    const walk = (menu: Electron.Menu): unknown[] =>
      menu.items.map((item) => ({
        label: item.label,
        id: item.id,
        role: item.role,
        type: item.type,
        accelerator: item.accelerator ? String(item.accelerator) : null,
        enabled: item.enabled,
        visible: item.visible,
        submenu: item.submenu ? walk(item.submenu) : undefined,
      }))
    return walk(Menu.getApplicationMenu()!) as never
  })

const flatten = (items: Item[]): Item[] => items.flatMap((item) => [item, ...(item.submenu ? flatten(item.submenu) : [])])
const topLevel = async (app: ElectronApplication) => (await tree(app)).map((item) => item.label)

/** Presses an item of the menu bar, as a click on it would (never a pop-up, never a shortcut). */
const press = (app: ElectronApplication, id: string) =>
  app.evaluate(({ Menu }, itemId) => {
    const item = Menu.getApplicationMenu()!.getMenuItemById(itemId)
    if (!item) throw new Error(`No menu item ${itemId}`)
    item.click()
  }, id)

const TOP: Record<AppLanguage, string[]> = {
  en: [PRODUCT, 'File', 'Edit', 'View', 'Go', 'Window', 'Help'],
  de: [PRODUCT, 'Ablage', 'Bearbeiten', 'Darstellung', 'Gehe zu', 'Fenster', 'Hilfe'],
}

/** The labels the menu bar uses (the keys of desktop/labels.ts that are not texts of dialogs or of the context menu). */
const MENU_KEYS: LabelKey[] = [
  'about', 'settings', 'services', 'hide', 'hideOthers', 'showAll', 'quit', 'file', 'closeWindow', 'edit', 'undo', 'redo', 'cut', 'copy', 'paste',
  'pasteAndMatchStyle', 'delete', 'selectAll', 'find', 'findOnPage', 'findNext', 'findPrevious', 'view', 'reload', 'actualSize', 'zoomIn', 'zoomOut',
  'fullScreen', 'go', 'back', 'forward', 'allPatterns', 'favorites', 'assistant', 'window', 'minimize', 'zoom', 'bringAllToFront', 'help', 'shortcuts',
]

const switchTo = (language: AppLanguage) => (language === 'de' ? 'Deutsch' : 'English')

test.describe('language and window colour', () => {
  test('the menu bar speaks the language of the application, with the words of desktop/labels.ts', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await expect.poll(() => topLevel(electronApp)).toEqual(TOP.en)

    await page.getByRole('group', { name: 'Language' }).getByRole('button', { name: switchTo('de') }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect.poll(() => topLevel(electronApp)).toEqual(TOP.de)

    const german = labelsFor('de', PRODUCT)
    // The first menu carries the application's name, whatever its label says.
    const menus = await tree(electronApp)
    const items = flatten([...(menus[0].submenu ?? []), ...menus.slice(1)]).filter((item) => item.type !== 'separator')
    const known = new Set((Object.keys(LABELS.de) as LabelKey[]).map((key) => german(key)))
    // Every label of the German menu is one of the labels file's German words…
    for (const item of items) expect(known.has(item.label), `"${item.label}" is not in desktop/labels.ts (de)`).toBe(true)
    // …and each of the words the menu uses is in it.
    const present = new Set(items.map((item) => item.label))
    for (const key of MENU_KEYS) expect(present.has(german(key)), `German "${german(key)}" (${key}) is missing from the menu`).toBe(true)
    // No English leftovers.
    const english = labelsFor('en', PRODUCT)
    for (const key of MENU_KEYS) if (english(key) !== german(key) && key !== 'file') expect(present.has(english(key)), `English "${english(key)}" in the German menu`).toBe(false)

    // And back.
    await page.getByRole('group', { name: 'Sprache' }).getByRole('button', { name: switchTo('en') }).click()
    await expect.poll(() => topLevel(electronApp)).toEqual(TOP.en)
    const english2 = flatten(await tree(electronApp)).filter((item) => item.type !== 'separator').map((item) => item.label)
    for (const key of MENU_KEYS) expect(english2, key).toContain(english(key))
  })

  test('the window colour follows the theme', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch({ colorScheme: 'light' })
    const background = () => electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBackgroundColor().toUpperCase())
    await expect.poll(background).toBe('#FFFFFF')

    await open(page, '/settings')
    const theme = page.getByRole('radiogroup', { name: 'Theme' })
    await theme.getByRole('radio', { name: 'Dark' }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect.poll(background).toBe('#0A0A0A')
    await theme.getByRole('radio', { name: 'Light' }).click()
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await expect.poll(background).toBe('#FFFFFF')

    // "System" follows the colour scheme of the computer, which a test emulates.
    await theme.getByRole('radio', { name: 'System' }).click()
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect.poll(background).toBe('#0A0A0A')
    await page.emulateMedia({ colorScheme: 'light' })
    await expect.poll(background).toBe('#FFFFFF')
  })

  test('a window that starts in the dark has the dark colour', async ({ desktop }) => {
    const { electronApp } = await desktop.launch({ colorScheme: 'dark' })
    await expect.poll(() => electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBackgroundColor().toUpperCase())).toBe('#0A0A0A')
  })

  test('language and theme are remembered, and the next start has the menu before the page says anything', async ({ desktop }) => {
    const first = await desktop.launch({ colorScheme: 'light' })
    await first.page.getByRole('group', { name: 'Language' }).getByRole('button', { name: 'Deutsch' }).click()
    await expect(first.page.locator('html')).toHaveAttribute('lang', 'de')
    await open(first.page, '/settings')
    await first.page.getByRole('radiogroup', { name: 'Erscheinungsbild' }).getByRole('radio', { name: 'Dunkel' }).click()
    const file = path.join(desktop.home, 'profile', 'window.json')
    await expect.poll(async () => JSON.parse(await readFile(file, 'utf8').catch(() => '{}')).appearance).toEqual({ language: 'de', theme: 'dark' })
    await first.quit()

    // The window's own colour scheme says light: what the next start shows comes from the file, not from the system.
    const app = await desktop.launchRaw({ colorScheme: 'light' })
    const atStart = await app.evaluate(async ({ app: application, Menu, BrowserWindow }) => {
      await application.whenReady()
      return { labels: Menu.getApplicationMenu()!.items.map((item) => item.label), background: BrowserWindow.getAllWindows()[0]?.getBackgroundColor().toUpperCase() ?? null }
    })
    expect(atStart.labels).toEqual(TOP.de)
    if (atStart.background) expect(atStart.background).toBe('#0A0A0A')
    await expect.poll(() => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.getBackgroundColor().toUpperCase())).toBe('#0A0A0A')
    const page = await app.firstWindow()
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('a file that names the language decides the first menu, whatever the page will say', async ({ desktop }) => {
    await mkdir(path.join(desktop.home, 'profile'), { recursive: true })
    await writeFile(path.join(desktop.home, 'profile', 'window.json'), JSON.stringify({ appearance: { language: 'de', theme: 'dark' } }))
    const app = await desktop.launchRaw({ colorScheme: 'light' })
    const labels = await app.evaluate(async ({ app: application, Menu }) => {
      await application.whenReady()
      return Menu.getApplicationMenu()!.items.map((item) => item.label)
    })
    expect(labels).toEqual(TOP.de)
  })
})

test.describe('commands of the menu bar', () => {
  test('each navigation item shows its page', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await press(electronApp, 'go-favorites')
    await expect(page).toHaveURL(/\/favorites$/)
    await expect(page.locator('main h1')).toHaveText('Favorites')
    await press(electronApp, 'go-assistant')
    await expect(page).toHaveURL(/\/assistant$/)
    await expect(page.locator('main h1')).toHaveText('What are you looking for?')
    await press(electronApp, 'go-patterns')
    await expect(page).toHaveURL(/\/patterns$/)
    await expect(page.locator('main h1')).toHaveText('All Patterns')
    await press(electronApp, 'settings')
    await expect(page).toHaveURL(/\/settings$/)
    await expect(page.locator('main h1')).toHaveText('Settings')
    await press(electronApp, 'about')
    await expect(page).toHaveURL(/\/about$/)
    await expect(page.locator('main h1')).toHaveText('About UI Live Dictionary')
    // One window throughout.
    expect(electronApp.windows()).toHaveLength(1)
  })

  test('the items speak German too, and the keyboard shortcuts dialog opens from the Help menu', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch({ settings: { language: 'de' } })
    await expect.poll(() => topLevel(electronApp)).toEqual(TOP.de)
    await press(electronApp, 'shortcuts')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Tastenkürzel')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await press(electronApp, 'go-favorites')
    await expect(page.locator('main h1')).toHaveText('Favoriten')
  })

  test('the keyboard shortcuts item opens the shortcuts dialog', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await press(electronApp, 'shortcuts')
    const dialog = page.getByRole('dialog', { name: /Keyboard shortcuts/i })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Open the command palette')
  })

  test('a navigation command closes the open command palette', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await page.keyboard.press('Meta+k')
    const palette = page.getByRole('dialog')
    await expect(palette).toBeVisible()
    await press(electronApp, 'go-favorites')
    await expect(palette).toHaveCount(0)
    await expect(page).toHaveURL(/\/favorites$/)
    await expect(page.locator('main h1')).toHaveText('Favorites')
  })

  test('Back and Forward are disabled at the start, enabled by navigating, and work', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    const state = () =>
      electronApp.evaluate(({ Menu }) => {
        const menu = Menu.getApplicationMenu()!
        return { back: menu.getMenuItemById('go-back')!.enabled, forward: menu.getMenuItemById('go-forward')!.enabled }
      })
    await expect.poll(state).toEqual({ back: false, forward: false })

    // Steps of the application's own history (links in the sidebar).
    const sidebar = page.getByRole('navigation', { name: 'Main navigation' })
    await sidebar.getByRole('link', { name: 'Glossary' }).click()
    await expect(page).toHaveURL(/\/glossary$/)
    await sidebar.getByRole('link', { name: 'Compare' }).click()
    await expect(page).toHaveURL(/\/compare$/)
    await expect.poll(state).toEqual({ back: true, forward: false })

    await press(electronApp, 'go-back')
    await expect(page).toHaveURL(/\/glossary$/)
    await expect.poll(state).toEqual({ back: true, forward: true })
    await press(electronApp, 'go-back')
    await expect(page).toHaveURL(/\/patterns$/)
    await expect.poll(state).toEqual({ back: false, forward: true })
    await press(electronApp, 'go-forward')
    await expect(page).toHaveURL(/\/glossary$/)
    await press(electronApp, 'go-forward')
    await expect(page).toHaveURL(/\/compare$/)
    await expect.poll(state).toEqual({ back: true, forward: false })
  })

  test('the menu claims no key the application answers itself, and the keys still work in the page', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    const accelerators = flatten(await tree(electronApp))
      .map((item) => item.accelerator)
      .filter((value): value is string => !!value)
      .map((value) => value.toLowerCase().replace(/cmdorctrl|commandorcontrol|command|cmd|meta|super/g, 'mod'))
    expect(accelerators.length).toBeGreaterThan(0)
    expect(accelerators).not.toContain('mod+k')
    expect(accelerators).not.toContain('mod+b')

    await page.keyboard.press('Meta+k')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)

    await expect(page.locator('[data-app-shell]')).toHaveAttribute('data-sidebar', 'expanded')
    await page.keyboard.press('Meta+b')
    await expect(page.locator('[data-app-shell]')).toHaveAttribute('data-sidebar', 'collapsed')
    await page.keyboard.press('Meta+b')
    await expect(page.locator('[data-app-shell]')).toHaveAttribute('data-sidebar', 'expanded')
  })
})

test.describe('zoom', () => {
  /** Presses a role item of the View menu with the window, as the system would. */
  const role = (app: ElectronApplication, name: string) =>
    app.evaluate(({ Menu, BrowserWindow }, wanted) => {
      const view = Menu.getApplicationMenu()!.items.find((item) => item.submenu?.items.some((entry) => String(entry.role).toLowerCase() === 'zoomin'))!
      const item = view.submenu!.items.find((entry) => String(entry.role).toLowerCase() === wanted.toLowerCase() && entry.visible)
      if (!item) throw new Error(`No ${wanted} item in the View menu`)
      const window = BrowserWindow.getAllWindows()[0]
      item.click(undefined, window, window.webContents)
    }, name)
  const factor = (app: ElectronApplication) => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.getZoomFactor())

  test('Zoom In and Zoom Out change the zoom, Actual Size resets it', async ({ desktop }) => {
    const { electronApp } = await desktop.launch()
    expect(await factor(electronApp)).toBe(1)
    await role(electronApp, 'zoomIn')
    await expect.poll(() => factor(electronApp)).toBeGreaterThan(1)
    const larger = await factor(electronApp)
    await role(electronApp, 'zoomIn')
    await expect.poll(() => factor(electronApp)).toBeGreaterThan(larger)
    await role(electronApp, 'resetZoom')
    await expect.poll(() => factor(electronApp)).toBe(1)
    await role(electronApp, 'zoomOut')
    await expect.poll(() => factor(electronApp)).toBeLessThan(1)
    await role(electronApp, 'resetZoom')
    await expect.poll(() => factor(electronApp)).toBe(1)
  })

  test('what the zoom is after a restart', async ({ desktop }) => {
    const first = await desktop.launch()
    await role(first.electronApp, 'zoomIn')
    await role(first.electronApp, 'zoomIn')
    await expect.poll(() => factor(first.electronApp)).toBeGreaterThan(1.1)
    const zoomed = await factor(first.electronApp)
    await first.quit()

    const second = await desktop.launch()
    const after = await factor(second.electronApp)
    test.info().annotations.push({ type: 'zoom', description: `before the restart ${zoomed}, after ${after}` })
    // Measured: the browser engine keeps the zoom of an address in the profile, so a restart keeps it.
    expect(after).toBeCloseTo(zoomed, 5)
    // Actual Size sets it back for the next start too.
    await role(second.electronApp, 'resetZoom')
    await expect.poll(() => factor(second.electronApp)).toBe(1)
  })
})
