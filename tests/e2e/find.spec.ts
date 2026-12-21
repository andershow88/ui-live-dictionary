import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { seedSettings, stage, trackErrors, unfold } from './helpers.ts'

/*
 * Find on this page (src/features/find). The bar exists in the desktop application only; the tests stand in for it
 * with `window.uldDesktop` before the page loads and send the menu's commands through `onCommand`. The matches are
 * read back from the CSS Custom Highlight registry, which is what a person sees coloured.
 */

type Command = { type: 'find' } | { type: 'find-next' } | { type: 'find-previous' }

/**
 * The stand-in for the desktop application: the commands of the menu bar arrive through `window.__command`.
 * As with the application's own bridge (desktop/preload.ts), a command that arrives before the application
 * listens waits for it: the part that listens is loaded after the page is shown.
 */
async function desktop(page: Page) {
  await page.addInitScript(() => {
    const settings = { keyFile: null, projectFolder: null, requestsFolder: '~/requests', test: true }
    const listeners = new Set<(command: unknown) => void>()
    const waiting: unknown[] = []
    ;(window as any).__command = (command: unknown) => {
      if (listeners.size === 0) {
        if (waiting.length < 20) waiting.push(command)
        return
      }
      for (const listener of listeners) listener(command)
    }
    ;(window as any).uldDesktop = {
      platform: 'mac',
      build: null,
      setAppearance() {},
      onCommand(listener: (command: unknown) => void) {
        listeners.add(listener)
        for (const command of waiting.splice(0)) listener(command)
        return () => void listeners.delete(listener)
      },
      onFullScreen() {
        return () => {}
      },
      requestGivenUp() {},
      settings: {
        get: async () => settings,
        chooseKeyFile: async () => ({ status: 'cancelled' }),
        clearKeyFile: async () => settings,
        chooseProjectFolder: async () => ({ status: 'cancelled' }),
        clearProjectFolder: async () => settings,
        showRequestsFolder: async () => {},
      },
    }
  })
}

const send = (page: Page, command: Command) => page.evaluate((c) => (window as any).__command(c), command)

const bar = (page: Page) => page.getByRole('search', { name: /Find on this page|Auf dieser Seite suchen/ })
const field = (page: Page) => bar(page).getByRole('textbox')
const position = (page: Page) => bar(page).locator('span[aria-hidden="true"]').first()

/** What is coloured: the number of matches, the number of current matches and the text of the current one. */
const highlighted = (page: Page) =>
  page.evaluate(() => {
    const all = CSS.highlights.get('uld-find')
    const current = CSS.highlights.get('uld-find-current')
    return { all: all ? all.size : 0, current: current ? current.size : 0, text: current ? [...current][0].toString() : '', registry: CSS.highlights.size }
  })

async function open(page: Page, query?: string) {
  await send(page, { type: 'find' })
  await expect(field(page)).toBeFocused()
  if (query !== undefined) await field(page).fill(query)
}

/** Total of "3 of 17". */
async function total(page: Page, pattern = /^\d+ of (\d+)$/) {
  await expect(position(page)).toHaveText(pattern)
  return Number((await position(page).innerText()).match(/(\d+)$/)![1])
}

/** Opens a page with the desktop stand-in and the settings; skips where the engine has no highlight API. */
async function visit(page: Page, url: string, settings: Record<string, unknown> = {}) {
  await seedSettings(page, { previewAutoplay: 'off', language: 'en', ...settings })
  await desktop(page)
  await page.goto(url)
  // The highlight API is the foundation of the feature; an engine without it cannot show these tests anything.
  const supported = await page.evaluate(() => typeof Highlight !== 'undefined' && typeof CSS !== 'undefined' && 'highlights' in CSS)
  test.skip(!supported, `${test.info().project.name} has no CSS Custom Highlight API, which the find bar needs`)
}

test.describe('find on this page', () => {
  test('opens from the menu command, counts and steps through the matches on a pattern page', async ({ page }) => {
    const errors = trackErrors(page)
    await visit(page, '/patterns/avatar-stack')
    await expect(stage(page).locator('[data-demo-root]')).toBeVisible()
    await expect(bar(page)).toHaveCount(0)
    await open(page, 'avatar')
    const count = await total(page)
    expect(count).toBeGreaterThan(1)
    await expect(position(page)).toHaveText(`1 of ${count}`)
    expect(await highlighted(page)).toMatchObject({ all: count, current: 1 })

    await field(page).press('Enter')
    await expect(position(page)).toHaveText(`2 of ${count}`)
    await field(page).press('Shift+Enter')
    await expect(position(page)).toHaveText(`1 of ${count}`)
    await field(page).press('Shift+Enter')
    await expect(position(page)).toHaveText(`${count} of ${count}`)
    await bar(page).getByRole('button', { name: 'Next match' }).click()
    await expect(position(page)).toHaveText(`1 of ${count}`)
    await bar(page).getByRole('button', { name: 'Previous match' }).click()
    await expect(position(page)).toHaveText(`${count} of ${count}`)
    expect((await highlighted(page)).text.toLowerCase()).toBe('avatar')

    // The current match comes onto the screen (the page scrolls to it smoothly, so it is there after a moment).
    await expect
      .poll(() =>
        page.evaluate(() => {
          const [range] = [...CSS.highlights.get('uld-find-current')!] as Range[]
          const box = range.getBoundingClientRect()
          return box.bottom > 0 && box.top < window.innerHeight
        }),
      )
      .toBe(true)
    expect(errors).toEqual([])
  })

  test('counts and steps in the library, and the commands next and previous reuse the last query', async ({ page }) => {
    await visit(page, '/patterns')
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    await open(page, 'accordion')
    const count = await total(page)
    expect(count).toBeGreaterThan(0)
    expect(await highlighted(page)).toMatchObject({ all: count, current: 1 })

    await page.keyboard.press('Escape')
    await expect(bar(page)).toHaveCount(0)
    expect((await highlighted(page)).registry).toBe(0)

    await send(page, { type: 'find-next' })
    await expect(field(page)).toBeFocused()
    await expect(field(page)).toHaveValue('accordion')
    await expect(position(page)).toHaveText(`1 of ${count}`)
    if (count > 1) {
      await send(page, { type: 'find-next' })
      await expect(position(page)).toHaveText(`2 of ${count}`)
      await send(page, { type: 'find-previous' })
      await expect(position(page)).toHaveText(`1 of ${count}`)
    }
  })

  test('a match across inline elements is found, a match across paragraphs is not', async ({ page }) => {
    await visit(page, '/about')
    await page.locator('#main').evaluate((main) => {
      const holder = document.createElement('div')
      holder.innerHTML = '<p>Zebra<b>fish</b> swim</p><p>Quokka</p><p>wallaby</p>'
      main.append(holder)
    })
    await open(page, 'zebrafish')
    await expect(position(page)).toHaveText('1 of 1')
    expect((await highlighted(page)).text).toBe('Zebrafish')
    await field(page).fill('quokkawallaby')
    await expect(position(page)).toHaveText('No results')
    await field(page).fill('quokka wallaby')
    await expect(position(page)).toHaveText('No results')
  })

  test('does not search what nobody sees, nor the bar itself', async ({ page }) => {
    await visit(page, '/about')
    await page.locator('#main').evaluate((main) => {
      const holder = document.createElement('div')
      holder.innerHTML =
        '<p style="display:none">Ocelot hidden</p><p hidden>Ocelot attribute</p><p style="visibility:hidden">Ocelot invisible</p><p class="sr-only">Ocelot screen reader</p><details><summary>Closed</summary><p>Ocelot closed</p></details><p aria-hidden="true">Ocelot aria</p><p>Ocelot shown</p>'
      main.append(holder)
    })
    await open(page, 'ocelot')
    // Only the visible text and the aria-hidden one, which sighted people see.
    await expect(position(page)).toHaveText('1 of 2')
    await field(page).fill('find on this page')
    await expect(position(page)).toHaveText('No results')
  })

  test('does not count what is shown for a moment only: a tooltip of its own buttons, and a notice', async ({ page }) => {
    await visit(page, '/settings')
    await expect(page.getByRole('button', { name: 'Import complete backup' })).toBeVisible()
    /** A change of the page that the bar follows: what it counts afterwards is what it finds on the page now. */
    const add = (text: string) =>
      page.locator('#main').evaluate((main, content) => {
        main.append(Object.assign(document.createElement('p'), { textContent: content }))
      }, text)

    // The tooltip of a button of the bar says "Previous match". It is rendered outside the bar.
    await open(page, 'previous match')
    await expect(position(page)).toHaveText('No results')
    await bar(page).getByRole('button', { name: 'Previous match' }).hover()
    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toContainText('Previous match')
    expect(await tooltip.evaluate((element) => element.closest('[role="search"]') === null)).toBe(true)
    await add('The previous match of the page.')
    // The bar has counted again once the page's own text is coloured. It is the only match: the tooltip, which
    // is still shown, is none.
    await expect.poll(() => highlighted(page)).toMatchObject({ all: 1, current: 1, text: 'previous match' })
    await expect(position(page)).toHaveText('1 of 1')
    await expect(tooltip).toContainText('Previous match')

    // A notice: a file that is not a backup is refused with one.
    await field(page).fill('import failed')
    await expect(position(page)).toHaveText('No results')
    const chooser = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Import complete backup' }).click()
    await (await chooser).setFiles({ name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":"world"}') })
    const notice = page.locator('[data-sonner-toast]').filter({ hasText: 'Import failed' })
    await expect(notice).toBeVisible()
    // A notice stays for as long as the pointer rests on it: it is there while the bar counts again.
    await notice.hover()
    // Counted here, the notice would be a match by now, and the first of two after the next line.
    await expect(position(page)).toHaveText('No results')
    await add('An import failed on the page.')
    await expect.poll(() => highlighted(page)).toMatchObject({ all: 1, current: 1, text: 'import failed' })
    await expect(position(page)).toHaveText('1 of 1')
    await expect(notice).toBeVisible()
  })

  test('a change the page makes on its own never scrolls it; a step shows the match', async ({ page }) => {
    await visit(page, '/patterns')
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    const main = page.locator('#main')
    const scrolled = () => main.evaluate((element) => Math.round(element.scrollTop))
    const inView = () =>
      page.evaluate(() => {
        const [range] = [...CSS.highlights.get('uld-find-current')!] as Range[]
        const box = range.getBoundingClientRect()
        return box.bottom > 0 && box.top < window.innerHeight
      })

    await open(page, 'quokkawallaby')
    await expect(position(page)).toHaveText('No results')
    expect(await scrolled()).toBe(0)
    // A match turns up far below, without the person doing anything.
    await main.evaluate((element) => {
      element.append(Object.assign(document.createElement('p'), { textContent: 'A quokkawallaby at the end of the page.' }))
    })
    await expect(position(page)).toHaveText('1 of 1')
    expect(await highlighted(page)).toMatchObject({ all: 1, current: 1 })
    expect(await scrolled()).toBe(0)
    expect(await inView()).toBe(false)

    // Enter is the person's own step: it shows the match, also the only one there is.
    await field(page).press('Enter')
    await expect(position(page)).toHaveText('1 of 1')
    await expect.poll(inView).toBe(true)
    expect(await scrolled()).toBeGreaterThan(0)
  })

  test('says "No results" and colours nothing', async ({ page }) => {
    await visit(page, '/patterns')
    await open(page, 'qqqzzzxxyy')
    await expect(position(page)).toHaveText('No results')
    expect((await highlighted(page)).registry).toBe(0)
    await expect(bar(page).getByRole('status')).toHaveText('No results')
  })

  test('Escape closes the bar, removes the highlights and gives the focus back', async ({ page }) => {
    await visit(page, '/patterns/avatar-stack')
    const play = page.getByTestId('primary-play')
    await expect(play).toBeVisible()
    await play.focus()
    await open(page, 'avatar')
    await total(page)
    await page.keyboard.press('Escape')
    await expect(bar(page)).toHaveCount(0)
    expect((await highlighted(page)).registry).toBe(0)
    await expect(play).toBeFocused()
  })

  test('opening with text selected pre-fills the field; opening again selects its text', async ({ page }) => {
    await visit(page, '/about')
    await page.locator('#main').evaluate((main) => {
      const p = document.createElement('p')
      p.id = 'chosen'
      p.textContent = 'Narwhal tusk'
      main.append(p)
      getSelection()!.selectAllChildren(p)
    })
    await send(page, { type: 'find' })
    await expect(field(page)).toHaveValue('Narwhal tusk')
    await field(page).press('End')
    await send(page, { type: 'find' })
    await expect(field(page)).toBeFocused()
    expect(await field(page).evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd])).toEqual([0, 'Narwhal tusk'.length])
  })

  test('the results follow the page when the route changes', async ({ page }) => {
    await visit(page, '/patterns/avatar-stack')
    await expect(stage(page).locator('[data-demo-root]')).toBeVisible()
    await open(page, 'accordion')
    await page.getByRole('link', { name: 'All Patterns' }).first().click()
    await expect(page).toHaveURL(/\/patterns$/)
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    // The library lists the pattern called Accordion; the bar counts it without being asked again.
    await expect(position(page)).toHaveText(/^\d+ of \d+$/)
    const count = await total(page)
    expect(await highlighted(page)).toMatchObject({ all: count, current: 1 })
    await expect(field(page)).toHaveValue('accordion')
  })

  test.describe('while a demonstration plays', () => {
    test.describe.configure({ timeout: 150_000 })

    test('the demonstration keeps its Escape to itself and the field keeps the focus', async ({ page }) => {
      const errors = trackErrors(page)
      await visit(page, '/patterns/avatar-stack')
      const canvas = stage(page)
      await expect(canvas.locator('[data-demo-root]')).toBeVisible()
      await page.getByTestId('primary-play').click()
      await expect(canvas).toHaveAttribute('data-status', 'playing')
      // The demonstration's own text is part of the search.
      await open(page, 'avatar')
      await total(page)
      await field(page).fill('avatar stack')
      await field(page).pressSequentially(' ')
      await expect(field(page)).toBeFocused()
      // This demonstration presses Escape in its script; the bar stays open and the field stays focused.
      await expect(canvas).toHaveAttribute('data-status', 'finished', { timeout: 120_000 })
      await expect(bar(page)).toBeVisible()
      await expect(field(page)).toBeFocused()
      await field(page).pressSequentially('x')
      await expect(field(page)).toHaveValue('avatar stack x')
      expect(await canvas.locator('[data-script-miss]').count()).toBe(0)
      expect(errors).toEqual([])
    })
  })

  test('speaks German', async ({ page }) => {
    await visit(page, '/patterns', { language: 'de' })
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    await send(page, { type: 'find' })
    await expect(bar(page)).toHaveAttribute('aria-label', 'Auf dieser Seite suchen')
    await expect(field(page)).toHaveAccessibleName('Auf dieser Seite suchen')
    await field(page).fill('pattern')
    await expect(position(page)).toHaveText(/^\d+ von \d+$/)
    await expect(bar(page).getByRole('button', { name: 'Nächster Treffer' })).toBeVisible()
    await expect(bar(page).getByRole('button', { name: 'Vorheriger Treffer' })).toBeVisible()
    await expect(bar(page).getByRole('button', { name: 'Suchleiste schließen' })).toBeVisible()
    await field(page).fill('qqqzzzxxyy')
    await expect(position(page)).toHaveText('Keine Treffer')
  })

  test('tab order is field, previous, next, close', async ({ page, browserName }) => {
    await visit(page, '/patterns')
    await open(page, 'accordion')
    await total(page)
    // macOS WebKit only tabs to buttons with Option+Tab unless the user changed the system setting (as in a11y.spec.ts).
    const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
    await page.keyboard.press(tab)
    await expect(bar(page).getByRole('button', { name: 'Previous match' })).toBeFocused()
    await page.keyboard.press(tab)
    await expect(bar(page).getByRole('button', { name: 'Next match' })).toBeFocused()
    await page.keyboard.press(tab)
    await expect(bar(page).getByRole('button', { name: 'Close find bar' })).toBeFocused()
  })
})

for (const theme of ['light', 'dark'] as const) {
  test(`axe: the open find bar (${theme})`, async ({ page }) => {
    await visit(page, '/patterns', { theme })
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    await open(page, 'accordion')
    await total(page)
    // The bar has settled once it has announced the position it shows (it does so after the position stood still).
    await expect(bar(page).getByRole('status')).toHaveText(/^\d+ of \d+$/)
    // The whole page, not only its first screen: axe leaves out what a scrolling area hides (`unfold`).
    const fold = await unfold(page)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    await fold()
    const violations = results.violations.map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`)
    expect(violations).toEqual([])
    // The bar was open for all of the audit.
    await expect(bar(page).getByRole('status')).toHaveText(/^\d+ of \d+$/)
  })

  test(`axe: the find bar with nothing found (${theme})`, async ({ page }) => {
    await visit(page, '/patterns', { theme })
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    await open(page, 'zzzqqq')
    await expect(position(page)).toHaveText('No results')
    await expect(bar(page).getByRole('status')).toHaveText('No results')
    const fold = await unfold(page)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    await fold()
    expect(results.violations.map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  })
}
