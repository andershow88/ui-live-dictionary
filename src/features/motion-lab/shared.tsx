import * as React from 'react'
import { PauseIcon, PlayIcon, RotateCcwIcon } from 'lucide-react'
import { subscribeFrame } from '@/engine/clock'
import { Button } from '@/components/ui/button'
import { Slider, Switch } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { SectionLabel } from '@/components/ui/misc'
import { Tip } from '@/components/ui/tooltip'
import { formatNumber, formatPercent, useT } from '@/i18n'
import { cn } from '@/lib/utils'

/* ——— Formatting ——— */

export function fmt(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '0'
  const rounded = Number(value.toFixed(digits))
  return String(Object.is(rounded, -0) ? 0 : rounded)
}

/**
 * `fmt` for read-outs in the interface language (decimal comma in German; English unchanged). Generated code
 * and CSS always use `fmt`. The calling component re-renders on a language change through `useT()`.
 */
export function fmtDisplay(value: number, digits = 2): string {
  return formatNumber(Number(fmt(value, digits)), { maximumFractionDigits: digits, useGrouping: false })
}

/** A read-out with its unit: `120 ms`; a percentage follows the language (`50%`, German `50 %`). */
export function fmtUnit(value: number, digits: number, unit: string): string {
  if (unit === '%') return formatPercent(Number(fmt(value, digits)) / 100, { maximumFractionDigits: digits, useGrouping: false })
  return `${fmtDisplay(value, digits)}${unit}`
}

export const SERIES_COLORS = ['var(--chart-1)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--foreground)', 'var(--chart-2)']

export function isReducedMotion(): boolean {
  return typeof document !== 'undefined' && document.documentElement.dataset.reducedMotion === 'true'
}

/* ——— Timeline: one shared clock for previews, driven by the global frame loop ——— */

export interface Timeline {
  time: number
  playing: boolean
  duration: number
  play: () => void
  pause: () => void
  toggle: () => void
  restart: () => void
  seek: (ms: number) => void
  /** Reported by the TransportBar: while the preview is scrolled out of view, the frame loop stops. */
  setInView: (inView: boolean) => void
}

/**
 * Time in ms from 0 to `duration`. With `loop`, a pause of `hold` ms is inserted before it restarts.
 * The frame loop subscription exists only while playing. Under reduced motion nothing autoplays.
 */
export function useTimeline({
  duration,
  hold = 700,
  loop = false,
  speed = 1,
  autoplay = true,
  initialTime = 0,
}: {
  duration: number
  hold?: number
  loop?: boolean
  speed?: number
  autoplay?: boolean
  initialTime?: number
}): Timeline {
  const [time, setTime] = React.useState(initialTime)
  const [playing, setPlaying] = React.useState(() => autoplay && !isReducedMotion())
  const [inView, setInView] = React.useState(true)
  const state = React.useRef({ duration, hold, loop, speed, time: initialTime })
  React.useEffect(() => {
    state.current.duration = duration
    state.current.hold = hold
    state.current.loop = loop
    state.current.speed = speed
  }, [duration, hold, loop, speed])

  React.useEffect(() => {
    if (!playing || !inView) return
    return subscribeFrame((dt) => {
      const s = state.current
      let t = s.time + dt * s.speed
      const cycle = s.duration + s.hold
      if (t >= s.duration && !s.loop) {
        t = s.duration
        setPlaying(false)
      } else if (t >= cycle) {
        t = t % cycle
      }
      s.time = t
      setTime(t)
    })
  }, [playing, inView])

  const seek = React.useCallback((ms: number) => {
    state.current.time = ms
    setTime(ms)
  }, [])
  const restart = React.useCallback(() => {
    seek(0)
    setPlaying(true)
  }, [seek])
  const play = React.useCallback(() => {
    if (!state.current.loop && state.current.time >= state.current.duration) seek(0)
    setPlaying(true)
  }, [seek])
  const pause = React.useCallback(() => setPlaying(false), [])
  const toggle = React.useCallback(() => (playing ? pause() : play()), [playing, play, pause])

  return { time, playing, duration, play, pause, toggle, restart, seek, setInView }
}

export const SPEEDS = [
  { value: '0.25', label: '0.25×' },
  { value: '0.5', label: '0.5×' },
  { value: '1', label: '1×' },
] as const

export function TransportBar({
  timeline,
  loop,
  onLoopChange,
  speed,
  onSpeedChange,
  className,
}: {
  timeline: Timeline
  loop: boolean
  onLoopChange: (loop: boolean) => void
  speed: number
  onSpeedChange: (speed: number) => void
  className?: string
}) {
  const { time, duration, playing, setInView } = timeline
  const t = useT()
  // The transport bar closes the panel that holds its preview: when that panel leaves the viewport,
  // the preview's frame loop pauses (and resumes when it scrolls back).
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '80px 0px' })
    observer.observe(node.closest('[data-lab-panel]') ?? node)
    return () => {
      observer.disconnect()
      setInView(true)
    }
  }, [setInView])
  return (
    <div ref={ref} className={cn('flex flex-wrap items-center gap-x-3 gap-y-2', className)}>
      <div className="flex items-center gap-1">
        <Tip label={playing ? t('Pause') : t('Play')}>
          <Button variant="accent" size="icon-sm" onClick={timeline.toggle} aria-label={playing ? t('Pause') : t('Play')}>
            {playing ? <PauseIcon fill="currentColor" /> : <PlayIcon fill="currentColor" />}
          </Button>
        </Tip>
        <Tip label={t('Restart')}>
          <Button variant="ghost" size="icon-sm" onClick={timeline.restart} aria-label={t('Restart')}>
            <RotateCcwIcon />
          </Button>
        </Tip>
      </div>
      <Slider
        className="min-w-32 flex-1"
        aria-label={t('Playback position')}
        min={0}
        max={duration}
        step={1}
        value={[Math.min(time, duration)]}
        onValueChange={([v]) => {
          timeline.pause()
          timeline.seek(v)
        }}
      />
      <span className="w-[112px] shrink-0 text-right font-mono whitespace-nowrap text-xs text-muted-foreground tabular-nums">
        {`${Math.round(Math.min(time, duration))} / ${Math.round(duration)} ms`}
      </span>
      <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Switch size="sm" checked={loop} onCheckedChange={onLoopChange} aria-label={t('Loop')} />
        {t('Loop')}
      </label>
      <SegmentedControl
        size="xs"
        aria-label={t('Playback speed')}
        value={String(speed)}
        onValueChange={(v) => onSpeedChange(Number(v))}
        options={SPEEDS.map((option) => ({ value: option.value, label: `${formatNumber(Number(option.value))}×` }))}
      />
    </div>
  )
}

/* ——— Layout primitives ——— */

export function Panel({ className, ...props }: React.ComponentProps<'section'>) {
  return <section data-lab-panel="" className={cn('rounded-xl bg-card p-4 ring-card', className)} {...props} />
}

export function PanelTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex min-h-6 items-center justify-between gap-2">
      <SectionLabel>{children}</SectionLabel>
      {aside}
    </div>
  )
}

export function ToolIntro({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 max-w-[760px]">
      <h2 className="text-base font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{children}</p>
    </div>
  )
}

export function Chip({ active, className, ...props }: React.ComponentProps<'button'> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex h-7 items-center rounded-lg border px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-(--duration-hover) outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]',
        active
          ? 'border-accent-blue/45 bg-accent-blue/10 text-foreground'
          : 'border-border bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground',
        className,
      )}
      {...props}
    />
  )
}

/** Labelled slider with a live value read-out and an optional hint. */
export function Param({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  digits = 0,
  hint,
  onChange,
  className,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  digits?: number
  hint?: React.ReactNode
  onChange: (value: number) => void
  className?: string
}) {
  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium">{label}</span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">{fmtUnit(value, digits, unit)}</span>
      </div>
      <Slider aria-label={label} min={min} max={max} step={step} value={[value]} onValueChange={([v]) => onChange(v)} />
      {hint ? <p className="text-xs leading-snug text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

export function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: 'success' | 'warning' | 'accent' }) {
  return (
    <div className="min-w-0 rounded-lg bg-muted/60 px-2.5 py-1.5">
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div
        className={cn(
          'truncate font-mono text-[13px] font-medium tabular-nums',
          tone === 'success' && 'text-success-text',
          tone === 'warning' && 'text-warning-text',
          tone === 'accent' && 'text-accent-blue-text',
        )}
      >
        {value}
      </div>
    </div>
  )
}

/* ——— Plot: plain SVG chart with token colours ——— */

export interface PlotSeries {
  id: string
  color: string
  points: ReadonlyArray<readonly [number, number]>
  dashed?: boolean
  width?: number
  opacity?: number
}

export interface PlotScale {
  sx: (x: number) => number
  sy: (y: number) => number
  inv: (px: number, py: number) => { x: number; y: number }
  left: number
  right: number
  top: number
  bottom: number
}

export function Plot({
  width = 520,
  height = 240,
  margin = { l: 46, r: 14, t: 12, b: 34 },
  x,
  y,
  xTicks,
  yTicks,
  xFormat = (v) => fmtDisplay(v, 2),
  yFormat = (v) => fmtDisplay(v, 2),
  xLabel,
  yLabel,
  series,
  cursorX,
  svgRef,
  className,
  under,
  over,
  label,
  ...rest
}: {
  width?: number
  height?: number
  margin?: { l: number; r: number; t: number; b: number }
  x: readonly [number, number]
  y: readonly [number, number]
  xTicks: number[]
  yTicks: number[]
  xFormat?: (v: number) => string
  yFormat?: (v: number) => string
  xLabel?: string
  yLabel?: string
  series: PlotSeries[]
  cursorX?: number
  svgRef?: React.Ref<SVGSVGElement>
  className?: string
  under?: (scale: PlotScale) => React.ReactNode
  over?: (scale: PlotScale) => React.ReactNode
  label: string
} & Omit<React.ComponentProps<'svg'>, 'ref' | 'x' | 'y' | 'width' | 'height'>) {
  const left = margin.l
  const right = width - margin.r
  const top = margin.t
  const bottom = height - margin.b
  const sx = (v: number) => left + ((v - x[0]) / (x[1] - x[0])) * (right - left)
  const sy = (v: number) => bottom - ((v - y[0]) / (y[1] - y[0])) * (bottom - top)
  const inv = (px: number, py: number) => ({
    x: x[0] + ((px - left) / (right - left)) * (x[1] - x[0]),
    y: y[0] + ((bottom - py) / (bottom - top)) * (y[1] - y[0]),
  })
  const scale: PlotScale = { sx, sy, inv, left, right, top, bottom }
  const clipId = React.useId()
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className={cn('block h-auto w-full text-foreground select-none', className)}
      style={{ fontVariantNumeric: 'tabular-nums' }}
      {...rest}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={left} y={top} width={right - left} height={bottom - top} />
        </clipPath>
      </defs>
      <g stroke="currentColor" strokeWidth={1} opacity={0.1}>
        {xTicks.map((t) => (
          <line key={`x${t}`} x1={sx(t)} x2={sx(t)} y1={top} y2={bottom} />
        ))}
        {yTicks.map((t) => (
          <line key={`y${t}`} x1={left} x2={right} y1={sy(t)} y2={sy(t)} />
        ))}
      </g>
      <g stroke="currentColor" strokeWidth={1} opacity={0.3}>
        <line x1={left} x2={right} y1={bottom} y2={bottom} />
        <line x1={left} x2={left} y1={top} y2={bottom} />
      </g>
      <g fontSize={10} fill="currentColor" opacity={0.55}>
        {xTicks.map((t) => (
          <text key={`xl${t}`} x={sx(t)} y={bottom + 14} textAnchor="middle">
            {xFormat(t)}
          </text>
        ))}
        {yTicks.map((t) => (
          <text key={`yl${t}`} x={left - 7} y={sy(t) + 3.5} textAnchor="end">
            {yFormat(t)}
          </text>
        ))}
        {xLabel ? (
          <text x={(left + right) / 2} y={height - 4} textAnchor="middle" fontSize={10.5}>
            {xLabel}
          </text>
        ) : null}
        {yLabel ? (
          <text transform={`translate(11 ${(top + bottom) / 2}) rotate(-90)`} textAnchor="middle" fontSize={10.5}>
            {yLabel}
          </text>
        ) : null}
      </g>
      {under?.(scale)}
      <g clipPath={`url(#${clipId})`}>
        {series.map((s) => (
          <path
            key={s.id}
            d={s.points.map(([px, py], i) => `${i ? 'L' : 'M'}${sx(px).toFixed(2)} ${sy(py).toFixed(2)}`).join('')}
            fill="none"
            stroke={s.color}
            strokeWidth={s.width ?? 2}
            strokeDasharray={s.dashed ? '4 4' : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={s.opacity ?? 1}
          />
        ))}
      </g>
      {cursorX !== undefined ? (
        <line x1={sx(cursorX)} x2={sx(cursorX)} y1={top} y2={bottom} stroke="currentColor" strokeWidth={1} opacity={0.35} strokeDasharray="2 3" />
      ) : null}
      {over?.(scale)}
    </svg>
  )
}

/** Samples f over [a, b] into plot points. */
export function sample(f: (x: number) => number, a: number, b: number, n = 120): Array<[number, number]> {
  const out: Array<[number, number]> = []
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n
    out.push([x, f(x)])
  }
  return out
}

/** Track (rail) with a moving dot, used by several tools. `value` is 0…1 along the rail (may overshoot). */
export function Rail({ value, color = 'var(--chart-1)', className, dotClassName }: { value: number; color?: string; className?: string; dotClassName?: string }) {
  return (
    <div className={cn('relative h-8', className)}>
      <div className="absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-border" />
      <div className="absolute top-1/2 left-3 h-2 w-px -translate-y-1/2 bg-border" />
      <div className="absolute top-1/2 right-3 h-2 w-px -translate-y-1/2 bg-border" />
      <div className="absolute inset-x-3 top-0 bottom-0">
        <div
          className={cn('absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_1px_4px_rgb(0_0_0/0.25)]', dotClassName)}
          style={{ left: `${value * 100}%`, background: color }}
        />
      </div>
    </div>
  )
}
