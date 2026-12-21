import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import type { ElectronApplication, Page } from '@playwright/test'
import { expect, open, record, test } from './fixtures.ts'

/*
 * Files the application saves and reads. A save goes to <home>/downloads without a dialog (the application's test
 * hooks say where; `saveTo = null` stands for "cancelled"), is recorded in `__uldTest.saved`, and is never announced
 * by the page: in the desktop application whether the file was saved is the person's decision in the system's dialog.
 */

const downloads = (home: string) => path.join(home, 'downloads')
const files = (home: string) => readdir(downloads(home)).catch(() => [] as string[])
const saved = async (app: ElectronApplication) => (await record(app)).saved
const cancelSaves = (app: ElectronApplication) =>
  app.evaluate(() => {
    ;(globalThis as unknown as { __uldTest: { saveTo: string | null } }).__uldTest.saveTo = null
  })

/**
 * Waits until every notice the page has asked for by now is on screen (each is shown by a timer of its own, in the
 * order asked): only then does "no such notice" say something.
 */
const noticesShown = (page: Page) => page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 0)))

async function exportBackup(page: Page) {
  await open(page, '/settings')
  await page.getByRole('button', { name: 'Export complete backup' }).click()
}

test.describe('saving', () => {
  test('a backup is saved into the downloads folder, recorded, valid and not announced', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    // Something to carry: a favourite.
    await open(page, '/patterns/tooltip')
    await page.getByRole('button', { name: /Add Tooltip to favorites/ }).first().click()
    await expect(page.getByRole('button', { name: /Remove Tooltip from favorites/ }).first()).toBeVisible()

    await exportBackup(page)
    await expect.poll(async () => (await saved(electronApp)).length).toBe(1)
    const [entry] = await saved(electronApp)
    expect(entry.suggested).toMatch(/^ui-live-dictionary-backup-\d{4}-\d{2}-\d{2}\.json$/)
    expect(entry.file).toBe(path.join(downloads(desktop.home), entry.suggested))
    expect(await files(desktop.home)).toEqual([entry.suggested])
    const backup = JSON.parse(await readFile(entry.file!, 'utf8')) as { kind: string; version: number; data?: { favorites?: Record<string, unknown> }; settings?: unknown }
    expect(backup.kind).toBe('ui-live-dictionary/backup')
    expect(backup.version).toBe(2)
    expect(Object.keys(backup.data?.favorites ?? {})).toContain('tooltip')
    // The page does not say "downloaded": the person decided in the system's dialog whether it was saved. And
    // this backup is one the application reads again: no notice at all.
    await noticesShown(page)
    await expect(page.locator('[data-sonner-toast]')).toHaveCount(0)
  })

  test('a cancelled save writes nothing', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await cancelSaves(electronApp)
    await exportBackup(page)
    await expect.poll(async () => (await saved(electronApp)).length).toBe(1)
    expect((await saved(electronApp))[0]).toMatchObject({ file: null })
    expect(await files(desktop.home)).toEqual([])
    await noticesShown(page)
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: /Export (downloaded|failed)/ })).toHaveCount(0)
  })

  test('a second export with the same name gets a free name', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await exportBackup(page)
    await expect.poll(async () => (await saved(electronApp)).length).toBe(1)
    await page.getByRole('button', { name: 'Export complete backup' }).click()
    await expect.poll(async () => (await saved(electronApp)).length).toBe(2)
    const [first, second] = await saved(electronApp)
    expect(first.suggested).toBe(second.suggested)
    expect(path.basename(first.file!)).toBe(first.suggested)
    expect(path.basename(second.file!)).toBe(first.suggested.replace(/\.json$/, ' 2.json'))
    expect(await files(desktop.home)).toHaveLength(2)
    expect(new Set(await files(desktop.home))).toEqual(new Set([first.suggested, first.suggested.replace(/\.json$/, ' 2.json')]))
    // Both are whole files.
    for (const entry of [first, second]) expect(JSON.parse(await readFile(entry.file!, 'utf8')).kind).toBe('ui-live-dictionary/backup')
    // A third one.
    await page.getByRole('button', { name: 'Export complete backup' }).click()
    await expect.poll(async () => (await saved(electronApp)).length).toBe(3)
    expect(path.basename((await saved(electronApp))[2].file!)).toBe(first.suggested.replace(/\.json$/, ' 3.json'))
  })

  test('the favourites export is saved too', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/settings')
    await page.getByRole('button', { name: 'Export favorites' }).click()
    await expect.poll(async () => (await saved(electronApp)).length).toBe(1)
    const [entry] = await saved(electronApp)
    expect(entry.suggested).toMatch(/^ui-live-dictionary-favorites-\d{4}-\d{2}-\d{2}\.json$/)
    expect(JSON.parse(await readFile(entry.file!, 'utf8')).kind).toBe('ui-live-dictionary/favorites')
  })

  test('the statistics export is saved as CSV in the downloads folder', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/assistant')
    await page.locator('[data-composer] textarea').fill('Count me mock:markdown')
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-message="assistant"]').last()).toHaveAttribute('data-state', 'done', { timeout: 30_000 })
    await open(page, '/assistant/statistics')
    await expect(page.locator('[data-statistics-page]')).toHaveAttribute('data-statistics-page', 'ready')
    await page.getByRole('button', { name: 'Export' }).click()
    await page.getByRole('menuitem', { name: 'Requests of this period as CSV' }).click()
    await expect.poll(async () => (await saved(electronApp)).length).toBe(1)
    const [entry] = await saved(electronApp)
    expect(entry.suggested).toMatch(/^ai-usage_\d{4}-\d{2}-\d{2}_\d{4}-\d{2}-\d{2}\.csv$/)
    expect(entry.file).toBe(path.join(downloads(desktop.home), entry.suggested))
    const lines = (await readFile(entry.file!, 'utf8')).trimEnd().split('\r\n')
    expect(lines[0]).toMatch(/^started,model,answered_by,thinking_depth,conversation,input_tokens,/)
    expect(lines).toHaveLength(2)
    expect(lines[1]).toMatch(/,ok,/)
    // Cancelled: a second export writes nothing.
    await cancelSaves(electronApp)
    await page.getByRole('button', { name: 'Export' }).click()
    await page.getByRole('menuitem', { name: 'Requests of this period as JSON' }).click()
    await expect.poll(async () => (await saved(electronApp)).length).toBe(2)
    expect((await saved(electronApp))[1]).toMatchObject({ file: null })
    expect(await files(desktop.home)).toEqual([entry.suggested])
  })
})

test.describe('reading', () => {
  test('a saved backup is imported again through the page\'s file input', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/patterns/tooltip')
    await page.getByRole('button', { name: /Add Tooltip to favorites/ }).first().click()
    await expect(page.getByRole('button', { name: /Remove Tooltip from favorites/ }).first()).toBeVisible()
    await exportBackup(page)
    await expect.poll(async () => (await saved(electronApp)).length).toBe(1)
    const file = (await saved(electronApp))[0].file!

    // Lose the favourite, then bring it back from the file.
    await open(page, '/patterns/tooltip')
    await page.getByRole('button', { name: /Remove Tooltip from favorites/ }).first().click()
    await expect(page.getByRole('button', { name: /Add Tooltip to favorites/ }).first()).toBeVisible()

    await open(page, '/settings')
    // The file chooser is intercepted by Playwright: the system's dialog is never shown.
    const chooser = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Import complete backup' }).click()
    await (await chooser).setFiles(file)
    const dialog = page.getByRole('dialog', { name: 'Import backup?' })
    await expect(dialog).toBeVisible()
    // A file without conversations asks for no caution about them.
    await expect(dialog.locator('[data-import-caution]')).toHaveCount(0)
    await dialog.getByRole('button', { name: 'Import', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    // The notice says what was brought back, and nothing was left unsaved.
    const notice = page.locator('[data-sonner-toast]').filter({ hasText: 'Import complete' })
    await expect(notice).toBeVisible()
    await expect(notice).toContainText('1 favorite')
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: /Import failed|not stored/ })).toHaveCount(0)

    await open(page, '/patterns/tooltip')
    await expect(page.getByRole('button', { name: /Remove Tooltip from favorites/ }).first()).toBeVisible()
  })

  test('a file that is not a backup is refused and nothing changes', async ({ desktop }) => {
    const { page } = await desktop.launch()
    // Something that could change: a favourite.
    await open(page, '/patterns/tooltip')
    await page.getByRole('button', { name: /Add Tooltip to favorites/ }).first().click()
    await expect(page.getByRole('button', { name: /Remove Tooltip from favorites/ }).first()).toBeVisible()
    await open(page, '/settings')
    /** Everything the application keeps in this profile's storage, as it is written. */
    const kept = () => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)])))
    const before = await kept()
    expect(Object.keys(before).some((key) => key.includes('library'))).toBe(true)

    const refusals: Array<[string, string, RegExp]> = [
      ['notes.json', '{"hello":"world"}', /The file does not identify its contents \(missing “kind”\)\./],
      ['broken.json', '{"kind":"ui-live-dictionary/backup",', /The file is not valid JSON\./],
      ['list.json', '[1,2,3]', /The file is not a UI Live Dictionary export\./],
      ['newer.json', '{"kind":"ui-live-dictionary/backup","version":99,"data":{}}', /This file comes from a newer version of UI Live Dictionary \(file version 99\)/],
    ]
    for (const [name, content, message] of refusals) {
      const chooser = page.waitForEvent('filechooser')
      await page.getByRole('button', { name: 'Import complete backup' }).click()
      await (await chooser).setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(content) })
      // The notice names the reason, and no dialog offers to import anything.
      const notice = page.locator('[data-sonner-toast]').filter({ hasText: message })
      await expect(notice, name).toBeVisible()
      await expect(notice, name).toContainText('Import failed')
      await expect(page.getByRole('dialog'), name).toHaveCount(0)
    }
    expect(await kept()).toEqual(before)
  })
})
