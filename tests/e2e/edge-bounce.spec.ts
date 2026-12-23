import { expect, test, type Page } from '@playwright/test'
import { seedSettings, trackErrors } from './helpers.ts'

/**
 * The soft edge of the sidebar's scroll area, with a real wheel in a real browser: what moves, how far and for how
 * long, and everything that must stay as it was (the height that can be scrolled, the page behind, the keyboard).
 * The physics themselves are in src/lib/edge-bounce.test.ts; a trackpad and a platform that bounces by itself cannot
 * be driven from here, so a flick is sent as the events such a pad sends.
 */
const LIMIT = 80
/** After this long without an event the wheel counts as quiet, and what comes then is a new gesture (EDGE_BOUNCE.wheelQuiet). */
const QUIET = 110
/** The longest time one frame counts for when the content moves: what a later frame brings beyond it is time the motion never had. */
const FRAME = 64
/**
 * For how long after its beginning a test goes on sending a gesture again that this machine could not send as one
 * (`gesture`), in ms. The tests of this file may take two minutes for that reason: a machine that is busy with
 * something else for a while is no finding about the sidebar.
 */
const PATIENCE = 75_000
/**
 * From this long into a test on, in ms, a try that says nothing fails the test with the reason, however few tries its
 * gesture has had. A try takes a few seconds, so the reason is said before the two minutes of the test are over.
 */
const LAST_TRY = 95_000

/**
 * A wheel event as the page heard it: the time it carries (when it happened, by the clock the frames are timed with:
 * this is what the scroll area counts with), the time it was handed to the page (a frame or two later), and how far.
 */
interface Heard {
  t: number
  at: number
  delta: number
}
/** A scroll event as the scroll area heard it: the time it carries, which is when a bounce begins, and where the content stood. */
interface Scrolled {
  t: number
  top: number
}
interface Row {
  t: number
  /** The offset of the content. */
  y: number
  top: number
  scrollHeight: number
  willChange: string
}

/** Opens every group of the sidebar: then there is more than fits. */
async function openEverything(page: Page) {
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  // The sidebar is there first: of a page that has not drawn it yet, no group would be counted, and none opened.
  await expect(nav).toBeVisible()
  // Its groups are drawn with it.
  await expect(nav.locator('button[aria-expanded]').first()).toBeVisible()
  const closed = nav.locator('button[aria-expanded="false"]')
  // One at a time: with each click there is one fewer.
  while (await closed.count()) await closed.first().click()
  // A group opens with a movement, however long that takes on this machine: how much there is to scroll is known once
  // the height has been the same for four looks in a row, 0.1 s apart.
  let [height, same] = [-1, 0]
  await expect
    .poll(
      async () => {
        const now = await nav.evaluate((scroller) => scroller.scrollHeight)
        same = now === height ? same + 1 : 0
        height = now
        return same
      },
      { intervals: [100], timeout: 15_000 },
    )
    .toBeGreaterThanOrEqual(3)
}

/** Opens a page with a sidebar that has something to scroll, and starts noting what it does, frame by frame. */
async function sidebar(page: Page, height = 520) {
  await page.setViewportSize({ width: 1280, height })
  await seedSettings(page, { previewAutoplay: 'off' })
  await page.goto('/patterns')
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await expect(nav).toBeVisible()
  await openEverything(page)
  await page.evaluate(() => {
    const scroller = document.querySelector<HTMLElement>('nav[aria-label="Main navigation"]')!
    const moved = scroller.querySelector<HTMLElement>('[data-edge-bounce-content]')!
    const rows: Row[] = []
    // What the scroll area hears of the wheel, and of the browser's scrolling.
    const wheels: Heard[] = []
    const scrolls: Scrolled[] = []
    scroller.addEventListener('wheel', (event) => wheels.push({ t: event.timeStamp, at: performance.now(), delta: event.deltaY }), { passive: true })
    scroller.addEventListener('scroll', (event) => scrolls.push({ t: event.timeStamp, top: scroller.scrollTop }), { passive: true })
    Object.assign(window, { __rows: rows, __scroller: scroller, __wheels: wheels, __scrolls: scrolls })
    const tick = (t: number) => {
      const y = Number(/translate3d\(0px, (-?[\d.]+)px/.exec(moved.style.transform)?.[1] ?? 0)
      rows.push({ t, y, top: scroller.scrollTop, scrollHeight: scroller.scrollHeight, willChange: moved.style.willChange })
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  const box = (await nav.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  const max = await page.evaluate(() => {
    const scroller = (window as unknown as { __scroller: HTMLElement }).__scroller
    return scroller.scrollHeight - scroller.clientHeight
  })
  return { nav, max }
}

const mark = (page: Page) => page.evaluate(() => (window as unknown as { __rows: Row[] }).__rows.length)
const since = (page: Page, from: number) => page.evaluate((start) => (window as unknown as { __rows: Row[] }).__rows.slice(start), from)
/** How far out the content is at this moment. */
const offsetNow = (page: Page) => page.evaluate(() => (window as unknown as { __rows: Row[] }).__rows.at(-1)!.y)
const scrollTo = async (page: Page, top: number) => {
  await page.evaluate((to) => ((window as unknown as { __scroller: HTMLElement }).__scroller.scrollTop = to), top)
  await page.waitForTimeout(300)
}
async function wheel(page: Page, deltas: number[], gap = 16) {
  for (const delta of deltas) {
    await page.mouse.wheel(0, delta)
    await page.waitForTimeout(gap)
  }
}
/**
 * A slow push against an edge: 4 px at a time, and never more often than every 24 ms. However quickly a machine
 * sends them, that is slower than a flick is (250 px/s, FLICK in src/lib/edge-bounce.ts), and a slow push is followed
 * to its end however it eases off. A faster one that loses a quarter of its speed is let go like the tail of a flick:
 * how fast a test's wheel arrives is the machine's business, and a test must not depend on it.
 */
const slowPush = (page: Page, steps: number, direction: 1 | -1 = 1) => wheel(page, Array.from({ length: steps }, () => 4 * direction), 24)
/**
 * Sends one gesture of the wheel, waits `settle` ms for what it sets off, and returns what the page heard of it and
 * did meanwhile, frame by frame. The events of a test come from outside the browser, one round trip each, and the
 * browsers of all the other tests share the machine. Two things make a try say nothing about one gesture:
 *
 *   a pause   an event is held back for as long as the wheel may be quiet: the page hears two gestures (a wheel that
 *             turns round begins a new one in any case: what a test needs of the moment of a turn, it says itself)
 *   no frames the content moves in the page's frames, and a frame counts for 64 ms at most: a page that is not given
 *             its frames moves the content as far as ever, and takes that much longer by the clock
 *
 * Such a try is thrown away: everything is put back (`before`), and the gesture is sent again. A test whose gesture
 * has to be more than that names what else it needs (`unsound` says what is wrong with what the page heard, with the
 * frames it was given, or with the scrolling it was told of).
 *
 * Whether a try counts is decided by what went in (the times of the events) and by the frames the page was given,
 * never by what the content did. One thing this cannot tell apart: an application that kept the page busy for that
 * long at a bounce would look like a busy machine. What a bounce costs is counted in "a bounce lays nothing out"
 * below. A gesture has six tries at least, and more for as long as its test is younger than `PATIENCE`: after that
 * the next try that says nothing fails the test, with the reason. And from `LAST_TRY` into its test on, a try that
 * says nothing fails the test however few tries its gesture has had (a test sends two gestures, and the second can
 * begin late): the reason is said before the two minutes of the test are over. Every try that was thrown away is
 * noted in the report of its test: on a quiet machine there is none.
 */
async function gesture(
  page: Page,
  before: () => Promise<unknown>,
  send: () => Promise<unknown>,
  settle: number,
  unsound: (heard: Heard[], rows: Row[], scrolled: Scrolled[]) => string | null = () => null,
): Promise<{ rows: Row[]; heard: Heard[] }> {
  for (let attempt = 1; ; attempt++) {
    await before()
    const from = await page.evaluate(() => {
      const record = window as unknown as { __wheels: Heard[]; __rows: Row[]; __scrolls: Scrolled[] }
      return { heard: record.__wheels.length, rows: record.__rows.length, scrolled: record.__scrolls.length }
    })
    await send()
    await page.waitForTimeout(settle)
    const { heard, rows, scrolled } = await page.evaluate((start) => {
      const record = window as unknown as { __wheels: Heard[]; __rows: Row[]; __scrolls: Scrolled[] }
      return { heard: record.__wheels.slice(start.heard), rows: record.__rows.slice(start.rows), scrolled: record.__scrolls.slice(start.scrolled) }
    }, from)
    const pause = Math.max(0, ...heard.slice(1).map((event, index) => (Math.sign(event.delta) === Math.sign(heard[index].delta) ? event.t - heard[index].t : 0)))
    const lost = rows.slice(1).reduce((sum, row, index) => sum + Math.max(0, row.t - rows[index].t - FRAME), 0)
    const why = pause >= QUIET ? `the wheel paused for ${Math.round(pause)} ms within the gesture` : lost >= FRAME ? `the page went without its frames for ${Math.round(lost)} ms` : unsound(heard, rows, scrolled)
    if (why === null) return { rows, heard }
    test.info().annotations.push({ type: 'a try was thrown away', description: why })
    const age = Date.now() - began
    expect(age < PATIENCE || (attempt < 6 && age < LAST_TRY), `${why}, on ${attempt} tries in a row, ${Math.round(age / 1000)} s into the test: this machine is too busy to say anything about one gesture`).toBe(true)
    // Whatever the broken try set off has come to rest before the next one.
    await page.waitForTimeout(1000)
  }
}
/**
 * A flick as a trackpad sends it: the speed falls by the clock and is gone after about a second. The clock is the
 * page's own, the one its events are stamped with: every event carries the way of the time since the one before.
 *
 * A trackpad sends an event in every frame. A test sends one every 30 to 100 ms, and each moves the content in one
 * jump. The last jump before an edge could be next to nothing, and the page would see the content creep to the edge
 * although the flick is fast. So the step that would leave less than 100 px goes all the way: the content arrives in
 * a jump of 100 px or more, which is fast however far apart the events of one gesture are (100 px in 110 ms).
 */
async function flick(page: Page, speed: number) {
  const read = () =>
    page.evaluate(() => {
      const scroller = (window as unknown as { __scroller: HTMLElement }).__scroller
      return { now: performance.now(), top: scroller.scrollTop, max: scroller.scrollHeight - scroller.clientHeight }
    })
  const began = (await read()).now
  let last = began
  for (;;) {
    const { now, top, max } = await read()
    if (now - began > 1300) return
    let delta = Math.round(speed * Math.exp(-(now - began) / 330) * ((now - last) / 1000))
    if (Math.abs(delta) < 1) {
      await page.waitForTimeout(4)
      continue
    }
    // What is left of the way to the edge the flick runs towards: nothing once the content stands there.
    const left = delta > 0 ? max - top : top
    if (left > 1 && left - Math.abs(delta) < 100) delta = Math.sign(delta) * Math.ceil(left)
    last = now
    await page.mouse.wheel(0, delta)
  }
}
/**
 * What is wrong with a flick as the page heard it, if anything. The scroll area lets a push go as the tail of a flick
 * once the wheel has lost a quarter of its speed and has only slowed for 100 ms (TAIL_DECAY and TAIL_WINDOW in
 * src/lib/edge-bounce.ts). A trackpad sends such a tail. A test's events are stamped when the browser gets them, not
 * when their distance was worked out: on a busy machine the page can hear a flick slow down and speed up in turn,
 * and then there is no tail to tell. The speed is taken from the events as the scroll area takes it: each step over
 * the time since the one before, weighted over about 50 ms, and a twentieth above the slowest so far is no rise.
 * Until its tail is told, a flick against an edge is a push like any other: it has to have been one stretch (`letGo`).
 */
function noTail(heard: Heard[]): string | null {
  let speed = 0
  const speeds = heard.map((event, index) => {
    if (index === 0) return 0
    const gap = Math.max(0.5, event.t - heard[index - 1].t)
    speed += ((Math.abs(event.delta) / gap) * 1000 - speed) * (1 - Math.exp(-gap / 50))
    return speed
  })
  const fastest = Math.max(...speeds)
  let slowest = fastest
  let slowing: number | null = null
  for (let index = speeds.indexOf(fastest) + 1; index < heard.length; index++) {
    if (speeds[index] > slowest * 1.05) return `the page heard the flick pick up again, ${Math.round(heard[index].t - heard[0].t)} ms into it`
    if (speeds[index] < slowest) slowing ??= heard[index].t
    slowest = Math.min(slowest, speeds[index])
    if (slowing !== null && heard[index].t - slowing >= 100 && slowest <= fastest * 0.75) return letGo(heard.slice(0, index + 1))
  }
  return 'the page heard too little of the flick to tell its tail'
}
/**
 * What is wrong with a push as the frames of the page saw it, if anything. The scroll area lets a stretch go at the
 * first frame that comes QUIET ms after the time the last event of the wheel carries. A browser hands an event to the
 * page some time after that time: 1 to 13 ms later in WebKit and 16 to 58 ms later in Chromium, measured for the
 * events of a test on a quiet machine. An event of a push that the page was handed QUIET ms or more after the time
 * of the one before may have come after such a frame: the content was let go and is stretched again from where it
 * had got to, which is two stretches and not one. Handed over sooner than that, no frame before it can have seen a
 * quiet wheel: the time a frame carries is never later than the moment it runs (earlier by 0.1 to 12.5 ms in
 * Chromium and by 0 to 1 ms in WebKit, over 1,980 frames each). (What comes after the wheel has turned pushes against
 * nothing, and is not looked at.)
 */
function letGo(heard: Heard[]): string | null {
  const push = Math.sign(heard[0]?.delta ?? 0)
  const late = Math.max(0, ...heard.slice(1).map((event, index) => (Math.sign(heard[index].delta) === push ? event.at - heard[index].t : 0)))
  return late >= QUIET ? `the page was handed an event of the wheel ${Math.round(late)} ms after the time of the one before: the stretch had been let go by then` : null
}
/**
 * The moment the page was handed the first event of a wheel that turned round (`direction` is the way it went
 * before), and the furthest out the content had been by then. The rows are noted at the beginning of a frame, before
 * the scroll area has moved the content in it: where the content was when the turn came stands in the row after, so
 * the first row after the turn counts as well, however late its frame came.
 */
function atTheTurn(rows: Row[], heard: Heard[], direction: number) {
  const turned = heard.find((event) => Math.sign(event.delta) === -direction)!.at
  const after = rows.findIndex((row) => row.t > turned)
  return { turned, most: Math.max(0, ...rows.slice(0, after < 0 ? rows.length : after + 1).map((row) => -direction * row.y)) }
}
/**
 * The part of the furthest it had been that the content may still be out by once it has had a tenth of a second of
 * frames since the wheel turned (`afterTheTurn`). A content that was given up at the turn has less than 3 % left by
 * then. One that was not has 19 % left or more in every try that counts: a bounce that ran on, a stretch that was
 * merely let go. The bound stands between the two, as far from the one as from the other.
 */
const LEFT = 0.08
/**
 * Where the content is once it has had `frames` ms of frames since the wheel turned, a tenth of a second unless it
 * says otherwise (`direction` is the way the wheel went before). A content that is given up runs back with the
 * frames, and a frame counts for 64 ms at most (FRAME): the time it had is counted frame by frame and not read off
 * the clock, since on a page that was held up for a moment the content is not as far as the clock says. After a
 * tenth of a second of frames less than 3 % of it is left, whatever the clock says, and after 0.15 s of them it is
 * in its place (it is put there once less than half a pixel is left).
 *
 *   row     the row that shows it: a row is noted at the beginning of a frame, before the scroll area has moved the
 *           content in it, so it is the row after the frame that made it
 *   index   where that row stands among the rows
 *   state   the time of the frame that made it
 *   had     the frames' time since the turn the content had had by then, at most: a browser can hand out the turn
 *           inside a frame (Chromium does), and that frame then moves the content as well
 *
 * Null when the wheel did not turn, or the rows end before that.
 */
function afterTheTurn(rows: Row[], heard: Heard[], direction: number, frames = 100) {
  const turned = heard.find((event) => Math.sign(event.delta) === -direction)?.at
  if (turned === undefined) return null
  const first = rows.findIndex((row) => row.t > turned)
  if (first < 1) return null
  const inside = first > 1 ? Math.min(FRAME, rows[first - 1].t - rows[first - 2].t) : FRAME
  let had = 0
  for (let index = first; index < rows.length - 1; index++) {
    had += Math.min(FRAME, rows[index].t - rows[index - 1].t)
    if (had >= frames) return { row: rows[index + 1], index: index + 1, state: rows[index].t, had: had + inside }
  }
  return null
}
/** What the rows say: how far the content went each way, for how long it was away from its place, and what stayed. */
function read(rows: Row[]) {
  const away = rows.filter((row) => row.y !== 0)
  return {
    lowest: Math.min(...rows.map((row) => row.y)),
    highest: Math.max(...rows.map((row) => row.y)),
    awayFor: away.length ? away.at(-1)!.t - away[0].t : 0,
    end: rows.at(-1)!.y,
    heights: [...new Set(rows.map((row) => row.scrollHeight))],
    atRest: rows.at(-1)!.willChange,
  }
}

/** When the test that is running began, by the clock of the machine that runs it. */
let began = 0

test.describe('the sidebar scrolls with a soft edge', () => {
  test.describe.configure({ timeout: 120_000 })
  test.beforeEach(() => {
    began = Date.now()
  })

  test('a hard scroll into an edge overshoots once, by less than the limit, and is back within 700 ms', async ({ page }) => {
    const errors = trackErrors(page)
    const { max } = await sidebar(page)
    expect(max).toBeGreaterThan(400)
    // A whole number of steps away from the edge: the content arrives with a whole step of 120 px, which is fast
    // however far apart the events of one gesture are. (From anywhere else the last step could be a few pixels: a
    // content that creeps to an edge has not arrived fast, and does not bounce.)
    const way = Math.min(8, Math.floor(max / 120)) * 120
    for (const direction of [1, -1]) {
      const { rows } = await gesture(
        page,
        () => scrollTo(page, direction > 0 ? max - way : way),
        () => wheel(page, Array.from({ length: 14 }, () => 120 * direction)),
        900,
      )
      const seen = read(rows)
      // The content goes on in the direction of the scroll: up at the bottom, down at the top.
      const reach = direction > 0 ? -seen.lowest : seen.highest
      const other = direction > 0 ? seen.highest : -seen.lowest
      expect(reach, `overshoot ${direction > 0 ? 'at the bottom' : 'at the top'}`).toBeGreaterThan(3)
      expect(reach).toBeLessThanOrEqual(LIMIT)
      expect(other).toBeLessThan(1)
      expect(seen.awayFor).toBeLessThan(700)
      // At rest: exactly in its place, nothing written to it, and the height that can be scrolled never changed.
      expect([seen.end, seen.atRest]).toEqual([0, ''])
      expect(seen.heights).toHaveLength(1)
    }
    expect(errors).toEqual([])
  })

  test('a flick bounces once: its tail neither holds the content stretched nor starts a second bounce', async ({ page }) => {
    await sidebar(page)
    const { rows } = await gesture(
      page,
      () => scrollTo(page, 0),
      () => flick(page, 5400),
      700,
    )
    const seen = read(rows)
    expect(-seen.lowest).toBeGreaterThan(3)
    expect(-seen.lowest).toBeLessThanOrEqual(LIMIT)
    // The tail lasts more than a second. The content is back long before it ends.
    expect(seen.awayFor).toBeLessThan(700)
    const deepest = rows.findIndex((row) => row.y === seen.lowest)
    expect(rows.slice(deepest).every((row, index, all) => index === 0 || row.y >= all[index - 1].y - 0.5), 'on its way back it never turns again').toBe(true)
    expect(seen.end).toBe(0)
  })

  test('a flick against the edge the content already stands at stretches it once and lets go long before the tail ends', async ({ page, browserName }) => {
    // The events of a flick are a frame or two apart. In WebKit a test's wheel event is sent after the page's next
    // frame, and lands a frame early or late for the time its distance was worked out for: the page hears a wheel that
    // slows down and speeds up in turn, not a tail. (What tells a tail is the same code in every browser, with exact
    // times in src/lib/edge-bounce.test.ts; a push against an edge in WebKit is the next test.)
    test.skip(browserName === 'webkit', 'a flick cannot be sent to WebKit as a trackpad sends it: each event of a test arrives a frame early or late')
    await sidebar(page)
    // Upwards, at the top: every event of it pushes against the edge, for more than a second.
    const { rows } = await gesture(
      page,
      () => scrollTo(page, 0),
      () => flick(page, -5400),
      700,
      noTail,
    )
    const seen = read(rows)
    expect(seen.highest).toBeGreaterThan(20)
    expect(seen.highest).toBeLessThanOrEqual(LIMIT)
    expect(-seen.lowest).toBeLessThan(1)
    // The tail lasts about 1.3 s. Followed to its end, it would hold the content out for all of that time.
    expect(seen.awayFor).toBeLessThan(1000)
    const furthest = rows.findIndex((row) => row.y === seen.highest)
    expect(rows.slice(furthest).every((row, index, all) => index === 0 || row.y <= all[index - 1].y + 0.5), 'on its way back it never turns again').toBe(true)
    expect([seen.end, seen.atRest]).toEqual([0, ''])
    expect(rows.at(-1)!.top).toBe(0)
  })

  test('a slow push against an edge stretches with growing resistance and springs back once the wheel stops', async ({ page }) => {
    const { max } = await sidebar(page)
    const reached: number[] = []
    const { rows } = await gesture(
      page,
      () => scrollTo(page, max),
      async () => {
        reached.length = 0
        for (let step = 0; step < 6; step++) {
          await slowPush(page, 6)
          reached.push(-(await offsetNow(page)))
        }
      },
      900,
      // One stretch from the first step to the last: let go in between, the content would have fallen back a little.
      letGo,
    )
    for (let index = 1; index < reached.length; index++) expect(reached[index], `step ${index}`).toBeGreaterThan(reached[index - 1])
    expect(reached[1] - reached[0]).toBeGreaterThan(reached[5] - reached[4])
    expect(reached[5]).toBeLessThan(LIMIT)
    const seen = read(rows)
    expect([seen.end, seen.atRest]).toEqual([0, ''])
    expect(seen.heights).toHaveLength(1)
  })

  test('a slow scroll to an edge stops there without a bounce', async ({ page }) => {
    const { max } = await sidebar(page)
    await scrollTo(page, max - 60)
    const from = await mark(page)
    // Exactly to the end and no further: one more event would be a push against it.
    await wheel(page, Array.from({ length: 10 }, () => 6))
    await page.waitForTimeout(500)
    const rows = await since(page, from)
    expect(rows.at(-1)!.top).toBe(max)
    expect([read(rows).lowest, read(rows).highest]).toEqual([0, 0])
  })

  test('a scroll back the other way is followed at once', async ({ page }) => {
    const { max } = await sidebar(page)
    // Back in one step, as a notch of a mouse wheel, and in three, as fingers on a trackpad. The one step tells apart
    // what the three cannot: a stretch that the first step back only let go would be given up at the second.
    for (const back of [[-90], [-30, -30, -30]]) {
      const how = back.length === 1 ? 'back in one step' : 'back in three steps'
      // A push against the bottom, and straight back while the content is still stretched.
      const { rows, heard } = await gesture(
        page,
        () => scrollTo(page, max),
        async () => {
          await slowPush(page, 40)
          await wheel(page, back)
        },
        300,
        (heard, rows) => {
          // The stretch is let go once the wheel has been quiet for 110 ms: a turn that the page was handed later
          // than that met a content on its way back, and not a stretch.
          const gone = letGo(heard)
          if (gone) return gone
          // The content is looked at once it has had 0.1 s of frames since the turn. A stretch that the turn merely
          // let go springs back in 0.4 s: it is still out by more than half after 0.1 s and by a fifth after 0.18 s
          // (and by less than the check below allows after about 0.24 s). On a page that was held up just then the content
          // can have had more than that by the time it is looked at: such a try cannot tell the two apart.
          const look = afterTheTurn(rows, heard, 1)
          if (!look) return 'the page was not given a tenth of a second of frames after the turn'
          return look.had > 180 ? `the content was looked at after ${Math.round(look.had)} ms of frames since the turn: too late to tell a stretch that was given up from one that was let go` : null
        },
      )
      // A stretch only grows while the wheel pushes: the furthest it had been is where it stood when the wheel turned.
      const { most: stretched } = atTheTurn(rows, heard, 1)
      expect(stretched, `stretched when the wheel turns, ${how}`).toBeGreaterThan(30)
      // The browser scrolled by all of it, and after 0.1 s of frames since the turn next to nothing of the stretch
      // is left: a stretch that was merely let go would still be out by a fifth of it or more.
      expect(max - rows.at(-1)!.top, `scrolled, ${how}`).toBe(90)
      expect(-afterTheTurn(rows, heard, 1)!.row.y, `after 0.1 s of frames since the turn, ${how}`).toBeLessThan(stretched * LEFT)
      expect(rows.at(-1)!.y).toBe(0)
    }
  })

  test('a scroll back in the middle of a bounce ends the bounce: the content is in its place a moment later, and stays there', async ({ page }) => {
    const { max } = await sidebar(page)
    // A whole number of steps away, as for the hard scroll above: the content arrives fast, and bounces.
    const way = Math.min(4, Math.floor(max / 120)) * 120
    for (const direction of [1, -1]) {
      /** Whether the page showed the content on its way out. */
      let out = false
      const { rows, heard } = await gesture(
        page,
        () => scrollTo(page, direction > 0 ? max - way : way),
        async () => {
          // Exactly to the end and not one event further…
          await wheel(page, Array.from({ length: way / 120 }, () => 120 * direction))
          // …and back as soon as the page shows the content on its way out. (A browser scrolls a frame or three after
          // it has handed out the wheel event: a turn that is sent at once is there before the content has arrived.)
          out = await page.waitForFunction(() => (window as unknown as { __rows: Row[] }).__rows.at(-1)!.y !== 0, null, { timeout: 1500 }).then(
            () => true,
            () => false,
          )
          // A content that never went out is not turned back: what is wrong with that is said below.
          if (out) await wheel(page, [-30 * direction, -30 * direction, -30 * direction])
        },
        500,
        (heard, rows, scrolled) => {
          // A content that was never turned back: what is wrong with that is said below.
          if (!heard.some((event) => Math.sign(event.delta) === -direction)) return null
          // A bounce begins with the scroll event that tells the scroll area of the arrival, at the time that event
          // carries: in Chromium the moment the page is handed the step that arrived (0.2 to 0.5 ms before it), in
          // WebKit a frame later (6 to 20 ms after it). It is at its furthest 0.07 s after it began. Left alone, it
          // is back to a fifth of its furthest a quarter of a second after it began (and to less than the check
          // below allows about 0.31 s after it began). The content is looked at once it has had 0.1 s of frames since the
          // turn: when that is more than a quarter of a second after the bounce began, a try cannot be sure to tell
          // an ignored turn, and says nothing about the turn. (By the events and the frames: when to turn is taken
          // from what the page shows, whether the try counts is not.)
          const began = scrolled.find((event) => (direction > 0 ? event.top >= max - 1 : event.top <= 1))
          const look = afterTheTurn(rows, heard, direction)
          if (!began) return 'the page heard of no scroll that reached the edge'
          if (!look) return 'the page was not given a tenth of a second of frames after the turn'
          const age = look.state - began.t
          return age > 250 ? `the content was looked at ${Math.round(age)} ms after the bounce began: too late in the bounce to say whether the turn ended it` : null
        },
      )
      const where = direction > 0 ? 'at the bottom' : 'at the top'
      expect(out, `the content bounces when it arrives ${where}`).toBe(true)
      const { most } = atTheTurn(rows, heard, direction)
      expect(most, `the bounce is out when the wheel turns ${where}`).toBeGreaterThan(3)
      expect(most).toBeLessThanOrEqual(LIMIT)
      // After 0.1 s of frames since the turn next to nothing of the furthest it had been is left. A bounce that ran
      // on would still be out by a fifth of its furthest then, and by more after a turn that came earlier: the tries
      // that count are the ones in which the content is looked at early enough.
      expect(-direction * afterTheTurn(rows, heard, direction)!.row.y, `after 0.1 s of frames since the turn ${where}`).toBeLessThan(most * LEFT)
      // In its place once it has had a quarter of a second of frames since the turn, and from then on: nothing goes
      // out a second time. By the frames, like the look above, and not by the clock: a row shows what the frame
      // before it made, and after a page was held up for a moment that frame is older than the clock says. (A try
      // counts only when the page went without its frames for less than 64 ms in all: the half second after the
      // gesture then holds that quarter of a second, and rows after it.)
      const rest = afterTheTurn(rows, heard, direction, 250)
      expect(rest, `the content had a quarter of a second of frames after the turn ${where}`).not.toBeNull()
      const after = rows.slice(rest!.index)
      expect(after.every((row) => row.y === 0), `at rest from 0.25 s of frames after the turn ${where}`).toBe(true)
      // It never crossed to the other side, and the browser scrolled back by all of the wheel's way.
      expect(Math.max(...rows.map((row) => direction * row.y))).toBeLessThan(1)
      expect(direction > 0 ? max - rows.at(-1)!.top : rows.at(-1)!.top).toBe(90)
      expect(rows.at(-1)!.willChange).toBe('')
    }
  })

  test('the page behind never scrolls along, although here it could', async ({ page }) => {
    const { nav, max } = await sidebar(page)
    expect(await nav.evaluate((element) => getComputedStyle(element).overscrollBehaviorY)).toBe('contain')
    // The application's own page has nothing to scroll behind the sidebar, so a wheel that is handed on would change
    // nothing that could be seen. Here the page is made tall: whatever the sidebar hands on scrolls it.
    await page.addStyleTag({ content: 'html, body { height: auto !important; overflow: visible !important } body::after { content: ""; display: block; height: 3000px }' })
    expect(await page.evaluate(() => document.scrollingElement!.scrollHeight - window.innerHeight), 'the page behind can scroll').toBeGreaterThan(1000)
    const behind = () => page.evaluate(() => document.scrollingElement!.scrollTop)
    const page_ = (top: number) => page.evaluate((to) => document.scrollingElement!.scrollTo(0, to), top)
    /** Wheels against an end of the sidebar, with the page behind where it could scroll in that direction. */
    const push = async (direction: 1 | -1) => {
      await page_(direction > 0 ? 0 : 200)
      await scrollTo(page, direction > 0 ? max : 0)
      // The page has moved, and the sidebar with it: the pointer goes to the part of the sidebar that is in view,
      // and the sidebar is what lies under it. (A wheel beside the sidebar scrolls the page, and proves nothing.)
      const at = await nav.evaluate((element) => {
        const box = element.getBoundingClientRect()
        const point = { x: box.left + box.width / 2, y: (Math.max(box.top, 0) + Math.min(box.bottom, window.innerHeight)) / 2 }
        return { ...point, over: element.contains(document.elementFromPoint(point.x, point.y)) }
      })
      expect(at.over, 'the pointer is over the sidebar').toBe(true)
      await page.mouse.move(at.x, at.y)
      const before = await behind()
      // Several gestures, each beginning at the end: what a browser hands on, it hands on from the first event.
      for (let gesture = 0; gesture < 3; gesture++) {
        await wheel(page, Array.from({ length: 6 }, () => 120 * direction))
        await page.waitForTimeout(400)
      }
      return (await behind()) - before
    }
    expect(await push(1), 'at the bottom').toBe(0)
    expect(await push(-1), 'at the top').toBe(0)
    // The same without the containment: now the page does scroll. (Otherwise the lines above would prove nothing.)
    await page.addStyleTag({ content: 'nav[aria-label="Main navigation"] { overscroll-behavior: auto !important }' })
    expect(await push(1), 'handed on at the bottom without the containment').toBeGreaterThan(50)
    expect(await push(-1), 'handed on at the top without the containment').toBeLessThan(-50)
  })

  test('the keyboard scrolls as before and never bounces, and neither does a focus that scrolls into view', async ({ page, browserName }) => {
    const { nav, max } = await sidebar(page)
    await nav.getByRole('link').first().focus()
    const from = await mark(page)
    const top = () => page.evaluate(() => (window as unknown as { __scroller: HTMLElement }).__scroller.scrollTop)
    // Where a key scrolls to is the browser's business (one of them stops a few pixels before the end): what counts is
    // that it scrolls, all the way, as it did before.
    for (const [key, where] of [['End', 'end'], ['Home', 'start'], ['PageDown', 'on'], ['PageUp', 'start'], ['End', 'end'], ['Home', 'start']] as const) {
      await page.keyboard.press(key)
      if (where === 'end') await expect.poll(top, key).toBeGreaterThan(max - 20)
      else if (where === 'start') await expect.poll(top, key).toBeLessThan(20)
      else await expect.poll(top, key).toBeGreaterThan(100)
      await page.waitForTimeout(250)
    }
    // Through every item and out of the sidebar again: each one scrolls into view.
    const links = await nav.getByRole('link').count()
    const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab'
    let deepest = 0
    for (let step = 0; step < links + 10; step++) {
      await page.keyboard.press(tab)
      deepest = Math.max(deepest, await top())
    }
    expect(deepest).toBeGreaterThan(max - 20)
    await page.waitForTimeout(300)
    const seen = read(await since(page, from))
    expect([seen.lowest, seen.highest, seen.atRest]).toEqual([0, 0, ''])
  })

  test('a search of the page still finds an item that is out of view, and bringing it into view does not bounce', async ({ page, browserName }, info) => {
    const { nav, max } = await sidebar(page)
    const last = nav.getByRole('link').last()
    const label = (await last.innerText()).trim()
    expect(label.length).toBeGreaterThan(2)
    await scrollTo(page, 0)
    /** Whether the match of the search, the text that is selected, stands inside the part of the sidebar that shows. */
    const inView = () =>
      nav.evaluate((scroller) => {
        const selection = getSelection()
        if (!selection?.rangeCount) return false
        const [box, view] = [selection.getRangeAt(0).getBoundingClientRect(), scroller.getBoundingClientRect()]
        return box.height > 0 && box.top >= view.top && box.bottom <= view.bottom
      })
    expect(await last.evaluate((item) => item.getBoundingClientRect().top > item.closest('nav')!.getBoundingClientRect().bottom), 'the item is below what shows').toBe(true)
    const from = await mark(page)
    // The find bar of a browser cannot be driven from a test. This is the same search, asked for by a script: it
    // selects the next match. The label may stand elsewhere on the page as well: on to the next match until it is the
    // one in the sidebar.
    const found = await page.evaluate((text) => {
      const search = (window as unknown as { find(text: string, caseSensitive: boolean, backwards: boolean, wrap: boolean): boolean }).find.bind(window)
      const scroller = document.querySelector('nav[aria-label="Main navigation"]')!
      getSelection()?.removeAllRanges()
      for (let attempt = 0; attempt < 40; attempt++) {
        if (!search(text, false, false, true)) return 'not found'
        if (scroller.contains(getSelection()?.anchorNode ?? null)) return 'in the sidebar'
      }
      return 'only elsewhere'
    }, label)
    // Nothing keeps what is out of view from the search.
    expect(found).toBe('in the sidebar')
    await page.waitForTimeout(400)
    // WebKit brings the match of a scripted search into view, as a find bar does. Chromium only selects it, and scrolls
    // no scroll area inside a page for it, whatever that area is made of: there the match is brought into view the
    // way a browser reveals anything it is asked to show.
    const bySearch = await inView()
    info.annotations.push({ type: 'the match came into view', description: bySearch ? 'by the search itself' : 'when it was asked for: the scripted search of this browser does not scroll a scroll area' })
    if (browserName === 'webkit') expect(bySearch).toBe(true)
    if (!bySearch) {
      await page.evaluate(() => getSelection()!.anchorNode!.parentElement!.scrollIntoView({ block: 'nearest' }))
      await page.waitForTimeout(400)
    }
    expect(await inView()).toBe(true)
    const rows = await since(page, from)
    expect(rows.at(-1)!.top).toBeGreaterThan(max - 200)
    // The scroll that revealed it was the browser's own, not the wheel's: nothing bounced.
    expect([read(rows).lowest, read(rows).highest, read(rows).atRest]).toEqual([0, 0, ''])
  })

  test('nothing bounces when there is nothing to scroll', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1400 })
    await seedSettings(page, { previewAutoplay: 'off' })
    await page.goto('/patterns')
    const nav = page.getByRole('navigation', { name: 'Main navigation' })
    await expect(nav).toBeVisible()
    const fits = await nav.evaluate((scroller) => scroller.scrollHeight <= scroller.clientHeight)
    expect(fits).toBe(true)
    const box = (await nav.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    for (const delta of [120, 120, 120, -120, -120, -120, 8, 8, 8]) {
      await page.mouse.wheel(0, delta)
      await page.waitForTimeout(20)
      expect(await nav.locator('[data-edge-bounce-content]').getAttribute('style')).toBeNull()
    }
  })

  test('with reduced motion nothing moves: the reached edge is marked for a moment, and the setting is followed while the page is open', async ({ page }) => {
    const { max } = await sidebar(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const marks = () => page.locator('[data-edge-signal]').evaluateAll((bars) => bars.map((bar) => `${bar.getAttribute('data-edge-signal')}: ${Number(getComputedStyle(bar).opacity) > 0.9 ? 'shown' : Number(getComputedStyle(bar).opacity) < 0.1 ? 'hidden' : 'between'}`))
    expect(await marks()).toEqual(['top: hidden', 'bottom: hidden'])
    for (const [direction, edge] of [[1, 'bottom'], [-1, 'top']] as const) {
      await scrollTo(page, max / 2)
      const from = await mark(page)
      await wheel(page, Array.from({ length: 14 }, () => 120 * direction))
      await expect.poll(marks).toEqual(edge === 'bottom' ? ['top: hidden', 'bottom: shown'] : ['top: shown', 'bottom: hidden'])
      await expect.poll(marks, { timeout: 3000 }).toEqual(['top: hidden', 'bottom: hidden'])
      const seen = read(await since(page, from))
      expect([seen.lowest, seen.highest, seen.atRest]).toEqual([0, 0, ''])
    }
    // A push against the edge is marked too, and nothing stretches.
    await slowPush(page, 8, -1)
    await expect.poll(marks).toEqual(['top: shown', 'bottom: hidden'])
    // Switched off again while the page is open: it bounces as before, and no mark is left.
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect.poll(marks).toEqual(['top: hidden', 'bottom: hidden'])
    await page.waitForTimeout(200)
    const from = await mark(page)
    await slowPush(page, 12, -1)
    expect(read(await since(page, from)).highest).toBeGreaterThan(5)
  })

  test('with reduced motion the mark fades in and out, in about 150 ms each, and stays for a moment in between', async ({ page }) => {
    const { max } = await sidebar(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const bar = page.locator('[data-edge-signal="bottom"]')
    // The application cuts every transition short while motion is reduced. Not this one: a fade moves nothing.
    expect(await bar.evaluate((element) => [getComputedStyle(element).transitionProperty, getComputedStyle(element).transitionDuration])).toEqual(['opacity', '0.15s'])
    // Every change of the mark with its time, and how opaque the bar is in every frame.
    await bar.evaluate((element) => {
      const log = { changes: [] as Array<{ t: number; shown: boolean }>, frames: [] as Array<{ t: number; opacity: number }> }
      Object.assign(window, { __mark: log })
      new MutationObserver(() => log.changes.push({ t: performance.now(), shown: element.hasAttribute('data-shown') })).observe(element, { attributes: true, attributeFilter: ['data-shown'] })
      const tick = (t: number) => {
        log.frames.push({ t, opacity: Number(getComputedStyle(element).opacity) })
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    const { rows } = await gesture(
      page,
      async () => {
        // Two whole steps from the edge (see the hard scroll above).
        await scrollTo(page, max - 240)
        // What an earlier try left in the record is not part of this one.
        await page.evaluate(() => {
          const log = (window as unknown as { __mark: { changes: unknown[]; frames: unknown[] } }).__mark
          log.changes.length = 0
          log.frames.length = 0
        })
      },
      () => wheel(page, Array.from({ length: 10 }, () => 120)),
      1600,
    )
    const log = await page.evaluate(() => (window as unknown as { __mark: { changes: Array<{ t: number; shown: boolean }>; frames: Array<{ t: number; opacity: number }> } }).__mark)
    // Shown once, and taken away once.
    expect(log.changes.map((change) => change.shown)).toEqual([true, false])
    const [shown, hidden] = log.changes.map((change) => change.t)
    expect(hidden - shown).toBeGreaterThan(500)
    expect(hidden - shown).toBeLessThan(1000)
    const between = (start: number, end: number) => log.frames.filter((frame) => frame.t >= start && frame.t < end).map((frame) => frame.opacity)
    // On its way in and on its way out it is seen half there: it fades, it does not jump.
    const partly = (values: number[]) => values.filter((value) => value > 0.05 && value < 0.95).length
    expect(partly(between(shown, shown + 220)), 'frames in which the bar is partly there while it comes').toBeGreaterThan(2)
    expect(partly(between(hidden, hidden + 220)), 'frames in which the bar is partly there while it goes').toBeGreaterThan(2)
    // There for all of the time in between, gone afterwards, and never anything but a change of opacity.
    expect(Math.min(...between(shown + 250, hidden))).toBeGreaterThan(0.99)
    expect(Math.max(...between(hidden + 300, hidden + 600))).toBeLessThan(0.01)
    const seen = read(rows)
    expect([seen.lowest, seen.highest, seen.atRest]).toEqual([0, 0, ''])
  })

  test('the focus ring of the last item is whole while the content is stretched', async ({ page, browserName }) => {
    const { nav, max } = await sidebar(page)
    const last = nav.getByRole('link').last()
    // Reached with the keyboard, so the ring shows.
    await nav.getByRole('link').nth(-2).focus()
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
    await expect(last).toBeFocused()
    await scrollTo(page, max)
    /** Where the item is, what cuts off around it, and where its ring is drawn. */
    const look = () =>
      last.evaluate((item) => {
        const box = item.getBoundingClientRect()
        const frame = item.closest('[data-edge-bounce-content]')!.parentElement!.getBoundingClientRect()
        const view = item.closest('nav')!.getBoundingClientRect()
        const style = getComputedStyle(item)
        return {
          top: box.top,
          // The ring lies inside the item: it is whole when the item is.
          ring: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineOffset}`,
          whole: box.top >= Math.max(frame.top, view.top) && box.bottom <= Math.min(frame.bottom, view.bottom) && box.left >= view.left && box.right <= view.right,
          // When the look was taken, by the clock the events of the wheel are stamped with.
          at: performance.now(),
        }
      })
    /**
     * The content is let go once the wheel has been quiet for 110 ms, and a look is one more round trip after the last
     * event: one that came later than that saw the content on its way back, and says nothing about a stretch.
     */
    const late = (looked: { at: number }) => (heard: Heard[]) => {
      const after = looked.at - heard.at(-1)!.t
      return after >= QUIET - 10 ? `the look came ${Math.round(after)} ms after the last event of the wheel: the content had been let go` : null
    }
    const rest = await look()
    expect(rest).toMatchObject({ ring: 'solid 2px -2px', whole: true })
    let stretched = rest
    await gesture(
      page,
      () => scrollTo(page, max),
      async () => {
        await slowPush(page, 24)
        stretched = await look()
      },
      0,
      (heard) => late(stretched)(heard),
    )
    // It has moved up with the content, and nothing of it is cut off.
    expect(rest.top - stretched.top).toBeGreaterThan(15)
    expect(stretched).toMatchObject({ ring: 'solid 2px -2px', whole: true })
    // The first item, at the other end, pushed down.
    let first = { pushedDown: 0, whole: false, at: 0 }
    await gesture(
      page,
      async () => {
        await page.waitForTimeout(700)
        await scrollTo(page, 0)
      },
      async () => {
        await slowPush(page, 24, -1)
        first = await nav.locator('button, a').first().evaluate((item) => {
          const box = item.getBoundingClientRect()
          const frame = item.closest('[data-edge-bounce-content]')!.parentElement!.getBoundingClientRect()
          const view = item.closest('nav')!.getBoundingClientRect()
          return { pushedDown: box.top - frame.top, whole: box.top >= Math.max(frame.top, view.top) && box.bottom <= Math.min(frame.bottom, view.bottom), at: performance.now() }
        })
      },
      0,
      (heard) => late(first)(heard),
    )
    expect(first.pushedDown).toBeGreaterThan(15)
    expect(first.whole).toBe(true)
  })

  test('a bounce lays nothing out, and nothing runs once it is over', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'the counters of the browser are read through its debugging protocol')
    await page.addInitScript(() => {
      const asked = { frames: 0 }
      Object.assign(window, { __asked: asked })
      const original = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (callback) => {
        asked.frames += 1
        return original(callback)
      }
    })
    await page.setViewportSize({ width: 1280, height: 520 })
    await seedSettings(page, { previewAutoplay: 'off' })
    await page.goto('/patterns')
    const nav = page.getByRole('navigation', { name: 'Main navigation' })
    await openEverything(page)
    const box = (await nav.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await nav.evaluate((scroller) => (scroller.scrollTop = scroller.scrollHeight))
    await page.waitForTimeout(400)
    const session = await page.context().newCDPSession(page)
    await session.send('Performance.enable')
    const layouts = async () => (await session.send('Performance.getMetrics')).metrics.find((metric) => metric.name === 'LayoutCount')!.value
    const frames = () => page.evaluate(() => (window as unknown as { __asked: { frames: number } }).__asked.frames)
    const moved = nav.locator('[data-edge-bounce-content]')
    // At rest, before anything: no frame is asked for.
    const idle = await frames()
    await page.waitForTimeout(500)
    expect(await frames(), 'frames asked for at rest').toBe(idle)
    // Stretched, let go, back at rest: a new transform in every frame, and not one layout from the first to the last.
    const before = await layouts()
    await slowPush(page, 24)
    await expect(moved).toHaveAttribute('style', /translate3d/)
    const running = await frames()
    await expect(moved).not.toHaveAttribute('style', /translate3d/, { timeout: 2000 })
    expect(await frames(), 'frames while it springs back').toBeGreaterThan(running + 5)
    expect(await layouts(), 'layouts from the beginning of the bounce to its end').toBe(before)
    // Over: nothing is written to the content any more, and the loop has stopped.
    expect((await moved.getAttribute('style')) ?? '').toBe('')
    const after = await frames()
    await page.waitForTimeout(500)
    expect(await frames(), 'frames asked for once it is over').toBe(after)
    // The same for the bounce of an arrival: the wheel scrolls to the end, which is the browser's own work, and the
    // content goes out and comes back without a layout. (Nothing here checks what the page heard of the wheel, so
    // that nothing but the scroll area asks for frames: on a machine that holds an event back the content creeps to
    // the end and does not bounce. Then there is nothing to count, and the wheel is sent again.)
    let bounced = false
    for (let attempt = 0; attempt < 3 && !bounced; attempt++) {
      await nav.evaluate((scroller) => (scroller.scrollTop = scroller.scrollHeight - scroller.clientHeight - 480))
      await page.waitForTimeout(600)
      const from = await layouts()
      const out = moved.evaluate(
        (element) =>
          new Promise<boolean>((resolve) => {
            const observer = new MutationObserver(() => /translate3d/.test(element.getAttribute('style') ?? '') && done(true))
            const timer = setTimeout(() => done(false), 1500)
            const done = (seen: boolean) => {
              observer.disconnect()
              clearTimeout(timer)
              resolve(seen)
            }
            observer.observe(element, { attributes: true, attributeFilter: ['style'] })
          }),
      )
      await wheel(page, [120, 120, 120, 120])
      bounced = await out
      if (!bounced) continue
      await expect(moved).not.toHaveAttribute('style', /translate3d/, { timeout: 2000 })
      expect(await layouts(), 'layouts from an arrival to the end of its bounce').toBe(from)
      const over = await frames()
      await page.waitForTimeout(500)
      expect(await frames(), 'frames asked for once the bounce of an arrival is over').toBe(over)
    }
    expect(bounced, 'the content bounced at an arrival, in three tries').toBe(true)
  })
})
