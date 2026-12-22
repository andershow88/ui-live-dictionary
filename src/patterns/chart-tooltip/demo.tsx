import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { TableIcon, TrendingDownIcon, TrendingUpIcon, LineChartIcon } from 'lucide-react'
import { layoutBox, layoutPoint, showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { ChartTooltipConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Fictional monthly recurring revenue, in thousands of dollars. */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const VALUES = [41.2, 43.8, 47.5, 46.1, 52.9, 58.4, 56.7, 61.3, 66.0, 64.2, 71.8, 78.4]

/** One decimal, like toFixed(1): "78.4" in English, "78,4" in German. */
const fixed1 = (v: number) => formatNumber(v, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false })
const money = (v: number) => t('${amount}k', { amount: fixed1(v) })
const change = (i: number) => (i === 0 ? null : ((VALUES[i] - VALUES[i - 1]) / VALUES[i - 1]) * 100)
const pct = (v: number) => (v >= 0 ? t('+{value}%', { value: fixed1(Math.abs(v)) }) : t('−{value}%', { value: fixed1(Math.abs(v)) }))

type Geometry = { w: number; h: number; l: number; r: number; t: number; b: number; ticks: number[]; labelEvery: number }
const STAGE: Geometry = { w: 640, h: 300, l: 46, r: 18, t: 16, b: 30, ticks: [0, 20, 40, 60, 80], labelEvery: 1 }
const CARD: Geometry = { w: 290, h: 112, l: 32, r: 10, t: 8, b: 20, ticks: [0, 40, 80], labelEvery: 3 }

/** Monotone cubic interpolation (Fritsch–Carlson), so the line never overshoots between data points. */
function monotonePath(points: Array<[number, number]>) {
  const n = points.length
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(points[i + 1][0] - points[i][0])
    slope.push((points[i + 1][1] - points[i][1]) / dx[i])
  }
  const m = [slope[0]]
  for (let i = 1; i < n - 1; i++) m.push(slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2)
  m.push(slope[n - 2])
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0
      m[i + 1] = 0
      continue
    }
    const a = m[i] / slope[i]
    const b = m[i + 1] / slope[i]
    const s = a * a + b * b
    if (s > 9) {
      const tau = 3 / Math.sqrt(s)
      m[i] = tau * a * slope[i]
      m[i + 1] = tau * b * slope[i]
    }
  }
  let d = `M${points[0][0]},${points[0][1]}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += ` C${points[i][0] + h},${points[i][1] + m[i] * h} ${points[i + 1][0] - h},${points[i + 1][1] - m[i + 1] * h} ${points[i + 1][0]},${points[i + 1][1]}`
  }
  return d
}

export default function ChartTooltipDemo({ config, variant, size }: DemoProps<ChartTooltipConfig>) {
  const gradientId = useId()
  const tipId = useId()
  const compact = size === 'card'
  const interactive = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const g = compact ? CARD : STAGE
  const [tableOn, setTable] = useState(false)
  // The table can only be left through its toggle: when the toggle is switched off, the chart returns.
  const table = tableOn && config.showTableToggle
  // The card preview rests with one point pinned so it shows what the interaction produces.
  const [active, setActive] = useState<number | null>(compact ? 8 : null)
  const [source, setSource] = useState<'pointer' | 'keyboard'>(compact ? 'keyboard' : 'pointer')
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const plotRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)

  const geometry = useMemo(() => {
    const plotW = g.w - g.l - g.r
    const plotH = g.h - g.t - g.b
    const x = (i: number) => g.l + (plotW * i) / (VALUES.length - 1)
    const y = (v: number) => g.t + plotH * (1 - v / 80)
    const points = VALUES.map((v, i) => [x(i), y(v)] as [number, number])
    const line = monotonePath(points)
    const area = `${line} L${x(VALUES.length - 1)},${g.t + plotH} L${x(0)},${g.t + plotH} Z`
    return { plotW, plotH, x, y, line, area }
  }, [g])

  const indexAt = (clientX: number) => {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return null
    const vx = ((clientX - rect.left) / rect.width) * g.w
    return Math.min(VALUES.length - 1, Math.max(0, Math.round(((vx - g.l) / geometry.plotW) * (VALUES.length - 1))))
  }

  const onPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive) return
    const index = indexAt(event.clientX)
    const wrap = plotRef.current
    if (index === null || !wrap) return
    setSource('pointer')
    setKeyboard(false)
    setActive(index)
    // The tooltip is placed in layout pixels; clientX/clientY are screen pixels (the stage may be scaled).
    setPointer(layoutPoint(event, wrap))
  }
  const clear = () => {
    setActive(null)
    setPointer(null)
  }

  // Anchor of the tooltip: the pointer, or the active point when driven by the keyboard.
  const anchor = (() => {
    if (active === null) return null
    if (source === 'pointer') return pointer
    const svg = svgRef.current
    const wrap = plotRef.current
    const scale = svg && wrap ? layoutBox(svg, wrap).width / g.w : 1
    return { x: geometry.x(active) * scale, y: geometry.y(VALUES[active]) * scale }
  })()

  // Flip the tooltip to the other side of the anchor when it would leave the chart.
  useLayoutEffect(() => {
    const tip = tipRef.current
    const wrap = plotRef.current
    if (!tip || !wrap || !anchor) return
    const gapPx = config.tooltipOffset
    const tw = tip.offsetWidth
    const th = tip.offsetHeight
    const ww = wrap.clientWidth
    let left = anchor.x + gapPx
    let flipX = false
    if (left + tw > ww - 4) {
      left = anchor.x - gapPx - tw
      flipX = true
    }
    let top = anchor.y - th - gapPx
    let flipY = false
    if (top < 4) {
      top = anchor.y + gapPx + 4
      flipY = true
    }
    left = Math.max(4, left)
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`
    tip.dataset.side = `${flipX ? 'left' : 'right'}-${flipY ? 'below' : 'above'}`
  })

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return
    setKeyboard(true)
    const last = VALUES.length - 1
    let next: number | null = null
    const from = active ?? last + 1
    if (event.key === 'ArrowRight') next = active === null ? last : Math.min(last, from + 1)
    else if (event.key === 'ArrowLeft') next = active === null ? last : Math.max(0, from - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else if (event.key === 'Escape') {
      clear()
      return
    }
    if (next === null) return
    event.preventDefault()
    setSource('keyboard')
    setActive(next)
  }

  const activeChange = active !== null ? change(active) : null
  const latest = VALUES.length - 1
  const headline = change(latest)!
  const announcement =
    active === null || source !== 'keyboard'
      ? ''
      : activeChange === null
        ? t('{month} 2026: revenue {amount}, first month of the year.', { month: t(MONTHS[active]), amount: money(VALUES[active]) })
        : activeChange >= 0
          ? t('{month} 2026: revenue {amount}, up {change} percent from {previous}.', { month: t(MONTHS[active]), amount: money(VALUES[active]), change: fixed1(Math.abs(activeChange)), previous: t(MONTHS[active - 1]) })
          : t('{month} 2026: revenue {amount}, down {change} percent from {previous}.', { month: t(MONTHS[active]), amount: money(VALUES[active]), change: fixed1(Math.abs(activeChange)), previous: t(MONTHS[active - 1]) })
  const showRing = interactive && keyboard
  const aspect = `${g.w} / ${g.h}`
  const transition = reduced ? 'none' : `transform ${config.snapDuration}ms ease-out, opacity 120ms ease-out`

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden px-4">
      <div className="w-full" style={{ maxWidth: compact ? 292 : 640 }}>
        <div className={cn('flex items-start justify-between gap-3', compact ? 'mb-1' : 'mb-3')}>
          <div>
            <div className={cn('font-semibold tracking-[0.06em] text-muted-foreground uppercase', compact ? 'text-[9px]' : 'text-[11px]')}>{t('Monthly revenue')}</div>
            <div className="flex items-baseline gap-2">
              <span className={cn('font-semibold text-foreground tabular-nums', compact ? 'text-[15px]' : 'text-[22px]')}>{money(VALUES[latest])}</span>
              <span className={cn('flex items-center gap-1 font-medium text-foreground tabular-nums', compact ? 'text-[10px]' : 'text-xs')}>
                <TrendingUpIcon className={cn('text-success', compact ? 'size-3' : 'size-3.5')} aria-hidden />
                {t('{change} vs {month}', { change: pct(headline), month: t(MONTHS[latest - 1]) })}
              </span>
            </div>
          </div>
          {!compact && interactive && config.showTableToggle ? (
            <button
              type="button"
              data-demo="table-toggle"
              aria-pressed={table}
              onClick={() => {
                clear()
                setTable((value) => !value)
              }}
              className={cn(
                'flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
                table ? 'border-accent-blue/50 bg-[var(--chip-on)]' : 'border-border bg-card',
              )}
            >
              {table ? <LineChartIcon className="size-3.5" aria-hidden /> : <TableIcon className="size-3.5" aria-hidden />}
              {t('View as table')}
            </button>
          ) : null}
        </div>

        {table ? (
          <div data-demo="table" className="overflow-auto rounded-xl border border-border bg-card" style={{ aspectRatio: aspect }} tabIndex={0} role="region" aria-label={t('Monthly revenue table')}>
            <table className="w-full border-collapse text-left text-[12px] tabular-nums">
              <caption className="sr-only">{t('Monthly revenue in thousands of dollars, January to December 2026')}</caption>
              <thead className="sticky top-0 bg-card">
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-3 py-1.5 font-medium">{t('Month')}</th>
                  <th scope="col" className="px-3 py-1.5 text-right font-medium">{t('Revenue')}</th>
                  <th scope="col" className="px-3 py-1.5 text-right font-medium">{t('Change vs previous month')}</th>
                </tr>
              </thead>
              <tbody>
                {MONTHS.map((month, i) => {
                  const c = change(i)
                  return (
                    <tr key={month} className="border-b border-border/60 last:border-0">
                      <th scope="row" className="px-3 py-0.5 font-medium text-foreground">{t(month)} 2026</th>
                      <td className="px-3 py-0.5 text-right text-foreground">{money(VALUES[i])}</td>
                      <td className="px-3 py-0.5 text-right text-muted-foreground">{c === null ? '—' : pct(c)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div
            ref={plotRef}
            data-demo="plot"
            role="group"
            aria-label={interactive ? t('Monthly revenue, January to December 2026. Use the left and right arrow keys to move between months.') : t('Monthly revenue, January to December 2026')}
            tabIndex={interactive && !compact ? 0 : undefined}
            onPointerMove={onPointer}
            onPointerDown={onPointer}
            onPointerLeave={() => source === 'pointer' && clear()}
            onKeyDown={onKeyDown}
            onFocus={(event) => {
              if (!interactive || compact) return
              if (showsFocus(event.currentTarget)) setKeyboard(true)
            }}
            onBlur={() => {
              setKeyboard(false)
              if (source === 'keyboard') clear()
            }}
            className={cn(
              'relative rounded-xl border border-border bg-card outline-none focus-visible:ring-2 focus-visible:ring-focus',
              showRing && 'ring-2 ring-focus',
              interactive && 'cursor-crosshair',
            )}
            style={{ aspectRatio: aspect }}
          >
            <svg ref={svgRef} viewBox={`0 0 ${g.w} ${g.h}`} className="absolute inset-0 size-full" aria-hidden>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {g.ticks.map((tick) => (
                <g key={tick}>
                  <line x1={g.l} x2={g.w - g.r} y1={geometry.y(tick)} y2={geometry.y(tick)} stroke="var(--border)" strokeWidth="1" strokeDasharray={tick === 0 ? undefined : '3 4'} />
                  <text x={g.l - 8} y={geometry.y(tick) + 3.5} textAnchor="end" fontSize={compact ? 8.5 : 11} fill="var(--muted-foreground)">
                    {tick === 0 ? t('$0') : t('${amount}k', { amount: tick })}
                  </text>
                </g>
              ))}
              {MONTHS.map((month, i) =>
                i % g.labelEvery === 0 ? (
                  <text key={month} x={geometry.x(i)} y={g.h - (compact ? 6 : 9)} textAnchor="middle" fontSize={compact ? 8.5 : 11} fill="var(--muted-foreground)">
                    {t(month)}
                  </text>
                ) : null,
              )}
              <path d={geometry.area} fill={`url(#${gradientId})`} />
              <path d={geometry.line} fill="none" stroke="var(--accent-blue)" strokeWidth={compact ? 1.75 : 2.25} strokeLinecap="round" strokeLinejoin="round" />
              {interactive ? (
                <>
                  <g data-demo="crosshair" style={{ transform: `translateX(${active !== null ? geometry.x(active) : geometry.x(latest)}px)`, opacity: active !== null ? 1 : 0, transition }}>
                    <line y1={g.t} y2={g.t + geometry.plotH} stroke="var(--muted-foreground)" strokeWidth="1" strokeDasharray="3 3" />
                  </g>
                  <g
                    data-demo="dot"
                    style={{
                      transform: `translate(${active !== null ? geometry.x(active) : geometry.x(latest)}px, ${active !== null ? geometry.y(VALUES[active]) : geometry.y(VALUES[latest])}px)`,
                      opacity: active !== null ? 1 : 0,
                      transition,
                    }}
                  >
                    <circle r={compact ? 6 : 8} fill="var(--accent-blue)" opacity="0.18" />
                    <circle r={compact ? 3.5 : 4.5} fill="var(--card)" stroke="var(--accent-blue)" strokeWidth="2" />
                  </g>
                </>
              ) : null}
            </svg>

            {interactive && active !== null && anchor ? (
              <div
                ref={tipRef}
                id={tipId}
                data-demo="tooltip"
                role="presentation"
                className="pointer-events-none absolute top-0 left-0 z-10 rounded-lg border border-border bg-popover px-2.5 py-2 text-popover-foreground shadow-popover"
                style={{ width: compact ? 112 : 160 }}
              >
                <div className={cn('text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[11px]')}>{t(MONTHS[active])} 2026</div>
                <div className={cn('font-semibold tabular-nums', compact ? 'text-[12px]' : 'text-[15px]')}>{money(VALUES[active])}</div>
                <div className={cn('mt-0.5 flex items-center gap-1 text-foreground tabular-nums', compact ? 'text-[9.5px]' : 'text-[11.5px]')}>
                  {activeChange === null ? (
                    <span className="text-muted-foreground">{t('First month of the year')}</span>
                  ) : (
                    <>
                      {activeChange >= 0 ? <TrendingUpIcon className="size-3 shrink-0 text-success" aria-hidden /> : <TrendingDownIcon className="size-3 shrink-0 text-error" aria-hidden />}
                      {t('{change} vs {month}', { change: pct(activeChange), month: t(MONTHS[active - 1]) })}
                    </>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}
        {!compact ? (
          <p className="mt-2 px-0.5 text-xs text-muted-foreground">
            {interactive ? t('Move the pointer over the chart, or focus it and use the arrow keys.') : t('A static chart: exact values are not available without reading the axes.')}
          </p>
        ) : null}
        <div className="sr-only" aria-live="polite" role="status">{announcement}</div>
      </div>
    </div>
  )
}

const PLOT = '[data-demo="plot"]'
const at = (fx: number, fy: number) => ({ selector: PLOT, anchor: [fx, fy] as [number, number] })

export const script: ScriptFactory<ChartTooltipConfig> = (b, { config, variant, size }) => {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.1, 0.85] }),
      b.moveTo(at(0.12, 0.6), { duration: 500 }),
      b.path([at(0.3, 0.5), at(0.5, 0.4), at(0.72, 0.28), at(0.94, 0.18)], { duration: 2300 }),
      b.wait(500),
      b.hidePointer(),
    ]
  }
  if (variant === 'baseline') {
    // The static chart: the same pointer path, and nothing to read but the axes.
    return [
      b.mark('Hover'),
      b.caption('Moving across the chart shows nothing; values must be estimated from the axes'),
      b.pointer('mouse', { at: [0.12, 0.8] }),
      b.moveTo(at(0.1, 0.55), { duration: 800 }),
      b.path([at(0.25, 0.5), at(0.42, 0.42), at(0.58, 0.32)], { duration: 2000 }),
      b.notice('Exact values and the change from the previous month stay hidden', { target: PLOT, placement: 'bottom', hold: 2200 }),
      b.mark('Edge'),
      b.caption('Near the edge there is still nothing to read'),
      b.path([at(0.8, 0.22), at(0.96, 0.12)], { duration: 1500 }),
      b.wait(600),
      b.mark('Keyboard'),
      b.caption('The chart cannot be reached from the keyboard'),
      b.wait(1300),
      b.mark('Table'),
      b.caption('There is no table with the exact values'),
      b.wait(2600),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Hover'),
    b.caption('Moving across the chart snaps a crosshair to the nearest month'),
    b.pointer('mouse', { at: [0.12, 0.8] }),
    b.moveTo(at(0.1, 0.55), { duration: 800 }),
    b.path([at(0.25, 0.5), at(0.42, 0.42), at(0.58, 0.32)], { duration: 2000 }),
    b.notice('The dot and the tooltip lock to the data point, not to the exact pointer position', { target: PLOT, placement: 'bottom', hold: 2200 }),
    b.mark('Edge'),
    b.caption('Near the right edge the tooltip flips to the other side of the pointer'),
    b.path([at(0.8, 0.22), at(0.96, 0.12)], { duration: 1500 }),
    b.wait(600),
    b.mark('Keyboard'),
    b.caption('The chart is focusable: arrow keys move between points'),
    b.focus(PLOT),
    b.key('ArrowLeft'),
    b.wait(200),
    b.key('ArrowLeft'),
    b.wait(900),
    ...(config.showTableToggle
      ? [
          b.mark('Table'),
          b.caption('The same data is available as a real table'),
          ...b.click('[data-demo="table-toggle"]', { moveDuration: 900 }),
          b.notice('A table gives exact values to everyone, including screen reader users', { target: '[data-demo="table"]', placement: 'top', hold: 2200 }),
          b.wait(800),
          ...b.click('[data-demo="table-toggle"]', { moveDuration: 300 }),
          b.wait(600),
        ]
      : []),
    b.hidePointer(),
    b.caption(null),
  ]
}
