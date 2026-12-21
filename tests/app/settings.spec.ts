import { mkdir, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Page } from '@playwright/test'
import { choose, expect, open, record, test } from './fixtures.ts'

/*
 * Settings → AI assistant → "Shared key file" and "Project folder" (desktop only). The dialogs of the system are never
 * shown: their answers come from the application's test hooks (`__uldTest.choices`, a path or null for "cancelled").
 *
 * In test mode (ASSISTANT_MOCK=1) the choices are kept for the run only (`settings.test`), the key file does not
 * change the assistant's status and the requests stay in the folder of the test (desktop/context.ts, requestsDirectoryOf).
 */

const TEXTS = {
  en: {
    keyFile: 'Shared key file',
    projectFolder: 'Project folder',
    choose: 'Choose…',
    chooseAgain: { file: 'Choose another file…', folder: 'Choose another folder…' },
    remove: 'Remove',
    show: 'Show in Finder',
    noKey: 'This file contains no ANTHROPIC_API_KEY.',
    notProject: 'This folder is not the UI Live Dictionary project.',
    unchanged: 'Nothing was changed.',
    keyChosen: 'Shared key file chosen',
    keyRemoved: 'Shared key file removed from the settings',
    folderChosen: 'Project folder chosen',
    folderRemoved: 'Project folder removed from the settings',
    written: 'Pattern requests are written into the project, where Claude Code finds them:',
  },
  de: {
    keyFile: 'Gemeinsame Schlüsseldatei',
    projectFolder: 'Projektordner',
    choose: 'Auswählen…',
    chooseAgain: { file: 'Andere Datei auswählen…', folder: 'Anderen Ordner auswählen…' },
    remove: 'Entfernen',
    show: 'Im Finder zeigen',
    noKey: 'In dieser Datei steht kein ANTHROPIC_API_KEY.',
    notProject: 'Dieser Ordner ist nicht das Projekt UI Live Dictionary.',
    unchanged: 'Es wurde nichts geändert.',
    keyChosen: 'Gemeinsame Schlüsseldatei ausgewählt',
    keyRemoved: 'Gemeinsame Schlüsseldatei aus den Einstellungen entfernt',
    folderChosen: 'Projektordner ausgewählt',
    folderRemoved: 'Projektordner aus den Einstellungen entfernt',
    written: 'Pattern-Anfragen werden ins Projekt geschrieben, wo Claude Code sie findet:',
  },
} as const

const row = (page: Page, label: string) => page.locator('#ai').getByText(label, { exact: true }).locator('xpath=ancestor::div[contains(@class,"px-4")][1]')
const toast = (page: Page, text: string) => page.locator('[data-sonner-toast]').filter({ hasText: text })
const settingsOf = (page: Page) => page.evaluate(() => window.uldDesktop!.settings.get())
const MOCK_REQUESTS = '~/ui-live-dictionary-assistant-mock/pattern-requests'

for (const language of ['en', 'de'] as const) {
  const text = TEXTS[language]

  test.describe(`desktop settings (${language})`, () => {
    test('the shared key file: cancelled, refused, chosen, removed', async ({ desktop }) => {
      const { page, electronApp } = await desktop.launch({ settings: { language } })
      await open(page, '/settings')
      const keys = row(page, text.keyFile)
      await expect(keys.getByRole('button', { name: text.choose })).toBeEnabled()
      await expect(keys.getByRole('button', { name: text.remove })).toHaveCount(0)
      expect(await settingsOf(page)).toEqual({ keyFile: null, projectFolder: null, requestsFolder: MOCK_REQUESTS, test: true })

      // Cancelled: nothing changes and nothing is said.
      await choose(electronApp, null)
      await keys.getByRole('button', { name: text.choose }).click()
      await expect(keys.getByRole('button', { name: text.choose })).toBeEnabled()
      await expect(page.locator('[data-sonner-toast]')).toHaveCount(0)
      expect((await settingsOf(page)).keyFile).toBeNull()

      // A file without a key: refused, with a reason.
      const empty = path.join(desktop.home, 'keys', 'empty.env')
      await mkdir(path.dirname(empty), { recursive: true })
      await writeFile(empty, '# nothing here\nOTHER=1\n')
      await choose(electronApp, empty)
      await keys.getByRole('button', { name: text.choose }).click()
      const refusal = toast(page, text.noKey)
      await expect(refusal).toBeVisible()
      await expect(refusal).toContainText(text.unchanged)
      expect((await settingsOf(page)).keyFile).toBeNull()
      await expect(keys.getByRole('button', { name: text.remove })).toHaveCount(0)

      // A file that is not there is refused as well.
      await choose(electronApp, path.join(desktop.home, 'keys', 'missing.env'))
      await keys.getByRole('button', { name: text.choose }).click()
      await expect(page.locator('[data-sonner-toast]').filter({ hasText: text.unchanged })).toHaveCount(2)
      expect((await settingsOf(page)).keyFile).toBeNull()

      // A file with a key (a made-up one, put together at run time).
      const valid = path.join(desktop.home, 'keys', 'shared.env')
      await writeFile(valid, `ANTHROPIC_API_KEY=${['sk', 'ant', 'api03', 'y'.repeat(40)].join('-')}\n`)
      await choose(electronApp, valid)
      await keys.getByRole('button', { name: text.choose }).click()
      await expect(toast(page, text.keyChosen)).toBeVisible()
      // Shown shortened to ~, never with the home folder.
      await expect(keys).toContainText('~/keys/shared.env')
      await expect(keys).not.toContainText(desktop.home)
      expect(await settingsOf(page)).toMatchObject({ keyFile: '~/keys/shared.env', test: true })
      await expect(keys.getByRole('button', { name: text.chooseAgain.file })).toBeVisible()

      // In test mode the key file does not change the assistant's status.
      const status = await page.evaluate(async () => (await fetch('/api/assistant/status', { headers: { 'x-assistant-client': 'ui-live-dictionary' } })).json())
      expect(status).toMatchObject({ mock: true })
      expect(status.key.location ?? null).toBeNull()

      // Removing it clears the row.
      await keys.getByRole('button', { name: text.remove }).click()
      await expect(toast(page, text.keyRemoved)).toBeVisible()
      await expect(keys.getByRole('button', { name: text.remove })).toHaveCount(0)
      await expect(keys).not.toContainText('shared.env')
      expect((await settingsOf(page)).keyFile).toBeNull()
      // The home folder does not appear anywhere on the page.
      expect(await page.evaluate(() => document.body.innerText)).not.toContain(desktop.home)
    })

    test('the project folder: refused, chosen, shown in the Finder, removed', async ({ desktop }) => {
      const { page, electronApp } = await desktop.launch({ settings: { language } })
      await open(page, '/settings')
      const project = row(page, text.projectFolder)

      // A folder that is not the project: refused.
      const wrong = path.join(desktop.home, 'wrong')
      await mkdir(path.join(wrong, 'src', 'patterns'), { recursive: true })
      await writeFile(path.join(wrong, 'package.json'), JSON.stringify({ name: 'something-else' }))
      const bare = path.join(desktop.home, 'bare')
      await mkdir(bare, { recursive: true })
      for (const [index, folder] of [wrong, bare].entries()) {
        await choose(electronApp, folder)
        await project.getByRole('button', { name: text.choose }).click()
        await expect(toast(page, text.notProject)).toHaveCount(index + 1)
        await expect(toast(page, text.unchanged)).toHaveCount(index + 1)
        expect((await settingsOf(page)).projectFolder).toBeNull()
      }
      // Cancelled: nothing changes.
      await choose(electronApp, null)
      await project.getByRole('button', { name: text.choose }).click()
      expect((await settingsOf(page)).projectFolder).toBeNull()

      // A stand-in for the project: its package.json and src/patterns.
      const standIn = path.join(desktop.home, 'stand-in')
      await mkdir(path.join(standIn, 'src', 'patterns'), { recursive: true })
      await writeFile(path.join(standIn, 'package.json'), JSON.stringify({ name: 'ui-live-dictionary' }))
      await choose(electronApp, standIn)
      await project.getByRole('button', { name: text.choose }).click()
      await expect(toast(page, text.folderChosen)).toBeVisible()
      await expect(project).toContainText(text.written)
      // In test mode the requests stay in the folder of the test, so nothing is written into a stand-in or the project.
      expect(await settingsOf(page)).toEqual({ keyFile: null, projectFolder: '~/stand-in', requestsFolder: MOCK_REQUESTS, test: true })
      await expect(project).toContainText(MOCK_REQUESTS)
      await expect(project).not.toContainText(desktop.home)
      await expect(project.getByRole('button', { name: text.chooseAgain.folder })).toBeVisible()
      expect(await readdir(path.join(standIn, 'src', 'patterns'))).toEqual([])

      // "Show in Finder" is recorded, and opens nothing: the folder exists by then.
      expect((await record(electronApp)).revealed).toEqual([])
      await project.getByRole('button', { name: text.show }).click()
      const requestsFolder = path.join(desktop.home, 'ui-live-dictionary-assistant-mock', 'pattern-requests')
      await expect.poll(async () => (await record(electronApp)).revealed).toEqual([requestsFolder])
      expect(await readdir(requestsFolder)).toEqual([])

      await project.getByRole('button', { name: text.remove }).click()
      await expect(toast(page, text.folderRemoved)).toBeVisible()
      await expect(project.getByRole('button', { name: text.remove })).toHaveCount(0)
      expect((await settingsOf(page)).projectFolder).toBeNull()
    })
  })
}

test('the choices of test mode are kept for the run only', async ({ desktop }) => {
  const first = await desktop.launch()
  await open(first.page, '/settings')
  const standIn = path.join(desktop.home, 'stand-in')
  await mkdir(path.join(standIn, 'src', 'patterns'), { recursive: true })
  await writeFile(path.join(standIn, 'package.json'), JSON.stringify({ name: 'ui-live-dictionary' }))
  await choose(first.electronApp, standIn)
  await row(first.page, 'Project folder').getByRole('button', { name: 'Choose…' }).click()
  await expect.poll(async () => (await settingsOf(first.page)).projectFolder).toBe('~/stand-in')
  await first.quit()

  const second = await desktop.launch()
  await open(second.page, '/settings')
  expect((await settingsOf(second.page)).projectFolder).toBeNull()
  // And nothing was written into a configuration folder.
  expect(await readdir(desktop.home)).not.toContain('.config')
})
