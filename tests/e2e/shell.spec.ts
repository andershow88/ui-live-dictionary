import { expect, test, type Page } from '@playwright/test'
import { seedSettings, trackErrors } from './helpers.ts'

const DARK = /(^|\s)dark(\s|$)/

interface WaveRecord {
  x: string
  y: string
  r: string
  /** The pseudo-element the reveal animation ran on, once it was seen. */
  animation?: string | null
}

/** Records every theme wave: the circle's geometry and the element its reveal animation runs on. */
async function recordWaves(page: Page) {
  await page.evaluate(() => {
    const root = document.documentElement
    const log: WaveRecord[] = []
    ;(window as unknown as { __waves: WaveRecord[] }).__waves = log
    let active = false
    new MutationObserver(() => {
      const wave = root.classList.contains('theme-wave')
      if (wave && !active) {
        const entry: WaveRecord = {
          x: root.style.getPropertyValue('--theme-wave-x'),
          y: root.style.getPropertyValue('--theme-wave-y'),
          r: root.style.getPropertyValue('--theme-wave-r'),
        }
        log.push(entry)
        const look = () => {
          const found = document.getAnimations().find((animation) => (animation as CSSAnimation).animationName === 'uld-theme-wave')
          if (found) entry.animation = (found.effect as KeyframeEffect | null)?.pseudoElement ?? null
          else if (root.classList.contains('theme-wave')) requestAnimationFrame(look)
        }
        requestAnimationFrame(look)
      }
      active = wave
    }).observe(root, { attributes: true, attributeFilter: ['class'] })
  })
}

const waves = (page: Page) => page.evaluate(() => (window as unknown as { __waves: WaveRecord[] }).__waves)

async function openLight(page: Page, reducedMotion: 'reduce' | 'no-preference' = 'no-preference') {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion })
  await seedSettings(page, { theme: 'light' })
  await page.goto('/patterns')
  await expect(page.locator('[data-pattern-card]').first()).toBeVisible()
}

test.describe('theme toggle', () => {
  test('cycles Light → Dark → System with a matching icon and remembers the choice', async ({ page }) => {
    const errors = trackErrors(page)
    await openLight(page)
    const html = page.locator('html')
    const toggle = page.getByTestId('theme-toggle')
    const icon = toggle.locator('[data-pose="current"]')

    await expect(toggle).toHaveAccessibleName('Theme: Light. Switch to Dark')
    await expect(icon).toHaveAttribute('data-theme-icon', 'light')
    await expect(html).not.toHaveClass(DARK)

    await toggle.click()
    await expect(html).toHaveClass(DARK)
    await expect(toggle).toHaveAccessibleName('Theme: Dark. Switch to System')
    await expect(icon).toHaveAttribute('data-theme-icon', 'dark')
    await expect(page.getByRole('status').filter({ hasText: 'Dark theme' })).toHaveCount(1)

    await toggle.click()
    await expect(toggle).toHaveAccessibleName('Theme: System. Switch to Light')
    await expect(icon).toHaveAttribute('data-theme-icon', 'system')
    await expect(html).not.toHaveClass(DARK)

    // System follows the operating system, also while the page is open.
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(html).toHaveClass(DARK)
    await page.reload()
    await expect(toggle).toHaveAccessibleName('Theme: System. Switch to Light')
    await expect(html).toHaveClass(DARK)

    await toggle.click()
    await expect(toggle).toHaveAccessibleName('Theme: Light. Switch to Dark')
    await expect(html).not.toHaveClass(DARK)
    await expect(html).not.toHaveClass(/theme-wave|theme-instant/)
    expect(errors).toEqual([])
  })

  test('reveals the new theme as a circle growing from the toggle', async ({ page }) => {
    await openLight(page)
    test.skip(!(await page.evaluate(() => 'startViewTransition' in document)), 'No View Transition API in this browser: the change is instant.')
    await recordWaves(page)
    const toggle = page.getByTestId('theme-toggle')
    const box = (await toggle.boundingBox())!
    const viewport = page.viewportSize()!

    await toggle.click()
    await expect(page.locator('html')).toHaveClass(DARK)
    // The wave cleans up after itself.
    await expect(page.locator('html')).not.toHaveClass(/theme-wave/)
    expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--theme-wave-r'))).toBe('')

    const [wave, ...rest] = await waves(page)
    expect(rest).toEqual([])
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    expect(Math.abs(parseFloat(wave!.x) - x)).toBeLessThan(1)
    expect(Math.abs(parseFloat(wave!.y) - y)).toBeLessThan(1)
    // The circle ends at the farthest corner, so it covers the whole window.
    const farthest = Math.hypot(Math.max(x, viewport.width - x), Math.max(y, viewport.height - y))
    expect(Math.abs(parseFloat(wave!.r) - farthest)).toBeLessThanOrEqual(1)
    expect(wave!.animation).toBe('::view-transition-new(root)')
  })

  test('changes instantly with reduced motion', async ({ page }) => {
    await openLight(page, 'reduce')
    await recordWaves(page)
    await page.getByTestId('theme-toggle').click()
    await expect(page.locator('html')).toHaveClass(DARK)
    await expect(page.locator('html')).not.toHaveClass(/theme-instant/)
    expect(await waves(page)).toEqual([])
  })

  test('quick repeated clicks end on the theme the icon shows', async ({ page }) => {
    const errors = trackErrors(page)
    await openLight(page)
    const toggle = page.getByTestId('theme-toggle')
    const box = (await toggle.boundingBox())!
    // Raw clicks at the toggle's centre: while a wave runs they land on the transition overlay.
    for (let i = 0; i < 4; i++) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    // Light → Dark → System → Light → Dark
    await expect(toggle).toHaveAccessibleName('Theme: Dark. Switch to System')
    await expect(page.locator('html')).toHaveClass(DARK)
    await expect(page.locator('html')).not.toHaveClass(/theme-wave/)
    await page.reload()
    await expect(toggle).toHaveAccessibleName('Theme: Dark. Switch to System')
    await expect(page.locator('html')).toHaveClass(DARK)
    expect(errors).toEqual([])
  })

  test('is part of the mobile header', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await openLight(page)
    const toggle = page.getByTestId('theme-toggle')
    await expect(toggle).toHaveCount(1)
    await expect(toggle).toBeVisible()
    await toggle.click()
    await expect(page.locator('html')).toHaveClass(DARK)
  })
})

test.describe('sidebar', () => {
  test('main categories expand and collapse, remember their state and open for the current page', async ({ page }) => {
    const errors = trackErrors(page)
    await page.goto('/patterns')
    const nav = page.getByRole('navigation', { name: 'Main navigation' })
    const components = nav.getByRole('button', { name: /^Components/ })
    const region = page.locator(`[id="${await components.getAttribute('aria-controls')}"]`)

    await expect(components).toHaveAttribute('aria-expanded', 'false')
    await expect(region).toHaveAttribute('inert', '')
    await components.click()
    await expect(components).toHaveAttribute('aria-expanded', 'true')
    await expect(region).not.toHaveAttribute('inert')
    await expect(region.getByRole('link', { name: /Forms & Input/ })).toBeVisible()

    await page.reload()
    await expect(components).toHaveAttribute('aria-expanded', 'true')
    await components.click()
    await expect(components).toHaveAttribute('aria-expanded', 'false')

    // A section heading folds its whole section.
    const library = nav.getByRole('button', { name: 'Library', exact: true })
    await library.click()
    await expect(library).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator(`[id="${await library.getAttribute('aria-controls')}"]`)).toHaveAttribute('inert', '')
    await library.click()
    await expect(library).toHaveAttribute('aria-expanded', 'true')

    // Opening a category opens its main category and marks the category as current.
    await page.goto('/categories/ai-interfaces')
    await expect(nav.getByRole('button', { name: /^Product Patterns/ })).toHaveAttribute('aria-expanded', 'true')
    await expect(nav.getByRole('link', { name: /AI Interfaces/ })).toHaveAttribute('aria-current', 'page')
    expect(errors).toEqual([])
  })

  test('in the collapsed rail a main category opens a menu of its categories', async ({ page }) => {
    await page.goto('/patterns')
    await page.keyboard.press('ControlOrMeta+b')
    await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Motion & Effects', exact: true }).click()
    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await menu.getByRole('menuitem', { name: /Scrolling/ }).click()
    await expect(page).toHaveURL(/\/categories\/scrolling$/)
    await expect(menu).toHaveCount(0)
  })
})

test('breadcrumbs show where a page sits and lead to its category', async ({ page }) => {
  await page.goto('/patterns/odometer')
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' })
  await expect(crumbs.getByRole('listitem')).toHaveText(['Motion & Effects', 'Animations & Transitions', 'Odometer Number Animation'])
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Odometer Number Animation')
  await crumbs.getByRole('link', { name: 'Animations & Transitions' }).click()
  await expect(page).toHaveURL(/\/categories\/animations-transitions$/)
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Animations & Transitions')
  await page.goto('/contrast')
  await expect(crumbs.getByRole('listitem')).toHaveText(['Tools', 'Contrast Checker'])
})

test('contrast checker: WCAG ratios, a passing suggestion and colours kept in the URL', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/contrast?fg=%23777777&bg=%23ffffff')
  const ratio = page.getByTestId('contrast-ratio')
  const foreground = page.getByLabel('Text or foreground colour', { exact: true })
  const row = (name: RegExp) => page.getByRole('row', { name })

  // #777777 on white is 4.478 : 1 — shown truncated, and failing AA for normal text.
  await expect(ratio).toHaveText('4.47 : 1')
  await expect(row(/Normal text · SC 1\.4\.3/)).toContainText('Fail')
  await expect(row(/Large text · SC 1\.4\.3/)).toContainText('Pass')
  await expect(row(/UI components and graphics/)).toContainText('Pass')

  await page.getByRole('button', { name: 'Use #767676 as text colour' }).click()
  await expect(foreground).toHaveValue('#767676')
  await expect(ratio).toHaveText('4.54 : 1')
  await expect(row(/Normal text · SC 1\.4\.3/)).toContainText('Pass')
  await expect(page).toHaveURL(/fg=%23767676/)

  // Any CSS colour; translucent text is measured over the background.
  await foreground.fill('rgb(0 0 0 / 50%)')
  await expect(ratio).toHaveText('3.94 : 1')
  await expect(page.getByText('Measured as #000000 · 50 % opacity')).toBeVisible()
  await foreground.fill('rgb(1, 2, 3)')
  await expect(page.getByText('Measured as #010203')).toBeVisible()
  await foreground.fill('rebeccapurple')
  await expect(page.getByText('Measured as #663399')).toBeVisible()
  await foreground.fill('var(--foreground)')
  await expect(foreground).toHaveAttribute('aria-invalid', 'true')
  await foreground.fill('not a colour')
  await expect(foreground).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByText('Enter two valid colours to see the contrast ratio.')).toBeVisible()

  await foreground.fill('#1f6ac6')
  await page.getByRole('button', { name: 'Swap colours' }).click()
  await expect(foreground).toHaveValue('#ffffff')
  // The URL follows once the changes pause (a colour picker changes them many times per second).
  await expect(page).toHaveURL(/fg=%23ffffff&bg=%231f6ac6$/)
  await page.reload()
  await expect(foreground).toHaveValue('#ffffff')
  await expect(page.getByLabel('Background colour', { exact: true })).toHaveValue('#1f6ac6')
  expect(errors).toEqual([])
})

test('contrast checker adopts colours from navigation while open, never from its own URL updates', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/contrast?fg=%23767676&bg=%23ffffff')
  const ratio = page.getByTestId('contrast-ratio')
  const foreground = page.getByLabel('Text or foreground colour', { exact: true })
  const background = page.getByLabel('Background colour', { exact: true })
  await expect(ratio).toHaveText('4.54 : 1')

  // Other colours arrive by navigation (as from a link) while the page is open.
  await page.evaluate(() => {
    history.pushState(null, '', '/contrast?fg=%23ff0000&bg=%23000000')
    dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(foreground).toHaveValue('#ff0000')
  await expect(background).toHaveValue('#000000')
  await expect(ratio).toHaveText('5.25 : 1')

  // Back restores the previous check.
  await page.goBack()
  await expect(foreground).toHaveValue('#767676')
  await expect(background).toHaveValue('#ffffff')
  await expect(ratio).toHaveText('4.54 : 1')

  // Fast typing survives although every keystroke also updates the URL.
  await foreground.fill('')
  await foreground.pressSequentially('rgb(10, 20, 30)')
  await expect(foreground).toHaveValue('rgb(10, 20, 30)')
  await expect(page.getByText('Measured as #0a141e')).toBeVisible()
  await expect.poll(() => new URL(page.url()).searchParams.get('fg')).toBe('rgb(10, 20, 30)')
  expect(errors).toEqual([])
})

test('a malformed address keeps the application usable', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('/patterns')
  for (const path of ['/categories/%zz', '/patterns/%E0%A4%A']) {
    // Static hosts with a single-page fallback hand such addresses to the application; so does client navigation.
    await page.evaluate((address) => {
      history.pushState(null, '', address)
      dispatchEvent(new PopStateEvent('popstate'))
    }, path)
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    await expect(page.getByText('Something went wrong')).toHaveCount(0)
  }
  expect(errors).toEqual([])
})
