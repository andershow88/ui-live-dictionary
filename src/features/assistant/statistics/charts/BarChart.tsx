import { useMemo } from 'react'
import { ReadoutRow, ReadoutTitle, Surface } from './Surface'
import { barPath, type AxisFormat } from './scale'

export interface BarSeries {
  id: string
  name: string
  /** A CSS colour: one of the chart tokens. */
  color: string
  /** One value per step; null where there is nothing to show (a step that was not counted, or has not begun). */
  values: ReadonlyArray<number | null>
}

export interface BarChartProps {
  /** Stacked in this order, the first one at the axis. */
  series: readonly BarSeries[]
  labels: readonly string[]
  ticks: readonly string[]
  formatValue: (value: number) => string
  formatAxis: AxisFormat
  integer?: boolean
  height?: number
  /** The name of the sum of a bar in the readout. */
  totalLabel: string
  /** Writes the sum on the highest bar. */
  markMax?: boolean
  /** How that sum is written; by default like every other value. A short form suits a label on a mark. */
  formatPeak?: (value: number) => string
  label: string
  hint: string
}

/** Bars are never thicker than this, however much room a step has: the rest of the band is air. */
const MAX_BAR = 24
/** The gap, in the colour of the surface, between the parts of a bar and between bars. */
const GAP = 2

/**
 * Stacked bars over time: one thin bar per step, its parts separated by a gap and not by an outline, the data
 * end rounded and the foot square on the axis. The whole column of a step is its target.
 */
export function BarChart({ series, labels, ticks, formatValue, formatAxis, integer, height, totalLabel, markMax, formatPeak = formatValue, label, hint }: BarChartProps) {
  const count = labels.length
  const sums = useMemo(() => labels.map((_, index) => series.reduce((sum, entry) => sum + (entry.values[index] ?? 0), 0)), [labels, series])
  const max = Math.max(0, ...sums)
  const peak = markMax && max > 0 ? sums.indexOf(max) : -1
  const read = (value: number | null | undefined) => (value === null || value === undefined ? '–' : formatValue(value))
  /** A step with at least one value: its sum is a number and not "nothing to show". */
  const known = (index: number) => series.some((entry) => entry.values[index] !== null && entry.values[index] !== undefined)

  return (
    <Surface
      count={count}
      max={max}
      integer={integer}
      height={height}
      top={markMax ? 22 : 14}
      formatAxis={formatAxis}
      ticks={ticks}
      label={label}
      hint={hint}
      describe={(index) => `${labels[index]}: ${[...series.map((entry) => `${entry.name} ${read(entry.values[index])}`), ...(series.length > 1 ? [`${totalLabel} ${known(index) ? formatValue(sums[index]) : '–'}`] : [])].join(', ')}`}
      tooltip={(index) => (
        <>
          <ReadoutTitle>{labels[index]}</ReadoutTitle>
          {/* In the order of the stack, top to bottom. */}
          {[...series].reverse().map((entry) => (
            <ReadoutRow key={entry.id} color={entry.color} value={read(entry.values[index])} name={entry.name} />
          ))}
          {series.length > 1 ? (
            <div className="mt-1 border-t border-separator pt-1">
              <ReadoutRow value={known(index) ? formatValue(sums[index]) : '–'} name={totalLabel} />
            </div>
          ) : null}
        </>
      )}
    >
      {(frame, active) => {
        const width = Math.max(1, Math.min(MAX_BAR, frame.band - GAP))
        const baseline = frame.y(0)
        return (
          <>
            {active !== null ? <rect x={frame.left + active * frame.band} y={frame.top} width={frame.band} height={frame.plotHeight} fill="var(--muted)" opacity={0.7} /> : null}
            {labels.map((_, index) => {
              if (sums[index] <= 0) return null
              const x = frame.x(index) - width / 2
              // What is drawn of each part, from the axis upwards. The topmost part carries the rounded end.
              const parts = series.map((entry) => ({ entry, value: entry.values[index] ?? 0 })).filter((part) => part.value > 0)
              let bottom = baseline
              return (
                <g key={index} data-chart-bar={index} opacity={active === null || active === index ? 1 : 0.55}>
                  {parts.map((part, position) => {
                    const top = frame.y(parts.slice(0, position + 1).reduce((sum, earlier) => sum + earlier.value, 0))
                    const last = position === parts.length - 1
                    // The gap is taken from the part below the next one; a part too small to give it up keeps a pixel.
                    const from = bottom
                    const to = last ? top : Math.min(from - 1, top + GAP)
                    bottom = top
                    return last ? (
                      <path key={part.entry.id} d={barPath(x, to, width, Math.max(1, from - to), 4)} fill={part.entry.color} />
                    ) : (
                      <rect key={part.entry.id} x={x} y={to} width={width} height={Math.max(1, from - to)} fill={part.entry.color} />
                    )
                  })}
                </g>
              )
            })}
            {peak >= 0 && active === null ? (
              <text
                data-chart-peak=""
                x={frame.x(peak)}
                y={frame.y(max) - 7}
                textAnchor={frame.x(peak) < frame.left + 36 ? 'start' : frame.x(peak) > frame.left + frame.plotWidth - 36 ? 'end' : 'middle'}
                fontSize={11}
                fontWeight={600}
                fill="var(--foreground)"
                className="tabular-nums"
              >
                {formatPeak(max)}
              </text>
            ) : null}
          </>
        )
      }}
    </Surface>
  )
}
