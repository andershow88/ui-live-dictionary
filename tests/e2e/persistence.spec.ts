import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { LIBRARY_KEY, SETTINGS_KEY } from './helpers.ts'

/** Spec §41D: everything personal survives a reload. */
test('favorites, collections, notes, history, presets, status and preferences survive a reload', async ({ page }) => {
  test.setTimeout(90_000)
  await page.goto('/patterns/odometer')
  await expect(page.getByTestId('pattern-title')).toBeVisible()

  // Favorite + personal note + status.
  await page.getByRole('button', { name: /Add Odometer Number Animation to favorites/ }).first().click()
  await page.getByRole('tab', { name: 'Notes' }).click()
  await page.locator('#pattern-note').fill('Use for the MyUsage monthly counter')
  await page.getByRole('combobox', { name: 'Personal status' }).click()
  await page.getByRole('option', { name: 'Want to Use' }).click()

  // Saved preset.
  const duration = page.getByLabel('Rolling Duration value')
  await duration.fill('1200')
  await duration.press('Enter')
  await page.getByRole('button', { name: 'Save Preset' }).click()
  await page.getByLabel('Preset name').fill('Slow counter')
  await page.getByRole('button', { name: 'Save', exact: true }).click()

  // Another pattern for the history.
  await page.goto('/patterns/toast-stack')
  await expect(page.getByTestId('pattern-title')).toBeVisible()

  // Collection.
  await page.goto('/collections')
  await page.getByRole('button', { name: /New Collection/ }).first().click()
  await page.getByLabel('Collection name').fill('Dashboard ideas')
  await page.getByRole('button', { name: 'Create' }).click()
  await expect(page.getByText('Dashboard ideas', { exact: true }).first()).toBeVisible()

  // Preferences: theme, speed, view mode, sidebar.
  await page.goto('/settings')
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Dark' }).click()
  await page.getByRole('radiogroup', { name: 'Default playback speed' }).getByRole('radio', { name: '1.5×' }).click()
  await page.goto('/patterns')
  await page.keyboard.press('l')
  await page.keyboard.press('ControlOrMeta+b')
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()

  await page.reload()

  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
  await page.goto('/favorites')
  await expect(page.getByText('Odometer Number Animation').first()).toBeVisible()
  await page.goto('/recent')
  await expect(page.getByText('Stacked Toast Notifications').first()).toBeVisible()
  await expect(page.getByText('Odometer Number Animation').first()).toBeVisible()
  await page.goto('/collections')
  await expect(page.getByText('Dashboard ideas', { exact: true }).first()).toBeVisible()
  await page.goto('/patterns/odometer?tab=notes')
  await expect(page.locator('#pattern-note')).toHaveValue('Use for the MyUsage monthly counter')
  await expect(page.getByRole('combobox', { name: 'Personal status' })).toContainText('Want to Use')
  await expect(page.getByRole('combobox', { name: 'Preset' })).toBeVisible()
  await page.getByRole('combobox', { name: 'Preset' }).click()
  await expect(page.getByRole('option', { name: /Slow counter/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: /Playback speed 1.5×/ })).toBeVisible()
  // Personal status is searchable/filterable.
  await page.goto('/patterns?status=want-to-use')
  const table = page.getByRole('table')
  await expect(table.getByRole('row')).toHaveCount(2)
  await expect(table).toContainText('Odometer Number Animation')
})

test('malformed storage is recovered without losing the application', async ({ page }) => {
  await page.addInitScript(
    ({ settings, library }) => {
      if (sessionStorage.getItem('seeded')) return
      sessionStorage.setItem('seeded', '1')
      localStorage.setItem(settings, '{"state": {"theme": "neon", "defaultSpeed": 99}, "version": 1}')
      localStorage.setItem(library, '{this is not json')
    },
    { settings: SETTINGS_KEY, library: LIBRARY_KEY },
  )
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/patterns')
  await expect(page.getByRole('heading', { name: 'All Patterns' })).toBeVisible()
  await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
  const keys = await page.evaluate(() => Object.keys(localStorage))
  expect(keys.some((key) => key.startsWith(`${'ui-live-dictionary:library'}:backup-`))).toBe(true)
  await page.goto('/patterns/magnetic-button')
  await expect(page.getByRole('button', { name: /Playback speed 1×/ })).toBeVisible()
  expect(errors).toEqual([])
})

test('a complete backup exports, and imports back after the data was deleted', async ({ page }) => {
  await page.goto('/patterns/odometer')
  await page.getByRole('button', { name: /Add Odometer Number Animation to favorites/ }).first().click()
  await expect(page.getByRole('button', { name: /Remove Odometer Number Animation from favorites/ }).first()).toBeVisible()
  await page.goto('/settings')

  // Export: a real JSON download containing the favourite.
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export complete backup' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toMatch(/^ui-live-dictionary-backup-\d{4}-\d{2}-\d{2}\.json$/)
  const path = await download.path()
  const backup = JSON.parse(await readFile(path, 'utf8'))
  expect(backup.version).toBe(2)
  expect(backup.settings).toBeTruthy()
  expect(Array.isArray(backup.assistant.conversations)).toBe(true)
  // Never a key, never the statistics.
  expect(JSON.stringify(backup)).not.toMatch(/api[-_]?key|sk-ant-|ledger/i)
  expect(Object.keys(backup.data.favorites)).toContain('odometer')

  // Delete everything, confirm the favourite is gone.
  await page.getByRole('button', { name: 'Delete…' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete everything' }).click()
  await page.goto('/favorites')
  await expect(page.getByText('No favorites yet')).toBeVisible()

  // Import the file again: the merge restores the favourite.
  await page.goto('/settings')
  const chooserPromise = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import complete backup' }).click()
  await (await chooserPromise).setFiles(path)
  await expect(page.getByRole('dialog', { name: 'Import backup?' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Import', exact: true }).click()
  await page.goto('/favorites')
  await expect(page.getByText('Odometer Number Animation').first()).toBeVisible()
  await expect(page.getByText('No favorites yet')).toHaveCount(0)
})
