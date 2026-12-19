import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { PATTERN_SLUGS, QUIET, seedSettings, trackErrors } from './helpers.ts'

/** Patterns with a baseline variant (supports.comparison), read from the source like PATTERN_SLUGS. */
const COMPARISON_SLUGS = PATTERN_SLUGS.filter((slug) =>
  /supports:\s*{[^}]*comparison:\s*true/s.test(readFileSync(path.resolve(import.meta.dirname, `../../src/patterns/${slug}/index.ts`), 'utf8')),
)

const stages = (page: Page) => page.locator('[data-stage-size="stage"]')

async function openCompare(page: Page, slug: string) {
  await page.goto(`/patterns/${slug}?mode=compare`)
  await expect(stages(page)).toHaveCount(2)
  await expect(stages(page).nth(1).locator('[data-demo-root]')).toBeVisible()
}

async function playBoth(page: Page) {
  await page.getByRole('button', { name: /Play Both/ }).click()
  await expect(stages(page).first()).toHaveAttribute('data-status', 'playing')
  await expect
    .poll(() => stages(page).evaluateAll((all) => all.every((stage) => stage.getAttribute('data-status') === 'finished')), { timeout: 90_000 })
    .toBe(true)
}

const misses = (page: Page) =>
  page.locator('[data-stage-size="stage"] [data-script-miss]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-script-miss')))

test.describe('compare mode', () => {
  test('gives each demonstration at least 480 px, labels it above the canvas and stacks on narrow windows', async ({ page }) => {
    await seedSettings(page, QUIET)
    await page.setViewportSize({ width: 1280, height: 800 })
    await openCompare(page, 'von-restorff-effect')
    const [left, right] = await stages(page).locator('[data-demo-root]').evaluateAll((roots) => roots.map((root) => root.getBoundingClientRect().toJSON() as DOMRect))
    expect(left.width).toBeGreaterThanOrEqual(480)
    expect(right.width).toBeGreaterThanOrEqual(480)
    expect(Math.round(right.top)).toBe(Math.round(left.top))
    // Two demonstrations need the full width: configuration moves from the side panel into the Configure drawer.
    await expect(page.getByRole('complementary', { name: 'Configuration' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: /Configure/ })).toBeVisible()
    // The side labels sit above the canvases, not on top of the demonstrations.
    for (const label of ['All items alike', 'One item distinct']) {
      const box = (await page.getByText(label, { exact: true }).boundingBox())!
      expect(box.y + box.height).toBeLessThanOrEqual(left.top)
    }

    // Outside Compare the side panel returns.
    await page.getByRole('radio', { name: 'Automatic Demo' }).click()
    await expect(page.getByRole('complementary', { name: 'Configuration' })).toBeVisible()

    // Below 1180 px the stages stack at full width.
    await page.setViewportSize({ width: 1100, height: 800 })
    await openCompare(page, 'von-restorff-effect')
    const [top, bottom] = await stages(page).locator('[data-demo-root]').evaluateAll((roots) => roots.map((root) => root.getBoundingClientRect().toJSON() as DOMRect))
    expect(bottom.top).toBeGreaterThanOrEqual(top.bottom)
    expect(top.width).toBeGreaterThan(600)
  })

  test('the baseline plays without taking focus from the enhanced side', async ({ page }) => {
    // Both sides type into a search field that collapses on blur: with one page focus shared by both runs,
    // each side's focus would collapse the other's field and the Clear button would never appear.
    const errors = trackErrors(page)
    await seedSettings(page, QUIET)
    await openCompare(page, 'expandable-search')
    const [baseline, enhanced] = [stages(page).nth(0).locator('[data-demo-root]'), stages(page).nth(1).locator('[data-demo-root]')]
    await expect(baseline).not.toHaveAttribute('inert')
    await page.getByRole('button', { name: /Play Both/ }).click()
    await expect(baseline).toHaveAttribute('inert', '')
    await expect(enhanced).not.toHaveAttribute('inert')
    await expect
      .poll(() => stages(page).evaluateAll((all) => all.every((stage) => stage.getAttribute('data-status') === 'finished')), { timeout: 90_000 })
      .toBe(true)
    expect(await misses(page), 'scripted presses reach their targets on both sides').toEqual([])
    await expect(baseline).not.toHaveAttribute('inert')
    expect(errors).toEqual([])
  })
})

/*
 * Both sides of every comparison at the narrowest side-by-side size (two stages of about 482×416 at 1280×800):
 * every scripted press reaches its target and nothing throws. Layout does not depend on the engine, so Chromium
 * covers it; the full playback contract runs in both browsers in patterns.spec.ts.
 */
test.describe('every comparison at its narrowest', () => {
  test.describe.configure({ timeout: 120_000 })
  test.skip(({ browserName }) => browserName !== 'chromium', 'layout check, Chromium only')
  expect(COMPARISON_SLUGS.length).toBeGreaterThan(80)

  for (const slug of COMPARISON_SLUGS) {
    test(slug, async ({ page }) => {
      const errors = trackErrors(page)
      await seedSettings(page, QUIET)
      await page.setViewportSize({ width: 1280, height: 800 })
      await openCompare(page, slug)
      await playBoth(page)
      expect(await misses(page), 'scripted presses reach their targets on both sides').toEqual([])
      expect(errors).toEqual([])
    })
  }
})
