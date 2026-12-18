/**
 * Damped harmonic oscillator — the model behind "spring" animations in Motion, React Spring,
 * SwiftUI and Core Animation. Units follow Motion's conventions: stiffness (k) in N/m,
 * damping (c) in N·s/m, mass (m) in kg, positions in px, time in seconds.
 *
 *   m·x'' + c·x' + k·(x − target) = 0
 */

export interface SpringConfig {
  stiffness: number
  damping: number
  mass: number
  /** Initial velocity in units per second. */
  velocity?: number
  /** Animation is at rest when |velocity| is below this (units/s). */
  restSpeed?: number
  /** …and |x − target| is below this (units). */
  restDelta?: number
}

export const DEFAULT_SPRING: Required<SpringConfig> = {
  stiffness: 300,
  damping: 24,
  mass: 1,
  velocity: 0,
  restSpeed: 2,
  restDelta: 0.5,
}

export interface SpringState {
  x: number
  v: number
}

/**
 * Analytic solution of m·x″ + c·x′ + k·x = 0 for displacement x0 and velocity v0 (units/s) after
 * t seconds. Exact for any t, so springs behave identically at 30, 60 or 120 Hz and after long frames.
 */
function springAt(x0: number, v0: number, k: number, c: number, m: number, t: number): { x: number; v: number } {
  const omega0 = Math.sqrt(k / m)
  const zeta = c / (2 * Math.sqrt(k * m))
  if (Math.abs(zeta - 1) < 1e-4) {
    const B = v0 + omega0 * x0
    const e = Math.exp(-omega0 * t)
    return { x: (x0 + B * t) * e, v: (B - omega0 * (x0 + B * t)) * e }
  }
  if (zeta < 1) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta)
    const B = (v0 + zeta * omega0 * x0) / omegaD
    const e = Math.exp(-zeta * omega0 * t)
    const cos = Math.cos(omegaD * t)
    const sin = Math.sin(omegaD * t)
    const x = e * (x0 * cos + B * sin)
    return { x, v: -zeta * omega0 * x + e * omegaD * (B * cos - x0 * sin) }
  }
  const s = omega0 * Math.sqrt(zeta * zeta - 1)
  const r1 = -zeta * omega0 + s
  const r2 = -zeta * omega0 - s
  const C2 = (v0 - r1 * x0) / (r2 - r1)
  const C1 = x0 - C2
  const e1 = Math.exp(r1 * t)
  const e2 = Math.exp(r2 * t)
  return { x: C1 * e1 + C2 * e2, v: C1 * r1 * e1 + C2 * r2 * e2 }
}

/**
 * Advances a spring by `dtMs` using the closed-form solution (frame-rate independent). Returns true
 * when the spring has come to rest — position and velocity are then snapped to the target.
 */
export function stepSpring(state: SpringState, target: number, config: SpringConfig, dtMs: number): boolean {
  const { stiffness, damping, mass } = config
  const restSpeed = config.restSpeed ?? DEFAULT_SPRING.restSpeed
  const restDelta = config.restDelta ?? DEFAULT_SPRING.restDelta
  const t = Math.max(0, dtMs) / 1000
  if (t > 0) {
    if (stiffness > 0 && mass > 0 && damping >= 0) {
      const next = springAt(state.x - target, state.v, stiffness, damping, mass, t)
      state.x = target + next.x
      state.v = next.v
    } else {
      // Degenerate configuration (no restoring force): coast with damping, semi-implicit Euler.
      state.v -= ((Math.max(0, damping) * state.v) / Math.max(mass, 0.001)) * t
      state.x += state.v * t
    }
  }
  if (Math.abs(state.v) < restSpeed && Math.abs(state.x - target) < restDelta) {
    state.x = target
    state.v = 0
    return true
  }
  return false
}

/** Damping ratio ζ = c / (2·√(k·m)). ζ < 1 oscillates, ζ = 1 is critically damped, ζ > 1 is overdamped. */
export function dampingRatio({ stiffness, damping, mass }: SpringConfig): number {
  return damping / (2 * Math.sqrt(stiffness * mass))
}

/**
 * Closed-form solution of the spring from `from` to `to`. Returns position and velocity at time t
 * (seconds). Used by the Motion Lab graphs, by tests and to estimate settling time.
 */
export function solveSpring(config: SpringConfig, from = 0, to = 1) {
  const { stiffness: k, damping: c, mass: m } = config
  const v0 = config.velocity ?? 0
  const x0 = from - to
  return (t: number) => {
    const { x, v } = springAt(x0, v0, k, c, m, t)
    return { position: to + x, velocity: v }
  }
}

/**
 * Approximate settling time in ms: first moment after which the spring stays within restDelta
 * (relative to a 0→1 movement scaled to 100 units) and below restSpeed. Capped at 10 s.
 */
export function settlingTime(config: SpringConfig, distance = 100): number {
  const solve = solveSpring(config, 0, distance)
  const restDelta = config.restDelta ?? DEFAULT_SPRING.restDelta
  const restSpeed = config.restSpeed ?? DEFAULT_SPRING.restSpeed
  const step = 1 / 240
  let lastUnsettled = 0
  for (let t = 0; t <= 10; t += step) {
    const { position, velocity } = solve(t)
    if (Math.abs(position - distance) > restDelta || Math.abs(velocity) > restSpeed) lastUnsettled = t
  }
  return Math.round((lastUnsettled + step) * 1000)
}

/** Maximum overshoot beyond the target as a fraction of the distance (0 when none). */
export function overshoot(config: SpringConfig): number {
  const solve = solveSpring(config, 0, 1)
  let max = 1
  for (let t = 0; t <= 5; t += 1 / 240) max = Math.max(max, solve(t).position)
  return Math.max(0, max - 1)
}

/**
 * Time-scaling a spring by factor s (to slow it down for playback speed) is equivalent to
 * stiffness·s² and damping·s with unchanged mass.
 */
export function scaleSpring(config: SpringConfig, speed: number): SpringConfig {
  return { ...config, stiffness: config.stiffness * speed * speed, damping: config.damping * speed }
}
