import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import type { ElectronApplication, Page } from '@playwright/test'
import { CLIENT, expect, open, PNG, ROOT, test, trackErrors } from './fixtures.ts'

/*
 * The assistant in the desktop application, against the scripted server (ASSISTANT_MOCK=1: `mock:<keyword>` in a
 * message selects an answer, see server/assistant/mock.ts). Nothing here calls an AI model.
 */

const field = (page: Page) => page.locator('[data-composer] textarea')
const answers = (page: Page) => page.locator('[data-message="assistant"]')

async function ask(page: Page, text: string) {
  const before = await answers(page).count()
  await field(page).fill(text)
  await page.locator('[data-send]').click()
  await expect(answers(page)).toHaveCount(before + 1)
  await expect(answers(page).last()).not.toHaveAttribute('data-state', 'streaming', { timeout: 30_000 })
  await expect(page.locator('[data-stop]')).toHaveCount(0)
}

/** How many requests to the assistant the application is still answering (desktop/test-hooks.ts). */
const waiting = (app: ElectronApplication) => app.evaluate(() => (globalThis as unknown as { __uldTest: { waiting: () => number } }).__uldTest.waiting())

/** What the usage ledger of this start of the application has counted (test mode keeps it in memory). */
const counted = (page: Page) =>
  page.evaluate(async (client) => {
    const response = await fetch('/api/assistant/usage', { headers: client })
    return ((await response.json()) as { records: Array<{ outcome: string; input: number; output: number; ms: number; partial?: true }> }).records
  }, CLIENT)

/** The names in the project's own pattern-requests folder (it must not change), or null when there is none. */
const projectRequests = async () => (await readdir(path.join(ROOT, 'pattern-requests')).catch(() => null))?.sort() ?? null

test.describe('assistant in the application', () => {
  test('an answer arrives streamed, in more than one step', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const errors = trackErrors(page)
    await open(page, '/assistant')
    await expect(field(page)).toBeVisible()
    // Record how long the answer's text is whenever it changes.
    await page.evaluate(() => {
      const lengths: number[] = []
      ;(window as unknown as { __lengths: number[] }).__lengths = lengths
      new MutationObserver(() => {
        const answer = [...document.querySelectorAll('[data-message="assistant"]')].at(-1)
        const length = answer?.textContent?.length ?? 0
        if (length && lengths.at(-1) !== length) lengths.push(length)
      }).observe(document.body, { childList: true, subtree: true, characterData: true })
    })
    await field(page).fill('Take your time mock:slow')
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-stop]')).toBeVisible()
    await expect(answers(page).last()).toContainText('Sentence 3 of a long scripted answer')
    await page.locator('[data-stop]').click()
    await expect(answers(page).last()).toHaveAttribute('data-state', 'stopped')
    const lengths = await page.evaluate(() => (window as unknown as { __lengths: number[] }).__lengths)
    const growing = lengths.filter((length, index) => index > 0 && length > lengths[index - 1])
    expect(growing.length).toBeGreaterThan(1)
    expect(errors).toEqual([])
  })

  test('Stop ends a running answer and the composer is usable again', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await open(page, '/assistant')
    await field(page).fill('Take your time mock:slow')
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-stop]')).toBeVisible()
    await expect(answers(page).last()).toContainText('Sentence 2 of a long scripted answer')
    await page.locator('[data-stop]').click()
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'stopped')
    await expect(answer).toContainText('You stopped this answer.')
    await expect(page.locator('[data-stop]')).toHaveCount(0)
    await expect(field(page)).toBeEnabled()
    await ask(page, 'And now something short mock:markdown')
    await expect(answers(page).last()).toHaveAttribute('data-state', 'done')
  })

  /*
   * The window has no connection that would close when the page gives a request up, and until an answer has begun
   * the browser engine tells the application nothing (desktop/bridge.ts). The page says it instead, and a window
   * that is gone says it for everything its page was waiting for. The scripted model lets its answer wait for
   * twenty seconds here (mock:wait): a request that ends within a few was ended by the application.
   */
  test('Stop before the answer has begun ends the request at once, and it is counted as stopped', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/assistant')
    await field(page).fill('Think first mock:wait')
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-stop]')).toBeVisible()
    // The request has arrived, and nothing of an answer yet.
    await expect.poll(() => waiting(electronApp)).toBe(1)
    await expect(answers(page).last()).toHaveAttribute('data-state', 'streaming')
    await expect(answers(page).last()).not.toContainText('The answer after a long wait.')

    await page.locator('[data-stop]').click()
    await expect(answers(page).last()).toHaveAttribute('data-state', 'stopped')
    await expect(page.locator('[data-stop]')).toHaveCount(0)
    await expect.poll(() => waiting(electronApp), { timeout: 5_000 }).toBe(0)
    const records = await counted(page)
    expect(records).toHaveLength(1)
    expect(records[0]).toMatchObject({ outcome: 'stopped', input: 0, output: 0, partial: true })
    expect(records[0].ms).toBeLessThan(10_000)

    // The conversation goes on: the next request is answered.
    await ask(page, 'And now something short mock:markdown')
    await expect(answers(page).last()).toHaveAttribute('data-state', 'done')
    expect((await counted(page)).map((entry) => entry.outcome)).toEqual(['stopped', 'ok'])
  })

  test('a window that is closed ends what its page was waiting for, and the application opens a window again', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/assistant')
    await field(page).fill('Think first mock:wait')
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-stop]')).toBeVisible()
    await expect.poll(() => waiting(electronApp)).toBe(1)

    // The red button of the window. The application stays (as on a Mac), without a window.
    await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].close())
    await expect.poll(() => electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(0)
    await expect.poll(() => waiting(electronApp), { timeout: 5_000 }).toBe(0)

    // A click on the icon in the Dock: a window again, and the request is in the statistics as stopped.
    const again = electronApp.waitForEvent('window')
    await electronApp.evaluate(({ app }) => void app.emit('activate'))
    const next = await again
    await expect(next.locator('[data-app-shell]')).toBeVisible()
    expect(await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(1)
    const records = await counted(next)
    expect(records).toHaveLength(1)
    expect(records[0]).toMatchObject({ outcome: 'stopped', input: 0, output: 0 })
    expect(records[0].ms).toBeLessThan(10_000)
  })

  test('a page that is loaded again no longer waits for what the page before it had asked', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/assistant')
    await field(page).fill('Think first mock:wait')
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-stop]')).toBeVisible()
    await expect.poll(() => waiting(electronApp)).toBe(1)

    await page.reload()
    await expect(page.locator('[data-app-shell]')).toBeVisible()
    await expect.poll(() => waiting(electronApp), { timeout: 5_000 }).toBe(0)
    const records = await counted(page)
    expect(records).toHaveLength(1)
    expect(records[0]).toMatchObject({ outcome: 'stopped', input: 0, output: 0 })
    expect(records[0].ms).toBeLessThan(10_000)
  })

  test('asked to quit twice while an answer is awaited, the application ends once and in order', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await open(page, '/assistant')
    await field(page).fill('Think first mock:wait')
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-stop]')).toBeVisible()
    await expect.poll(() => waiting(electronApp)).toBe(1)

    const child = electronApp.process()
    const ended = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve) => child.once('exit', (code, signal) => resolve({ code, signal })))
    const began = Date.now()
    // ⌘Q, and ⌘Q again while the first is still being dealt with: the second waits with the first (desktop/leave.ts).
    await electronApp
      .evaluate(({ app }) => {
        app.quit()
        setTimeout(() => app.quit(), 0)
        setTimeout(() => app.quit(), 25)
      })
      .catch(() => undefined)
    expect(await ended).toEqual({ code: 0, signal: null })
    // What was open was hung up and noted at once: the end did not have to wait out the three seconds it allows.
    expect(Date.now() - began).toBeLessThan(3_000)
  })

  test('a pasted image is attached and sent with the message', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await open(page, '/assistant')
    await field(page).focus()
    await page.evaluate((bytes) => {
      const data = new DataTransfer()
      data.items.add(new File([new Uint8Array(bytes)], 'pasted.png', { type: 'image/png' }))
      document.querySelector('[data-composer] textarea')!.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
    }, [...PNG])
    const attached = page.locator('[data-composer]').getByRole('list', { name: 'Attached images' }).getByRole('listitem')
    await expect(attached).toHaveCount(1)
    await ask(page, 'What is this called? mock:markdown')
    await expect(page.locator('[data-message="user"]').last().locator('img')).toHaveCount(1)
    await expect(attached).toHaveCount(0)
  })

  test('a file dropped on the assistant is attached, and the window does not navigate', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await open(page, '/assistant')
    await expect(field(page)).toBeVisible()
    const before = page.url()
    const prevented = await page.evaluate((bytes) => {
      const data = new DataTransfer()
      data.items.add(new File([new Uint8Array(bytes)], 'dropped.png', { type: 'image/png' }))
      const target = document.querySelector('[data-page-fill]')!
      target.dispatchEvent(new DragEvent('dragenter', { dataTransfer: data, bubbles: true, cancelable: true }))
      target.dispatchEvent(new DragEvent('dragover', { dataTransfer: data, bubbles: true, cancelable: true }))
      const drop = new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true })
      target.dispatchEvent(drop)
      return drop.defaultPrevented
    }, [...PNG])
    expect(prevented).toBe(true)
    await expect(page.locator('[data-composer]').getByRole('list', { name: 'Attached images' }).getByRole('listitem')).toHaveCount(1)
    expect(page.url()).toBe(before)
  })

  test('a proposed pattern is noted under the test home, listed in the requests dialog, never in the project', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const errors = trackErrors(page)
    const before = await projectRequests()
    const name = `Desktop Test Pattern ${Date.now().toString(36)}`
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    await open(page, '/assistant')
    await ask(page, `Add this mock:propose ${name}`)
    const proposal = answers(page).last().locator('[data-proposal]')
    await expect(proposal).toHaveAttribute('data-proposal', 'open')
    const folder = path.join(desktop.home, 'ui-live-dictionary-assistant-mock', 'pattern-requests')
    // Nothing is written before the confirmation.
    expect(await readdir(folder).catch(() => [])).not.toContain(`${slug}.md`)

    await proposal.getByRole('button', { name: 'Add as a request' }).click()
    await expect(proposal).toHaveAttribute('data-proposal', 'saved')
    await expect.poll(() => readdir(folder).catch(() => [] as string[])).toContain(`${slug}.md`)
    expect(await readFile(path.join(folder, `${slug}.md`), 'utf8')).toContain(name)
    // The project's own folder is untouched.
    expect(await projectRequests()).toEqual(before)

    await proposal.getByRole('button', { name: 'Show requests' }).click()
    const dialog = page.getByRole('dialog', { name: 'Pattern requests' })
    await expect(dialog.locator(`[data-request="${slug}"]`)).toContainText(name)
    await page.keyboard.press('Escape')
    expect(await projectRequests()).toEqual(before)
    expect(errors).toEqual([])
  })

  test('the statistics page shows the requests that were counted', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await open(page, '/assistant/statistics')
    await expect(page.locator('[data-statistics-page]')).toHaveAttribute('data-statistics-page', 'ready')
    await expect(page.getByText('No requests counted yet')).toBeVisible()

    await open(page, '/assistant')
    await ask(page, 'First mock:markdown')
    await ask(page, 'Second mock:markdown')
    await open(page, '/assistant/statistics')
    await expect(page.locator('[data-statistics-page]')).toHaveAttribute('data-statistics-page', 'ready')
    const requests = page.locator('[data-stat-tile]').filter({ hasText: /^Requests/ })
    await expect(requests.locator('[data-stat-value]')).toHaveText('2')
    await expect(requests).toContainText('on 1 day')
    await expect(page.locator('[data-statistics-requests] tbody tr')).toHaveCount(2)
  })

  test('the assistant answers in German when the application does', async ({ desktop }) => {
    const { page } = await desktop.launch({ settings: { language: 'de' } })
    await open(page, '/assistant')
    await expect(page.getByRole('heading', { name: 'Wonach suchst du?' })).toBeVisible()
    await ask(page, 'Haben wir das? mock:search tooltip')
    await expect(answers(page).last().locator('[data-activity="search_library"]')).toContainText('Bibliothek durchsucht')
  })
})

test.describe('the assistant\'s endpoints', () => {
  test('answer only a request with the application\'s header', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const status = await page.evaluate(async (client) => {
      const without = await fetch('/api/assistant/status')
      const withHeader = await fetch('/api/assistant/status', { headers: client })
      return { without: without.status, withHeader: withHeader.status, body: await withHeader.json() }
    }, CLIENT)
    expect([403, 404]).toContain(status.without)
    expect(status.withHeader).toBe(200)
    expect(status.body).toMatchObject({ ok: true, mock: true })
  })
})
