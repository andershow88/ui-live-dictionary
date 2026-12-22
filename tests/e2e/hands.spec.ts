import { expect, test, type Page } from '@playwright/test'
import { PATTERN_SLUGS, QUIET, seedSettings, walkWithTab } from './helpers.ts'

/**
 * The demonstrations in the hands of a person: a real mouse, a real finger, a real keyboard. A script proves only that
 * a demonstration works for the script. A strip that captured the pointer with every press took the click away from the
 * days in it, and for months nobody could choose a day with the mouse while every test was green.
 */

/** Opens a pattern to be used by hand, and waits for the demo to stand still. */
async function take(page: Page, slug: string, query = '') {
  await page.goto(`/patterns/${slug}?mode=manual${query}`)
  await expect(page.locator('[data-stage-size="stage"] [data-demo-root]')).toBeVisible()
  await page.waitForTimeout(250)
}

const CONTROLS =
  'button, a[href], input, select, textarea, summary, label, [role="button"], [role="tab"], [role="radio"], [role="checkbox"], [role="switch"], [role="option"], [role="menuitem"], [role="gridcell"], [role="treeitem"]'

/** What the page notes about a press: the control under it, and where its click went. */
interface Press {
  control: HTMLElement | null
  arrived: boolean
  went: string | null
}

test.describe('a press on a control reaches the control', () => {
  test.describe.configure({ timeout: 90_000 })
  test.skip(({ browserName }) => browserName !== 'chromium', 'every control of every pattern: Chromium only')

  for (const slug of PATTERN_SLUGS) {
    test(slug, async ({ page }) => {
      await seedSettings(page, QUIET)
      await take(page, slug)
      await page.evaluate(() => {
        const press: Press = { control: null, arrived: false, went: null }
        ;(window as unknown as { __press: Press }).__press = press
        // Asked at the moment of the click: what the click changes (an icon that is swapped, a row that leaves) comes after.
        window.addEventListener('click', (event) => {
          const target = event.target as HTMLElement
          press.went ??= `${target.tagName.toLowerCase()} ${target.dataset.demo ?? ''}`.trim()
          if (press.control?.contains(target) || (press.control instanceof HTMLLabelElement && press.control.control === target)) press.arrived = true
        }, true)
      })
      /** A control that can be pressed right now, by its place among all controls of the demo; null when it cannot. */
      const place = (index: number) =>
        page.evaluate(([selector, at]) => {
          const root = document.querySelector('[data-stage-size="stage"] [data-demo-root]')!
          const all = [...root.querySelectorAll<HTMLElement>(selector as string)]
          const control = all[at as number]
          if (!control) return { count: all.length, point: null, name: '' }
          const name = `${control.tagName.toLowerCase()} ${control.dataset.demo ?? ''} «${(control.getAttribute('aria-label') ?? control.textContent ?? '').trim().slice(0, 40)}»`
          const off = control.matches(':disabled, [aria-disabled="true"]') || !!control.closest('[inert]') || (control instanceof HTMLLabelElement && !control.control)
          control.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          const box = control.getBoundingClientRect()
          const point = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
          const hit = document.elementFromPoint(point.x, point.y)
          const free = !off && box.width > 0 && !!hit && control.contains(hit) && hit.closest(selector as string) === control
          Object.assign((window as unknown as { __press: Press }).__press, { control, arrived: false, went: null })
          return { count: all.length, point: free ? point : null, name }
        }, [CONTROLS, index] as const)
      /** The same once it stands still under the mouse: what opens, slides or spreads is waited for, as a person does. */
      const steady = async (index: number) => {
        let last = await place(index)
        for (let look = 0; look < 12 && last.point; look++) {
          await page.mouse.move(last.point.x, last.point.y)
          await page.waitForTimeout(90)
          const next = await place(index)
          if (next.point && Math.hypot(next.point.x - last.point.x, next.point.y - last.point.y) < 0.5 && look > 0) return next
          last = next
        }
        return last
      }
      const lost: string[] = []
      let pressed = 0
      const { count } = await place(0)
      for (let index = 0; index < Math.min(count, 24); index++) {
        let target = await steady(index)
        if (!target.point) {
          // What was pressed before has opened something over it, or has closed what it was in: from the start again.
          await page.getByRole('button', { name: /^Reset demonstration/ }).click()
          await expect(page.locator('[data-stage-size="stage"] [data-demo-root]')).toBeVisible()
          await page.waitForTimeout(200)
          target = await steady(index)
          if (!target.point) continue
        }
        await page.mouse.down()
        await page.mouse.up()
        pressed += 1
        const lostTo = await page.evaluate(() => {
          const { control, arrived, went } = (window as unknown as { __press: Press }).__press
          // A control that already acts on the press may be gone by the time of the click.
          return arrived || !control!.isConnected ? null : went ? `its click went to ${went}` : 'no click at all'
        })
        if (lostTo) lost.push(`${target.name}: ${lostTo}`)
      }
      expect(lost).toEqual([])
      test.info().annotations.push({ type: 'pressed', description: `${pressed} of ${count}` })
    })
  }
})

/* ——— What is dragged ——— */

interface Point {
  x: number
  y: number
}

/** A point of an element on the screen; the middle unless it is named. */
async function at(page: Page, selector: string, fx = 0.5, fy = 0.5): Promise<Point> {
  const box = await demoOf(page).locator(selector).first().boundingBox()
  if (!box) throw new Error(`${selector} is not on the screen`)
  return { x: box.x + box.width * fx, y: box.y + box.height * fy }
}

const demoOf = (page: Page) => page.locator('[data-stage-size="stage"] [data-demo-root]')

/** Presses, moves in the small steps of a hand, rests a moment (no flick) and lets go. */
async function drag(page: Page, from: Point, to: Point, { button = 'left', rest = 140 }: { button?: 'left' | 'right'; rest?: number } = {}) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down({ button })
  for (let step = 1; step <= 16; step++) {
    await page.mouse.move(from.x + ((to.x - from.x) * step) / 16, from.y + ((to.y - from.y) * step) / 16)
    await page.waitForTimeout(12)
  }
  await page.waitForTimeout(rest)
  await page.mouse.up({ button })
}

const by = (point: Point, x: number, y: number): Point => ({ x: point.x + x, y: point.y + y })

/** One thing that is dragged: where it is taken, where it goes, and what has changed afterwards. */
interface Drag {
  slug: string
  /** Brings the demo into the state in which there is something to drag. */
  before?: (page: Page) => Promise<void>
  from: (page: Page) => Promise<Point>
  to: (page: Page, from: Point) => Promise<Point> | Point
  /** What the demo shows about it, read before and after. */
  reads: (page: Page) => Promise<unknown>
  /** What a press on something inside the dragged area has to do once the drag is over. */
  after?: (page: Page) => Promise<void>
}

const text = (page: Page, selector: string) => demoOf(page).locator(selector).first().innerText()
const value = async (page: Page, selector: string) => Number(await demoOf(page).locator(selector).first().getAttribute('aria-valuenow'))
const press = (page: Page, selector: string) => demoOf(page).locator(selector).first().click()

const DRAGS: Drag[] = [
  {
    slug: 'bottom-sheet',
    from: (page) => at(page, '[data-demo="handle"]'),
    to: (_, from) => by(from, 0, -170),
    reads: (page) => demoOf(page).locator('[data-demo="sheet"]').getAttribute('data-detent'),
    after: async (page) => {
      const sheet = demoOf(page).locator('[data-demo="sheet"]')
      const before = await sheet.getAttribute('data-detent')
      await page.waitForTimeout(500)
      await press(page, '[data-demo="handle"]')
      await expect(sheet).not.toHaveAttribute('data-detent', before!)
    },
  },
  {
    slug: 'week-strip',
    from: (page) => at(page, '[data-demo="week"] button', 0.5, 0.5),
    to: (_, from) => by(from, 260, 0),
    reads: (page) => demoOf(page).locator('[data-demo="week"] button').first().getAttribute('data-day'),
    after: async (page) => {
      await page.waitForTimeout(600)
      const day = demoOf(page).locator('[data-demo="week"] button').nth(4)
      await day.click()
      await expect(day.locator('xpath=ancestor-or-self::*[@role="gridcell"]')).toHaveAttribute('aria-selected', 'true')
    },
  },
  {
    slug: 'cover-flow',
    from: (page) => at(page, '[data-demo="carousel"]'),
    to: (_, from) => by(from, -190, 0),
    reads: (page) => text(page, '[data-demo="title"]'),
    after: async (page) => {
      await page.waitForTimeout(900)
      const before = await text(page, '[data-demo="title"]')
      // The cover behind the one in front is pressed where it can be seen; the drag has gone right, so it is on the left.
      const carousel = await demoOf(page).locator('[data-demo="carousel"]').boundingBox()
      await page.mouse.click(carousel!.x + carousel!.width * 0.32, carousel!.y + carousel!.height / 2)
      await expect(demoOf(page).locator('[data-demo="title"]')).not.toHaveText(before)
    },
  },
  {
    slug: 'snap-carousel',
    from: (page) => at(page, '[data-demo="scroller"]', 0.7),
    to: (_, from) => by(from, -260, 0),
    reads: (page) => demoOf(page).locator('[data-demo="scroller"]').evaluate((el) => Math.round(el.scrollLeft / 20)),
    after: (page) => press(page, '[data-demo="next"]'),
  },
  {
    slug: 'swipe-actions',
    from: (page) => at(page, '[data-demo="row-2"]', 0.8),
    to: (_, from) => by(from, -170, 0),
    reads: (page) => demoOf(page).locator('[data-demo="archive-2"]').isVisible(),
    after: async (page) => {
      await page.waitForTimeout(500)
      await press(page, '[data-demo="archive-2"]')
      await expect(demoOf(page).locator('[data-demo="row-2"]')).toHaveCount(0)
      await press(page, '[data-demo="undo"]')
      await expect(demoOf(page).locator('[data-demo="row-2"]')).toHaveCount(1)
    },
  },
  {
    slug: 'toast-stack',
    before: async (page) => {
      await press(page, '[data-demo="action-save"]')
      await page.waitForTimeout(600)
    },
    from: (page) => at(page, '[data-demo="toast"]', 0.4),
    to: (_, from) => by(from, 210, 0),
    reads: async (page) => {
      await page.waitForTimeout(500)
      return demoOf(page).locator('[data-demo="toast"]').count()
    },
    after: async (page) => {
      await press(page, '[data-demo="action-save"]')
      await page.waitForTimeout(600)
      await press(page, '[data-demo="close"]')
      await expect(demoOf(page).locator('[data-demo="toast"]')).toHaveCount(0)
    },
  },
  {
    slug: 'drag-lift',
    from: (page) => at(page, '[data-demo="item-checkout"]', 0.4),
    to: (page) => at(page, '[data-demo="item-audit"]', 0.4),
    reads: (page) => demoOf(page).locator('[data-demo="list"] [data-demo^="item-"]').evaluateAll((items) => items.map((item) => (item as HTMLElement).dataset.demo).join()),
  },
  {
    slug: 'range-slider',
    from: (page) => at(page, '[data-demo="thumb-max"]'),
    to: (_, from) => by(from, -90, 0),
    reads: (page) => value(page, '[data-demo="thumb-max"]'),
    after: async (page) => {
      const before = await value(page, '[data-demo="thumb-min"]')
      const track = (await demoOf(page).locator('[data-demo="track"]').boundingBox())!
      await page.mouse.click(track.x + 3, track.y + track.height / 2)
      await expect.poll(() => value(page, '[data-demo="thumb-min"]')).toBeLessThan(before)
    },
  },
  {
    slug: 'resizable-panels',
    from: (page) => at(page, '[data-demo="sep-left"]'),
    to: (_, from) => by(from, 60, 0),
    reads: (page) => value(page, '[data-demo="sep-left"]'),
  },
  {
    slug: 'pull-to-refresh',
    from: (page) => at(page, '[data-demo="scroller"]', 0.5, 0.2),
    to: (_, from) => by(from, 0, 230),
    reads: async (page) => {
      await page.waitForTimeout(2600)
      return demoOf(page).locator('[data-demo="row-fresh"]').count()
    },
  },
  {
    slug: 'rubber-band-overscroll',
    from: (page) => at(page, '[data-demo="scroller"]', 0.5, 0.7),
    to: (_, from) => by(from, 0, -170),
    reads: (page) => demoOf(page).locator('[data-demo="content"]').evaluate((el) => Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).m42)),
  },
  {
    slug: 'velocity-tilt',
    from: (page) => at(page, '[data-demo="card"]'),
    to: (page) => at(page, '[data-demo="lane-3"]', 0.5, 0.6),
    reads: async (page) => Math.round((await at(page, '[data-demo="card"]')).x / 20),
  },
  {
    slug: 'container-query-card',
    from: (page) => at(page, '[data-demo="handle"]'),
    to: (_, from) => by(from, -180, 0),
    reads: (page) => text(page, '[data-demo="width"]'),
  },
  {
    slug: 'law-of-proximity',
    from: (page) => at(page, '[data-demo="thumb"]'),
    to: async (page) => at(page, '[data-demo="track"]', 0.05),
    reads: (page) => text(page, '[data-demo="readout"]'),
  },
  {
    slug: 'breadcrumbs',
    from: (page) => at(page, '[data-demo="handle"]'),
    to: (_, from) => by(from, -220, 0),
    reads: (page) => value(page, '[data-demo="handle"]'),
    after: async (page) => {
      await press(page, '[data-demo="ellipsis"]')
      await expect(demoOf(page).locator('[data-demo="hidden-list"]')).toBeVisible()
    },
  },
  {
    slug: 'file-dropzone',
    from: (page) => at(page, '[data-demo="tray"] [data-demo^="file-"]'),
    to: (page) => at(page, '[data-demo="zone"]'),
    reads: (page) => demoOf(page).locator('[data-demo="list"] [data-demo^="row-"]').count(),
  },
]

test.describe('what is dragged follows the hand', () => {
  for (const { slug, before, from, to, reads, after } of DRAGS) {
    test(slug, async ({ page }) => {
      await seedSettings(page, QUIET)
      await take(page, slug)
      await before?.(page)
      const start = await from(page)
      const target = await to(page, start)
      const first = await reads(page)
      // The other mouse button opens a menu of the system, which keeps the release to itself: it must not take hold.
      await drag(page, start, target, { button: 'right', rest: 0 })
      expect(await reads(page), 'the right mouse button drags nothing').toEqual(first)
      if (before) await before(page)
      await drag(page, await from(page), target)
      await expect.poll(() => reads(page), 'the drag changes what it is for').not.toEqual(first)
      await after?.(page)
    })
  }
})

test('live-cursors: the session ends when the pointer has left, also after a click, and goes on for the keyboard', async ({ page }) => {
  await seedSettings(page, QUIET)
  await take(page, 'live-cursors')
  const demo = page.locator('[data-stage-size="stage"] [data-demo-root]')
  const board = demo.locator('[data-demo="board"]')
  const there = () => demo.locator('[data-demo^="avatar-"]').evaluateAll((all) => all.filter((avatar) => !avatar.getAttribute('aria-label')!.endsWith('not editing')).length)
  await board.click({ position: { x: 40, y: 40 } })
  await expect.poll(there).toBeGreaterThan(0)
  await page.mouse.move(4, 4)
  await expect.poll(there, { timeout: 15_000 }).toBe(0)
  // With the keyboard there is nothing that could leave: it goes on while the board has the focus.
  await page.locator('h1').first().click()
  await expect(async () => {
    await page.keyboard.press('Tab')
    await expect(board).toBeFocused({ timeout: 100 })
  }).toPass({ intervals: [20] })
  await expect.poll(there).toBeGreaterThan(0)
  // A mouse that is moved across it and away ends nothing: somebody with a keyboard is still there.
  const box = (await board.boundingBox())!
  await page.mouse.move(box.x + 60, box.y + 60, { steps: 3 })
  await page.mouse.move(4, 4, { steps: 3 })
  await page.waitForTimeout(5000)
  await expect(board).toBeFocused()
  expect(await there()).toBeGreaterThan(0)
})

/* ——— The keyboard ——— */

test.describe('the Tab key walks through a demonstration and shows where it is', () => {
  test.describe.configure({ timeout: 90_000 })
  test.skip(({ browserName }) => browserName !== 'chromium', 'every stop of every pattern: Chromium only (WebKit walks with Alt+Tab)')

  for (const slug of PATTERN_SLUGS) {
    test(slug, async ({ page }) => {
      await seedSettings(page, QUIET)
      await take(page, slug)
      const { faults, stops, trapped } = await walkWithTab(page, '[data-stage-size="stage"] [data-demo-root]')
      expect(faults).toEqual([])
      expect(trapped, 'the focus gets out of the demo again').toBe(false)
      test.info().annotations.push({ type: 'pressed', description: `${stops} of ${stops}` })
    })
  }
})
