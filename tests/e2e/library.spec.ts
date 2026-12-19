import { expect, test } from '@playwright/test'
import { stage, trackErrors } from './helpers.ts'

const searchField = 'input[aria-label="Search patterns"]'

test.describe('search (spec §12, §41C)', () => {
  const cases: Array<[string, string]> = [
    ['magnetic', 'Magnetic Button'],
    ['button follows mouse', 'Magnetic Button'],
    ['number counter', 'Odometer Number Animation'],
    ['rolling digits', 'Odometer Number Animation'],
    ['dark mode wipe', 'Circular Theme Reveal'],
    ['delete collapase', 'Animated List Item Removal'],
    ['text decode', 'Text Scramble Effect'],
    ['cursor light', 'Pointer Spotlight'],
    ['loading skeleton', 'Skeleton'],
    ['Hicks Law', 'Hick'],
    ['expandable card', 'Shared Element Transition'],
  ]
  for (const [query, expected] of cases) {
    test(`“${query}” finds ${expected}`, async ({ page }) => {
      await page.goto(`/patterns?q=${encodeURIComponent(query)}`)
      // Card titles only: previews can contain demo text (and demo articles) of their own.
      await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
      const top = (
        await page
          .locator('[data-pattern-card]')
          .evaluateAll((cards) => cards.slice(0, 3).map((card) => card.querySelector('a[href^="/patterns/"]')?.textContent ?? ''))
      ).join(' | ')
      expect(top).toContain(expected)
    })
  }

  test('shows a helpful empty state', async ({ page }) => {
    await page.goto('/patterns?q=qwxzv%20kjhgf')
    await expect(page.getByText('No patterns found')).toBeVisible()
  })
})

test('library keyboard shortcuts, views and categories', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/patterns')
  await expect(page.locator('[data-pattern-card]').first()).toBeVisible()

  // L / G switch views — but never while typing.
  await page.keyboard.press('l')
  await expect(page.getByRole('table')).toBeVisible()
  await page.keyboard.press('g')
  await expect(page.getByRole('table')).toHaveCount(0)
  await page.locator(searchField).fill('gl')
  await expect(page.getByRole('table')).toHaveCount(0)
  await page.locator(searchField).fill('')

  // Category navigation from the sidebar: categories sit in collapsed main categories.
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  const motion = nav.getByRole('button', { name: /^Motion & Effects/ })
  await expect(motion).toHaveAttribute('aria-expanded', 'false')
  await motion.click()
  await expect(motion).toHaveAttribute('aria-expanded', 'true')
  const scrolling = nav.getByRole('link', { name: /Scrolling/ })
  const listed = Number((await scrolling.textContent())?.match(/\d+/)?.[0])
  expect(listed).toBeGreaterThan(0)
  await scrolling.click()
  await expect(page).toHaveURL(/\/categories\/scrolling/)
  // The sidebar's count is the number of patterns the category shows.
  await expect(page.locator('[data-pattern-card]')).toHaveCount(listed)

  // Favorites.
  await page.locator('[data-pattern-card]').first().getByRole('button', { name: /^Add .* to favorites$/ }).click()
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: /Favorites/ }).click()
  await expect(page).toHaveURL(/\/favorites/)
  await expect(page.locator('[data-pattern-card]')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('Quick Look opens from a focused card, navigates with arrows and restores focus', async ({ page }) => {
  await page.goto('/patterns')
  const firstLink = page.locator('[data-pattern-card]').first().getByRole('link').first()
  await firstLink.focus()
  await page.keyboard.press('q')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  const firstName = await dialog.getByRole('heading').first().textContent()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('heading').first()).not.toHaveText(firstName ?? '')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('[data-pattern-card]').first().getByRole('link').first()).toBeFocused()
})

test('command palette: search, open, commands, focus containment and restoration', async ({ page }) => {
  await page.goto('/patterns')
  const trigger = page.getByRole('button', { name: /Search… patterns and commands/ })
  // Keyboard activation (Safari does not focus buttons on click, so there is nothing to restore then).
  await trigger.focus()
  await page.keyboard.press('Enter')
  const input = page.getByRole('combobox', { name: 'Search patterns, terms and commands' })
  await expect(input).toBeFocused()
  // Focus stays inside the dialog.
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab')
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()

  await page.keyboard.press('ControlOrMeta+k')
  await input.fill('cursor light')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/patterns\/pointer-spotlight/)

  await page.keyboard.press('ControlOrMeta+k')
  await page.getByRole('combobox', { name: 'Search patterns, terms and commands' }).fill('dark theme')
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('inspector shortcuts: Space, R, F, arrows, Escape (ignored while typing)', async ({ page }) => {
  await page.goto('/patterns')
  await page.locator('[data-pattern-card]').first().getByRole('link').first().click()
  await expect(page).toHaveURL(/\/patterns\/magnetic-button/)
  const canvas = stage(page)
  await page.locator('body').click({ position: { x: 5, y: 5 } })
  await page.keyboard.press('Space')
  await expect(canvas).toHaveAttribute('data-status', 'playing')
  await page.keyboard.press('Space')
  await expect(canvas).toHaveAttribute('data-status', 'paused')
  await page.keyboard.press('Shift+R')
  await expect(canvas).toHaveAttribute('data-status', 'idle')
  await page.keyboard.press('f')
  await expect(page.getByRole('button', { name: /Remove Magnetic Button from favorites/ })).toBeVisible()

  // Typing in a parameter field never triggers shortcuts.
  const field = page.getByLabel('Attraction Strength value')
  await field.focus()
  await page.keyboard.press('r')
  await expect(canvas).toHaveAttribute('data-status', 'idle')
  await field.blur()

  await page.keyboard.press('ArrowRight')
  await expect(page).toHaveURL(/\/patterns\/hover-feedback/)
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/\/patterns(\?.*)?$/)
})

test('Space pauses an automatic demonstration that has focused a demo input', async ({ page }) => {
  await page.goto('/patterns/expandable-search')
  const canvas = stage(page)
  await page.getByTestId('primary-play').click()
  // Wait until the script has typed into the demo's search field.
  await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[data-demo-root]')), { timeout: 15_000 }).toBe(true)
  await page.keyboard.press('Space')
  await expect(canvas).toHaveAttribute('data-status', 'paused')
  const value = await page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.value ?? '')
  expect(value.endsWith(' ')).toBe(false)
})

test('Surprise Me opens a random pattern', async ({ page }) => {
  await page.goto('/patterns')
  await page.getByRole('button', { name: 'Surprise Me' }).click()
  await expect(page).toHaveURL(/\/patterns\/[a-z-]+/)
  await expect(page.getByTestId('pattern-title')).toBeVisible()
})
