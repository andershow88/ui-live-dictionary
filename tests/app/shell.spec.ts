import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { expect, open, ORIGIN, ROOT, test, trackErrors } from './fixtures.ts'
import { PATTERN_SLUGS } from '../e2e/helpers.ts'

/** Start, addresses and the walk through the main pages, in both themes and both languages. */

const WALK: Array<{ route: string; heading: string }> = [
  { route: '/patterns', heading: 'All Patterns' },
  { route: '/patterns/tooltip', heading: 'Tooltip' },
  { route: '/glossary', heading: 'Glossary' },
  { route: '/compare', heading: 'Compare Patterns' },
  { route: '/playground', heading: 'Motion Lab' },
  { route: '/contrast', heading: 'Contrast Checker' },
  { route: '/learn', heading: 'Learning Paths' },
  { route: '/settings', heading: 'Settings' },
  { route: '/about', heading: 'About UI Live Dictionary' },
  { route: '/assistant', heading: 'What are you looking for?' },
  { route: '/assistant/statistics', heading: 'AI statistics' },
]

/** The headings that differ in German (Tooltip and Motion Lab keep their name). */
const GERMAN: Record<string, string> = {
  'All Patterns': 'Alle Patterns',
  'Compare Patterns': 'Patterns vergleichen',
  'Contrast Checker': 'Kontrastprüfer',
  'Learning Paths': 'Lernpfade',
  'About UI Live Dictionary': 'Über UI Live Dictionary',
  'What are you looking for?': 'Wonach suchst du?',
  'AI statistics': 'KI-Statistiken',
  Glossary: 'Glossar',
  Settings: 'Einstellungen',
}

test.describe('start and addresses', () => {
  test('starts at the library with a card for every pattern, under the application\'s own address', async ({ desktop }) => {
    const { page, electronApp } = await desktop.launch()
    await expect(page.locator('[data-pattern-card]')).toHaveCount(PATTERN_SLUGS.length)
    expect(page.url()).toBe(`${ORIGIN}/patterns`)
    expect(await page.evaluate(() => location.origin)).toBe(ORIGIN)
    await expect(page.locator('html')).toHaveAttribute('data-desktop', 'mac')
    await expect(page.getByRole('heading', { level: 1, name: 'All Patterns' })).toBeVisible()
    // One window, titled with the application's name.
    expect(await electronApp.windows()).toHaveLength(1)
    expect(await page.title()).toBe('UI Live Dictionary')
  })

  test('a deep address works and survives a reload', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await open(page, '/patterns/tooltip')
    await expect(page.getByRole('heading', { level: 1, name: 'Tooltip' })).toBeVisible()
    await expect(page.locator('[data-stage-size="stage"] [data-demo-root]').first()).toBeVisible()
    await page.reload()
    expect(page.url()).toBe(`${ORIGIN}/patterns/tooltip`)
    await expect(page.getByRole('heading', { level: 1, name: 'Tooltip' })).toBeVisible()
    await expect(page.locator('[data-stage-size="stage"] [data-demo-root]').first()).toBeVisible()
  })

  test('an unknown address shows the not-found page', async ({ desktop }) => {
    const { page } = await desktop.launch()
    await open(page, '/nothing/here')
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await expect(page.locator('[data-pattern-card]')).toHaveCount(0)
  })

  test('a missing asset is a 404, not the page', async ({ desktop }) => {
    const { page } = await desktop.launch()
    const answer = await page.evaluate(async () => {
      const response = await fetch('/assets/nope.js')
      return { status: response.status, type: response.headers.get('content-type'), body: await response.text() }
    })
    expect(answer.status).toBe(404)
    expect(answer.type).not.toMatch(/html/)
    expect(answer.body).not.toContain('<div id="root">')
    // A script that is not there fails to load instead of running the page as a script.
    const loaded = await page.evaluate(
      () =>
        new Promise<string>((resolve) => {
          const script = document.createElement('script')
          script.src = '/assets/nope.js'
          script.onload = () => resolve('loaded')
          script.onerror = () => resolve('error')
          document.head.append(script)
        }),
    )
    expect(loaded).toBe('error')
    // Only a request for a page (the address typed or followed) gets the application, by design (desktop/static.ts):
    // the router then answers with its page-not-found view.
    await page.goto(`${ORIGIN}/assets/nope.js`)
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  })
})

for (const colorScheme of ['light', 'dark'] as const) {
  for (const language of ['en', 'de'] as const) {
    test(`walk through the main pages: ${colorScheme}, ${language}`, async ({ desktop }) => {
      const { page } = await desktop.launch({ colorScheme, settings: { language, theme: 'system' } })
      const errors = trackErrors(page)
      await expect(page.locator('html')).toHaveAttribute('lang', language)
      for (const { route, heading } of WALK) {
        await open(page, route)
        expect(page.url().startsWith(`${ORIGIN}${route}`)).toBe(true)
        const h1 = page.locator('main h1').first()
        await expect(h1).toBeVisible()
        await expect(h1).toHaveText(language === 'en' ? heading : (GERMAN[heading] ?? heading))
        // The page is in the theme of the system, and the language of the settings.
        await expect(page.locator('html')).toHaveAttribute('lang', language)
        expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(colorScheme === 'dark')
      }
      // A page that is not there is the same in every language.
      await open(page, '/nothing/here')
      await expect(page.locator('main h2').first()).toBeVisible()
      expect(errors).toEqual([])
    })
  }
}

test.describe('about', () => {
  for (const language of ['en', 'de'] as const) {
    test(`the build card shows version, date and commit: ${language}`, async ({ desktop }) => {
      const { page } = await desktop.launch({ settings: { language } })
      await open(page, '/about')
      const card = page.locator('[data-build]')
      await expect(card).toBeVisible()
      const manifest = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8')) as { version: string }
      const rows = await card.locator('dt').allInnerTexts()
      const values = await card.locator('dd').allInnerTexts()
      expect(rows).toHaveLength(3)
      expect(values[0]).toBe(manifest.version)
      // A build date, written in the language of the application.
      expect(values[1]).toMatch(/\b20\d\d\b/)
      expect(values[1]).toMatch(/\d{1,2}:\d\d/)
      if (language === 'en') expect(rows).toEqual(['Version', 'Built on', 'Commit'])
      else expect(rows[1]).not.toBe('Built on')
      // The commit: a short hash, with a note when the working copy had changes.
      expect(values[2]).toMatch(/^[0-9a-f]{7,12}/)
      // The same facts as the build file the application was built with.
      const build = await page.evaluate(() => window.uldDesktop?.build)
      expect(build?.version).toBe(manifest.version)
      expect(values[2].startsWith(build!.commit!.replace(/\+$/, ''))).toBe(true)
      expect(Number.isNaN(Date.parse(build!.built))).toBe(false)
    })
  }
})
