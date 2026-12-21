import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { LIBRARY_KEY, PATTERN_SLUGS, SETTINGS_KEY, openPattern, seedSettings, stage, trackErrors } from './helpers.ts'

/*
 * Regression tests for behaviours that were broken once: scrolling the page while a demonstration plays,
 * the calendar heatmap on narrow stages, typing into the library search, the language switch, stages smaller
 * than the layout a demonstration is written for, demonstrations that are shown scaled, the layers and shortcuts
 * of the shell while a demonstration plays, and leaving a page while a part of the application still loads.
 */

const stages = (page: Page) => page.locator('[data-stage-size="stage"]')

const misses = (scope: Locator) => scope.locator('[data-script-miss]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-script-miss')))

type ScrollLog = { timer: number; tops: number[]; stageTopHidden: boolean }

/**
 * Scrolls the page (`#main`) by +distance and −distance alternately, every `every` ms, from inside the page, as a
 * person scrolling while the demonstration runs. Records the scroll positions and whether the top of the first
 * stage was ever out of view, so the test can tell that the scrolling really happened.
 */
async function startScrolling(page: Page, distance: number, every: number) {
  await page.evaluate(
    ({ distance, every }) => {
      const main = document.getElementById('main')!
      const stage = document.querySelector('[data-stage-size="stage"]')!
      const log: ScrollLog = { timer: 0, tops: [], stageTopHidden: false }
      let direction = 1
      log.timer = window.setInterval(() => {
        main.scrollTop += direction * distance
        direction = -direction
        log.tops.push(main.scrollTop)
        if (stage.getBoundingClientRect().top < main.getBoundingClientRect().top) log.stageTopHidden = true
      }, every)
      ;(window as unknown as { __scrolling: ScrollLog }).__scrolling = log
    },
    { distance, every },
  )
}

async function stopScrolling(page: Page) {
  return page.evaluate(() => {
    const log = (window as unknown as { __scrolling: ScrollLog }).__scrolling
    window.clearInterval(log.timer)
    return { tops: log.tops, spread: Math.max(...log.tops) - Math.min(...log.tops), stageTopHidden: log.stageTopHidden }
  })
}

/*
 * 1. The simulated pointer keeps its place relative to the demo root while the page scrolls, and finds the element
 *    under it from the layout when that place is scrolled out of view: scripted presses still reach their targets.
 *    1280 × 760: the stage and the playback controls do not fit together, so scrolling is what people do.
 */
test.describe('scrolling while a demonstration plays', () => {
  test.describe.configure({ timeout: 120_000 })
  test.use({ viewport: { width: 1280, height: 760 } })

  const cases: Array<[slug: string, distance: number, every: number]> = [
    ['combobox', 60, 700],
    ['tag-input', 60, 700],
    ['date-picker', 60, 700],
    ['date-picker', 320, 900],
    ['combobox', 320, 900],
  ]
  for (const [slug, distance, every] of cases) {
    test(`${slug}: scripted presses reach their targets while the page scrolls by ±${distance} px`, async ({ page }) => {
      const errors = trackErrors(page)
      await page.goto(`/patterns/${slug}`)
      const canvas = stage(page)
      await expect(canvas.locator('[data-demo-root]')).toBeVisible()
      await page.getByTestId('primary-play').click()
      await expect(canvas).toHaveAttribute('data-status', 'playing')
      await startScrolling(page, distance, every)
      await expect(canvas).toHaveAttribute('data-status', 'finished', { timeout: 90_000 })
      const scrolled = await stopScrolling(page)

      // The page really moved by the full distance, many times, during the demonstration.
      expect(scrolled.tops.length, 'scroll steps during playback').toBeGreaterThanOrEqual(6)
      expect(scrolled.spread, 'distance the page moved').toBeGreaterThanOrEqual(distance)
      if (distance >= 320) expect(scrolled.stageTopHidden, 'the top of the stage was scrolled out of view').toBe(true)
      expect(await misses(canvas), 'scripted presses reach their targets').toEqual([])
      expect(errors).toEqual([])
    })
  }

  test('comparison: both sides reach their targets while the page scrolls', async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto('/patterns/date-picker?mode=compare')
    await expect(stages(page)).toHaveCount(2)
    await expect(stages(page).nth(1).locator('[data-demo-root]')).toBeVisible()
    await page.getByRole('button', { name: /Play Both/ }).click()
    await expect(stages(page).first()).toHaveAttribute('data-status', 'playing')
    await startScrolling(page, 60, 700)
    await expect
      .poll(() => stages(page).evaluateAll((all) => all.every((element) => element.getAttribute('data-status') === 'finished')), { timeout: 90_000 })
      .toBe(true)
    const scrolled = await stopScrolling(page)

    expect(scrolled.tops.length, 'scroll steps during playback').toBeGreaterThanOrEqual(6)
    expect(scrolled.spread, 'distance the page moved').toBeGreaterThanOrEqual(60)
    expect(await misses(stages(page).nth(0)), 'scripted presses reach their targets (baseline)').toEqual([])
    expect(await misses(stages(page).nth(1)), 'scripted presses reach their targets (enhanced)').toEqual([])
    expect(errors).toEqual([])
  })
})

/*
 * 2. On stages about 484 px wide or narrower the heatmap used to stay scrolled out of sight (only the weekday
 *    labels and one column showed): a hidden ring kept the place of a cell from the first layout and widened the
 *    scrollable area. The grid must show its newest weeks, today included. Since a stage below 480 px is shown
 *    scaled, the grid is only wider than its scroller in the responsive preview, which keeps the chosen width.
 */
/** The cell of 18 December 2026, the demos' “today” (see DEMO_TODAY in src/lib/calendar.ts). */
const TODAY_CELL = '[data-demo="day-2026-12-18"]'

/** What the heatmap's scroller shows: day cells whose box lies inside it, right of the sticky weekday labels. */
function heatmapView(container: Locator) {
  return container.evaluate((root, todaySelector) => {
    const scroller = root.querySelector<HTMLElement>('[data-demo="scroller"]')!
    const grid = root.querySelector<HTMLElement>('[data-demo="grid"]')!
    const box = scroller.getBoundingClientRect()
    // The weekday labels stay in place over the cells that scroll under them.
    const labels = grid.querySelector('tbody th[scope="row"]')?.getBoundingClientRect()
    const left = Math.max(box.left, labels && labels.width > 0 ? labels.right : box.left)
    const inside = (cell: Element) => {
      const r = cell.getBoundingClientRect()
      return r.width > 0 && r.left >= left - 0.5 && r.right <= box.right + 0.5 && r.top >= box.top - 0.5 && r.bottom <= box.bottom + 0.5
    }
    const cells = [...grid.querySelectorAll('[data-day]')]
    const today = grid.querySelector(todaySelector)
    return {
      cells: cells.length,
      visible: cells.filter(inside).length,
      todayLabel: today?.getAttribute('aria-label') ?? null,
      todayVisible: !!today && inside(today),
      scrollLeft: scroller.scrollLeft,
      maxScrollLeft: scroller.scrollWidth - scroller.clientWidth,
      gridWidth: grid.getBoundingClientRect().width,
      scrollerWidth: box.width,
    }
  }, TODAY_CELL)
}

const heatmapStage = (page: Page) => stages(page).filter({ has: page.locator('[data-demo="scroller"]') })

test.describe('calendar heatmap on narrow stages', () => {
  test('side by side in the comparison (1280 × 760): the whole grid is visible, unscrolled', async ({ page }) => {
    const errors = trackErrors(page)
    await page.setViewportSize({ width: 1280, height: 760 })
    await page.goto('/patterns/calendar-heatmap?mode=compare')
    await expect(stages(page)).toHaveCount(2)
    const canvas = heatmapStage(page)
    await expect(canvas).toHaveCount(1)
    await expect(canvas.locator(TODAY_CELL)).toHaveCount(1)
    await expect.poll(async () => (await heatmapView(canvas)).visible, { message: 'visible day cells' }).toBeGreaterThan(0)
    const view = await heatmapView(canvas)
    expect(view.cells).toBeGreaterThan(60)
    expect(view, JSON.stringify(view)).toMatchObject({ visible: view.cells, scrollLeft: 0, todayVisible: true })
    expect(view.todayLabel).toMatch(/today$/)
    expect(errors).toEqual([])
  })

  test('on a phone (390 × 844): the stage is shown scaled and the whole grid is visible', async ({ page }) => {
    const errors = trackErrors(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/patterns/calendar-heatmap')
    const canvas = heatmapStage(page)
    await expect(canvas.locator(TODAY_CELL)).toHaveCount(1)
    // A stage this narrow lays the demonstration out at 480 px and shows it smaller: the grid fits.
    const scale = Number(await canvas.getAttribute('data-layout-scale'))
    expect(scale).toBeGreaterThan(0.5)
    expect(scale).toBeLessThan(1)
    await expect.poll(async () => (await heatmapView(canvas)).visible, { message: 'visible day cells' }).toBeGreaterThan(60)
    const view = await heatmapView(canvas)
    expect(view, JSON.stringify(view)).toMatchObject({ visible: view.cells, scrollLeft: 0, todayVisible: true })
    expect(view.todayLabel).toMatch(/today$/)
    expect(errors).toEqual([])
  })

  test('in the responsive preview of a phone (390 px wide): the grid is scrolled to its newest weeks', async ({ page }) => {
    const errors = trackErrors(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/patterns/calendar-heatmap')
    const canvas = heatmapStage(page)
    await expect(canvas.locator(TODAY_CELL)).toHaveCount(1)
    // The responsive preview lays the demonstration out at the chosen size, here narrower than the grid.
    await page.getByRole('button', { name: 'Preview size', exact: true }).click()
    await page.getByRole('menuitem', { name: /Mobile Portrait/ }).click()
    await expect.poll(async () => (await heatmapView(canvas)).maxScrollLeft, { message: 'the grid is wider than its scroller' }).toBeGreaterThan(0)
    await expect.poll(async () => (await heatmapView(canvas)).visible, { message: 'visible day cells' }).toBeGreaterThanOrEqual(60)
    const view = await heatmapView(canvas)
    expect(view.gridWidth, `the grid is wider than its scroller: ${JSON.stringify(view)}`).toBeGreaterThan(view.scrollerWidth)
    expect(Math.abs(view.scrollLeft - view.maxScrollLeft), `scrolled to the end: ${JSON.stringify(view)}`).toBeLessThanOrEqual(1)
    expect(view.todayVisible, 'today is visible').toBe(true)
    expect(view.todayLabel).toMatch(/today$/)
    expect(errors).toEqual([])
  })
})

/*
 * 3. Typing into the library search used to jitter and drop characters while the URL followed the field.
 *    The field owns the text; the URL follows once typing pauses and is never read back into the field.
 */
test.describe('library search stays steady', () => {
  const searchField = (page: Page) => page.getByRole('searchbox', { name: 'Search patterns', exact: true })
  const query = (page: Page) => new URL(page.url()).searchParams.get('q')

  async function openLibrary(page: Page) {
    await page.goto('/patterns')
    await expect(page.locator('[data-pattern-card]')).toHaveCount(PATTERN_SLUGS.length)
  }

  test('fast typing keeps every character, the focus and the query in the URL', async ({ page }) => {
    const errors = trackErrors(page)
    await openLibrary(page)
    const field = searchField(page)
    await field.click()
    await field.pressSequentially('date', { delay: 25 })
    await expect.poll(() => query(page)).toBe('date')
    // Read once the URL has followed: the page's own URL update must not write back into the field.
    expect(await field.inputValue()).toBe('date')
    await expect(field).toBeFocused()
    for (const slug of ['date-picker', 'date-range-picker', 'date-stepper']) await expect(page.locator(`[data-pattern-card="${slug}"]`)).toBeVisible()
    expect(errors).toEqual([])
  })

  test('a leading space and quick corrections end with exactly what was typed', async ({ page }) => {
    await openLibrary(page)
    const field = searchField(page)
    await field.click()
    // ' datx' → ' dat' → ' date pikc' → ' date pi' → ' date picker'
    await field.pressSequentially(' datx', { delay: 25 })
    await page.keyboard.press('Backspace')
    await field.pressSequentially('e pikc', { delay: 25 })
    await page.keyboard.press('Backspace')
    await page.keyboard.press('Backspace')
    await field.pressSequentially('cker', { delay: 25 })
    // The URL keeps the trimmed query; the field keeps the leading space.
    await expect.poll(() => query(page)).toBe('date picker')
    expect(await field.inputValue()).toBe(' date picker')
    await expect(field).toBeFocused()
    await expect(page.locator('[data-pattern-card="date-picker"]')).toBeVisible()

    // Corrections right after the URL has followed: ' date pick' → ' date pickex' → ' date picke' → ' date pickers'
    await page.keyboard.press('Backspace')
    await page.keyboard.press('Backspace')
    await field.pressSequentially('ex', { delay: 25 })
    await page.keyboard.press('Backspace')
    await field.pressSequentially('rs', { delay: 25 })
    await expect.poll(() => query(page)).toBe('date pickers')
    expect(await field.inputValue()).toBe(' date pickers')
  })

  test('the field and the first result do not move once typing stops', async ({ page }) => {
    await openLibrary(page)
    const field = searchField(page)
    await field.click()
    await field.pressSequentially('date', { delay: 25 })
    // The list shows the results for the whole query (it may lag a keystroke behind while typing).
    await expect(page.locator('[data-pattern-card]').first()).toHaveAttribute('data-pattern-card', /^date-/)
    // Sampled inside the page every 100 ms over 600 ms; the URL update (250 ms after the last keystroke) falls
    // inside the window.
    const samples = await page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          const out: string[] = []
          const sample = () => {
            const input = document.querySelector('input[type="search"][aria-label="Search patterns"]')!.getBoundingClientRect()
            const card = document.querySelector('[data-pattern-card]')
            const box = card?.getBoundingClientRect()
            const round = (value: number | undefined) => (value === undefined ? 'none' : value.toFixed(1))
            out.push(
              [
                `field ${round(input.x)},${round(input.y)} ${round(input.width)}×${round(input.height)}`,
                `card ${card?.getAttribute('data-pattern-card')} ${round(box?.x)},${round(box?.y)} ${round(box?.width)}×${round(box?.height)}`,
              ].join(' · '),
            )
            if (out.length < 7) setTimeout(sample, 100)
            else resolve(out)
          }
          sample()
        }),
    )
    expect(new Set(samples), samples.join('\n')).toHaveProperty('size', 1)
    await expect.poll(() => query(page)).toBe('date')
    expect(await field.inputValue()).toBe('date')
  })

  test('clearing the query restores the full list', async ({ page }) => {
    await openLibrary(page)
    const field = searchField(page)
    await field.click()
    await field.pressSequentially('date', { delay: 25 })
    await expect.poll(() => query(page)).toBe('date')
    const filtered = await page.locator('[data-pattern-card]').count()
    expect(filtered).toBeGreaterThanOrEqual(3)
    expect(filtered).toBeLessThan(PATTERN_SLUGS.length)

    await page.getByRole('button', { name: 'Clear search' }).click()
    await expect(field).toHaveValue('')
    await expect(page.locator('[data-pattern-card]')).toHaveCount(PATTERN_SLUGS.length)
    await expect.poll(() => query(page)).toBeNull()
  })
})

/*
 * 4. The language switch above Settings: two buttons in the open sidebar, one EN/DE button in the collapsed rail,
 *    also in the mobile navigation drawer. The choice is a setting (persisted) and sets <html lang>.
 */
const storedLanguage = (page: Page) =>
  page.evaluate((key) => (JSON.parse(localStorage.getItem(key) ?? '{}') as { state?: { language?: string } }).state?.language ?? null, SETTINGS_KEY)

/** A string field of a pattern's German translation, read from the source like PATTERN_SLUGS. */
function germanPatternText(slug: string, field: 'description' | 'aliases') {
  const source = readFileSync(path.resolve(import.meta.dirname, `../../src/patterns/${slug}/index.de.ts`), 'utf8')
  if (field === 'aliases') {
    const list = source.match(/^ {2}aliases:\s*\[([^\]]*)\]/m)?.[1] ?? ''
    return [...list.matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((match) => match[1])
  }
  const text = source.match(/^ {2}description:\s*'((?:[^'\\]|\\.)*)'/m)?.[1]
  return text ? [text] : []
}

async function expectEnglish(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await expect(nav.getByRole('link', { name: /^All Patterns/ })).toBeVisible()
  await expect(nav.getByRole('link', { name: /^Favorites/ })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: 'All Patterns' })).toBeVisible()
  await expect(page.getByRole('searchbox', { name: 'Search patterns', exact: true })).toHaveAttribute('placeholder', 'Search patterns — try “button follows mouse”')
}

async function expectGerman(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  const nav = page.getByRole('navigation', { name: 'Hauptnavigation' })
  await expect(nav.getByRole('link', { name: /^Alle Patterns/ })).toBeVisible()
  await expect(nav.getByRole('link', { name: /^Favoriten/ })).toBeVisible()
  await expect(nav.getByRole('link', { name: /^Lernpfade/ })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: 'Alle Patterns' })).toBeVisible()
  await expect(page.getByRole('searchbox', { name: 'Patterns durchsuchen', exact: true })).toHaveAttribute('placeholder', 'Patterns durchsuchen – z. B. „Button folgt Maus“')
}

test.describe('language switch', () => {
  test('two buttons in the open sidebar switch the interface, and the choice survives a reload', async ({ page }) => {
    const errors = trackErrors(page)
    await seedSettings(page, { language: 'en' })
    await page.goto('/patterns')
    await expectEnglish(page)
    const switcher = page.getByRole('group', { name: 'Language' })
    const english = switcher.getByRole('button', { name: 'English' })
    const german = switcher.getByRole('button', { name: 'Deutsch' })
    await expect(english).toHaveAttribute('aria-pressed', 'true')
    await expect(german).toHaveAttribute('aria-pressed', 'false')

    await german.click()
    await expectGerman(page)
    await expect(page.getByRole('link', { name: 'Einstellungen' })).toBeVisible()
    const deSwitcher = page.getByRole('group', { name: 'Sprache' })
    await expect(deSwitcher.getByRole('button', { name: 'Deutsch' })).toHaveAttribute('aria-pressed', 'true')
    await expect(deSwitcher.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false')
    expect(await storedLanguage(page)).toBe('de')

    await page.reload()
    await expectGerman(page)
    await expect(deSwitcher.getByRole('button', { name: 'Deutsch' })).toHaveAttribute('aria-pressed', 'true')

    await deSwitcher.getByRole('button', { name: 'English' }).click()
    await expectEnglish(page)
    await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible()
    await expect(english).toHaveAttribute('aria-pressed', 'true')
    expect(await storedLanguage(page)).toBe('en')
    expect(errors).toEqual([])
  })

  test('the collapsed rail has one button that shows the language and toggles it', async ({ page }) => {
    const errors = trackErrors(page)
    await seedSettings(page, { language: 'en', sidebarCollapsed: true })
    await page.goto('/patterns')
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
    await expect(page.getByRole('group', { name: 'Language' })).toHaveCount(0)
    const toggle = page.locator('button[data-language-switch]')
    await expect(toggle).toHaveCount(1)
    await expect(toggle).toHaveText('EN')
    await expect(toggle).toHaveAccessibleName('Auf Deutsch umschalten')

    await toggle.click()
    await expect(toggle).toHaveText('DE')
    await expect(toggle).toHaveAccessibleName('Switch to English')
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect(page.getByRole('button', { name: 'Seitenleiste ausklappen' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'Alle Patterns' })).toBeVisible()
    expect(await storedLanguage(page)).toBe('de')

    await toggle.click()
    await expect(toggle).toHaveText('EN')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'All Patterns' })).toBeVisible()
    expect(await storedLanguage(page)).toBe('en')
    expect(errors).toEqual([])
  })

  test('on a phone the switch is in the navigation drawer', async ({ page }) => {
    const errors = trackErrors(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await seedSettings(page, { language: 'en' })
    await page.goto('/patterns')
    await expect(page.getByRole('heading', { level: 1, name: 'All Patterns' })).toBeVisible()

    await page.getByRole('button', { name: 'Open navigation' }).click()
    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()
    await drawer.getByRole('group', { name: 'Language' }).getByRole('button', { name: 'Deutsch' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect(drawer.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: /^Alle Patterns/ })).toBeVisible()
    await expect(drawer.getByRole('group', { name: 'Sprache' }).getByRole('button', { name: 'Deutsch' })).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1, name: 'Alle Patterns' })).toBeVisible()
    await expect(page.getByRole('searchbox', { name: 'Patterns durchsuchen', exact: true })).toBeVisible()
    expect(await storedLanguage(page)).toBe('de')

    await page.getByRole('button', { name: 'Navigation öffnen' }).click()
    await expect(drawer).toBeVisible()
    await drawer.getByRole('group', { name: 'Sprache' }).getByRole('button', { name: 'English' }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(drawer.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('heading', { level: 1, name: 'All Patterns' })).toBeVisible()
    expect(errors).toEqual([])
  })

  test('in German, the inspector documents a pattern in German and the search finds German terms', async ({ page }) => {
    const errors = trackErrors(page)
    const [description] = germanPatternText('date-stepper', 'description')
    const [alias] = germanPatternText('date-stepper', 'aliases')
    expect(description, 'German description of date-stepper in its index.de.ts').toBeTruthy()
    expect(alias, 'German alias of date-stepper in its index.de.ts').toBeTruthy()
    await seedSettings(page, { language: 'de' })

    await page.goto('/patterns/date-stepper')
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect(page.getByTestId('pattern-title')).toBeVisible()
    const tabs = page.getByRole('tablist', { name: 'Dokumentation' })
    for (const name of ['Überblick', 'Umsetzung', 'Verwandte', 'Pattern verwenden', 'Notizen']) await expect(tabs.getByRole('tab', { name, exact: true })).toBeVisible()
    await expect(tabs.getByRole('tab', { name: 'Overview', exact: true })).toHaveCount(0)
    await expect(page.getByText(description!, { exact: true }).first()).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Automatische Demo' })).toBeVisible()

    await page.goto('/patterns')
    const field = page.getByRole('searchbox', { name: 'Patterns durchsuchen', exact: true })
    await field.click()
    await field.pressSequentially(alias!, { delay: 25 })
    await expect(field).toHaveValue(alias!)
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe(alias)
    const top = await page.locator('[data-pattern-card]').evaluateAll((cards) => cards.slice(0, 3).map((card) => card.getAttribute('data-pattern-card')))
    expect(top, `top results for “${alias}”`).toContain('date-stepper')
    expect(errors).toEqual([])
  })
})

/*
 * 5. A demonstration is written for a stage of at least 480 × 400 px. In short windows the canvas used to be lower
 *    than that and on phones narrower: controls were cut off and scripted presses reached nothing. No canvas is
 *    lower than 400 px now, and a stage that is still smaller shows the 480 × 400 layout scaled as a whole.
 */
test.describe('the room a demonstration can count on', () => {
  test.describe.configure({ timeout: 150_000 })

  test('in a short window (1280 × 600) no canvas is lower than 400 px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 })
    const addresses: Array<[address: string, canvases: number]> = [
      ['/patterns/swipe-actions', 1],
      ['/patterns/faceted-filters?mode=compare', 2],
      ['/compare?a=tooltip&b=popover', 2],
    ]
    for (const [address, canvases] of addresses) {
      await page.goto(address)
      await expect(stages(page), address).toHaveCount(canvases)
      const boxes = await stages(page).evaluateAll((elements) => elements.map((element) => ({ width: element.clientWidth, height: element.clientHeight })))
      for (const box of boxes) expect(box.height, `${address}: ${JSON.stringify(boxes)}`).toBeGreaterThanOrEqual(400)
    }
  })

  for (const language of ['en', 'de'] as const) {
    test(`on a phone (390 × 844, ${language}) the stage shows its layout scaled and scripted presses reach their targets`, async ({ page }) => {
      const errors = trackErrors(page)
      await page.setViewportSize({ width: 390, height: 844 })
      await seedSettings(page, { language })
      // Layouts wider or taller than a phone's stage: their presses used to reach nothing there.
      for (const slug of ['text-scramble', 'sortable-table', 'date-range-picker']) {
        await page.goto(`/patterns/${slug}`)
        const canvas = stage(page)
        await expect(canvas.locator('[data-demo-root]')).toBeVisible()
        const room = await canvas.evaluate((element) => {
          const root = element.querySelector<HTMLElement>('[data-demo-root]')!
          const outer = element.getBoundingClientRect()
          const inner = root.getBoundingClientRect()
          return {
            scale: Number(element.getAttribute('data-layout-scale')),
            layout: [root.offsetWidth, root.offsetHeight],
            stage: [element.clientWidth, element.clientHeight],
            shown: [inner.width, inner.height],
            offset: [inner.left - outer.left, inner.top - outer.top],
          }
        })
        const told = `${slug}: ${JSON.stringify(room)}`
        expect(room.scale, told).toBeGreaterThan(0.5)
        expect(room.scale, told).toBeLessThan(1)
        expect(room.layout[0], told).toBeGreaterThanOrEqual(480)
        expect(room.layout[1], told).toBeGreaterThanOrEqual(400)
        // The scaled layout fills the stage, corner to corner.
        for (const axis of [0, 1]) {
          expect(Math.abs(room.shown[axis] - room.stage[axis]), told).toBeLessThanOrEqual(2)
          expect(Math.abs(room.offset[axis]), told).toBeLessThanOrEqual(2)
        }
        await page.getByTestId('primary-play').click()
        await expect(canvas, slug).toHaveAttribute('data-status', 'finished', { timeout: 60_000 })
        expect(await misses(page.locator('body')), slug).toEqual([])
      }
      expect(errors).toEqual([])
    })
  }
})

/*
 * 6. A stage is shown scaled when it is zoomed, in a small window, in a compact card and in the thumbnail of a
 *    list row. A demo measures on screen and writes layout pixels; where that conversion was missing, a popover left
 *    its trigger as soon as the stage was zoomed, and the click on a link inside it missed in the list view.
 */
test.describe('a demonstration that is shown scaled', () => {
  test.describe.configure({ timeout: 120_000 })

  /**
   * Chooses a zoom of the stage and waits until its menu is gone. The menu hands the focus back to its button when
   * it has closed; a script that presses something in the demo sooner than a person could loses the focus to that
   * button (and a popover that closes when the focus leaves it would close again).
   */
  async function chooseZoom(page: Page, zoom: number) {
    const button = page.getByRole('button', { name: 'Zoom', exact: true })
    await button.click()
    await page.getByRole('menuitem', { name: new RegExp(`^${zoom}\\s?%$`) }).click()
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(button).toBeFocused()
  }

  test('the popover stays at its trigger when the stage is zoomed', async ({ page }) => {
    const errors = trackErrors(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await openPattern(page, 'popover')
    await page.getByRole('radio', { name: 'Manual Interaction' }).click()
    const canvas = stage(page)
    await expect(canvas).toHaveAttribute('data-mode', 'manual')
    const open = canvas.locator('[data-demo="popover"][data-state="open"]')

    /** Opens the share popover with a real click and measures where it lies from its trigger, in layout pixels. */
    const placement = async () => {
      await canvas.locator('[data-demo="share"]').click()
      await expect(open).toBeVisible()
      await page.waitForTimeout(450) // the opening transition
      await expect(open, 'the popover is still open when it is measured').toBeVisible()
      const measured = await canvas.evaluate((element) => {
        const root = element.querySelector<HTMLElement>('[data-demo-root]')!
        const scale = root.getBoundingClientRect().width / root.offsetWidth
        const trigger = element.querySelector('[data-demo="share"]')!.getBoundingClientRect()
        const popover = element.querySelector('[data-demo="popover"]')!.getBoundingClientRect()
        return { scale, dx: (popover.left - trigger.left) / scale, dy: (popover.top - trigger.bottom) / scale, width: popover.width / scale, height: popover.height / scale }
      })
      await page.keyboard.press('Escape')
      await expect(open).toHaveCount(0)
      return measured
    }

    const normal = await placement()
    expect(normal.scale).toBeCloseTo(1, 2)
    for (const zoom of [50, 75]) {
      await chooseZoom(page, zoom)
      const zoomed = await placement()
      const told = `zoom ${zoom} %: ${JSON.stringify({ normal, zoomed })}`
      expect(zoomed.scale, told).toBeCloseTo(zoom / 100, 2)
      for (const key of ['dx', 'dy', 'width', 'height'] as const) expect(Math.abs(zoomed[key] - normal[key]), `${key} at ${told}`).toBeLessThanOrEqual(2)
    }
    expect(errors).toEqual([])
  })

  test('a dragged divider stays under the pointer when the stage is zoomed', async ({ page }) => {
    const errors = trackErrors(page)
    await page.setViewportSize({ width: 1440, height: 900 })
    await openPattern(page, 'resizable-panels')
    await page.getByRole('radio', { name: 'Manual Interaction' }).click()
    const canvas = stage(page)
    await expect(canvas).toHaveAttribute('data-mode', 'manual')
    const divider = canvas.locator('[data-demo="sep-left"]')
    const centre = async () => {
      const box = (await divider.boundingBox())!
      return box.x + box.width / 2
    }

    // 24 px on screen are 48 layout pixels at 50 %: inside what the panel may grow by at every zoom.
    const distance = 24
    for (const zoom of [100, 50, 75]) {
      if (zoom !== 100) {
        await chooseZoom(page, zoom)
        await expect
          .poll(() =>
            canvas.evaluate((element) => {
              const root = element.querySelector<HTMLElement>('[data-demo-root]')!
              return root.getBoundingClientRect().width / root.offsetWidth
            }),
          )
          .toBeCloseTo(zoom / 100, 2)
      }
      const box = (await divider.boundingBox())!
      const y = box.y + box.height / 2
      const from = await centre()
      await page.mouse.move(from, y)
      await page.mouse.down()
      await page.mouse.move(from + distance / 2, y, { steps: 4 })
      await page.mouse.move(from + distance, y, { steps: 4 })
      await expect.poll(async () => Math.abs((await centre()) - (from + distance)), { message: `zoom ${zoom} %: the divider follows the pointer` }).toBeLessThanOrEqual(1.5)
      await page.mouse.move(from, y, { steps: 6 })
      await expect.poll(async () => Math.abs((await centre()) - from), { message: `zoom ${zoom} %: and comes back with it` }).toBeLessThanOrEqual(1.5)
      await page.mouse.up()
    }
    expect(errors).toEqual([])
  })

  /** Records every missed press on the page, also in previews that have started again since. */
  async function recordMisses(page: Page) {
    await page.addInitScript(() => {
      const missed: string[] = []
      ;(window as unknown as { __missed: string[] }).__missed = missed
      new MutationObserver((records) => {
        for (const record of records) {
          const value = (record.target as Element).getAttribute('data-script-miss')
          if (value) missed.push(value)
        }
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-script-miss'] })
    })
  }

  const previews: Array<[slug: string, settings: Record<string, unknown>, what: string]> = [
    ['popover', { viewMode: 'list' }, 'the thumbnail of a list row'],
    ['inline-citations', { viewMode: 'grid' }, 'a card'],
    ['inline-citations', { viewMode: 'grid', density: 'compact', language: 'de' }, 'a compact card in German'],
  ]
  for (const [slug, settings, what] of previews) {
    test(`${slug} plays in ${what} without a missed press`, async ({ page }) => {
      const errors = trackErrors(page)
      await page.setViewportSize({ width: 1440, height: 900 })
      await seedSettings(page, { previewAutoplay: 'visible', ...settings })
      await recordMisses(page)
      await page.goto(`/patterns?q=${slug}`)
      const card = page.locator(`[data-pattern-card="${slug}"]`)
      await expect(card.locator('[data-demo-root]')).toBeVisible()
      // One whole run of the looping preview.
      const preview = card.locator('[data-stage-size]')
      await expect.poll(async () => Number(await preview.getAttribute('data-progress')), { timeout: 60_000, intervals: [150] }).toBeGreaterThanOrEqual(95)
      expect(await page.evaluate(() => (window as unknown as { __missed: string[] }).__missed), what).toEqual([])
      expect(errors).toEqual([])
    })
  }
})

/*
 * 7. A script presses, types and moves the focus inside its demonstration with events the browser treats like a
 *    person's. The shell took them for the person's: an open menu, select, popover or the command palette closed
 *    with the script's next press (one had to click several times), Quick Look closed as soon as the demo inside it
 *    pressed Escape, and the shortcuts did nothing while a demonstration showed a menu or a dialog of its own.
 *    The script also took the keyboard focus from the person: a number typed into a parameter was lost, and the
 *    Configure popover of the Compare page closed. And under an open menu every press of the script missed.
 *    Quick Look put the focus on its favourite button: Space and ↵ pressed that button instead of doing what the
 *    footer says, and its tooltip took the first Escape. Wherever the focus of a demonstration was emulated (for
 *    somebody who works with the keyboard, in cards, in the comparison), the demo's own focus() did nothing, so
 *    later keys went to the wrong element and steps were skipped. And a click on a control of the shell blurred
 *    the field a demonstration was typing into, which saved or closed it in the middle of the run.
 */
/*
 * "Depth Layers" of the Tilt Card did nothing for a while: overflow: hidden on the card flattens what stands in it,
 * and translateZ has no effect on a flat card. Only the place of the layers on the screen tells.
 */
test('the layers of the Tilt Card float above the tilted card, and lie on it without depth', async ({ page }) => {
  await seedSettings(page, { previewAutoplay: 'off' })
  const places: Record<string, number> = {}
  for (const depth of ['1', '0']) {
    await page.goto(`/patterns/tilt-card?mode=manual&depth=${depth}`)
    const demo = stage(page)
    const area = (await demo.locator('[data-demo="tilt-area"]').boundingBox())!
    await page.mouse.move(area.x + 24, area.y + 24, { steps: 4 })
    const left = async () => (await demo.getByText('Meridian', { exact: true }).boundingBox())!.x
    let last = NaN
    await expect.poll(async () => { const now = await left(); const still = now === last && now !== area.x + 24; last = now; return still }).toBe(true)
    places[depth] = last
  }
  // The logo floats 34 px above the card, which is turned by about 12°: it moves several pixels to the side.
  expect(Math.abs(places['1'] - places['0'])).toBeGreaterThan(4)
})

test.describe('the shell while a demonstration plays', () => {
  test.describe.configure({ timeout: 120_000 })

  type Seen = { presses: number; escapes: number; focuses: number; reached: number }

  /** Counts what the scripts on the page press, and how much of it arrives where the layers of the shell listen. */
  async function watchScripts(page: Page) {
    await page.addInitScript(() => {
      const seen = { presses: 0, escapes: 0, focuses: 0, reached: 0 }
      ;(window as unknown as { __scripts: typeof seen }).__scripts = seen
      // On the way down every event passes the window, whoever ends it later.
      window.addEventListener('pointerdown', (event) => void (!event.isTrusted && seen.presses++), true)
      window.addEventListener('keydown', (event) => void (!event.isTrusted && event.key === 'Escape' && seen.escapes++), true)
      // A focus that a script emulates inside its demo, instead of taking the real one.
      window.addEventListener('focusin', (event) => void (!event.isTrusted && seen.focuses++), true)
      // On the way up, the document: where a menu or a dialog hears a press outside it.
      document.addEventListener('pointerdown', (event) => void (!event.isTrusted && seen.reached++))
    })
  }
  const scripts = (page: Page) => page.evaluate(() => (window as unknown as { __scripts: Seen }).__scripts)
  /** Waits until the scripts have pressed `count` more times (or pressed Escape) since `since`. */
  const until = (page: Page, what: keyof Seen, since: number, count: number) =>
    expect.poll(async () => (await scripts(page))[what] - since, { timeout: 45_000, intervals: [100] }).toBeGreaterThanOrEqual(count)
  /** A layer of the shell, never the dialog, menu or listbox that a demonstration shows. */
  const layer = (page: Page, role: string) => page.locator(`[role="${role}"][data-state="open"]:not([data-demo-root] *)`)

  for (const menu of ['Playback speed', 'Zoom'] as const) {
    test(`the ${menu.toLowerCase()} menu stays open while the script presses, and still takes a choice`, async ({ page }) => {
      const errors = trackErrors(page)
      await watchScripts(page)
      await seedSettings(page, { previewAutoplay: 'off', loopDemos: true })
      await openPattern(page, 'toast-stack')
      await page.getByTestId('primary-play').click()
      await expect(stage(page)).toHaveAttribute('data-status', 'playing')

      await page.getByRole('button', { name: menu === 'Zoom' ? 'Zoom' : /^Playback speed/, exact: menu === 'Zoom' }).click()
      await expect(layer(page, 'menu')).toBeVisible()
      await until(page, 'presses', (await scripts(page)).presses, 3)
      await expect(layer(page, 'menu')).toBeVisible()
      await expect(stage(page)).toHaveAttribute('data-status', 'playing')

      if (menu === 'Zoom') {
        await page.getByRole('menuitem', { name: /^75\s?%$/ }).click()
        await expect
          .poll(() =>
            stage(page).evaluate((element) => {
              const root = element.querySelector<HTMLElement>('[data-demo-root]')!
              return Math.round((root.getBoundingClientRect().width / root.offsetWidth) * 100)
            }),
          )
          .toBe(75)
      } else {
        await page.getByRole('menuitemradio', { name: /^0\.5×/ }).click()
        await expect(page.getByRole('button', { name: /^Playback speed 0\.5×/ })).toBeVisible()
      }
      await expect(layer(page, 'menu')).toHaveCount(0)
      expect((await scripts(page)).reached, 'scripted presses heard on the document').toBe(0)
      expect(errors).toEqual([])
    })
  }

  test('the command palette and a menu stay open when the script presses Escape; the person’s Escape closes them', async ({ page }) => {
    const errors = trackErrors(page)
    await watchScripts(page)
    await seedSettings(page, { previewAutoplay: 'off', defaultSpeed: 2, loopDemos: true })
    await openPattern(page, 'popover')
    await page.getByTestId('primary-play').click()
    await expect(stage(page)).toHaveAttribute('data-status', 'playing')

    // The command palette: the script goes through at least one whole run under it.
    await page.getByRole('button', { name: /Search… patterns and commands/ }).click()
    const input = page.getByRole('combobox', { name: 'Search patterns, terms and commands' })
    await expect(input).toBeFocused()
    await until(page, 'escapes', (await scripts(page)).escapes, 1)
    await expect(input).toBeVisible()
    // It still works: typing finds a pattern, and Escape from the keyboard closes it.
    await input.fill('toast stack')
    await expect(page.getByRole('option', { name: /Stacked Toast Notifications/ }).first()).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(input).toHaveCount(0)

    // A menu.
    await page.getByRole('button', { name: /^Playback speed/ }).click()
    await expect(layer(page, 'menu')).toBeVisible()
    await until(page, 'escapes', (await scripts(page)).escapes, 1)
    await expect(layer(page, 'menu')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(layer(page, 'menu')).toHaveCount(0)
    expect((await scripts(page)).reached, 'scripted presses heard on the document').toBe(0)
    expect(errors).toEqual([])
  })

  test('Quick Look opens over cards that show dialogs, and stays open when the demo inside it presses Escape', async ({ page }) => {
    const errors = trackErrors(page)
    await watchScripts(page)
    await seedSettings(page, { defaultSpeed: 2 })
    // The results for "popover" hold cards whose demonstrations show a dialog or a listbox of their own.
    await page.goto('/patterns?q=popover')
    const link = page.locator('[data-pattern-card="popover"]').getByRole('link').first()
    await expect(link).toBeVisible()
    await expect.poll(() => page.locator('[data-demo-root] :is([role="dialog"], [role="listbox"], [role="menu"])[data-state="open"]').count()).toBeGreaterThan(0)
    await link.focus()
    await page.keyboard.press('q')
    const quickLook = page.locator('[role="dialog"][aria-describedby="quicklook-description"]')
    await expect(quickLook).toBeVisible()
    await expect(quickLook.getByRole('heading', { name: 'Popover' })).toBeVisible()

    // The demonstration plays by itself and ends its run with Escape.
    await until(page, 'escapes', 0, 1)
    await expect(quickLook).toBeVisible()
    await expect(quickLook.locator('[data-demo-root]')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(quickLook).toHaveCount(0)
    await expect(link).toBeFocused()
    expect(errors).toEqual([])
  })

  test('the filters and the sort order stay open while every card plays', async ({ page }) => {
    const errors = trackErrors(page)
    await watchScripts(page)
    await seedSettings(page, { previewAutoplay: 'visible' })
    await page.goto('/patterns')
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    await until(page, 'presses', 0, 1)

    await page.getByRole('button', { name: /^Filters/ }).click()
    const filters = page.locator('[data-radix-popper-content-wrapper]').filter({ hasText: 'Favorites only' })
    await expect(filters).toBeVisible()
    await until(page, 'presses', (await scripts(page)).presses, 4)
    await expect(filters).toBeVisible()
    // It still filters, and stays open for the next choice.
    const total = await page.locator('[data-pattern-card]').count()
    await filters.getByRole('button', { name: 'Beginner', exact: true }).click()
    await expect.poll(() => page.locator('[data-pattern-card]').count()).toBeLessThan(total)
    await expect(filters).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(filters).toHaveCount(0)

    await page.getByRole('combobox', { name: 'Sort patterns' }).click()
    await expect(layer(page, 'listbox')).toBeVisible()
    await until(page, 'presses', (await scripts(page)).presses, 4)
    await expect(layer(page, 'listbox')).toBeVisible()
    await layer(page, 'listbox').getByRole('option').nth(1).click()
    await expect(layer(page, 'listbox')).toHaveCount(0)
    expect((await scripts(page)).reached, 'scripted presses heard on the document').toBe(0)
    expect(errors).toEqual([])
  })

  test('a demonstration goes on under an open menu: its presses land, and the menu keeps the keyboard', async ({ page }) => {
    const errors = trackErrors(page)
    await watchScripts(page)
    await seedSettings(page, { previewAutoplay: 'off', loopDemos: true })
    await openPattern(page, 'popover')
    const canvas = stage(page)
    const demo = canvas.locator('[data-demo-root]')
    await page.getByTestId('primary-play').click()
    await expect(canvas).toHaveAttribute('data-status', 'playing')
    await expect(demo).not.toHaveAttribute('inert')

    await page.getByRole('button', { name: /^Playback speed/ }).click()
    await expect(layer(page, 'menu')).toBeVisible()
    // The menu keeps the person's pointer away from the page under it, and the demo is driven like a preview.
    expect(await page.evaluate(() => getComputedStyle(document.body).pointerEvents)).toBe('none')
    await expect(demo).toHaveAttribute('inert', '')
    const before = await scripts(page)
    await until(page, 'presses', before.presses, 3)
    await until(page, 'focuses', before.focuses, 1)
    expect(await misses(canvas), 'scripted presses reach their targets under the menu').toEqual([])
    await expect(layer(page, 'menu')).toBeVisible()
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="menu"]')), 'the focus is still in the menu').toBe(true)

    // A choice with the pointer closes the menu, and the focus is free again.
    await page.getByRole('menuitemradio', { name: /^1×/ }).click()
    await expect(layer(page, 'menu')).toHaveCount(0)
    await expect(demo).not.toHaveAttribute('inert')
    expect(errors).toEqual([])
  })

  test('a number typed into a parameter arrives while the demonstration focuses its own fields', async ({ page }) => {
    const errors = trackErrors(page)
    await watchScripts(page)
    await seedSettings(page, { previewAutoplay: 'off', loopDemos: true })
    await openPattern(page, 'floating-label')
    const canvas = stage(page)
    const demo = canvas.locator('[data-demo-root]')
    await page.getByTestId('primary-play').click()
    await expect(canvas).toHaveAttribute('data-status', 'playing')

    const field = page.getByLabel('Duration value')
    await field.fill('2')
    await expect(demo).toHaveAttribute('inert', '')
    // The script clicks into its fields and tabs between them meanwhile.
    await until(page, 'focuses', (await scripts(page)).focuses, 2)
    await expect(field).toBeFocused()
    await page.keyboard.type('60')
    await expect(field).toHaveValue('260')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/[?&]duration=260(&|$)/)
    expect(await misses(canvas), 'scripted presses reach their targets').toEqual([])

    // Somebody who works with the keyboard keeps it, also with the focus on nothing after Enter.
    await expect(field).not.toBeFocused()
    await expect(demo).toHaveAttribute('inert', '')
    // A press of the pointer gives the focus free: from its next field on the demonstration shows real focus.
    await page.getByTestId('pattern-title').click()
    await expect(demo).not.toHaveAttribute('inert')
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.closest('[data-demo-root]')), { timeout: 45_000 }).toBe(true)
    expect(errors).toEqual([])
  })

  test('somebody who starts a demonstration with the keyboard keeps their place and can Tab on', async ({ page }) => {
    const errors = trackErrors(page)
    await watchScripts(page)
    await seedSettings(page, { previewAutoplay: 'off' })
    await openPattern(page, 'floating-label')
    const canvas = stage(page)
    const demo = canvas.locator('[data-demo-root]')
    const play = page.getByTestId('primary-play')
    await play.focus()
    await page.keyboard.press('Enter')
    await expect(canvas).toHaveAttribute('data-status', 'playing')
    await expect(demo).toHaveAttribute('inert', '')
    // The script clicks into its first field and tabs to the second.
    await until(page, 'focuses', 0, 2)
    await expect(play, 'the focus is still on the button that started the run').toBeFocused()
    await expect(canvas).toHaveAttribute('data-status', 'playing')

    await page.keyboard.press('Tab')
    await expect(play).not.toBeFocused()
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-demo-root]')), 'Tab does not lead into the playing demonstration').toBe(false)
    await expect.poll(() => canvas.getAttribute('data-status'), { timeout: 60_000 }).toBe('finished')
    expect(await misses(canvas), 'scripted presses reach their targets').toEqual([])
    // At rest the demonstration is an ordinary part of the page again.
    await expect(demo).not.toHaveAttribute('inert')
    expect(errors).toEqual([])
  })

  test('a run started with a click keeps its real focus through Space, and gives it up on Tab', async ({ page }) => {
    const errors = trackErrors(page)
    await seedSettings(page, { previewAutoplay: 'off' })
    await openPattern(page, 'floating-label')
    const canvas = stage(page)
    const demo = canvas.locator('[data-demo-root]')
    const inDemo = () => page.evaluate(() => !!document.activeElement?.closest('[data-demo-root]'))
    await page.getByTestId('primary-play').click()
    await expect.poll(inDemo, { message: 'the script focuses a field of its demo for real', timeout: 30_000 }).toBe(true)

    // Pause and resume from the keyboard: the field the script types into is not blurred by it.
    await page.keyboard.press('Space')
    await expect(canvas).toHaveAttribute('data-status', 'paused')
    await expect(demo).not.toHaveAttribute('inert')
    expect(await inDemo()).toBe(true)
    await page.keyboard.press('Space')
    await expect(canvas).toHaveAttribute('data-status', 'playing')
    expect(await inDemo()).toBe(true)

    // Tab asks for the focus: the demonstration lets go of it and goes on with an emulated one.
    await page.keyboard.press('Tab')
    await expect(demo).toHaveAttribute('inert', '')
    await expect.poll(inDemo).toBe(false)
    await expect(canvas).toHaveAttribute('data-status', 'playing')
    expect(errors).toEqual([])
  })

  test('Quick Look takes the keys its footer names from the moment it opens: Space, ← →, ↵', async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto('/patterns?q=popover')
    const link = page.locator('[data-pattern-card="popover"]').getByRole('link').first()
    await expect(link).toBeVisible()
    await link.focus()
    await page.keyboard.press('q')
    const quickLook = page.locator('[role="dialog"][aria-describedby="quicklook-description"]')
    await expect(quickLook).toBeVisible()
    const canvas = quickLook.locator('[data-stage-size="stage"]')
    // The title of the dialog, not a heading inside the demonstration.
    const title = quickLook.locator('h2[id^="radix-"]')
    const favourite = quickLook.locator('button[aria-pressed]').first()
    // The focus is on the dialog itself: on no button that Space or ↵ would press, and no tooltip is open that
    // would take the first Escape.
    await expect(quickLook).toBeFocused()
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await expect(favourite).toHaveAccessibleName('Add Popover to favorites')
    await expect(canvas).toHaveAttribute('data-status', 'playing')

    await page.keyboard.press('Space')
    await expect(canvas).toHaveAttribute('data-status', 'paused')
    await page.keyboard.press('Space')
    await expect(canvas).toHaveAttribute('data-status', 'playing')
    await expect(favourite, 'Space did not press the favourite button').toHaveAttribute('aria-pressed', 'false')

    // The demonstration clicks, focuses and presses keys of its own meanwhile: the keys stay the dialog's.
    await expect.poll(async () => Number(await canvas.getAttribute('data-progress')), { timeout: 45_000, intervals: [150] }).toBeGreaterThanOrEqual(35)
    await expect(quickLook.locator('[data-demo-root]')).toHaveAttribute('inert', '')
    await expect(quickLook).toBeFocused()

    await page.keyboard.press('ArrowRight')
    await expect(title).not.toHaveText('Popover')
    await expect(quickLook, 'the focus is on the dialog again after the pattern changed').toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(title).toHaveText('Popover')
    await expect(canvas).toHaveAttribute('data-status', 'playing')

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/patterns\/popover$/)
    await expect(quickLook).toHaveCount(0)
    expect(await page.evaluate((key) => Object.keys(JSON.parse(localStorage.getItem(key) ?? '{}')?.state?.favorites ?? {}), LIBRARY_KEY), '↵ did not mark a favourite').toEqual([])
    expect(errors).toEqual([])
  })

  for (const key of ['q', 'Escape'] as const) {
    test(`Quick Look closes with one press of ${key === 'q' ? 'Q' : 'Escape'}, right after it opened`, async ({ page }) => {
      const errors = trackErrors(page)
      await page.goto('/patterns?q=popover')
      const link = page.locator('[data-pattern-card="popover"]').getByRole('link').first()
      await expect(link).toBeVisible()
      await link.focus()
      await page.keyboard.press('q')
      const quickLook = page.locator('[role="dialog"][aria-describedby="quicklook-description"]')
      await expect(quickLook).toBeVisible()
      await expect(quickLook).toBeFocused()
      await page.keyboard.press(key)
      await expect(quickLook).toHaveCount(0)
      await expect(link, 'the focus returns to the card').toBeFocused()
      expect(errors).toEqual([])
    })
  }

  for (const how of ['a click', 'the keyboard'] as const) {
    test(`a demonstration started with ${how} shows every step: inline-editing validates, saves and shows the returned focus`, async ({ page }) => {
      const errors = trackErrors(page)
      await seedSettings(page, { previewAutoplay: 'off' })
      await openPattern(page, 'inline-editing')
      const canvas = stage(page)
      const demo = canvas.locator('[data-demo-root]')
      const play = page.getByTestId('primary-play')
      if (how === 'a click') await play.click()
      else {
        await play.focus()
        await page.keyboard.press('Enter')
      }
      await expect(canvas).toHaveAttribute('data-status', 'playing')

      // The demo focuses its field itself, the script empties it and presses Enter: the field stays open and explains.
      await expect(demo.locator('[data-demo="error"]')).toHaveText('Title can’t be empty.', { timeout: 30_000 })
      // The next Enter saves and returns the focus to the value, where it shows.
      const value = demo.locator('[data-demo="value-title"]')
      await expect(value).toContainText('Roadmap Review Q1', { timeout: 30_000 })
      await expect(demo.locator('[data-demo="saved"]')).toBeVisible()
      await expect.poll(() => value.evaluate((element) => getComputedStyle(element).boxShadow), { message: 'the ring of the returned focus' }).toContain('2px')
      if (how === 'a click') {
        await expect(value, 'the run has the real focus').toBeFocused()
        await expect(demo).not.toHaveAttribute('inert')
      } else {
        await expect(play, 'the focus is still on the button that started the run').toBeFocused()
        await expect(value, 'the value has the emulated focus').toHaveAttribute('data-emulated-focus', '')
        await expect(demo).toHaveAttribute('inert', '')
      }

      await expect.poll(() => canvas.getAttribute('data-status'), { timeout: 60_000 }).toBe('finished')
      await expect(demo.locator('[data-demo="value-owner"]'), 'Escape restored the owner').toContainText('Priya Nair')
      expect(await misses(canvas), 'scripted presses reach their targets').toEqual([])
      await expect(demo.locator('[data-emulated-focus]'), 'no emulated focus is left after the run').toHaveCount(0)
      expect(errors).toEqual([])
    })
  }

  test('an emulated focus looks like the real one: the same focus style on the field a script types into', async ({ page }) => {
    const errors = trackErrors(page)
    await seedSettings(page, { previewAutoplay: 'off' })
    /** Where a focus style can show: on the field and on what is around it (`focus-within`). */
    const look = (field: Locator) =>
      field.evaluate((element) => {
        const parts: string[] = []
        for (let node: Element | null = element; node && !node.hasAttribute('data-demo-root'); node = node.parentElement) {
          const style = getComputedStyle(node)
          parts.push(`${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor} · ${style.boxShadow} · ${style.borderTopColor}`)
        }
        return parts.join(' | ')
      })
    /** The look once its transition is over: the same in two readings 150 ms apart. */
    const settled = async (field: Locator) => {
      let before = await look(field)
      await expect
        .poll(async () => {
          await page.waitForTimeout(150)
          const now = await look(field)
          const same = now === before
          before = now
          return same
        })
        .toBe(true)
      return before
    }
    const looks: string[] = []
    for (const how of ['a click', 'the keyboard']) {
      await openPattern(page, 'live-region')
      const demo = stage(page).locator('[data-demo-root]')
      const play = page.getByTestId('primary-play')
      const field = demo.locator('[data-demo="filter-input"]')
      const atRest = await settled(field)
      if (how === 'a click') await play.click()
      else {
        await play.focus()
        await page.keyboard.press('Enter')
      }
      // The script has typed into the field: it has the focus, the real one or the emulated one.
      await expect(field).toHaveValue('ceram', { timeout: 30_000 })
      if (how === 'a click') await expect(field).toBeFocused()
      else await expect(field).toHaveAttribute('data-emulated-focus', 'visible')
      const focused = await settled(field)
      expect(focused, `started with ${how}: the focus shows`).not.toBe(atRest)
      looks.push(focused)
    }
    expect(looks[1], 'the look with the emulated focus').toBe(looks[0])
    expect(errors).toEqual([])
  })

  test('the emulated focus of a card preview stays inside the preview: the card does not show its own controls for it', async ({ page }) => {
    const errors = trackErrors(page)
    await seedSettings(page, { previewAutoplay: 'visible', viewMode: 'grid' })
    await page.goto('/patterns?q=floating+label')
    const card = page.locator('[data-pattern-card="floating-label"]')
    await expect(card.locator('[data-demo-root]')).toBeVisible()
    // The pointer is not over the card, and the keyboard focus is not in it.
    await page.mouse.move(5, 5)
    const favourite = card.locator('button[aria-pressed]')
    await expect.poll(() => favourite.evaluate((element) => getComputedStyle(element).opacity)).toBe('0')

    // The preview types into a field: the field has the emulated focus and shows it as a focused field.
    await expect(card.locator('[data-demo-root] [data-emulated-focus="visible"]')).toHaveCount(1, { timeout: 30_000 })
    await page.waitForTimeout(400)
    await expect(card.locator('[data-demo-root] [data-emulated-focus]')).toHaveCount(1)
    expect(await favourite.evaluate((element) => getComputedStyle(element).opacity), 'the favourite button of the card stays hidden').toBe('0')
    expect(await page.evaluate(() => !!document.activeElement?.closest('[data-demo-root]')), 'the real focus is not in a preview').toBe(false)
    expect(errors).toEqual([])
  })

  test('a click on a control of the shell does not blur the field a demonstration is typing into', async ({ page }) => {
    const errors = trackErrors(page)
    await seedSettings(page, { previewAutoplay: 'off' })
    await openPattern(page, 'inline-editing')
    const canvas = stage(page)
    const demo = canvas.locator('[data-demo-root]')
    const field = demo.locator('[data-demo="edit-input"]')
    await page.getByTestId('primary-play').click()
    // The script has clicked the title: its field is open and has the real focus.
    await expect(field).toBeFocused({ timeout: 30_000 })

    // The person presses a control of the shell. A blur would save the field and close it (save on blur).
    const loop = page.getByRole('button', { name: 'Loop', exact: true })
    await loop.click()
    await expect(loop).toHaveAttribute('aria-pressed', 'true')
    // The real focus has left the field (for the button, or in Safari for the page around it) ...
    await expect(field).not.toBeFocused()
    // ... and the field has heard nothing of it: it is still open and has the focus of the demonstration.
    await expect(field, 'the field is still open').toBeVisible()
    await expect(field).toHaveAttribute('data-emulated-focus', 'visible')
    await loop.click()
    await expect(loop).toHaveAttribute('aria-pressed', 'false')

    // The demonstration goes on as if nothing had happened: the empty field explains, the new value is saved.
    await expect(demo.locator('[data-demo="error"]')).toHaveText('Title can’t be empty.', { timeout: 30_000 })
    await expect(demo.locator('[data-demo="value-title"]')).toContainText('Roadmap Review Q1', { timeout: 30_000 })
    await expect(demo.locator('[data-demo="saved"]')).toBeVisible()
    await expect.poll(() => canvas.getAttribute('data-status'), { timeout: 60_000 }).toBe('finished')
    expect(await misses(canvas), 'scripted presses reach their targets').toEqual([])
    await expect(demo.locator('[data-emulated-focus]')).toHaveCount(0)
    expect(errors).toEqual([])
  })

  test('the Configure popover of the Compare page stays open and keeps the keyboard', async ({ page }) => {
    const errors = trackErrors(page)
    await watchScripts(page)
    await seedSettings(page, { previewAutoplay: 'off' })
    await page.goto('/compare?a=floating-label&b=tooltip')
    const left = stages(page).nth(0)
    const demo = left.locator('[data-demo-root]')
    await page.getByRole('button', { name: 'Play Both', exact: true }).click()
    await expect(left).toHaveAttribute('data-status', 'playing')

    await page.getByRole('button', { name: 'Configure Floating Label' }).click()
    const popover = page.locator('[role="dialog"][data-state="open"]').filter({ has: page.getByLabel('Duration value') })
    await expect(popover).toBeVisible()
    await expect(demo).toHaveAttribute('inert', '')
    const field = popover.getByLabel('Duration value')
    await field.fill('2')
    await until(page, 'focuses', (await scripts(page)).focuses, 1)
    await expect(popover).toBeVisible()
    await expect(field).toBeFocused()
    await page.keyboard.type('60')
    await expect(field).toHaveValue('260')

    // Enter commits and lets go of the field: the focus is on nothing, and the popover is still the person's.
    await page.keyboard.press('Enter')
    await expect(field).not.toBeFocused()
    await until(page, 'focuses', (await scripts(page)).focuses, 1)
    await expect(popover).toBeVisible()
    await expect(field).toHaveValue('260')
    expect(await misses(left), 'scripted presses reach their targets').toEqual([])

    await page.keyboard.press('Escape')
    await expect(popover).toHaveCount(0)
    expect(errors).toEqual([])
  })

  for (const slug of ['dropdown-menu', 'date-range-picker']) {
    test(`Space pauses and plays while ${slug} shows a layer of its own`, async ({ page }) => {
      const errors = trackErrors(page)
      await seedSettings(page, { previewAutoplay: 'off', loopDemos: true })
      await openPattern(page, slug)
      const canvas = stage(page)
      await page.getByTestId('primary-play').click()
      await expect(canvas).toHaveAttribute('data-status', 'playing')
      const own = canvas.locator('[data-demo-root] :is([role="dialog"], [role="menu"], [role="listbox"])[data-state="open"]')
      await expect(own.first()).toBeAttached({ timeout: 30_000 })
      // The focus on the page, not on the Play button (Space would press that).
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      await page.keyboard.press('Space')
      await expect(canvas).toHaveAttribute('data-status', 'paused')
      await expect(own.first()).toBeAttached()
      await page.keyboard.press('Space')
      await expect(canvas).toHaveAttribute('data-status', 'playing')
      expect(errors).toEqual([])
    })
  }
})

/*
 * 8. Once the first screen is idle the shell fetches the documentation ahead. When that fetch failed (the page was
 *    left while it was on its way, which WebKit reports before the page is gone, or the server did not answer) it
 *    was reported as an error of the page: nobody handled the import.
 */
test.describe('a part of the application that is fetched ahead', () => {
  test('is given up without an error when it cannot be fetched', async ({ page }) => {
    // Only what the page itself throws: the browser also logs the request that failed, and that is not the page's.
    const thrown: string[] = []
    page.on('pageerror', (error) => thrown.push(error.message))
    let asked = 0
    await page.route(/\/assets\/DocsTabs-[^/]+\.js$/, (route) => {
      asked += 1
      return route.abort()
    })
    await page.goto('/patterns')
    await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
    await expect.poll(() => asked, { message: 'the shell fetches the documentation ahead', timeout: 15_000 }).toBeGreaterThan(0)
    // Time for the browser to report an import that nobody handled.
    await page.waitForTimeout(400)
    expect(thrown).toEqual([])

    // The page goes on as before.
    await page.getByRole('searchbox', { name: 'Search patterns' }).fill('magnetic')
    await expect(page.locator('[data-pattern-card="magnetic-button"]')).toBeVisible()
    expect(thrown).toEqual([])
  })
})
