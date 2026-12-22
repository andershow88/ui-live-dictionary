import type { Locator, Page } from '@playwright/test'
import { expect, open, test, trackErrors } from './fixtures.ts'
import { PATTERN_SLUGS } from '../e2e/helpers.ts'

/*
 * Two behaviours that were broken once in the browser, checked in the window of the desktop application, where the
 * address is the application's own (ui-live-dictionary://app/…) and the window of a test is not the one in front:
 * typing into the library search, and whose the keyboard focus is while a demonstration plays. The browser suite
 * (tests/e2e/regressions.spec.ts) holds the same rules in Chromium and WebKit.
 */

const PATTERNS = PATTERN_SLUGS.length
const stage = (page: Page) => page.locator('[data-stage-size="stage"]').first()
const misses = (scope: Locator) => scope.locator('[data-script-miss]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-script-miss')))

test.describe('library search stays steady', () => {
  const searchField = (page: Page) => page.getByRole('searchbox', { name: 'Search patterns', exact: true })
  const query = (page: Page) => new URL(page.url()).searchParams.get('q')

  async function openLibrary(page: Page) {
    await open(page, '/patterns')
    await expect(page.locator('[data-pattern-card]')).toHaveCount(PATTERNS)
  }

  test('fast typing keeps every character, the focus and the query in the address', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const errors = trackErrors(page)
    await openLibrary(page)
    const field = searchField(page)
    await field.click()
    await field.pressSequentially('date', { delay: 25 })
    await expect.poll(() => query(page)).toBe('date')
    // Read once the address has followed: the page's own update of it must not write back into the field.
    expect(await field.inputValue()).toBe('date')
    await expect(field).toBeFocused()
    for (const slug of ['date-picker', 'date-range-picker', 'date-stepper']) await expect(page.locator(`[data-pattern-card="${slug}"]`)).toBeVisible()
    expect(page.url()).toBe('ui-live-dictionary://app/patterns?q=date')
    expect(errors).toEqual([])
  })

  test('a leading space and quick corrections end with exactly what was typed', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await openLibrary(page)
    const field = searchField(page)
    await field.click()
    // ' datx' → ' dat' → ' date pikc' → ' date pi' → ' date picker'
    await field.pressSequentially(' datx', { delay: 25 })
    await page.keyboard.press('Backspace')
    await field.pressSequentially('e pikc', { delay: 25 })
    await page.keyboard.press('Backspace')
    await page.keyboard.press('Backspace')
    await field.pressSequentially('cker', { delay: 25 })
    // The address keeps the trimmed query; the field keeps the leading space.
    await expect.poll(() => query(page)).toBe('date picker')
    expect(await field.inputValue()).toBe(' date picker')
    await expect(field).toBeFocused()
    await expect(page.locator('[data-pattern-card="date-picker"]')).toBeVisible()
  })

  test('the field and the first result do not move once typing stops, and clearing restores the full list', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await openLibrary(page)
    const field = searchField(page)
    await field.click()
    await field.pressSequentially('date', { delay: 25 })
    // The list shows the results for the whole query (it may lag a keystroke behind while typing).
    await expect(page.locator('[data-pattern-card]').first()).toHaveAttribute('data-pattern-card', /^date-/)
    // Sampled inside the page every 100 ms over 600 ms; the update of the address (250 ms after the last keystroke)
    // falls inside the window.
    const samples = await page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const out: string[] = []
          const sample = () => {
            const input = document.querySelector('input[type="search"][aria-label="Search patterns"]')!.getBoundingClientRect()
            const card = document.querySelector('[data-pattern-card]')
            const box = card?.getBoundingClientRect()
            const round = (value: number | undefined) => (value === undefined ? 'none' : value.toFixed(1))
            out.push(
              [
                `field ${round(input.x)},${round(input.y)} ${round(input.width)}×${round(input.height)}`,
                `card ${card?.getAttribute('data-pattern-card')} ${round(box?.x)},${round(box?.y)} ${round(box?.width)}×${round(box?.height)}`,
              ].join(' · '),
            )
            if (out.length < 7) setTimeout(sample, 100)
            else resolve(out)
          }
          sample()
        }),
    )
    expect(new Set(samples), samples.join('\n')).toHaveProperty('size', 1)
    await expect.poll(() => query(page)).toBe('date')
    expect(await field.inputValue()).toBe('date')
    const filtered = await page.locator('[data-pattern-card]').count()
    expect(filtered).toBeGreaterThanOrEqual(3)
    expect(filtered).toBeLessThan(PATTERNS)

    await page.getByRole('button', { name: 'Clear search' }).click()
    await expect(field).toHaveValue('')
    await expect(page.locator('[data-pattern-card]')).toHaveCount(PATTERNS)
    await expect.poll(() => query(page)).toBeNull()
  })
})

test.describe('the keyboard focus while a demonstration plays', () => {
  test.describe.configure({ timeout: 120_000 })

  const inDemo = (page: Page) => page.evaluate(() => !!document.activeElement?.closest('[data-demo-root]'))

  test('somebody who starts a demonstration with the keyboard keeps their place and can Tab on', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const errors = trackErrors(page)
    await open(page, '/patterns/floating-label')
    const canvas = stage(page)
    const demo = canvas.locator('[data-demo-root]')
    await expect(demo).toBeVisible()
    const play = page.getByTestId('primary-play')
    await play.focus()
    await page.keyboard.press('Enter')
    await expect(canvas).toHaveAttribute('data-status', 'playing')
    await expect(demo).toHaveAttribute('inert', '')
    // The script clicks into its first field: the field gets an emulated focus, the real one stays where it is.
    await expect(demo.locator('[data-emulated-focus]')).toHaveCount(1, { timeout: 45_000 })
    await expect(play, 'the focus is still on the button that started the run').toBeFocused()
    await expect(canvas).toHaveAttribute('data-status', 'playing')

    await page.keyboard.press('Tab')
    await expect(play).not.toBeFocused()
    expect(await inDemo(page), 'Tab does not lead into the playing demonstration').toBe(false)
    await expect.poll(() => canvas.getAttribute('data-status'), { timeout: 60_000 }).toBe('finished')
    expect(await misses(canvas), 'scripted presses reach their targets').toEqual([])
    // At rest the demonstration is an ordinary part of the page again.
    await expect(demo).not.toHaveAttribute('inert')
    expect(errors).toEqual([])
  })

  test('a run started with a click keeps its real focus through Space, and gives it up on Tab', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const errors = trackErrors(page)
    await open(page, '/patterns/floating-label')
    const canvas = stage(page)
    const demo = canvas.locator('[data-demo-root]')
    await expect(demo).toBeVisible()
    await page.getByTestId('primary-play').click()
    await expect.poll(() => inDemo(page), { message: 'the script focuses a field of its demo for real', timeout: 30_000 }).toBe(true)

    // Pause and resume from the keyboard: the field the script types into is not blurred by it.
    await page.keyboard.press('Space')
    await expect(canvas).toHaveAttribute('data-status', 'paused')
    await expect(demo).not.toHaveAttribute('inert')
    expect(await inDemo(page)).toBe(true)
    await page.keyboard.press('Space')
    await expect(canvas).toHaveAttribute('data-status', 'playing')
    expect(await inDemo(page)).toBe(true)

    // Tab asks for the focus: the demonstration lets go of it and goes on with an emulated one.
    await page.keyboard.press('Tab')
    await expect(demo).toHaveAttribute('inert', '')
    await expect.poll(() => inDemo(page)).toBe(false)
    await expect(canvas).toHaveAttribute('data-status', 'playing')
    expect(errors).toEqual([])
  })

  test('a click on a control of the shell does not blur the field a demonstration is typing into', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const errors = trackErrors(page)
    await open(page, '/patterns/inline-editing')
    const canvas = stage(page)
    const demo = canvas.locator('[data-demo-root]')
    await expect(demo).toBeVisible()
    const field = demo.locator('[data-demo="edit-input"]')
    await page.getByTestId('primary-play').click()
    // The script has clicked the title: its field is open and has the real focus.
    await expect(field).toBeFocused({ timeout: 30_000 })

    // The person presses a control of the shell. A blur would save the field and close it (save on blur).
    const loop = page.getByRole('button', { name: 'Loop', exact: true })
    await loop.click()
    await expect(loop).toHaveAttribute('aria-pressed', 'true')
    // The real focus has left the field, and the field has heard nothing of it: it is still open and has the focus
    // of the demonstration.
    await expect(field).not.toBeFocused()
    await expect(field, 'the field is still open').toBeVisible()
    await expect(field).toHaveAttribute('data-emulated-focus', 'visible')
    await loop.click()
    await expect(loop).toHaveAttribute('aria-pressed', 'false')

    // The demonstration goes on as if nothing had happened: the empty field explains, the new value is saved.
    await expect(demo.locator('[data-demo="error"]')).toHaveText('Title can’t be empty.', { timeout: 30_000 })
    await expect(demo.locator('[data-demo="value-title"]')).toContainText('Roadmap Review Q1', { timeout: 30_000 })
    await expect(demo.locator('[data-demo="saved"]')).toBeVisible()
    await expect.poll(() => canvas.getAttribute('data-status'), { timeout: 60_000 }).toBe('finished')
    expect(await misses(canvas), 'scripted presses reach their targets').toEqual([])
    await expect(demo.locator('[data-emulated-focus]')).toHaveCount(0)
    expect(errors).toEqual([])
  })
})
