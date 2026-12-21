import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { seedSettings, settled, unfold } from './helpers.ts'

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
    await open(page)
    await ask(page, 'Declined mock:refusal')
    await expect(answers(page).last()).toHaveAttribute('data-state', 'declined')
    await expect(answers(page).last()).toContainText('A safety filter declined this request')
    await ask(page, 'Taken over mock:fallback')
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
    await page.getByRole('menuitemradio', { name: /Claude Sonnet 5\.5/ }).click()
    await expect(composer.getByRole('button', { name: 'Model: Claude Sonnet 5.5' })).toBeVisible()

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
    await expect(page.locator('[data-composer]').getByRole('button', { name: 'Model: Claude Sonnet 5.5' })).toBeVisible()
    await expect(page.locator('[data-composer] [data-effort]')).toHaveAttribute('data-effort', 'low')
    // The answer names the model that was asked.
    await ask(page, 'Which model? mock:markdown')
    await expect(answers(page).last()).toContainText('Claude Sonnet 5.5')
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
