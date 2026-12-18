import { readdirSync } from 'node:fs'
import path from 'node:path'
import { expect } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

export const SETTINGS_KEY = 'ui-live-dictionary:settings'
export const LIBRARY_KEY = 'ui-live-dictionary:library'

/** All pattern slugs, read from the source tree (the registry itself uses Vite-only APIs). */
export const PATTERN_SLUGS = readdirSync(path.resolve(import.meta.dirname, '../../src/patterns'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()

/** Seeds settings before the first load (kept on reload, so persistence tests stay meaningful). */
export async function seedSettings(page: Page, settings: Record<string, unknown>) {
  await page.addInitScript(
    ({ key, state }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ state, version: 1 }))
    },
    { key: SETTINGS_KEY, state: settings },
  )
}

/** Collects uncaught exceptions and console errors for the whole test. */
export function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    const text = message.text()
    // Clipboard permission denials are environmental, not application errors.
    if (/clipboard/i.test(text)) return
    errors.push(`console: ${text}`)
  })
  return errors
}

export function stage(page: Page): Locator {
  return page.locator('[data-stage-size="stage"]').first()
}

export async function progressOf(locator: Locator) {
  return Number(await locator.getAttribute('data-progress'))
}

export async function openPattern(page: Page, slug: string) {
  await page.goto(`/patterns/${slug}`)
  await expect(stage(page).locator('[data-demo-root]')).toBeVisible()
}

/** Quiet demonstrations for pixel comparisons: no pointer, captions, annotations or click ripples. */
export const QUIET = {
  defaultSpeed: 2,
  showCursor: false,
  showCaptions: false,
  showAnnotations: false,
  showClickIndicators: false,
  previewAutoplay: 'off',
}
