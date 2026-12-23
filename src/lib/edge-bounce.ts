import { rubberBand, rubberBandInverse } from '@/engine/animation/rubber-band'
import { solveSpring, stepSpring, type SpringState } from '@/engine/animation/spring'

/**
 * The soft edge of a scroll area: a fast scroll that arrives at the top or the bottom overshoots a little and springs
 * back, and a wheel that keeps pushing against an edge stretches the content with growing resistance.
 *
 * Scrolling itself stays the browser's. This is only the model of what happens beyond the edge: it is told about
 * scroll and wheel events and answers with one number, the offset of the content in px. The component that moves the
 * content is src/components/ui/edge-bounce.tsx.
 *
 * Every value that decides how it feels stands here.
 */
export const EDGE_BOUNCE = {
  /** The furthest the content ever moves past an edge, in px. */
  maxOverscroll: 80,
  /** The resistance coefficient of the rubber band: higher follows the wheel further before it gets heavy. */
  resistance: 0.55,
  /** The spring that brings the content back. */
  stiffness: 220,
  damping: 26,
  mass: 1,
  /** A scroll that arrives at an edge more slowly than this, in px/s, stops there without a bounce. */
  velocityThreshold: 600,
  /** The part of the arrival velocity the spring starts with. */
  velocityShare: 0.5,
  /** How far back, in ms, the scroll positions reach that the arrival velocity is taken from. */
  velocityWindow: 80,
  /** A wheel that has been quiet for this long, in ms, has ended its gesture: a stretch lets go, a new push counts again. */
  wheelQuiet: 110,
  /** For this long, in ms, after a wheel event a scroll counts as the wheel's own: only such a scroll bounces. */
  wheelDriven: 300,
  /** How quickly the content follows the stretch it is asked for, as a time constant in ms. It softens the steps of a mouse wheel. */
  follow: 40,
  /** After a scroll back the other way, what is left of the offset is gone within about four of these, in ms. */
  reversal: 28,
  /** Reduced motion: how long the bar at the reached edge is shown, in ms. */
  edgeSignal: 700,
} as const

export type EdgeBounceTuning = { readonly [Key in keyof typeof EDGE_BOUNCE]: number }
export type Edge = 'top' | 'bottom'

/** How close to an end, in px, counts as being there: a scroll position is not always a whole number. */
const AT_EDGE = 1
/**
 * How fast the wheel is going, in px/s, is taken from its events with this time constant (ms). The events of one
 * gesture can arrive evenly, far apart or several at once (a busy page): weighted by the time between them, the speed
 * is the same in each case.
 */
const SPEED_SMOOTHING = 50
/**
 * A tail is what a gesture leaves behind: the wheel is down to TAIL_DECAY of the fastest it was. Before that the
 * gesture may still be getting faster (a flick that arrives at an edge early in its sweep): that is not a second one.
 * A hand that pushes never keeps its speed either, but it loses a quarter of it far less often than a tail does,
 * which loses it within a fraction of a second.
 */
const TAIL_DECAY = 0.75
/**
 * A new gesture during the tail of the last one. A tail only slows down, and its steps only get smaller: a wheel that
 * is GROWTH times faster than the slowest its tail has been, by at least GROWTH_STEP px/s, in steps GROWTH times the
 * smallest, and stays so for GROWTH_HOLD ms, is being turned again. A mouse wheel always steps by the same distance:
 * it never looks like a new gesture, however unevenly it is turned, until it has been quiet.
 */
const GROWTH = 2
const GROWTH_STEP = 300
const GROWTH_HOLD = 40
/**
 * A push whose wheel was faster than FLICK (px/s), is a tail by now, and has only got slower for TAIL_WINDOW ms
 * (STEADY says what is no rise), is the tail of a flick: it is let go there and then, and springs back as after any
 * push, instead of being held out until the tail ends. A wheel that is turned notch by notch is
 * slower at one notch and faster at the next: it is followed for as long as it is turned. Below FLICK a wheel is
 * pushed slowly, and a slow push is followed to its end however it eases off: its distances are a few whole pixels,
 * too coarse to tell a tail by.
 */
const FLICK = 250
const TAIL_WINDOW = 100
/**
 * A speed that is higher than the slowest by less than this part of it has not risen: the distances are whole pixels,
 * and the times of the events are no finer than a millisecond.
 */
const STEADY = 0.05
/**
 * A wheel that only runs out has not been quiet. While its gesture is spent, a step that comes later than the quiet
 * time still belongs to it when the wheel just goes on, or more slowly: between RUN_OUT.from and RUN_OUT.to times as
 * long after the last step as that one came after the one before, by no larger a step, and less than RUN_OUT.end ms
 * after it. A wheel that spins freely ticks like that until it stands still, and so do the last pixels of a tail:
 * neither pushes again. A wheel that pauses for longer than its own pace explains, or picks up, is turned anew.
 */
const RUN_OUT = { from: 0.8, to: 1.5, end: 500 } as const

/** 1: towards the bottom (the wheel scrolls down). -1: towards the top. */
type Direction = 1 | -1

/** The initial velocity, in px/s, that makes the spring reach `distance` at its furthest and no further. */
export function velocityFor(distance: number, tuning: EdgeBounceTuning = EDGE_BOUNCE): number {
  const at = solveSpring({ stiffness: tuning.stiffness, damping: tuning.damping, mass: tuning.mass, velocity: 1 }, 0, 0)
  let reach = 0
  for (let t = 0; t <= 2; t += 1 / 480) reach = Math.max(reach, Math.abs(at(t).position))
  return reach > 0 ? distance / reach : 0
}

export class EdgeBounce {
  /**
   * How far the content is moved, in px: above zero at the top (pushed down), below zero at the bottom (pushed up).
   * Exactly zero at rest.
   */
  offset = 0
  /** The greatest scroll position: nothing can scroll when it is zero, and then nothing bounces. */
  max = 0
  /** Reduced motion: the edge that was reached, until `signalUntil`. */
  signal: Edge | null = null
  signalUntil = 0
  /** The platform bounces by itself (the scroll position left its range): this effect stays off. */
  native = false

  private readonly tuning: EdgeBounceTuning
  private readonly velocityCap: number
  private reduced = false
  private top = 0
  private positions: Array<{ t: number; top: number }> = []
  private mode: 'idle' | 'stretch' | 'spring' | 'collapse' = 'idle'
  /** The edge the offset belongs to. */
  private direction: Direction = 1
  /** Stretch: how far the wheel has travelled past the edge, and how far the content follows by now. */
  private travel = 0
  private reach = 0
  private spring: SpringState = { x: 0, v: 0 }
  /**
   * The wheel's last event (with its distance, and how long after the one before it came: null for the first of a
   * gesture), its speed by now, the fastest of this gesture, and since when it has only got slower (with the slowest
   * it has been since).
   */
  private lastWheel: { t: number; direction: Direction; step: number; gap: number | null } | null = null
  private speed = 0
  private fastest = 0
  private slowing: { since: number; slowest: number } | null = null
  /**
   * The wheel is ignored in this direction: its gesture has had its bounce. `top` is the fastest it has been since,
   * `floor` the slowest its tail has been (null until it has a tail), `step` its smallest step, `rising` since when it
   * has clearly grown.
   */
  private spent: { direction: Direction; top: number; floor: number | null; step: number; rising: number | null } | null = null
  private lastFrame = 0

  constructor(tuning: EdgeBounceTuning = EDGE_BOUNCE) {
    this.tuning = tuning
    this.velocityCap = velocityFor(tuning.maxOverscroll, tuning)
  }

  /** Whether the offset is still changing: frames are needed only then. */
  get active(): boolean {
    return this.mode !== 'idle'
  }

  setReducedMotion(reduced: boolean) {
    this.reduced = reduced
    if (reduced) this.rest()
    else this.signal = null
  }

  /** The greatest scroll position, measured by whoever owns the element (never inside a frame). */
  setExtent(max: number) {
    this.max = Math.max(0, max)
    if (this.max === 0) this.rest()
  }

  /** The scroll position without a movement behind it: at the start. */
  place(top: number) {
    this.top = top
    this.positions = []
  }

  /** The platform bounces by itself: nothing more is done here. */
  yieldToPlatform() {
    this.native = true
    this.signal = null
    this.spent = null
    this.rest()
  }

  scroll(top: number, now: number) {
    if (this.native) return
    // Beyond its range: only a platform that stretches the content itself reports that.
    if (top < -AT_EDGE || top > this.max + AT_EDGE) return this.yieldToPlatform()
    const before = this.top
    this.top = top
    const { velocityWindow } = this.tuning
    this.positions.push({ t: now, top })
    // Anything older than twice the time the velocity is taken from is stale.
    while (this.positions.length > 1 && now - this.positions[0].t > velocityWindow * 2) this.positions.shift()
    if (this.max <= 0) return
    const arrived: Direction | 0 = top <= AT_EDGE && before > AT_EDGE ? -1 : top >= this.max - AT_EDGE && before < this.max - AT_EDGE ? 1 : 0
    if (!arrived) return
    // Only what the wheel scrolls bounces: the keyboard, a focus that scrolls into view and a finger never do.
    const wheel = this.lastWheel
    if (!wheel || wheel.direction !== arrived || now - wheel.t > this.tuning.wheelDriven) return
    // From the position the content had when that time began: the newest one that is at least that old. A position is
    // where a step has ended, so the steps since then are the way that was scrolled in that time, however few they are.
    const first = this.positions.findLast((sample) => now - sample.t >= velocityWindow) ?? this.positions[0]
    // One position alone is a jump, not a movement.
    const velocity = now > first.t ? ((top - first.top) / (now - first.t)) * 1000 : 0
    if (velocity * arrived < this.tuning.velocityThreshold) return
    // Whatever the wheel still sends in this direction belongs to the gesture that has just had its bounce.
    this.spent = { direction: arrived, top: this.speed, floor: null, step: Number.POSITIVE_INFINITY, rising: null }
    if (this.reduced) return this.mark(arrived, now)
    this.direction = arrived
    this.mode = 'spring'
    // The content goes on in the direction of the scroll: up at the bottom, down at the top.
    this.spring = { x: this.offset, v: -arrived * Math.min(Math.abs(velocity) * this.tuning.velocityShare, this.velocityCap) }
    this.lastFrame = now
  }

  /** A wheel event, its distance along the scroll axis in px. */
  wheel(delta: number, now: number) {
    if (!delta) return
    const direction: Direction = delta > 0 ? 1 : -1
    const step = Math.abs(delta)
    const previous = this.lastWheel
    const gap = previous ? now - previous.t : Number.POSITIVE_INFINITY
    // A gesture is new after a quiet moment, and when the wheel turns round.
    const fresh = !previous || previous.direction !== direction || (gap >= this.tuning.wheelQuiet && !this.runsOut(previous, gap, step))
    this.lastWheel = { t: now, direction, step, gap: fresh ? null : gap }
    if (fresh) {
      // One event alone says nothing about a speed.
      this.speed = 0
      this.fastest = 0
      this.slowing = null
      if (this.spent?.direction === direction) this.spent = null
    } else {
      const before = this.speed
      const between = Math.max(0.5, gap)
      const weight = 1 - Math.exp(-between / SPEED_SMOOTHING)
      this.speed += ((step / between) * 1000 - this.speed) * weight
      if (this.speed < before) {
        if (this.slowing) this.slowing.slowest = Math.min(this.slowing.slowest, this.speed)
        else this.slowing = { since: now, slowest: this.speed }
      } else if (this.slowing && this.speed > this.slowing.slowest * (1 + STEADY)) this.slowing = null
    }
    this.fastest = Math.max(this.fastest, this.speed)
    if (this.native || this.max <= 0) return

    // Back the other way: what is stretched or bouncing is given up there and then, and the browser scrolls. What is
    // left of the offset is gone within about a tenth of a second (`reversal`), not in one frame: a jump would show.
    // The frames are running already, and the next one counts from the last: every event of a wheel that goes on
    // turning back comes through here, and counted from its own time each frame would be left next to nothing.
    if (this.mode !== 'idle' && direction !== this.direction) {
      // The gesture that had its bounce is over with the turn, although the content still moves: the wheel that
      // turned is judged by itself from its first step on (`runsOut` asks whether a gesture is spent).
      this.spent = null
      this.mode = 'collapse'
      return
    }
    if (this.spent && this.spent.direction !== direction) this.spent = null
    const atEdge = direction > 0 ? this.top >= this.max - AT_EDGE : this.top <= AT_EDGE
    if (!atEdge) {
      // The content no longer stands at the edge it is stretched at (what can be scrolled has grown under it): the
      // browser scrolls again, and the stretch is let go instead of being held for as long as the wheel is turned.
      if (this.mode === 'stretch') this.release(0)
      return
    }
    if (this.spent) {
      const spent = this.spent
      if (spent.floor === null) {
        // No tail yet: the gesture that had its bounce may still be getting faster, and the speed that is measured
        // of it may still be catching up. Only what follows a tail can be a second gesture.
        spent.top = Math.max(spent.top, this.speed)
        if (this.speed <= spent.top * TAIL_DECAY) spent.floor = this.speed
        return
      }
      spent.floor = Math.min(spent.floor, this.speed)
      const grown = this.speed >= spent.floor * GROWTH && this.speed - spent.floor >= GROWTH_STEP && step >= spent.step * GROWTH
      spent.step = Math.min(spent.step, step)
      if (!grown) spent.rising = null
      else spent.rising ??= now
      if (spent.rising === null || now - spent.rising < GROWTH_HOLD) return
      // A new gesture: what it is measured against begins here.
      this.spent = null
      this.fastest = this.speed
      this.slowing = null
    }
    if (this.reduced) return this.mark(direction, now)

    // Pushing against the edge: the wheel's way past it, mapped through the rubber band.
    if (this.mode !== 'stretch') {
      const held = this.offset * -direction
      this.reach = Math.max(0, held)
      this.travel = rubberBandInverse(this.reach, this.tuning.resistance, this.tuning.maxOverscroll)
      this.mode = 'stretch'
      this.direction = direction
      this.lastFrame = now
    }
    this.travel += step
    // The tail of a flick only slows down. Followed to its end it would hold the content stretched for a second.
    if (this.fading(now)) {
      this.spent = { direction, top: this.fastest, floor: this.speed, step, rising: null }
      this.release(0)
    }
  }

  /** Advances to `now`. True while there is more to come. */
  frame(now: number): boolean {
    const dt = Math.min(64, Math.max(0, now - this.lastFrame))
    this.lastFrame = now
    const limit = this.tuning.maxOverscroll
    if (this.mode === 'stretch') {
      const last = this.lastWheel
      if (!last || now - last.t >= this.tuning.wheelQuiet) this.release(0)
      else {
        const wanted = rubberBand(this.travel, this.tuning.resistance, limit)
        this.reach += (wanted - this.reach) * (1 - Math.exp(-dt / this.tuning.follow))
        this.offset = -this.direction * Math.min(limit, this.reach)
      }
    } else if (this.mode === 'spring') {
      const { stiffness, damping, mass } = this.tuning
      const still = stepSpring(this.spring, 0, { stiffness, damping, mass, restSpeed: 4, restDelta: 0.25 }, dt)
      this.offset = Math.min(limit, Math.max(-limit, this.spring.x))
      if (still) this.rest()
    } else if (this.mode === 'collapse') {
      this.offset *= Math.exp(-dt / this.tuning.reversal)
      if (Math.abs(this.offset) < 0.5) this.rest()
    }
    return this.active
  }

  private fading(now: number): boolean {
    return this.fastest >= FLICK && this.speed <= this.fastest * TAIL_DECAY && this.slowing !== null && now - this.slowing.since >= TAIL_WINDOW
  }

  /** Whether a step that comes `gap` ms after the last one, later than the quiet time, is still the spent gesture running out. */
  private runsOut(previous: { step: number; gap: number | null }, gap: number, step: number): boolean {
    // A gesture is spent in the direction its wheel goes: the first step the other way has taken that away already.
    if (!this.spent || previous.gap === null) return false
    return gap < RUN_OUT.end && gap >= previous.gap * RUN_OUT.from && gap <= previous.gap * RUN_OUT.to && step <= previous.step * (1 + STEADY)
  }

  /** Lets the spring take over from where the content is. */
  private release(velocity: number) {
    this.mode = 'spring'
    this.spring = { x: this.offset, v: velocity }
    this.travel = 0
    this.reach = 0
  }

  private mark(direction: Direction, now: number) {
    this.signal = direction > 0 ? 'bottom' : 'top'
    this.signalUntil = now + this.tuning.edgeSignal
  }

  private rest() {
    this.mode = 'idle'
    this.offset = 0
    this.travel = 0
    this.reach = 0
    this.spring = { x: 0, v: 0 }
  }
}
