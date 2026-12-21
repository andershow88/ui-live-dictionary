import { expect, test, type Page } from '@playwright/test'
import { QUIET, openPattern, seedSettings, stage, trackErrors } from './helpers.ts'

/*
 * The clipboard is the person's. A page that is in front may write to it without being asked (and the desktop
 * application always may), so a "Copy" that the script of a demonstration presses would replace what the person
 * copied somewhere else. A demo shows the copy for a scripted press and writes for the person's own press only.
 * (src/registry/focus-conventions.test.ts holds every demo to that rule by reading its source; this is the
 * behaviour, on the one demo whose script presses a Copy button.)
 */

/** Records what the page would write to the clipboard, instead of writing it. */
async function recordClipboard(page: Page) {
  await page.addInitScript(() => {
    const written: string[] = []
    ;(window as unknown as { __written: string[] }).__written = written
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (text: string) => {
          written.push(text)
          return Promise.resolve()
        },
      },
    })
  })
}

const written = (page: Page) => page.evaluate(() => (window as unknown as { __written: string[] }).__written)

test.describe('the clipboard while a demonstration plays', () => {
  test.describe.configure({ timeout: 120_000 })

  test('a Copy that the script presses shows the copy and writes nothing; the person’s press copies', async ({ page }) => {
    const errors = trackErrors(page)
    await recordClipboard(page)
    await seedSettings(page, QUIET)
    await openPattern(page, 'chunking')
    const canvas = stage(page)
    const copied = canvas.locator('[data-demo="copied"]')
    await expect(copied).toHaveText('')

    await page.getByTestId('primary-play').click()
    // The script presses Copy: the demo says what the copy yields…
    await expect(copied).toContainText('Copy yields', { timeout: 60_000 })
    await expect(canvas).toHaveAttribute('data-status', 'finished', { timeout: 60_000 })
    expect(await canvas.locator('[data-script-miss]').count()).toBe(0)
    // …and nothing was written.
    expect(await written(page)).toEqual([])

    // The person's own press copies: the value without its separators.
    await page.getByRole('button', { name: 'Reset demonstration (⇧R)' }).click()
    await page.getByRole('radio', { name: 'Manual Interaction' }).click()
    await expect(canvas).toHaveAttribute('data-mode', 'manual')
    await canvas.locator('[data-demo="input"]').fill('ABCD1234')
    await canvas.locator('[data-demo="copy"]').click()
    await expect(copied).toContainText('ABCD1234')
    await expect.poll(() => written(page)).toEqual(['ABCD1234'])
    expect(errors).toEqual([])
  })
})
