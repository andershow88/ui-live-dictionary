import { expect, test } from '@playwright/test'
import { PATTERN_SLUGS, QUIET, seedSettings, trackErrors } from './helpers.ts'

/*
 * Library card previews are inert (no tab stops, hidden from assistive technology); the simulated
 * pointer must still drive them on hover, without moving the user's focus.
 */
test.describe('card previews play on hover', () => {
  for (const slug of PATTERN_SLUGS) {
    test(slug, async ({ page }) => {
      const errors = trackErrors(page)
      await seedSettings(page, { ...QUIET, defaultSpeed: 1, previewAutoplay: 'hover' })
      await page.goto('/patterns')
      const card = page.locator(`[data-pattern-card="${slug}"]`)
      await card.scrollIntoViewIfNeeded()
      const preview = card.locator('[data-stage-size="card"]')
      await expect(preview.locator('[data-demo-root]')).toBeVisible()
      await page.waitForTimeout(400)
      const idle = await preview.screenshot({ animations: 'allow' })

      // Focus stays where the user left it while the preview plays.
      await page.locator('input[aria-label="Search patterns"]').focus()
      await card.hover({ position: { x: 40, y: 40 } })
      await expect(preview).toHaveAttribute('data-status', 'playing', { timeout: 5000 })
      let changed = false
      for (let i = 0; i < 24 && !changed; i++) {
        await page.waitForTimeout(250)
        changed = !(await preview.screenshot({ animations: 'allow' })).equals(idle)
      }
      expect(changed, 'the card preview changes while it plays').toBe(true)
      await expect(page.locator('input[aria-label="Search patterns"]')).toBeFocused()

      // Leaving the card stops and resets the preview.
      await page.mouse.move(5, 5)
      await expect(preview).not.toHaveAttribute('data-status', 'playing', { timeout: 5000 })
      expect(errors).toEqual([])
    })
  }
})

test('a preview keeps looping while the pointer rests on its card', async ({ page }) => {
  const errors = trackErrors(page)
  await seedSettings(page, { ...QUIET, defaultSpeed: 1, previewAutoplay: 'hover' })
  await page.goto('/patterns')
  const card = page.locator('[data-pattern-card="magnetic-button"]')
  await card.scrollIntoViewIfNeeded()
  const preview = card.locator('[data-stage-size="card"]')
  await expect(preview.locator('[data-demo-root]')).toBeVisible()
  await card.hover({ position: { x: 40, y: 40 } })
  await expect(preview).toHaveAttribute('data-status', 'playing', { timeout: 5000 })
  // At the end of each pass the preview's own pointer disappears. The card must not take that for the reader's
  // pointer leaving: React derives leave handlers from out events, so the simulator never reports "left the window".
  const seen: string[] = []
  for (let i = 0; i < 44; i++) {
    const status = (await preview.getAttribute('data-status')) ?? ''
    if (seen.at(-1) !== status) seen.push(status)
    await page.waitForTimeout(250)
  }
  expect(seen).not.toContain('idle')
  expect(seen.slice(0, 3)).toEqual(['playing', 'finished', 'playing'])
  expect(errors).toEqual([])
})
