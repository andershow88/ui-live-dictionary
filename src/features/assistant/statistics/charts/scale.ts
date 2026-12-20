/**
 * Geometry shared by the charts of the statistics page. Charts are drawn as plain SVG at the size of their
 * container: one axis that starts at zero, round numbers on it, and one band of equal width per step.
 */

/** Round numbers from 0 up to the first one at or above `max`, about `target` steps apart. */
export function niceTicks(max: number, target = 4, integer = false): number[] {
  if (!Number.isFinite(max) || max <= 0) return [0, 1]
  const raw = max / target
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const normalized = raw / magnitude
  let step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 && !integer ? 2.5 : normalized <= 5 ? 5 : 10) * magnitude
  if (integer) step = Math.max(1, Math.round(step))
  const ticks: number[] = []
  for (let index = 0; ; index++) {
    // toPrecision: 3 × 0.1 is 0.30000000000000004.
    const value = Number((index * step).toPrecision(12))
    ticks.push(value)
    if (value >= max) return ticks
  }
}

export interface Frame {
  width: number
  height: number
  /** The plot: the area inside the axes. */
  left: number
  top: number
  plotWidth: number
  plotHeight: number
  /** Width of the band of one step. */
  band: number
  /** Values on the axis, from 0 to the top of the plot. */
  ticks: number[]
  /** Steps that get a label under the axis. */
  marked: number[]
  /** Centre of the band of a step. */
  x: (index: number) => number
  y: (value: number) => number
  /** The step under a horizontal position, or null outside the plot. */
  stepAt: (x: number) => number | null
}

/** Estimated width of a short text in the 11 px figures of the axis. */
const textWidth = (text: string) => text.length * 6.3

/** Writes a value of the axis. It gets all values of the axis, so that it can give every one the same number of digits. */
export type AxisFormat = (value: number, ticks: readonly number[]) => string

export function frameOf(options: { width: number; height: number; count: number; max: number; integer?: boolean; formatAxis: AxisFormat; top?: number }): Frame {
  const { width, height, count } = options
  const ticks = niceTicks(options.max, 4, options.integer)
  const left = Math.min(84, Math.max(30, Math.ceil(Math.max(...ticks.map((tick) => textWidth(options.formatAxis(tick, ticks)))) + 12)))
  const top = options.top ?? 14
  const plotWidth = Math.max(40, width - left - 10)
  const plotHeight = Math.max(40, height - top - 24)
  const band = plotWidth / Math.max(1, count)
  const scale = plotHeight / ticks[ticks.length - 1]
  // A label roughly every 76 px: about six on a wide chart, three on a phone.
  const every = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(plotWidth / 76))))
  const marked: number[] = []
  for (let index = 0; index < count; index += every) marked.push(index)
  return {
    width,
    height,
    left,
    top,
    plotWidth,
    plotHeight,
    band,
    ticks,
    marked,
    x: (index) => left + (index + 0.5) * band,
    y: (value) => top + plotHeight - value * scale,
    stepAt: (x) => (count > 0 && x >= left && x <= left + plotWidth ? Math.min(count - 1, Math.floor((x - left) / band)) : null),
  }
}

/** A bar with a rounded data end and a square foot: `radius` is cut to what the bar has room for. */
export function barPath(x: number, y: number, width: number, height: number, radius: number): string {
  const r = Math.max(0, Math.min(radius, width / 2, height))
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`
}

/** The runs of consecutive values in a series with gaps, as [index, value] pairs. */
export function runsOf(values: ReadonlyArray<number | null>): Array<Array<[number, number]>> {
  const runs: Array<Array<[number, number]>> = []
  let run: Array<[number, number]> = []
  values.forEach((value, index) => {
    if (value === null || !Number.isFinite(value)) {
      if (run.length) runs.push(run)
      run = []
    } else run.push([index, value])
  })
  if (run.length) runs.push(run)
  return runs
}
