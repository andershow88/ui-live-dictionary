import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'
import { seedSettings, unfold, walkWithTab } from './helpers.ts'

/**
 * Assistant → Statistics, end to end, against the scripted server (`ASSISTANT_MOCK=1`, set for the preview
 * server in playwright.config.ts). In test mode the server keeps its usage ledgers in memory, one per name, and
 * every test here names its own (`x-assistant-ledger`), so tests neither see each other's requests nor a real
 * ledger. Nothing here may run against a real key: a test would fill or delete the statistics of the person who
 * owns it. The first test of each file run checks the mode and the others are skipped when it is not the test mode.
 */

const API = '/api/assistant'
const CLIENT = { 'x-assistant-client': 'ui-live-dictionary' }
const LEDGER = 'x-assistant-ledger'
const PREFERENCES_KEY = 'ui-live-dictionary:assistant'

// Days are the calendar days of the computer: the tests pin its time zone, and most of them its clock.
test.use({ timezoneId: 'Europe/Berlin', locale: 'en-US' })

let mock = false
test.beforeAll(async ({ request }) => {
  const response = await request.get(`${API}/status`, { headers: CLIENT })
  mock = response.ok() && (await response.json()).mock === true
})
test.beforeEach(() => {
  test.skip(!mock, 'The preview server does not run in test mode (ASSISTANT_MOCK=1): the statistics tests never run against a real ledger.')
})

/** Saturday 19 December 2026, half past three in the afternoon, in Berlin. */
const NOW = new Date('2026-12-19T15:30:00+01:00')

interface Seed {
  v: 1
  id: string
  at: number
  ms: number
  model: string
  effort: string
  conversation?: string
  input: number
  cacheRead: number
  cacheWrite: number
  output: number
  thinking?: number
  searches: number
  cost: number | null
  outcome: string
  stop?: string
  partial?: true
}

const record = (id: string, when: string, extra: Partial<Seed> = {}): Seed => ({ v: 1, id, at: Date.parse(when), ms: 2000, model: 'claude-fable-5-2', effort: 'high', input: 1000, cacheRead: 0, cacheWrite: 0, output: 500, searches: 0, cost: 0.5, outcome: 'ok', ...extra })

/**
 * Counting began on 6 October. The last 30 days (20 November to 19 December) hold five requests that cost
 * $5.75 as far as they have an estimate; the 30 days before hold one of $2.30; December so far makes $3.75.
 */
const RECORDS: Seed[] = [
  record('r0', '2026-10-06T10:00:00+02:00', { conversation: 'c-old', cost: 1, input: 10_000, output: 1000 }),
  record('r1', '2026-10-30T10:00:00+01:00', { conversation: 'c-old', cost: 2.3, input: 10_000, output: 1000 }),
  record('r2', '2026-11-25T09:00:00+01:00', { conversation: 'c-a', effort: 'xhigh', cost: 2, input: 20_000, cacheRead: 30_000, output: 4000, thinking: 1000, searches: 2, ms: 10_000 }),
  record('r3', '2026-12-03T11:00:00+01:00', { conversation: 'c-a', model: 'claude-opus-5-6', effort: 'medium', cost: 0.5, input: 1000, output: 500, ms: 3000 }),
  record('r4', '2026-12-18T14:00:00+01:00', { conversation: 'c-b', cost: 3, input: 40_000, cacheRead: 10_000, output: 6000, ms: 20_000 }),
  record('r5', '2026-12-19T09:10:00+01:00', { conversation: 'c-b', model: 'claude-haiku-5-5', effort: 'low', cost: null, input: 2000, output: 300, ms: 1000 }),
  record('r6', '2026-12-19T10:00:00+01:00', { conversation: 'c-c', cost: 0.25, input: 3000, output: 0, ms: 5000, outcome: 'stopped', stop: 'client', partial: true }),
]

/** Uncaught exceptions and console errors, without the failed requests a test provokes on purpose. */
function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    const text = message.text()
    if (/clipboard/i.test(text) || /Failed to load resource/.test(text)) return
    errors.push(`console: ${text}`)
  })
  return errors
}

/** A ledger of this test alone: the page and the test both name it with every request. */
async function ownLedger(page: Page, info: TestInfo) {
  const name = `e2e-${info.project.name}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  await page.setExtraHTTPHeaders({ [LEDGER]: name })
  const headers = { ...CLIENT, [LEDGER]: name }
  return {
    name,
    seed: async (records: Seed[]) => expect((await page.request.put(`${API}/usage`, { headers, data: { records } })).status()).toBe(200),
    read: async () => ((await (await page.request.get(`${API}/usage`, { headers })).json()) as { records: Seed[]; mock: boolean; location: string | null }),
  }
}

/** What the statistics page was last set to, before the first load (kept on reload). */
async function seedPreferences(page: Page, preferences: Record<string, unknown>) {
  await page.addInitScript(
    ({ key, state }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ state, version: 1 }))
    },
    { key: PREFERENCES_KEY, state: preferences },
  )
}

/** The page with the example requests, at the pinned moment. */
async function openSeeded(page: Page, info: TestInfo, records: Seed[] = RECORDS) {
  const ledger = await ownLedger(page, info)
  await ledger.seed(records)
  await page.clock.setFixedTime(NOW)
  await page.goto('/assistant/statistics')
  await expect(page.locator('[data-statistics-page]')).toHaveAttribute('data-statistics-page', 'ready')
  return ledger
}

const tile = (page: Page, label: string) => page.locator('[data-stat-tile]').filter({ hasText: new RegExp(`^${label}`) })
const value = (page: Page, label: string) => tile(page, label).locator('[data-stat-value]')
const range = (page: Page) => page.locator('[data-statistics-range]')
const card = (page: Page, name: string) => page.getByRole('region', { name, exact: true })
const pick = (page: Page, group: string, name: string) => page.getByRole('radiogroup', { name: group, exact: true }).getByRole('radio', { name, exact: true }).click()

/** The readout lies inside the chart it belongs to. */
async function expectInside(readout: Locator, chart: Locator) {
  const [inner, outer] = [await readout.boundingBox(), await chart.boundingBox()]
  expect(inner && outer).toBeTruthy()
  expect(inner!.x).toBeGreaterThanOrEqual(outer!.x - 0.5)
  expect(inner!.x + inner!.width).toBeLessThanOrEqual(outer!.x + outer!.width + 0.5)
}

/** The whole page, not only its first screen: axe leaves out what a scrolling area hides (`unfold`). */
const audit = async (page: Page) => {
  const fold = await unfold(page)
  try {
    return (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`,
    )
  } finally {
    await fold()
  }
}

test.describe('statistics: ways in', () => {
  test('is a sub-item of the assistant in the sidebar, and only one of the two is the current page', async ({ page }, info) => {
    await ownLedger(page, info)
    await page.goto('/assistant')
    const sidebar = page.getByRole('navigation').first()
    const assistant = sidebar.getByRole('link', { name: 'Assistant', exact: true })
    const statistics = sidebar.getByRole('link', { name: 'Statistics', exact: true })
    await expect(assistant).toHaveAttribute('aria-current', 'page')
    await expect(statistics).not.toHaveAttribute('aria-current', 'page')
    // The sub-item sits right below its parent.
    const [parent, child] = [await assistant.boundingBox(), await statistics.boundingBox()]
    expect(child!.y).toBeGreaterThan(parent!.y)
    expect(child!.y - (parent!.y + parent!.height)).toBeLessThan(24)
    expect(child!.x).toBeGreaterThan(parent!.x)

    await statistics.click()
    await expect(page).toHaveURL(/\/assistant\/statistics$/)
    await expect(page.getByRole('heading', { level: 1, name: 'AI statistics' })).toBeVisible()
    await expect(statistics).toHaveAttribute('aria-current', 'page')
    await expect(assistant).not.toHaveAttribute('aria-current', 'page')
    await expect(sidebar.locator('a[aria-current="page"]')).toHaveCount(1)
    // A conversation is a page of the assistant, not of its statistics.
    await page.goto('/assistant/some-conversation')
    await expect(assistant).toHaveAttribute('aria-current', 'page')
    await expect(sidebar.locator('a[aria-current="page"]')).toHaveCount(1)
  })

  test('has an icon of its own in the collapsed sidebar', async ({ page }, info) => {
    await ownLedger(page, info)
    await seedSettings(page, { sidebarCollapsed: true })
    await page.goto('/patterns')
    const sidebar = page.getByRole('navigation').first()
    const link = sidebar.getByRole('link', { name: 'AI statistics', exact: true })
    await expect(link).toBeVisible()
    await link.click()
    await expect(page).toHaveURL(/\/assistant\/statistics$/)
    await expect(link).toHaveAttribute('aria-current', 'page')
    await expect(sidebar.getByRole('link', { name: 'Assistant', exact: true })).not.toHaveAttribute('aria-current', 'page')
  })

  test('is named in German, in the sidebar and on the page', async ({ page }, info) => {
    await seedSettings(page, { language: 'de' })
    await openSeeded(page, info)
    const sidebar = page.getByRole('navigation').first()
    await expect(sidebar.getByRole('link', { name: 'Statistiken', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('heading', { level: 1, name: 'KI-Statistiken' })).toBeVisible()
    await expect(range(page)).toHaveText(/20\. Nov\.\s*–\s*19\. Dez\. 2026 · 30 Tage/)
    // German writes money and counts the German way.
    await expect(value(page, 'Geschätzte Kosten')).toHaveText(/^5,75\s\$$/)
    await expect(value(page, 'Tokens')).toHaveText('116.800')
    await expect(value(page, 'Aus dem Cache gelesen')).toHaveText(/^38\s%$/)
    for (const name of ['Kosten im Zeitverlauf', 'Tokens im Zeitverlauf', 'Anfragen im Zeitverlauf', 'Aufteilung', 'Monatsbudget']) await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()

    // Weeks begin on Monday: 20 November 2026 is a Friday.
    await pick(page, 'Schrittweite', 'Woche')
    const requests = card(page, 'Anfragen im Zeitverlauf')
    await requests.getByRole('button', { name: 'Als Tabelle anzeigen' }).click()
    const weeks = requests.getByRole('rowheader')
    await expect(weeks).toHaveCount(5)
    await expect(weeks.nth(0)).toHaveText(/^20\.\s*–\s*22\. Nov\. 2026$/)
    await expect(weeks.nth(1)).toHaveText(/^23\.\s*–\s*29\. Nov\. 2026$/)
    await expect(weeks.nth(4)).toHaveText(/^14\.\s*–\s*19\. Dez\. 2026$/)
  })

  test('opens from the command palette, the settings and the assistant', async ({ page }, info) => {
    await ownLedger(page, info)
    await page.goto('/patterns')
    await page.keyboard.press('ControlOrMeta+k')
    const palette = page.getByRole('dialog')
    await palette.getByRole('combobox').fill('statistics')
    await palette.getByRole('option', { name: /AI statistics/ }).click()
    await expect(page).toHaveURL(/\/assistant\/statistics$/)

    await page.goto('/settings')
    await page.getByRole('link', { name: 'Open the statistics' }).click()
    await expect(page).toHaveURL(/\/assistant\/statistics$/)

    await page.goto('/assistant')
    await page.getByRole('main').getByRole('link', { name: 'AI statistics', exact: true }).click()
    await expect(page).toHaveURL(/\/assistant\/statistics$/)
    await expect(page.getByRole('heading', { level: 1, name: 'AI statistics' })).toBeVisible()
  })
})

test.describe('statistics: what it shows', () => {
  test('starts empty, says what will be counted, and points to the assistant', async ({ page }, info) => {
    const errors = trackErrors(page)
    const ledger = await ownLedger(page, info)
    await page.goto('/assistant/statistics')
    await expect(page.getByRole('heading', { name: 'No requests counted yet' })).toBeVisible()
    await expect(page.getByText('Messages and images are never stored.')).toBeVisible()
    await expect(page.getByText('Test mode', { exact: true })).toBeVisible()
    await expect(page.locator('[data-statistics-filters]')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Export' })).toHaveCount(0)
    expect((await ledger.read()).records).toEqual([])
    expect(await audit(page)).toEqual([])

    await page.getByRole('link', { name: 'Open the assistant' }).click()
    await expect(page).toHaveURL(/\/assistant$/)
    expect(errors).toEqual([])
  })

  test('counts the requests of a conversation, however each one ended', async ({ page }, info) => {
    test.setTimeout(120_000)
    const errors = trackErrors(page)
    const ledger = await ownLedger(page, info)
    const field = page.locator('[data-composer] textarea')
    const answers = page.locator('[data-message="assistant"]')
    const ask = async (text: string) => {
      const before = await answers.count()
      await field.fill(text)
      await page.locator('[data-send]').click()
      await expect(answers).toHaveCount(before + 1)
    }
    const ended = async () => {
      await expect(answers.last()).not.toHaveAttribute('data-state', 'streaming', { timeout: 30_000 })
      await expect(page.locator('[data-stop]')).toHaveCount(0)
    }

    await page.goto('/assistant')
    await expect(field).toBeVisible()
    // One request that is answered.
    await ask('Formatted text mock:markdown')
    await ended()
    // Three requests: the model calls a tool twice before it answers.
    await ask('Find it mock:search tooltip')
    await ended()
    // One request that is declined.
    await ask('No mock:refusal')
    await ended()
    // One request that is stopped while the answer is written.
    await ask('A long one mock:slow')
    await expect(page.locator('[data-stop]')).toBeVisible()
    await page.locator('[data-stop]').click()
    await ended()

    // The server notes a stopped request when its stream has ended, a moment after the browser let go of it.
    await expect.poll(async () => (await ledger.read()).records.length).toBe(6)
    const { records, mock: testMode, location } = await ledger.read()
    expect(testMode).toBe(true)
    // The test server keeps nothing on disk.
    expect(location).toBeNull()
    expect(records.map((entry) => entry.outcome)).toEqual(['ok', 'ok', 'ok', 'ok', 'declined', 'stopped'])
    // A record holds numbers and settings: nothing of what was asked or answered.
    const fields = new Set(['v', 'id', 'at', 'ms', 'model', 'answeredBy', 'effort', 'conversation', 'input', 'cacheRead', 'cacheWrite', 'output', 'thinking', 'searches', 'cost', 'outcome', 'stop', 'error', 'partial'])
    for (const entry of records) expect(Object.keys(entry).filter((key) => !fields.has(key))).toEqual([])
    expect(JSON.stringify(records)).not.toMatch(/Formatted text|tooltip|mock:|A long one/)
    // All of them belong to the one conversation that is open.
    const conversation = page.url().split('/').pop()!
    expect(new Set(records.map((entry) => entry.conversation))).toEqual(new Set([conversation]))

    await page.getByRole('main').getByRole('link', { name: 'AI statistics', exact: true }).click()
    await expect(page.locator('[data-statistics-page]')).toHaveAttribute('data-statistics-page', 'ready')
    await pick(page, 'Period', 'Today')
    await expect(value(page, 'Requests')).toHaveText('6')
    await expect(tile(page, 'Requests')).toContainText('4 answered · 2 not')
    await expect(value(page, 'Conversations')).toHaveText('1')
    await expect(page.locator('[data-statistics-outcomes]').getByRole('img')).toHaveAccessibleName('How the requests ended: Answered 4, Stopped 1, Failed 0, Declined 1')
    await expect(page.locator('[data-statistics-outcomes]')).toContainText('1 request ended before the API reported its output.')
    // Newest first.
    const rows = page.locator('[data-statistics-requests] tbody tr')
    await expect(rows).toHaveCount(6)
    expect(await rows.evaluateAll((list) => list.map((row) => row.getAttribute('data-request-outcome')))).toEqual(['stopped', 'declined', 'ok', 'ok', 'ok', 'ok'])
    // The conversation is kept in this browser, so it is named by its title and leads back to it.
    const link = card(page, 'By conversation').getByRole('link')
    await expect(link).toHaveCount(1)
    await expect(link).toHaveAttribute('href', `/assistant/${conversation}`)
    // The sum on the page is the sum of what the server recorded.
    const sum = records.reduce((total, entry) => total + (entry.cost ?? 0), 0)
    await expect(value(page, 'Estimated cost')).toHaveText(`$${sum.toFixed(2)}`)
    expect(errors).toEqual([])
  })

  test('sums a period into key figures and draws its three charts', async ({ page }, info) => {
    const errors = trackErrors(page)
    await openSeeded(page, info)
    await expect(range(page)).toHaveText(/Nov 20\s*–\s*Dec 19, 2026 · 30 days/)
    await expect(value(page, 'Estimated cost')).toHaveText('$5.75')
    await expect(tile(page, 'Estimated cost')).toContainText('+150%')
    await expect(tile(page, 'Estimated cost')).toContainText('1 request without an estimate')
    await expect(value(page, 'Requests')).toHaveText('5')
    await expect(value(page, 'Tokens')).toHaveText('116.8K')
    await expect(value(page, 'Cost per request')).toHaveText('$1.44')
    // An average that leaves the request without an estimate out says so.
    await expect(tile(page, 'Cost per request')).toContainText('average of 4 requests with an estimate')
    await expect(value(page, 'Read from the cache')).toHaveText('38%')
    await expect(value(page, 'Web searches')).toHaveText('2')
    await expect(value(page, 'Conversations')).toHaveText('3')
    await expect(value(page, 'Response time')).toHaveText(/^8\.5\ssec$/)

    // A line chart with the period before, a stacked bar chart, a line chart by model.
    const cost = card(page, 'Cost over time')
    await expect(cost.locator('[data-chart-series="cost"] path[fill="none"]')).toHaveCount(1)
    await expect(cost.locator('[data-chart-series="before"] path[stroke-dasharray]')).toHaveCount(1)
    await expect(cost.locator('[data-chart-peak]')).toHaveText('$3.00')
    const tokens = card(page, 'Tokens over time')
    await expect(tokens.locator('[data-chart-bar]')).toHaveCount(4)
    await expect(tokens.locator('[data-chart-peak]')).toHaveText('56K')
    const requests = card(page, 'Requests over time')
    await expect(requests.locator('[data-chart-series]')).toHaveCount(3)
    await expect(requests.getByRole('listitem')).toHaveText(['Claude Fable 5.2', 'Claude Opus 5.6', 'Claude Haiku 5.5'])

    // Every chart fills its card and stays inside it.
    for (const chart of [cost, tokens, requests]) {
      const [surface, box] = [await chart.locator('[data-chart-surface]').boundingBox(), await chart.boundingBox()]
      expect(surface!.width).toBeGreaterThan(box!.width * 0.85)
      expect(surface!.x + surface!.width).toBeLessThanOrEqual(box!.x + box!.width)
    }
    await expect(page.locator('[data-statistics-footnote]')).toContainText('A record holds numbers and settings only: never a message, an image or the API key.')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
    expect(errors).toEqual([])
  })

  test('reads a chart under the pointer, anywhere in the column of a step', async ({ page }, info) => {
    await openSeeded(page, info)
    const cost = card(page, 'Cost over time')
    const surface = cost.locator('[data-chart-surface]')
    const readout = cost.locator('[data-chart-tooltip]')
    await surface.scrollIntoViewIfNeeded()
    const box = (await surface.boundingBox())!
    await expect(readout).toHaveCount(0)

    // The last step, far above its point: the whole column answers, and the readout turns inwards.
    await page.mouse.move(box.x + box.width - 14, box.y + 30)
    await expect(readout).toBeVisible()
    await expect(readout).toContainText('Sat, Dec 19, 2026')
    await expect(readout).toContainText('$0.25')
    await expect(readout).toContainText(/Period before · Thu, Nov 19, 2026/)
    await expectInside(readout, surface)
    // The label of the highest point makes room for the readout.
    await expect(cost.locator('[data-chart-peak]')).toHaveCount(0)

    // The first step, right next to the value axis.
    await page.mouse.move(box.x + 40, box.y + box.height - 40)
    await expect(readout).toContainText('Fri, Nov 20, 2026')
    await expectInside(readout, surface)

    await page.mouse.move(box.x + box.width / 2, box.y - 40)
    await expect(readout).toHaveCount(0)
    await expect(cost.locator('[data-chart-peak]')).toBeVisible()

    // The bars read the parts of the stack and their sum.
    const tokens = card(page, 'Tokens over time')
    const bars = tokens.locator('[data-chart-surface]')
    await bars.scrollIntoViewIfNeeded()
    const bar = (await tokens.locator('[data-chart-bar="5"]').boundingBox())!
    await page.mouse.move(bar.x + bar.width / 2, (await bars.boundingBox())!.y + 20)
    const parts = tokens.locator('[data-chart-tooltip]')
    await expect(parts).toContainText('Wed, Nov 25, 2026')
    await expect(parts).toContainText(/4,000\s*Output/)
    await expect(parts).toContainText(/30,000\s*Read from the cache/)
    await expect(parts).toContainText(/54,000\s*Total/)
    await expectInside(parts, bars)
  })

  test('reads a chart with the keyboard and announces each step', async ({ page }, info) => {
    await openSeeded(page, info)
    const cost = card(page, 'Cost over time')
    const surface = cost.locator('[data-chart-surface]')
    await surface.focus()
    await expect(surface).toBeFocused()
    await expect(surface).toHaveAccessibleName('Cost over time')
    await expect(surface).toHaveAccessibleDescription('Use the left and right arrow keys to read the values step by step.')

    await page.keyboard.press('End')
    await expect(surface).toHaveAttribute('data-active', '29')
    await expect(cost.locator('[data-chart-tooltip]')).toContainText('Sat, Dec 19, 2026')
    await expect(surface.locator('[aria-live="polite"]')).toHaveText('Sat, Dec 19, 2026: Cost $0.25, Period before $0.00')
    await page.keyboard.press('ArrowLeft')
    await expect(surface.locator('[aria-live="polite"]')).toHaveText('Fri, Dec 18, 2026: Cost $3.00, Period before $0.00')
    await page.keyboard.press('Home')
    await expect(surface).toHaveAttribute('data-active', '0')
    await page.keyboard.press('Escape')
    await expect(cost.locator('[data-chart-tooltip]')).toHaveCount(0)
    await expect(surface).toBeFocused()

    // The key that walks the steps does not scroll the page away.
    await surface.focus()
    const before = await page.evaluate(() => document.querySelector('main')?.scrollTop ?? window.scrollY)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('End')
    expect(await page.evaluate(() => document.querySelector('main')?.scrollTop ?? window.scrollY)).toBe(before)
  })

  test('shows the keyboard focus on every control and every chart', async ({ page, browserName }, info) => {
    test.skip(browserName !== 'chromium', 'WebKit walks with Alt+Tab')
    test.setTimeout(120_000)
    await openSeeded(page, info)
    const { faults, stops } = await walkWithTab(page, '[data-statistics-page]', { limit: 90, pause: 150 })
    expect(faults).toEqual([])
    expect(stops).toBeGreaterThan(12)
  })

  test('gives every chart as a table with the same numbers', async ({ page }, info) => {
    await openSeeded(page, info)
    const cost = card(page, 'Cost over time')
    await cost.getByRole('button', { name: 'Show as table' }).click()
    await expect(cost.locator('[data-chart-surface]')).toHaveCount(0)
    await expect(cost.getByRole('columnheader')).toHaveText(['Period', 'Cost', 'Period before'])
    await expect(cost.getByRole('row')).toHaveCount(31)
    await expect(cost.getByRole('row').nth(6)).toHaveText(/Wed, Nov 25, 2026\s*\$2\.00\s*\$0\.00/)
    // The tenth day of the period stands next to the tenth day of the period before: 30 October.
    await expect(cost.getByRole('row').nth(10)).toHaveText(/Sun, Nov 29, 2026\s*\$0\.00\s*\$2\.30/)
    // The table scrolls inside its card and can be reached with the keyboard.
    const scroller = cost.getByRole('group', { name: 'Cost over time' })
    await expect(scroller).toHaveAttribute('tabindex', '0')
    expect(await scroller.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true)
    expect(await audit(page)).toEqual([])

    await cost.getByRole('button', { name: 'Show as chart' }).click()
    await expect(cost.locator('[data-chart-surface]')).toBeVisible()
    await expect(cost.getByRole('table')).toHaveCount(0)
  })

  test('breaks the period down and lists its requests', async ({ page }, info) => {
    await openSeeded(page, info)
    const models = card(page, 'By model').locator('[data-ranked-row]')
    await expect(models).toHaveCount(3)
    await expect(models.nth(0)).toContainText('Claude Fable 5.2')
    await expect(models.nth(0)).toContainText('$5.25')
    await expect(models.nth(2)).toContainText('no estimate')
    // The longest bar is the largest value; a model without an estimate has no bar.
    const widths = await models.evaluateAll((rows) => rows.map((row) => row.querySelector<HTMLElement>('[aria-hidden] > div')!.getBoundingClientRect().width))
    expect(widths[0]).toBeGreaterThan(widths[1] * 5)
    expect(widths[2]).toBe(0)
    await expect(card(page, 'By thinking mode').locator('[data-ranked-row]')).toHaveText([/^Low/, /^Medium/, /^High/, /^Extra high/])
    // None of these conversations is kept in this browser: they are told apart by their day, not linked.
    await expect(card(page, 'By conversation').getByRole('link')).toHaveCount(0)
    await expect(card(page, 'By conversation')).toContainText('Conversation of Dec 19, 2026')
    await expect(card(page, 'By conversation')).toContainText('A title is shown for conversations that are kept in this browser.')
    // One of the two requests of the largest conversation has no estimate: its sum names what it leaves out.
    await expect(card(page, 'By conversation').locator('[data-ranked-row]').first()).toContainText('$3.00')
    await expect(card(page, 'By conversation').locator('[data-ranked-row]').first()).toContainText('2 requests · 58.3K tokens · 1 without an estimate')
    await expect(card(page, 'By conversation').locator('[data-ranked-row]').nth(1)).not.toContainText('without an estimate')

    await pick(page, 'Measure of the breakdown', 'Tokens')
    await expect(models.nth(0)).toContainText('113K')
    await expect(models.nth(0)).toContainText('3 requests · $5.25')

    const rows = page.locator('[data-statistics-requests] tbody tr')
    await expect(rows).toHaveCount(5)
    // Between a date and a time the browsers write "," or "at", each from its own language data.
    await expect(rows.nth(0)).toHaveText(/Dec 19, 2026(,| at) 10:00\sAM\s*Claude Fable 5\.2\s*High\s*3,000\s*0\s*–\s*0\s*≥ \$0\.25\s*5\ssec\s*Stopped/)
    await expect(rows.nth(1)).toHaveText(/Claude Haiku 5\.5\s*Low\s*2,000\s*0\s*300\s*0\s*–\s*1\ssec\s*Answered/)
  })
})

test.describe('statistics: periods and steps', () => {
  test('shows any period: presets, a range chosen by hand, and remembers the choice', async ({ page }, info) => {
    const errors = trackErrors(page)
    await openSeeded(page, info)
    await pick(page, 'Period', '7 days')
    await expect(range(page)).toHaveText(/Dec 13\s*–\s*19, 2026 · 7 days/)
    await expect(value(page, 'Requests')).toHaveText('3')
    await pick(page, 'Period', 'Today')
    await expect(range(page)).toHaveText('Dec 19, 2026 · 1 day')
    await expect(value(page, 'Requests')).toHaveText('2')
    // Today is drawn hour by hour, and only as far as the day has come.
    const requests = card(page, 'Requests over time')
    await requests.getByRole('button', { name: 'Show as table' }).click()
    await expect(requests.getByRole('rowheader')).toHaveCount(16)
    await expect(requests.getByRole('rowheader').last()).toHaveText(/Sat, Dec 19(,| at) 3\sPM/)
    await requests.getByRole('button', { name: 'Show as chart' }).click()

    await pick(page, 'Period', '90 days')
    await expect(range(page)).toHaveText(/Sep 21\s*–\s*Dec 19, 2026 · 90 days · counted since Oct 6, 2026/)
    await pick(page, 'Period', 'This month')
    await expect(range(page)).toHaveText(/Dec 1\s*–\s*19, 2026 · 19 days/)
    await expect(value(page, 'Estimated cost')).toHaveText('$3.75')
    await pick(page, 'Period', 'All time')
    await expect(range(page)).toHaveText(/Oct 6\s*–\s*Dec 19, 2026 · 75 days/)
    await expect(value(page, 'Requests')).toHaveText('7')
    // Nothing was counted before, so nothing is compared.
    await expect(tile(page, 'Requests')).not.toContainText('%')

    await pick(page, 'Period', 'Custom')
    const fields = page.getByRole('group', { name: 'Start and end of the period' })
    await expect(fields.getByLabel('From')).toHaveValue('2026-10-06')
    await expect(fields.getByLabel('To')).toHaveValue('2026-12-19')
    await fields.getByLabel('From').fill('2026-12-01')
    await fields.getByLabel('To').fill('2026-12-03')
    await expect(range(page)).toHaveText('3 days')
    await expect(value(page, 'Requests')).toHaveText('1')
    await expect(value(page, 'Estimated cost')).toHaveText('$0.50')
    // A day in the future is not taken over.
    await expect(fields.getByLabel('To')).toHaveAttribute('max', '2026-12-19')

    await page.reload()
    await expect(page.locator('[data-statistics-page]')).toHaveAttribute('data-statistics-page', 'ready')
    await expect(page.getByRole('radiogroup', { name: 'Period' }).getByRole('radio', { name: 'Custom' })).toBeChecked()
    await expect(page.getByRole('group', { name: 'Start and end of the period' }).getByLabel('From')).toHaveValue('2026-12-01')
    await expect(range(page)).toHaveText('3 days')
    await expect(value(page, 'Requests')).toHaveText('1')
    expect(errors).toEqual([])
  })

  test('leaves the time before counting began empty instead of drawing zeros', async ({ page }, info) => {
    await seedPreferences(page, { statisticsRange: 'year' })
    await openSeeded(page, info)
    await expect(range(page)).toHaveText(/Jan 1\s*–\s*Dec 19, 2026 · 353 days · counted since Oct 6, 2026/)
    await expect(page.locator('[data-statistics-footnote]')).toContainText('Counted since Oct 6, 2026. Requests made before that are not included.')
    const cost = card(page, 'Cost over time')
    const surface = cost.locator('[data-chart-surface]')
    // The line begins in October: its first point lies in the right part of the plot.
    const line = (await cost.locator('[data-chart-series="cost"] path[fill="none"]').boundingBox())!
    const box = (await surface.boundingBox())!
    expect(line.x).toBeGreaterThan(box.x + box.width * 0.6)
    // A week in spring reads "–", not "$0.00".
    await surface.scrollIntoViewIfNeeded()
    const at = (await surface.boundingBox())!
    await page.mouse.move(at.x + at.width * 0.3, at.y + at.height / 2)
    const readout = cost.locator('[data-chart-tooltip]')
    await expect(readout).toBeVisible()
    await expect(readout).toContainText('–')
    await expect(readout).not.toContainText('$')
    // And the table has no rows for it.
    await cost.getByRole('button', { name: 'Show as table' }).click()
    await expect(cost.getByRole('rowheader')).toHaveCount(11)
    await expect(cost.getByRole('rowheader').first()).toHaveText(/Oct 4\s*–\s*10, 2026/)
  })

  test('offers the steps that fit the period', async ({ page }, info) => {
    await openSeeded(page, info)
    const steps = page.getByRole('radiogroup', { name: 'Step' })
    await expect(steps.getByRole('radio', { name: 'Auto' })).toBeChecked()
    await expect(steps.getByRole('radio', { name: 'Hour' })).toBeDisabled()
    const tokens = card(page, 'Tokens over time')
    await expect(tokens.locator('[data-chart-bar]')).toHaveCount(4)

    await steps.getByRole('radio', { name: 'Week' }).click()
    await expect(tokens.locator('[data-chart-bar]')).toHaveCount(3)
    await tokens.getByRole('button', { name: 'Show as table' }).click()
    // Weeks from Sunday in English.
    await expect(tokens.getByRole('rowheader')).toHaveText([/Nov 20\s*–\s*21, 2026/, /Nov 22\s*–\s*28, 2026/, /Nov 29\s*–\s*Dec 5, 2026/, /Dec 6\s*–\s*12, 2026/, /Dec 13\s*–\s*19, 2026/])
    await steps.getByRole('radio', { name: 'Month' }).click()
    await expect(tokens.getByRole('rowheader')).toHaveText([/Nov 20\s*–\s*30, 2026/, /Dec 1\s*–\s*19, 2026/])

    // The step is kept; where it does not fit, the fitting one takes over.
    await pick(page, 'Period', 'Today')
    await expect(steps.getByRole('radio', { name: 'Auto' })).toBeChecked()
    await expect(steps.getByRole('radio', { name: 'Month' })).toBeDisabled()
    await pick(page, 'Period', '30 days')
    await expect(steps.getByRole('radio', { name: 'Month' })).toBeChecked()

    // With the keyboard: the arrows move over the steps that are offered.
    await steps.getByRole('radio', { name: 'Month' }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(steps.getByRole('radio', { name: 'Week' })).toBeChecked()
    await page.keyboard.press('ArrowLeft')
    await expect(steps.getByRole('radio', { name: 'Day' })).toBeChecked()
    await page.keyboard.press('ArrowLeft')
    // "Hour" is skipped: it does not fit.
    await expect(steps.getByRole('radio', { name: 'Auto' })).toBeChecked()
  })
})

test.describe('statistics: control', () => {
  test('compares the month with a budget and draws it into the running total', async ({ page }, info) => {
    await openSeeded(page, info)
    const budget = page.locator('[data-statistics-budget]')
    await expect(budget.getByRole('button', { name: 'Set budget' })).toBeDisabled()
    await budget.getByRole('spinbutton').fill('5')
    await budget.getByRole('spinbutton').press('Enter')
    await expect(budget.locator('[data-budget-spent]')).toHaveText('$3.75')
    await expect(budget).toContainText('of $5.00')
    await expect(budget.getByRole('meter')).toHaveAttribute('aria-valuenow', '75')
    await expect(budget.getByRole('meter')).toHaveAttribute('data-meter', 'within')
    // 18 days and 15.5 hours of 31 are over: at this pace the month ends above the budget.
    await expect(budget.locator('[data-budget-projection]')).toHaveText('At the pace so far the month ends at about $6.23, above the budget.')
    // One request of December has no estimate: the month's sum says that it is missing.
    await expect(budget.locator('[data-budget-unpriced]')).toHaveText('1 request has no estimate and is missing here.')

    // The limit belongs to a month and to a sum: it is drawn for neither the last 30 days nor the steps.
    const cost = card(page, 'Cost over time')
    await expect(cost.locator('[data-chart-limit]')).toHaveCount(0)
    await cost.getByRole('radio', { name: 'Running total' }).click()
    await expect(cost.locator('[data-chart-limit]')).toHaveCount(0)
    await pick(page, 'Period', 'This month')
    await expect(cost.locator('[data-chart-limit]')).toHaveText('Budget $5.00')
    await cost.getByRole('button', { name: 'Show as table' }).click()
    await expect(cost.getByRole('columnheader')).toHaveText(['Period', 'Cost so far', 'Period before'])
    await expect(cost.getByRole('row').last()).toHaveText(/Sat, Dec 19, 2026\s*\$3\.75\s*\$2\.00/)

    // A smaller budget is used up; the warning is a text with a sign, not a colour alone.
    await budget.getByRole('button', { name: 'Change' }).click()
    await budget.getByRole('spinbutton').fill('3')
    await budget.getByRole('button', { name: 'Set budget' }).click()
    await expect(budget.locator('[data-budget-state]')).toHaveAttribute('data-budget-state', 'over')
    await expect(budget.locator('[data-budget-state]')).toHaveText('The budget is used up.')
    await expect(budget.getByRole('meter')).toHaveAttribute('aria-valuetext', '125%')

    // The budget stays after a reload, and it can be removed.
    await page.reload()
    await expect(page.locator('[data-statistics-budget] [data-budget-state]')).toHaveText('The budget is used up.')
    await page.locator('[data-statistics-budget]').getByRole('button', { name: 'Change' }).click()
    await page.locator('[data-statistics-budget]').getByRole('button', { name: 'Remove budget' }).click()
    await expect(page.locator('[data-statistics-budget]').getByRole('button', { name: 'Set budget' })).toBeVisible()
    await expect(page.locator('[data-statistics-budget] [data-budget-spent]')).toHaveCount(0)
  })

  test('exports the requests of the period as CSV and as JSON', async ({ page }, info) => {
    await openSeeded(page, info)
    const save = async (name: string) => {
      const download = page.waitForEvent('download')
      await page.getByRole('button', { name: 'Export' }).click()
      await page.getByRole('menuitem', { name }).click()
      const file = await download
      return { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') }
    }
    const csv = await save('Requests of this period as CSV')
    expect(csv.name).toBe('ai-usage_2026-11-20_2026-12-19.csv')
    const lines = csv.text.trimEnd().split('\r\n')
    expect(lines).toHaveLength(6)
    expect(lines[0]).toBe('started,model,answered_by,thinking_depth,conversation,input_tokens,cache_read_tokens,cache_write_tokens,output_tokens,thinking_tokens,web_searches,estimated_cost_usd,duration_ms,outcome,stop_reason,error,incomplete')
    expect(lines[1]).toBe('2026-11-25T08:00:00.000Z,claude-fable-5-2,,xhigh,c-a,20000,30000,0,4000,1000,2,2,10000,ok,,,')
    expect(lines[5]).toBe('2026-12-19T09:00:00.000Z,claude-fable-5-2,,high,c-c,3000,0,0,0,,0,0.25,5000,stopped,client,,yes')

    const json = await save('Requests of this period as JSON')
    expect(json.name).toBe('ai-usage_2026-11-20_2026-12-19.json')
    const body = JSON.parse(json.text) as { from: string; to: string; pricesAsOf: string; records: Seed[] }
    expect(body).toMatchObject({ from: '2026-11-20', to: '2026-12-19', pricesAsOf: '2026-12' })
    expect(body.records.map((entry) => entry.id)).toEqual(['r2', 'r3', 'r4', 'r5', 'r6'])

    // Another period, another file.
    await pick(page, 'Period', 'This month')
    expect((await save('Requests of this period as CSV')).name).toBe('ai-usage_2026-12-01_2026-12-19.csv')
  })

  test('deletes the statistics only after a confirmation', async ({ page }, info) => {
    const errors = trackErrors(page)
    const ledger = await openSeeded(page, info)
    await page.getByRole('button', { name: 'Delete the statistics…' }).click()
    const dialog = page.getByRole('alertdialog', { name: 'Delete the statistics?' })
    await expect(dialog).toContainText('Conversations stay. This cannot be undone.')
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await expect(dialog).toHaveCount(0)
    expect((await ledger.read()).records).toHaveLength(7)
    // Escape cancels as well.
    await page.getByRole('button', { name: 'Delete the statistics…' }).click()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    expect((await ledger.read()).records).toHaveLength(7)

    // The server's confirmation empties the page: it does not depend on reading the ledger once more.
    const reading = '**/api/assistant/usage'
    await page.route(reading, (route) => (route.request().method() === 'GET' ? route.abort() : route.continue()))
    await page.getByRole('button', { name: 'Delete the statistics…' }).click()
    await dialog.getByRole('button', { name: 'Delete statistics' }).click()
    await expect(page.getByRole('heading', { name: 'No requests counted yet' })).toBeVisible()
    await expect(page.getByText('The statistics were deleted')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Delete the statistics…' })).toHaveCount(0)
    expect((await ledger.read()).records).toEqual([])
    await page.unroute(reading)
    await page.reload()
    await expect(page.getByRole('heading', { name: 'No requests counted yet' })).toBeVisible()
    expect(errors).toEqual([])
  })

  test('reads the numbers again on request and keeps them when that fails', async ({ page }, info) => {
    const ledger = await openSeeded(page, info)
    await expect(value(page, 'Requests')).toHaveText('5')
    await ledger.seed([...RECORDS, record('r7', '2026-12-19T15:00:00+01:00', { conversation: 'c-c', cost: 1 })])
    await page.getByRole('button', { name: 'Refresh' }).click()
    await expect(value(page, 'Requests')).toHaveText('6')
    await expect(value(page, 'Estimated cost')).toHaveText('$6.75')

    await page.route(`**${API}/usage`, (route) => route.abort())
    await page.getByRole('button', { name: 'Refresh' }).click()
    await expect(page.getByText('The statistics could not be updated')).toBeVisible()
    await expect(value(page, 'Requests')).toHaveText('6')
    await expect(page.locator('[data-statistics-page]')).toHaveAttribute('data-statistics-page', 'ready')
  })

  test('explains a missing server and offers another try after a failure', async ({ page }, info) => {
    await ownLedger(page, info)
    // A static copy of the site answers every address with the page.
    await page.route(`**${API}/usage`, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>UI Live Dictionary</title>' }))
    await page.goto('/assistant/statistics')
    await expect(page.locator('[data-statistics-page]')).toHaveAttribute('data-statistics-page', 'unavailable')
    await expect(page.getByRole('heading', { name: 'The statistics need the local server' })).toBeVisible()
    expect(await audit(page)).toEqual([])

    await page.unroute(`**${API}/usage`)
    await page.route(`**${API}/usage`, (route) => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'server', message: 'The ledger could not be read.' } }) }))
    await page.reload()
    await expect(page.getByRole('heading', { name: 'The statistics could not be loaded' })).toBeVisible()
    await page.unroute(`**${API}/usage`)
    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByRole('heading', { name: 'No requests counted yet' })).toBeVisible()
  })

  test('keeps numbers only, whatever it is handed', async ({ page }, info) => {
    const ledger = await ownLedger(page, info)
    const put = (data: unknown) => page.request.put(`${API}/usage`, { headers: { ...CLIENT, [LEDGER]: ledger.name }, data })
    const { id: _id, ...nameless } = RECORDS[0]
    for (const body of [{ records: [{ ...RECORDS[0], cost: -1 }] }, { records: [nameless] }, { records: [RECORDS[0], 'a message'] }, { records: 'all' }, []]) {
      expect((await put(body)).status()).toBe(400)
    }
    expect((await ledger.read()).records).toEqual([])
    // A record that carries more than a record holds is cut down to its numbers and settings.
    expect((await put({ records: [{ ...RECORDS[0], prompt: 'What is this pattern called?', image: 'data:image/png;base64,AAAA', apiKey: 'not-a-key' }] })).status()).toBe(200)
    const [stored] = (await ledger.read()).records
    expect(stored).toEqual(RECORDS[0])
    // Without the application's own header the server does not answer at all.
    expect((await page.request.get(`${API}/usage`, { headers: { [LEDGER]: ledger.name } })).status()).toBe(403)
  })
})

test.describe('statistics: every size, both themes', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`has no accessibility violations (${theme})`, async ({ page }, info) => {
      await seedSettings(page, { theme })
      await seedPreferences(page, { budget: 4.5 })
      await openSeeded(page, info)
      await page.waitForTimeout(500)
      expect(await audit(page)).toEqual([])
      // With a readout open and the period chosen by hand.
      await pick(page, 'Period', 'Custom')
      const surface = card(page, 'Cost over time').locator('[data-chart-surface]')
      await surface.focus()
      await page.keyboard.press('End')
      await expect(card(page, 'Cost over time').locator('[data-chart-tooltip]')).toBeVisible()
      expect(await audit(page)).toEqual([])
    })
  }

  test('fits a phone: menus instead of rows of buttons, nothing wider than the screen', async ({ page }, info) => {
    const errors = trackErrors(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await seedPreferences(page, { budget: 5 })
    await openSeeded(page, info)
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(await overflow()).toBe(0)
    await expect(page.getByRole('radiogroup', { name: 'Period' })).toHaveCount(0)
    const period = page.getByRole('combobox', { name: 'Period' })
    await expect(period).toHaveText('30 days')
    // The menu of steps offers what fits: no hours for 30 days.
    await page.getByRole('combobox', { name: 'Step' }).click()
    await expect(page.getByRole('option')).toHaveText(['Auto', 'Day', 'Week', 'Month'])
    await page.getByRole('option', { name: 'Week' }).click()
    await period.click()
    await page.getByRole('option', { name: 'This month' }).click()
    await expect(range(page)).toHaveText(/Dec 1\s*–\s*19, 2026 · 19 days/)
    await expect(value(page, 'Estimated cost')).toHaveText('$3.75')
    expect(await overflow()).toBe(0)

    // Two key figures side by side, each inside the screen.
    const tiles = await page.locator('[data-stat-tile]').evaluateAll((list) => list.map((element) => element.getBoundingClientRect()).map((box) => ({ left: box.left, right: box.right, top: box.top })))
    expect(tiles).toHaveLength(8)
    expect(tiles[0].top).toBe(tiles[1].top)
    expect(tiles[2].top).toBeGreaterThan(tiles[0].top)
    for (const box of tiles) expect(box.left >= 0 && box.right <= 390).toBe(true)

    // A tap reads a step; the readout stays inside the chart at both edges.
    const cost = card(page, 'Cost over time')
    const surface = cost.locator('[data-chart-surface]')
    await surface.scrollIntoViewIfNeeded()
    const box = (await surface.boundingBox())!
    for (const x of [box.width - 14, box.width * 0.55, 40]) {
      await page.mouse.move(box.x + x, box.y + box.height / 2)
      await expect(cost.locator('[data-chart-tooltip]')).toBeVisible()
      await expectInside(cost.locator('[data-chart-tooltip]'), surface)
    }
    await page.mouse.move(box.x + box.width / 2, box.y - 30)

    // The wide table of requests scrolls in its own box.
    const scroller = page.locator('[data-statistics-requests]').getByRole('group')
    expect(await scroller.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true)
    expect(await overflow()).toBe(0)
    expect(await audit(page)).toEqual([])
    expect(errors).toEqual([])
  })

  for (const [width, height] of [[320, 568], [768, 1024], [1024, 768], [1920, 1080]] as const) {
    test(`stays inside a window of ${width} × ${height}`, async ({ page }, info) => {
      await page.setViewportSize({ width, height })
      await openSeeded(page, info)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
      // Everything of the page is inside the width of the window.
      const outside = await page.evaluate((limit) => {
        const scope = document.querySelector('[data-statistics-page]')!
        return [...scope.querySelectorAll<HTMLElement>('section, [data-stat-tile], [data-statistics-filters] > *, h1, footer')]
          .map((element) => ({ name: element.tagName + (element.getAttribute('aria-labelledby') ? `#${element.textContent?.slice(0, 20)}` : ''), box: element.getBoundingClientRect() }))
          .filter(({ box }) => box.width > 0 && (box.left < -0.5 || box.right > limit + 0.5))
          .map(({ name }) => name)
      }, width)
      expect(outside).toEqual([])
      // The controls of a chart never cover its title.
      const overlaps = await page.evaluate(() =>
        [...document.querySelectorAll('[data-statistics-page] section')].flatMap((section) => {
          const title = section.querySelector('h2')?.getBoundingClientRect()
          const group = section.querySelector('[role="radiogroup"]')?.getBoundingClientRect()
          if (!title || !group) return []
          const apart = group.left >= title.right - 0.5 || group.top >= title.bottom - 0.5 || group.right <= title.left + 0.5 || group.bottom <= title.top + 0.5
          return apart ? [] : [section.querySelector('h2')!.textContent]
        }),
      )
      expect(overlaps).toEqual([])
    })
  }
})
