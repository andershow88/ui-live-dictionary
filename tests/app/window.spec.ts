import type { ElectronApplication, Page } from '@playwright/test'
import { expect, open, test } from './fixtures.ts'

/*
 * The window has no title bar: the system draws its buttons (60 × 14 px at x 18, y 17, so not in screenshots) over the
 * page's top left corner. The page makes room for them (src/index.css, Desktop application). These tests measure what
 * the page lays out, with the window made narrower and wider through the main process, and never enter real full screen.
 */

interface Box {
  x: number
  y: number
  width: number
  height: number
  region: string
  paddingLeft: number
  display: string
}

async function boxes(page: Page) {
  return page.evaluate(() => {
    const measure = (element: Element | null | undefined): Box | null => {
      if (!element) return null
      const rect = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height, region: style.getPropertyValue('-webkit-app-region'), paddingLeft: parseFloat(style.paddingLeft), display: style.display }
    }
    const bar = document.querySelector('[data-window-bar]')
    const inBar = [...(bar?.querySelectorAll('a, button, input, select, textarea, [role="button"], [role="link"]') ?? [])]
    return {
      strip: measure(document.querySelector('[data-window-strip]')),
      bar: measure(bar),
      first: measure(bar?.firstElementChild),
      controls: inBar.map((element) => ({ name: element.getAttribute('aria-label') ?? element.textContent ?? element.tagName, ...measure(element)! })),
      sidebar: document.querySelector('[data-app-shell]')?.getAttribute('data-sidebar') ?? null,
      fullScreen: document.documentElement.hasAttribute('data-window-fullscreen'),
      width: innerWidth,
    }
  })
}

/** Everything a person could press or type into that lies in the corner the window buttons cover (x 0..96, y 0..48). */
async function cornerHits(page: Page) {
  return page.evaluate(() => {
    const hits = new Set<string>()
    for (let x = 0; x < 96; x += 4) {
      for (let y = 0; y < 48; y += 4) {
        for (const element of document.elementsFromPoint(x, y)) {
          const hit = element.closest('a, button, input, select, textarea, summary, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"]):not([data-radix-focus-guard])')
          if (hit) hits.add(`${hit.tagName.toLowerCase()} ${hit.getAttribute('aria-label') ?? hit.textContent?.slice(0, 30) ?? ''}`)
        }
      }
    }
    return [...hits]
  })
}

const resize = (app: ElectronApplication, width: number, height: number) =>
  app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0].setContentSize(size.width, size.height), { width, height })

const fullScreen = (app: ElectronApplication, on: boolean) =>
  app.evaluate(({ BrowserWindow }, value) => BrowserWindow.getAllWindows()[0].webContents.send('uld:full-screen', value), on)

const regionOf = (page: Page, selector: string) => page.evaluate((s) => getComputedStyle(document.querySelector(s)!).getPropertyValue('-webkit-app-region'), selector)

for (const colorScheme of ['light', 'dark'] as const) {
  for (const language of ['en', 'de'] as const) {
    test(`the page makes room for the window buttons: ${colorScheme}, ${language}`, async ({ desktop }) => {
      const { page, electronApp } = await desktop.launch({ colorScheme, settings: { language, theme: 'system', sidebarCollapsed: false, sidebarBehavior: 'remember' } })
      const collapse = page.getByRole('button', { name: language === 'en' ? 'Collapse sidebar' : 'Seitenleiste einklappen' })
      const expand = page.getByRole('button', { name: language === 'en' ? 'Expand sidebar' : 'Seitenleiste ausklappen' })
      await open(page, '/patterns')
      await expect(page.locator('html')).toHaveAttribute('data-desktop', 'mac')

      await test.step('expanded sidebar', async () => {
        await expect.poll(async () => (await boxes(page)).sidebar).toBe('expanded')
        const { strip, bar, controls } = await boxes(page)
        expect(strip).toMatchObject({ x: 0, y: 0, region: 'drag' })
        expect(strip!.height).toBe(48)
        expect(strip!.width).toBeGreaterThanOrEqual(255)
        expect(bar).toMatchObject({ y: 0, height: 48, region: 'drag' })
        expect(bar!.x).toBeGreaterThanOrEqual(255)
        expect(controls.length).toBeGreaterThan(1)
        for (const control of controls) expect(control.region, control.name).toBe('no-drag')
        expect(await cornerHits(page)).toEqual([])
      })

      await test.step('collapsed sidebar', async () => {
        await collapse.click()
        await expect(expand).toBeVisible()
        await expect.poll(async () => (await boxes(page)).strip?.width).toBe(64)
        // The top bar's own padding moves its content to the right of the window buttons.
        await expect.poll(async () => (await boxes(page)).first?.x).toBeGreaterThanOrEqual(96)
        const { strip, bar, controls } = await boxes(page)
        expect(strip).toMatchObject({ x: 0, y: 0, height: 48, width: 64, region: 'drag' })
        expect(bar).toMatchObject({ y: 0, height: 48, region: 'drag' })
        for (const control of controls) {
          expect(control.region, control.name).toBe('no-drag')
          if (control.x < 96) expect(control.x, control.name).toBeGreaterThanOrEqual(96)
        }
        expect(await cornerHits(page)).toEqual([])
      })

      await test.step('a dialog takes the drag regions away and gives them back', async () => {
        await page.keyboard.press('Meta+k')
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        await expect.poll(() => regionOf(page, '[data-window-strip]')).toBe('no-drag')
        await expect.poll(() => regionOf(page, '[data-window-bar]')).toBe('no-drag')
        expect(await cornerHits(page)).toEqual([])
        await page.keyboard.press('Escape')
        await expect(dialog).toHaveCount(0)
        await expect.poll(() => regionOf(page, '[data-window-strip]')).toBe('drag')
        await expect.poll(() => regionOf(page, '[data-window-bar]')).toBe('drag')
      })

      await test.step('simulated full screen: laid out as in a browser', async () => {
        await fullScreen(electronApp, true)
        await expect(page.locator('html')).toHaveAttribute('data-window-fullscreen', '')
        await expect.poll(async () => (await boxes(page)).strip?.display).toBe('none')
        await expect.poll(async () => (await boxes(page)).bar?.paddingLeft).toBe(24)
        await expect.poll(async () => (await boxes(page)).first?.x).toBeLessThan(96)
        await fullScreen(electronApp, false)
        await expect(page.locator('html')).not.toHaveAttribute('data-window-fullscreen')
        await expect.poll(async () => (await boxes(page)).strip?.display).not.toBe('none')
        await expect.poll(async () => (await boxes(page)).first?.x).toBeGreaterThanOrEqual(96)
        expect(await cornerHits(page)).toEqual([])
      })

      await test.step('full screen with the sidebar expanded has the web layout too', async () => {
        await expand.click()
        await expect(collapse).toBeVisible()
        await expect.poll(async () => (await boxes(page)).strip?.width).toBeGreaterThanOrEqual(255)
        await fullScreen(electronApp, true)
        await expect.poll(async () => (await boxes(page)).strip?.display).toBe('none')
        await expect.poll(async () => (await boxes(page)).bar?.paddingLeft).toBe(24)
        await fullScreen(electronApp, false)
        await expect.poll(async () => (await boxes(page)).strip?.display).not.toBe('none')
      })

      await test.step('a window narrower than 768 px has no sidebar', async () => {
        await resize(electronApp, 700, 600)
        await expect.poll(async () => (await boxes(page)).sidebar).toBe('none')
        await expect(page.locator('aside')).toHaveCount(0)
        await expect.poll(async () => (await boxes(page)).first?.x).toBeGreaterThanOrEqual(96)
        const { bar, strip, controls } = await boxes(page)
        expect(strip).toBeNull()
        expect(bar).toMatchObject({ x: 0, y: 0, height: 48, region: 'drag' })
        expect(controls[0].x).toBeGreaterThanOrEqual(96)
        for (const control of controls) expect(control.region, control.name).toBe('no-drag')
        expect(await cornerHits(page)).toEqual([])
      })

      await test.step('the navigation drawer has a strip of its own', async () => {
        await page.getByRole('button', { name: language === 'en' ? 'Open navigation' : 'Navigation öffnen' }).click()
        const drawer = page.getByRole('dialog')
        await expect(drawer).toBeVisible()
        // The drawer slides in: wait until it rests.
        await expect.poll(() => drawer.locator('[data-window-strip]').boundingBox()).toMatchObject({ x: 0, y: 0, height: 48 })
        expect(await regionOf(page, '[role="dialog"] [data-window-strip]')).toBe('drag')
        expect(await cornerHits(page)).toEqual([])
        await page.keyboard.press('Escape')
        await expect(drawer).toHaveCount(0)
      })

      await test.step('the skip link is beside the window buttons when it is shown', async () => {
        const skip = page.locator('a[href="#main"]')
        await skip.focus()
        await expect(skip).toBeFocused()
        await expect.poll(async () => (await skip.boundingBox())?.width ?? 0).toBeGreaterThan(20)
        expect((await skip.boundingBox())!.x).toBeGreaterThanOrEqual(96)
        // Not shown, it is not in the corner either.
        await page.locator('main').focus()
        expect(await cornerHits(page)).toEqual([])
      })

      await test.step('a dialog in a small window starts below the window buttons', async () => {
        await resize(electronApp, 560, 400)
        await expect.poll(async () => (await boxes(page)).width).toBe(560)
        await page.keyboard.press('Meta+k')
        const dialog = page.getByRole('dialog')
        await expect(dialog).toBeVisible()
        await expect.poll(async () => (await dialog.boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(48)
        await page.keyboard.press('Escape')
        await expect(dialog).toHaveCount(0)
        await resize(electronApp, 1440, 900)
        await expect.poll(async () => (await boxes(page)).sidebar).toBe('expanded')
      })
    })
  }
}
