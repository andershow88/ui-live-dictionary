import { describe, expect, it } from 'vitest'
import { EDGE_BOUNCE, EdgeBounce, velocityFor, type EdgeBounceTuning } from './edge-bounce'

/**
 * A scroll area as a browser runs it: wheel events scroll at once (clamped at the ends), every change of the position
 * is reported, and a frame comes every 1000 / 60 ms.
 */
function area({ max = 1000, top = 0, reduced = false, tuning = EDGE_BOUNCE as EdgeBounceTuning } = {}) {
  const model = new EdgeBounce(tuning)
  /** How far there is to scroll by now. */
  let extent = max
  model.setExtent(max)
  model.setReducedMotion(reduced)
  model.place(top)
  const state = { top, now: 1000, peak: 0, lowest: 0, frames: 0 }
  const note = () => {
    state.peak = Math.max(state.peak, model.offset)
    state.lowest = Math.min(state.lowest, model.offset)
  }
  const frame = () => {
    if (!model.active) return
    state.frames += 1
    model.frame(state.now)
    note()
  }
  return {
    model,
    state,
    /** Lets time pass, frame by frame. */
    wait(ms: number) {
      for (const end = state.now + ms; state.now < end; ) {
        state.now = Math.min(end, state.now + 1000 / 60)
        frame()
      }
    },
    /**
     * One wheel event: the model hears of it first, then the browser scrolls. `at` is the time the event carries: a
     * browser hands a wheel event out shortly before the frame it belongs to, with the time it happened at.
     */
    wheel(delta: number, at = state.now) {
      model.wheel(delta, at)
      const next = Math.min(extent, Math.max(0, state.top + delta))
      if (next !== state.top) {
        state.top = next
        model.scroll(next, at)
      }
      note()
    },
    /** There is more, or less, to scroll: a group was opened or folded, or the area changed its size. */
    resize(to: number) {
      extent = to
      model.setExtent(to)
    },
    /** A scroll nobody turned a wheel for: the keyboard, a focus, a script. */
    jump(to: number) {
      state.top = to
      model.scroll(to, state.now)
      note()
    },
  }
}

/** Wheel events one frame apart. */
function wheels(scroller: ReturnType<typeof area>, deltas: number[], gap = 1000 / 60) {
  for (const delta of deltas) {
    scroller.wheel(delta)
    scroller.wait(gap)
  }
}

/** What a trackpad sends after a flick: the speed falls away over about a second. */
const tail = (from: number, sign = 1) => Array.from({ length: 70 }, (_, index) => sign * Math.round(from * 0.955 ** index)).filter((delta) => Math.abs(delta) >= 1)

describe('a fast scroll that arrives at an edge', () => {
  it('overshoots once, in the direction of the scroll, and is back at exactly zero within 600 ms', () => {
    const bottom = area({ top: 600 })
    wheels(bottom, [120, 120, 120, 120])
    expect(bottom.state.top).toBe(1000)
    expect(bottom.model.active).toBe(true)
    bottom.wait(600)
    // Scrolling down moves the content up: the overshoot goes on upwards.
    expect(bottom.state.lowest).toBeLessThan(-4)
    expect(bottom.state.lowest).toBeGreaterThanOrEqual(-EDGE_BOUNCE.maxOverscroll)
    expect(bottom.state.peak).toBeLessThan(1)
    expect(bottom.model.offset).toBe(0)
    expect(bottom.model.active).toBe(false)

    const top = area({ top: 400 })
    wheels(top, [-120, -120, -120, -120])
    top.wait(600)
    expect(top.state.peak).toBeGreaterThan(4)
    expect(top.state.peak).toBeLessThanOrEqual(EDGE_BOUNCE.maxOverscroll)
    expect(top.model.offset).toBe(0)
  })

  it('never overshoots further than the limit, however fast it arrives', () => {
    const scroller = area({ top: 0, max: 20000 })
    wheels(scroller, Array.from({ length: 20 }, () => 1200), 4)
    expect(scroller.state.top).toBe(20000)
    scroller.wait(700)
    expect(-scroller.state.lowest).toBeGreaterThan(EDGE_BOUNCE.maxOverscroll - 6)
    expect(-scroller.state.lowest).toBeLessThanOrEqual(EDGE_BOUNCE.maxOverscroll)
    expect(scroller.model.offset).toBe(0)
  })

  it('does not bounce when it arrives slowly', () => {
    const scroller = area({ top: 960 })
    // 8 px a frame: 480 px/s. The last event ends exactly at the edge (one more would be a push against it).
    wheels(scroller, [8, 8, 8, 8, 8])
    expect(scroller.state.top).toBe(1000)
    expect(scroller.model.active).toBe(false)
    scroller.wait(300)
    expect(scroller.state.lowest).toBe(0)
  })

  it('starts with half of the arrival velocity', () => {
    const scroller = area({ top: 760 })
    // 60 px a frame: 3600 px/s, of which 1800 go into the spring.
    wheels(scroller, [60, 60, 60, 60])
    scroller.wait(400)
    const expected = (1800 / velocityFor(EDGE_BOUNCE.maxOverscroll)) * EDGE_BOUNCE.maxOverscroll
    expect(-scroller.state.lowest).toBeGreaterThan(expected * 0.85)
    expect(-scroller.state.lowest).toBeLessThan(expected * 1.05)
  })
})

describe('what is not a scroll of the wheel', () => {
  it('never bounces: the keyboard, a focus that scrolls into view, a script', () => {
    const scroller = area({ top: 500 })
    // End, with the smooth scrolling of a browser: 100 px a frame.
    for (let top = 600; top <= 1000; top += 100) {
      scroller.jump(top)
      scroller.wait(1000 / 60)
    }
    expect(scroller.model.active).toBe(false)
    // Home, at once.
    scroller.jump(0)
    scroller.wait(100)
    expect(scroller.model.active).toBe(false)
    expect([scroller.state.peak, scroller.state.lowest]).toEqual([0, 0])
  })

  it('nor does a scroll that follows a wheel of long ago, or one the other way', () => {
    const scroller = area({ top: 500 })
    scroller.wheel(40)
    scroller.wait(EDGE_BOUNCE.wheelDriven + 50)
    for (let top = 640; top <= 1000; top += 120) {
      scroller.jump(top)
      scroller.wait(1000 / 60)
    }
    expect(scroller.model.active).toBe(false)
    scroller.wheel(-40)
    for (const top of [1000 - 40, 1000]) {
      scroller.wait(1000 / 60)
      scroller.jump(top)
    }
    expect(scroller.model.active).toBe(false)
  })
})

describe('pushing against an edge', () => {
  it('stretches with growing resistance, never beyond the limit, and springs back once the wheel is quiet', () => {
    const scroller = area({ top: 1000 })
    const reached: number[] = []
    for (let step = 0; step < 40; step++) {
      wheels(scroller, [6, 6, 6])
      reached.push(-scroller.model.offset)
    }
    // Further with every push, by less each time.
    for (let index = 1; index < reached.length; index++) expect(reached[index]).toBeGreaterThan(reached[index - 1])
    expect(reached[2] - reached[1]).toBeGreaterThan(reached[30] - reached[29])
    expect(reached.at(-1)!).toBeLessThan(EDGE_BOUNCE.maxOverscroll)
    expect(reached.at(-1)!).toBeGreaterThan(60)
    // While the wheel goes on, nothing lets go.
    expect(scroller.model.active).toBe(true)
    scroller.wait(EDGE_BOUNCE.wheelQuiet + 40)
    expect(-scroller.model.offset).toBeLessThan(reached.at(-1)!)
    scroller.wait(600)
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
    expect(scroller.state.peak).toBeLessThan(1)
  })

  it('works at the top the other way round', () => {
    const scroller = area({ top: 0 })
    wheels(scroller, Array.from({ length: 30 }, () => -5))
    expect(scroller.model.offset).toBeGreaterThan(20)
    scroller.wait(800)
    expect(scroller.model.offset).toBe(0)
  })

  it('softens the steps of a mouse wheel instead of jumping', () => {
    const scroller = area({ top: 1000 })
    scroller.wheel(100)
    expect(scroller.model.offset).toBe(0)
    scroller.wait(1000 / 60)
    const first = -scroller.model.offset
    scroller.wait(60)
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(-scroller.model.offset)
    expect(-scroller.model.offset).toBeLessThan(33)
  })

  it('does nothing away from an edge', () => {
    const scroller = area({ top: 500 })
    wheels(scroller, [5, -5, 5, 5])
    expect(scroller.model.active).toBe(false)
  })

  it.each([
    [100, 32.59],
    [400, 58.67],
    [2000, 74.58],
  ])('is the rubber band of the specification: a wheel that has gone %i px past the edge holds the content %f px out', (travel, out) => {
    // offset = (1 − 1 / (x · c / d + 1)) · d with c = 0.55 and d = 80, whatever the values that ship are tuned to.
    const scroller = area({ top: 1000, tuning: { ...EDGE_BOUNCE, resistance: 0.55, maxOverscroll: 80 } })
    wheels(scroller, Array.from({ length: travel / 5 }, () => 5), 24)
    // The content follows the wheel with a short delay: just before the stretch would let go it has caught up.
    scroller.wait(80)
    expect(scroller.model.active).toBe(true)
    expect(Math.abs(-scroller.model.offset - out)).toBeLessThan(0.3)
  })

  it('takes the resistance and the limit from its values: half the limit and a stiffer band hold the content elsewhere', () => {
    const scroller = area({ top: 1000, tuning: { ...EDGE_BOUNCE, resistance: 0.3, maxOverscroll: 40 } })
    wheels(scroller, Array.from({ length: 80 }, () => 5), 24)
    scroller.wait(80)
    // (1 − 1 / (400 · 0.3 / 40 + 1)) · 40
    expect(Math.abs(-scroller.model.offset - 30)).toBeLessThan(0.3)
    // A push that finds the content on its way back goes on from there by the same band: further out, not to where
    // another band would have it.
    scroller.wait(EDGE_BOUNCE.wheelQuiet)
    const returning = -scroller.model.offset
    expect(returning).toBeGreaterThan(8)
    expect(returning).toBeLessThan(28)
    wheels(scroller, Array.from({ length: 6 }, () => 5), 24)
    expect(-scroller.model.offset).toBeGreaterThan(returning + 0.5)
    expect(-scroller.model.offset).toBeLessThan(returning + 6)
  })

  it('lets go when the content no longer stands at the edge: there is more to scroll under the stretch, and the wheel goes on', () => {
    const scroller = area({ top: 1000 })
    wheels(scroller, Array.from({ length: 30 }, () => 5), 24)
    const held = -scroller.model.offset
    expect(held).toBeGreaterThan(25)
    // A group opens: the bottom is 1000 px further down, and the same wheel now scrolls there.
    scroller.resize(2000)
    // The first step that finds the content off the edge lets it go from where it is: nothing is dropped.
    scroller.wheel(5)
    expect(-scroller.model.offset).toBe(held)
    scroller.wait(24)
    const left = [-scroller.model.offset]
    for (let event = 1; event < 30; event++) {
      wheels(scroller, [5], 24)
      left.push(-scroller.model.offset)
    }
    expect(scroller.state.top).toBe(1150)
    // It springs back as after any push, from standing still: a moment later it is nearly where it was, and a tenth
    // of a second later still half way out. (Given up as after a turn, it would be gone by then.)
    expect(left[0]).toBeGreaterThan(held * 0.9)
    expect(left[0]).toBeLessThan(held)
    expect(left[3]).toBeGreaterThan(held * 0.45)
    // The wheel was never quiet, and the content is back all the same: it does not ride along, stretched.
    expect(left[8]).toBeLessThan(held / 2)
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
    for (let index = 1; index < left.length; index++) expect(left[index]).toBeLessThanOrEqual(left[index - 1])
  })

  it('does the same at the top, when the position is no longer the first', () => {
    const scroller = area({ top: 0 })
    wheels(scroller, Array.from({ length: 30 }, () => -5), 24)
    const held = scroller.model.offset
    expect(held).toBeGreaterThan(25)
    // Content came in above, and the browser kept what was showing in place: the position is 300 now.
    scroller.jump(300)
    // Let go from where it is, and on its way back from there: not dropped.
    scroller.wheel(-5)
    expect(scroller.model.offset).toBe(held)
    scroller.wait(24)
    expect(scroller.model.offset).toBeGreaterThan(held * 0.9)
    expect(scroller.model.offset).toBeLessThan(held)
    wheels(scroller, Array.from({ length: 29 }, () => -5), 24)
    expect(scroller.state.top).toBe(150)
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
  })

  it('is at rest at once when nothing can scroll any more', () => {
    const scroller = area({ top: 1000 })
    wheels(scroller, Array.from({ length: 10 }, () => 8))
    expect(scroller.model.offset).toBeLessThan(-10)
    // A group is folded while the content is stretched: it fits now.
    scroller.resize(0)
    expect([scroller.model.offset, scroller.model.active]).toEqual([0, false])
    const bouncing = area({ top: 600 })
    wheels(bouncing, [120, 120, 120, 120])
    expect(bouncing.model.offset).toBeLessThan(-4)
    bouncing.resize(0)
    expect([bouncing.model.offset, bouncing.model.active]).toEqual([0, false])
  })
})

describe('the numbers of the specification', () => {
  it('are the ones that ship: whoever tunes the feel changes them here as well, so that it is a decision', () => {
    expect(EDGE_BOUNCE).toMatchObject({
      maxOverscroll: 80,
      resistance: 0.55,
      stiffness: 220,
      damping: 26,
      mass: 1,
      velocityThreshold: 600,
      velocityShare: 0.5,
      velocityWindow: 80,
      wheelQuiet: 110,
    })
  })

  it('bring a bounce and a stretch back to rest without a step that could be seen', () => {
    /** The content's distance, frame by frame, until it is at rest. */
    const home = (scroller: ReturnType<typeof area>) => {
      const out: number[] = []
      for (let frame = 0; scroller.model.active && frame < 200; frame++) {
        scroller.wait(1000 / 60)
        out.push(Math.abs(scroller.model.offset))
      }
      return out
    }
    const bounce = area({ top: 600 })
    wheels(bounce, [120, 120, 120, 120])
    const stretch = area({ top: 1000 })
    wheels(stretch, Array.from({ length: 60 }, () => 5), 24)
    for (const way of [home(bounce), home(stretch)]) {
      expect(way.length).toBeGreaterThan(10)
      expect(way.at(-1)).toBe(0)
      // The last place before rest is less than half a pixel from it: the step to rest is not one to be seen.
      expect(way.at(-2)!).toBeGreaterThan(0)
      expect(way.at(-2)!).toBeLessThan(0.5)
    }
  })
})

describe('every value that decides the feel is read where it is used', () => {
  /** The values that ship, with some of them changed. */
  const tuned = (changes: Partial<EdgeBounceTuning>): EdgeBounceTuning => ({ ...EDGE_BOUNCE, ...changes })
  /**
   * How far a spring carries content that leaves its place at `velocity` px/s before it turns back:
   * v / ω · exp(−ζ / √(1 − ζ²) · atan(√(1 − ζ²) / ζ)), with ω = √(k / m) and ζ = c / (2 · √(k · m)), for a spring that
   * swings (ζ below 1).
   */
  const carried = (velocity: number, { stiffness, damping, mass }: { stiffness: number; damping: number; mass: number }) => {
    const omega = Math.sqrt(stiffness / mass)
    const zeta = damping / (2 * Math.sqrt(stiffness * mass))
    const root = Math.sqrt(1 - zeta ** 2)
    return (velocity / omega) * Math.exp((-zeta / root) * Math.atan(root / zeta))
  }

  it('the speed an arrival has to have: 480 px/s bounce when 300 are asked for, and 3600 do not when 5000 are', () => {
    const slow = area({ top: 960, tuning: tuned({ velocityThreshold: 300 }) })
    // 8 px a frame, the arrival that is too slow for the 600 px/s that ship.
    wheels(slow, [8, 8, 8, 8, 8])
    expect(slow.state.top).toBe(1000)
    slow.wait(500)
    expect(-slow.state.lowest).toBeGreaterThan(4)
    expect(slow.model.offset).toBe(0)
    const fast = area({ top: 760, tuning: tuned({ velocityThreshold: 5000 }) })
    wheels(fast, [60, 60, 60, 60])
    expect(fast.state.top).toBe(1000)
    expect(fast.model.active).toBe(false)
    fast.wait(300)
    expect(fast.state.lowest).toBe(0)
  })

  it('the part of the arrival velocity: a quarter of 3600 px/s carries the content half as far as half of it does', () => {
    const scroller = area({ top: 760, tuning: tuned({ velocityShare: 0.25 }) })
    wheels(scroller, [60, 60, 60, 60])
    scroller.wait(500)
    // 900 px/s into the spring of the specification: 24.3 px, where the half that ships carries 48.6 px.
    expect(carried(900, EDGE_BOUNCE)).toBeCloseTo(24.32, 2)
    expect(-scroller.state.lowest).toBeGreaterThan(23.6)
    expect(-scroller.state.lowest).toBeLessThan(24.4)
  })

  it('the spring: a stiffer and lighter one carries the content less far and has it back sooner, and the hardest arrival still goes to the limit', () => {
    const spring = { stiffness: 600, damping: 36, mass: 0.6 }
    const scroller = area({ top: 760, tuning: tuned(spring) })
    wheels(scroller, [60, 60, 60, 60])
    let frames = 0
    for (; scroller.model.active && frames < 200; frames++) scroller.wait(1000 / 60)
    // 1800 px/s into this spring: 21.7 px, where the spring of the specification carries 48.6 px.
    expect(carried(1800, spring)).toBeCloseTo(21.68, 2)
    expect(carried(1800, EDGE_BOUNCE)).toBeCloseTo(48.63, 2)
    expect(-scroller.state.lowest).toBeGreaterThan(21)
    expect(-scroller.state.lowest).toBeLessThan(21.8)
    // At rest after a quarter of a second: the spring that ships takes nearly twice as long.
    expect(frames).toBeGreaterThan(8)
    expect(frames).toBeLessThan(18)
    expect(scroller.model.offset).toBe(0)
    // The fastest the content is ever sent off is what this spring reaches the limit with, and no more.
    const hardest = area({ top: 0, max: 20000, tuning: tuned(spring) })
    wheels(hardest, Array.from({ length: 20 }, () => 1200), 4)
    hardest.wait(700)
    expect(-hardest.state.lowest).toBeGreaterThan(EDGE_BOUNCE.maxOverscroll - 6)
    expect(-hardest.state.lowest).toBeLessThanOrEqual(EDGE_BOUNCE.maxOverscroll)
    expect(hardest.model.offset).toBe(0)
  })

  it('the limit, for a bounce as for a stretch: with 120 px the hardest arrival goes that far at either end, and a long push goes beyond 80', () => {
    const tuning = tuned({ maxOverscroll: 120 })
    const bottom = area({ top: 0, max: 20000, tuning })
    wheels(bottom, Array.from({ length: 20 }, () => 1200), 4)
    bottom.wait(800)
    expect(-bottom.state.lowest).toBeGreaterThan(114)
    expect(-bottom.state.lowest).toBeLessThanOrEqual(120)
    expect(bottom.model.offset).toBe(0)
    const top = area({ top: 20000, max: 20000, tuning })
    wheels(top, Array.from({ length: 20 }, () => -1200), 4)
    top.wait(800)
    expect(top.state.peak).toBeGreaterThan(114)
    expect(top.state.peak).toBeLessThanOrEqual(120)
    expect(top.model.offset).toBe(0)
    // A wheel that has gone 2000 px past the edge: (1 − 1 / (2000 · 0.55 / 120 + 1)) · 120 = 108.2 px.
    for (const sign of [1, -1]) {
      const pushing = area({ top: sign > 0 ? 1000 : 0, tuning })
      wheels(pushing, Array.from({ length: 400 }, () => sign * 5), 24)
      pushing.wait(80)
      expect(pushing.model.active).toBe(true)
      expect(Math.abs(-sign * pushing.model.offset - 108.2), sign > 0 ? 'at the bottom' : 'at the top').toBeLessThan(0.3)
    }
  })

  it('how quickly the content follows a step of the wheel: with 10 ms it is most of the way there after one frame', () => {
    const scroller = area({ top: 1000, tuning: tuned({ follow: 10 }) })
    scroller.wheel(100)
    scroller.wait(1000 / 60)
    // 32.59 px are asked for (the rubber band at 100 px), and 1 − exp(−16.7 / 10) of them are done: 26.44 px. With the
    // 40 ms that ship it is 11.11 px.
    expect(-scroller.model.offset).toBeCloseTo(26.44, 1)
  })

  it('how quickly a turn clears what is left: with 100 ms every frame takes away much less', () => {
    const scroller = area({ top: 1000, tuning: tuned({ reversal: 100 }) })
    wheels(scroller, Array.from({ length: 100 }, () => 6), 30)
    const left = [-scroller.model.offset]
    expect(left[0]).toBeGreaterThan(55)
    for (let frame = 0; frame < 8; frame++) {
      scroller.wheel(-10)
      scroller.wait(1000 / 60)
      left.push(-scroller.model.offset)
    }
    // exp(−16.7 / 100) = 0.846 of it is left after every frame, where the 28 ms that ship leave 0.551.
    for (let index = 1; index < left.length; index++) expect(left[index] / left[index - 1], `frame ${index}`).toBeCloseTo(0.8465, 3)
  })

  it('how long the wheel has to be quiet before a stretch lets go: with 300 ms it is held after 297, and on its way back after 337', () => {
    const scroller = area({ top: 1000, tuning: tuned({ wheelQuiet: 300 }) })
    wheels(scroller, Array.from({ length: 20 }, () => 8))
    // The last step was one frame ago.
    const held = -scroller.model.offset
    expect(held).toBeGreaterThan(30)
    scroller.wait(280)
    // Nothing has let go: the content has caught up with the wheel since. (With the 110 ms that ship it would be
    // most of the way back.)
    const caughtUp = -scroller.model.offset
    expect(caughtUp).toBeGreaterThanOrEqual(held)
    scroller.wait(40)
    expect(-scroller.model.offset).toBeLessThan(caughtUp)
    scroller.wait(100)
    expect(-scroller.model.offset).toBeLessThan(held / 2)
    scroller.wait(500)
    expect(scroller.model.offset).toBe(0)
  })

  it('and before a wheel that has had its bounce counts again: with 300 ms a notch every 200 ms is still the stroke that arrived', () => {
    const scroller = area({ top: 600, tuning: tuned({ wheelQuiet: 300 }) })
    // A quick stroke arrives and has its bounce.
    wheels(scroller, [100, 100, 100, 100, 100, 100], 45)
    expect(scroller.state.top).toBe(1000)
    expect(scroller.state.lowest).toBeLessThan(-3)
    // Then a notch every 200 ms. With the 110 ms that ship each of them pushes (see 'does not swallow a wheel that
    // is turned slowly after its bounce'). Here the wheel has never been quiet: the first notch finds the bounce on
    // its way back, and from the second on nothing moves and no frame is asked for.
    const moved: number[] = []
    for (let notch = 0; notch < 6; notch++) {
      scroller.wait(200 - 45)
      scroller.wheel(100)
      let most = 0
      for (let part = 0; part < 3; part++) {
        scroller.wait(15)
        most = Math.max(most, Math.abs(scroller.model.offset))
      }
      moved.push(most)
    }
    expect(moved[0]).toBeLessThan(4)
    expect(moved.slice(1)).toEqual([0, 0, 0, 0, 0])
    expect(scroller.model.active).toBe(false)
  })

  it("for how long after a wheel event a scroll counts as the wheel's own: with a second, one that reaches the end half a second later bounces", () => {
    const scroller = area({ top: 500, tuning: tuned({ wheelDriven: 1000 }) })
    scroller.wheel(40)
    scroller.wait(500)
    // 120 px a frame: the scroll that follows a wheel of long ago and does not bounce with the 300 ms that ship.
    for (let top = 640; top <= 1000; top += 120) {
      scroller.jump(top)
      scroller.wait(1000 / 60)
    }
    expect(scroller.model.active).toBe(true)
    scroller.wait(600)
    expect(-scroller.state.lowest).toBeGreaterThan(20)
    expect(scroller.model.offset).toBe(0)
  })

  it('how far back the arrival velocity reaches: taken from 160 ms, the scroll that was slow before its last 80 ms is too slow to bounce', () => {
    const scroller = area({ top: 1000 - 5 - 5 * 11.5, tuning: tuned({ velocityWindow: 160 }) })
    // 60 px/s for five frames, then 690 px/s for five: 410 px/s over all of it, which the 80 ms that ship leave behind.
    wheels(scroller, [1, 1, 1, 1, 1, 11.5, 11.5, 11.5, 11.5, 11.5])
    expect(scroller.state.top).toBe(1000)
    expect(scroller.model.active).toBe(false)
    scroller.wait(500)
    expect(scroller.state.lowest).toBe(0)
  })

  it('for how long the reached edge is marked while motion is reduced', () => {
    const scroller = area({ top: 600, reduced: true, tuning: tuned({ edgeSignal: 2000 }) })
    wheels(scroller, [120, 120, 120])
    const arrival = scroller.state.now
    scroller.wheel(120)
    expect(scroller.state.top).toBe(1000)
    expect(scroller.model.signal).toBe('bottom')
    expect(scroller.model.signalUntil - arrival).toBeCloseTo(2000, 6)
  })
})

describe('one bounce for one gesture', () => {
  it('ignores what a trackpad still sends after the flick that arrived', () => {
    const scroller = area({ top: 300 })
    wheels(scroller, tail(90))
    expect(scroller.state.top).toBe(1000)
    // One way out and back: the tail neither holds the content stretched nor starts a second bounce.
    const turns = (() => {
      const again = area({ top: 300 })
      const seen: number[] = []
      for (const delta of tail(90)) {
        again.wheel(delta)
        again.wait(1000 / 60)
        seen.push(again.model.offset)
      }
      again.wait(700)
      seen.push(again.model.offset)
      const deepest = seen.indexOf(Math.min(...seen))
      const after = seen.slice(deepest)
      return after.every((value, index) => index === 0 || value >= after[index - 1] - 0.3)
    })()
    expect(turns).toBe(true)
    scroller.wait(700)
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
  })

  it('takes a wheel that clearly speeds up again for a new gesture', () => {
    const scroller = area({ top: 700 })
    // The tail has almost run out (11 px a frame) when the fingers are back on the pad and flick again.
    wheels(scroller, tail(90).slice(0, 45))
    scroller.wait(40)
    const settled = -scroller.model.offset
    wheels(scroller, [10, 20, 40, 60, 60, 60, 60])
    expect(-scroller.model.offset).toBeGreaterThan(settled + 10)
  })

  it('does not take the tail itself for a new gesture when its events arrive unevenly', () => {
    // The same flick three ways: evenly, with gaps of any length, and held back and then delivered at once.
    const timings: Array<(index: number) => number> = [() => 16, (index) => [5, 31, 12, 44, 9, 26, 18, 60][index % 8], (index) => (index % 9 === 8 ? 90 : index % 9 < 4 ? 1 : 16)]
    for (const [way, gapAt] of timings.entries()) {
      const scroller = area({ top: 200 })
      const offsets: number[] = []
      let t = 0
      for (let index = 0; t < 1300; index++) {
        const gap = gapAt(index)
        t += gap
        scroller.wait(gap)
        scroller.wheel(Math.max(1, Math.round(5400 * Math.exp(-t / 330) * (gap / 1000))))
        offsets.push(-scroller.model.offset)
      }
      scroller.wait(400)
      const deepest = offsets.indexOf(Math.max(...offsets))
      expect(Math.max(...offsets), `way ${way}`).toBeGreaterThan(3)
      // Back from its one overshoot, the content never goes out again.
      expect(offsets.slice(deepest).every((value, index, all) => index === 0 || value <= all[index - 1] + 0.3), `way ${way}`).toBe(true)
      expect(scroller.model.offset, `way ${way}`).toBe(0)
    }
  })

  it('ignores a mouse wheel that is turned on after its bounce, however unevenly, until it has been quiet', () => {
    const scroller = area({ top: 400 })
    // Hard into the edge, and on: steps of the same size, 12 to 70 ms apart.
    for (const gap of [16, 16, 16, 16, 16, 16, 70, 12, 12, 12, 60, 14, 14, 14, 50, 12, 12, 12, 12]) {
      scroller.wheel(120)
      scroller.wait(gap)
    }
    // One overshoot, already on its way back while the wheel still turns, and nothing after it.
    expect(-scroller.model.offset).toBeLessThan(6)
    expect(-scroller.state.lowest).toBeLessThanOrEqual(EDGE_BOUNCE.maxOverscroll)
    scroller.wait(250)
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
    // It has been quiet: the next step is a push.
    scroller.wheel(120)
    scroller.wait(40)
    expect(-scroller.model.offset).toBeGreaterThan(5)
  })

  it('counts a push again after the wheel was quiet', () => {
    const scroller = area({ top: 700 })
    wheels(scroller, [120, 120, 120])
    wheels(scroller, [120, 120, 120])
    scroller.wait(700)
    expect(scroller.model.offset).toBe(0)
    wheels(scroller, [10, 10, 10, 10])
    expect(-scroller.model.offset).toBeGreaterThan(5)
  })

  it('lets go at once when a flick against the edge only slows down any more', () => {
    const scroller = area({ top: 1000 })
    const offsets: number[] = []
    for (const delta of tail(80)) {
      scroller.wheel(delta)
      scroller.wait(1000 / 60)
      offsets.push(-scroller.model.offset)
    }
    const furthest = offsets.indexOf(Math.max(...offsets))
    // The tail lasts more than a second. After six frames the wheel has lost a quarter of its speed; the speed that
    // is measured follows a few frames behind, and a tenth of a second later the content is on its way back.
    expect(furthest).toBeLessThan(19)
    expect(offsets[40]).toBeLessThan(2)
    scroller.wait(300)
    expect(scroller.model.offset).toBe(0)
  })

  it('tells the tail of a flick against the edge however its events arrive', () => {
    const timings: Array<(index: number) => number> = [() => 45, (index) => [5, 31, 12, 44, 9, 26, 18, 60][index % 8], (index) => (index % 9 === 8 ? 90 : index % 9 < 4 ? 1 : 16)]
    for (const [way, gapAt] of timings.entries()) {
      const scroller = area({ top: 1000 })
      let furthest = 0
      let halfway = 0
      let t = 0
      for (let index = 0; t < 1400; index++) {
        const gap = gapAt(index)
        t += gap
        scroller.wait(gap)
        scroller.wheel(Math.max(1, Math.round(4800 * Math.exp(-t / 350) * (gap / 1000))))
        furthest = Math.max(furthest, -scroller.model.offset)
        if (t >= 600 && !halfway) halfway = -scroller.model.offset
      }
      // The tail lasts 1.4 s; long before that the content is on its way back.
      expect(furthest, `way ${way}`).toBeGreaterThan(20)
      expect(halfway, `way ${way}`).toBeLessThan(furthest * 0.4)
      scroller.wait(300)
      expect(scroller.model.offset, `way ${way}`).toBe(0)
    }
  })

  it('goes on following a mouse wheel that is turned step by step', () => {
    const scroller = area({ top: 1000 })
    const reached: number[] = []
    for (let step = 0; step < 9; step++) {
      scroller.wheel(100)
      scroller.wait(45)
      reached.push(-scroller.model.offset)
    }
    for (let index = 1; index < reached.length; index++) expect(reached[index], `step ${index}`).toBeGreaterThan(reached[index - 1])
  })

  it('bounces for a wheel whose steps jump far and come far apart: the last one is cut short at the edge', () => {
    const scroller = area({ top: 610 })
    // 100 px every 60 ms, without any animation in between. The last step has only 90 px left.
    for (let step = 0; step < 4; step++) {
      scroller.wheel(100)
      scroller.wait(60)
    }
    expect(scroller.state.top).toBe(1000)
    scroller.wait(400)
    expect(-scroller.state.lowest).toBeGreaterThan(3)
    expect(scroller.model.offset).toBe(0)
  })

  it('gives way at once to a scroll back the other way', () => {
    const scroller = area({ top: 1000 })
    wheels(scroller, Array.from({ length: 20 }, () => 10))
    const stretched = -scroller.model.offset
    expect(stretched).toBeGreaterThan(40)
    scroller.wheel(-8)
    expect(scroller.state.top).toBe(992)
    scroller.wait(60)
    expect(-scroller.model.offset).toBeLessThan(stretched * 0.2)
    scroller.wait(120)
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
  })
})

describe('where it stays out of the way', () => {
  it('does nothing when nothing can scroll', () => {
    const scroller = area({ max: 0 })
    wheels(scroller, [30, 30, -30, -30])
    expect(scroller.model.active).toBe(false)
    expect(scroller.model.signal).toBeNull()
  })

  it('switches itself off for good when the platform bounces by itself', () => {
    const scroller = area({ top: 0 })
    wheels(scroller, [-5, -5, -5])
    expect(scroller.model.offset).toBeGreaterThan(0)
    // The scroll position leaves its range: only a platform that stretches the content itself reports that.
    scroller.model.scroll(-12, scroller.state.now)
    expect(scroller.model.native).toBe(true)
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
    wheels(scroller, [-5, -5, -5, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120])
    expect([scroller.state.peak > 0 ? 'was stretched before' : '', scroller.model.offset, scroller.model.active]).toEqual(['was stretched before', 0, false])
    scroller.model.scroll(1040, scroller.state.now)
    expect(scroller.model.offset).toBe(0)
  })
})

describe('with reduced motion', () => {
  it('moves nothing and marks the edge that was reached, for a moment', () => {
    const scroller = area({ top: 600, reduced: true })
    wheels(scroller, [120, 120, 120, 120])
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
    expect(scroller.model.signal).toBe('bottom')
    expect(scroller.model.signalUntil - scroller.state.now).toBeGreaterThan(EDGE_BOUNCE.edgeSignal - 100)
    expect(scroller.state.frames).toBe(0)

    const top = area({ top: 0, reduced: true })
    wheels(top, [-4, -4, -4])
    expect(top.model.offset).toBe(0)
    expect(top.model.signal).toBe('top')
  })

  it('stops what is moving when it is switched on, and bounces again when it is switched off', () => {
    const scroller = area({ top: 1000 })
    wheels(scroller, [10, 10, 10, 10])
    expect(scroller.model.offset).not.toBe(0)
    scroller.model.setReducedMotion(true)
    expect([scroller.model.offset, scroller.model.active]).toEqual([0, false])
    scroller.wait(200)
    scroller.model.setReducedMotion(false)
    expect(scroller.model.signal).toBeNull()
    wheels(scroller, [10, 10, 10, 10])
    expect(scroller.model.offset).not.toBe(0)
  })
})

describe('where an edge is, and how fast an arrival has to be', () => {
  it('bounces from 600 px/s on, and not below', () => {
    // 9 px a frame: 540 px/s. The last event ends exactly at the edge.
    const slower = area({ top: 1000 - 9 * 12 })
    wheels(slower, Array.from({ length: 12 }, () => 9))
    expect(slower.state.top).toBe(1000)
    slower.wait(400)
    expect(slower.state.lowest).toBe(0)
    // 11 px a frame: 660 px/s, of which half go into the spring. A small bounce.
    const faster = area({ top: 1000 - 11 * 12 })
    wheels(faster, Array.from({ length: 12 }, () => 11))
    expect(faster.state.top).toBe(1000)
    faster.wait(500)
    expect(-faster.state.lowest).toBeGreaterThan(4)
    expect(-faster.state.lowest).toBeLessThan(14)
    expect(faster.model.offset).toBe(0)
  })

  it('takes a position within a pixel of an end for the end: a scroll position is not always a whole number', () => {
    const scroller = area({ top: 600.6 })
    // Four steps of 99.7 px end 0.6 px before the end, and no step is left that could close the gap.
    wheels(scroller, [99.7, 99.7, 99.7, 99.7])
    expect(scroller.state.top).toBeCloseTo(999.4, 5)
    scroller.wait(500)
    expect(-scroller.state.lowest).toBeGreaterThan(20)
    // A position that is merely not a whole number is no platform that bounces by itself, at either end.
    scroller.jump(1000.6)
    scroller.jump(-0.6)
    expect(scroller.model.native).toBe(false)
  })

  it('yields to a platform that bounces by itself at the bottom as at the top', () => {
    const scroller = area({ top: 1000 })
    wheels(scroller, [8, 8, 8, 8])
    expect(scroller.model.offset).toBeLessThan(0)
    // Beyond the greatest position there is: only a platform that stretches the content itself reports that.
    scroller.model.scroll(1012, scroller.state.now)
    expect([scroller.model.native, scroller.model.offset, scroller.model.active]).toEqual([true, 0, false])
    wheels(scroller, [8, 8, 8, 8])
    expect(scroller.model.offset).toBe(0)
  })

  it('takes a position a few pixels before an end for what it is', () => {
    const scroller = area({ top: 600 })
    wheels(scroller, [99, 99, 99, 99.5])
    expect(scroller.state.top).toBe(996.5)
    expect(scroller.model.active).toBe(false)
    scroller.wait(300)
    expect(scroller.state.lowest).toBe(0)
  })

  it('draws the line at one pixel: a pixel and a half before an end is not the end, for an arrival or for a push', () => {
    const arriving = area({ top: 600 })
    wheels(arriving, [99, 99, 99, 101.5])
    expect(arriving.state.top).toBe(998.5)
    expect(arriving.model.active).toBe(false)
    const pushing = area({ top: 998.5, max: 1000 })
    // The browser has nothing to scroll with these (a step of 0 px), and nothing is stretched either.
    for (let event = 0; event < 6; event++) {
      pushing.model.wheel(4, pushing.state.now)
      pushing.wait(24)
    }
    expect([pushing.model.offset, pushing.model.active]).toEqual([0, false])
    // At the top the same: 1.5 px below the first position.
    const top = area({ top: 1.5 })
    for (let event = 0; event < 6; event++) {
      top.model.wheel(-4, top.state.now)
      top.wait(24)
    }
    expect([top.model.offset, top.model.active]).toEqual([0, false])
    // Within the pixel it is the end.
    const there = area({ top: 999.2 })
    for (let event = 0; event < 6; event++) {
      there.model.wheel(4, there.state.now)
      there.wait(24)
    }
    expect(there.model.offset).toBeLessThan(-2)
  })

  it('takes the pixel itself for the end: exactly one pixel before an end a scroll has arrived, and a push stretches', () => {
    // What the scroll of these cases does when it stops at the end itself: 60 px a frame, and a bounce of 48 px.
    const atTheEnd = area({ top: 760 })
    wheels(atTheEnd, [60, 60, 60, 60])
    atTheEnd.wait(500)
    const bounce = -atTheEnd.state.lowest
    expect(bounce).toBeGreaterThan(40)
    // Its last step ends at 999 of 1000: that is the end, and it bounces as far.
    const bottom = area({ top: 759 })
    wheels(bottom, [60, 60, 60, 60])
    expect(bottom.state.top).toBe(999)
    bottom.wait(500)
    expect(-bottom.state.lowest).toBeCloseTo(bounce, 6)
    // At the top the same: the last step ends at 1.
    const top = area({ top: 241 })
    wheels(top, [-60, -60, -60, -60])
    expect(top.state.top).toBe(1)
    top.wait(500)
    expect(top.state.peak).toBeCloseTo(bounce, 6)
    // The next step of the same wheel scrolls the pixel that is left. That is no second arrival: one bounce, and no
    // further than before.
    for (const [start, step] of [
      [759, 60],
      [241, -60],
    ]) {
      const on = area({ top: start })
      wheels(on, [step, step, step, step, step])
      expect(on.state.top).toBe(step > 0 ? 1000 : 0)
      on.wait(500)
      expect(Math.max(on.state.peak, -on.state.lowest), `from ${start}`).toBeCloseTo(bounce, 6)
      expect(on.model.offset, `from ${start}`).toBe(0)
    }
    // A wheel that pushes there is at the end as well: the content is stretched, at the bottom and at the top. (The
    // position stays where it is: the browser has nothing to scroll with these.)
    const pushing = area({ top: 999 })
    const first = area({ top: 1 })
    for (let event = 0; event < 6; event++) {
      pushing.model.wheel(4, pushing.state.now)
      pushing.wait(24)
      first.model.wheel(-4, first.state.now)
      first.wait(24)
    }
    expect(pushing.model.offset).toBeLessThan(-2)
    expect(first.model.offset).toBeGreaterThan(2)
  })

  it('takes the arrival velocity from the last moments only: where the content rested long before does not count', () => {
    const scroller = area({ top: 880 })
    scroller.wheel(20)
    scroller.wait(2000)
    // 100 px in two frames (3000 px/s), from a position the content had kept for two seconds.
    wheels(scroller, [40, 40, 20])
    expect(scroller.state.top).toBe(1000)
    scroller.wait(500)
    expect(-scroller.state.lowest).toBeGreaterThan(20)
  })

  it('measures over about the last 80 ms: a scroll that was slow just before that does not slow the arrival down', () => {
    const scroller = area({ top: 1000 - 5 - 5 * 11.5 })
    // 60 px/s for five frames, then 690 px/s for five. Over all ten it would be 410 px/s, below the threshold.
    wheels(scroller, [1, 1, 1, 1, 1, 11.5, 11.5, 11.5, 11.5, 11.5])
    expect(scroller.state.top).toBe(1000)
    scroller.wait(500)
    expect(-scroller.state.lowest).toBeGreaterThan(4)
  })

  it('never moves the content further than the limit, even when a second fast arrival finds it still moving', () => {
    const scroller = area({ top: 0, max: 20000 })
    wheels(scroller, Array.from({ length: 20 }, () => 1200), 4)
    scroller.wait(40)
    expect(-scroller.model.offset).toBeGreaterThan(55)
    // A script scrolls back, and the wheel arrives at the end again at once, as fast as before.
    scroller.jump(19000)
    wheels(scroller, [600, 400], 4)
    expect(scroller.state.top).toBe(20000)
    scroller.wait(800)
    expect(-scroller.state.lowest).toBe(EDGE_BOUNCE.maxOverscroll)
    expect(scroller.model.offset).toBe(0)
  })

  it('does not bounce when the content shrinks until it fits, whatever the position does then', () => {
    const scroller = area({ top: 500 })
    scroller.wheel(-120)
    // A group is folded: nothing is left to scroll, and the browser brings the position to the top by itself.
    scroller.model.setExtent(0)
    scroller.state.now += 16
    scroller.jump(0)
    expect(scroller.model.active).toBe(false)
    scroller.wait(200)
    expect([scroller.state.peak, scroller.state.lowest]).toEqual([0, 0])
  })
})

describe('what a bounce does when something comes in between', () => {
  it('lets go without a jump when the wheel turns back: gone within about a tenth of a second, not within a frame', () => {
    const scroller = area({ top: 0, max: 20000 })
    wheels(scroller, Array.from({ length: 20 }, () => 1200), 4)
    scroller.wait(50)
    const held = -scroller.model.offset
    expect(held).toBeGreaterThan(55)
    scroller.wheel(-30)
    scroller.wait(1000 / 60)
    let before = -scroller.model.offset
    expect(before).toBeLessThan(held * 0.7)
    expect(before).toBeGreaterThan(held * 0.4)
    for (let frame = 0; frame < 5; frame++) {
      scroller.wait(1000 / 60)
      expect(-scroller.model.offset).toBeLessThan(before)
      before = -scroller.model.offset
    }
    scroller.wait(80)
    expect(scroller.model.offset).toBe(0)
    expect(scroller.model.active).toBe(false)
  })

  it.each<[string, number[]]>([
    ['half a millisecond before every frame', [0.5]],
    ['4 ms before every frame', [4]],
    ['8 ms before every frame', [8]],
    ['14 ms before every frame', [14]],
    ['twice a frame', [12, 4]],
  ])('is gone as quickly when the wheel goes on turning back, with an event %s', (_when, leads) => {
    const scroller = area({ top: 1000 })
    wheels(scroller, Array.from({ length: 100 }, () => 6), 30)
    const held = -scroller.model.offset
    expect(held).toBeGreaterThan(55)
    // A browser hands a wheel event out shortly before the frame it belongs to, with the time it happened at. What
    // is left has to go by the time of the frames, not by the time since the last event.
    const left = [held]
    for (let frame = 0; frame < 12; frame++) {
      const next = scroller.state.now + 1000 / 60
      for (const lead of leads) scroller.wheel(-10, next - lead)
      scroller.wait(1000 / 60)
      left.push(-scroller.model.offset)
    }
    const gone = left.indexOf(0)
    // 28 ms × ln(held / 0.5) is about 0.14 s: nine frames, and never more than ten.
    expect(gone).toBeGreaterThan(5)
    expect(gone).toBeLessThanOrEqual(10)
    expect(scroller.model.active).toBe(false)
    // Every frame takes the same share away, wherever in it the events came: exp(−16.7 / 28).
    for (let index = 1; index < gone; index++) expect(left[index] / left[index - 1]).toBeCloseTo(Math.exp(-(1000 / 60) / EDGE_BOUNCE.reversal), 3)
    // The last place before rest is less than a pixel from it: what is given up at the end is not a step to be seen.
    expect(left[gone - 1]).toBeGreaterThan(0)
    expect(left[gone - 1]).toBeLessThan(1)
    // The browser has scrolled back by itself all the while.
    expect(scroller.state.top).toBe(1000 - 10 * leads.length * 12)
  })

  it('goes on from where the content is when the wheel pushes again while it springs back', () => {
    const scroller = area({ top: 1000 })
    wheels(scroller, Array.from({ length: 20 }, () => 8))
    const held = -scroller.model.offset
    expect(held).toBeGreaterThan(30)
    scroller.wait(EDGE_BOUNCE.wheelQuiet + 40)
    const returning = -scroller.model.offset
    expect(returning).toBeLessThan(held - 1)
    expect(returning).toBeGreaterThan(10)
    scroller.wheel(8)
    scroller.wait(1000 / 60)
    // No jump: a frame later the content is about where the wheel found it…
    expect(Math.abs(-scroller.model.offset - returning)).toBeLessThan(4)
    wheels(scroller, Array.from({ length: 10 }, () => 8))
    // …and from there it goes further out, not back to where a push from rest would have brought it.
    expect(-scroller.model.offset).toBeGreaterThan(returning + 4)
  })

  it('takes a push after a turn for a gesture of its own, whatever the wheel did before the turn', () => {
    const scroller = area({ top: 1000 })
    // A flick against the bottom the content already stands at, a turn back by a few px, and a slow push again.
    wheels(scroller, tail(120).slice(0, 14))
    wheels(scroller, [-4])
    wheels(scroller, Array.from({ length: 16 }, () => 8))
    expect(-scroller.model.offset).toBeGreaterThan(15)
    scroller.wait(800)
    expect(scroller.model.offset).toBe(0)
  })

  it('judges the wheel that turned during a bounce by itself at the other end: the gesture that had its bounce is over with the turn', () => {
    // An area with 60 px to scroll. A quick stroke arrives at the bottom, and the content is far out.
    const scroller = area({ top: 0, max: 60 })
    scroller.wheel(20)
    scroller.wait(8)
    scroller.wheel(40)
    scroller.wait(1000 / 30)
    expect(scroller.state.top).toBe(60)
    expect(-scroller.model.offset).toBeGreaterThan(40)
    // The wheel turns while the content is still out, and two notches 90 ms apart bring the position to the top.
    scroller.wheel(-30)
    scroller.wait(90)
    scroller.wheel(-30)
    expect(scroller.state.top).toBe(0)
    scroller.wait(120)
    expect([scroller.model.offset, scroller.model.active]).toEqual([0, false])
    // It is turned on against the top: 120 ms after the notch before, about as long as that one came after its own,
    // and then every 100 ms. A wheel that only runs out looks like that. But what was spent is the gesture before the
    // turn: these are pushes of a slow wheel, and the content follows each of them further out.
    scroller.wheel(-30)
    scroller.wait(100)
    const first = scroller.model.offset
    scroller.wheel(-20)
    scroller.wait(100)
    const second = scroller.model.offset
    scroller.wheel(-20)
    scroller.wait(60)
    expect(first).toBeGreaterThan(8)
    expect(second).toBeGreaterThan(first + 4)
    expect(scroller.model.offset).toBeGreaterThan(second + 2)
  })

  it('counts the first frame of a bounce from its arrival, however long nothing has moved before', () => {
    const scroller = area({ top: 760 })
    // Nothing moves for three seconds, and no frame runs.
    scroller.wait(3000)
    expect(scroller.state.frames).toBe(0)
    wheels(scroller, [60, 60, 60])
    scroller.wheel(60)
    expect(scroller.state.top).toBe(1000)
    expect(scroller.model.offset).toBe(0)
    scroller.wait(1000 / 60)
    // 1800 px/s into the spring, for one frame of 16.7 ms: 24.1 px. (Counted from the last frame there was, the frame
    // would stand for 64 ms, and the content would be at its furthest point at once.)
    expect(-scroller.model.offset).toBeCloseTo(24.1, 1)
  })

  it('goes on from where it was after a pause without frames (a tab in the background): a late frame counts for 64 ms at most', () => {
    const scroller = area({ top: 600 })
    wheels(scroller, [120, 120, 120, 120])
    expect(scroller.model.active).toBe(true)
    // One frame after the hardest arrival there is: on its way out.
    expect(-scroller.model.offset).toBeGreaterThan(30)
    expect(-scroller.model.offset).toBeLessThan(45)
    scroller.state.now += 3000
    scroller.model.frame(scroller.state.now)
    // 64 ms further on: close to its furthest point. (200 ms further on it would be most of the way back, and three
    // seconds further on at rest.)
    expect(scroller.model.active).toBe(true)
    expect(-scroller.model.offset).toBeGreaterThan(70)
    expect(-scroller.model.offset).toBeLessThanOrEqual(EDGE_BOUNCE.maxOverscroll)
    scroller.wait(700)
    expect(scroller.model.offset).toBe(0)
  })

  it('gives up what is left after a turn in the same way after such a pause: the late frame takes what 64 ms take, not all of it', () => {
    const scroller = area({ top: 1000 })
    wheels(scroller, Array.from({ length: 100 }, () => 6), 30)
    scroller.wheel(-10)
    scroller.wait(1000 / 60)
    const left = -scroller.model.offset
    expect(left).toBeGreaterThan(30)
    scroller.state.now += 3000
    scroller.model.frame(scroller.state.now)
    // exp(−64 / 28): a tenth of it is still there, and the frames go on.
    expect(-scroller.model.offset / left).toBeCloseTo(Math.exp(-64 / EDGE_BOUNCE.reversal), 3)
    expect(scroller.model.active).toBe(true)
    scroller.wait(100)
    expect([scroller.model.offset, scroller.model.active]).toEqual([0, false])
  })

  it('moves nothing the wrong way in a frame that is timed before the event it follows', () => {
    // The time of a frame and the time of an event come from one clock, and nothing says that the frame's is the
    // later one: a frame carries the time it began at, an event the time it happened at.
    const scroller = area({ top: 1000 })
    const happened = scroller.state.now
    scroller.model.wheel(100, happened)
    scroller.model.frame(happened - 4)
    // Nothing yet, and nothing towards the other side.
    expect(Math.abs(scroller.model.offset)).toBe(0)
    // The next frame goes on from that one: 32.59 px are asked for, and 1 − exp(−16.7 / 40) of them are done.
    scroller.model.frame(happened - 4 + 1000 / 60)
    expect(-scroller.model.offset).toBeCloseTo(11.11, 1)
  })
})

describe('a flick that is still getting faster when it arrives', () => {
  /** How often the content goes out again after it has come back by more than a pixel. */
  function outAgain(offsets: number[]) {
    let count = 0
    let [low, high, rising] = [0, 0, true]
    for (const value of offsets.map(Math.abs)) {
      if (rising) {
        if (value > high) high = value
        else if (value < high - 1) [rising, low] = [false, value]
      } else if (value < low) low = value
      else if (value > low + 1) [rising, high, count] = [true, value, count + 1]
    }
    return count
  }

  it('has one bounce: what follows the arrival is the same sweep of the fingers, not a second gesture', () => {
    // 86 px before the bottom the fingers begin a sweep that takes seven frames to reach its speed, and then let go.
    const sweep = [29, 58, 86, 115, 144, 173, 202, 202, ...Array.from({ length: 50 }, (_, index) => Math.round(202 * 0.9 ** (index + 1))).filter((delta) => delta >= 1)]
    const scroller = area({ top: 914 })
    const offsets: number[] = []
    for (const delta of sweep) {
      scroller.wheel(delta)
      scroller.wait(1000 / 60)
      offsets.push(scroller.model.offset)
    }
    scroller.wait(600)
    expect(-scroller.state.lowest).toBeGreaterThan(10)
    expect(outAgain(offsets)).toBe(0)
    expect(scroller.model.offset).toBe(0)
  })

  it('has the bounce of its arrival and no more, however much faster the sweep gets afterwards', () => {
    // 25 px before the bottom the fingers begin a hard sweep: at first every step is twice the one before.
    const sweep = [10, 20, 40, 80, 160, 240, 300, 300, ...Array.from({ length: 60 }, (_, index) => Math.round(300 * 0.9 ** (index + 1))).filter((delta) => delta >= 1)]
    const scroller = area({ top: 975 })
    const offsets: number[] = []
    for (const delta of sweep) {
      scroller.wheel(delta)
      scroller.wait(1000 / 60)
      offsets.push(scroller.model.offset)
    }
    scroller.wait(600)
    // It arrived at 900 px/s. 450 px/s go into the spring, which carries the content 12 px: what the wheel does
    // after that is the same sweep, and is not followed.
    expect(-scroller.state.lowest).toBeGreaterThan(8)
    expect(-scroller.state.lowest).toBeLessThan(16)
    expect(outAgain(offsets)).toBe(0)
    expect(scroller.model.offset).toBe(0)
  })

  it('has one bounce as well when its events arrive unevenly, in steps of every size', () => {
    // The same kind of sweep on a busy page: events 5 to 60 ms apart, each with the way of the time it stands for.
    const gaps = [5, 31, 12, 44, 9, 26, 18, 60]
    const scroller = area({ top: 939 })
    const offsets: number[] = []
    for (let index = 0; index < 48; index++) {
      const gap = gaps[index % 8]
      const perFrame = index < 6 ? (76 * (index + 1)) / 6 : 76 * 0.951 ** (index - 6)
      scroller.wait(gap)
      scroller.wheel(Math.max(1, Math.round(perFrame * (gap / (1000 / 60)))))
      offsets.push(scroller.model.offset)
    }
    scroller.wait(600)
    expect(-scroller.state.lowest).toBeGreaterThan(10)
    expect(outAgain(offsets)).toBe(0)
    expect(scroller.model.offset).toBe(0)
  })
})

describe('one flick into an edge, whatever it is like and however its events arrive', () => {
  /** Numbers that look random and are the same in every run. */
  function sequence(seed: number) {
    let state = seed >>> 0
    return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  }

  /** How the events of a gesture can be spread over time: the gap before event `index`, in ms. */
  const timings: Array<[name: string, gap: (index: number) => number]> = [
    ['one a frame', () => 1000 / 60],
    ['two a frame', () => 8],
    ['unevenly, 5 to 60 ms apart', (index) => [5, 31, 12, 44, 9, 26, 18, 60][index % 8]],
    ['in bunches', (index) => (index % 9 === 8 ? 90 : index % 9 < 4 ? 4 : 16)],
  ]

  /** The content's distance from its place, frame by frame, while the events of one flick arrive at their own times. */
  function distances(events: Array<{ at: number; delta: number }>, start: number, max: number) {
    const model = new EdgeBounce()
    model.setExtent(max)
    model.place(start)
    let [top, now, next] = [start, 0, 0]
    const out: number[] = []
    for (const end = events.at(-1)!.at + 900; now < end; ) {
      const frame = now + 1000 / 60
      for (; next < events.length && events[next].at <= frame; next++) {
        const { at, delta } = events[next]
        model.wheel(delta, at)
        const to = Math.min(max, top + delta)
        if (to !== top) model.scroll((top = to), at)
      }
      now = frame
      if (model.active) model.frame(now)
      out.push(Math.abs(model.offset))
    }
    return out
  }

  /** How often the content goes out again after it has come back by more than a pixel. */
  function again(out: number[]) {
    let count = 0
    let [low, high, rising] = [0, 0, true]
    for (const value of out) {
      if (rising) {
        if (value > high) high = value
        else if (value < high - 1) [rising, low] = [false, value]
      } else if (value < low) low = value
      else if (value > low + 1) [rising, high, count] = [true, value, count + 1]
    }
    return count
  }

  /**
   * 12,000 flicks whose fingers reach `slowest` to `fastest` px a frame: what went wrong (nothing, it is hoped), and
   * how many of them there were, and moved the content, in each way of arriving.
   */
  function flicks(seed: number, slowest: number, fastest: number) {
    const random = sequence(seed)
    const seen = timings.map(() => ({ flicks: 0, moved: 0 }))
    const wrong: string[] = []
    for (let n = 0; n < 12000; n++) {
      const max = 1000
      // A quarter of the flicks begin at the edge itself, the others up to 900 px before it, most of them near it.
      const start = random() < 0.25 ? max : Math.round(max - random() * random() * 900)
      // The fingers take one to six events to reach their speed, and what follows fades by 2.5 to 10 % an event.
      const ramp = 1 + Math.floor(random() * 6)
      const peak = slowest + random() * (fastest - slowest)
      const decay = 0.9 + random() * 0.075
      const timing = Math.floor(random() * timings.length)
      const events: Array<{ at: number; delta: number }> = []
      for (let index = 0, at = 0; events.length <= 500; index++) {
        const gap = timings[timing][1](index)
        at += gap
        const perFrame = index < ramp ? (peak * (index + 1)) / ramp : peak * decay ** (index - ramp)
        // Every event carries the way of the time it stands for.
        const delta = Math.round(perFrame * (gap / (1000 / 60)))
        if (delta < 1 && index > ramp) break
        events.push({ at, delta: Math.max(1, delta) })
      }
      const out = distances(events, start, max)
      const held = out.filter((value) => value > 10).length * (1000 / 60)
      seen[timing].flicks += 1
      if (Math.max(...out) >= 1) seen[timing].moved += 1
      if (again(out) > 0 || held > 800 || Math.max(...out) > EDGE_BOUNCE.maxOverscroll || out.at(-1) !== 0) {
        wrong.push(`${timings[timing][0]}: from ${start}, ${ramp} events up to ${peak.toFixed(0)} px a frame, fading by ${decay.toFixed(3)}: out again ${again(out)}, held ${held.toFixed(0)} ms, furthest ${Math.max(...out).toFixed(1)} px, at the end ${out.at(-1)}`)
      }
    }
    return { wrong, seen }
  }

  it('goes out once and comes back: never a second time, and never held out by the tail', () => {
    // 20 to 400 px a frame: from a brisk flick to the fastest there is.
    const { wrong, seen } = flicks(4711, 20, 400)
    expect(wrong.slice(0, 5)).toEqual([])
    expect(wrong.length).toBe(0)
    // Nearly every one of them does move the content: the check is not empty.
    for (const [index, { flicks: all, moved }] of seen.entries()) {
      expect(all, timings[index][0]).toBeGreaterThan(2500)
      expect(moved / all, timings[index][0]).toBeGreaterThan(0.95)
    }
  })

  it('does the same for a gentle flick, whose tail is as long and whose steps are a few pixels', () => {
    // 6 to 20 px a frame (360 to 1200 px/s). Slower than that a wheel is pushed, not flicked: see below.
    const { wrong, seen } = flicks(1789, 6, 20)
    expect(wrong.slice(0, 5)).toEqual([])
    expect(wrong.length).toBe(0)
    // Many of these arrive too slowly to bounce, and their tail is told before the content has moved: that is right.
    // Half of them do move it.
    for (const [index, { flicks: all, moved }] of seen.entries()) {
      expect(all, timings[index][0]).toBeGreaterThan(2500)
      expect(moved / all, timings[index][0]).toBeGreaterThan(0.45)
    }
  })
})

describe('a second flick during the tail of the first', () => {
  it('is a gesture of its own after a sweep that was still getting faster when it arrived', () => {
    const scroller = area({ top: 914 })
    // The sweep of the test above, down to 25 px a frame. Its speed at the arrival was a fraction of what it reached.
    wheels(scroller, [29, 58, 86, 115, 144, 173, 202, 202, ...Array.from({ length: 20 }, (_, index) => Math.round(202 * 0.9 ** (index + 1)))])
    scroller.wait(40)
    const settled = -scroller.model.offset
    expect(settled).toBeLessThan(3)
    wheels(scroller, [50, 100, 160, 200, 200, 190])
    expect(-scroller.model.offset).toBeGreaterThan(settled + 20)
  })

  it('is measured against itself: while it fades slowly it is followed, until it is clearly a tail', () => {
    const scroller = area({ top: 700 })
    // The first flick: 5400 px/s at its fastest.
    wheels(scroller, tail(90).slice(0, 45))
    scroller.wait(40)
    // The second one is less than half as fast, holds its speed for a quarter of a second and then fades by a pixel
    // every third frame: after a fifth of a second it still has nine tenths of its own speed.
    wheels(scroller, [10, 20, ...Array.from({ length: 14 }, () => 40)])
    const reached: number[] = []
    for (const delta of [39, 39, 39, 38, 38, 38, 37, 37, 37, 36, 36, 36]) {
      wheels(scroller, [delta])
      reached.push(-scroller.model.offset)
    }
    // Measured against the first flick it would be a tail from its first slower step on.
    for (let index = 1; index < reached.length; index++) expect(reached[index], `frame ${index}`).toBeGreaterThanOrEqual(reached[index - 1])
    expect(reached.at(-1)!).toBeGreaterThan(30)
  })
})

describe('a wheel that is turned against an edge, notch by notch', () => {
  it('is followed for as long as it is turned, however unevenly: a slower notch is not the tail of a flick', () => {
    const scroller = area({ top: 1000 })
    const reached: number[] = []
    // 100 px a notch, 45 to 85 ms apart: 1200 to 2200 px/s, as fast as a flick. Slower for one notch, slower for
    // two and then a little faster again: none of it is a wheel that only gets slower.
    for (const gap of [45, 45, 70, 45, 45, 85, 45, 45, 45, 55, 75, 60, 60, 60, 45]) {
      scroller.wheel(100)
      scroller.wait(gap)
      reached.push(-scroller.model.offset)
    }
    for (let index = 1; index < reached.length; index++) expect(reached[index], `notch ${index}`).toBeGreaterThan(reached[index - 1])
    expect(reached.at(-1)!).toBeGreaterThan(60)
    // It lets go when the wheel has been quiet, not before.
    scroller.wait(EDGE_BOUNCE.wheelQuiet)
    expect(-scroller.model.offset).toBeLessThan(reached.at(-1)!)
    scroller.wait(600)
    expect(scroller.model.offset).toBe(0)
  })

  it('judges every spin by itself: how the last one ended says nothing about this one', () => {
    const scroller = area({ top: 1000 })
    // A fast spin whose last notch comes a little late (70 ms after the one before), and a pause.
    for (const gap of [45, 45, 45, 45, 70, 45]) {
      scroller.wheel(100)
      scroller.wait(gap)
    }
    scroller.wait(700)
    expect(scroller.model.offset).toBe(0)
    // A slower spin with one late notch: it is followed all the way.
    const reached: number[] = []
    for (const gap of [70, 70, 70, 70, 100, 70, 70]) {
      scroller.wheel(100)
      scroller.wait(gap)
      reached.push(-scroller.model.offset)
    }
    for (let index = 1; index < reached.length; index++) expect(reached[index], `notch ${index}`).toBeGreaterThan(reached[index - 1])
  })

  it('is let go when the wheel spins on by itself and only gets slower: that is a tail as well', () => {
    const scroller = area({ top: 1000 })
    const offsets: number[] = []
    // A wheel that turns freely: the same step every time, a little later every time, for more than a second.
    for (let gap = 12; gap < 100; gap *= 1.045) {
      scroller.wheel(30)
      scroller.wait(gap)
      offsets.push(-scroller.model.offset)
    }
    const furthest = offsets.indexOf(Math.max(...offsets))
    expect(Math.max(...offsets)).toBeGreaterThan(20)
    // Long before the wheel stands still the content is on its way back, and it stays there.
    expect(furthest).toBeLessThan(offsets.length / 2)
    expect(offsets.at(-1)!).toBeLessThan(2)
    scroller.wait(400)
    expect(scroller.model.offset).toBe(0)
  })

  it('tells a long tail although its distances are whole pixels: a speed that all but stands still has not risen', () => {
    const scroller = area({ top: 1000 })
    const offsets: number[] = []
    // A flick against the edge with a tail that loses a pixel every sixth frame, and now and then steps a pixel
    // further than the step before (40, 39, 40, 39, 39, 39, 39, 38, 39, …), as whole pixels do.
    const steps = [20, 40, ...Array.from({ length: 150 }, (_, index) => 40 - Math.floor(index / 6) + (index % 6 === 2 ? 1 : 0)).filter((delta) => delta >= 16)]
    for (const delta of steps) {
      scroller.wheel(delta)
      scroller.wait(1000 / 60)
      offsets.push(-scroller.model.offset)
    }
    const most = Math.max(...offsets)
    const furthest = offsets.indexOf(most)
    expect(most).toBeGreaterThan(40)
    // The tail lasts two and a half seconds. The content is on its way back when the wheel has lost a quarter of its
    // speed (30 px a frame, after a second: the steps that are a pixel longer in between hold nothing up), and at
    // rest long before the end.
    expect(steps.length).toBeGreaterThan(140)
    expect(furthest).toBeLessThan(80)
    expect(offsets[100]).toBeLessThan(2)
  })
})

describe('what is still the tail of a gesture', () => {
  /** A flick that arrives and has its bounce; then its tail goes on, `steps` px a frame, with whatever `then` adds. */
  function afterTheBounce(steps: number[]) {
    const scroller = area({ top: 300 })
    wheels(scroller, tail(90).slice(0, 44))
    expect(scroller.state.top).toBe(1000)
    expect(-scroller.state.lowest).toBeGreaterThan(4)
    expect(scroller.model.offset).toBe(0)
    scroller.state.lowest = 0
    wheels(scroller, steps)
    return scroller
  }

  it('is one stray large step in it: only a wheel that stays faster is being turned again', () => {
    // The tail is at 12 px a frame when one event brings 150 px (two events delivered as one, say), and it goes on as before.
    const scroller = afterTheBounce([12, 11, 11, 150, 10, 10, 9, 9, 8, 8])
    expect(scroller.state.lowest).toBe(0)
    expect(scroller.model.active).toBe(false)
  })

  it('is a tail that wobbles at its slow end: a few px/s more are not a new gesture', () => {
    // Down to 1 px a frame (60 px/s), then 3 px a frame (180 px/s) for a while: three times as fast, and still slow.
    const scroller = afterTheBounce([4, 3, 2, ...Array.from({ length: 14 }, () => 1), ...Array.from({ length: 14 }, () => 3)])
    expect(scroller.state.lowest).toBe(0)
    expect(scroller.model.active).toBe(false)
  })
})

/**
 * Steps a frame apart against the bottom edge: how far out the content is after each frame (0 at its place), until
 * a second after the last step.
 */
function against(steps: number[], gap = 1000 / 60) {
  const scroller = area({ top: 1000 })
  const offsets: number[] = []
  for (const delta of steps) {
    if (delta) scroller.wheel(delta)
    scroller.wait(gap)
    offsets.push(0 - scroller.model.offset)
  }
  for (let frame = 0; frame < 60; frame++) {
    scroller.wait(1000 / 60)
    offsets.push(0 - scroller.model.offset)
  }
  return offsets
}
/** Whole pixels of a way that is given as fractions: what one step rounds away, the next ones carry. */
function whole(exact: number[]) {
  let carry = 0
  return exact.map((value) => {
    const step = Math.round(value + carry)
    carry += value - step
    return step
  })
}
/** For how long, in ms, the content was 10 px or more from its place. */
const heldOut = (offsets: number[]) => (offsets.filter((offset) => offset >= 10).length * 1000) / 60

describe('a gentle flick against the edge', () => {
  /** The fingers reach `peak` px a frame within three frames and lift; the speed dies away with the time constant `tau` (ms). */
  const gentle = (peak: number, tau: number) => {
    const steps = [peak / 3, (2 * peak) / 3]
    for (let frame = 0; peak * Math.exp(-(frame * (1000 / 60)) / tau) >= 0.5; frame++) steps.push(peak * Math.exp(-(frame * (1000 / 60)) / tau))
    return whole(steps)
  }

  it('is let go like a hard one: its tail of one or two seconds does not hold the content out', () => {
    for (const peak of [6, 8, 10, 13])
      for (const tau of [300, 600]) {
        const steps = gentle(peak, tau)
        const offsets = against(steps)
        const furthest = offsets.indexOf(Math.max(...offsets))
        const name = `${peak} px a frame, fading with ${tau} ms`
        // 360 to 780 px/s at their fastest, and a tail of 0.8 to 2 s.
        expect((steps.length * 1000) / 60, name).toBeGreaterThan(750)
        // The content does go out, by 20 to 50 px, and is on its way back within about a third of a second.
        expect(offsets[furthest], name).toBeGreaterThan(20)
        expect(offsets[furthest], name).toBeLessThan(50)
        expect((furthest * 1000) / 60, name).toBeLessThan(400)
        expect(heldOut(offsets), name).toBeLessThan(500)
        // One way out and one way back: from its furthest point on it only comes nearer, and it ends at its place.
        for (let index = furthest + 1; index < offsets.length; index++) expect(offsets[index], `${name}, frame ${index}`).toBeLessThanOrEqual(offsets[index - 1] + 0.001)
        expect(offsets.at(-1), name).toBe(0)
      }
  })

  it('is followed to its end when it is slower still, like a slow push: a few pixels a step are too coarse to tell a tail by', () => {
    // 4 px a frame, 240 px/s: the content follows it out for as long as it lasts, and springs back then.
    const steps = gentle(4, 300)
    const offsets = against(steps)
    const furthest = offsets.indexOf(Math.max(...offsets))
    expect(furthest).toBeGreaterThan(steps.length - 3)
    expect(heldOut(offsets)).toBeGreaterThan(600)
    expect(offsets.at(-1)).toBe(0)
  })
})

describe('a hand that pushes against the edge', () => {
  /** `speed` px/s for a second, begun within four frames, a tenth faster and slower one and a half times a second. */
  const wobbling = (speed: number) => whole(Array.from({ length: 60 }, (_, frame) => ((speed * (1 + 0.1 * Math.sin((2 * Math.PI * 1.5 * frame) / 60))) / 60) * Math.min(1, (frame + 1) / 4)))
  /** `speed` px/s for half a second, then less and less until it stands still 0.7 s later. */
  const easing = (speed: number) => whole(Array.from({ length: 72 }, (_, frame) => (speed * (frame < 30 ? 1 : 1 - (frame - 30) / 42)) / 60))

  it('is followed for as long as it pushes, although it never keeps its speed: a hand that wobbles is not a tail', () => {
    for (const speed of [400, 500, 700]) {
      const offsets = against(wobbling(speed))
      // Further out with every frame of the push, and let go only when the wheel is quiet.
      for (let frame = 1; frame < 60; frame++) expect(offsets[frame], `${speed} px/s, frame ${frame}`).toBeGreaterThanOrEqual(offsets[frame - 1])
      expect(offsets[59], `${speed} px/s`).toBeGreaterThan(55)
      expect(offsets.at(-1), `${speed} px/s`).toBe(0)
    }
  })

  it('is followed to its end when it is slow, however it eases off', () => {
    for (const speed of [150, 200, 230]) {
      const offsets = against(easing(speed))
      // The push ends after 72 frames: until then the content only goes further out.
      for (let frame = 1; frame < 70; frame++) expect(offsets[frame], `${speed} px/s, frame ${frame}`).toBeGreaterThanOrEqual(offsets[frame - 1])
      expect(offsets[70], `${speed} px/s`).toBeGreaterThan(35)
      expect(offsets.at(-1), `${speed} px/s`).toBe(0)
    }
  })

  it('is let go when a quicker push clearly eases off: a quarter slower than it was, and slower still for a tenth of a second', () => {
    for (const speed of [300, 400]) {
      const offsets = against(easing(speed))
      const furthest = offsets.indexOf(Math.max(...offsets))
      // It eases off from frame 30 on, and is a quarter slower ten frames later.
      expect(furthest, `${speed} px/s`).toBeGreaterThan(36)
      expect(furthest, `${speed} px/s`).toBeLessThan(46)
      // The rest of the push is the tail of it: the content is back long before the hand stands still.
      expect(offsets[62], `${speed} px/s`).toBeLessThan(1)
    }
  })
})

describe('a tail whose speed can only be measured coarsely', () => {
  it('is still a tail: the times of its events are a millisecond or two out, and the speed seems to rise by a few hundredths', () => {
    // A flick of 20 px a frame against the edge. Its events are stamped 2 ms late and early in turn: measured by
    // them, the wheel is a little faster at every other event, although it only gets slower.
    const scroller = area({ top: 1000 })
    const offsets: number[] = []
    let frame = 0
    for (const delta of [7, 13, ...Array.from({ length: 150 }, (_, index) => Math.round(20 * Math.exp(-(index * (1000 / 60)) / 500)))].filter((step) => step >= 1)) {
      scroller.wait(1000 / 60 + (frame++ % 2 ? 2 : -2))
      scroller.wheel(delta)
      offsets.push(0 - scroller.model.offset)
    }
    scroller.wait(1000)
    const furthest = offsets.indexOf(Math.max(...offsets))
    // The tail lasts two seconds; the content is on its way back within half a second, and at rest long before the end.
    expect(offsets.length).toBeGreaterThan(110)
    expect(offsets[furthest]).toBeGreaterThan(40)
    expect(furthest).toBeLessThan(30)
    expect(offsets[60]).toBeLessThan(1)
    expect(scroller.model.offset).toBe(0)
  })
})

describe('a wheel that only runs out', () => {
  /** How often the content goes out by more than 3 px after it has been back within 1 px. */
  const outings = (offsets: number[]) => {
    let [count, out] = [0, false]
    for (const offset of offsets) {
      if (!out && offset > 3) [count, out] = [count + 1, true]
      else if (out && offset < 1) out = false
    }
    return count
  }
  /**
   * A wheel that spins freely against the bottom edge: steps of `step` px at a rate that dies away, 60 a second at
   * first, with the time constant 1.5 s. It is played until its steps are `until` ms apart, and returns the scroll
   * area, the content's distance frame by frame, and the times between its steps.
   */
  function spin(step: number, until: number) {
    const scroller = area({ top: 1000 })
    const offsets: number[] = []
    const gaps: number[] = []
    let last = 0
    for (let tick = 1; tick < 90; tick++) {
      // 0.06 steps a millisecond at first, dying away with 1500 ms: 90 steps in all, the n-th at this time.
      const at = -1500 * Math.log(1 - tick / 90)
      if (at - last >= until) break
      for (const end = 1000 + at; scroller.state.now < end; ) {
        scroller.wait(Math.min(1000 / 60, end - scroller.state.now))
        offsets.push(0 - scroller.model.offset)
      }
      scroller.wheel(step)
      gaps.push(at - last)
      last = at
    }
    return { scroller, offsets, gaps }
  }
  /** Lets `ms` pass and notes the content's distance frame by frame. */
  const watch = (scroller: ReturnType<typeof area>, ms: number) => {
    const offsets: number[] = []
    for (const end = scroller.state.now + ms; scroller.state.now < end; ) {
      scroller.wait(Math.min(1000 / 60, end - scroller.state.now))
      offsets.push(0 - scroller.model.offset)
    }
    return offsets
  }

  it('is let go once and does not push again when its steps come further apart than the quiet time', () => {
    for (const step of [120, 12]) {
      const { scroller, offsets, gaps } = spin(step, 480)
      offsets.push(...watch(scroller, 1000))
      // The wheel is still turning by itself for three seconds, and its last ten steps are 110 to 480 ms apart.
      expect(gaps.filter((gap) => gap >= EDGE_BOUNCE.wheelQuiet).length, `${step} px`).toBeGreaterThanOrEqual(10)
      expect(gaps.at(-1), `${step} px`).toBeGreaterThan(400)
      expect(Math.max(...offsets), `${step} px`).toBeGreaterThan(step > 100 ? 60 : 25)
      expect(outings(offsets), `${step} px`).toBe(1)
      // The content is at its place again long before the wheel stands still: none of the slow steps moves it.
      expect(Math.max(...offsets.slice(150)), `${step} px`).toBe(0)
      expect(scroller.model.active, `${step} px`).toBe(false)
    }
  })

  it('pushes again as soon as it is turned anew: after a pause its own pace does not explain, at a quicker pace, by a larger step', () => {
    const turns: Array<[name: string, gap: (last: number) => number, step: number]> = [
      ['more than half as long again as the last step took', (last) => last * 1.6, 120],
      ['clearly sooner than the last step took', (last) => last * 0.7, 120],
      ['by a larger step', (last) => last * 1.1, 240],
    ]
    for (const [name, gap, step] of turns) {
      const { scroller, gaps } = spin(120, 300)
      expect(gaps.at(-1), name).toBeGreaterThan(200)
      expect(scroller.model.offset, name).toBe(0)
      scroller.wait(gap(gaps.at(-1)!))
      scroller.wheel(step)
      expect(Math.max(...watch(scroller, 100)), name).toBeGreaterThan(15)
    }
    // The same step, about as long after the last as that one came after the one before: still the wheel running
    // out. A little sooner is the same (the times of the steps are coarse), and so is a slightly smaller step.
    for (const [pace, step] of [
      [1.1, 120],
      [0.9, 120],
      [1.4, 110],
    ]) {
      const { scroller, gaps } = spin(120, 300)
      scroller.wait(gaps.at(-1)! * pace)
      scroller.wheel(step)
      expect(Math.max(...watch(scroller, 100)), `${pace} times as long, ${step} px`).toBe(0)
    }
  })

  it('is a matter of a gesture that has had its bounce only: a wheel that is turned against the edge slower and slower pushes with every notch', () => {
    const scroller = area({ top: 1000 })
    // From rest, at the edge: a notch after 80, 100, 125, 150, 180 and 215 ms. From the third on each comes later
    // than the quiet time and at the pace of the one before, as the steps of a wheel that runs out do. But nothing
    // here has been let go: every notch is a turn of its own, and pushes.
    scroller.wheel(120)
    let watched = 0
    for (const gap of [80, 100, 125, 150, 180, 215]) {
      scroller.wait(gap - watched)
      expect(scroller.model.active, `before the notch after ${gap} ms`).toBe(true)
      const before = -scroller.model.offset
      scroller.wheel(120)
      // What the content does in the 60 ms after the notch (they are part of the time until the next one): it goes
      // further out than it was, by less and less as the resistance grows.
      const pushed = Math.max(...watch(scroller, (watched = 60)))
      expect(pushed, `the notch after ${gap} ms`).toBeGreaterThan(before + 1)
      expect(pushed, `the notch after ${gap} ms`).toBeGreaterThan(30)
    }
  })

  it('has no pace to run out at after one step alone: a notch that bounces by itself, and the next one after the quiet time', () => {
    const scroller = area({ top: 760 })
    /** One notch, scrolled smoothly by the browser over a tenth of a second. */
    const notch = () => {
      scroller.model.wheel(120, scroller.state.now)
      for (let part = 1; part <= 4; part++) {
        scroller.wait(25)
        if (scroller.state.top < 1000) scroller.jump(Math.min(1000, scroller.state.top + 30))
      }
    }
    // A wheel that is turned slowly, a notch every 220 ms: every notch is a turn of its own. The second one arrives
    // at the edge, fast enough to bounce.
    notch()
    scroller.wait(120)
    notch()
    expect(scroller.state.top).toBe(1000)
    scroller.wait(120)
    const bounced = -scroller.state.lowest
    expect(bounced).toBeGreaterThan(4)
    expect(bounced).toBeLessThan(25)
    // The third comes as long after the second as that one came after the first. That is no wheel running out: the
    // second began a gesture, and one step has no pace. The third pushes, further than the bounce went.
    scroller.model.wheel(120, scroller.state.now)
    expect(Math.max(...watch(scroller, 100))).toBeGreaterThan(bounced + 10)
  })

  it('is turned anew by every step that comes half a second or more after the last, however slowly it ran out', () => {
    const { scroller, gaps } = spin(120, 480)
    // Barely later than the last step came, and still within its pace: but half a second is quiet for any wheel.
    const gap = Math.max(505, gaps.at(-1)! * 1.05)
    expect(gap).toBeLessThan(gaps.at(-1)! * 1.5)
    scroller.wait(gap)
    scroller.wheel(120)
    expect(Math.max(...watch(scroller, 100))).toBeGreaterThan(15)
  })

  it('does not swallow a wheel that is turned slowly after its bounce: the first slow notch comes much later than the quick ones before', () => {
    for (const beat of [130, 200, 350]) {
      const scroller = area({ top: 600 })
      // A quick stroke arrives and has its bounce.
      wheels(scroller, [100, 100, 100, 100, 100, 100], 45)
      expect(scroller.state.top, `every ${beat} ms`).toBe(1000)
      expect(scroller.state.lowest, `every ${beat} ms`).toBeLessThan(-3)
      // Then one notch every `beat` ms: each of them pushes.
      for (let notch = 0; notch < 5; notch++) {
        scroller.wait(beat - 45)
        scroller.wheel(100)
        expect(Math.max(...watch(scroller, 45)), `every ${beat} ms, notch ${notch}`).toBeGreaterThan(8)
      }
    }
  })

  it('makes nothing of the last pixels of a tail, which come further and further apart', () => {
    const scroller = area({ top: 400 })
    // A flick arrives and has its bounce; its tail goes on and thins out at its end: a pixel after 60, 80, 105, 135,
    // 170 and 220 ms.
    wheels(scroller, [200, 200, 200, ...tail(60)])
    expect(scroller.state.top).toBe(1000)
    expect(scroller.state.lowest).toBeLessThan(-10)
    // The bounce is over long before the tail ends. Its last pixels start nothing: no frame is asked for, nothing
    // moves, although the last three of them come later than the quiet time.
    expect(scroller.model.active).toBe(false)
    const frames = scroller.state.frames
    for (const gap of [60, 80, 105, 135, 170, 220]) {
      scroller.wait(gap)
      scroller.wheel(1)
      expect(scroller.model.active, `${gap} ms after the last`).toBe(false)
    }
    scroller.wait(300)
    expect(scroller.state.frames).toBe(frames)
    expect(scroller.model.offset).toBe(0)
  })
})

describe('the mark of reduced motion', () => {
  it('goes at once when motion is not reduced any more', () => {
    const scroller = area({ top: 600, reduced: true })
    wheels(scroller, [120, 120, 120, 120])
    expect(scroller.model.signal).toBe('bottom')
    scroller.model.setReducedMotion(false)
    expect(scroller.model.signal).toBeNull()
  })
})
