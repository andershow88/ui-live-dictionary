import { expect, test, type Page } from '@playwright/test'
import { QUIET, seedSettings, stage } from './helpers.ts'

// Spec §24 / §41H: no unnecessary animation loops, no background activity, playback sequences and
// listeners are cleaned up. requestAnimationFrame is counted from the first script on the page.

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __frames: number }
    w.__frames = 0
    const original = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) => {
      w.__frames++
      return original(callback)
    }
  })
})

async function framesDuring(page: Page, ms: number) {
  const before = await page.evaluate(() => (window as unknown as { __frames: number }).__frames)
  await page.waitForTimeout(ms)
  const after = await page.evaluate(() => (window as unknown as { __frames: number }).__frames)
  return after - before
}

/** Time-based animations that are running. Scroll-driven ones only advance when something scrolls. */
const runningAnimations = (page: Page) =>
  page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === 'running' && animation.timeline === document.timeline).length)

test('the idle library runs no frame loop and no animations', async ({ page }) => {
  await seedSettings(page, { previewAutoplay: 'hover' })
  await page.goto('/patterns')
  await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
  await page.waitForTimeout(1500)
  expect(await framesDuring(page, 2000)).toBe(0)
  expect(await runningAnimations(page)).toBe(0)
})

test('an idle inspector runs no frame loop', async ({ page }) => {
  await seedSettings(page, QUIET)
  await page.goto('/patterns/magnetic-button')
  await expect(page.getByRole('tablist', { name: 'Documentation' })).toBeVisible()
  await page.waitForTimeout(1000)
  expect(await framesDuring(page, 2000)).toBe(0)
  expect(await runningAnimations(page)).toBe(0)
})

test('a finished demonstration leaves nothing running', async ({ page }) => {
  await seedSettings(page, QUIET)
  await page.goto('/patterns/toggle-squash')
  await page.getByTestId('primary-play').click()
  await expect(stage(page)).toHaveAttribute('data-status', 'finished', { timeout: 20_000 })
  await page.waitForTimeout(800)
  expect(await framesDuring(page, 1500)).toBe(0)
  expect(await runningAnimations(page)).toBe(0)
})

test('leaving a playing demonstration cancels its playback', async ({ page }) => {
  await seedSettings(page, QUIET)
  await page.goto('/patterns/magnetic-button')
  await page.getByTestId('primary-play').click()
  await expect(stage(page)).toHaveAttribute('data-status', 'playing')
  await page.getByRole('link', { name: 'All Patterns' }).first().click()
  await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
  await page.waitForTimeout(1200)
  expect(await framesDuring(page, 1500)).toBe(0)
})

test('Motion Lab previews pause when scrolled out of view', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 })
  await page.goto('/playground?tool=spring')
  await page.waitForTimeout(800)
  expect(await framesDuring(page, 800)).toBeGreaterThan(10)
  await page.evaluate(() => {
    const main = document.getElementById('main')!
    main.scrollTop = main.scrollHeight
  })
  const panelVisible = await page.evaluate(() => {
    const panel = document.querySelector('[data-lab-panel]')!.getBoundingClientRect()
    return panel.bottom > -80
  })
  test.skip(panelVisible, 'The preview panel cannot scroll fully out of view at this size')
  await page.waitForTimeout(400)
  expect(await framesDuring(page, 1200)).toBe(0)
})
