import { Fragment, useMemo } from 'react'
import { ReadoutRow, ReadoutTitle, Surface } from './Surface'
import { runsOf, type AxisFormat } from './scale'

export interface LineSeries {
  id: string
  name: string
  /** A CSS colour: one of the chart tokens. */
  color: string
  /** One value per step; null where there is nothing to show (a step that has not begun). */
  values: ReadonlyArray<number | null>
  /** What the series is compared with: drawn thinner and dashed, in the colour of secondary text. */
  comparison?: boolean
  /** A soft fill between the line and the axis. For a chart with one series. */
  area?: boolean
  /** The steps the values of this series belong to, when they are not those of the axis (a previous period). */
  labels?: readonly string[]
}

export interface LineChartProps {
  series: readonly LineSeries[]
  /** The full name of each step, for the readout. */
  labels: readonly string[]
  /** A short name of each step, for the axis. */
  ticks: readonly string[]
  formatValue: (value: number) => string
  formatAxis: AxisFormat
  integer?: boolean
  height?: number
  /** A limit drawn across the plot (a budget). Left out when the values stay far below it. */
  limit?: { value: number; label: string }
  /** Writes the value at the highest point of the first series. */
  markMax?: boolean
  label: string
  hint: string
}

interface Place {
  x: (index: number) => number
  y: (value: number) => number
}

const linePath = (run: ReadonlyArray<[number, number]>, place: Place) => run.map(([index, value], position) => `${position ? 'L' : 'M'}${place.x(index).toFixed(2)},${place.y(value).toFixed(2)}`).join('')

/** A limit is drawn once the values reach this share of it; below that it would flatten the line. */
const LIMIT_FROM = 0.4

/**
 * Lines over time: 2 px lines with round joins, one colour per series, a hairline that follows the pointer to
 * the nearest step and a readout of every series at that step.
 */
export function LineChart({ series, labels, ticks, formatValue, formatAxis, integer, height, limit, markMax, label, hint }: LineChartProps) {
  const count = labels.length
  const highest = useMemo(() => Math.max(0, ...series.flatMap((entry) => entry.values.filter((value): value is number => value !== null && Number.isFinite(value)))), [series])
  const showLimit = !!limit && limit.value > 0 && highest >= limit.value * LIMIT_FROM
  const max = showLimit ? Math.max(highest, limit.value) : highest

  // The highest point of the first series, for its label.
  const peak = useMemo(() => {
    if (!markMax || !series.length) return null
    let best: [number, number] | null = null
    series[0].values.forEach((value, index) => {
      if (value !== null && value > 0 && (!best || value > best[1])) best = [index, value]
    })
    return best as [number, number] | null
  }, [markMax, series])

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
      describe={(index) => `${labels[index]}: ${series.map((entry) => `${entry.name} ${entry.values[index] === null ? '–' : formatValue(entry.values[index]!)}`).join(', ')}`}
      tooltip={(index) => (
        <>
          <ReadoutTitle>{labels[index]}</ReadoutTitle>
          {series.map((entry) => (
            <ReadoutRow key={entry.id} color={entry.color} dashed={entry.comparison} value={entry.values[index] === null ? '–' : formatValue(entry.values[index]!)} name={entry.name} note={entry.labels?.[index]} />
          ))}
        </>
      )}
    >
      {(frame, active) => (
        <>
          {showLimit ? (
            <g data-chart-limit="">
              <line x1={frame.left} x2={frame.left + frame.plotWidth} y1={frame.y(limit.value)} y2={frame.y(limit.value)} stroke="var(--muted-foreground)" strokeWidth={1.5} strokeDasharray="6 4" />
              <text x={frame.left + frame.plotWidth} y={frame.y(limit.value) - 6} textAnchor="end" fontSize={11} fill="var(--muted-foreground)">
                {limit.label}
              </text>
            </g>
          ) : null}
          {active !== null ? <line x1={frame.x(active)} x2={frame.x(active)} y1={frame.top} y2={frame.y(0)} stroke="var(--muted-foreground)" strokeOpacity={0.45} strokeWidth={1} shapeRendering="crispEdges" /> : null}
          {/* The comparison first, so that the series it is compared with lies on top. */}
          {[...series].sort((a, b) => Number(!!b.comparison) - Number(!!a.comparison)).map((entry) => {
            const runs = runsOf(entry.values)
            return (
              <g key={entry.id} data-chart-series={entry.id}>
                {entry.area
                  ? runs.map((run) => (
                      <path key={`area-${run[0][0]}`} d={`${linePath(run, frame)}L${frame.x(run[run.length - 1][0]).toFixed(2)},${frame.y(0)}L${frame.x(run[0][0]).toFixed(2)},${frame.y(0)}Z`} fill={entry.color} fillOpacity={0.1} stroke="none" />
                    ))
                  : null}
                {runs.map((run) =>
                  run.length > 1 ? (
                    <path
                      key={`line-${run[0][0]}`}
                      d={linePath(run, frame)}
                      fill="none"
                      stroke={entry.comparison ? 'var(--muted-foreground)' : entry.color}
                      strokeWidth={entry.comparison ? 1.5 : 2}
                      strokeDasharray={entry.comparison ? '5 4' : undefined}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  ) : (
                    // A single step has no line: a dot stands for it.
                    <circle key={`dot-${run[0][0]}`} cx={frame.x(run[0][0])} cy={frame.y(run[0][1])} r={entry.comparison ? 2.5 : 3.5} fill={entry.comparison ? 'var(--muted-foreground)' : entry.color} />
                  ),
                )}
              </g>
            )
          })}
          {peak && active === null ? (
            <g data-chart-peak="">
              <circle cx={frame.x(peak[0])} cy={frame.y(peak[1])} r={4} fill={series[0].color} stroke="var(--card)" strokeWidth={2} />
              <text
                x={frame.x(peak[0])}
                y={frame.y(peak[1]) - 9}
                textAnchor={frame.x(peak[0]) < frame.left + 36 ? 'start' : frame.x(peak[0]) > frame.left + frame.plotWidth - 36 ? 'end' : 'middle'}
                fontSize={11}
                fontWeight={600}
                fill="var(--foreground)"
                className="tabular-nums"
              >
                {formatValue(peak[1])}
              </text>
            </g>
          ) : null}
          {active !== null
            ? series.map((entry) => {
                const value = entry.values[active]
                if (value === null || !Number.isFinite(value)) return null
                return <circle key={entry.id} cx={frame.x(active)} cy={frame.y(value)} r={4} fill={entry.comparison ? 'var(--muted-foreground)' : entry.color} stroke="var(--card)" strokeWidth={2} />
              })
            : null}
        </>
      )}
    </Surface>
  )
}

/**
 * A trend in the size of a line of text, without axes or readout: the numbers next to it say what it shows.
 * `connect` draws one line through the values there are and skips the steps without one: for an average,
 * which a step without requests does not have (it is not zero there).
 */
export function Sparkline({ values, color = 'var(--chart-1)', connect, className }: { values: ReadonlyArray<number | null>; color?: string; connect?: boolean; className?: string }) {
  const width = 120
  const height = 32
  const known = values.flatMap((value, index): Array<[number, number]> => (value !== null && Number.isFinite(value) ? [[index, value]] : []))
  const max = Math.max(0, ...known.map(([, value]) => value))
  if (known.length < 2 || max <= 0) return <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden className={className} />
  const frame: Place = { x: (index) => 1 + (index / (values.length - 1)) * (width - 2), y: (value) => height - 2 - (value / max) * (height - 5) }
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden className={className}>
      {(connect ? [known] : runsOf(values)).map((run) => (
        <Fragment key={run[0][0]}>
          <path d={`${linePath(run, frame)}L${frame.x(run[run.length - 1][0]).toFixed(2)},${height}L${frame.x(run[0][0]).toFixed(2)},${height}Z`} fill={color} fillOpacity={0.1} />
          <path d={linePath(run, frame)} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </Fragment>
      ))}
    </svg>
  )
}
