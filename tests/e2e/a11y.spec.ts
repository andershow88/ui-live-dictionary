import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { PATTERN_SLUGS, seedSettings } from './helpers.ts'

const PAGES = [
  '/patterns',
  '/patterns?view=list',
  '/patterns/magnetic-button',
  '/patterns/odometer?tab=use',
  '/patterns/toast-stack?tab=implementation',
  '/favorites',
  '/collections',
  '/compare?a=hover-feedback&b=magnetic-button',
  '/playground',
  '/glossary',
  '/contrast',
  '/contrast?fg=%23777777&bg=%231c1c1c',
  '/learn',
  '/learn/motion-fundamentals',
  '/settings',
  '/about',
]

async function audit(page: import('@playwright/test').Page) {
  // Contrast is only meaningful once enter animations (fades, scales) have finished. Scroll-driven
  // animations follow a scroll position and never finish on their own, so they are not awaited.
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.playState === 'running' && animation.timeline === document.timeline && animation.effect?.getComputedTiming().endTime !== Infinity,
        )
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )
  // The Contrast Checker's preview shows the reader's own colour pair, which may fail on purpose.
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .exclude('[data-contrast-preview]')
    .analyze()
  return results.violations.map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`)
}

/** The inspector's documentation chunk and the pattern's docs module have both loaded. */
async function documentationLoaded(page: import('@playwright/test').Page) {
  await expect(page.getByRole('tablist', { name: 'Documentation' })).toBeVisible()
  await expect(page.getByText('Loading documentation…')).toHaveCount(0)
}

for (const theme of ['light', 'dark'] as const) {
  test.describe(`axe (${theme})`, () => {
    for (const url of PAGES) {
      test(url, async ({ page }) => {
        await seedSettings(page, { theme, previewAutoplay: 'off' })
        await page.goto(url)
        await page.waitForLoadState('networkidle')
        if (url.startsWith('/patterns/')) await documentationLoaded(page)
        await page.waitForTimeout(400)
        expect(await audit(page)).toEqual([])
      })
    }
  })
}

// Every demo's own markup, in both themes: manual mode in light, and the side-by-side comparison
// (baseline and enhanced variants) in dark. Patterns without a comparison fall back to the default mode.
test.describe('axe: every pattern demo', () => {
  for (const slug of PATTERN_SLUGS) {
    test(slug, async ({ page }) => {
      await seedSettings(page, { theme: 'system', previewAutoplay: 'off' })
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto(`/patterns/${slug}?mode=manual`)
      await expect(page.locator('[data-stage-size="stage"] [data-demo]').first()).toBeAttached()
      await documentationLoaded(page)
      expect(await audit(page)).toEqual([])

      await page.emulateMedia({ colorScheme: 'dark' })
      await page.goto(`/patterns/${slug}?mode=compare`)
      await expect(page.locator('html')).toHaveClass(/dark/)
      await expect(page.locator('[data-stage-size="stage"] [data-demo]').first()).toBeAttached()
      await documentationLoaded(page)
      expect(await audit(page)).toEqual([])
    })
  }
})

test('axe: command palette and Quick Look dialogs', async ({ page }) => {
  await seedSettings(page, { previewAutoplay: 'off' })
  await page.goto('/patterns')
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await audit(page)).toEqual([])
  await page.keyboard.press('Escape')
  await page.locator('[data-pattern-card]').first().getByRole('link').first().focus()
  await page.keyboard.press('q')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.waitForTimeout(400)
  expect(await audit(page)).toEqual([])
})

test('skip link moves focus to the main content', async ({ page, browserName }) => {
  await page.goto('/patterns')
  // macOS WebKit only tabs to links with Option+Tab unless the user changed the system setting.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
})

test('focus is visible on keyboard navigation', async ({ page }) => {
  await page.goto('/patterns')
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab')
  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement
    const style = getComputedStyle(el)
    const after = getComputedStyle(el, '::after')
    return [style.outlineStyle, style.boxShadow, after.outlineStyle].join(' ')
  })
  expect(outline).not.toBe('none none none')
})
