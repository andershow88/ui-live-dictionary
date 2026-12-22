import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { MusicIcon, PauseIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, stepSpring, useDemoClock, useDemoFrame, useDemoTimers, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { RubberBandConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** iOS-style resistance: offset = (1 - 1 / (x * c / d + 1)) * d. The result approaches d asymptotically. */
export function rubberBand(x: number, c: number, d: number) {
  return (1 - 1 / ((x * c) / d + 1)) * d
}

/** Inverse of rubberBand: the finger distance that produces a given content offset. */
export function rubberBandInverse(offset: number, c: number, d: number) {
  const o = Math.min(offset, d * 0.999)
  return (o * d) / ((d - o) * c)
}

const TRACKS = [
  ['Midnight Drive', 'Luna Park', '3:42'],
  ['Paper Planes', 'The Hollows', '4:05'],
  ['Golden Hour', 'Ada Rivers', '3:18'],
  ['Static Bloom', 'Northern Lights', '5:01'],
  ['Slow Tide', 'Mara Ellis', '3:36'],
  ['City of Glass', 'Odd Harbor', '4:12'],
  ['Quiet Rooms', 'Julien Vale', '2:58'],
  ['Afterglow', 'Neon Fields', '3:49'],
  ['Low Orbit', 'Kite & Co.', '4:27'],
  ['Paper Moon', 'Sunday Club', '3:11'],
  ['Tidal', 'Ines Moreau', '3:55'],
  ['Open Window', 'Field Notes', '4:44'],
  ['Understory', 'Wren', '3:27'],
  ['Red Line', 'Harbor Lights', '4:01'],
  ['Long Way Home', 'Ada Rivers', '3:33'],
  ['Last Light', 'The Hollows', '5:12'],
]

type Mode = 'idle' | 'drag' | 'wheel' | 'inertia' | 'spring' | 'tween'
type Sample = { t: number; pos: number }

const CURVE = { w: 236, h: 150 }

export default function RubberBandDemo({ config, variant, size }: DemoProps<RubberBandConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const elastic = variant === 'enhanced' && !reduced
  const hardStopEnhanced = variant === 'enhanced' && reduced
  const timers = useDemoTimers()
  const tween = useTween()
  const clock = useDemoClock()
  const viewRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<SVGCircleElement>(null)
  const readRef = useRef<HTMLDivElement>(null)
  const edgeTopRef = useRef<HTMLDivElement>(null)
  const edgeBottomRef = useRef<HTMLDivElement>(null)
  const hitRef = useRef<'top' | 'bottom' | null>(null)
  /** Ends the current edge highlight early; a new hit restarts the 450 ms instead of inheriting the old timer. */
  const cancelHit = useRef<(() => void) | null>(null)
  const hardRef = useRef(hardStopEnhanced)
  hardRef.current = hardStopEnhanced
  const cfg = useRef(config)
  cfg.current = config
  const elasticRef = useRef(elastic)
  elasticRef.current = elastic
  const [moving, setMoving] = useState(false)
  const st = useRef({
    pos: 0,
    raw: 0,
    mode: 'idle' as Mode,
    v: 0,
    spring: { x: 0, v: 0 },
    bound: 0,
    startY: 0,
    scale: 1,
    startRaw: 0,
    samples: [] as Sample[],
    time: 0,
    pull: 0,
  })
  const cancelWheel = useRef<(() => void) | null>(null)
  const cancelTween = useRef<(() => void) | null>(null)
  const rowH = compact ? 38 : 56
  const viewH = compact ? 134 : 336

  const maxPos = () => {
    const view = viewRef.current
    const content = contentRef.current
    return view && content ? Math.max(0, content.offsetHeight - view.clientHeight) : 0
  }

  const band = (x: number) => rubberBand(x, cfg.current.resistance, cfg.current.maxOverscroll)
  const inverse = (o: number) => rubberBandInverse(o, cfg.current.resistance, cfg.current.maxOverscroll)

  /** Maps a raw (finger) position to the displayed position. */
  const rubber = (raw: number, max: number) => {
    if (!elasticRef.current) return Math.min(max, Math.max(0, raw))
    if (raw < 0) return -band(-raw)
    if (raw > max) return max + band(raw - max)
    return raw
  }
  const unrubber = (pos: number, max: number) => {
    if (!elasticRef.current) return pos
    if (pos < 0) return -inverse(-pos)
    if (pos > max) return max + inverse(pos - max)
    return pos
  }

  const render = () => {
    const s = st.current
    const content = contentRef.current
    const view = viewRef.current
    if (!content || !view) return
    content.style.transform = `translate3d(0, ${-s.pos}px, 0)`
    const max = maxPos()
    const thumb = thumbRef.current
    if (thumb) {
      const base = Math.max(28, (view.clientHeight / (view.clientHeight + max)) * view.clientHeight)
      const over = s.pos < 0 ? -s.pos : s.pos > max ? s.pos - max : 0
      const h = Math.max(14, base - over * 0.6)
      const travel = view.clientHeight - base - 8
      const y = s.pos <= 0 ? 4 : s.pos >= max ? 4 + travel + (base - h) : 4 + (s.pos / max) * travel
      thumb.style.height = `${h}px`
      thumb.style.transform = `translateY(${y}px)`
      thumb.dataset.active = String(s.mode !== 'idle')
    }
    if (hardRef.current) {
      // Reduced motion: a hard stop with a non-moving edge indicator that only changes opacity.
      const pushing = s.mode === 'drag' || s.mode === 'wheel' ? (s.raw < 0 ? 'top' : s.raw > max ? 'bottom' : null) : null
      const edge = pushing ?? hitRef.current
      if (edgeTopRef.current) edgeTopRef.current.style.opacity = edge === 'top' ? '1' : '0'
      if (edgeBottomRef.current) edgeBottomRef.current.style.opacity = edge === 'bottom' ? '1' : '0'
    }
    const over = s.pos < 0 ? -s.pos : s.pos > max ? s.pos - max : 0
    const dot = dotRef.current
    if (dot) {
      const d = cfg.current.maxOverscroll
      const pull = s.mode === 'drag' || s.mode === 'wheel' ? Math.abs(s.raw < 0 ? s.raw : s.raw > max ? s.raw - max : 0) : over > 0 ? inverse(Math.min(over, d * 0.999)) : 0
      dot.setAttribute('cx', String(Math.min(CURVE.w - 6, (pull / (d * 4)) * (CURVE.w - 12) + 6)))
      dot.setAttribute('cy', String(CURVE.h - 6 - (Math.min(over, d) / d) * (CURVE.h - 14)))
      const read = readRef.current
      const edgeNow = hardRef.current && (hitRef.current || ((s.mode === 'drag' || s.mode === 'wheel') && (s.raw < 0 || s.raw > max)))
      if (read && hardRef.current) read.textContent = edgeNow ? t('Edge reached: content stops, the edge is highlighted') : t('Within bounds: content follows 1 : 1')
      else if (read) read.textContent = over > 0.5 ? t('Finger {pull} px → content {over} px ({ratio}%)', { pull: Math.round(pull), over: Math.round(over), ratio: Math.round((over / Math.max(1, pull)) * 100) }) : t('Within bounds: content follows 1 : 1')
    }
  }

  const stop = () => {
    cancelWheel.current?.()
    cancelWheel.current = null
    cancelTween.current?.()
    cancelTween.current = null
  }

  const startSpring = (velocity: number) => {
    const s = st.current
    const max = maxPos()
    s.bound = s.pos < 0 ? 0 : max
    s.spring = { x: s.pos - s.bound, v: velocity }
    s.mode = 'spring'
    setMoving(true)
  }

  const settle = (velocity: number) => {
    const s = st.current
    const max = maxPos()
    const out = s.pos < 0 || s.pos > max
    if (out && elasticRef.current) return startSpring(out ? velocity : 0)
    s.pos = Math.min(max, Math.max(0, s.pos))
    if (Math.abs(velocity) > 40) {
      s.mode = 'inertia'
      s.v = velocity
      setMoving(true)
    } else {
      s.mode = 'idle'
      setMoving(false)
    }
    render()
  }

  useDemoFrame((dt) => {
    const s = st.current
    const ms = dt / 1000
    const c = cfg.current
    if (s.mode === 'inertia') {
      const max = maxPos()
      s.pos += s.v * ms
      s.v *= Math.exp(-c.friction * ms)
      if (s.pos < 0 || s.pos > max) {
        if (elasticRef.current) {
          const cap = c.maxOverscroll * Math.sqrt(c.stiffness) * 0.9
          s.bound = s.pos < 0 ? 0 : max
          s.spring = { x: s.pos - s.bound, v: Math.max(-cap, Math.min(cap, s.v * 0.85)) }
          s.mode = 'spring'
        } else {
          if (hardRef.current) {
            hitRef.current = s.pos < 0 ? 'top' : 'bottom'
            cancelHit.current?.()
            cancelHit.current = timers.after(450, () => {
              cancelHit.current = null
              hitRef.current = null
              render()
            })
          }
          s.pos = s.pos < 0 ? 0 : max
          s.mode = 'idle'
          setMoving(false)
        }
      } else if (Math.abs(s.v) < 8) {
        s.mode = 'idle'
        setMoving(false)
      }
    } else if (s.mode === 'spring') {
      const rest = stepSpring(s.spring, 0, { stiffness: c.stiffness, damping: c.damping, mass: 1, restSpeed: 4, restDelta: 0.25 }, dt)
      s.pos = s.bound + s.spring.x
      if (rest) {
        s.pos = s.bound
        s.mode = 'idle'
        setMoving(false)
      }
    }
    render()
  }, moving)

  useLayoutEffect(() => {
    render()
  })

  // Wheel input needs a non-passive native listener so that the page does not scroll.
  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const s = st.current
      const max = maxPos()
      if (s.mode !== 'wheel') {
        stop()
        s.mode = 'wheel'
        s.raw = unrubber(s.pos, max)
        setMoving(false)
      }
      // Lines and pages (a mouse wheel in Firefox) become pixels; without elasticity nothing accumulates past the ends.
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * view.clientHeight : event.deltaY
      s.raw += delta
      if (!elasticRef.current) s.raw = Math.min(max, Math.max(0, s.raw))
      s.pos = rubber(s.raw, max)
      render()
      cancelWheel.current?.()
      cancelWheel.current = timers.after(110, () => {
        cancelWheel.current = null
        settle(0)
      })
    }
    view.addEventListener('wheel', onWheel, { passive: false })
    return () => view.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timers])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    capturePointer(event)
    stop()
    const s = st.current
    setMoving(false)
    s.mode = 'drag'
    s.startY = event.clientY
    s.scale = screenScale(event.currentTarget)
    s.startRaw = unrubber(s.pos, maxPos())
    s.raw = s.startRaw
    s.samples = [{ t: clock.time, pos: s.pos }]
    s.time = 0
    render()
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = st.current
    if (s.mode !== 'drag') return
    const max = maxPos()
    // clientY is in screen pixels; the scroll position is in layout pixels (the stage may be shown scaled).
    s.raw = s.startRaw - (event.clientY - s.startY) / s.scale
    s.pos = rubber(s.raw, max)
    s.samples.push({ t: clock.time, pos: s.pos })
    if (s.samples.length > 6) s.samples.shift()
    render()
  }

  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = st.current
    if (s.mode !== 'drag') return
    releasePointer(event)
    const a = s.samples[0]
    const b = s.samples[s.samples.length - 1]
    const dtMs = Math.max(16, b.t - a.t)
    // Ignore stale samples: a pause before release means no flick.
    const stale = clock.time - b.t > 90
    const velocity = stale ? 0 : ((b.pos - a.pos) / dtMs) * 1000
    settle(velocity)
  }

  const scrollTo = (target: number) => {
    stop()
    const s = st.current
    const max = maxPos()
    const to = Math.min(max, Math.max(0, target))
    const from = s.pos
    s.mode = 'tween'
    setMoving(false)
    const handle = tween({
      from,
      to,
      duration: 260,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      onUpdate: (value) => {
        s.pos = value
        render()
      },
    })
    cancelTween.current = handle.cancel
    void handle.promise.then((done) => {
      if (done) s.mode = 'idle'
      render()
    })
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const s = st.current
    const view = viewRef.current
    if (!view) return
    const page = view.clientHeight * 0.9
    const keys: Record<string, number> = { ArrowDown: s.pos + 64, ArrowUp: s.pos - 64, PageDown: s.pos + page, PageUp: s.pos - page, Home: 0, End: maxPos(), ' ': s.pos + page }
    if (!(event.key in keys)) return
    event.preventDefault()
    scrollTo(keys[event.key])
  }

  const d = config.maxOverscroll
  const curvePath = (() => {
    const pts: string[] = []
    for (let i = 0; i <= 48; i++) {
      const x = (i / 48) * d * 4
      const y = elastic ? rubberBand(x, config.resistance, d) : 0
      pts.push(`${i === 0 ? 'M' : 'L'}${(6 + (x / (d * 4)) * (CURVE.w - 12)).toFixed(1)} ${(CURVE.h - 6 - (y / d) * (CURVE.h - 14)).toFixed(1)}`)
    }
    return pts.join(' ')
  })()

  return (
    <div className="relative flex size-full items-center justify-center gap-10 overflow-hidden @max-[559px]/demo:gap-4">
      <div className={cn('flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-md)]', compact ? 'w-[250px]' : 'w-[340px] shrink-0 @max-[559px]/demo:w-[224px]')}>
        <div className={cn('flex items-center justify-between border-b border-separator bg-card px-4', compact ? 'h-8' : 'h-12')}>
          <div className={cn('font-semibold text-foreground', compact ? 'text-[12px]' : 'text-[14px]')}>{t('Songs')}</div>
          <div className="text-[11px] text-muted-foreground tabular-nums">{t.n(TRACKS.length, '{count} track', '{count} tracks')}</div>
        </div>
        <div
          ref={viewRef}
          data-demo="scroller"
          tabIndex={0}
          role="region"
          aria-label={t('Songs, scrollable')}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onKeyDown={onKeyDown}
          style={{ height: viewH, touchAction: 'none' }}
          className="relative cursor-grab overflow-hidden bg-muted/40 outline-none select-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus active:cursor-grabbing"
        >
          <div ref={contentRef} data-demo="content" className="bg-card will-change-transform">
            {TRACKS.map(([title, artist, time], i) => (
              <div key={title} className="flex items-center gap-3 border-b border-separator px-4 last:border-b-0" style={{ height: rowH }}>
                <span
                  className={cn('flex shrink-0 items-center justify-center rounded-md text-white', compact ? 'size-6' : 'size-9')}
                  style={{ background: `linear-gradient(135deg, var(--chart-${(i % 5) + 1}), color-mix(in oklch, var(--chart-${((i + 2) % 5) + 1}) 70%, black))` }}
                >
                  {i === 0 ? <PauseIcon className={compact ? 'size-3' : 'size-4'} /> : <MusicIcon className={compact ? 'size-3' : 'size-4'} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className={cn('truncate font-medium text-foreground', compact ? 'text-[11.5px]' : 'text-[13.5px]')}>{title}</div>
                  {!compact ? <div className="truncate text-[12px] text-muted-foreground">{artist}</div> : null}
                </div>
                <span className="text-[11px] text-muted-foreground tabular-nums">{time}</span>
              </div>
            ))}
          </div>
          {hardStopEnhanced ? (
            <>
              <div ref={edgeTopRef} aria-hidden data-demo="edge-top" style={{ opacity: 0 }} className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-accent-blue transition-opacity duration-150" />
              <div ref={edgeBottomRef} aria-hidden data-demo="edge-bottom" style={{ opacity: 0 }} className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-accent-blue transition-opacity duration-150" />
            </>
          ) : null}
          <div
            ref={thumbRef}
            aria-hidden
            data-active="false"
            className="pointer-events-none absolute top-0 right-1 w-[3px] rounded-full bg-foreground/35 opacity-0 transition-opacity duration-300 data-[active=true]:opacity-100 motion-reduce:transition-none"
          />
        </div>
      </div>
      {!compact ? (
        <div className="flex w-[260px] flex-col gap-3 @max-[559px]/demo:w-[224px] @max-[459px]/demo:hidden" data-sim-ignore>
          <div>
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Resistance curve')}</div>
            <div className="mt-1 text-[12.5px] leading-snug text-muted-foreground">
              {elastic ? 'offset = (1 − 1 / (x·c / d + 1)) · d' : hardStopEnhanced ? t('Reduced motion: hard stop, offset = 0 beyond the edge') : t('Hard stop: offset = 0 beyond the edge')}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-xs)]">
            <svg viewBox={`0 0 ${CURVE.w} ${CURVE.h}`} className="block h-auto w-full overflow-visible" aria-hidden>
              <line x1="6" y1={CURVE.h - 6} x2={CURVE.w - 6} y2={CURVE.h - 6} stroke="var(--separator)" />
              <line x1="6" y1="8" x2="6" y2={CURVE.h - 6} stroke="var(--separator)" />
              <line x1="6" y1="8" x2={CURVE.w - 6} y2="8" stroke="var(--muted-foreground)" strokeDasharray="3 3" opacity="0.5" />
              <line x1="6" y1={CURVE.h - 6} x2={6 + (CURVE.w - 12) / 4} y2="8" stroke="var(--muted-foreground)" strokeDasharray="2 3" opacity="0.4" />
              <path d={curvePath} fill="none" stroke="var(--accent-blue)" strokeWidth="2" strokeLinecap="round" />
              <circle ref={dotRef} cx="6" cy={CURVE.h - 6} r="4.5" fill="var(--accent-blue)" stroke="var(--card)" strokeWidth="2" />
              <text x={CURVE.w - 8} y="20" textAnchor="end" fontSize="10" fill="var(--muted-foreground)">{'d = '}{d}{' px'}</text>
              <text x={CURVE.w - 8} y={CURVE.h - 12} textAnchor="end" fontSize="10" fill="var(--muted-foreground)">{t('finger pull →')}</text>
              <text x="12" y="20" fontSize="10" fill="var(--muted-foreground)">{t('content offset ↑')}</text>
            </svg>
            <div ref={readRef} className="mt-2 min-h-[18px] text-[12px] text-foreground tabular-nums" data-demo="readout">{t('Within bounds: content follows 1 : 1')}</div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

const VIEW = '[data-demo="scroller"]'

const LOW = { selector: VIEW, anchor: [0.5, 0.85] as [number, number] }
const MID = { selector: VIEW, anchor: [0.5, 0.45] as [number, number] }
const linear = (t: number) => t

export const script: ScriptFactory<RubberBandConfig> = (b, { variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('touch', { at: [0.5, 0.9] }),
      ...b.press(MID, { moveDuration: 450 }),
      b.dragBy(0, 90, { duration: 650 }),
      b.wait(150),
      b.release({ click: false }),
      b.wait(800),
      ...b.press(LOW, { moveDuration: 350 }),
      b.dragBy(0, -80, { duration: 170, easing: linear }),
      b.release({ click: false }),
      b.wait(1800),
    ]
  }
  return [
    b.mark('Pull past the top'),
    b.caption('Drag down while the list is already at the top'),
    b.pointer('touch', { at: [0.5, 0.9] }),
    ...b.press(MID, { moveDuration: 800 }),
    b.wait(150),
    b.dragBy(0, 240, { duration: 1100 }),
    b.notice(plain ? 'The finger travels 240 px, and the content does not move at all' : 'The finger travels 240 px, but the content moves far less and approaches a limit', { target: '[data-demo="readout"]', placement: 'bottom', hold: 2400 }),
    b.wait(900),
    b.mark('Spring back'),
    b.caption(plain ? 'Release: there is nothing to return from' : 'Release: a spring returns the list to its edge'),
    b.release({ click: false }),
    b.wait(1300),
    b.mark('Flick'),
    b.caption(plain ? 'A flick scrolls with momentum and stops dead at the end' : 'A flick scrolls with momentum and bounces softly at the end'),
    ...b.press(LOW, { moveDuration: 700 }),
    b.dragBy(0, -300, { duration: 220, easing: linear }),
    b.release({ click: false }),
    b.notice(plain ? 'Is this the end, or has it frozen? The stop does not say' : 'Momentum that reaches the edge turns into a damped bounce, not a hard stop', { target: '[data-demo="readout"]', placement: 'bottom', hold: 2400 }),
    b.wait(2500),
    b.mark('Bottom edge'),
    b.caption(plain ? 'The same hard stop at the bottom' : 'The same resistance applies at the bottom'),
    ...b.press(MID, { moveDuration: 700 }),
    b.dragBy(0, -240, { duration: 1000 }),
    b.wait(900),
    b.release({ click: false }),
    b.wait(1200),
    b.mark('Wheel'),
    b.caption('Mouse wheel and trackpad input is handled the same way'),
    b.wheel(500, { steps: 10, interval: 40 }),
    b.wait(1500),
    b.hidePointer(),
    b.caption(null),
  ]
}
