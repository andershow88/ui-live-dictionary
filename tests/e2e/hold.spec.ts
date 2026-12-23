import { expect, test, type Locator, type Page } from '@playwright/test'
import { LIBRARY_KEY, seedSettings, trackErrors } from './helpers.ts'

/**
 * Hold to confirm, on every delete of the application that asks before it deletes: held to the end, it deletes
 * without a dialog; clicked, it asks as it always has; let go in between, nothing happens. With a real mouse and a
 * real keyboard: a press is held for as long as a person would hold it.
 *
 * (The button that removes the own API key is held in the same way. It only exists when a key was saved, which the
 * test mode of the server never allows: its tests are src/features/assistant/AiSettings.test.tsx.)
 */
const PERMANENT = 1500
const UNDOABLE = 900

/** Presses the mouse on a control and keeps it there. */
async function press(page: Page, control: Locator) {
  await control.scrollIntoViewIfNeeded()
  const box = (await control.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
}
async function hold(page: Page, control: Locator, ms: number) {
  await press(page, control)
  await page.waitForTimeout(ms)
  await page.mouse.up()
}
/**
 * Holds a control and lets go at the very moment its hold has run its action (or the control has gone with what it
 * deleted): the release then meets whatever is still on the screen, a menu that fades out for example. The page
 * itself says when that moment is: a test that waits for a time it has worked out lets go too early on a busy
 * machine, where a hold takes longer than its time (a frame that hangs counts for a tenth of a second at most).
 * Answers how long the control was held, in ms, by the page's own clock.
 */
async function holdToTheEnd(page: Page, control: Locator) {
  await control.evaluate((element) => {
    ;(window as unknown as { __ran: Promise<number> }).__ran = new Promise<number>((resolve) => {
      let began = 0
      const look = () => {
        const phase = element.getAttribute('data-hold')
        if (phase === 'holding') began ||= performance.now()
        if (phase === 'done' || !element.isConnected) resolve(performance.now() - began)
      }
      new MutationObserver(look).observe(document.body, { attributes: true, attributeFilter: ['data-hold'], childList: true, subtree: true })
    })
  })
  await press(page, control)
  const took = await page.evaluate(() => (window as unknown as { __ran: Promise<number> }).__ran)
  await page.mouse.up()
  return took
}
/**
 * Every state the hold of a control goes through from now on, in order and with the page's own time, whether or not
 * a test was looking at that moment (a state can be over within a frame).
 */
async function states(page: Page, control: Locator) {
  await control.evaluate((element) => {
    const seen: Array<{ state: string; at: number }> = [{ state: element.getAttribute('data-hold') ?? '', at: performance.now() }]
    ;(window as unknown as { __states: typeof seen }).__states = seen
    new MutationObserver(() => {
      const state = element.getAttribute('data-hold') ?? ''
      if (state !== seen.at(-1)!.state) seen.push({ state, at: performance.now() })
    }).observe(element, { attributes: true, attributeFilter: ['data-hold'] })
  })
  return () => page.evaluate(() => (window as unknown as { __states: Array<{ state: string; at: number }> }).__states)
}
const asked = (page: Page) => page.getByRole('alertdialog')
const earlyNote = (page: Page) => page.getByRole('tooltip').filter({ hasText: 'Released early: nothing has changed' })
/**
 * The pointer comes, presses at once and lets go early, with the hint open: the hint appears while the button is
 * held, 0.45 s after the pointer. How long the button was held is taken from the events the page heard: a machine
 * that needs a second more than that to send the release is too busy to let go early, and the test says so.
 */
async function letGoWithTheHintOpen(page: Page, control: Locator) {
  await page.evaluate(() => {
    const times = { down: 0, up: 0 }
    ;(window as unknown as { __early: typeof times }).__early = times
    window.addEventListener('pointerdown', (event) => (times.down = event.timeStamp), { once: true, capture: true })
    window.addEventListener('pointerup', (event) => (times.up = event.timeStamp), { once: true, capture: true })
  })
  await press(page, control)
  await expect(page.getByRole('tooltip').filter({ hasText: 'Hold to delete at once. A click asks first.' })).toBeVisible()
  await page.mouse.up()
  const held = await page.evaluate(() => {
    const times = (window as unknown as { __early: { down: number; up: number } }).__early
    return times.up - times.down
  })
  // Later than a click, and long before the end.
  expect(held, `the button was let go after ${Math.round(held)} ms`).toBeGreaterThan(350)
  expect(held, `the button was let go after ${Math.round(held)} ms: this machine is too busy to let go early`).toBeLessThan(PERMANENT - 100)
}
/** What ends a hold from outside the control, each as the page hears of it. */
const ENDS: Array<[name: string, end: (page: Page) => Promise<unknown>]> = [
  ['Escape', (page) => page.keyboard.press('Escape')],
  ['the window is left', (page) => page.evaluate(() => void window.dispatchEvent(new Event('blur')))],
  [
    'the page is hidden',
    (page) =>
      page.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
        document.dispatchEvent(new Event('visibilitychange'))
        // Shown again: whatever else listens hears of that, too.
        Reflect.deleteProperty(document, 'hidden')
        document.dispatchEvent(new Event('visibilitychange'))
      }),
  ],
]
const favorites = (page: Page) => page.evaluate((key) => Object.keys((JSON.parse(localStorage.getItem(key) ?? '{"state":{"favorites":{}}}') as { state: { favorites: object } }).state.favorites).length, LIBRARY_KEY)
/**
 * Notes in the page when each press of the pointer began and ended, and the moment the favourites went. "Not a moment
 * before the bar is full" is a statement about a moment: a test that waits and then looks is as late as the machine
 * is busy. It asks for no frames of its own. A page that draws all the time hands a hold its first frame at once; a
 * page at rest, as a person finds it, can hand it one that began before the press.
 */
async function stopwatch(page: Page) {
  await page.evaluate((key) => {
    const watch = { presses: [] as number[], releases: [] as number[], gone: 0 }
    ;(window as unknown as { __watch: typeof watch }).__watch = watch
    window.addEventListener('pointerdown', (event) => watch.presses.push(event.timeStamp), true)
    window.addEventListener('pointerup', (event) => watch.releases.push(event.timeStamp), true)
    // Whatever the page does to its storage, it is asked right afterwards whether the favourites are still there.
    const look = () => {
      if (watch.gone) return
      const stored = JSON.parse(localStorage.getItem(key) ?? '{}') as { state?: { favorites?: object } }
      if (Object.keys(stored.state?.favorites ?? {}).length === 0) watch.gone = performance.now()
    }
    const storage = Storage.prototype as unknown as Record<string, (...values: string[]) => void>
    for (const name of ['setItem', 'removeItem', 'clear']) {
      const original = storage[name]
      storage[name] = function (this: Storage, ...values: string[]) {
        original.apply(this, values)
        look()
      }
    }
  }, LIBRARY_KEY)
  return () => page.evaluate(() => (window as unknown as { __watch: { presses: number[]; releases: number[]; gone: number } }).__watch)
}

/** A library with something in it, once: what a test deletes stays deleted when the page is loaded again. */
async function library(page: Page, state: Record<string, unknown>) {
  await page.addInitScript(
    ([key, stored]) => {
      if (sessionStorage.getItem('seeded')) return
      sessionStorage.setItem('seeded', '1')
      localStorage.setItem(key, stored)
    },
    [LIBRARY_KEY, JSON.stringify({ state, version: 1 })] as const,
  )
}
const COLLECTION = { id: 'forms', name: 'Forms', slugs: ['tooltip'], createdAt: 1766000000000, updatedAt: 1766000000000 }

test.describe('the button that deletes all personal data', () => {
  test.beforeEach(async ({ page }) => {
    await seedSettings(page, { previewAutoplay: 'off' })
    await library(page, { favorites: { tooltip: 1766000000000 }, recent: [{ slug: 'tooltip', at: 1766000000000 }] })
    await page.goto('/settings')
  })
  const button = (page: Page) => page.getByRole('button', { name: 'Delete…' })

  test('held to the end deletes, without a dialog', async ({ page }) => {
    const errors = trackErrors(page)
    const watch = await stopwatch(page)
    const seen = await states(page, button(page))
    await press(page, button(page))
    await page.waitForTimeout(PERMANENT / 2)
    // Half way there nothing has happened yet.
    expect(await favorites(page)).toBe(1)
    await expect(button(page)).toHaveAttribute('data-hold', 'holding')
    // It runs while the button is still held…
    await expect.poll(() => favorites(page)).toBe(0)
    await expect.poll(async () => (await watch()).gone).toBeGreaterThan(0)
    const { presses, gone } = await watch()
    // …and not before the bar is full, counted from the press to the moment the data went. (The 3 ms are for the
    // clocks: the time of an event and the time a page reads are as coarse as a millisecond in some browsers. Later
    // it may be: the hold ends with a frame, and a frame that hangs counts for 0.1 s at most. What this bound
    // notices is a hold that is clearly short. From the press to the write a page takes 1 to 23 ms longer than the
    // hold on this machine, so a hold that ends a few milliseconds early passes here: that no time from before the
    // press counts, and that a hold does not end a millisecond before its time, is held by the unit tests, which
    // hand out the frames themselves.)
    expect(gone - presses[0]).toBeGreaterThanOrEqual(PERMANENT - 3)
    expect(gone - presses[0]).toBeLessThan(PERMANENT * 2)
    await page.mouse.up()
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'Personal data deleted' })).toBeVisible()
    await expect(asked(page)).toHaveCount(0)
    await expect(button(page)).toHaveAttribute('data-hold', 'idle')
    // The bar filled, stayed full for a moment once the action had run, and is empty again.
    const way = await seen()
    expect(way.map((entry) => entry.state)).toEqual(['idle', 'holding', 'done', 'idle'])
    expect(way[3].at - way[2].at).toBeGreaterThan(300)
    expect(errors).toEqual([])
  })

  test('clicked asks first, as it always has', async ({ page }) => {
    await button(page).click()
    await expect(asked(page)).toContainText('Delete all personal data?')
    expect(await favorites(page)).toBe(1)
    await asked(page).getByRole('button', { name: 'Delete everything' }).click()
    await expect.poll(() => favorites(page)).toBe(0)
  })

  test('let go in between does nothing, and says so at the button without covering it', async ({ page }) => {
    await hold(page, button(page), 700)
    const note = earlyNote(page)
    await expect(note).toBeVisible()
    await expect(note).toContainText('Hold until the bar is full, or click briefly to be asked first.')
    await expect(asked(page)).toHaveCount(0)
    expect(await favorites(page)).toBe(1)
    // The note stands beside the button: it can be pressed again at once. (A new bubble is kept above the page until
    // its place is worked out. It is measured once it stands in the page, and its width says that it was the bubble
    // as it shows that was measured.)
    await expect.poll(async () => (await note.boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(0)
    const [at, over] = [(await button(page).boundingBox())!, (await note.boundingBox())!]
    expect(over.width).toBeGreaterThan(100)
    expect(over.y + over.height <= at.y || over.y >= at.y + at.height || over.x + over.width <= at.x || over.x >= at.x + at.width).toBe(true)
    // The bar runs back to nothing.
    await expect(button(page)).toHaveAttribute('data-hold', 'idle')
    await expect(button(page).locator('[data-hold-fill]')).toHaveAttribute('style', /inset\(0(px)? 100% 0(px)? 0(px)?\)/)
    await holdToTheEnd(page, button(page))
    expect(await favorites(page)).toBe(0)
  })

  test('its note never lies over it, not for a moment: whoever presses again at once presses the button', async ({ page }) => {
    // What the page finds under the pointer at the moment it comes up, once the application has dealt with the release
    // (its listener stands at the root of the page, and this one comes after it): the note is there by then. A note
    // that took the place of the hint inside the same bubble would lie where the shorter text stood, over the button,
    // until the next frame moved it.
    await page.evaluate(() => {
      const seen = { note: false, pressed: 'nothing was noted' }
      ;(window as unknown as { __under: typeof seen }).__under = seen
      window.addEventListener(
        'pointerup',
        (event) => {
          seen.note = [...document.querySelectorAll('[role="tooltip"]')].some((bubble) => bubble.textContent?.includes('Released early'))
          const under = document.elementFromPoint(event.clientX, event.clientY)
          seen.pressed = under?.closest('[data-hold]') ? 'the button' : under ? `<${under.tagName.toLowerCase()}> outside the button` : 'nothing'
        },
        { once: true },
      )
    })
    await letGoWithTheHintOpen(page, button(page))
    const seen = await page.evaluate(() => (window as unknown as { __under: { note: boolean; pressed: string } }).__under)
    await expect(earlyNote(page)).toBeVisible()
    expect(seen.note, 'the note is there once the release is dealt with (if it no longer is, this test has nothing left to say)').toBe(true)
    expect(seen.pressed, 'what a press meets at that moment').toBe('the button')
    await expect(asked(page)).toHaveCount(0)
    expect(await favorites(page)).toBe(1)
  })

  test('its note keeps its words until it is gone: on its way out it does not turn into the hint', async ({ page }) => {
    // Everything a bubble at the button says from the release on, and whether it is on its way out, change by change:
    // what is written down does not depend on which frames the page was given.
    await page.evaluate(() => {
      const said: Array<{ words: string; state: string }> = []
      ;(window as unknown as { __said: typeof said }).__said = said
      const look = () => {
        for (const bubble of document.querySelectorAll('[role="tooltip"]')) {
          const now = { words: bubble.textContent ?? '', state: bubble.getAttribute('data-state') ?? '' }
          if (now.words !== said.at(-1)?.words || now.state !== said.at(-1)?.state) said.push(now)
        }
      }
      window.addEventListener(
        'pointerup',
        () => {
          look()
          new MutationObserver(look).observe(document.body, { attributes: true, attributeFilter: ['data-state'], childList: true, characterData: true, subtree: true })
        },
        { once: true },
      )
    })
    // The hint is open when the button is let go, and the note takes over.
    await letGoWithTheHintOpen(page, button(page))
    await expect(earlyNote(page)).toBeVisible()
    // The pointer goes away (step by step, as a hand moves it): what is left is the note, for its own time.
    await page.mouse.move(60, 60, { steps: 6 })
    await expect(earlyNote(page)).toBeVisible()
    await expect(page.getByRole('tooltip')).toHaveCount(0, { timeout: 8000 })
    const said = await page.evaluate(() => (window as unknown as { __said: Array<{ words: string; state: string }> }).__said)
    // Nothing but the note from the release on…
    expect(said.filter((entry) => !entry.words.includes('Released early: nothing has changed'))).toEqual([])
    // …and it went as every bubble goes, with its own words: it was on its way out before it was gone.
    expect(said.at(-1)?.state).toBe('closed')
    expect(await favorites(page)).toBe(1)
  })

  test('is given up when the pointer leaves it, and never starts for the other mouse button', async ({ page }) => {
    await press(page, button(page))
    await page.waitForTimeout(600)
    await page.mouse.move(60, 60, { steps: 4 })
    await page.waitForTimeout(PERMANENT)
    await page.mouse.up()
    await expect(button(page)).toHaveAttribute('data-hold', 'idle')
    expect(await favorites(page)).toBe(1)
    const box = (await button(page).boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down({ button: 'right' })
    await page.waitForTimeout(PERMANENT + 200)
    await expect(button(page)).toHaveAttribute('data-hold', 'idle')
    await page.mouse.up({ button: 'right' })
    expect(await favorites(page)).toBe(1)
    await expect(asked(page)).toHaveCount(0)
  })

  test('is no hold when the system answers the press with its own menu: Control and a click on a Mac', async ({ page }) => {
    test.skip(process.platform !== 'darwin', 'Control and a click call up the menu of the system on a Mac only: elsewhere it is a click like any other')
    await page.evaluate(() => {
      const menus: boolean[] = []
      ;(window as unknown as { __menus: boolean[] }).__menus = menus
      // Whether something kept the menu away, noted after everything on the page has heard of it.
      window.addEventListener('contextmenu', (event) => menus.push(event.defaultPrevented))
    })
    await page.keyboard.down('Control')
    await press(page, button(page))
    // The menu is the answer to that press, and nothing is held: not for a moment, and not for longer than a delete takes.
    await page.waitForTimeout(150)
    await expect(button(page)).not.toHaveAttribute('data-hold', 'holding')
    await page.waitForTimeout(PERMANENT + 300)
    await expect(button(page)).toHaveAttribute('data-hold', 'idle')
    expect(await favorites(page)).toBe(1)
    await page.mouse.up()
    await page.keyboard.up('Control')
    await page.waitForTimeout(300)
    // Nothing follows it: no question, and no note about a hold that was let go.
    await expect(asked(page)).toHaveCount(0)
    await expect(earlyNote(page)).toHaveCount(0)
    expect(await favorites(page)).toBe(1)
    // The menu was the person's to have: nothing kept it away.
    expect(await page.evaluate(() => (window as unknown as { __menus: boolean[] }).__menus)).toEqual([false])
  })

  test('ends with Escape, when the window is left and when the page is hidden: nothing is deleted, and nothing follows the release', async ({ page }) => {
    for (const [name, end] of ENDS) {
      await press(page, button(page))
      await page.waitForTimeout(600)
      await expect(button(page), name).toHaveAttribute('data-hold', 'holding')
      await end(page)
      await expect(button(page), name).not.toHaveAttribute('data-hold', 'holding')
      // The mouse button stays down for longer than a hold takes, and comes up on the button.
      await page.waitForTimeout(PERMANENT)
      await page.mouse.up()
      await expect(button(page), name).toHaveAttribute('data-hold', 'idle')
      expect(await favorites(page), name).toBe(1)
      await expect(asked(page), name).toHaveCount(0)
      await expect(earlyNote(page), name).toHaveCount(0)
    }
    // The button works as ever afterwards.
    await button(page).click()
    await expect(asked(page)).toBeVisible()
    expect(await favorites(page)).toBe(1)
  })

  test('starts from nothing when it is pressed again while the bar still runs back', async ({ page }) => {
    const watch = await stopwatch(page)
    const seen = await states(page, button(page))
    // The frames the page is given, and the moment it is handed each press, noted for this test alone: how far a bar
    // has come is a matter of the frames it had (it counts from the moment the press is handed over, frame by frame,
    // and a frame counts for a tenth of a second at most: FRAME in src/components/ui/hold.tsx). Nothing is lost by
    // asking for frames here: the press that is timed below comes while the bar runs back, and frames run then anyway.
    await page.evaluate(() => {
      const noted = { frames: [] as number[], handed: [] as number[], on: true }
      ;(window as unknown as { __noted: typeof noted }).__noted = noted
      window.addEventListener('pointerdown', () => noted.handed.push(performance.now()), true)
      const tick = (at: number) => {
        if (!noted.on) return
        noted.frames.push(at)
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    /** Where the list of states stands when the try that counts begins: the control is at rest. */
    let from = 0
    for (let attempt = 1; ; attempt++) {
      from = (await seen()).length - 1
      // Four fifths of the way, let go, and pressed again at once: most of the bar is still showing, and takes 0.36 s
      // to run back from there. The pointer stays where it is, so the second press is one message to the browser, and
      // can come within the frame of the release.
      await press(page, button(page))
      await page.waitForTimeout(1200)
      await page.mouse.up()
      await page.mouse.down()
      const { presses, releases } = await watch()
      const [pressed, released] = [presses.at(-2)!, releases.at(-1)!]
      const held = released - pressed
      expect(held, `the button was let go after ${Math.round(held)} ms: this machine is too busy to let go early`).toBeLessThan(PERMANENT - 100)
      // Whether the try counts is a matter of what went in: the times of the events and the frames the page had.
      //
      //   filled  the least the bar had of the first press: the frames between the moment the page was handed the
      //           press and the release, a tenth of a second each at most, and without the last of them (it may
      //           have run after the release was handed over, and then it ran the bar back)
      //   since   the most the bar can have run back when the page was handed the second press: the time since the
      //           last of those frames (the way back counts on from the frame before the release)
      const { filled, since } = await page.evaluate((to) => {
        const noted = (window as unknown as { __noted: { frames: number[]; handed: number[] } }).__noted
        const [from, again] = [noted.handed.at(-2)!, noted.handed.at(-1)!]
        const counted = noted.frames.filter((at) => at > from && at <= to).slice(0, -1)
        return {
          filled: counted.reduce((sum, at, index) => sum + Math.min(100, at - (index ? counted[index - 1] : from)), 0),
          since: again - (counted.at(-1) ?? from),
        }
      }, released)
      // A bar fills in 1.5 s and runs back in 0.45 s: it is on its way back for 0.3 times as long as it was filled.
      // The second press has to come while a tenth of a second of that way is still left: then more than a fifth of
      // the bar is still there, and a head start would be seen. On a machine that is too busy for that the bar has
      // run back when the press comes: such a try says nothing about a head start, and is sent again.
      const back = filled * 0.3
      if (since < back - 100) break
      const why = `the page was handed the second press ${Math.round(since)} ms after the last frame of the first, and the bar was on its way back for ${Math.round(back)} ms`
      test.info().annotations.push({ type: 'a try was thrown away', description: why })
      expect(attempt, `${why}, on ${attempt} tries in a row: this machine is too busy to press again while the bar runs back`).toBeLessThan(4)
      // The press that came too late is given up (Escape ends a hold, and nothing follows its release).
      await page.keyboard.press('Escape')
      await page.mouse.up()
      await expect(button(page)).toHaveAttribute('data-hold', 'idle')
      expect(await favorites(page)).toBe(1)
    }
    // From here on the page is left to its own frames again.
    await page.evaluate(() => ((window as unknown as { __noted: { on: boolean } }).__noted.on = false))
    await page.waitForTimeout(PERMANENT / 2)
    await expect(button(page)).toHaveAttribute('data-hold', 'holding')
    expect(await favorites(page)).toBe(1)
    await expect.poll(() => favorites(page)).toBe(0)
    await page.mouse.up()
    await expect(asked(page)).toHaveCount(0)
    await expect.poll(async () => (await watch()).gone).toBeGreaterThan(0)
    const { presses, gone } = await watch()
    // The second press came while the bar was on its way back…
    const way = (await seen()).slice(from)
    expect(way.map((entry) => entry.state).slice(0, 4)).toEqual(['idle', 'holding', 'rewinding', 'holding'])
    // …and had to be held for the whole time all the same: what was left of the bar was no head start.
    expect(gone - presses.at(-1)!).toBeGreaterThanOrEqual(PERMANENT - 3)
    expect(gone - presses.at(-1)!).toBeLessThan(PERMANENT * 2)
  })

  test('with the keyboard: a key asks, whenever it is let go, and a key that is held to the end deletes', async ({ page }) => {
    for (const key of ['Enter', 'Space']) {
      await button(page).focus()
      await page.keyboard.press(key)
      await expect(asked(page), key).toBeVisible()
      await page.waitForTimeout(250)
      await page.keyboard.press('Escape')
      await expect(asked(page)).toHaveCount(0)
      expect(await favorites(page)).toBe(1)
      // Held for a while and let go before the end: it asks all the same. Nobody has to time a key.
      await button(page).focus()
      await page.keyboard.down(key)
      await page.waitForTimeout(800)
      await expect(button(page), key).toHaveAttribute('data-hold', 'holding')
      await page.keyboard.up(key)
      await expect(asked(page), `${key}, let go after 0.8 s`).toBeVisible()
      await expect(earlyNote(page)).toHaveCount(0)
      expect(await favorites(page)).toBe(1)
      await page.waitForTimeout(250)
      await page.keyboard.press('Escape')
      await expect(asked(page)).toHaveCount(0)
    }
    await button(page).focus()
    await page.keyboard.down('Enter')
    await page.waitForTimeout(700)
    await expect(page.getByRole('status').filter({ hasText: 'Keep holding…' })).toHaveCount(1)
    expect(await favorites(page)).toBe(1)
    // It runs while the key is still down: let go a moment too early, the key would ask instead.
    await expect.poll(() => favorites(page)).toBe(0)
    await page.keyboard.up('Enter')
    await page.waitForTimeout(300)
    await expect(asked(page)).toHaveCount(0)
  })

  test('asks when it is activated without any press: assistive technology', async ({ page }) => {
    await button(page).evaluate((element) => (element as HTMLButtonElement).click())
    await expect(asked(page)).toBeVisible()
    expect(await favorites(page)).toBe(1)
  })

  test('says what holding does when the pointer rests on it', async ({ page }) => {
    await button(page).hover()
    await expect(page.getByRole('tooltip')).toContainText('Hold to delete at once. A click asks first.')
  })

  test('works with reduced motion, and the bar does not run back', async ({ page }) => {
    const seen = await states(page, button(page))
    /** A press that is let go early, and every state the button went through for it. */
    const early = async () => {
      const from = (await seen()).length
      await press(page, button(page))
      await page.waitForTimeout(700)
      await expect(button(page)).toHaveAttribute('data-hold', 'holding')
      await page.mouse.up()
      await expect(button(page)).toHaveAttribute('data-hold', 'idle')
      await expect(button(page).locator('[data-hold-fill]')).toHaveAttribute('style', /inset\(0(px)? 100% 0(px)? 0(px)?\)/)
      return (await seen()).slice(from).map((entry) => entry.state)
    }
    // With motion the bar runs back: that is what this test can see, and must not see below.
    expect(await early()).toEqual(['holding', 'rewinding', 'idle'])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(await early()).toEqual(['holding', 'idle'])
    await holdToTheEnd(page, button(page))
    expect(await favorites(page)).toBe(0)
  })

  for (const theme of ['light', 'dark'] as const) {
    test(`keeps its label readable under the bar and beside it (${theme})`, async ({ page }) => {
      // The application follows the system here (the settings of this block name no theme): the system is asked for
      // one, and the page says which one it shows.
      await page.emulateMedia({ colorScheme: theme })
      await page.goto('/settings')
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*dark)/)
      await press(page, button(page))
      await page.waitForTimeout(700)
      const ratios = await button(page).evaluate((element) => {
        /** A colour as a browser paints it, whatever it is written as. */
        const rgb = (css: string, over: number[] = [255, 255, 255]) => {
          const canvas = document.createElement('canvas')
          canvas.width = canvas.height = 1
          const context = canvas.getContext('2d', { willReadFrequently: true })!
          context.fillStyle = `rgb(${over.join(',')})`
          context.fillRect(0, 0, 1, 1)
          context.fillStyle = css
          context.fillRect(0, 0, 1, 1)
          return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
        }
        const luminance = (colour: number[]) => {
          const [r, g, b] = colour.map((channel) => (channel / 255 <= 0.03928 ? channel / 255 / 12.92 : ((channel / 255 + 0.055) / 1.055) ** 2.4))
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const ratio = (a: number[], b: number[]) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)
        const page = rgb(getComputedStyle(element.closest('[data-settings-group], section, main') ?? document.body).backgroundColor, rgb(getComputedStyle(document.body).backgroundColor))
        const bar = element.querySelector<HTMLElement>('[data-hold-fill]')!
        const filled = rgb(getComputedStyle(bar).backgroundColor, page)
        const rest = rgb(getComputedStyle(element).backgroundColor, page)
        return { underTheBar: ratio(rgb(getComputedStyle(bar).color), filled), besideIt: ratio(rgb(getComputedStyle(element).color), rest), barAgainstRest: ratio(filled, rest) }
      })
      await page.mouse.up()
      expect(ratios.underTheBar, 'the label on the bar').toBeGreaterThanOrEqual(4.5)
      expect(ratios.besideIt, 'the label beside the bar').toBeGreaterThanOrEqual(4.5)
      // The bar itself can be told from the button it fills.
      expect(ratios.barAgainstRest, 'the bar against the button').toBeGreaterThanOrEqual(3)
    })
  }
})

test.describe('every delete that asks can be held instead', () => {
  test('the history: Clear in the settings', async ({ page }) => {
    await library(page, { recent: [{ slug: 'tooltip', at: 1766000000000 }] })
    await page.goto('/settings')
    const clear = page.getByRole('button', { name: 'Clear' })
    await clear.hover()
    await expect(page.getByRole('tooltip')).toContainText('Hold to clear at once. A click asks first.')
    await holdToTheEnd(page, clear)
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'Recently viewed cleared' })).toBeVisible()
    await expect(asked(page)).toHaveCount(0)
    // Nothing left to clear.
    await expect(clear).toBeDisabled()
  })

  test('a collection, on its card and on its page: shorter, because it can be taken back', async ({ page }) => {
    await library(page, { collections: [COLLECTION, { ...COLLECTION, id: 'menus', name: 'Menus' }] })
    await page.goto('/collections')
    const card = page.getByRole('button', { name: 'Delete Forms' })
    await card.hover()
    await expect(page.getByRole('tooltip')).toContainText('Delete Forms')
    await card.click()
    await expect(asked(page)).toContainText('Delete “Forms”?')
    await page.waitForTimeout(250)
    await page.keyboard.press('Escape')
    // Held for as long as a delete that can be taken back takes: not as long as one that cannot.
    const took = await holdToTheEnd(page, card)
    expect(took).toBeGreaterThanOrEqual(UNDOABLE - 60)
    expect(took).toBeLessThan(PERMANENT - 100)
    await expect(page.getByRole('button', { name: 'Delete Forms' })).toHaveCount(0)
    await expect(asked(page)).toHaveCount(0)
    const toast = page.locator('[data-sonner-toast]').filter({ hasText: 'Deleted “Forms”' })
    await toast.getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('button', { name: 'Delete Forms' })).toBeVisible()
    await page.goto('/collections/menus')
    await holdToTheEnd(page, page.getByRole('button', { name: 'Delete', exact: true }))
    await expect(page).toHaveURL(/\/collections$/)
    await expect(page.getByRole('button', { name: 'Delete Menus' })).toHaveCount(0)
  })

  test('a saved preset, in its menu', async ({ page }) => {
    await library(page, { presets: { tooltip: [{ id: 'mine', name: 'Mine', values: { openDelay: 100 }, createdAt: 1766000000000, updatedAt: 1766000000000 }] } })
    await page.goto('/patterns/tooltip?delay=100')
    const more = page.getByRole('button', { name: 'Preset actions' })
    await more.click()
    const entry = page.getByRole('menuitem', { name: 'Delete…' })
    await entry.click()
    await expect(asked(page)).toContainText('Delete “Mine”?')
    await page.waitForTimeout(250)
    await page.keyboard.press('Escape')
    await more.click()
    // Let go at the very moment it has run: the click of that release must not ask about what is deleted, whether
    // the entry is still there (its menu fades out) or not.
    await holdToTheEnd(page, entry)
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'Deleted “Mine”' })).toBeVisible()
    await expect(page.getByRole('menu')).toHaveCount(0)
    await page.waitForTimeout(500)
    await expect(asked(page)).toHaveCount(0)
  })
})

test.describe('the deletes of the assistant', () => {
  let mock = false
  test.beforeAll(async ({ request }) => {
    const response = await request.get('/api/assistant/status', { headers: { 'x-assistant-client': 'ui-live-dictionary' } })
    mock = response.ok() && (await response.json()).mock === true
  })
  test.beforeEach(async ({ page }, info) => {
    test.skip(!mock, 'The preview server does not run in test mode: the assistant is never asked for real here.')
    await page.setExtraHTTPHeaders({ 'x-assistant-ledger': `hold-${info.project.name}-${info.testId.slice(0, 12)}` })
  })
  const field = (page: Page) => page.locator('[data-composer] textarea')
  async function ask(page: Page, text: string) {
    await page.goto('/assistant')
    await field(page).fill(text)
    // A message that cannot be sent is said here, and not a minute later by a click that waits for a Send button
    // that never becomes ready. Once, in WebKit, the field stayed empty after a script had filled it in (in more
    // than 2,400 fills since, the text always arrived). Send is ready once the page itself holds the text, not only
    // the field, and nothing keeps it from sending.
    await expect(field(page)).toHaveValue(text)
    await expect(page.locator('[data-send]')).toHaveAttribute('aria-disabled', 'false', { timeout: 15_000 })
    await page.locator('[data-send]').click()
    await expect(page.locator('[data-message="assistant"]').last()).not.toHaveAttribute('data-state', 'streaming', { timeout: 30_000 })
  }
  // While a menu is open everything else is hidden from assistive technology: the list is counted either way.
  const conversations = (page: Page) => page.getByRole('complementary', { name: 'Conversations', includeHidden: true }).locator('li')

  test('a conversation, in its menu: held deletes, chosen asks, let go in between leaves the menu open', async ({ page }) => {
    await ask(page, 'One mock:markdown')
    await ask(page, 'Two mock:markdown')
    await expect(conversations(page)).toHaveCount(2)
    const options = page.getByRole('complementary', { name: 'Conversations' }).getByRole('button', { name: /^Options for/ }).first()
    const entry = page.getByRole('menuitem', { name: 'Delete' })
    await options.click()
    await entry.click()
    await expect(asked(page)).toContainText('Delete this conversation?')
    await page.waitForTimeout(250)
    await page.keyboard.press('Escape')
    await expect(conversations(page)).toHaveCount(2)
    await options.click()
    await hold(page, entry, 700)
    await expect(earlyNote(page)).toBeVisible()
    await expect(page.getByRole('menu')).toBeVisible()
    await expect(asked(page)).toHaveCount(0)
    // Escape while the entry is held ends the hold and nothing else: the menu stays, and the press that ends on the
    // entry afterwards chooses nothing.
    await press(page, entry)
    await page.waitForTimeout(600)
    await expect(entry).toHaveAttribute('data-hold', 'holding')
    await page.keyboard.press('Escape')
    await expect(entry).not.toHaveAttribute('data-hold', 'holding')
    await expect(page.getByRole('menu')).toBeVisible()
    await page.waitForTimeout(PERMANENT)
    await page.mouse.up()
    await expect(page.getByRole('menu')).toBeVisible()
    await expect(asked(page)).toHaveCount(0)
    await expect(conversations(page)).toHaveCount(2)
    // The same for a pointer that leaves the entry and comes back to it with the button still down.
    await press(page, entry)
    await page.waitForTimeout(400)
    const at = (await entry.boundingBox())!
    await page.mouse.move(at.x - 160, at.y + at.height / 2, { steps: 5 })
    await expect(entry).not.toHaveAttribute('data-hold', 'holding')
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2, { steps: 5 })
    await page.waitForTimeout(PERMANENT)
    await page.mouse.up()
    await expect(page.getByRole('menu')).toBeVisible()
    await expect(asked(page)).toHaveCount(0)
    await expect(conversations(page)).toHaveCount(2)
    // Held to the end, and let go at that very moment.
    await holdToTheEnd(page, entry)
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(conversations(page)).toHaveCount(1)
    await page.waitForTimeout(500)
    await expect(asked(page)).toHaveCount(0)
    // With the keyboard the entry asks: nothing in a menu has to be held. (The mouse is out of the way: a menu that
    // opens under it would take the pointer for a choice.)
    await page.mouse.move(5, 5)
    await options.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(entry).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(asked(page)).toBeVisible()
  })

  test('all conversations, in the settings', async ({ page }) => {
    await ask(page, 'To be deleted mock:markdown')
    await page.goto('/settings#ai')
    await holdToTheEnd(page, page.locator('#ai').getByRole('button', { name: 'Delete all conversations' }))
    await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'All conversations deleted' })).toBeVisible()
    await expect(asked(page)).toHaveCount(0)
    await page.goto('/assistant')
    await expect(field(page)).toBeVisible()
    await expect(page.getByRole('complementary', { name: 'Conversations' })).toHaveCount(0)
  })

  test('the statistics, with the button that shows only an icon', async ({ page }) => {
    await ask(page, 'Counted mock:markdown')
    await page.goto('/assistant/statistics')
    const button = page.getByRole('button', { name: 'Delete the statistics…' })
    await button.hover()
    const tip = page.getByRole('tooltip')
    await expect(tip).toContainText('Delete the statistics…')
    await expect(tip).toContainText('Hold to delete at once. A click asks first.')
    await button.click()
    await expect(asked(page)).toContainText('Delete the statistics?')
    await page.waitForTimeout(250)
    await page.keyboard.press('Escape')
    await holdToTheEnd(page, button)
    await expect(asked(page)).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Delete the statistics…' })).toHaveCount(0)
  })

  test('a request for a pattern, in the list of requests', async ({ page }, info) => {
    const name = `Hold ${info.project.name} ${Date.now().toString(36)}`
    await ask(page, `Add this mock:propose ${name}`)
    await page.getByRole('button', { name: 'Add as a request' }).click()
    await expect(page.locator('[data-proposal="saved"]')).toBeVisible()
    await page.getByRole('button', { name: /request/ }).first().click()
    const list = page.getByRole('dialog')
    const button = list.getByRole('button', { name: `Delete the request “${name}”` })
    await expect(button).toBeVisible()
    // Escape during a hold ends the hold and nothing else: the list around the button stays open.
    await press(page, button)
    await page.waitForTimeout(600)
    await expect(button).toHaveAttribute('data-hold', 'holding')
    await page.keyboard.press('Escape')
    await expect(button).not.toHaveAttribute('data-hold', 'holding')
    await page.waitForTimeout(PERMANENT)
    await page.mouse.up()
    await expect(list).toBeVisible()
    await expect(button).toBeVisible()
    await expect(asked(page)).toHaveCount(0)
    await holdToTheEnd(page, button)
    await expect(button).toHaveCount(0)
    await expect(asked(page)).toHaveCount(0)
    // The list is still open: only the request is gone.
    await expect(list).toBeVisible()
  })
})

test.describe('with a finger', () => {
  test.use({ hasTouch: true })
  test('a long press deletes, a tap asks', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'a finger that stays on the screen is sent through the debugging protocol of the browser')
    await library(page, { favorites: { tooltip: 1766000000000 } })
    await page.goto('/settings')
    const button = page.getByRole('button', { name: 'Delete…' })
    await button.scrollIntoViewIfNeeded()
    await button.tap()
    await expect(asked(page)).toBeVisible()
    await page.waitForTimeout(250)
    await asked(page).getByRole('button', { name: 'Cancel' }).tap()
    await expect(asked(page)).toHaveCount(0)
    expect(await favorites(page)).toBe(1)
    const box = (await button.boundingBox())!
    const point = { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) }
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
    await page.waitForTimeout(PERMANENT / 2)
    expect(await favorites(page)).toBe(1)
    // It runs while the finger is still on the screen.
    await expect.poll(() => favorites(page)).toBe(0)
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.waitForTimeout(400)
    // The finger that held it brings no dialog behind it.
    await expect(asked(page)).toHaveCount(0)
  })

  const presets = (page: Page) => page.evaluate((key) => ((JSON.parse(localStorage.getItem(key) ?? '{}') as { state?: { presets?: Record<string, unknown[]> } }).state?.presets?.tooltip ?? []).length, LIBRARY_KEY)
  const deleted = (page: Page) => page.locator('[data-sonner-toast]').filter({ hasText: 'Deleted “Mine”' })
  /** The menu of a saved preset, opened with a finger: its entry that deletes, and where a finger would touch it. */
  async function presetMenu(page: Page) {
    await library(page, { presets: { tooltip: [{ id: 'mine', name: 'Mine', values: { openDelay: 100 }, createdAt: 1766000000000, updatedAt: 1766000000000 }] } })
    await page.goto('/patterns/tooltip?delay=100')
    await page.getByRole('button', { name: 'Preset actions' }).tap()
    const entry = page.getByRole('menuitem', { name: 'Delete…' })
    await expect(entry).toBeVisible()
    await page.waitForTimeout(300)
    const box = (await entry.boundingBox())!
    return { entry, at: { x: Math.round(box.x + box.width / 2), y: Math.round(box.y + box.height / 2) } }
  }
  /** A finger that stays on the screen for as long as the test says. */
  async function fingerOf(page: Page) {
    const session = await page.context().newCDPSession(page)
    return (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => session.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] })
  }

  test('a tap on an entry of a menu asks: the finger "leaves" the entry when it comes up, and its click comes after that', async ({ page }) => {
    const { entry } = await presetMenu(page)
    await entry.tap()
    await expect(asked(page)).toContainText('Delete “Mine”?')
    expect(await presets(page)).toBe(1)
    await page.waitForTimeout(250)
    await asked(page).getByRole('button', { name: 'Delete' }).tap()
    await expect(deleted(page)).toBeVisible()
    expect(await presets(page)).toBe(0)
  })

  test('a finger on an entry of a menu: let go early, it is told so and the menu stays; held to the end, it deletes', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'a finger that stays on the screen is sent through the debugging protocol of the browser')
    const { entry, at } = await presetMenu(page)
    const finger = await fingerOf(page)
    // Long enough to be no tap, and for the browser to take it for a long press, which calls up its own menu elsewhere.
    await finger('touchStart', at.x, at.y)
    await page.waitForTimeout(700)
    await expect(entry).toHaveAttribute('data-hold', 'holding')
    await finger('touchEnd')
    await expect(earlyNote(page)).toBeVisible()
    await expect(entry).not.toHaveAttribute('data-hold', 'holding')
    await page.waitForTimeout(UNDOABLE)
    await expect(page.getByRole('menu')).toBeVisible()
    await expect(asked(page)).toHaveCount(0)
    expect(await presets(page)).toBe(1)
    // The same finger again, to the end. Nothing follows it when it comes up.
    await finger('touchStart', at.x, at.y)
    await page.waitForTimeout(UNDOABLE / 2)
    expect(await presets(page)).toBe(1)
    await expect.poll(() => presets(page)).toBe(0)
    await expect(deleted(page)).toBeVisible()
    await finger('touchEnd')
    await page.waitForTimeout(400)
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(asked(page)).toHaveCount(0)
  })

  test('a finger that slides off an entry of a menu deletes nothing', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'a finger that stays on the screen is sent through the debugging protocol of the browser')
    const { entry, at } = await presetMenu(page)
    const finger = await fingerOf(page)
    await finger('touchStart', at.x, at.y)
    await page.waitForTimeout(300)
    await expect(entry).toHaveAttribute('data-hold', 'holding')
    // A finger keeps what it touched first as the target of its events, wherever it goes: it never "leaves".
    for (let step = 1; step <= 6; step++) {
      await finger('touchMove', at.x - step * 40, at.y)
      await page.waitForTimeout(20)
    }
    await expect(entry).not.toHaveAttribute('data-hold', 'holding')
    await page.waitForTimeout(UNDOABLE + 500)
    expect(await presets(page)).toBe(1)
    await finger('touchEnd')
    await page.waitForTimeout(400)
    expect(await presets(page)).toBe(1)
    await expect(asked(page)).toHaveCount(0)
    await expect(deleted(page)).toHaveCount(0)
  })
})
