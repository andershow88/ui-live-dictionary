import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { unfold } from '../e2e/helpers.ts'
import { expect, open, test } from './fixtures.ts'

/*
 * The two pages that hold something of their own in the application, over their whole height, in both themes, with the
 * rules the web specs use: the settings (the key file and the folder chosen with a dialog of the system) and About
 * (the build).
 */

/** `own`: what the page shows in the application only. */
const PAGES = [
  { route: '/settings#ai', heading: 'Settings', own: 'Shared key file' },
  { route: '/about', heading: 'About UI Live Dictionary', own: 'This application' },
]

async function audit(page: Page) {
  // A window of Electron has no size Playwright knows, and without one `unfold` has nothing to make taller.
  const size = await page.evaluate(() => ({ width: window.innerWidth, height: window.innerHeight }))
  await page.setViewportSize(size)
  const fold = await unfold(page)
  try {
    // Nothing is left below the visible part.
    expect(await page.evaluate(() => { const main = document.getElementById('main')!; return main.scrollHeight - main.clientHeight })).toBeLessThanOrEqual(1)
    // AxeBuilder needs its legacy mode: by default it opens a second page, which a window of Electron cannot
    // (Target.createTarget is not supported).
    const results = await new AxeBuilder({ page }).setLegacyMode(true).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    const decided = results.passes.find((rule) => rule.id === 'color-contrast')?.nodes.length ?? 0
    return { decided, violations: results.violations.map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`) }
  } finally {
    await fold()
  }
}

for (const colorScheme of ['light', 'dark'] as const) {
  for (const { route, heading, own } of PAGES) {
    test(`axe: ${route.split('#')[0]} has no violations over its whole height (${colorScheme})`, async ({ desktop }) => {
      const { page } = await desktop.launch({ colorScheme, settings: { theme: colorScheme } })
      await open(page, route)
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
      await expect(page.locator('#main').getByText(own, { exact: true }).first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(colorScheme === 'dark')
      const { decided, violations } = await audit(page)
      expect(violations).toEqual([])
      // "No violations" means little without knowing how much was looked at.
      expect(decided).toBeGreaterThan(40)
    })
  }
}
