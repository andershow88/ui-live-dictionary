import * as React from 'react'
import { ChevronRight, Heart, Loader2, Moon, Play, RotateCcw, Sun, Check } from 'lucide-react'
import { subscribeFrame } from '@/engine/clock'
import { formatNumber, useT } from '@/i18n'
import { cn } from '@/lib/utils'

/* ———————————————————— Math helpers ———————————————————— */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** CSS-style cubic-bezier easing solved by bisection. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let lo = 0
    let hi = 1
    let t = x
    for (let i = 0; i < 24; i++) {
      const sample = ((ax * t + bx) * t + cx) * t
      if (Math.abs(sample - x) < 1e-5) break
      if (sample < x) lo = t
      else hi = t
      t = (lo + hi) / 2
    }
    return ((ay * t + by) * t + cy) * t
  }
}

const easeIn = bezier(0.42, 0, 1, 1)
const easeOut = bezier(0, 0, 0.58, 1)
const easeInOut = bezier(0.42, 0, 0.58, 1)
const easeOutStrong = bezier(0.22, 1, 0.36, 1)

/** Underdamped spring (stiffness 220, damping 14, mass 1) normalised to a 0 → 1 step. */
const SPRING_K = 220
const SPRING_C = 14
function spring(seconds: number) {
  const w0 = Math.sqrt(SPRING_K)
  const zeta = SPRING_C / (2 * w0)
  const wd = w0 * Math.sqrt(1 - zeta * zeta)
  return 1 - Math.exp(-zeta * w0 * seconds) * (Math.cos(wd * seconds) + ((zeta * w0) / wd) * Math.sin(wd * seconds))
}

function prefersReducedMotion() {
  return typeof document !== 'undefined' && document.documentElement.dataset.reducedMotion === 'true'
}

/* ———————————————————— Playback hooks ———————————————————— */

/** Plays a 0 → total ms timeline on the shared frame loop. Never starts by itself. */
function usePlayer(total: number, rest: number) {
  const [time, setTime] = React.useState(rest)
  const [playing, setPlaying] = React.useState(false)
  const stop = React.useRef<(() => void) | null>(null)

  const play = React.useCallback(() => {
    stop.current?.()
    let elapsed = 0
    setTime(0)
    setPlaying(true)
    stop.current = subscribeFrame((dt) => {
      elapsed += dt
      if (elapsed >= total) {
        stop.current?.()
        stop.current = null
        setTime(total)
        setPlaying(false)
      } else {
        setTime(elapsed)
      }
    })
  }, [total])

  React.useEffect(() => () => stop.current?.(), [])
  return { time, playing, play }
}

/** A 0..1 value that can be dragged by hand or swept by the Play button. */
function useScrub(initial: number, total: number) {
  const [value, setValue] = React.useState(initial)
  const [playing, setPlaying] = React.useState(false)
  const stop = React.useRef<(() => void) | null>(null)

  const cancel = React.useCallback(() => {
    stop.current?.()
    stop.current = null
    setPlaying(false)
  }, [])

  const set = React.useCallback(
    (next: number) => {
      cancel()
      setValue(next)
    },
    [cancel],
  )

  const play = React.useCallback(() => {
    cancel()
    let elapsed = 0
    setPlaying(true)
    setValue(0)
    stop.current = subscribeFrame((dt) => {
      elapsed += dt
      const p = clamp01(elapsed / total)
      setValue(easeInOut(p))
      if (p >= 1) cancel()
    })
  }, [cancel, total])

  React.useEffect(() => () => stop.current?.(), [])
  return { value, set, play, playing }
}

/* ———————————————————— Stage ———————————————————— */

function Stage({
  caption,
  onPlay,
  playing,
  playLabel,
  autoOnHover = true,
  hidePlay,
  label,
  children,
}: {
  caption: React.ReactNode
  onPlay?: () => void
  playing?: boolean
  playLabel?: string
  autoOnHover?: boolean
  hidePlay?: boolean
  label: string
  children: React.ReactNode
}) {
  const t = useT()
  return (
    <figure
      aria-label={label}
      className="m-0 w-full max-w-[420px] overflow-hidden rounded-xl bg-muted/40 ring-1 ring-border"
      onPointerEnter={(event) => {
        if (autoOnHover && onPlay && !playing && event.pointerType === 'mouse' && !prefersReducedMotion()) onPlay()
      }}
    >
      <div className="relative h-[136px] overflow-hidden text-foreground">{children}</div>
      <figcaption className="flex h-9 items-center justify-between gap-3 border-t border-border/70 bg-card/60 pr-1.5 pl-3">
        <span className="min-w-0 truncate font-mono text-[11px] text-muted-foreground">{caption}</span>
        {!hidePlay && onPlay ? (
          <button
            type="button"
            onClick={onPlay}
            className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {playing ? <RotateCcw className="size-3" aria-hidden /> : <Play className="size-3" aria-hidden />}
            {playing ? t('Restart') : (playLabel ?? t('Play'))}
          </button>
        ) : null}
      </figcaption>
    </figure>
  )
}

const svgBase = 'size-full'

/* ———————————————————— Demos ———————————————————— */

function EasingDemo() {
  const t = useT()
  const total = 1700
  const { time, playing, play } = usePlayer(total, total)
  const rows = [
    { name: 'linear', fn: (x: number) => x, cls: 'fill-muted-foreground' },
    { name: 'ease-in', fn: easeIn, cls: 'fill-accent-blue' },
    { name: 'ease-out', fn: easeOut, cls: 'fill-accent-blue' },
    { name: 'ease-in-out', fn: easeInOut, cls: 'fill-accent-blue' },
  ]
  const p = clamp01(time / 1300)
  return (
    <Stage label={t('Four dots racing with different easing curves')} caption={t('1300 ms · same distance')} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        {rows.map((row, i) => {
          const y = 22 + i * 31
          return (
            <g key={row.name}>
              <text x="12" y={y + 3} className="fill-muted-foreground font-mono" fontSize="9.5">{row.name}</text>
              <line x1="86" x2="284" y1={y} y2={y} className="stroke-border" strokeWidth="2" strokeLinecap="round" />
              <circle cx={86 + row.fn(p) * 198} cy={y} r="6.5" className={row.cls} />
            </g>
          )
        })}
      </svg>
    </Stage>
  )
}

function BezierDemo() {
  const t = useT()
  const total = 1600
  const { time, playing, play } = usePlayer(total, total)
  const fn = React.useMemo(() => bezier(0.34, 1.56, 0.64, 1), [])
  const p = clamp01(time / 1200)
  const e = fn(p)
  const size = 70
  const ox = 22
  const oy = 120
  const px = (x: number) => ox + x * size
  const py = (y: number) => oy - y * size
  const path = `M ${px(0)} ${py(0)} C ${px(0.34)} ${py(1.56)}, ${px(0.64)} ${py(1)}, ${px(1)} ${py(1)}`
  return (
    <Stage label={t('A cubic Bézier curve with an overshoot and a dot following it')} caption={'cubic-bezier(0.34, 1.56, 0.64, 1)'} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        <rect x={px(0)} y={py(1)} width={size} height={size} rx="3" className="fill-card stroke-border" />
        <line x1={px(0)} y1={py(0)} x2={px(0.34)} y2={py(1.56)} className="stroke-muted-foreground/60" strokeDasharray="2 3" />
        <line x1={px(1)} y1={py(1)} x2={px(0.64)} y2={py(1)} className="stroke-muted-foreground/60" strokeDasharray="2 3" />
        <circle cx={px(0.34)} cy={py(1.56)} r="3" className="fill-muted-foreground" />
        <circle cx={px(0.64)} cy={py(1)} r="3" className="fill-muted-foreground" />
        <path d={path} fill="none" className="stroke-accent-blue" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx={px(p)} cy={py(e)} r="4.5" className="fill-foreground" />
        <text x={px(0)} y={oy + 12} className="fill-muted-foreground" fontSize="8.5">{t('time')}</text>
        <text x={px(0) - 4} y={py(1) - 5} className="fill-muted-foreground" fontSize="8.5">{t('progress')}</text>
        <line x1="150" x2="286" y1="68" y2="68" className="stroke-border" strokeWidth="2" strokeLinecap="round" />
        <line x1={150 + 136} x2={150 + 136} y1="58" y2="78" className="stroke-muted-foreground/50" strokeDasharray="2 2" />
        <circle cx={150 + e * 136} cy="68" r="8" className="fill-accent-blue" />
        <text x="150" y="100" className="fill-muted-foreground" fontSize="8.5">{t('y > 1 pushes the dot past the target')}</text>
      </svg>
    </Stage>
  )
}

function SpringDemo() {
  const t = useT()
  const total = 1300
  const { time, playing, play } = usePlayer(total, total)
  const sec = time / 1000
  const T = 1.1
  const s = spring(sec)
  const gx = (time: number) => 12 + (time / T) * 276
  const gy = (v: number) => 122 - v * 40
  const full = React.useMemo(() => {
    const pts: string[] = []
    for (let i = 0; i <= 64; i++) pts.push(`${gx((i / 64) * T).toFixed(1)},${gy(spring((i / 64) * T)).toFixed(1)}`)
    return pts
  }, [])
  const upto = full.slice(0, Math.max(2, Math.round(clamp01(sec / T) * 64) + 1))
  const peakTime = Math.PI / (Math.sqrt(SPRING_K) * Math.sqrt(1 - (SPRING_C / (2 * Math.sqrt(SPRING_K))) ** 2))
  const peak = 1 + Math.exp((-Math.PI * (SPRING_C / (2 * Math.sqrt(SPRING_K)))) / Math.sqrt(1 - (SPRING_C / (2 * Math.sqrt(SPRING_K))) ** 2))
  return (
    <Stage label={t('A box driven by an underdamped spring that overshoots its target')} caption={t('stiffness {stiffness} · damping {damping}', { stiffness: SPRING_K, damping: SPRING_C })} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        <line x1="182" x2="182" y1="8" y2="48" className="stroke-muted-foreground/60" strokeDasharray="3 3" />
        <text x="186" y="18" className="fill-muted-foreground" fontSize="8.5">{t('target')}</text>
        <rect x={20 + s * 140} y="20" width="22" height="22" rx="6" className="fill-accent-blue" />
        <line x1="12" x2="288" y1={gy(1)} y2={gy(1)} className="stroke-muted-foreground/50" strokeDasharray="3 3" />
        <polyline points={full.join(' ')} fill="none" className="stroke-border" strokeWidth="2" />
        <polyline points={upto.join(' ')} fill="none" className="stroke-accent-blue" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={gx(Math.min(sec, T))} cy={gy(s)} r="3.5" className="fill-foreground" />
        <text x={gx(peakTime) + 8} y={gy(peak) - 4} className="fill-muted-foreground" fontSize="8.5">{t('overshoot')}</text>
      </svg>
    </Stage>
  )
}

function StaggerDemo() {
  const t = useT()
  const total = 1300
  const { time, playing, play } = usePlayer(total, total)
  const widths = [190, 150, 210, 130, 170]
  return (
    <Stage label={t('Five rows appearing one after another')} caption={t('delay = index × 90 ms')} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        {widths.map((w, i) => {
          const p = clamp01((time - i * 90) / 450)
          const e = easeOutStrong(p)
          return (
            <g key={i} opacity={e} transform={`translate(0 ${(1 - e) * 14})`}>
              <circle cx="32" cy={18 + i * 24} r="8" className="fill-accent-blue/80" />
              <rect x="50" y={12 + i * 24} width={w} height="12" rx="6" className="fill-foreground/15" />
            </g>
          )
        })}
      </svg>
    </Stage>
  )
}

function FlipDemo() {
  const t = useT()
  const total = 1700
  const { time, playing, play } = usePlayer(total, total)
  const first = { x: 22, y: 62, w: 62, h: 44 }
  const last = { x: 168, y: 14, w: 112, h: 80 }
  const steps = [
    { name: 'First', at: 0 },
    { name: 'Last', at: 350 },
    { name: 'Invert', at: 700 },
    { name: 'Play', at: 900 },
  ]
  const active = steps.reduce((acc, step, index) => (time >= step.at ? index : acc), 0)
  const e = easeOutStrong(clamp01((time - 900) / 750))
  // Before the layout change the box sits at "first"; afterwards it is at "last" but inverted.
  const atLast = time >= 350
  const progress = time >= 900 ? e : 0
  const x = atLast ? lerp(first.x, last.x, progress) : first.x
  const y = atLast ? lerp(first.y, last.y, progress) : first.y
  const sx = atLast ? lerp(first.w / last.w, 1, progress) : first.w / last.w
  const sy = atLast ? lerp(first.h / last.h, 1, progress) : first.h / last.h
  return (
    <Stage label={t('FLIP: first, last, invert, play')} caption={time >= 900 ? 'transform → none' : time >= 350 ? t('transform: inverted') : t('layout: before')} onPlay={play} playing={playing}>
      <div className="flex h-7 items-center gap-1 px-3 pt-2">
        {steps.map((step, i) => (
          <span
            key={step.name}
            className={cn(
              'rounded-full px-2 py-px text-[10px] font-semibold transition-colors',
              i === active ? 'bg-accent-blue-solid text-white' : 'bg-muted text-muted-foreground',
            )}
          >
            {step.name}
          </span>
        ))}
      </div>
      <svg viewBox="0 0 300 108" className="absolute inset-x-0 bottom-0 h-[108px] w-full" role="img" aria-hidden>
        <rect x={first.x} y={first.y - 8} width={first.w} height={first.h} rx="8" className="fill-none stroke-muted-foreground/60" strokeDasharray="3 3" />
        <rect x={last.x} y={last.y - 8} width={last.w} height={last.h} rx="10" className="fill-none stroke-muted-foreground/60" strokeDasharray="3 3" />
        <g transform={`translate(${x} ${y - 8}) scale(${sx} ${sy})`}>
          <rect width={last.w} height={last.h} rx={10} className="fill-accent-blue" />
        </g>
      </svg>
    </Stage>
  )
}

function ClipDemo() {
  const t = useT()
  const total = 1500
  const { time, playing, play } = usePlayer(total, 750)
  const r = easeInOut(clamp01(time / total)) * 150
  return (
    <Stage label={t('A shape growing out of a corner to reveal an image')} caption={`clip-path: circle(${r.toFixed(0)}% at 85% 15%)`} onPlay={play} playing={playing}>
      <div className="absolute inset-3">
        <div className="absolute inset-0 rounded-lg border border-dashed border-border" />
        <div
          className="absolute inset-0 overflow-hidden rounded-lg bg-linear-to-br from-accent-blue to-chart-2"
          style={{ clipPath: `circle(${r}% at 85% 15%)` }}
        >
          <div className="absolute bottom-3 left-3 text-[22px] font-semibold tracking-tight text-white">{t('Reveal')}</div>
          <div className="absolute top-3 left-3 size-8 rounded-full bg-white/25" />
        </div>
      </div>
    </Stage>
  )
}

function OriginDemo() {
  const t = useT()
  const total = 1800
  const { time, playing, play } = usePlayer(total, 450)
  const angle = 50 * Math.sin(Math.PI * easeInOut(clamp01(time / total)) * 2) * (time >= total ? 0 : 1)
  const box = (origin: string, dot: { left: string; top: string }, name: string) => (
    <div className="flex flex-col items-center gap-4">
      <div className="relative size-[60px]">
        <div className="absolute inset-0 rounded-lg border border-dashed border-border" />
        <div className="absolute inset-0 rounded-lg bg-accent-blue/90" style={{ transformOrigin: origin, transform: `rotate(${angle}deg)` }} />
        <span className="absolute z-10 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-2 ring-card" style={dot} />
      </div>
      <span className="font-mono text-[10px] text-muted-foreground">{name}</span>
    </div>
  )
  return (
    <Stage label={t('The same rotation around two different transform origins')} caption={'rotate(±50deg)'} onPlay={play} playing={playing}>
      <div className="flex h-full items-center justify-center gap-16 pb-1">
        {box('50% 50%', { left: '50%', top: '50%' }, 'center')}
        {box('0 0', { left: '0%', top: '0%' }, 'top left')}
      </div>
    </Stage>
  )
}

function OpacityDemo() {
  const t = useT()
  const [hidden, setHidden] = React.useState(false)
  const rows = [
    { code: 'opacity: 0', note: t('keeps space · still clickable'), style: { opacity: hidden ? 0 : 1 } },
    { code: 'visibility: hidden', note: t('keeps space · not clickable'), style: { visibility: hidden ? ('hidden' as const) : ('visible' as const) } },
    { code: 'display: none', note: t('no space · not rendered'), style: { display: hidden ? 'none' : 'block' } },
  ]
  return (
    <Stage label={t('Three ways of hiding an element and what each one does to layout')} caption={hidden ? t('target hidden') : t('target visible')} onPlay={() => setHidden((v) => !v)} playLabel={hidden ? t('Show') : t('Hide')} autoOnHover={false}>
      <div className="flex h-full flex-col justify-center gap-2.5 px-4">
        {rows.map((row) => (
          <div key={row.code} className="flex items-center gap-2.5">
            <div className="flex w-[148px] shrink-0 items-center gap-1.5 rounded-md bg-card/70 p-1.5 ring-1 ring-border">
              <span className="h-5 w-6 rounded bg-foreground/20" />
              <span className="h-5 w-12 rounded bg-accent-blue transition-opacity duration-(--duration-panel)" style={row.style} />
              <span className="h-5 w-6 rounded bg-foreground/20" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="font-mono text-[10.5px] font-medium">{row.code}</div>
              <div className="truncate text-[10px] text-muted-foreground">{row.note}</div>
            </div>
          </div>
        ))}
      </div>
    </Stage>
  )
}

function LayoutShiftDemo() {
  const t = useT()
  const total = 1500
  const { time, playing, play } = usePlayer(total, total)
  const [reserve, setReserve] = React.useState(false)
  const loaded = time >= 700
  const height = reserve || loaded ? 40 : 0
  const shifted = loaded && !reserve
  return (
    <Stage label={t('An image loading late and pushing content down, with and without reserved space')} caption={shifted ? t('content moved 40 px → layout shift') : reserve ? t('space reserved → no shift') : t('before the image loads')} onPlay={play} playing={playing} playLabel={t('Load')} autoOnHover={false}>
      <div className="flex h-full gap-3 px-4 py-3">
        <div className="flex w-[170px] flex-col gap-1.5">
          <div className="h-2.5 w-24 rounded-full bg-foreground/25" />
          <div className="relative overflow-hidden rounded-md" style={{ height }}>
            <div className={cn('absolute inset-0 rounded-md transition-colors duration-(--duration-panel)', loaded ? 'bg-accent-blue/80' : 'border border-dashed border-border')} />
          </div>
          <div className="h-2 w-full rounded-full bg-foreground/12" />
          <div className="h-2 w-4/5 rounded-full bg-foreground/12" />
          <div className="mt-1 h-6 w-16 rounded-md bg-foreground/80" />
        </div>
        <div className="flex flex-1 flex-col items-end gap-2 pt-0.5">
          <button
            type="button"
            role="switch"
            aria-checked={reserve}
            onClick={() => setReserve((v) => !v)}
            className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[10.5px] text-muted-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {t('Reserve space')}
            <span className={cn('relative h-3.5 w-6 rounded-full transition-colors', reserve ? 'bg-accent-blue' : 'bg-foreground/25')}>
              <span className={cn('absolute top-0.5 size-2.5 rounded-full bg-white transition-[left]', reserve ? 'left-3' : 'left-0.5')} />
            </span>
          </button>
          {shifted ? <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-medium text-error-text">{t('button jumped ↓')}</span> : null}
        </div>
      </div>
    </Stage>
  )
}

function StackDemo() {
  const t = useT()
  const [order, setOrder] = React.useState([0, 1, 2]) // last = frontmost
  const raise = (id: number) => setOrder((prev) => [...prev.filter((x) => x !== id), id])
  const cycle = () => setOrder((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)])
  const shadows = [
    '0 1px 2px color-mix(in oklch, var(--foreground) 14%, transparent)',
    '0 6px 14px color-mix(in oklch, var(--foreground) 16%, transparent)',
    '0 14px 28px color-mix(in oklch, var(--foreground) 24%, transparent)',
  ]
  const names = ['A', 'B', 'C'].map((name) => t('Card {name}', { name }))
  return (
    <Stage label={t('Three overlapping cards; clicking one raises it above the others')} caption={t('z-index sets order · shadow sets elevation')} onPlay={cycle} playLabel={t('Cycle')} autoOnHover={false}>
      <div className="relative mx-auto h-full w-[250px]">
        {names.map((name, id) => {
          const rank = order.indexOf(id)
          return (
            <button
              key={name}
              type="button"
              onClick={() => raise(id)}
              className="absolute flex h-[74px] w-[124px] flex-col justify-between rounded-lg border border-border bg-card p-2.5 text-left transition-[box-shadow,transform] duration-(--duration-panel) focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              style={{ left: 12 + id * 52, top: 14 + id * 18, zIndex: rank + 1, boxShadow: shadows[rank], transform: `translateY(${-rank * 2}px)` }}
            >
              <span className="text-[11px] font-semibold">{name}</span>
              <span className="font-mono text-[10px] text-muted-foreground">{`z-index: ${rank + 1}`}</span>
            </button>
          )
        })}
      </div>
    </Stage>
  )
}

function BlurDemo() {
  const t = useT()
  const total = 1000
  const { time, playing, play } = usePlayer(total, 480)
  const p = easeInOut(clamp01(time / total))
  const icon = (blur: boolean, name: string) => (
    <div className="flex flex-col items-center gap-2">
      <div className="relative size-[60px] rounded-xl bg-card ring-1 ring-border">
        <Sun
          className="absolute inset-0 m-auto size-8 text-foreground"
          style={{ opacity: 1 - p, filter: blur ? `blur(${p * 5}px)` : undefined, transform: `scale(${blur ? 1 - p * 0.2 : 1})` }}
          aria-hidden
        />
        <Moon
          className="absolute inset-0 m-auto size-8 text-accent-blue-text"
          style={{ opacity: p, filter: blur ? `blur(${(1 - p) * 5}px)` : undefined, transform: `scale(${blur ? 0.8 + p * 0.2 : 1})` }}
          aria-hidden
        />
      </div>
      <span className="font-mono text-[10px] text-muted-foreground">{name}</span>
    </div>
  )
  return (
    <Stage label={t('An icon crossfade without and with blur')} caption={`filter: blur(${(p * 5).toFixed(1)}px)`} onPlay={play} playing={playing}>
      <div className="flex h-full items-center justify-center gap-14 pb-1">
        {icon(false, t('opacity only'))}
        {icon(true, 'opacity + blur')}
      </div>
    </Stage>
  )
}

function BackdropDemo() {
  const t = useT()
  const total = 2200
  const { time, playing, play } = usePlayer(total, 1100)
  const p = time / total
  const x = 14 + (0.5 - 0.5 * Math.cos(p * Math.PI * 2)) * 126
  return (
    <Stage label={t('A frosted panel sliding over colourful shapes')} caption={'backdrop-filter: blur(10px)'} onPlay={play} playing={playing}>
      <div className="absolute inset-0">
        <div className="absolute top-4 left-10 size-16 rounded-full bg-accent-blue" />
        <div className="absolute top-12 left-40 size-20 rounded-2xl bg-chart-2" />
        <div className="absolute top-3 right-8 size-14 rounded-full bg-chart-4" />
        <div className="absolute bottom-3 left-24 h-3 w-40 rounded-full bg-chart-3" />
        <div
          className="absolute top-5 flex h-[86px] w-[130px] items-end rounded-xl bg-card/35 p-3 ring-1 ring-card backdrop-blur-[10px]"
          style={{ left: x }}
        >
          <span className="text-[11px] font-semibold text-foreground">{t('Frosted glass')}</span>
        </div>
      </div>
    </Stage>
  )
}

function PerspectiveDemo() {
  const t = useT()
  const total = 2000
  const { time, playing, play } = usePlayer(total, 500)
  const angle = 52 * Math.sin((time / total) * Math.PI * 2)
  const card = (persp: boolean, name: string) => (
    <div className="flex flex-col items-center gap-2">
      <div style={{ perspective: persp ? 380 : 'none' }} className="h-[72px] w-[92px]">
        <div className="size-full rounded-lg bg-linear-to-br from-accent-blue to-chart-2 shadow-sm" style={{ transform: `rotateY(${angle}deg)` }} />
      </div>
      <span className="font-mono text-[10px] text-muted-foreground">{name}</span>
    </div>
  )
  return (
    <Stage label={t('A card rotating around the Y axis without and with perspective')} caption={`rotateY(${angle.toFixed(0)}deg)`} onPlay={play} playing={playing}>
      <div className="flex h-full items-center justify-center gap-10 pb-1">
        {card(false, t('no perspective'))}
        {card(true, 'perspective: 380px')}
      </div>
    </Stage>
  )
}

function KeyframesDemo() {
  const t = useT()
  const total = 1800
  const { time, playing, play } = usePlayer(total, 720)
  const p = clamp01(time / total)
  const frames = [
    { at: 0, x: 24, y: 78, s: 1 },
    { at: 0.4, x: 138, y: 26, s: 1.25 },
    { at: 1, x: 276, y: 78, s: 1 },
  ]
  const seg = p < 0.4 ? 0 : 1
  const a = frames[seg]
  const b = frames[seg + 1]
  const local = easeInOut((p - a.at) / (b.at - a.at))
  const x = lerp(a.x, b.x, local)
  const y = lerp(a.y, b.y, local)
  const s = lerp(a.s, b.s, local)
  return (
    <Stage label={t('A ball animated between three keyframes')} caption={'@keyframes: 0% · 40% · 100%'} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        {frames.map((f) => (
          <circle key={f.at} cx={f.x} cy={f.y} r="11" className="fill-none stroke-muted-foreground/60" strokeDasharray="3 3" />
        ))}
        <circle cx={x} cy={y} r={9 * s} className="fill-accent-blue" />
        <line x1="24" x2="276" y1="116" y2="116" className="stroke-border" strokeWidth="2" strokeLinecap="round" />
        {frames.map((f) => (
          <g key={f.at}>
            <rect x={24 + f.at * 252 - 3.5} y="112.5" width="7" height="7" transform={`rotate(45 ${24 + f.at * 252} 116)`} className="fill-foreground" />
            <text x={24 + f.at * 252} y="131" textAnchor="middle" className="fill-muted-foreground" fontSize="8.5">{Math.round(f.at * 100)}%</text>
          </g>
        ))}
        <line x1={24 + p * 252} x2={24 + p * 252} y1="104" y2="124" className="stroke-accent-blue" strokeWidth="2" />
      </svg>
    </Stage>
  )
}

function TimelineDemo() {
  const t = useT()
  const total = 1600
  const { time, playing, play } = usePlayer(total, total)
  const tracks = [
    { name: t('Card'), delay: 0, dur: 600 },
    { name: t('Title'), delay: 150, dur: 600 },
    { name: t('Image'), delay: 300, dur: 700 },
    { name: t('Button'), delay: 600, dur: 500 },
  ]
  const sx = (ms: number) => 62 + (ms / 1300) * 226
  const head = Math.min(time, 1300)
  return (
    <Stage label={t('Four animations arranged on a shared timeline with different delays')} caption={t('delay + duration on one timeline')} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        {[0, 500, 1000].map((tick) => (
          <g key={tick}>
            <line x1={sx(tick)} x2={sx(tick)} y1="8" y2="108" className="stroke-border" />
            <text x={sx(tick)} y="125" textAnchor="middle" className="fill-muted-foreground" fontSize="8.5">{`${tick} ms`}</text>
          </g>
        ))}
        {tracks.map((track, i) => {
          const y = 14 + i * 24
          const progress = clamp01((time - track.delay) / track.dur)
          return (
            <g key={track.name}>
              <text x="12" y={y + 11} className="fill-muted-foreground" fontSize="9.5">{track.name}</text>
              {track.delay > 0 ? <line x1={sx(0)} x2={sx(track.delay)} y1={y + 8} y2={y + 8} className="stroke-muted-foreground/50" strokeDasharray="2 3" /> : null}
              <rect x={sx(track.delay)} y={y} width={sx(track.delay + track.dur) - sx(track.delay)} height="16" rx="5" className="fill-accent-blue/20" />
              <rect x={sx(track.delay)} y={y} width={(sx(track.delay + track.dur) - sx(track.delay)) * easeOut(progress)} height="16" rx="5" className="fill-accent-blue" />
            </g>
          )
        })}
        <line x1={sx(head)} x2={sx(head)} y1="6" y2="110" className="stroke-foreground" strokeWidth="1.5" />
      </svg>
    </Stage>
  )
}

function TransformDemo() {
  const t = useT()
  const total = 1600
  const { time, playing, play } = usePlayer(total, 800)
  const w = Math.sin(Math.PI * easeInOut(clamp01(time / total)))
  const items = [
    { name: 'translate', style: { transform: `translateX(${w * 36 - 18}px)` }, code: `${(w * 36 - 18).toFixed(0)}px` },
    { name: 'rotate', style: { transform: `rotate(${w * 90}deg)` }, code: `${(w * 90).toFixed(0)}deg` },
    { name: 'scale', style: { transform: `scale(${0.6 + w * 0.7})` }, code: (0.6 + w * 0.7).toFixed(2) },
  ]
  return (
    <Stage label={t('Translate, rotate and scale applied to three squares')} caption={t('transform leaves the layout box untouched')} onPlay={play} playing={playing}>
      <div className="flex h-full items-center justify-around px-3 pb-1">
        {items.map((item) => (
          <div key={item.name} className="flex flex-col items-center gap-3.5">
            <div className="relative flex size-[60px] items-center justify-center">
              <div className="absolute size-9 rounded-lg border border-dashed border-border" />
              <div className="size-9 rounded-lg bg-accent-blue" style={item.style} />
            </div>
            <div className="text-center leading-tight">
              <div className="font-mono text-[10.5px] font-medium">{item.name}</div>
              <div className="font-mono text-[10px] text-muted-foreground">{item.code}</div>
            </div>
          </div>
        ))}
      </div>
    </Stage>
  )
}

function LerpDemo() {
  const t = useT()
  const { value, set, play, playing } = useScrub(0.35, 1800)
  const a = 40
  const b = 240
  const result = lerp(a, b, value)
  return (
    <Stage label={t('Linear interpolation between two numbers controlled by a slider')} caption={`${a} + (${b} − ${a}) × ${value.toFixed(2)} = ${result.toFixed(0)}`} onPlay={play} playing={playing} autoOnHover={false}>
      <div className="flex h-full flex-col justify-center gap-4 px-5">
        <div className="relative h-10">
          <div className="absolute inset-x-0 top-5 h-0.5 rounded-full bg-border" />
          <div className="absolute top-5 h-0.5 rounded-full bg-accent-blue" style={{ left: 0, width: `${value * 100}%` }} />
          <span className="absolute top-0 left-0 font-mono text-[10px] text-muted-foreground">a = {a}</span>
          <span className="absolute top-0 right-0 font-mono text-[10px] text-muted-foreground">b = {b}</span>
          <span className="absolute top-[13px] size-4 -translate-x-1/2 rounded-full bg-accent-blue ring-2 ring-card" style={{ left: `${value * 100}%` }} />
        </div>
        <label className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="w-4 font-mono">t</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={value}
            onChange={(event) => set(Number(event.target.value))}
            className="h-1 flex-1 cursor-pointer accent-accent-blue"
            aria-label={t('Interpolation factor t')}
          />
          <span className="w-9 text-right font-mono text-foreground">{value.toFixed(2)}</span>
        </label>
      </div>
    </Stage>
  )
}

function SquashDemo() {
  const t = useT()
  const total = 1500
  const { time, playing, play } = usePlayer(total, 728)
  const cycle = 750
  const n = Math.min(1, Math.floor(time / cycle))
  const u = time >= total ? 0 : (time % cycle) / cycle
  const amp = [74, 34][n]
  const h = 4 * u * (1 - u) * amp
  const speed = Math.abs(1 - 2 * u)
  const contact = clamp01(1 - h / 10)
  const stretch = 0.16 * speed * (h > 10 ? 1 : 0)
  const sy = 1 + stretch - 0.38 * contact * (n === 0 ? 1 : 0.6)
  const sx = 1 / Math.max(0.6, sy)
  const floor = 112
  const r = 15
  return (
    <Stage label={t('A ball that stretches as it falls and squashes when it lands')} caption={`scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        <line x1="20" x2="280" y1={floor + 1} y2={floor + 1} className="stroke-border" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="150" cy={floor + 1} rx={16 - h * 0.12} ry="2.6" className="fill-foreground/15" />
        <ellipse cx="150" cy={floor - h - r * sy} rx={r * sx} ry={r * sy} className="fill-accent-blue" />
      </svg>
    </Stage>
  )
}

const MOTION_PATH = 'M 22 104 C 70 4, 142 4, 168 66 S 254 128, 280 34'

function MotionPathDemo() {
  const t = useT()
  const total = 2000
  const { time, playing, play } = usePlayer(total, 900)
  const pathRef = React.useRef<SVGPathElement>(null)
  const [length, setLength] = React.useState(0)
  React.useLayoutEffect(() => {
    if (pathRef.current) setLength(pathRef.current.getTotalLength())
  }, [])
  const p = easeInOut(clamp01(time / total))
  const point = length && pathRef.current ? pathRef.current.getPointAtLength(p * length) : { x: 22, y: 104 }
  return (
    <Stage label={t('A dot travelling along a curved path')} caption={`offset-distance: ${(p * 100).toFixed(0)}%`} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        <path ref={pathRef} d={MOTION_PATH} fill="none" className="stroke-border" strokeWidth="2" strokeDasharray="4 4" />
        <path d={MOTION_PATH} fill="none" pathLength={1} className="stroke-accent-blue" strokeWidth="2.4" strokeLinecap="round" strokeDasharray={`${p} 1`} opacity={p > 0 ? 1 : 0} />
        <circle cx={point.x} cy={point.y} r="8" className="fill-accent-blue" />
        <circle cx={point.x} cy={point.y} r="3" className="fill-white" />
      </svg>
    </Stage>
  )
}

function StrokeDemo() {
  const t = useT()
  const total = 1800
  const { time, playing, play } = usePlayer(total, total)
  const ring = easeInOut(clamp01(time / 1000))
  const check = easeOut(clamp01((time - 850) / 750))
  return (
    <Stage label={t('A circle and a checkmark drawn by animating the stroke dash offset')} caption={`stroke-dashoffset: ${(1 - check).toFixed(2)}`} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        <g transform="translate(150 68)">
          <circle r="42" fill="none" className="stroke-border" strokeWidth="5" />
          <circle r="42" fill="none" pathLength={1} className="stroke-accent-blue" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${ring} 1`} transform="rotate(-90)" opacity={ring > 0.002 ? 1 : 0} />
          <path d="M -17 2 L -5 14 L 18 -12" fill="none" pathLength={1} className="stroke-foreground" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${check} 1`} opacity={check > 0.002 ? 1 : 0} />
        </g>
      </svg>
    </Stage>
  )
}

function ParallaxDemo() {
  const t = useT()
  const { value, set, play, playing } = useScrub(0.4, 2200)
  const wave = (amp: number, freq: number, base: number, phase: number) => {
    const pts: string[] = []
    for (let x = 0; x <= 600; x += 10) pts.push(`${x},${(base + Math.sin(x / freq + phase) * amp).toFixed(1)}`)
    return `M 0 140 L ${pts.join(' L ')} L 600 140 Z`
  }
  const layers = React.useMemo(
    () => [
      { d: wave(10, 38, 74, 0.5), k: 40, cls: 'fill-foreground/10' },
      { d: wave(14, 28, 92, 2), k: 110, cls: 'fill-accent-blue/30' },
      { d: wave(12, 20, 114, 4), k: 220, cls: 'fill-accent-blue/70' },
    ],
    [],
  )
  return (
    <Stage label={t('Three landscape layers moving at different speeds as a slider is dragged')} caption={t('far layers move less than near ones')} onPlay={play} playing={playing} autoOnHover={false}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        <circle cx={230 - value * 20} cy="30" r="13" className="fill-foreground/15" />
        {layers.map((layer, i) => (
          <path key={i} d={layer.d} className={layer.cls} transform={`translate(${-value * layer.k} 0)`} />
        ))}
      </svg>
      <input
        type="range"
        min={0}
        max={1}
        step={0.005}
        value={value}
        onChange={(event) => set(Number(event.target.value))}
        aria-label={t('Scroll position')}
        className="absolute inset-x-4 top-2 h-1 cursor-pointer accent-accent-blue"
      />
    </Stage>
  )
}

function DebounceDemo() {
  const t = useT()
  const total = 2000
  const { time, playing, play } = usePlayer(total, total)
  const events = [0, 70, 140, 220, 300, 760, 840, 920, 1330, 1380]
  const throttleMs = 350
  const debounceMs = 300
  const throttled: number[] = []
  events.forEach((e) => {
    if (throttled.length === 0 || e - throttled[throttled.length - 1] >= throttleMs) throttled.push(e)
  })
  const debounced = events.filter((e, i) => i === events.length - 1 || events[i + 1] - e > debounceMs).map((e) => e + debounceMs)
  const x = (ms: number) => 70 + (ms / 1700) * 218
  const rows = [
    { name: t('events'), data: events, cls: 'fill-muted-foreground' },
    { name: 'throttle', data: throttled, cls: 'fill-accent-blue' },
    { name: 'debounce', data: debounced, cls: 'fill-success' },
  ]
  return (
    <Stage label={t('A burst of events with throttled and debounced calls')} caption={t('throttle {throttle} ms · debounce {debounce} ms', { throttle: throttleMs, debounce: debounceMs })} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        {rows.map((row, i) => {
          const y = 28 + i * 34
          return (
            <g key={row.name}>
              <text x="12" y={y + 3} className="fill-muted-foreground" fontSize="9.5">{row.name}</text>
              <line x1={x(0)} x2={x(1700)} y1={y} y2={y} className="stroke-border" strokeWidth="1.5" />
              {row.data.filter((ms) => ms <= time).map((ms) => (
                <rect key={ms} x={x(ms) - 2} y={y - (i === 0 ? 7 : 11)} width="4" height={i === 0 ? 14 : 22} rx="2" className={row.cls} />
              ))}
            </g>
          )
        })}
        <line x1={x(Math.min(time, 1700))} x2={x(Math.min(time, 1700))} y1="8" y2="122" className="stroke-foreground/60" strokeWidth="1" />
      </svg>
    </Stage>
  )
}

function SkeletonDemo() {
  const t = useT()
  const total = 2200
  const { time, playing, play } = usePlayer(total, 0)
  const loaded = time >= 1200
  const shimmer = playing && !loaded && !prefersReducedMotion()
  const bar = (cls: string) => <div className={cn('rounded-full bg-foreground/12', shimmer && 'animate-pulse', cls)} />
  return (
    <Stage label={t('A skeleton placeholder replaced by loaded content')} caption={loaded ? t('content loaded') : playing ? t('loading…') : t('placeholder')} onPlay={play} playing={playing} playLabel={t('Load')}>
      <div className="relative mx-auto mt-4 h-[100px] w-[250px]">
        <div className={cn('absolute inset-0 flex items-start gap-3 transition-opacity duration-(--duration-panel)', loaded ? 'opacity-0' : 'opacity-100')}>
          <div className={cn('size-11 shrink-0 rounded-full bg-foreground/12', shimmer && 'animate-pulse')} />
          <div className="flex flex-1 flex-col gap-2 pt-1.5">
            {bar('h-3 w-28')}
            {bar('h-2.5 w-full')}
            {bar('h-2.5 w-4/5')}
          </div>
        </div>
        <div className={cn('absolute inset-0 flex items-start gap-3 transition-opacity duration-(--duration-panel)', loaded ? 'opacity-100' : 'opacity-0')}>
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-blue-solid text-[15px] font-semibold text-white">{'AL'}</div>
          <div className="pt-0.5">
            <div className="text-[13px] font-semibold">{'Ada Lovelace'}</div>
            <div className="mt-1 text-[11px] leading-snug text-muted-foreground">{t('Analyst and writer. Published the first algorithm intended for a machine.')}</div>
          </div>
        </div>
      </div>
    </Stage>
  )
}

function InertiaDemo() {
  const t = useT()
  const total = 2400
  const { time, playing, play } = usePlayer(total, total)
  const v = 560
  const k = 2.6
  const pos = (ms: number) => (v / k) * (1 - Math.exp((-k * ms) / 1000))
  const ghosts = Array.from({ length: 9 }, (_, i) => i * 120).filter((ms) => ms <= time)
  const speed = v * Math.exp((-k * time) / 1000)
  return (
    <Stage label={t('A box released with a velocity and slowing down through friction')} caption={t('velocity {speed} px/s · friction {friction}/s', { speed: speed.toFixed(0), friction: formatNumber(k) })} onPlay={play} playing={playing} playLabel={t('Flick')}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        <line x1="14" x2="286" y1="96" y2="96" className="stroke-border" strokeWidth="2" strokeLinecap="round" />
        {ghosts.map((ms) => (
          <rect key={ms} x={18 + pos(ms)} y="58" width="30" height="30" rx="8" className="fill-accent-blue" opacity={0.08 + (ms / 1100) * 0.08} />
        ))}
        <rect x={18 + pos(time)} y="58" width="30" height="30" rx="8" className="fill-accent-blue" />
        <path d="M 22 34 h 26" className="stroke-muted-foreground" strokeWidth="2" strokeLinecap="round" opacity={time < 300 ? 1 : 0.35} />
        <path d="M 44 29 l 5 5 l -5 5" fill="none" className="stroke-muted-foreground" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity={time < 300 ? 1 : 0.35} />
        <text x="58" y="37" className="fill-muted-foreground" fontSize="9">{t('release velocity')}</text>
      </svg>
    </Stage>
  )
}

function MorphDemo() {
  const t = useT()
  const total = 1400
  const { time, playing, play } = usePlayer(total, 0)
  const p = easeInOut(clamp01(time / total))
  const N = 16
  const pts = Array.from({ length: N }, (_, i) => {
    const th = (i / N) * Math.PI * 2
    const sq = 40 / Math.max(Math.abs(Math.cos(th)), Math.abs(Math.sin(th)))
    const r = lerp(sq, 46, p)
    return `${(150 + Math.cos(th) * r).toFixed(1)},${(66 + Math.sin(th) * r).toFixed(1)}`
  })
  return (
    <Stage label={t('A square morphing into a circle by interpolating sixteen points')} caption={t('16 points → 16 points')} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        <polygon points={pts.join(' ')} className="fill-accent-blue" strokeLinejoin="round" />
        {pts.map((pt, i) => {
          const [x, y] = pt.split(',')
          return <circle key={i} cx={x} cy={y} r="2" className="fill-white/80" />
        })}
      </svg>
    </Stage>
  )
}

function DisclosureDemo() {
  const t = useT()
  const [open, setOpen] = React.useState<number | null>(0)
  const items = [
    { title: t('Shipping'), detail: t('Standard delivery takes 3 to 5 working days.') },
    { title: t('Advanced settings'), detail: t('Rarely used options live here until you ask for them.') },
    { title: t('Returns'), detail: t('Items can be sent back within 30 days.') },
  ]
  return (
    <Stage label={t('An accordion revealing detail on demand')} caption={t('aria-expanded toggles with each click')} onPlay={() => setOpen(open === null ? 0 : null)} playLabel={open === null ? t('Open') : t('Close')} autoOnHover={false}>
      <div className="mx-auto flex h-full w-[260px] flex-col justify-center">
        {items.map((item, i) => {
          const isOpen = open === i
          return (
            <div key={item.title} className="border-b border-border/70 last:border-0">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center gap-2 rounded py-1.5 text-left text-[12px] font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <ChevronRight className={cn('size-3.5 text-muted-foreground transition-transform duration-(--duration-small)', isOpen && 'rotate-90')} aria-hidden />
                {item.title}
              </button>
              <div className={cn('grid transition-[grid-template-rows] duration-(--duration-panel) ease-out', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                <div className="overflow-hidden">
                  <p className="pb-2 pl-5 text-[11px] leading-snug text-muted-foreground">{item.detail}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Stage>
  )
}

function FpsDemo() {
  const t = useT()
  const total = 1800
  const { time, playing, play } = usePlayer(total, total)
  const travel = easeInOut(clamp01(time / 1500))
  const rows = [
    { name: '60 fps', frame: 1000 / 60, y: 42 },
    { name: '12 fps', frame: 1000 / 12, y: 96 },
  ]
  return (
    <Stage label={t('The same movement shown at 60 and at 12 frames per second')} caption={t('{fast} ms per frame vs {slow} ms per frame', { fast: formatNumber(16.7), slow: 83 })} onPlay={play} playing={playing}>
      <svg viewBox="0 0 300 136" className={svgBase} role="img" aria-hidden>
        {rows.map((row) => {
          const shown = Math.floor(Math.min(time, 1500) / row.frame) * row.frame
          const p = easeInOut(clamp01(shown / 1500))
          const frames = Math.round(1500 / row.frame)
          return (
            <g key={row.name}>
              <text x="12" y={row.y - 14} className="fill-muted-foreground" fontSize="9.5">{row.name}</text>
              <line x1="14" x2="286" y1={row.y} y2={row.y} className="stroke-border" strokeWidth="2" strokeLinecap="round" />
              {row.frame > 20
                ? Array.from({ length: frames + 1 }, (_, i) => (
                    <circle key={i} cx={14 + easeInOut(i / frames) * 272} cy={row.y} r="2" className="fill-muted-foreground/60" />
                  ))
                : null}
              <circle cx={14 + p * 272} cy={row.y} r="8" className={row.frame > 20 ? 'fill-foreground' : 'fill-accent-blue'} />
            </g>
          )
        })}
        <text x="288" y="128" textAnchor="end" className="fill-muted-foreground" fontSize="8.5" opacity={travel > 0 ? 1 : 0}>{t('each dot is one frame')}</text>
      </svg>
    </Stage>
  )
}

function OptimisticDemo() {
  const t = useT()
  const total = 1800
  const { time, playing, play } = usePlayer(total, 600)
  const started = playing || time < total
  const row = (name: string, optimistic: boolean) => {
    const confirmed = time >= 1100
    const count = 12 + (started && (optimistic || confirmed) ? 1 : 0)
    const pending = started && !confirmed
    return (
      <div className="flex items-center gap-3">
        <span className="w-[78px] shrink-0 font-mono text-[10.5px] text-muted-foreground">{name}</span>
        <span
          className={cn(
            'inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-medium ring-1 ring-border transition-colors',
            started && (optimistic || confirmed) ? 'bg-accent-blue/10 text-accent-blue-text' : 'bg-card text-foreground',
          )}
        >
          <Heart className={cn('size-3.5', started && (optimistic || confirmed) && 'fill-current')} aria-hidden />
          <span className="tabular-nums">{count}</span>
        </span>
        <span className="flex items-center gap-1 text-[10.5px] text-muted-foreground">
          {pending ? (
            <>
              <Loader2 className={cn('size-3', playing && !prefersReducedMotion() && 'animate-spin')} aria-hidden />
              {optimistic ? t('saving in background') : t('waiting for server')}
            </>
          ) : started ? (
            <>
              <Check className="size-3 text-success" aria-hidden />
              {t('saved')}
            </>
          ) : null}
        </span>
      </div>
    )
  }
  return (
    <Stage label={t('A like button that updates instantly versus one that waits for the server')} caption={t('server round trip: 1100 ms')} onPlay={play} playing={playing} playLabel={t('Like')}>
      <div className="flex h-full flex-col justify-center gap-4 px-5">
        {row(t('Pessimistic'), false)}
        {row(t('Optimistic'), true)}
      </div>
    </Stage>
  )
}

const ROW_H = 24
const ROW_COUNT = 1000

function VirtualDemo() {
  const t = useT()
  const viewport = 96
  const ref = React.useRef<HTMLDivElement>(null)
  const [top, setTop] = React.useState(0)
  const stop = React.useRef<(() => void) | null>(null)
  const [playing, setPlaying] = React.useState(false)
  const first = Math.max(0, Math.floor(top / ROW_H) - 1)
  const last = Math.min(ROW_COUNT - 1, Math.ceil((top + viewport) / ROW_H))
  const rendered = last - first + 1

  const play = () => {
    stop.current?.()
    const el = ref.current
    if (!el) return
    let elapsed = 0
    const duration = 2800
    const target = ROW_H * 600
    setPlaying(true)
    stop.current = subscribeFrame((dt) => {
      elapsed += dt
      const p = clamp01(elapsed / duration)
      el.scrollTop = easeInOut(p) * target
      if (p >= 1) {
        stop.current?.()
        stop.current = null
        setPlaying(false)
      }
    })
  }
  React.useEffect(() => () => stop.current?.(), [])

  return (
    <Stage label={t('A scrollable list of one thousand rows that renders only the visible ones')} caption={t('DOM rows: {rendered} of {total}', { rendered, total: formatNumber(ROW_COUNT) })} onPlay={play} playing={playing} playLabel={t('Scroll')} autoOnHover={false}>
      <div className="flex h-full items-center justify-center gap-5 px-4">
        <div
          ref={ref}
          tabIndex={0}
          role="list"
          aria-label={t('Virtualized list')}
          onScroll={(event) => setTop(event.currentTarget.scrollTop)}
          onWheel={() => {
            stop.current?.()
            setPlaying(false)
          }}
          className="relative w-[150px] overflow-y-auto overscroll-contain rounded-lg bg-card ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          style={{ height: viewport }}
        >
          <div style={{ height: ROW_COUNT * ROW_H }} className="relative">
            {Array.from({ length: rendered }, (_, i) => {
              const index = first + i
              return (
                <div
                  key={index}
                  role="listitem"
                  className="absolute inset-x-0 flex items-center gap-2 px-2.5 text-[11px]"
                  style={{ top: index * ROW_H, height: ROW_H }}
                >
                  <span className="size-2 rounded-full bg-accent-blue/70" />
                  {t('Item {number}', { number: index + 1 })}
                </div>
              )
            })}
          </div>
        </div>
        <div className="w-[96px] text-[11px] leading-snug text-muted-foreground">
          <div className="text-[22px] font-semibold tracking-tight text-foreground tabular-nums">{rendered}</div>
          {t('rows in the DOM')}
          <div className="mt-2 text-[10px]">{t('of {total}', { total: formatNumber(ROW_COUNT) })}</div>
        </div>
      </div>
    </Stage>
  )
}

/* ———————————————————— Registry ———————————————————— */

const DEMOS: Record<string, React.ComponentType> = {
  easing: EasingDemo,
  bezier: BezierDemo,
  spring: SpringDemo,
  stagger: StaggerDemo,
  flip: FlipDemo,
  clip: ClipDemo,
  origin: OriginDemo,
  opacity: OpacityDemo,
  'layout-shift': LayoutShiftDemo,
  stack: StackDemo,
  blur: BlurDemo,
  backdrop: BackdropDemo,
  perspective: PerspectiveDemo,
  keyframes: KeyframesDemo,
  timeline: TimelineDemo,
  transform: TransformDemo,
  lerp: LerpDemo,
  squash: SquashDemo,
  motion: MotionPathDemo,
  stroke: StrokeDemo,
  parallax: ParallaxDemo,
  debounce: DebounceDemo,
  skeleton: SkeletonDemo,
  inertia: InertiaDemo,
  morph: MorphDemo,
  disclosure: DisclosureDemo,
  fps: FpsDemo,
  optimistic: OptimisticDemo,
  virtual: VirtualDemo,
}

export const TERM_DEMO_IDS: string[] = Object.keys(DEMOS)

/** Small visual demonstration for a glossary term. Animates only on request (button or pointer hover). */
export function TermDemo({ id }: { id: string }) {
  const Demo = DEMOS[id]
  if (!Demo) return null
  return <Demo />
}
