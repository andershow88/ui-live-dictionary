import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { frameOf, type AxisFormat, type Frame } from './scale'

/** The width a chart has before it is measured, and where it cannot be measured (tests without a layout). */
const FALLBACK_WIDTH = 640

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(FALLBACK_WIDTH)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => {
      const next = Math.round(element.getBoundingClientRect().width)
      if (next > 0) setWidth(next)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

export interface SurfaceProps {
  /** Number of steps on the time axis. */
  count: number
  /** The largest value that is drawn. */
  max: number
  /** The values are counts: the axis shows whole numbers only. */
  integer?: boolean
  height?: number
  /** Room above the plot, for a label on the highest mark. */
  top?: number
  formatAxis: AxisFormat
  /** A short label per step for the axis; the chart shows as many as fit. */
  ticks: readonly string[]
  /** What the chart shows, for assistive technology. */
  label: string
  /** How to read the values with the keyboard. */
  hint: string
  /** Draws the marks. `active` is the step the pointer or the keyboard is on. */
  children: (frame: Frame, active: number | null) => ReactNode
  /** The readout of a step: what the tooltip shows. */
  tooltip: (index: number) => ReactNode
  /** The same as one sentence, announced when the keyboard moves to the step. */
  describe: (index: number) => string
  className?: string
}

/**
 * The frame every time chart shares: the value axis with hairline gridlines, the labels of the time axis, and
 * the readout of one step at a time. The pointer only has to be over the column of a step, never on a line or a
 * bar; the keyboard walks the steps with the arrow keys. Every value shown here is also in the chart's table.
 */
export function Surface({ count, max, integer, height = 240, top, formatAxis, ticks, label, hint, children, tooltip, describe, className }: SurfaceProps) {
  const [ref, width] = useWidth()
  const frame = useMemo(() => frameOf({ width, height, count, max, integer, formatAxis, top }), [width, height, count, max, integer, formatAxis, top])
  const [active, setActive] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const hintId = useId()
  // A readout that was open when the range changed may point past the new steps.
  const current = active !== null && active < count ? active : null
  const baseline = frame.y(0)
  const anchor = current === null ? 0 : frame.x(current)
  // The readout is placed before it is painted, once its width is known: next to the step where there is room,
  // and never outside the chart. Its width follows its text (another step, another language), not its position.
  const readout = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const element = readout.current
    if (element) element.style.left = `${placeReadout(anchor, element.offsetWidth, frame.width)}px`
  })

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    setActive(frame.stepAt(event.clientX - box.left))
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // With a modifier the key is the browser's or the system's (Alt + arrow: back).
    if (!count || event.altKey || event.ctrlKey || event.metaKey) return
    let next: number | null = null
    if (event.key === 'ArrowRight') next = current === null ? 0 : Math.min(count - 1, current + 1)
    else if (event.key === 'ArrowLeft') next = current === null ? count - 1 : Math.max(0, current - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = count - 1
    else if (event.key === 'Escape' && current !== null) {
      setActive(null)
      setAnnouncement('')
      event.stopPropagation()
      return
    } else return
    event.preventDefault()
    setActive(next)
    setAnnouncement(describe(next))
  }

  return (
    <div
      ref={ref}
      role="group"
      tabIndex={0}
      aria-label={label}
      aria-describedby={hintId}
      data-chart-surface=""
      data-active={current ?? undefined}
      className={cn('relative touch-pan-y rounded-md outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/60', className)}
      style={{ height }}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerMove}
      // A finger that lifts leaves too: the readout of a tap stays until the chart loses the focus.
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') setActive(null)
      }}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(null)}
    >
      <svg width={frame.width} height={frame.height} viewBox={`0 0 ${frame.width} ${frame.height}`} aria-hidden className="block overflow-visible">
        {frame.ticks.map((tick) => (
          <g key={tick}>
            <line x1={frame.left} x2={frame.left + frame.plotWidth} y1={frame.y(tick)} y2={frame.y(tick)} stroke={tick === 0 ? 'var(--border)' : 'var(--separator)'} strokeWidth={1} shapeRendering="crispEdges" />
            <text x={frame.left - 8} y={frame.y(tick)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--muted-foreground)" className="tabular-nums">
              {formatAxis(tick, frame.ticks)}
            </text>
          </g>
        ))}
        {frame.marked.map((index) => {
          const x = frame.x(index)
          // A label at the edge grows inwards instead of leaving the chart.
          const anchorAt = x < frame.left + 24 ? 'start' : x > frame.left + frame.plotWidth - 24 ? 'end' : 'middle'
          return (
            <text key={index} x={anchorAt === 'start' ? frame.left : anchorAt === 'end' ? frame.left + frame.plotWidth : x} y={baseline + 16} textAnchor={anchorAt} fontSize={11} fill="var(--muted-foreground)" className="tabular-nums">
              {ticks[index]}
            </text>
          )
        })}
        {children(frame, current)}
      </svg>
      {current !== null ? (
        <div
          ref={readout}
          role="presentation"
          data-chart-tooltip=""
          className="pointer-events-none absolute z-10 w-max max-w-[min(320px,100%)] min-w-[132px] rounded-lg border bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-popover"
          // `left` is set by the effect above.
          style={{ top: frame.top }}
        >
          {tooltip(current)}
        </div>
      ) : null}
      <span id={hintId} className="sr-only">
        {hint}
      </span>
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  )
}

/** Distance between a step and its readout. */
const READOUT_GAP = 12

/**
 * Where a readout of `width` starts so that it sits beside the step at `anchor`: to its right where there is
 * room, otherwise to its left, and where neither side has room (a phone) as far inside the chart as it gets.
 */
export function placeReadout(anchor: number, width: number, chart: number): number {
  const right = anchor + READOUT_GAP
  const left = anchor - READOUT_GAP - width
  const preferred = right + width <= chart ? right : left >= 0 ? left : anchor > chart / 2 ? left : right
  return Math.max(0, Math.min(Math.max(0, chart - width), preferred))
}

/** One line of a readout: the value leads, the name of the series follows. */
export function ReadoutRow({ color, dashed, value, name, note }: { color?: string; dashed?: boolean; value: string; name: string; note?: string }) {
  return (
    <div className="flex items-baseline gap-2 py-px">
      {color ? (
        <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden className="shrink-0 self-center">
          <line x1="0" x2="12" y1="4" y2="4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeDasharray={dashed ? '4 3' : undefined} />
        </svg>
      ) : (
        <span className="w-3 shrink-0" />
      )}
      <span className="font-semibold tabular-nums">{value}</span>
      {/* A long name takes a second line: a readout never cuts off what it reads out. */}
      <span className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
        {name}
        {note ? ` · ${note}` : ''}
      </span>
    </div>
  )
}

export function ReadoutTitle({ children }: { children: ReactNode }) {
  return <div className="mb-1 font-medium text-muted-foreground">{children}</div>
}
