import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, useDemoClock, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { CoverFlowConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Art = 'sun' | 'rings' | 'stripes' | 'grid' | 'wave'
type Album = { title: string; artist: string; from: string; to: string; art: Art }

const ALBUMS: Album[] = [
  { title: 'Midnight Drive', artist: 'Luna Park', from: 'oklch(0.45 0.18 285)', to: 'oklch(0.25 0.1 265)', art: 'sun' },
  { title: 'Paper Planes', artist: 'The Hollows', from: 'oklch(0.78 0.14 75)', to: 'oklch(0.62 0.18 40)', art: 'stripes' },
  { title: 'Golden Hour', artist: 'Ada Rivers', from: 'oklch(0.82 0.15 85)', to: 'oklch(0.66 0.19 25)', art: 'wave' },
  { title: 'Static Bloom', artist: 'Northern Lights', from: 'oklch(0.62 0.17 160)', to: 'oklch(0.34 0.09 200)', art: 'rings' },
  { title: 'Slow Tide', artist: 'Mara Ellis', from: 'oklch(0.66 0.13 230)', to: 'oklch(0.36 0.1 255)', art: 'wave' },
  { title: 'City of Glass', artist: 'Odd Harbor', from: 'oklch(0.7 0.02 250)', to: 'oklch(0.32 0.03 260)', art: 'grid' },
  { title: 'Quiet Rooms', artist: 'Julien Vale', from: 'oklch(0.76 0.1 20)', to: 'oklch(0.5 0.16 10)', art: 'rings' },
  { title: 'Afterglow', artist: 'Neon Fields', from: 'oklch(0.68 0.24 340)', to: 'oklch(0.4 0.2 300)', art: 'sun' },
  { title: 'Low Orbit', artist: 'Kite & Co.', from: 'oklch(0.55 0.12 190)', to: 'oklch(0.28 0.06 220)', art: 'stripes' },
]

const UNIT = 100 // spring units per item
const ART: Record<Art, string> = {
  sun: 'radial-gradient(circle at 68% 30%, rgba(255,255,255,.85) 0 13%, transparent 14%), radial-gradient(circle at 68% 30%, rgba(255,255,255,.22) 0 26%, transparent 27%)',
  rings: 'repeating-radial-gradient(circle at 28% 72%, rgba(255,255,255,.3) 0 2px, transparent 2px 13px)',
  stripes: 'repeating-linear-gradient(135deg, rgba(255,255,255,.2) 0 7px, transparent 7px 18px)',
  grid: 'linear-gradient(rgba(255,255,255,.2) 1px, transparent 1px) 0 0/22px 22px, linear-gradient(90deg, rgba(255,255,255,.2) 1px, transparent 1px) 0 0/22px 22px',
  wave: 'radial-gradient(ellipse at 50% 125%, rgba(255,255,255,.6) 0 38%, transparent 39%), radial-gradient(ellipse at 50% 125%, rgba(255,255,255,.22) 0 58%, transparent 59%)',
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const band = (x: number, d = 70) => (1 - 1 / ((x * 0.55) / d + 1)) * d

export default function CoverFlowDemo({ config, variant, size }: DemoProps<CoverFlowConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const baseline = variant === 'baseline'
  const flat = baseline || reduced
  const clock = useDemoClock()
  const W = compact ? 92 : 212
  const k = W / 212
  const N = ALBUMS.length
  const [active, setActive] = useState(Math.floor(N / 2) - 1)
  const activeRef = useRef(active)
  const items = useRef<Array<HTMLDivElement | null>>([])
  const shades = useRef<Array<HTMLDivElement | null>>([])
  const cfg = useRef(config)
  cfg.current = config
  const flatRef = useRef(flat)
  flatRef.current = flat
  const reducedRef = useRef(reduced)
  reducedRef.current = reduced
  const drag = useRef<{ x: number; scale: number; startP: number; item: number | null; moved: boolean; samples: Array<{ t: number; p: number }> } | null>(null)

  const layout = (p: number) => {
    const c = cfg.current
    const isFlat = flatRef.current
    const pos = p / UNIT
    const gapCenter = isFlat ? W + 14 : (W * 0.5 + 36) * (compact ? 0.78 : 1)
    const spacing = isFlat ? W + 14 : c.spacing * k
    for (let i = 0; i < N; i++) {
      const el = items.current[i]
      if (!el) continue
      const d = i - pos
      const ad = Math.abs(d)
      const near = Math.min(ad, 1)
      const sign = Math.sign(d)
      const x = sign * (near * gapCenter + Math.max(ad - 1, 0) * spacing)
      const z = isFlat ? 0 : -near * c.depth * k - Math.max(ad - 1, 0) * c.depth * k * 0.12
      const rot = isFlat ? 0 : -sign * near * c.rotation
      const scale = isFlat ? 1 : 1 - 0.08 * near
      const opacity = reducedRef.current ? clamp(1 - ad * 0.45, 0, 1) : isFlat ? clamp(1.4 - ad * 0.45, 0, 1) : clamp(1 - Math.max(ad - 1.2, 0) * 0.3, 0, 1)
      el.style.transform = `translate3d(${x}px, 0, ${z}px) rotateY(${rot}deg) scale(${scale})`
      el.style.opacity = String(opacity)
      el.style.zIndex = String(100 - Math.round(ad * 10))
      el.style.pointerEvents = ad > 4.2 ? 'none' : 'auto'
      el.dataset.rel = String(Math.round(d))
      const shade = shades.current[i]
      if (shade) shade.style.opacity = String(isFlat ? clamp(ad * 0.25, 0, 0.5) : near * 0.38)
    }
    const idx = clamp(Math.round(pos), 0, N - 1)
    if (idx !== activeRef.current) {
      activeRef.current = idx
      setActive(idx)
    }
  }

  const spring = useSprings({ p: active * UNIT }, { stiffness: config.stiffness, damping: config.damping, mass: 1 }, ({ p }) => layout(p))

  useLayoutEffect(() => {
    layout(spring.get().p)
  })

  // Where the carousel is heading: quick key presses add up from here, not from the position it has reached so far.
  const heading = useRef(active)

  const goTo = (index: number, velocity = 0) => {
    const target = clamp(index, 0, N - 1)
    heading.current = target
    if (reducedRef.current) spring.jump({ p: target * UNIT })
    else spring.set({ p: target * UNIT }, { p: velocity })
  }

  const gap = () => (flat ? W + 14 : (W * 0.5 + 36) * (compact ? 0.78 : 1))

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    capturePointer(event)
    const hit = (event.target as Element).closest('[data-cover]')
    const p = spring.get().p
    spring.jump({ p })
    heading.current = clamp(Math.round(p / UNIT), 0, N - 1)
    drag.current = { x: event.clientX, scale: screenScale(event.currentTarget), startP: p, item: hit ? Number((hit as HTMLElement).dataset.cover) : null, moved: false, samples: [{ t: clock.time, p }] }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    // clientX is in screen pixels; the cover spacing is in layout pixels (the stage may be shown scaled).
    const dx = (event.clientX - d.x) / d.scale
    if (!d.moved && Math.abs(dx) < 5) return
    d.moved = true
    let p = d.startP - (dx * UNIT) / gap()
    const max = (N - 1) * UNIT
    if (reducedRef.current) p = clamp(p, 0, max)
    else if (p < 0) p = -band(-p)
    else if (p > max) p = max + band(p - max)
    spring.jump({ p })
    d.samples.push({ t: clock.time, p })
    if (d.samples.length > 6) d.samples.shift()
  }

  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current
    drag.current = null
    if (!d) return
    releasePointer(event)
    if (!d.moved) {
      if (!cancelled && d.item !== null) goTo(d.item)
      return
    }
    const a = d.samples[0]
    const b = d.samples[d.samples.length - 1]
    const v = clock.time - b.t > 90 ? 0 : ((b.p - a.p) / Math.max(16, b.t - a.t)) * 1000
    const projected = spring.get().p + (reducedRef.current ? 0 : v * 0.18)
    goTo(Math.round(projected / UNIT), v)
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const current = heading.current
    const next = event.key === 'ArrowRight' ? current + 1 : event.key === 'ArrowLeft' ? current - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? N - 1 : null
    if (next === null) return
    event.preventDefault()
    goTo(next)
  }

  const album = ALBUMS[active]

  return (
    <div className="relative flex size-full flex-col items-center justify-center overflow-hidden">
      <div
        data-demo="carousel"
        role="group"
        aria-roledescription={t('carousel')}
        aria-label={t('Albums')}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => onPointerEnd(e, false)}
        onPointerCancel={(e) => onPointerEnd(e, true)}
        onKeyDown={onKeyDown}
        style={{ perspective: flat ? 'none' : config.perspective, height: W * 1.28, touchAction: 'pan-y' }}
        className={cn('relative w-full cursor-grab outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]', compact ? 'max-w-[300px]' : 'max-w-[760px]')}
      >
        {/* The plane at z = 0 would be hit before every cover that lies behind it; only the covers take presses. */}
        <div className="pointer-events-none absolute inset-0" style={{ transformStyle: flat ? 'flat' : 'preserve-3d' }}>
          {ALBUMS.map((a, i) => (
            <div
              key={a.title}
              ref={(node) => {
                items.current[i] = node
              }}
              data-cover={i}
              data-demo={`cover-${i}`}
              aria-current={i === active}
              className={cn('absolute top-1/2 left-1/2 overflow-hidden rounded-[6px] will-change-transform', reduced && 'transition-opacity duration-150 ease-linear', reduced && i === active && 'ring-2 ring-accent-blue ring-offset-2 ring-offset-[var(--canvas)]')}
              style={{ width: W, height: W, marginLeft: -W / 2, marginTop: -W / 2 - W * 0.12, boxShadow: `0 ${18 * k}px ${40 * k}px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.2)` }}
            >
              <div className="absolute inset-0" style={{ background: `${ART[a.art]}, linear-gradient(145deg, ${a.from}, ${a.to})` }} />
              {/* The artwork goes from light to dark; both lines of text get a shadow of their own to stand on. */}
              <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.5),transparent_38%,transparent_52%,rgb(0_0_0/0.5))]" />
              <div className="absolute inset-0 flex flex-col-reverse justify-between text-white" style={{ padding: W * 0.07 }}>
                <span className="leading-[1.02] font-bold tracking-tight" style={{ fontSize: W * 0.13, textShadow: '0 1px 8px rgb(0 0 0 / 0.25)' }}>{a.title}</span>
                <span className="sr-only">{' '}{t('by')}{' '}</span>
                <span className="font-semibold tracking-[0.12em] uppercase" style={{ fontSize: Math.max(6, W * 0.045) }}>{a.artist}</span>
              </div>
              <div
                ref={(node) => {
                  shades.current[i] = node
                }}
                className="pointer-events-none absolute inset-0 bg-black"
              />
            </div>
          ))}
        </div>
      </div>
      {!compact ? (
        <div className="mt-2 flex items-center gap-4">
          <button type="button" aria-label={t('Previous album')} data-demo="prev" onClick={() => goTo(active - 1)} disabled={active === 0} className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-[var(--shadow-xs)] outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-40">
            <ChevronLeftIcon className="size-4" />
          </button>
          <div className="w-[220px] text-center" aria-live="polite">
            <div className="text-[15px] font-semibold text-foreground" data-demo="title">{album.title}</div>
            <div className="text-[12.5px] text-muted-foreground">{album.artist} · {active + 1} / {N}</div>
          </div>
          <button type="button" aria-label={t('Next album')} data-demo="next" onClick={() => goTo(active + 1)} disabled={active === N - 1} className="flex size-8 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-[var(--shadow-xs)] outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-40">
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      ) : (
        <div className="mt-1 text-center text-[11px] font-medium text-foreground">{album.title}</div>
      )}
    </div>
  )
}

const CAROUSEL = '[data-demo="carousel"]'
const CENTER = (root: HTMLElement) => root.querySelector('[data-rel="0"]') as Element | null
const RIGHT = (root: HTMLElement) => root.querySelector('[data-rel="1"]') as Element | null
const linear = (t: number) => t

export const script: ScriptFactory<CoverFlowConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.85] }),
      ...b.press(CENTER, { moveDuration: 550 }),
      b.dragBy(-130, 0, { duration: 260, easing: linear }),
      b.release({ click: false }),
      b.wait(900),
      ...b.click(RIGHT, { moveDuration: 500 }),
      b.wait(900),
      ...b.press(CENTER, { moveDuration: 450 }),
      b.dragBy(150, 0, { duration: 280, easing: linear }),
      b.release({ click: false }),
      b.wait(900),
    ]
  }
  return [
    b.mark('Drag'),
    b.caption('Drag the covers sideways'),
    b.pointer('mouse', { at: [0.82, 0.85] }),
    ...b.press(CENTER, { moveDuration: 800 }),
    b.dragBy(-110, 0, { duration: 700 }),
    b.notice(
      plain ? 'Covers of equal size side by side, without depth or rotation'
      : config.rotation > 0
        ? config.depth > 0 ? 'The centre cover faces you; neighbours turn, recede and fade by their distance from the centre' : 'The centre cover faces you; neighbours turn and fade by their distance from the centre'
        : config.depth > 0 ? 'The centre cover is in front; neighbours recede and fade by their distance from the centre' : 'The centre cover stands out; neighbours fade by their distance from the centre',
      { target: CAROUSEL, placement: 'top', hold: 1700 },
    ),
    b.dragBy(-90, 0, { duration: 500 }),
    b.release({ click: false }),
    b.wait(1100),
    b.mark('Flick'),
    b.caption('A quick flick travels further and snaps to the nearest cover'),
    ...b.press(CENTER, { moveDuration: 500 }),
    b.dragBy(-150, 0, { duration: 240, easing: linear }),
    b.release({ click: false }),
    b.notice('Release velocity decides where it lands; a spring settles it', { target: '[data-demo="title"]', placement: 'bottom', hold: 2400 }),
    b.wait(1500),
    b.mark('Click'),
    b.caption('Click a side cover to bring it to the centre'),
    ...b.click(RIGHT, { moveDuration: 700 }),
    b.wait(1200),
    b.mark('Keyboard'),
    b.caption('Arrow keys move one cover at a time'),
    b.focus(CAROUSEL),
    b.key('ArrowLeft'),
    b.wait(500),
    b.key('ArrowLeft'),
    b.wait(900),
    ...b.press(CENTER, { moveDuration: 600 }),
    b.dragBy(260, 0, { duration: 260, easing: linear }),
    b.release({ click: false }),
    b.wait(1500),
    b.hidePointer(),
    b.caption(null),
  ]
}
