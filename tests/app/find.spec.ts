import type { Page } from '@playwright/test'
import { expect, open, pressMenu, test, untilListening } from './fixtures.ts'

/*
 * Find on this page, through the items of the Edit → Find menu. The matches are read back from the CSS Custom
 * Highlight registry, which is what a person sees coloured (tests/e2e/find.spec.ts does the same in a browser).
 */

const bar = (page: Page) => page.getByRole('search', { name: /Find on this page|Auf dieser Seite suchen/ })
const field = (page: Page) => bar(page).getByRole('textbox')
const position = (page: Page) => bar(page).locator('span[aria-hidden="true"]').first()

const highlighted = (page: Page) =>
  page.evaluate(() => {
    const all = CSS.highlights.get('uld-find')
    const current = CSS.highlights.get('uld-find-current')
    return { all: all ? all.size : 0, current: current ? current.size : 0, text: current ? [...current][0].toString() : '', registry: CSS.highlights.size }
  })

async function total(page: Page) {
  await expect(position(page)).toHaveText(/^\d+ of (\d+)$/)
  return Number((await position(page).innerText()).match(/(\d+)$/)![1])
}

test.describe('find on this page', () => {
  test('opens below the top bar, finds, counts and steps through the matches', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/patterns/avatar-stack')
    await expect(page.locator('[data-stage-size="stage"] [data-demo-root]').first()).toBeVisible()
    await expect(bar(page)).toHaveCount(0)

    await pressMenu(electronApp, 'find')
    await expect(field(page)).toBeFocused()
    // Below the top bar, which carries the window buttons.
    const box = (await bar(page).boundingBox())!
    expect(box.y).toBeGreaterThanOrEqual(48)
    await field(page).fill('avatar')
    const count = await total(page)
    expect(count).toBeGreaterThan(1)
    await expect(position(page)).toHaveText(`1 of ${count}`)
    expect(await highlighted(page)).toMatchObject({ all: count, current: 1 })
    expect((await highlighted(page)).text.toLowerCase()).toBe('avatar')

    await pressMenu(electronApp, 'find-next')
    await expect(position(page)).toHaveText(`2 of ${count}`)
    await pressMenu(electronApp, 'find-previous')
    await expect(position(page)).toHaveText(`1 of ${count}`)
    await pressMenu(electronApp, 'find-previous')
    await expect(position(page)).toHaveText(`${count} of ${count}`)
    expect(await highlighted(page)).toMatchObject({ all: count, current: 1 })

    // Keys in the field step too.
    await field(page).press('Enter')
    await expect(position(page)).toHaveText(`1 of ${count}`)
  })

  test('Escape closes the bar and removes the highlights', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/patterns')
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    await pressMenu(electronApp, 'find')
    await field(page).fill('accordion')
    const count = await total(page)
    expect((await highlighted(page)).all).toBe(count)
    await page.keyboard.press('Escape')
    await expect(bar(page)).toHaveCount(0)
    expect((await highlighted(page)).registry).toBe(0)

    // Find Next after closing opens the bar again with the last query.
    await pressMenu(electronApp, 'find-next')
    await expect(field(page)).toHaveValue('accordion')
    await expect(position(page)).toHaveText(`1 of ${count}`)
  })

  test('nothing is found for text that is not there', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/patterns')
    await pressMenu(electronApp, 'find')
    await field(page).fill('qqqzzzxxyy')
    await expect(position(page)).toHaveText('No results')
    expect((await highlighted(page)).registry).toBe(0)
  })

  test('speaks German', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch({ settings: { language: 'de' } })
    await open(page, '/patterns')
    await pressMenu(electronApp, 'find')
    await expect(bar(page)).toHaveAttribute('aria-label', 'Auf dieser Seite suchen')
    await field(page).fill('pattern')
    await expect(position(page)).toHaveText(/^\d+ von \d+$/)
  })

  test('the find commands do nothing while the command palette is open', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/patterns')
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    await untilListening(page, electronApp)
    await page.keyboard.press('Meta+k')
    const palette = page.getByRole('dialog')
    await expect(palette).toBeVisible()
    // A second listener of the page's own sees each command after the application has handled it.
    await page.evaluate(() => {
      const seen: string[] = []
      ;(window as unknown as { __seen: string[] }).__seen = seen
      window.uldDesktop!.onCommand((command) => seen.push(command.type))
    })
    for (const id of ['find', 'find-next', 'find-previous']) await pressMenu(electronApp, id)
    await expect.poll(() => page.evaluate(() => (window as unknown as { __seen: string[] }).__seen)).toEqual(['find', 'find-next', 'find-previous'])
    await expect(bar(page)).toHaveCount(0)
    await expect(palette).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(palette).toHaveCount(0)
    await expect(bar(page)).toHaveCount(0)
    // Once the palette is closed the command works again.
    await pressMenu(electronApp, 'find')
    await expect(field(page)).toBeFocused()
  })
})
