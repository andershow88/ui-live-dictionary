/**
 * Rubber-band resistance, as iOS applies it to content that is dragged or scrolled past its edge:
 *
 *   offset = (1 − 1 / (x · c / d + 1)) · d
 *
 * `x` is the travel past the edge, `c` the resistance coefficient and `d` the distance the result approaches but
 * never reaches. Shared by the pattern that demonstrates it (rubber-band-overscroll) and by the application's own
 * scroll areas (src/lib/edge-bounce.ts).
 */
export function rubberBand(x: number, c: number, d: number): number {
  return (1 - 1 / ((x * c) / d + 1)) * d
}

/** Inverse of rubberBand: the travel that produces a given offset. */
export function rubberBandInverse(offset: number, c: number, d: number): number {
  const o = Math.min(offset, d * 0.999)
  return (o * d) / ((d - o) * c)
}
