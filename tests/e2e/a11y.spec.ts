import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { LIBRARY_KEY, PATTERN_SLUGS, QUIET, seedSettings, settled, unfold, walkWithTab } from './helpers.ts'

const PAGES = [
  '/patterns',
  '/patterns?view=list',
  '/categories/forms-input',
  '/patterns/magnetic-button',
  // Every tab of the documentation once (the overview is the page above). The parameter table of this pattern is
  // wider than its place and scrolls sideways.
  '/patterns/doherty-threshold?tab=playground',
  '/patterns/toast-stack?tab=implementation',
  '/patterns/tooltip?tab=best-practices',
  '/patterns/date-picker?tab=related',
  '/patterns/odometer?tab=use',
  '/patterns/magnetic-button?tab=notes',
  '/favorites',
  '/recent',
  '/collections',
  '/compare',
  '/compare?a=hover-feedback&b=magnetic-button',
  // Every tool of the Motion Lab (the first one is the page without a tool in its address).
  '/playground',
  '/playground?tool=spring',
  '/playground?tool=duration',
  '/playground?tool=stagger',
  '/playground?tool=transform',
  '/playground?tool=curves',
  '/glossary',
  '/contrast',
  '/contrast?fg=%23777777&bg=%231c1c1c',
  '/learn',
  '/learn/motion-fundamentals',
  '/settings',
  '/about',
]

async function audit(page: import('@playwright/test').Page) {
  // The whole page, not only its first screen: axe leaves out what a scrolling area hides (`unfold`).
  const fold = await unfold(page)
  try {
    // The Contrast Checker's preview shows the reader's own colour pair, which may fail on purpose.
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .exclude('[data-contrast-preview]')
      .analyze()
    return results.violations.map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`)
  } finally {
    await fold()
  }
}

/**
 * The colours of the texts inside the stages. The overlay of a stage (pointer, notices, captions) lies over all of it,
 * and the canvas carries a pattern of dots or lines: with either in place axe cannot tell what is behind a text, and
 * says so in a list nobody reads instead of failing. Both are taken away for this audit. What axe cannot decide even
 * then (a text on a picture or a gradient) is measured from pixels in `contrast.spec.ts`.
 */
async function auditStages(page: import('@playwright/test').Page) {
  const bare = await page.addStyleTag({ content: '[data-demo-overlay] { display: none !important } .canvas-surface { background-image: none !important }' })
  try {
    await settled(page)
    const results = await new AxeBuilder({ page }).include('[data-stage-size="stage"]').withRules(['color-contrast']).analyze()
    return results.violations.flatMap((v) =>
      v.nodes.map((node) => {
        const { fgColor, bgColor, contrastRatio } = (node.any[0]?.data ?? {}) as { fgColor?: string; bgColor?: string; contrastRatio?: number }
        return `${fgColor} on ${bgColor} = ${contrastRatio} — ${node.target.join(' ')}`
      }),
    )
  } finally {
    await bare.evaluate((node) => (node as Element).remove())
  }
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
// The colours inside the stages are audited in both modes and in both themes.
test.describe('axe: every pattern demo', () => {
  for (const slug of PATTERN_SLUGS) {
    test(slug, async ({ page }) => {
      await seedSettings(page, { theme: 'system', previewAutoplay: 'off' })
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto(`/patterns/${slug}?mode=manual`)
      await expect(page.locator('[data-stage-size="stage"] [data-demo]').first()).toBeAttached()
      await documentationLoaded(page)
      expect(await audit(page)).toEqual([])
      expect(await auditStages(page)).toEqual([])
      await page.emulateMedia({ colorScheme: 'dark' })
      await expect(page.locator('html')).toHaveClass(/dark/)
      expect(await auditStages(page)).toEqual([])

      await page.goto(`/patterns/${slug}?mode=compare`)
      await expect(page.locator('html')).toHaveClass(/dark/)
      await expect(page.locator('[data-stage-size="stage"] [data-demo]').first()).toBeAttached()
      await documentationLoaded(page)
      expect(await audit(page)).toEqual([])
      expect(await auditStages(page)).toEqual([])
      await page.emulateMedia({ colorScheme: 'light' })
      await expect(page.locator('html')).not.toHaveClass(/dark/)
      expect(await auditStages(page)).toEqual([])
    })
  }
})

test('axe: command palette and Quick Look dialogs', async ({ page }) => {
  await seedSettings(page, { previewAutoplay: 'off' })
  await page.goto('/patterns')
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible()
  expect(await audit(page)).toEqual([])
  await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('[data-pattern-card]').first().getByRole('link').first().focus()
  await page.keyboard.press('q')
  // A card of the library can itself hold a demonstration of a dialog: the one meant here is Quick Look.
  const quickLook = page.locator('[role="dialog"][aria-describedby="quicklook-description"]')
  await expect(quickLook).toBeVisible()
  // Quick Look plays its demonstration at once, and an audit of a moving picture finds whatever the moment shows
  // (a notice that is still fading in): the demonstration is held. What a playing stage shows has tests of its own.
  const stage = quickLook.locator('[data-stage-size="stage"]')
  await expect(stage).toHaveAttribute('data-status', 'playing')
  await quickLook.getByTestId('primary-play').click()
  await expect(stage).toHaveAttribute('data-status', 'paused')
  expect(await audit(page)).toEqual([])
  await expect(quickLook).toBeVisible()
  await expect(stage).toHaveAttribute('data-status', 'paused')
})

// What a stage shows only while a demonstration plays or is stepped through, and what a dialog shows only once it
// is open: an audit of a page at rest sees none of it.
for (const theme of ['light', 'dark'] as const) {
  test(`axe: a notice of a playing demonstration, held (${theme})`, async ({ page }) => {
    await seedSettings(page, { theme, previewAutoplay: 'off' })
    await page.goto('/patterns/magnetic-button')
    const stage = page.locator('[data-stage-size="stage"]')
    await expect(stage.locator('[data-demo-root]')).toBeAttached()
    await documentationLoaded(page)
    await page.getByTestId('primary-play').click()
    const notice = stage.locator('[data-demo-notice]')
    await expect(notice).toBeVisible({ timeout: 20_000 })
    // A notice leaves by itself, and an audit takes longer than it stays: the demonstration is held where it is.
    await page.getByTestId('primary-play').click()
    await expect(stage).toHaveAttribute('data-status', 'paused')
    await expect(notice).toBeVisible()
    expect(await audit(page)).toEqual([])
    // It was there for all of the audit.
    await expect(notice).toBeVisible()
    await expect(stage).toHaveAttribute('data-status', 'paused')
  })

  test(`axe: the step mode with the label of a step (${theme})`, async ({ page }) => {
    await seedSettings(page, { theme, previewAutoplay: 'off' })
    await page.goto('/patterns/avatar-stack?mode=step')
    const stage = page.locator('[data-stage-size="stage"]')
    await expect(stage.locator('[data-demo-root]')).toBeAttached()
    await documentationLoaded(page)
    await expect(stage.locator('[data-demo-step-label]')).toBeVisible()
    expect(await audit(page)).toEqual([])
    await expect(stage.locator('[data-demo-step-label]')).toBeVisible()
  })

  test(`axe: the confirmation of a deletion (${theme})`, async ({ page }) => {
    await seedSettings(page, { theme, previewAutoplay: 'off' })
    await page.goto('/settings')
    await page.getByRole('button', { name: 'Delete…' }).click()
    const dialog = page.getByRole('alertdialog')
    await expect(dialog.getByRole('button', { name: 'Delete everything' })).toBeVisible()
    expect(await audit(page)).toEqual([])
    await expect(dialog).toBeVisible()
  })
}

test('skip link moves focus to the main content', async ({ page, browserName }) => {
  await page.goto('/patterns')
  // macOS WebKit only tabs to links with Option+Tab unless the user changed the system setting.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main')).toBeFocused()
})

test.describe('the Tab key shows where it is, on every page', () => {
  test.describe.configure({ timeout: 120_000 })
  test.skip(({ browserName }) => browserName !== 'chromium', 'every stop of every page: Chromium only (WebKit walks with Alt+Tab)')

  for (const path of PAGES)
    test(path, async ({ page }) => {
      await seedSettings(page, QUIET)
      await page.addInitScript((key) => {
        const state = { favorites: ['tooltip'], collections: [{ id: 'forms', name: 'Forms', slugs: ['tooltip'], createdAt: 1766000000000 }], recent: [{ slug: 'tooltip', viewedAt: 1766000000000 }] }
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ state, version: 1 }))
      }, LIBRARY_KEY)
      await page.goto(path)
      await expect(page.locator('main')).toBeVisible()
      await settled(page)
      // The library has several hundred stops, all of them cards or rows like the first.
      const { faults, stops } = await walkWithTab(page, '#root', { limit: 80, pause: 150 })
      expect(faults).toEqual([])
      expect(stops).toBeGreaterThan(20)
    })
})
