import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { seedSettings, settled, unfold, walkWithTab } from './helpers.ts'

/**
 * The assistant, end to end, against the scripted server (`ASSISTANT_MOCK=1`, set for the preview server in
 * playwright.config.ts). A message that contains `mock:<keyword>` selects a scripted answer, so every path of the
 * conversation can be exercised without calling an AI model. Nothing here may run against a real key: the first
 * test of each file run checks the mode and the others are skipped when it is not the test mode.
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
/**
 * Requests the server refused for what was in them. The scripted server refuses what the API refuses, a changed history
 * above all, and the application would go on without the reasoning of the model: a test would not notice.
 */
const refused: string[] = []
test.beforeEach(({ page }) => {
  refused.length = 0
  page.on('response', async (response) => {
    if (response.status() === 400 && response.url().endsWith(`${API}/chat`)) refused.push(await response.text().catch(() => 'refused'))
  })
})
test.afterEach(() => expect(refused, 'requests with a history the API would not accept').toEqual([]))
test.beforeEach(() => {
  test.skip(!mock, 'The preview server does not run in test mode (ASSISTANT_MOCK=1): the assistant tests never run against a real key.')
})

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

const field = (page: Page) => page.locator('[data-composer] textarea')
const answers = (page: Page) => page.locator('[data-message="assistant"]')

async function open(page: Page, path = '/assistant') {
  await page.goto(path)
  await expect(field(page)).toBeVisible()
}

/** Sends a message and waits until the answer has ended, in whichever way. */
async function ask(page: Page, text: string) {
  const before = await answers(page).count()
  await field(page).fill(text)
  await page.locator('[data-send]').click()
  await expect(answers(page)).toHaveCount(before + 1)
  await expect(answers(page).last()).not.toHaveAttribute('data-state', 'streaming', { timeout: 30_000 })
  await expect(page.locator('[data-stop]')).toHaveCount(0)
}

/** The whole page, not only its first screen: axe leaves out what a scrolling area hides (`unfold`). */
async function audit(page: Page) {
  const fold = await unfold(page)
  try {
    return (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations.map(
      (v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`,
    )
  } finally {
    await fold()
  }
}

/** A pattern name no other test and no other browser project uses. */
const uniqueName = (label: string, project: string) => `E2E ${label} ${project} ${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`
const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

test.describe('assistant: start', () => {
  test('starts empty, and a starter only fills the message field', async ({ page }) => {
    const errors = trackErrors(page)
    await open(page)
    await expect(page.getByRole('heading', { name: 'What are you looking for?' })).toBeVisible()
    await expect(page.locator('[data-message]')).toHaveCount(0)
    await expect(page.locator('[data-assistant-pattern]')).toHaveCount(0)
    await expect(field(page)).toBeFocused()

    await page.getByRole('button', { name: 'Check what the library has' }).click()
    await expect(field(page)).toHaveValue('Do we have a pattern for ')
    await expect(field(page)).toBeFocused()
    // Nothing was sent.
    await expect(page.locator('[data-message]')).toHaveCount(0)
    expect(page.url()).toMatch(/\/assistant$/)
    expect(errors).toEqual([])
  })

  test('is reachable from the sidebar and keeps Surprise Me', async ({ page }) => {
    await page.goto('/patterns')
    const sidebar = page.getByRole('navigation').first()
    await sidebar.getByRole('link', { name: 'Assistant', exact: true }).click()
    await expect(page).toHaveURL(/\/assistant$/)
    await expect(field(page)).toBeVisible()
    await page.goto('/patterns')
    await expect(page.getByRole('button', { name: /Surprise Me/ }).first()).toBeVisible()
  })

  test('an empty message cannot be sent, and Shift+Enter makes a new line', async ({ page }) => {
    await open(page)
    await expect(page.locator('[data-send]')).toHaveAttribute('aria-disabled', 'true')
    // Forced: the test clicks what a person can still click, although it is marked as unavailable.
    await page.locator('[data-send]').click({ force: true })
    await field(page).press('Enter')
    await expect(page.locator('[data-message]')).toHaveCount(0)
    await field(page).pressSequentially('first line')
    await field(page).press('Shift+Enter')
    await field(page).pressSequentially('second line mock:markdown')
    await expect(field(page)).toHaveValue('first line\nsecond line mock:markdown')
    await field(page).press('Enter')
    await expect(page.locator('[data-message="user"]')).toContainText('first line')
    await expect(page).toHaveURL(/\/assistant\/[\w-]+$/)
  })

  test('has no accessibility violations, empty and with a conversation', async ({ page }) => {
    await seedSettings(page, { previewAutoplay: 'off' })
    await open(page)
    await page.waitForTimeout(400)
    expect(await audit(page)).toEqual([])
    await ask(page, 'Formatted text mock:markdown')
    await ask(page, 'Find it mock:search tooltip')
    await page.waitForTimeout(600)
    expect(await audit(page)).toEqual([])
  })

  test('shows the keyboard focus on everything in a conversation, in the list of conversations and in the models dialog', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'WebKit walks with Alt+Tab')
    test.setTimeout(120_000)
    await seedSettings(page, { previewAutoplay: 'off' })
    await open(page)
    await ask(page, 'Formatted text mock:markdown')
    await ask(page, 'Find it mock:search tooltip')
    await ask(page, 'Write it mock:prompt')
    await ask(page, 'This fails mock:error')
    await settled(page)
    const conversation = await walkWithTab(page, '#root', { limit: 90, pause: 150 })
    expect(conversation.faults).toEqual([])
    expect(conversation.stops).toBeGreaterThan(30)
    await page.goto('/settings#ai')
    await page.locator('#ai').getByRole('button', { name: 'Edit models…' }).click()
    await expect(page.getByRole('dialog').locator('[data-model]').first()).toBeVisible()
    const models = await walkWithTab(page, '[role="dialog"]', { dialog: true, pause: 150 })
    expect(models.faults).toEqual([])
    expect(models.stops).toBeGreaterThan(8)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`has no accessibility violations in the cards and notices of an answer (${theme})`, async ({ page }, testInfo) => {
      await seedSettings(page, { theme, previewAutoplay: 'off' })
      await open(page)
      await ask(page, 'Write it mock:prompt')
      await expect(answers(page).last().locator('[data-prompt-card]')).toBeVisible()
      await ask(page, `Add this mock:propose ${uniqueName('Audit', testInfo.project.name)}`)
      await expect(answers(page).last().locator('[data-proposal]')).toHaveAttribute('data-proposal', 'open')
      await ask(page, 'Add this mock:propose Tooltip')
      await expect(answers(page).last().locator('[data-proposal]')).toHaveAttribute('data-proposal', 'duplicate')
      await ask(page, 'This fails mock:error')
      await expect(answers(page).last()).toHaveAttribute('data-state', 'failed')
      await page.waitForTimeout(600)
      expect(await audit(page)).toEqual([])

      // The menu of a conversation, with the keyboard on the item that deletes.
      const list = page.getByRole('complementary', { name: 'Conversations' })
      await list.getByRole('button', { name: /^Options for / }).first().click()
      const remove = page.getByRole('menuitem', { name: 'Delete' })
      await expect(remove).toBeVisible()
      await page.keyboard.press('ArrowUp')
      await expect(remove).toHaveAttribute('data-highlighted', '')
      await settled(page)
      // Only the menu. While it is open, the rest of the page is hidden from assistive technology and out of the
      // keyboard's reach (the focus is kept in the menu): axe knows that of a dialog, not of a menu, and would
      // report every control of the page as hidden and focusable.
      const inMenu = await new AxeBuilder({ page }).include('[role="menu"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(inMenu.violations.map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
      expect(inMenu.passes.some((v) => v.id === 'color-contrast')).toBe(true)
      await expect(remove).toHaveAttribute('data-highlighted', '')
    })
  }
})

test.describe('assistant: conversation', () => {
  test('searches the library and shows the patterns live', async ({ page }) => {
    const errors = trackErrors(page)
    await open(page)
    await ask(page, 'Do we have something like this? mock:search tooltip | date')
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'done')
    await expect(answer.locator('[data-activity="search_library"]')).toHaveAttribute('data-state', 'done')
    const cards = answer.locator('[data-assistant-pattern]')
    await expect(cards).not.toHaveCount(0)
    await expect(answer.locator('[data-assistant-pattern="tooltip"]')).toBeVisible()
    // A shown pattern is a live preview and a way into the pattern.
    await expect(answer.locator('[data-assistant-pattern="tooltip"] [data-demo-root]')).toBeVisible()
    await answer.locator('[data-assistant-pattern="tooltip"]').getByRole('link').first().click()
    await expect(page).toHaveURL(/\/patterns\/tooltip/)
    expect(errors).toEqual([])
  })

  test('formats an answer and offers it for copying', async ({ page }) => {
    await open(page)
    await ask(page, 'Show me formatted text mock:markdown')
    const answer = answers(page).last()
    await expect(answer.locator('.md-content')).toBeVisible()
    await expect(answer.locator('.md-content').locator('h2, h3, ul, ol, table, pre').first()).toBeVisible()
    await expect(answer.getByRole('button', { name: 'Copy answer' })).toBeVisible()
  })

  test('a running answer can be stopped and asked for again', async ({ page }) => {
    await open(page)
    await field(page).fill('Take your time mock:slow')
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-stop]')).toBeVisible()
    await expect(answers(page).last()).toContainText('Sentence 2 of a long scripted answer')
    await page.locator('[data-stop]').click()
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'stopped')
    await expect(answer).toContainText('You stopped this answer.')
    await expect(page.locator('[data-stop]')).toHaveCount(0)
    // The field is free again at once.
    await expect(field(page)).toBeEnabled()
    await answer.getByRole('button', { name: 'Try again' }).click()
    await expect(page.locator('[data-stop]')).toBeVisible()
    await page.locator('[data-stop]').click()
    await expect(answers(page)).toHaveCount(1)
  })

  test('says that the model is thinking while it gives no sign of it, and tells a screen reader when the answer is there', async ({ page }) => {
    await open(page)
    const status = page.locator('[data-answer-status]')
    await expect(status).toHaveAttribute('role', 'status')
    await expect(status).toBeEmpty()
    await field(page).fill('Think first mock:silent')
    await page.locator('[data-send]').click()
    const answer = answers(page).last()
    await expect(answer.locator('[data-waiting]')).toHaveText('Thinking…')
    await expect(status).toHaveText('The assistant is answering…')
    // It stands there for as long as the silence lasts, not only until the first event.
    await page.waitForTimeout(900)
    await expect(answer.locator('[data-waiting]')).toHaveText('Thinking…')
    await expect(answer).toContainText('The answer after a long silence.')
    await expect(answer.locator('[data-waiting]')).toHaveCount(0)
    await expect(status).toHaveText('The answer is complete.')
    // Coming back to a conversation says nothing.
    await page.reload()
    await expect(answers(page)).toHaveCount(1)
    await expect(status).toBeEmpty()
  })

  test('a paused answer that was stopped goes on when it is asked for again, and a new question can follow it', async ({ page }) => {
    await open(page)
    await field(page).fill('Look it up mock:pause')
    await page.locator('[data-web-search]').click()
    // The continuation fails once: the answer is left paused, in the middle of its web search.
    let requests = 0
    await page.route(`**${API}/chat`, async (route) => {
      requests += 1
      if (requests === 2) return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { code: 'overloaded', message: 'Later.' } }) })
      return route.fallback()
    })
    await page.locator('[data-send]').click()
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'failed')
    await expect(answer).toContainText('The API is overloaded right now.')
    await answer.getByRole('button', { name: 'Try again' }).click()
    await expect(answer).toHaveAttribute('data-state', 'done')
    await expect(answer.locator('[data-activity="web_search"]')).toHaveCount(1)
    requests = 0
    await ask(page, 'And again mock:pause')
    await expect(answers(page).last()).toHaveAttribute('data-state', 'failed')
    await ask(page, 'Something else mock:markdown')
    await expect(answers(page).last()).toHaveAttribute('data-state', 'done')
  })

  test('two windows with the same conversation keep what each of them adds', async ({ context }) => {
    const [one, two] = [await context.newPage(), await context.newPage()]
    await open(one)
    await ask(one, 'First question mock:markdown')
    await open(two, new URL(one.url()).pathname)
    await expect(answers(two)).toHaveCount(1)
    await field(one).fill('Second question mock:slow')
    await one.locator('[data-send]').click()
    // The other window shows it at once, says why nothing can be sent there, and does not take the answer for broken off.
    await expect(answers(two)).toHaveCount(2)
    await field(two).fill('In between')
    await expect(two.locator('[data-send]')).toBeDisabled()
    await expect(answers(two).last()).toHaveAttribute('data-state', 'streaming')
    await one.locator('[data-stop]').click()
    await expect(answers(two).last()).toHaveAttribute('data-state', 'stopped')
    // What was typed there is still there, and is added to what the first window has.
    await expect(field(two)).toHaveValue('In between')
    await two.locator('[data-send]').click()
    await expect(answers(one)).toHaveCount(3)
    for (const page of [one, two]) {
      await page.reload()
      await expect(page.locator('[data-message="user"]')).toHaveCount(3)
    }
  })

  test('a conversation belongs to the window that is answering in it, until that is closed', async ({ context }) => {
    const [one, two] = [await context.newPage(), await context.newPage()]
    await open(one)
    await ask(one, 'First question mock:markdown')
    await open(two, new URL(one.url()).pathname)
    await field(one).fill('Second question mock:slow')
    await one.locator('[data-send]').click()
    await expect(answers(two).last()).toHaveAttribute('data-state', 'streaming')
    // A new name given here would be written over by the other window: it is refused, and that is said.
    const show = two.getByRole('button', { name: 'Show conversations' })
    if (await show.isVisible()) await show.click()
    const list = two.getByRole('complementary', { name: 'Conversations' })
    await list.getByRole('button', { name: /^Options for/ }).click()
    await two.getByRole('menuitem', { name: 'Rename' }).click()
    await two.getByRole('textbox', { name: 'Name of the conversation' }).fill('Another name')
    await two.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
    await expect(two.locator('[data-sonner-toast]').filter({ hasText: 'The conversation could not be renamed' })).toContainText('This conversation is being answered in another window.')
    await expect(list).not.toContainText('Another name')
    // The other window is closed in the middle of the answer: the conversation is free, and says what became of it.
    await one.close()
    await expect(answers(two).last()).toHaveAttribute('data-state', 'failed')
    await expect(answers(two).last().getByRole('button', { name: 'Try again' })).toBeVisible()
    await ask(two, 'Third question mock:markdown')
    await expect(answers(two).last()).toHaveAttribute('data-state', 'done')
    await two.reload()
    await expect(two.locator('[data-message="user"]')).toHaveCount(3)
  })

  test('two windows that ask in the same conversation at the same moment are both answered, one after the other', async ({ context }) => {
    const [one, two] = [await context.newPage(), await context.newPage()]
    await open(one)
    await ask(one, 'First question mock:markdown')
    await open(two, new URL(one.url()).pathname)
    await expect(answers(two)).toHaveCount(1)
    await field(one).fill('From the first window mock:markdown')
    await field(two).fill('From the second window mock:markdown')
    await Promise.all([one, two].map((page) => page.locator('[data-send]').click()))
    // Truly at once, both are taken and answered in turn. A click that lands a moment after the other window has taken
    // the conversation is not taken (the field says why): the question stays where it was typed, and is sent once the
    // other answer is there.
    for (const page of [one, two]) {
      if (!(await field(page).inputValue())) continue
      test.info().annotations.push({ type: 'a click came a moment late', description: 'its question stayed in the field and was sent after the other answer' })
      // What the other window asked arrives here with its answer. Until it is here, this window does not know yet
      // what it is waiting for: an answer that is "not being written" would be the one before.
      await expect(answers(page)).toHaveCount(2, { timeout: 30_000 })
      await expect(answers(page).nth(1)).toHaveAttribute('data-state', 'done', { timeout: 30_000 })
      await expect(page.locator('[data-send]')).not.toHaveAttribute('aria-disabled', 'true')
      await page.locator('[data-send]').click()
    }
    const questions = (page: Page) => page.locator('[data-message="user"]').allInnerTexts().then((texts) => texts.map((text) => /From the (first|second)/.exec(text)?.[1] ?? 'first question').sort())
    for (const page of [one, two]) {
      await expect(answers(page)).toHaveCount(3)
      for (const at of [1, 2]) await expect(answers(page).nth(at)).toHaveAttribute('data-state', 'done')
      expect(await questions(page)).toEqual(['first', 'first question', 'second'])
    }
    // Both are stored, too.
    await two.reload()
    await expect(answers(two)).toHaveCount(3)
    expect(await questions(two)).toEqual(['first', 'first question', 'second'])
  })

  test('works where the browser stores nothing for the site: a conversation is there for the session, and can be deleted', async ({ page }) => {
    // What Chrome does when all site data is blocked: every one of these is refused.
    await page.addInitScript(() => {
      const denied = () => new DOMException('Access is denied for this document.', 'SecurityError')
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw denied()
        },
      })
      IDBFactory.prototype.open = () => {
        throw denied()
      }
      LockManager.prototype.request = () => Promise.reject(denied())
      LockManager.prototype.query = () => Promise.reject(denied())
    })
    const errors = trackErrors(page)
    await open(page)
    await ask(page, 'Is there anything for tooltips mock:markdown')
    await expect(answers(page).last()).toHaveAttribute('data-state', 'done')
    const show = page.getByRole('button', { name: 'Show conversations' })
    if (await show.isVisible()) await show.click()
    const list = page.getByRole('complementary', { name: 'Conversations' })
    await expect(list).toContainText('This browser does not allow saving here')
    await list.getByRole('button', { name: /^Options for/ }).click()
    await page.getByRole('menuitem', { name: 'Delete' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page).toHaveURL(/\/assistant$/)
    await expect(list).toHaveCount(0)
    await expect(page.locator('[data-sonner-toast]')).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('explains a failed request and can retry it', async ({ page }) => {
    await open(page)
    await ask(page, 'This fails mock:error')
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'failed')
    await expect(answer).toContainText('The rate limit of the API was reached')
    await answer.getByRole('button', { name: 'Try again' }).click()
    await expect(answers(page).last()).toHaveAttribute('data-state', 'failed')
    await expect(answers(page)).toHaveCount(1)
    // The conversation stays usable.
    await ask(page, 'And now mock:markdown')
    await expect(answers(page).last()).toHaveAttribute('data-state', 'done')
  })

  test('keeps what arrived when the answer breaks off', async ({ page }) => {
    await open(page)
    await ask(page, 'This breaks mock:break')
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'failed')
    await expect(answer).toContainText('This answer breaks off')
    await expect(answer.getByRole('button', { name: 'Try again' })).toBeVisible()
  })

  test('says so when a request is declined, and when another model answered', async ({ page }) => {
    const sent: string[][] = []
    page.on('request', (request) => {
      if (request.url().endsWith(`${API}/chat`)) sent.push((request.postDataJSON() as { messages: { role: string }[] }).messages.map((message) => message.role))
    })
    await open(page)
    await ask(page, 'Answered mock:markdown')
    await ask(page, 'Declined mock:refusal')
    await expect(answers(page).last()).toHaveAttribute('data-state', 'declined')
    await expect(answers(page).last()).toContainText('A safety filter declined this request')
    await ask(page, 'Taken over mock:fallback')
    // Only what was declined has left the conversation: the answer before it is still part of it.
    expect(sent.at(-1)).toEqual(['user', 'assistant', 'user'])
    await expect(answers(page).last()).toHaveAttribute('data-state', 'done')
    await expect(answers(page).last()).toContainText('answered instead')
  })

  test('continues an answer that was cut off', async ({ page }) => {
    await open(page)
    await ask(page, 'Too long mock:truncated')
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'truncated')
    await expect(answer).toContainText('The answer reached the length limit')
    await expect(answer.getByRole('button', { name: 'Continue' })).toBeVisible()
  })

  test('pauses a turn that only calls tools, instead of running on', async ({ page }) => {
    await open(page)
    await ask(page, 'Never ends mock:loop')
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'exhausted')
    await expect(answer).toContainText('without a final answer')
    await expect(answer.locator('[data-activity="search_library"]')).toHaveCount(12)
  })

  test('answers an invalid tool call instead of acting on it', async ({ page }) => {
    await open(page)
    await ask(page, 'Broken call mock:invalid')
    const answer = answers(page).last()
    await expect(answer).toHaveAttribute('data-state', 'done')
    await expect(answer.locator('[data-assistant-pattern]')).toHaveCount(0)
    await expect(answer).toContainText('INVALID_JSON')
  })
})

test.describe('assistant: adding a pattern', () => {
  test('saves a new pattern only after confirmation, once, and it can be removed again', async ({ page }, testInfo) => {
    const errors = trackErrors(page)
    const name = uniqueName('Pattern', testInfo.project.name)
    const slug = slugOf(name)
    await open(page)
    await ask(page, `Add this mock:propose ${name}`)
    const proposal = answers(page).last().locator('[data-proposal]')
    await expect(proposal).toHaveAttribute('data-proposal', 'open')
    await expect(proposal).toContainText(name)
    // Nothing is saved before the confirmation.
    const listed = async () => ((await (await page.request.get(`${API}/requests`, { headers: CLIENT })).json()).requests as Array<{ slug: string }>).filter((request) => request.slug === slug).length
    expect(await listed()).toBe(0)

    await proposal.getByRole('button', { name: 'Add as a request' }).click()
    await expect(proposal).toHaveAttribute('data-proposal', 'saved')
    await expect(proposal).toContainText(`pattern-requests/${slug}.md`)
    await expect(proposal.getByRole('button', { name: 'Add as a request' })).toHaveCount(0)
    expect(await listed()).toBe(1)

    // The decision survives a reload.
    await page.reload()
    await expect(answers(page).last().locator('[data-proposal]')).toHaveAttribute('data-proposal', 'saved')

    // The same proposal a second time is recognised as existing.
    await ask(page, `Again mock:propose ${name}`)
    const second = answers(page).last().locator('[data-proposal]')
    await expect(second).toHaveAttribute('data-proposal', 'duplicate')
    await expect(second).toContainText('already noted as a request')
    await expect(second.getByRole('button', { name: 'Add as a request' })).toHaveCount(0)
    expect(await listed()).toBe(1)

    // The request is listed with its build prompt and can be deleted.
    await answers(page).first().locator('[data-proposal]').getByRole('button', { name: 'Show requests' }).click()
    const dialog = page.getByRole('dialog', { name: 'Pattern requests' })
    const row = dialog.locator(`[data-request="${slug}"]`)
    await expect(row).toContainText(name)
    await row.getByRole('button', { expanded: false }).click()
    await expect(row).toContainText('Claude Code')
    await row.getByRole('button', { name: `Delete the request “${name}”` }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
    await expect(dialog.locator(`[data-request="${slug}"]`)).toHaveCount(0)
    expect(await listed()).toBe(0)
    expect(errors).toEqual([])
  })

  test('refuses a pattern the library already has and shows it', async ({ page }) => {
    await open(page)
    await ask(page, 'Add this mock:propose Tooltip')
    const proposal = answers(page).last().locator('[data-proposal]')
    await expect(proposal).toHaveAttribute('data-proposal', 'duplicate')
    await expect(proposal).toContainText('the library already has this as “Tooltip”')
    await expect(proposal.locator('[data-assistant-pattern="tooltip"]')).toBeVisible()
    await expect(proposal.getByRole('button', { name: 'Add as a request' })).toHaveCount(0)
  })

  test('recognises an existing pattern by another of its names', async ({ page }) => {
    await open(page)
    // "Date Range Selector" is an alias of the date range picker.
    await ask(page, 'Add this mock:propose Date Range Selector')
    const proposal = answers(page).last().locator('[data-proposal]')
    await expect(proposal).toHaveAttribute('data-proposal', 'duplicate')
    await expect(proposal.locator('[data-assistant-pattern="date-range-picker"]')).toBeVisible()
  })

  test('a dismissed proposal saves nothing', async ({ page }, testInfo) => {
    const name = uniqueName('Dismissed', testInfo.project.name)
    await open(page)
    await ask(page, `Maybe mock:propose ${name}`)
    const proposal = answers(page).last().locator('[data-proposal]')
    // The footer: the live previews of similar patterns above it may hold buttons with the same name.
    await proposal.locator('footer').getByRole('button', { name: 'Dismiss', exact: true }).click()
    await expect(proposal).toHaveAttribute('data-proposal', 'dismissed')
    await expect(proposal).toContainText('Nothing was saved')
    const requests = (await (await page.request.get(`${API}/requests`, { headers: CLIENT })).json()).requests as Array<{ slug: string }>
    expect(requests.some((request) => request.slug === slugOf(name))).toBe(false)
  })
})

test.describe('assistant: prompt, model, thinking mode and web search', () => {
  test('delivers a prompt for Claude Code as a card that can be copied', async ({ page }) => {
    await open(page)
    await ask(page, 'Write it mock:prompt')
    const card = answers(page).last().locator('[data-prompt-card]')
    await expect(card).toContainText('Prompt for Claude Code')
    await expect(card).toContainText('Implement a tooltip in my application.')
    await expect(card.getByRole('button', { name: /Copy/ }).first()).toBeVisible()
    await expect(card.getByRole('link', { name: 'Tooltip' })).toHaveAttribute('href', '/patterns/tooltip')
  })

  test('the prompt builder sends the chosen language and the instructions', async ({ page }) => {
    await open(page)
    await field(page).fill('a tooltip for my toolbar mock:prompt')
    await page.locator('[data-composer]').getByRole('button', { name: 'Prompt', exact: true }).click()
    const popover = page.getByRole('dialog').filter({ hasText: 'Prompt for Claude Code' })
    await popover.getByRole('radio', { name: 'Deutsch' }).click()
    await popover.getByRole('textbox').fill('for my React app with Tailwind')
    await popover.getByRole('button', { name: 'Create prompt' }).click()
    await expect(page.locator('[data-message="user"]').last()).toContainText('for my React app with Tailwind')
    await expect(answers(page).last().locator('[data-prompt-card]')).toBeVisible({ timeout: 30_000 })
  })

  test('model and thinking mode are chosen in the message field and kept', async ({ page }) => {
    await open(page)
    const composer = page.locator('[data-composer]')
    await composer.getByRole('button', { name: /^Model:/ }).click()
    await page.getByRole('menuitemradio', { name: /Claude Sonnet 5\.6/ }).click()
    await expect(composer.getByRole('button', { name: 'Model: Claude Sonnet 5.6' })).toBeVisible()

    await composer.locator('[data-effort]').click()
    const slider = page.getByRole('slider', { name: 'Thinking mode' })
    await expect(slider).toHaveAttribute('aria-valuetext', /High/)
    await slider.press('ArrowRight')
    await expect(composer.locator('[data-effort]')).toHaveAttribute('data-effort', 'xhigh')
    await slider.press('End')
    await expect(composer.locator('[data-effort]')).toHaveAttribute('data-effort', 'max')
    await slider.press('Home')
    await expect(composer.locator('[data-effort]')).toHaveAttribute('data-effort', 'low')
    await page.keyboard.press('Escape')

    await page.reload()
    await expect(page.locator('[data-composer]').getByRole('button', { name: 'Model: Claude Sonnet 5.6' })).toBeVisible()
    await expect(page.locator('[data-composer] [data-effort]')).toHaveAttribute('data-effort', 'low')
    // The answer names the model that was asked.
    await ask(page, 'Which model? mock:markdown')
    await expect(answers(page).last()).toContainText('Claude Sonnet 5.6')
  })

  test('web search is off until it is allowed, and sources are shown', async ({ page }) => {
    await open(page)
    const toggle = page.locator('[data-web-search]')
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await ask(page, 'Look it up mock:web')
    await expect(answers(page).last().locator('[data-activity="web_search"]')).toHaveCount(0)

    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await ask(page, 'Look it up now mock:web')
    const answer = answers(page).last()
    await expect(answer.locator('[data-activity="web_search"]')).toBeVisible()
    await expect(answer.getByRole('link').filter({ hasText: /\S/ }).first()).toHaveAttribute('href', /^https:\/\//)
    // A cited text arrives in pieces (the cited passage is its own block): it reads as one sentence, the passage is
    // followed by the number of its source, and the source is listed once under the text.
    const sentence = answer.locator('.md-content p').filter({ hasText: 'A scripted statement' })
    await expect(sentence).toHaveCount(1)
    expect((await sentence.innerText()).replace(/[\u2060\s]+/g, ' ')).toMatch(/^A scripted statement with a source ?1 ?, and words after it\.$/)
    const mark = sentence.locator('.md-cite a')
    await expect(mark).toHaveText('1')
    await expect(mark).toHaveAttribute('href', 'https://example.com/scripted-source')
    await expect(mark).toHaveAccessibleName('Source 1')
    await expect(answer.getByText('Sources', { exact: true })).toHaveCount(1)
  })

  test('a web search called together with a library search is shown as finished once its result arrives', async ({ page }) => {
    const errors = trackErrors(page)
    await open(page)
    await page.locator('[data-web-search]').click()
    // The API answers such a search only with the next answer, after the library search was sent back.
    await ask(page, 'Look it up everywhere mock:mixed')
    const answer = answers(page).last()
    await expect(answer).toContainText('Both searches are finished.')
    await expect(answer.locator('[data-activity="web_search"]')).toHaveAttribute('data-state', 'done')
    await expect(answer.locator('[data-activity="search_library"]')).toHaveAttribute('data-state', 'done')
    await expect(answer.locator('[data-activity][data-state="running"]')).toHaveCount(0)
    expect(errors).toEqual([])
  })
})

test.describe('assistant: images', () => {
  test('an image can be attached, removed, and sent with a question', async ({ page }) => {
    const errors = trackErrors(page)
    await open(page)
    await page.locator('[data-composer] input[type="file"]').setInputFiles({ name: 'screenshot.png', mimeType: 'image/png', buffer: PNG })
    const attached = page.locator('[data-composer]').getByRole('list', { name: 'Attached images' }).getByRole('listitem')
    await expect(attached).toHaveCount(1)
    // An image alone can be sent.
    await expect(page.locator('[data-send]')).not.toHaveAttribute('aria-disabled', 'true')
    await attached.first().getByRole('button').click()
    await expect(attached).toHaveCount(0)

    await page.locator('[data-composer] input[type="file"]').setInputFiles({ name: 'screenshot.png', mimeType: 'image/png', buffer: PNG })
    await expect(attached).toHaveCount(1)
    await ask(page, 'What is this called? mock:markdown')
    await expect(page.locator('[data-message="user"]').last().locator('img')).toHaveCount(1)
    await expect(attached).toHaveCount(0)
    // The image is kept with the conversation.
    await page.reload()
    await expect(page.locator('[data-message="user"]').last().locator('img')).toHaveCount(1)
    expect(errors).toEqual([])
  })

  test('a screenshot can be pasted into the message field', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'A paste with a file can only be simulated in Chromium.')
    await open(page)
    await field(page).focus()
    await page.evaluate((bytes) => {
      const data = new DataTransfer()
      data.items.add(new File([new Uint8Array(bytes)], 'pasted.png', { type: 'image/png' }))
      document.querySelector('[data-composer] textarea')!.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }))
    }, [...PNG])
    await expect(page.locator('[data-composer]').getByRole('list', { name: 'Attached images' }).getByRole('listitem')).toHaveCount(1)
  })

  test('a file that is not an image is refused with a reason', async ({ page }) => {
    await open(page)
    await page.locator('[data-composer] input[type="file"]').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') })
    await expect(page.locator('[data-composer]').getByRole('list', { name: 'Attached images' })).toHaveCount(0)
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'Only images can be attached.' })).toBeVisible()
  })
})

test.describe('assistant: conversations', () => {
  test('are kept on the device, can be reopened, renamed and deleted', async ({ page }) => {
    const errors = trackErrors(page)
    await open(page)
    await ask(page, 'First question mock:markdown')
    const first = page.url()
    await page.getByRole('link', { name: 'New conversation' }).first().click()
    await expect(page).toHaveURL(/\/assistant$/)
    await expect(page.locator('[data-message]')).toHaveCount(0)
    await ask(page, 'Second question mock:prompt')
    expect(page.url()).not.toBe(first)

    const list = page.getByRole('complementary', { name: 'Conversations' })
    await expect(list.getByRole('link', { name: /First question/ })).toBeVisible()
    await expect(list.getByRole('link', { name: /Second question/ })).toBeVisible()

    // Kept across a reload, and the first one opens with its content.
    await page.reload()
    await expect(answers(page).last().locator('[data-prompt-card]')).toBeVisible()
    await list.getByRole('link', { name: /First question/ }).click()
    await expect(page).toHaveURL(first)
    await expect(page.locator('[data-message="user"]')).toContainText('First question')
    await expect(page.locator('[data-prompt-card]')).toHaveCount(0)

    // Rename.
    await list.getByRole('button', { name: /^Options for “First question/ }).click()
    await page.getByRole('menuitem', { name: 'Rename' }).click()
    const dialog = page.getByRole('dialog', { name: 'Rename conversation' })
    await dialog.getByRole('textbox', { name: 'Name of the conversation' }).fill('Tooltips for the toolbar')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(list.getByRole('link', { name: /Tooltips for the toolbar/ })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Tooltips for the toolbar' })).toBeVisible()

    // Delete the open conversation: the page returns to the empty start.
    await list.getByRole('button', { name: 'Options for “Tooltips for the toolbar”' }).click()
    await page.getByRole('menuitem', { name: 'Delete' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page).toHaveURL(/\/assistant$/)
    await expect(list.getByRole('link', { name: /Tooltips for the toolbar/ })).toHaveCount(0)
    await expect(list.getByRole('link', { name: /Second question/ })).toBeVisible()
    await page.reload()
    await expect(page.getByRole('complementary', { name: 'Conversations' }).getByRole('link', { name: /Tooltips for the toolbar/ })).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('an address of a conversation that does not exist says so', async ({ page }) => {
    await page.goto('/assistant/does-not-exist')
    await expect(page.getByText('This conversation no longer exists')).toBeVisible()
    await page.getByRole('main').getByRole('link', { name: 'New conversation' }).last().click()
    await expect(field(page)).toBeVisible()
  })

  test('on a phone the header keeps the title readable and the list opens as a dialog', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page)
    await ask(page, 'A question on a small screen mock:markdown')
    const title = page.getByRole('heading', { level: 1 })
    await expect(title).toContainText('A question on a small screen')
    const box = await title.boundingBox()
    expect(box!.width).toBeGreaterThan(140)
    // Nothing reaches past the right edge.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    const header = page.locator('section[aria-label="Assistant"] > header')
    for (const control of await header.locator('a, button').all()) {
      const rect = await control.boundingBox()
      expect(rect!.x + rect!.width).toBeLessThanOrEqual(390)
    }
    await header.getByRole('button', { name: 'Show conversations' }).click()
    await expect(page.getByRole('dialog').getByRole('link', { name: /A question on a small screen/ })).toBeVisible()
  })
})

test.describe('assistant: ways in and settings', () => {
  test('the command palette hands a question over without sending it', async ({ page }) => {
    await page.goto('/patterns')
    await page.getByRole('button', { name: /^Search/ }).first().click()
    const palette = page.getByRole('dialog')
    await palette.getByRole('combobox').fill('a date field with arrows')
    await palette.getByRole('option', { name: /Ask the assistant: “a date field with arrows”/ }).click()
    await expect(page).toHaveURL(/\/assistant/)
    await expect(field(page)).toHaveValue('a date field with arrows')
    await expect(page.locator('[data-message]')).toHaveCount(0)
  })

  test('an empty library search offers the assistant with the query', async ({ page }) => {
    await page.goto('/patterns?q=zzzqqqxxx')
    await expect(page.getByText('No patterns found')).toBeVisible()
    await page.getByRole('link', { name: 'Ask the assistant' }).click()
    await expect(field(page)).toHaveValue(/zzzqqqxxx/)
    await expect(page.locator('[data-message]')).toHaveCount(0)
  })

  test('a pattern page leads to the assistant with the pattern named', async ({ page }) => {
    await page.goto('/patterns/tooltip')
    await page.getByRole('button', { name: 'More actions' }).click()
    await page.getByRole('menuitem', { name: 'Ask the Assistant About This Pattern' }).click()
    await expect(field(page)).toHaveValue('About the pattern “Tooltip”: ')
  })

  test('the settings hold the AI options, and the key cannot be changed in test mode', async ({ page }) => {
    await page.goto('/settings#ai')
    const group = page.locator('#ai')
    await expect(group).toBeInViewport()
    await expect(group).toContainText('Test mode: the server answers from a script and calls no AI model.')
    await expect(group.getByPlaceholder('sk-ant-…')).toBeDisabled()
    await expect(group.getByRole('slider', { name: 'Thinking mode' })).toBeVisible()

    await group.getByRole('switch', { name: 'Allow web search' }).click()
    await page.goto('/assistant')
    await expect(page.locator('[data-web-search]')).toHaveAttribute('aria-pressed', 'true')

    await page.goto('/settings#ai')
    await page.locator('#ai').getByRole('button', { name: 'Reset AI settings' }).click()
    await page.goto('/assistant')
    await expect(page.locator('[data-web-search]')).toHaveAttribute('aria-pressed', 'false')
  })

  test('the answer language and the search limit from the settings reach the model', async ({ page }) => {
    const errors = trackErrors(page)
    const language = () => page.locator('#ai').getByRole('radiogroup', { name: 'Answer language' })
    const limit = () => page.locator('#ai').getByRole('combobox', { name: 'Web searches per request' })
    await page.goto('/settings#ai')
    await expect(language().getByRole('radio', { name: 'Automatic' })).toBeChecked()
    await expect(limit()).toHaveText('5')

    // With the defaults the model hears the application language and nothing about an answer language.
    await open(page)
    await ask(page, 'What arrives?')
    await expect(answers(page).last()).toContainText('web searches per request: 5')
    await expect(answers(page).last()).toContainText('note: Application language: English.')
    await expect(answers(page).last()).not.toContainText('Answer language')
    const conversation = page.url()

    await page.goto('/settings#ai')
    await language().getByRole('radio', { name: 'Deutsch' }).click()
    await limit().click()
    await page.getByRole('option', { name: '3', exact: true }).click()
    await page.reload()
    await expect(language().getByRole('radio', { name: 'Deutsch' })).toBeChecked()
    await expect(limit()).toHaveText('3')

    // The running conversation hears of the new answer language and keeps the limit it started with.
    await page.goto(conversation)
    await expect(answers(page)).toHaveCount(1)
    await ask(page, 'And now?')
    await expect(answers(page).last()).toContainText('note: Answer language: German.')
    await expect(answers(page).last()).toContainText('web searches per request: 5')

    // A new conversation starts with both; the answer language is stated once, not with every message.
    await open(page)
    await ask(page, 'A new conversation')
    await expect(answers(page).last()).toContainText('web searches per request: 3')
    await expect(answers(page).last()).toContainText('note: Answer language: German.')
    await ask(page, 'Second message')
    await expect(answers(page).last()).toContainText('web searches per request: 3')
    await expect(answers(page).last()).not.toContainText('Answer language')

    await page.goto('/settings#ai')
    await page.locator('#ai').getByRole('button', { name: 'Reset AI settings' }).click()
    await expect(language().getByRole('radio', { name: 'Automatic' })).toBeChecked()
    await expect(limit()).toHaveText('5')
    expect(errors).toEqual([])
  })

  test('the key endpoints refuse every change in test mode and every request without the client header', async ({ request }) => {
    expect((await request.put(`${API}/key`, { headers: CLIENT, data: { key: 'sk-ant-test' } })).status()).toBe(409)
    expect((await request.delete(`${API}/key`, { headers: CLIENT })).status()).toBe(409)
    expect((await request.get(`${API}/status`)).status()).toBe(403)
    expect((await request.get(`${API}/requests`)).status()).toBe(403)
    const status = await (await request.get(`${API}/status`, { headers: CLIENT })).json()
    // The status never carries a key.
    expect(JSON.stringify(status)).not.toMatch(/sk-ant-/)
  })

  /** A list of models of the test's own: test mode keeps one per name (as the usage ledgers). */
  const ownModels = (page: Page) => page.setExtraHTTPHeaders({ 'x-assistant-ledger': `models-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6)}` })

  test('a newer model is looked up, put in the place of an older one, asked and named', async ({ page }) => {
    const errors = trackErrors(page)
    await ownModels(page)
    // Whoever had chosen Opus 5.5 before finds its successor.
    await page.addInitScript(() => {
      if (!localStorage.getItem('ui-live-dictionary:assistant')) localStorage.setItem('ui-live-dictionary:assistant', JSON.stringify({ state: { model: 'claude-opus-5-5', effort: 'low' }, version: 1 }))
    })
    await open(page)
    await expect(page.locator('[data-composer]').getByRole('button', { name: 'Model: Claude Opus 5.6' })).toBeVisible()
    await page.goto('/settings#ai')
    await page.locator('#ai').getByRole('button', { name: 'Edit models…' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('[data-model]')).toHaveCount(4)
    await dialog.getByRole('button', { name: 'Look up at Anthropic' }).click()
    const row = dialog.locator('[data-offered="claude-opus-99"]')
    await expect(row).toContainText('Claude Opus 99 (scripted)')
    await expect(dialog.locator('[data-offered="claude-scripted-0"]')).toContainText('Cannot be used here')
    await row.getByRole('button', { name: /^Replace Claude Opus 5\.6/ }).click()
    await dialog.getByLabel('Name').fill('Opus from the test')
    await dialog.getByLabel('Input', { exact: true }).fill('6,5')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(dialog.locator('[data-model="claude-opus-99"]')).toContainText('$6.5 / $20')
    await expect(dialog.locator('[data-model="claude-opus-5-6"]')).toHaveCount(0)
    await page.keyboard.press('Escape')
    // The choice follows, here and in the message field, also after a reload.
    await expect(page.locator('#ai').getByRole('combobox', { name: 'Model' })).toHaveText('Opus from the test')
    await open(page)
    await expect(page.locator('[data-composer]').getByRole('button', { name: 'Model: Opus from the test' })).toBeVisible()
    await ask(page, 'Which model answers?')
    await expect(answers(page).last()).toContainText('model: claude-opus-99')
    await expect(answers(page).last()).toContainText('Opus from the test')
    await page.goto('/assistant/statistics')
    await expect(page.getByRole('region', { name: 'By model' })).toContainText('Opus from the test')

    await page.goto('/settings#ai')
    await page.locator('#ai').getByRole('button', { name: 'Edit models…' }).click()
    await dialog.getByRole('button', { name: 'Restore the built-in list…' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Restore' }).click()
    await expect(dialog.locator('[data-model="claude-opus-5-6"]')).toBeVisible()
    await expect(dialog.locator('[data-model]')).toHaveCount(4)
    expect(errors).toEqual([])
  })

  test('the focus stays on the button when a model could not be removed', async ({ page }) => {
    await ownModels(page)
    await page.goto('/settings#ai')
    await page.locator('#ai').getByRole('button', { name: 'Edit models…' }).click()
    await page.route(`**${API}/models`, (route) => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: { code: 'server', message: 'No space left.' } }) }))
    const remove = page.getByRole('dialog').getByRole('button', { name: 'Remove Claude Haiku 5.5' })
    await remove.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'The list of models could not be saved' })).toBeVisible()
    await expect(remove).toBeFocused()
    await expect(page.getByRole('dialog').locator('[data-model]')).toHaveCount(4)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`the list of models has no accessibility violations in any of its views (${theme})`, async ({ page }) => {
      await seedSettings(page, { theme })
      await ownModels(page)
      await page.goto('/settings#ai')
      await page.locator('#ai').getByRole('button', { name: 'Edit models…' }).click()
      const dialog = page.getByRole('dialog')
      await expect(dialog.locator('[data-model]').first()).toBeVisible()
      await settled(page)
      expect(await audit(page)).toEqual([])
      await dialog.getByRole('button', { name: 'Look up at Anthropic' }).click()
      await expect(dialog.locator('[data-offered]').first()).toBeVisible()
      await settled(page)
      expect(await audit(page)).toEqual([])
      await dialog.getByRole('button', { name: 'Back' }).click()
      await dialog.getByRole('button', { name: 'Add a model' }).click()
      await dialog.getByRole('button', { name: 'Save' }).click()
      await expect(dialog.getByText('Enter the ID as Anthropic writes it')).toBeVisible()
      await settled(page)
      expect(await audit(page)).toEqual([])
    })
  }

  test('the list of models fits a phone, in German too', async ({ page }) => {
    await seedSettings(page, { language: 'de' })
    await ownModels(page)
    await page.setViewportSize({ width: 320, height: 568 })
    await page.goto('/settings#ai')
    await page.locator('#ai').getByRole('button', { name: 'Modelle bearbeiten…' }).click()
    const dialog = page.getByRole('dialog')
    const inside = async (view: string) => {
      const box = (await dialog.boundingBox())!
      expect(box.x, view).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width, view).toBeLessThanOrEqual(320)
      expect(await dialog.evaluate((element) => [element, ...element.querySelectorAll(':not(.sr-only)')].filter((e) => getComputedStyle(e).overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1).map((e) => e.className)), view).toEqual([])
      for (const button of await dialog.getByRole('button').all()) {
        const at = await button.boundingBox()
        if (at) expect(at.x + at.width, `${view}: ${await button.innerText()}`).toBeLessThanOrEqual(box.x + box.width + 0.5)
      }
    }
    await expect(dialog.locator('[data-model]').first()).toBeVisible()
    await inside('list')
    await dialog.getByRole('button', { name: 'Bei Anthropic nachsehen' }).click()
    await expect(dialog.locator('[data-offered]').first()).toBeVisible()
    await inside('lookup')
    await dialog.getByRole('button', { name: 'Zurück' }).click()
    await dialog.getByRole('button', { name: 'Modell hinzufügen' }).click()
    await expect(dialog.getByLabel('Modell-ID')).toBeFocused()
    await inside('form')
  })

  test('all conversations can be deleted from the settings', async ({ page }) => {
    await open(page)
    await ask(page, 'To be deleted mock:markdown')
    await page.goto('/settings#ai')
    await page.locator('#ai').getByRole('button', { name: 'Delete all conversations' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: /Delete/ }).click()
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'All conversations deleted' })).toBeVisible()
    await page.goto('/assistant')
    await expect(field(page)).toBeVisible()
    await expect(page.getByRole('complementary', { name: 'Conversations' })).toHaveCount(0)
  })

  test('speaks German when the application does', async ({ page }) => {
    await seedSettings(page, { language: 'de' })
    await open(page)
    await expect(page.getByRole('heading', { name: 'Wonach suchst du?' })).toBeVisible()
    await ask(page, 'Haben wir das? mock:search tooltip')
    const answer = answers(page).last()
    await expect(answer.locator('[data-activity="search_library"]')).toContainText('Bibliothek durchsucht')
    await expect(page.locator('[data-composer]').getByRole('button', { name: /^Denkmodus:/ })).toBeVisible()
  })
})
