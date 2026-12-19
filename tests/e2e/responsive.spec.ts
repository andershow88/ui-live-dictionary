import { expect, test } from '@playwright/test'

const VIEWPORTS = [
  [320, 568], [375, 812], [390, 844], [430, 932], [768, 1024], [1024, 768],
  [1280, 800], [1440, 900], [1512, 982], [1728, 1117], [1920, 1080], [2560, 1440],
] as const

async function horizontalOverflow(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const doc = document.documentElement
    const main = document.getElementById('main')
    return Math.max(doc.scrollWidth - doc.clientWidth, main ? main.scrollWidth - main.clientWidth : 0)
  })
}

for (const [width, height] of VIEWPORTS) {
  test(`${width}×${height}: library and inspector stay usable`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/patterns')
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
    if (width < 768) {
      await page.getByRole('button', { name: 'Open navigation' }).click()
      await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
      await page.keyboard.press('Escape')
    } else {
      await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    }

    await page.goto('/patterns/magnetic-button')
    await expect(page.getByTestId('pattern-title')).toBeVisible()
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
    const play = page.getByTestId('primary-play')
    await play.scrollIntoViewIfNeeded()
    await expect(play).toBeInViewport()
    await play.click()
    await expect(page.locator('[data-stage-size="stage"]').first()).toHaveAttribute('data-status', 'playing')

    // Configuration is reachable: side panel on wide screens, a sheet otherwise.
    const slider = page.getByRole('slider', { name: 'Attraction Strength' })
    if (!(await slider.isVisible())) {
      await page.getByRole('button', { name: /Configure/ }).click()
    }
    await slider.scrollIntoViewIfNeeded()
    await expect(slider).toBeInViewport()
  })
}
