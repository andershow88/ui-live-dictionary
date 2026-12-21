import { expect, open, test } from './fixtures.ts'

/** What the application stores survives a quit and a new start with the same home (the profile in <home>/profile). */

test('favourites, a setting, the language and a conversation survive a restart', async ({ desktop }) => {
  const first = await desktop.launch()
  const { page } = first

  // A favourite.
  await open(page, '/patterns/tooltip')
  await page.getByRole('button', { name: /Add Tooltip to favorites/ }).first().click()
  await expect(page.getByRole('button', { name: /Remove Tooltip from favorites/ }).first()).toBeVisible()

  // A setting.
  await open(page, '/settings')
  await page.getByRole('radiogroup', { name: 'Default playback speed' }).getByRole('radio', { name: '1.5×' }).click()
  await expect(page.getByRole('radiogroup', { name: 'Default playback speed' }).getByRole('radio', { name: '1.5×' })).toBeChecked()

  // A conversation (IndexedDB), against the scripted assistant.
  await open(page, '/assistant')
  await page.locator('[data-composer] textarea').fill('Remember me mock:markdown')
  await page.locator('[data-send]').click()
  await expect(page.locator('[data-message="assistant"]').last()).not.toHaveAttribute('data-state', 'streaming', { timeout: 30_000 })
  await expect(page.locator('[data-message="assistant"]').last()).toHaveAttribute('data-state', 'done')
  const conversation = page.url()
  expect(conversation).toMatch(/\/assistant\/[\w-]+$/)

  // The language, last: the next start has to open in it.
  await page.getByRole('group', { name: 'Language' }).getByRole('button', { name: 'Deutsch' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  await first.quit()

  const second = await desktop.launch({ colorScheme: 'light' })
  const again = second.page
  // The page starts in German, without having been told so.
  await expect(again.locator('html')).toHaveAttribute('lang', 'de')
  await expect(again.getByRole('heading', { level: 1, name: 'Alle Patterns' })).toBeVisible()

  await open(again, '/favorites')
  await expect(again.locator('[data-pattern-card]')).toHaveCount(1)
  await expect(again.locator('[data-pattern-card]')).toContainText('Tooltip')

  await open(again, '/settings')
  await expect(again.getByRole('radiogroup', { name: 'Standardgeschwindigkeit der Wiedergabe' }).getByRole('radio', { name: '1,5×' })).toBeChecked()

  await again.goto(conversation)
  await expect(again.locator('[data-message="user"]').last()).toContainText('Remember me')
  await expect(again.locator('[data-message="assistant"]').last()).toHaveAttribute('data-state', 'done')
})
