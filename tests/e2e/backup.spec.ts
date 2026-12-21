import { readFile, writeFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { settled } from './helpers.ts'

/**
 * The complete backup carries the application settings, the assistant's preferences and its conversations with their
 * images, so everything can be moved from one browser (or the desktop app) to another. The conversation is created
 * against the scripted server (`ASSISTANT_MOCK=1`), like in assistant.spec.ts; nothing here calls a real model.
 */

const API = '/api/assistant'
const CLIENT = { 'x-assistant-client': 'ui-live-dictionary' }

/** A 1 × 1 PNG. */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')

let mock = false
test.beforeAll(async ({ request }) => {
  const response = await request.get(`${API}/status`, { headers: CLIENT })
  mock = response.ok() && (await response.json()).mock === true
})
test.beforeEach(() => {
  test.skip(!mock, 'The preview server does not run in test mode (ASSISTANT_MOCK=1): the assistant tests never run against a real key.')
})

async function exportBackup(page: Page) {
  await page.goto('/settings')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export complete backup' }).click()
  const path = await (await downloadPromise).path()
  return { path, backup: JSON.parse(await readFile(path, 'utf8')) }
}

const notice = (page: Page, text: string | RegExp) => page.locator('[data-sonner-toast]').filter({ hasText: text })

/**
 * Waits until every notice that was asked for by now is on screen. The notices of one action are asked for in one
 * go and each is shown by a timer of its own, in that order: when a timer that is set now fires, theirs have fired.
 * Without this, "no such notice" could be said between the first notice of an action and its second.
 */
const noticesShown = (page: Page) => page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 0)))

async function importBackup(page: Page, path: string) {
  await page.goto('/settings')
  const chooserPromise = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Import complete backup' }).click()
  await (await chooserPromise).setFiles(path)
}

test('settings, assistant preferences and conversations with images survive a backup and a delete', async ({ page }, testInfo) => {
  test.setTimeout(90_000)
  // A conversation with a picture.
  await page.goto('/assistant')
  await page.locator('[data-composer] input[type="file"]').setInputFiles({ name: 'screenshot.png', mimeType: 'image/png', buffer: PNG })
  await page.locator('[data-composer] textarea').fill('Backup me mock:markdown')
  await page.locator('[data-send]').click()
  await expect(page.locator('[data-message="assistant"]').last()).not.toHaveAttribute('data-state', 'streaming', { timeout: 30_000 })
  await expect(page.locator('[data-message="user"]').last().locator('img')).toHaveCount(1)

  // Settings and an assistant preference.
  await page.goto('/settings')
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Dark' }).click()
  await page.getByRole('radiogroup', { name: 'Default playback speed' }).getByRole('radio', { name: '1.5×' }).click()

  const { path, backup } = await exportBackup(page)
  // Everything that is stored could be read, and the import would read the file again: the export says that it
  // is done and nothing else. (A warning is asked for before that notice, so it would be on screen with it.)
  await expect(notice(page, 'Export downloaded')).toBeVisible()
  await expect(notice(page, /The backup is incomplete|This backup cannot be imported as it is/)).toHaveCount(0)
  expect(backup.version).toBe(2)
  expect(backup.settings).toMatchObject({ theme: 'dark', defaultSpeed: 1.5 })
  expect(backup.assistant.conversations).toHaveLength(1)
  expect(Object.keys(backup.assistant.conversations[0].images)).toHaveLength(1)
  expect(JSON.stringify(backup)).not.toMatch(/api[-_]?key|sk-ant-|ledger/i)

  // Lose everything the backup carries.
  await page.locator('#ai').getByRole('button', { name: 'Delete all conversations' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: /Delete/ }).click()
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'All conversations deleted' })).toBeVisible()
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Light' }).click()
  await page.getByRole('radiogroup', { name: 'Default playback speed' }).getByRole('radio', { name: '1×', exact: true }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)

  // The dialog says what the file holds before anything changes.
  await importBackup(page, path)
  const dialog = page.getByRole('dialog', { name: 'Import backup?' })
  await expect(dialog).toContainText('1 assistant conversation')
  await expect(dialog).toContainText('1 image in the conversations')
  await expect(dialog).toContainText('Application settings')
  // A conversation is continued with what the file says about it: the dialog asks for a file of one's own.
  await expect(dialog.locator('[data-import-caution]')).toHaveText('The assistant continues a conversation with the instructions the file holds for it. Import only a backup you exported yourself.')
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await dialog.getByRole('button', { name: 'Import', exact: true }).click()

  await expect(notice(page, '1 conversation added, 0 conversations kept')).toBeVisible()
  // The device stored it: no notice says otherwise.
  await noticesShown(page)
  await expect(notice(page, 'The conversations are not stored')).toHaveCount(0)
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(page.getByRole('radiogroup', { name: 'Default playback speed' }).getByRole('radio', { name: '1.5×' })).toBeChecked()

  // The conversation and its picture are back.
  await page.goto('/assistant')
  await page.getByRole('complementary', { name: 'Conversations' }).getByRole('link', { name: /Backup me/ }).click()
  await expect(page.locator('[data-message="user"]').last().locator('img')).toHaveCount(1)

  // The same file again changes no conversation: it is kept, not added twice.
  await importBackup(page, path)
  await page.getByRole('dialog', { name: 'Import backup?' }).getByRole('button', { name: 'Import', exact: true }).click()
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: '0 conversations added, 1 conversation kept' })).toBeVisible()
  await testInfo.attach('backup.json', { path })
})

test('a file of a newer version and a broken conversation are refused before anything changes', async ({ page }, testInfo) => {
  const { backup } = await exportBackup(page)

  const newer = testInfo.outputPath('newer.json')
  await writeFile(newer, JSON.stringify({ ...backup, version: 3 }))
  await importBackup(page, newer)
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'newer version of UI Live Dictionary' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  const broken = testInfo.outputPath('broken.json')
  const conversation = { id: '../x', title: 'x', created: 1, updated: 2, system: null, tools: null, messages: [], items: [], images: {}, notes: [], statedLanguage: null }
  await writeFile(broken, JSON.stringify({ ...backup, assistant: { ...backup.assistant, conversations: [conversation] } }))
  await importBackup(page, broken)
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'Conversation 1 in the file is not valid' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // A time no date can hold, and an id that is a name every object has: each would break a page that shows it.
  const odd: Array<[string, Record<string, unknown>, RegExp]> = [
    ['time.json', { ...conversation, id: 'chat-time', updated: 1e20 }, /Conversation 1 in the file is not valid \(updated\)/],
    ['name.json', { ...conversation, id: 'constructor' }, /Conversation 1 in the file is not valid \(id\)/],
    ['tools.json', { ...conversation, id: 'chat-tools', tools: ['search_library'] }, /Conversation 1 in the file is not valid \(tools\[0\]\)/],
  ]
  for (const [name, entry, message] of odd) {
    const file = testInfo.outputPath(name)
    await writeFile(file, JSON.stringify({ ...backup, assistant: { ...backup.assistant, conversations: [entry] } }))
    await importBackup(page, file)
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: message }), name).toBeVisible()
    await expect(page.getByRole('dialog'), name).toHaveCount(0)
  }
  await page.goto('/assistant')
  await expect(page.getByRole('complementary', { name: 'Conversations' }).getByRole('link')).toHaveCount(0)
})

test('an export says so when this application would not read it again, and that notice stays until it is closed', async ({ page }, testInfo) => {
  // The assistant's database exists once its page has asked for the conversations.
  await page.goto('/assistant')
  await expect(page.locator('[data-composer]')).toBeVisible()
  await expect.poll(() => page.evaluate(async () => (await indexedDB.databases()).some((database) => database.name === 'ui-live-dictionary-assistant' && database.version === 1))).toBe(true)
  // A conversation as the application never stores one: the time it was begun is no time a date can hold.
  await page.evaluate(async () => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('ui-live-dictionary-assistant', 1)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('The database could not be opened.'))
    })
    const transaction = database.transaction(['conversations', 'summaries'], 'readwrite')
    transaction.objectStore('conversations').put({ id: 'chat-odd', title: 'Odd', created: 1e20, updated: 5, system: null, tools: null, messages: [], items: [], imageIds: [], notes: [], statedLanguage: null })
    transaction.objectStore('summaries').put({ id: 'chat-odd', title: 'Odd', updated: 5, imageOnly: false })
    await new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve()
      transaction.onabort = transaction.onerror = () => reject(transaction.error ?? new Error('The conversation could not be stored.'))
    })
    database.close()
  })

  const { path, backup } = await exportBackup(page)
  // The file is written all the same: nothing of it is lost by the warning.
  expect(backup.assistant.conversations).toMatchObject([{ id: 'chat-odd' }])
  const warning = notice(page, 'This backup cannot be imported as it is')
  await expect(warning).toBeVisible()
  // The reason is the import's own…
  await expect(warning).toContainText('Conversation 1 in the file is not valid (created).')
  await expect(warning).not.toContainText('Delete conversations')

  // The warning and its button can be read and reached like the rest of the page. (Contrast is only meaningful
  // once a notice has finished fading in.)
  await settled(page)
  const results = await new AxeBuilder({ page }).include('[data-sonner-toaster]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => `${node.target.join(' ')} ${JSON.stringify(node.any[0]?.data ?? '')}`).join(', ')}`)).toEqual([])

  // An ordinary notice goes by itself; this one is still there when that one has gone.
  await expect(notice(page, 'Export downloaded')).toHaveCount(0, { timeout: 15_000 })
  await expect(warning).toBeVisible()
  await warning.getByRole('button', { name: 'Close' }).click()
  await expect(warning).toHaveCount(0)

  // …and it is what the import says about that very file.
  await importBackup(page, path)
  await expect(notice(page, 'Import failed')).toContainText('Conversation 1 in the file is not valid (created).')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await testInfo.attach('backup.json', { path })
})
