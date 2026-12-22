import { expect, test } from '@playwright/test'
import { PATTERN_SLUGS, QUIET, openPattern, progressOf, seedSettings, stage, trackErrors } from './helpers.ts'

/*
 * Spec §41B for every pattern: initial rendering, automatic playback (the demonstration visibly
 * changes), pause, resume, completion, reset, manual mode with real pointer input — without errors.
 */
test.describe('every demonstration', () => {
  test.describe.configure({ timeout: 90_000 })
  // The folders were read. A pattern that is added later is tested with the others without a change here.
  expect(PATTERN_SLUGS.length).toBeGreaterThanOrEqual(114)

  for (const slug of PATTERN_SLUGS) {
    test(slug, async ({ page }) => {
      const errors = trackErrors(page)
      await seedSettings(page, QUIET)
      await openPattern(page, slug)
      const canvas = stage(page)
      const play = page.getByTestId('primary-play')
      await page.waitForTimeout(500)
      const initial = await canvas.screenshot({ animations: 'allow' })

      await play.click()
      await expect(canvas).toHaveAttribute('data-status', 'playing')
      await expect.poll(() => progressOf(canvas), { timeout: 15_000 }).toBeGreaterThan(4)

      // Pause freezes progress; resume continues.
      await play.click()
      await expect(canvas).toHaveAttribute('data-status', 'paused')
      const pausedAt = await progressOf(canvas)
      await page.waitForTimeout(700)
      expect(await progressOf(canvas)).toBe(pausedAt)
      await play.click()
      await expect(canvas).toHaveAttribute('data-status', 'playing')

      // Run to the end; the demonstration must visibly change along the way.
      let changed = false
      const deadline = Date.now() + 60_000
      while (Date.now() < deadline) {
        if (!changed && !(await canvas.screenshot({ animations: 'allow' })).equals(initial)) changed = true
        if ((await canvas.getAttribute('data-status')) === 'finished') break
        await page.waitForTimeout(250)
      }
      await expect(canvas).toHaveAttribute('data-status', 'finished')
      expect(changed, 'the demonstration changes visibly during automatic playback').toBe(true)
      // Every scripted click, tap and press reached the element it names (see verifyLanding in the builder).
      const missed = await canvas.locator('[data-script-miss]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-script-miss')))
      expect(missed, 'scripted presses reach their targets').toEqual([])
      expect(await progressOf(canvas)).toBe(100)

      // Reset restores the initial state.
      await page.getByRole('button', { name: 'Reset demonstration (⇧R)' }).click()
      await expect(canvas).toHaveAttribute('data-status', 'idle')
      expect(await progressOf(canvas)).toBe(0)

      // Manual mode: instruction shown, real pointer input reaches the demo.
      await page.getByRole('radio', { name: 'Manual Interaction' }).click()
      await expect(canvas).toHaveAttribute('data-mode', 'manual')
      await expect(page.getByTestId('manual-hint')).toBeVisible()
      const box = (await canvas.boundingBox())!
      await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.35, { steps: 6 })
      await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5, { steps: 10 })
      await page.mouse.down()
      await page.mouse.move(box.x + box.width * 0.56, box.y + box.height * 0.52, { steps: 4 })
      await page.mouse.up()
      await page.mouse.move(box.x + box.width + 40, box.y + 10, { steps: 6 })
      await page.waitForTimeout(400)

      expect(errors).toEqual([])
    })
  }
})

/*
 * Every demonstration in the widest stage there is: it grows with the window up to 1132 px. A script drags by
 * distances and presses at places that were written for some width, and in a layout that grows with the stage they may
 * lead nowhere (the box of the Breadcrumbs stayed so wide after the drag that nothing collapsed). The other end, two
 * stages side by side, is in compare.spec.ts. Layout does not depend on the engine, so Chromium covers it.
 */
test.describe('every demonstration in the widest stage', () => {
  test.describe.configure({ timeout: 90_000 })
  test.skip(({ browserName }) => browserName !== 'chromium', 'layout check, Chromium only')

  for (const slug of PATTERN_SLUGS) {
    test(slug, async ({ page }) => {
      const errors = trackErrors(page)
      await seedSettings(page, QUIET)
      await page.setViewportSize({ width: 2560, height: 1440 })
      await openPattern(page, slug)
      const canvas = stage(page)
      expect((await canvas.boundingBox())!.width, 'the stage is as wide as it gets').toBeGreaterThan(1100)
      await page.getByTestId('primary-play').click()
      await expect(canvas).toHaveAttribute('data-status', 'finished', { timeout: 75_000 })
      const missed = await canvas.locator('[data-script-miss]').evaluateAll((elements) => elements.map((element) => element.getAttribute('data-script-miss')))
      expect(missed, 'scripted presses reach their targets').toEqual([])
      expect(errors).toEqual([])
    })
  }
})

test('navigating away during playback cleans up without errors', async ({ page }) => {
  const errors = trackErrors(page)
  await seedSettings(page, { previewAutoplay: 'off' })
  await openPattern(page, 'magnetic-button')
  await page.getByTestId('primary-play').click()
  await expect(stage(page)).toHaveAttribute('data-status', 'playing')
  await page.waitForTimeout(800)
  await page.getByRole('button', { name: /next pattern/i }).click()
  await expect(page).toHaveURL(/\/patterns\/hover-feedback/)
  await expect(stage(page)).toHaveAttribute('data-status', 'idle')
  await page.waitForTimeout(1500)
  // The previous demonstration's pointer and captions must not leak into the new one.
  await expect(stage(page).locator('[data-sim-pointer="visible"]')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('playback speed changes how long the demonstration takes', async ({ page }) => {
  await seedSettings(page, { ...QUIET, defaultSpeed: 1 })
  await openPattern(page, 'odometer')
  const canvas = stage(page)
  const measure = async () => {
    const start = Date.now()
    await page.getByTestId('primary-play').click()
    await expect(canvas).toHaveAttribute('data-status', 'finished', { timeout: 60_000 })
    return Date.now() - start
  }
  const normal = await measure()
  await page.getByRole('button', { name: /Playback speed/ }).click()
  await page.getByRole('menuitemradio', { name: '2×' }).click()
  const fast = await measure()
  expect(fast).toBeLessThan(normal * 0.75)
})

test('playback speed and pause apply to the demo’s CSS transitions and animations', async ({ page }) => {
  await seedSettings(page, { ...QUIET, defaultSpeed: 2, showCursor: true, showClickIndicators: true })
  await openPattern(page, 'hover-feedback')
  await page.getByTestId('primary-play').click()
  // The stage keeps the demo and the overlay that visualises it (pointer, ripples) in sync. Sample until
  // they have running animations, then read the same animations two frames later: reading them flushes
  // styles, which can create a transition before its `transitionrun` event (where the stage applies the
  // speed) is dispatched. Transitions replaced in between were cancelled before any frame rendered them.
  const observed = await page.evaluate(
    () =>
      new Promise<{ rate: number; target: string }[]>((resolve) => {
        const stage = document.querySelector('[data-stage-size="stage"]')!
        const animations = () => ['[data-demo-root]', '[data-demo-overlay]'].flatMap((selector) => stage.querySelector(selector)?.getAnimations({ subtree: true }) ?? [])
        const started = performance.now()
        const sample = () => {
          const running = animations().filter((animation) => animation.playState === 'running')
          if (!running.length) {
            if (performance.now() - started > 8000) resolve([])
            else setTimeout(sample, 16)
            return
          }
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              const current = running.filter((animation) => animation.playState !== 'idle')
              if (!current.length && performance.now() - started < 8000) return sample()
              resolve(
                current.map((animation) => {
                  const element = (animation.effect as KeyframeEffect | null)?.target
                  const name = (animation as CSSTransition).transitionProperty ?? (animation as CSSAnimation).animationName ?? 'web animation'
                  return { rate: Math.abs(animation.playbackRate), target: `${name} on ${element?.tagName.toLowerCase()}.${String(element?.getAttribute('class')).slice(0, 60)}` }
                }),
              )
            }),
          )
        }
        sample()
      }),
  )
  expect(observed.length).toBeGreaterThan(0)
  expect(observed.filter((animation) => animation.rate !== 2), JSON.stringify(observed)).toEqual([])

  await page.getByTestId('primary-play').click()
  await expect(stage(page)).toHaveAttribute('data-status', 'paused')
  const running = await page.evaluate(
    () =>
      new Promise<number>((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const stage = document.querySelector('[data-stage-size="stage"]')!
            const animations = ['[data-demo-root]', '[data-demo-overlay]'].flatMap((selector) => stage.querySelector(selector)?.getAnimations({ subtree: true }) ?? [])
            resolve(animations.filter((animation) => animation.playState === 'running').length)
          }),
        ),
      ),
  )
  expect(running).toBe(0)
})

test('changing the speed during playback retimes running animations, including back to 1×', async ({ page }) => {
  await seedSettings(page, { ...QUIET, defaultSpeed: 2 })
  await openPattern(page, 'toast-stack')
  await page.getByTestId('primary-play').click()
  await expect(stage(page)).toHaveAttribute('data-status', 'playing')
  // A long Web Animation inside the demo (Web Animations announce nothing; the stage must find it).
  await page.evaluate(() => {
    const root = document.querySelector('[data-stage-size="stage"] [data-demo-root]')!
    Object.assign(window, { probeAnimation: root.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 60_000 }) })
  })
  const rate = () =>
    page.evaluate(
      () =>
        new Promise<number>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve((window as unknown as { probeAnimation: Animation }).probeAnimation.playbackRate))),
        ),
    )
  const setSpeed = async (name: RegExp) => {
    await page.getByRole('button', { name: /Playback speed/ }).click()
    await page.getByRole('menuitemradio', { name }).click()
  }
  expect(await rate()).toBe(2)
  await setSpeed(/^1×/)
  expect(await rate()).toBe(1)
  await setSpeed(/^0\.5×/)
  expect(await rate()).toBe(0.5)
  await expect(stage(page)).toHaveAttribute('data-status', 'playing')
})

test('scroll-driven animations follow the scroll position at any playback speed', async ({ page }) => {
  await seedSettings(page, { ...QUIET, defaultSpeed: 2 })
  await openPattern(page, 'scroll-progress')
  const canvas = stage(page)
  await page.getByRole('radio', { name: 'Manual Interaction' }).click()
  await expect(canvas).toHaveAttribute('data-mode', 'manual')
  await canvas.locator('[data-demo="scroller"]').evaluate((element) => {
    element.scrollTop = (element.scrollHeight - element.clientHeight) * 0.4
  })
  // The bar (CSS animation-timeline where supported, a script otherwise) shows the scrolled fraction:
  // the 2× speed applies to time-based animations, not to one that follows a scroll position.
  await expect
    .poll(() =>
      canvas.evaluate((root) => {
        const scroller = root.querySelector('[data-demo="scroller"]')!
        const fill = root.querySelector('[data-demo="bar"] > div')!
        const fraction = scroller.scrollTop / (scroller.scrollHeight - scroller.clientHeight)
        return Math.abs(new DOMMatrix(getComputedStyle(fill).transform).a - fraction)
      }),
    )
    .toBeLessThan(0.02)
})

test('loop restarts the demonstration automatically', async ({ page }) => {
  await seedSettings(page, { ...QUIET, defaultSpeed: 2 })
  await openPattern(page, 'confirmation-pulse')
  const canvas = stage(page)
  await page.getByRole('button', { name: 'Loop' }).click()
  await page.getByTestId('primary-play').click()
  await expect(canvas).toHaveAttribute('data-status', 'finished', { timeout: 60_000 })
  await expect(canvas).toHaveAttribute('data-status', 'playing', { timeout: 10_000 })
})

test('configuration changes update the live demo, the URL and the prompt', async ({ page }) => {
  await openPattern(page, 'magnetic-button')
  const input = page.getByLabel('Attraction Strength value')
  await input.fill('0.6')
  await input.press('Enter')
  await expect(page).toHaveURL(/strength=0\.6/)
  await page.getByRole('tab', { name: 'Use This Pattern' }).click()
  await expect(page.getByTestId('prompt-preview')).toContainText('attraction strength of 0.6')

  // Reset to Defaults restores every value, the URL and the prompt.
  await page.getByRole('button', { name: 'Reset to defaults' }).click()
  await expect(input).toHaveValue('0.35')
  await expect(page).not.toHaveURL(/strength=/)
  await expect(page.getByTestId('prompt-preview')).toContainText('attraction strength of 0.35')
})

test('rapid playback commands never corrupt the demonstration', async ({ page }) => {
  const errors = trackErrors(page)
  await seedSettings(page, QUIET)
  for (const slug of ['magnetic-button', 'toast-stack', 'drag-lift', 'odometer']) {
    await openPattern(page, slug)
    const play = page.getByTestId('primary-play')
    const canvas = stage(page)
    // Shortcuts are ignored while a button has focus, so focus returns to the page before each one.
    const shortcut = async (key: string) => {
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
      await page.keyboard.press(key)
    }
    for (let i = 0; i < 5; i++) {
      await play.click()
      await page.getByRole('button', { name: 'Replay', exact: true }).click()
      await shortcut('Shift+R')
      await shortcut('r')
      await play.click()
      await page.getByRole('button', { name: /Reset demonstration/ }).click()
      await shortcut('Space')
    }
    await shortcut('Shift+R')
    await expect(canvas).toHaveAttribute('data-status', 'idle')
    await play.click()
    await expect(canvas).toHaveAttribute('data-status', 'finished', { timeout: 30_000 })
    await expect(canvas.getByRole('alert')).toHaveCount(0)
  }
  expect(errors).toEqual([])
})

test('reduced motion: previews do not autoplay and the inspector offers the alternative', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/patterns')
  const firstCard = page.locator('[data-pattern-card]').first()
  await firstCard.hover()
  await page.waitForTimeout(1200)
  await expect(firstCard.locator('[data-stage-size="card"]')).toHaveAttribute('data-status', 'idle')
  await page.goto('/patterns/magnetic-button')
  await expect(page.getByRole('button', { name: /reduced-motion alternative/ })).toBeVisible()
  await context.close()
})
