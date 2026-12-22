import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { ActivityIcon, BarChart3Icon, HardDriveIcon, MoonIcon, SettingsIcon, SunIcon, TrendingUpIcon } from 'lucide-react'
import { layoutBox, layoutPoint, parseCssEasing, useDemoTimeline, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { CircularThemeRevealConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Theme = 'light' | 'dark'
type Anim = { from: Theme; to: Theme } | null
type Point = { x: number; y: number }

const BARS = [34, 48, 42, 58, 46, 66, 60, 78, 70, 88, 82, 100]

/** Radius needed for a circle centred on `origin` to cover a w × h rectangle. */
export function coverRadius(origin: Point, w: number, h: number) {
  return Math.hypot(Math.max(origin.x, w - origin.x), Math.max(origin.y, h - origin.y))
}

interface AppProps {
  theme: Theme
  compact: boolean
  interactive: boolean
  onToggle?: (event: ReactMouseEvent<HTMLButtonElement>) => void
}

/** The mini dashboard. Rendered once per theme layer; only the bottom layer is interactive. */
function MiniApp({ theme, compact, interactive, onToggle }: AppProps) {
  const dark = theme === 'dark'
  const attr = (name: string) => (interactive ? { 'data-demo': name } : {})
  return (
    <div className="flex size-full flex-col text-left">
      <header className={cn('flex shrink-0 items-center gap-3 border-b border-border px-4', compact ? 'h-10' : 'h-12')}>
        <div className="flex items-center gap-2">
          <span className="grid size-5 place-items-center rounded-md bg-foreground text-background">
            <BarChart3Icon className="size-3" strokeWidth={2.5} />
          </span>
          <span className="text-[13px] font-semibold tracking-tight">{'Northwind'}</span>
        </div>
        {!compact ? (
          <nav className="ml-3 flex items-center gap-0.5 text-[12px] font-medium text-muted-foreground">
            {['Overview', 'Activity', 'Analytics', 'Settings'].map((item, index) => (
              <span key={item} className={cn('rounded-md px-2 py-1', index === 0 && 'bg-muted text-foreground', index > 1 && '@max-[559px]/demo:hidden')}>
                {t(item)}
              </span>
            ))}
          </nav>
        ) : null}
        <button
          type="button"
          {...attr('toggle')}
          tabIndex={interactive ? 0 : -1}
          aria-label={dark ? t('Switch to light theme') : t('Switch to dark theme')}
          onClick={onToggle}
          className="ml-auto grid size-7 place-items-center rounded-lg border border-border bg-card text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          {dark ? <SunIcon className="size-3.5" /> : <MoonIcon className="size-3.5" />}
        </button>
      </header>

      <div className={cn('grid min-h-0 flex-1 gap-3 p-3', compact ? 'grid-cols-1 grid-rows-1' : 'grid-cols-5 grid-rows-[1fr_auto] p-4 [@container_demo_(max-height:440px)]:gap-2 [@container_demo_(max-height:440px)]:p-3')}>
        <section className={cn('flex min-h-0 flex-col rounded-xl border border-border bg-card p-3 shadow-xs', !compact && 'col-span-3 p-4')}>
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
            {t('Monthly Usage')}
            <span className="flex items-center gap-1 rounded-full bg-success/15 px-1.5 py-0.5 text-[10.5px] tracking-normal text-success-text normal-case">
              <TrendingUpIcon className="size-3" /> {t('12.4%')}
            </span>
          </div>
          <div className={cn('mt-1 font-semibold tracking-tight tabular-nums', compact ? 'text-[20px]' : 'text-[28px]')}>{t('$1,284.50')}</div>
          <div className="mt-2 flex min-h-0 flex-1 items-end gap-1">
            {BARS.map((value, index) => (
              <span
                key={index}
                className={cn('flex-1 rounded-[3px]', index === BARS.length - 1 ? 'bg-accent-blue' : 'bg-accent-blue/25')}
                style={{ height: `${value}%` }}
              />
            ))}
          </div>
        </section>

        {!compact ? (
          <div className="col-span-2 flex min-h-0 flex-col gap-3 [@container_demo_(max-height:440px)]:gap-2">
            <section className="flex-1 rounded-xl border border-border bg-card p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                <ActivityIcon className="size-3" /> {t('Active Sessions')}
              </div>
              <div className="mt-1 text-[22px] font-semibold tracking-tight tabular-nums">{t('2,418')}</div>
            </section>
            <section className="flex-1 rounded-xl border border-border bg-card p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                <HardDriveIcon className="size-3" /> {t('Storage Used')}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[68%] rounded-full bg-accent-blue" />
              </div>
              <div className="mt-1.5 text-[11.5px] text-muted-foreground tabular-nums">{t('68 GB of 100 GB')}</div>
            </section>
          </div>
        ) : null}

        {!compact ? (
          <section className="col-span-5 flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2 shadow-xs">
            <SettingsIcon className="size-4 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-medium">{t('Appearance')}</div>
              <div className="text-[11.5px] text-muted-foreground [@container_demo_(max-height:440px)]:truncate">{t('Use the dark theme across the dashboard')}</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={dark}
              aria-label={t('Dark theme')}
              {...attr('appearance')}
              tabIndex={interactive ? 0 : -1}
              onClick={onToggle}
              className={cn(
                'relative h-5 w-9 shrink-0 rounded-full outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus',
                dark ? 'bg-accent-blue' : 'bg-input',
              )}
            >
              <span className={cn('absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-150', dark && 'translate-x-4')} />
            </button>
          </section>
        ) : null}
      </div>
    </div>
  )
}

export default function CircularThemeRevealDemo({ config, variant, size }: DemoProps<CircularThemeRevealConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const tween = useTween()
  const [theme, setTheme] = useState<Theme>('light')
  const [anim, setAnim] = useState<Anim>(null)

  const frameRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const originRef = useRef<Point | null>(null)
  const progressRef = useRef(0)
  const animRef = useRef<Anim>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const cfgRef = useRef({ config, variant, reduced })
  cfgRef.current = { config, variant, reduced }

  const ease = useMemo(() => parseCssEasing(config.easing), [config.easing])
  const easeRef = useRef(ease)
  easeRef.current = ease

  /** Writes the clip circle for the current progress straight to the DOM (no React render per frame). */
  const paint = () => {
    const frame = frameRef.current
    const top = topRef.current
    const ring = ringRef.current
    if (!frame || !top || !ring) return
    const a = animRef.current
    if (!a) {
      top.style.visibility = 'hidden'
      top.style.clipPath = 'none'
      top.style.opacity = '1'
      ring.style.opacity = '0'
      return
    }
    const { config: c, reduced: rm } = cfgRef.current
    const w = frame.offsetWidth
    const h = frame.offsetHeight
    const p = progressRef.current
    const e = easeRef.current(p)
    top.style.visibility = 'visible'
    if (rm) {
      top.style.clipPath = 'none'
      top.style.opacity = String(Math.max(0, Math.min(1, c.direction === 'expand' ? e : 1 - e)))
      ring.style.opacity = '0'
      return
    }
    const origin = originRef.current ?? { x: w / 2, y: h / 2 }
    const full = coverRadius(origin, w, h) + 2
    const r = Math.max(0, (c.direction === 'expand' ? e : 1 - e) * full)
    top.style.opacity = '1'
    top.style.clipPath = `circle(${r.toFixed(1)}px at ${origin.x.toFixed(1)}px ${origin.y.toFixed(1)}px)`
    ring.style.left = `${origin.x - r}px`
    ring.style.top = `${origin.y - r}px`
    ring.style.width = `${r * 2}px`
    ring.style.height = `${r * 2}px`
    ring.style.opacity = p <= 0 || p >= 1 ? '0' : String(Math.min(1, p * 8, (1 - p) * 4) * 0.9)
  }

  // Re-apply after every render so layers swapped by state changes never flash unclipped.
  useLayoutEffect(() => {
    paint()
  })

  const originFor = (source: Element | null, event?: { clientX: number; clientY: number }): Point => {
    const frame = frameRef.current
    const w = frame?.offsetWidth ?? 0
    const h = frame?.offsetHeight ?? 0
    const mode = cfgRef.current.config.origin
    if (mode === 'center') return { x: w / 2, y: h / 2 }
    if (mode === 'corner') return { x: 0, y: h }
    if (!frame) return { x: w / 2, y: h / 2 }
    // The clip circle is written in layout pixels of the frame, like w and h.
    const sr = source ? layoutBox(source, frame) : null
    const centre = sr ? { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2 } : { x: w / 2, y: h / 2 }
    if (mode === 'pointer' && event) {
      const { x, y } = layoutPoint(event, frame)
      if (x > 0 && y > 0 && x < w && y < h) return { x, y }
    }
    return centre
  }

  const toggle = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (animRef.current) return
    const from = theme
    const to: Theme = theme === 'light' ? 'dark' : 'light'
    if (variant === 'baseline') {
      setTheme(to)
      return
    }
    originRef.current = originFor(event.currentTarget, event)
    const next = { from, to }
    animRef.current = next
    progressRef.current = 0
    setAnim(next)
    paint()
    const run = tween({
      from: 0,
      to: 1,
      duration: Math.max(1, config.duration),
      onUpdate: (p) => {
        progressRef.current = p
        paint()
      },
    })
    cancelRef.current = run.cancel
    void run.promise.then((finished) => {
      if (!finished) return
      animRef.current = null
      cancelRef.current = null
      setTheme(to)
      setAnim(null)
    })
  }

  // Scrubbable timeline: one light → dark transition, evaluated as a pure function of progress.
  useDemoTimeline(config.duration, (p) => {
    cancelRef.current?.()
    cancelRef.current = null
    const button = frameRef.current?.querySelector('[data-demo="toggle"]') ?? null
    originRef.current = originFor(button)
    progressRef.current = p
    if (p <= 0 || p >= 1) {
      animRef.current = null
      setTheme(p >= 1 ? 'dark' : 'light')
      setAnim(null)
    } else {
      const next: Anim = { from: 'light', to: 'dark' }
      animRef.current = next
      setTheme('light')
      setAnim(next)
    }
    paint()
  })

  const bottom: Theme = anim ? (config.direction === 'expand' ? anim.from : anim.to) : theme
  const top: Theme = anim ? (config.direction === 'expand' ? anim.to : anim.from) : theme

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden p-4">
      <div
        ref={frameRef}
        data-demo="frame"
        className={cn(
          'relative isolate overflow-hidden rounded-xl border border-border bg-background shadow-md',
          compact ? 'h-[150px] w-[270px]' : 'h-[min(380px,88%)] w-[min(620px,92%)]',
        )}
      >
        <div className={cn(bottom, 'absolute inset-0 bg-background text-foreground')}>
          <MiniApp theme={bottom} compact={compact} interactive onToggle={toggle} />
        </div>
        <div ref={topRef} aria-hidden inert className={cn(top, 'pointer-events-none absolute inset-0 bg-background text-foreground')} style={{ visibility: 'hidden' }}>
          <MiniApp theme={top} compact={compact} interactive={false} />
        </div>
        <div
          ref={ringRef}
          aria-hidden
          className="pointer-events-none absolute rounded-full border border-white/40 opacity-0 shadow-[0_0_24px_rgb(120_160_255/0.35)] mix-blend-normal"
        />
      </div>
    </div>
  )
}

export const script: ScriptFactory<CircularThemeRevealConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const wait = config.duration + 250
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.moveTo('[data-demo="toggle"]', { duration: 700 }),
      ...b.click(),
      b.wait(wait),
      b.wait(500),
    ]
  }
  const originNote =
    config.origin === 'button'
      ? 'The circle is centred on the toggle that was clicked'
      : config.origin === 'pointer'
        ? 'The circle starts at the exact click position'
        : config.origin === 'center'
          ? 'The circle starts at the centre, independent of the click'
          : 'The circle starts at the bottom-left corner, independent of the click'
  return [
    b.mark('Trigger'),
    b.caption('A pointer approaches the theme toggle'),
    b.pointer('mouse', { at: [0.86, 0.9] }),
    b.moveTo({ selector: '[data-demo="toggle"]', anchor: [0.62, 0.55] }, { duration: 1000 }),
    b.caption('Clicking switches the mini app from light to dark'),
    ...b.click(),
    b.mark('Reveal'),
    b.wait(Math.round(config.duration * 0.35)),
    b.notice(plain ? 'Every colour changes in a single frame' : originNote, { target: { selector: '[data-demo="toggle"]' }, placement: 'bottom', hold: Math.max(1200, Math.round(config.duration * 0.7)) }),
    b.wait(Math.round(config.duration * 0.65) + 700),
    b.notice(plain ? 'Nothing shows what caused the change, or where it began' : 'Both themes are rendered at once; a clipping circle decides which one is visible', { target: { at: [0.5, 0.55] }, placement: 'top', hold: 2200 }),
    b.wait(900),
    b.mark('Reverse'),
    b.caption(plain ? 'A second trigger toggles back, just as abruptly' : config.origin === 'button' || config.origin === 'pointer' ? 'A second trigger toggles back, with the origin at the new click' : 'A second trigger toggles back, with the same origin'),
    b.moveTo({ selector: '[data-demo="appearance"]', anchor: [0.7, 0.5] }, { duration: 1100 }),
    ...b.click(),
    b.wait(wait),
    b.notice('Toggle state, icon and colours all belong to the demo, not to the application', { target: { selector: '[data-demo="appearance"]' }, placement: 'top', hold: 2000 }),
    b.wait(1800),
    b.hidePointer(),
    b.caption(null),
  ]
}
