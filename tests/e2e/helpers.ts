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

/**
 * Waits until nothing fades, grows or changes colour any more: a contrast measured in the middle of that is the
 * contrast of a moment, and on a busy computer the moment lasts. Scroll-driven animations follow a scroll position
 * and endless ones never finish: neither is awaited. What ends may start something else (a card that appears after
 * the one before it), so two looks in a row have to find nothing.
 */
export async function settled(page: Page) {
  const moving = () =>
    page.evaluate(async () => {
      const running = document
        .getAnimations()
        .filter((animation) => animation.playState === 'running' && animation.timeline === document.timeline && animation.effect?.getComputedTiming().endTime !== Infinity)
      await Promise.all(running.map((animation) => animation.finished.catch(() => undefined)))
      return running.length
    })
  for (let quiet = 0, looks = 0; quiet < 2 && looks < 30; looks++) {
    quiet = (await moving()) === 0 ? quiet + 1 : 0
    await page.waitForTimeout(60)
  }
}

/** A window is never made taller than this for an audit, in pixels. The longest page (all patterns) needs about 9,500. */
const UNFOLD_LIMIT = 16_000

/**
 * Makes the window as tall as the page, and returns the way back.
 *
 * axe decides the colour contrast only of text it can see. What a scrolling area holds below its visible part is
 * left out without a word, so an audit of a page as it loads covers its first screen and nothing else (a button
 * with 4.0 : 1 at the end of the settings page went unnoticed that way). With the window as tall as the page,
 * nothing of the shell is hidden. An area with a height of its own, such as a code block, does not grow with the
 * window: for the time of the audit it shows all it holds. What a demonstration scrolls is part of the
 * demonstration and stays as it is. When it returns, nothing is moving any more (`settled`).
 */
export async function unfold(page: Page): Promise<() => Promise<void>> {
  const before = page.viewportSize()
  // A window Playwright did not open itself (Electron) has no size it knows: `setViewportSize` first gives it one.
  if (!before) throw new Error('unfold: the size of the window is not known')
  /** The most that a scrolling area of the shell still hides below its visible part, in pixels. */
  const hidden = () =>
    page.evaluate(() => {
      let most = 0
      for (const element of document.querySelectorAll<HTMLElement>('*')) {
        const below = element.scrollHeight - element.clientHeight
        if (below <= 1 || element.closest('[data-demo-root]')) continue
        if (/(auto|scroll)/.test(getComputedStyle(element).overflowY)) most = Math.max(most, below)
      }
      return most
    })
  let changed = false
  let last = -1
  for (let round = 0; round < 12; round++) {
    const below = await hidden()
    if (below <= 1) break
    if (below !== last) {
      last = below
      const size = page.viewportSize() ?? before
      if (size.height >= UNFOLD_LIMIT) break
      await page.setViewportSize({ width: size.width, height: Math.min(size.height + below, UNFOLD_LIMIT) })
    } else {
      // A taller window changed nothing: the area has a height of its own.
      const opened = await page.evaluate(() => {
        let count = 0
        for (const element of document.querySelectorAll<HTMLElement>('*')) {
          if (element.scrollHeight - element.clientHeight <= 1 || element.closest('[data-demo-root]')) continue
          if (!/(auto|scroll)/.test(getComputedStyle(element).overflowY) || element.dataset.unfolded !== undefined) continue
          element.dataset.unfolded = element.getAttribute('style') ?? ''
          element.style.maxHeight = 'none'
          element.style.height = 'auto'
          element.style.overflowY = 'visible'
          count++
        }
        return count
      })
      if (!opened) break
      last = -1
    }
    changed = true
    // What comes into view may be drawn only now: cards and previews are mounted when they are near the window.
    await page.waitForTimeout(100)
  }
  if (changed) await page.waitForLoadState('networkidle')
  await settled(page)
  return async () => {
    await page.evaluate(() => {
      for (const element of document.querySelectorAll<HTMLElement>('[data-unfolded]')) {
        const style = element.dataset.unfolded
        if (style) element.setAttribute('style', style)
        else element.removeAttribute('style')
        delete element.dataset.unfolded
      }
    })
    if (changed) await page.setViewportSize(before)
  }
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

/**
 * Walks with Tab from the start of an area until the focus leaves it (in a dialog: until it comes round again), and
 * looks at every stop: it has to be on the screen, it must not be hidden from assistive technology, and it has to look
 * different with the focus than without. The last is measured, not read from the styles: one picture with the focus,
 * one without it (the caret of a text field is in neither, so a field needs a mark of its own, and neither is the
 * tooltip that a button opens when it gets the focus). A class that names an outline proves nothing; ten controls had
 * one that was never drawn.
 */
export async function walkWithTab(page: Page, within: string, { limit = 60, pause = 260, key = 'Tab', dialog = false } = {}) {
  await page.addStyleTag({ content: '[data-radix-popper-content-wrapper]:has([role="tooltip"]) { visibility: hidden !important }' })
  await page.evaluate(
    ([selector, inside]) => {
      const area = document.querySelector(selector)!
      const mark = document.createElement('span')
      mark.tabIndex = -1
      mark.id = 'walk-start'
      mark.style.cssText = 'position:absolute;width:0;height:0;outline:none'
      // A dialog keeps the focus to itself: the mark has to be in it.
      if (inside) area.prepend(mark)
      else area.parentElement!.insertBefore(mark, area)
      mark.focus({ preventScroll: true })
    },
    [within, dialog] as const,
  )
  const faults: string[] = []
  let stops = 0
  let first: string | null = null
  for (; stops < limit; stops++) {
    await page.keyboard.press(key)
    await page.waitForTimeout(pause)
    const stop = await page.evaluate((selector) => {
      const area = document.querySelector(selector)
      const el = document.activeElement as HTMLElement | null
      if (!el || !area?.contains(el)) return null
      el.dataset.walk ??= String(Math.random())
      const frame = area.getBoundingClientRect()
      // A link that covers its card with a pseudo-element draws its mark around the card.
      const covers = ['::before', '::after'].some((part) => getComputedStyle(el, part).position === 'absolute' && getComputedStyle(el, part).content !== 'none')
      const box = (covers && el.offsetParent ? el.offsetParent : el).getBoundingClientRect()
      const left = Math.max(box.left, frame.left, 0)
      const top = Math.max(box.top, frame.top, 0)
      const right = Math.min(box.right, frame.right, innerWidth)
      const bottom = Math.min(box.bottom, frame.bottom, innerHeight)
      const x = Math.max(0, Math.floor(left - 20))
      const y = Math.max(0, Math.floor(top - 20))
      return {
        id: el.dataset.walk,
        name: `${el.tagName.toLowerCase()}${el.dataset.demo ? ` ${el.dataset.demo}` : ''} «${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 48)}»`,
        hidden: !!el.closest('[aria-hidden="true"], [inert]'),
        seen: right > left && bottom > top,
        clip: { x, y, width: Math.min(innerWidth, Math.ceil(right + 20)) - x, height: Math.min(innerHeight, Math.ceil(bottom + 20)) - y },
      }
    }, within)
    if (!stop || stop.id === first) break
    first ??= stop.id
    if (stop.hidden) faults.push(`${stop.name}: focused although it is hidden from assistive technology`)
    if (!stop.seen) {
      faults.push(`${stop.name}: focused although it is not on the screen`)
      continue
    }
    const focused = await page.screenshot({ clip: stop.clip })
    const place = await page.evaluateHandle(() => {
      const el = document.activeElement as HTMLElement
      document.getElementById('walk-start')!.focus({ preventScroll: true })
      return el
    })
    await page.waitForTimeout(pause)
    if ((await page.screenshot({ clip: stop.clip })).equals(focused)) faults.push(`${stop.name}: nothing shows the focus`)
    const back = await place.evaluate((el) => {
      el.focus({ preventScroll: true })
      return document.activeElement === el
    })
    await place.dispose()
    if (back) continue
    // What held it (a card that is open while it has the focus) has closed: the same way again.
    await page.evaluate(() => document.getElementById('walk-start')!.focus({ preventScroll: true }))
    for (let step = 0; step <= stops; step++) {
      await page.keyboard.press(key)
      await page.waitForTimeout(pause)
    }
  }
  return { faults, stops, trapped: stops >= limit }
}
