import { expect, test } from '@playwright/test'
import { stage, trackErrors } from './helpers.ts'

/** Spec §49: the complete end-to-end journey from a fresh application session. */
test('end-to-end journey from a fresh session', async ({ page, context, browserName }) => {
  test.setTimeout(120_000)
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const errors = trackErrors(page)

  // 1. Open the application.
  await page.goto('/')
  await expect(page).toHaveURL(/\/patterns$/)
  await expect(page.getByRole('heading', { name: 'All Patterns' })).toBeVisible()

  // 2. Search for a technique using an informal description.
  await page.keyboard.press('/')
  const search = page.locator('input[aria-label="Search patterns"]')
  await expect(search).toBeFocused()
  await search.fill('numbers rolling')
  await expect(page).toHaveURL(/q=numbers/)

  // 3. Discover its correct technical name.
  const first = page.locator('[data-pattern-card]').first()
  await expect(first).toContainText('Odometer Number Animation')

  // 4. Open its interactive inspector.
  await first.getByRole('link').first().click()
  await expect(page).toHaveURL(/\/patterns\/odometer/)
  await expect(page.getByTestId('pattern-title')).toHaveText('Odometer Number Animation')

  // 5. Play the automatic demonstration.
  const canvas = stage(page)
  await page.getByTestId('primary-play').click()
  await expect(canvas).toHaveAttribute('data-status', 'playing')
  await expect.poll(async () => Number(await canvas.getAttribute('data-progress'))).toBeGreaterThan(10)

  // 6. Take manual control (click the canvas during playback).
  await canvas.click({ position: { x: 30, y: 30 } })
  await expect(canvas).toHaveAttribute('data-mode', 'manual')
  await expect(page.getByTestId('manual-hint')).toBeVisible()

  // 7. Customize the interaction parameters.
  const duration = page.getByLabel('Rolling Duration value')
  await duration.fill('1400')
  await duration.press('Enter')
  await expect(page).toHaveURL(/dur=1400/)

  // 8. Save a personal preset.
  await page.getByRole('button', { name: 'Save Preset' }).click()
  await page.getByLabel('Preset name').fill('Usage Counter')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Preset' })).toContainText('Usage Counter')

  // 9. Add the pattern to a collection.
  await page.getByRole('button', { name: 'Add to collection' }).first().click()
  await page.getByRole('menuitem', { name: /New Collection/ }).click()
  await page.getByLabel('Collection name').fill('MyUsage Ideas')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect(page.getByText(/Added to “MyUsage Ideas”|MyUsage Ideas/).first()).toBeVisible()

  // 10. Generate a configuration-specific AI implementation prompt.
  await page.getByRole('tab', { name: 'Use This Pattern' }).click()
  const prompt = page.getByTestId('prompt-preview')
  await expect(prompt).toContainText('1400')

  // 11. Copy the generated prompt.
  await page.getByTestId('copy-prompt').click()
  await expect(page.getByText(/copied/i).first()).toBeVisible()
  if (browserName === 'chromium') {
    const clipboard = await page.evaluate(() => navigator.clipboard.readText())
    expect(clipboard).toContain('1400')
    expect(clipboard).toBe((await prompt.textContent())?.trim())
  }

  // 12. Reload the application.
  await page.reload()

  // 13. Restore the saved configuration (URL state and the saved preset both survive).
  await expect(page.getByLabel('Rolling Duration value')).toHaveValue('1400')
  await page.goto('/patterns/odometer')
  await expect(page.getByLabel('Rolling Duration value')).not.toHaveValue('1400')
  await page.getByRole('combobox', { name: 'Preset' }).click()
  await page.getByRole('option', { name: /Usage Counter/ }).click()
  await expect(page.getByLabel('Rolling Duration value')).toHaveValue('1400')
  await page.goto('/collections')
  await expect(page.getByText('MyUsage Ideas')).toBeVisible()
  await page.goBack()
  await expect(page.getByTestId('pattern-title')).toHaveText('Odometer Number Animation')

  // 14. Continue exploring related techniques.
  await page.getByRole('tab', { name: 'Related' }).click()
  const panel = page.getByRole('tabpanel', { name: 'Related' })
  await expect(panel).toBeVisible()
  const related = panel.locator('a[href^="/patterns/"]').first()
  const href = (await related.getAttribute('href'))!
  await related.click()
  await expect(page).toHaveURL(new RegExp(`${href}$`))
  await expect(page.getByTestId('pattern-title')).not.toHaveText('Odometer Number Animation')

  expect(errors).toEqual([])
})
