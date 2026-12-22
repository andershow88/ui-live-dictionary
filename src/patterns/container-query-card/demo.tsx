import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { GripVerticalIcon, HeartIcon, LampDeskIcon, StarIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ContainerQueryConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Container breakpoints in px. The stage uses Tailwind's @xs (320 px) and @lg (512 px); the card preview scales them down. */
const BREAKPOINTS = { stage: { compact: 320, wide: 512 }, card: { compact: 170, wide: 250 } } as const
type LayoutName = 'Stacked' | 'Compact' | 'Horizontal'
/** The slider's value text per layout, written out in full so each is one entry of the catalogue. */
const VALUE_TEXT: Record<LayoutName, string> = {
  Stacked: '{width} pixels, stacked layout',
  Compact: '{width} pixels, compact layout',
  Horizontal: '{width} pixels, horizontal layout',
}

function layoutFor(width: number, size: 'stage' | 'card'): LayoutName {
  const bp = BREAKPOINTS[size]
  return width >= bp.wide ? 'Horizontal' : width >= bp.compact ? 'Compact' : 'Stacked'
}

/* Each class string is written out in full so Tailwind can see it. @xs / @lg are container-query variants. */
const STAGE = {
  article: 'flex flex-col @lg:flex-row',
  media: 'h-24 @xs:h-32 @lg:h-auto @lg:min-h-[180px] @lg:w-[40%] @lg:shrink-0',
  body: 'flex min-w-0 flex-1 flex-col gap-2 p-3.5 @xs:p-4 @lg:p-5',
  title: 'text-[14px] @lg:text-[16px]',
  desc: 'hidden text-[12.5px] leading-snug text-muted-foreground @xs:line-clamp-2 @lg:line-clamp-3',
  tags: 'hidden gap-1.5 @lg:flex',
  footer: 'mt-auto flex flex-col gap-2.5 pt-1 @xs:flex-row @xs:items-center @xs:justify-between',
  button: 'w-full @xs:w-auto',
  save: 'hidden @lg:flex',
} as const
const CARD = {
  article: 'flex flex-col @[250px]:flex-row',
  media: 'h-9 @[170px]:h-12 @[250px]:h-auto @[250px]:min-h-[96px] @[250px]:w-[38%] @[250px]:shrink-0',
  body: 'flex min-w-0 flex-1 flex-col gap-1 p-2 @[170px]:p-2.5',
  title: 'text-[12px]',
  desc: 'hidden text-[10.5px] leading-snug text-muted-foreground @[170px]:line-clamp-2',
  tags: 'hidden',
  footer: 'mt-auto flex flex-col gap-1.5 @[170px]:flex-row @[170px]:items-center @[170px]:justify-between',
  button: 'w-full @[170px]:w-auto',
  save: 'hidden',
} as const
/** The baseline: the same card, but switched by viewport media queries, so it ignores its container. */
const VIEWPORT = {
  ...STAGE,
  article: 'flex flex-col min-[700px]:flex-row',
  media: 'h-24 min-[700px]:h-auto min-[700px]:min-h-[180px] min-[700px]:w-[40%] min-[700px]:shrink-0',
  body: 'flex min-w-0 flex-1 flex-col gap-2 p-3.5 min-[700px]:p-5',
  title: 'text-[14px] min-[700px]:text-[16px]',
  desc: 'hidden text-[12.5px] leading-snug text-muted-foreground min-[700px]:line-clamp-3',
  tags: 'hidden gap-1.5 min-[700px]:flex',
  footer: 'mt-auto flex flex-col gap-2.5 pt-1 min-[700px]:flex-row min-[700px]:items-center min-[700px]:justify-between',
  button: 'w-full min-[700px]:w-auto',
  save: 'hidden min-[700px]:flex',
} as const
const VIEWPORT_CARD = {
  ...CARD,
  article: 'flex flex-col min-[700px]:flex-row',
  media: 'h-9 min-[700px]:h-auto min-[700px]:min-h-[96px] min-[700px]:w-[38%] min-[700px]:shrink-0',
  body: 'flex min-w-0 flex-1 flex-col gap-1 p-2 min-[700px]:p-2.5',
  desc: 'hidden text-[10.5px] leading-snug text-muted-foreground min-[700px]:line-clamp-2',
  footer: 'mt-auto flex flex-col gap-1.5 min-[700px]:flex-row min-[700px]:items-center min-[700px]:justify-between',
  button: 'w-full min-[700px]:w-auto',
} as const

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export default function ContainerQueryCardDemo({ config, variant, size }: DemoProps<ContainerQueryConfig>) {
  const sliderId = useId()
  const compact = size === 'card'
  const metrics = compact ? { min: 130, max: 280, start: 270, step: 12 } : { min: config.minWidth, max: config.maxWidth, start: config.maxWidth, step: 16 }
  const reduced = useReducedMotionAlternative()
  const trackRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(metrics.start)
  const [dragging, setDragging] = useState(false)
  const [focusRing, setFocusRing] = useState(false)
  const [available, setAvailable] = useState<number>(metrics.max)
  const drag = useRef<{ startX: number; startWidth: number; scale: number } | null>(null)
  const classes = variant === 'baseline' ? (compact ? VIEWPORT_CARD : VIEWPORT) : compact ? CARD : STAGE
  const bounds = { min: metrics.min, max: Math.min(metrics.max, available) }
  const shown = clamp(width, bounds.min, bounds.max)

  // The track never grows beyond the room the demo actually has.
  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const measure = () => setAvailable(Math.floor((track.parentElement?.clientWidth ?? metrics.max + 14) - 14))
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    if (track.parentElement) observer.observe(track.parentElement)
    return () => observer.disconnect()
  }, [metrics.max])

  useEffect(() => {
    setWidth((current) => clamp(current, bounds.min, bounds.max))
  }, [bounds.min, bounds.max])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    capturePointer(event)
    // clientX is in screen pixels; the stage may be scaled, so the distance is divided by the scale.
    drag.current = { startX: event.clientX, startWidth: shown, scale: screenScale(trackRef.current) }
    setDragging(true)
    setFocusRing(false)
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    setWidth(clamp(Math.round(d.startWidth + (event.clientX - d.startX) / d.scale), bounds.min, bounds.max))
  }
  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    releasePointer(event)
    drag.current = null
    setDragging(false)
  }
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    setFocusRing(true)
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? metrics.step : event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -metrics.step : 0
    if (delta) {
      event.preventDefault()
      setWidth(clamp(shown + delta, bounds.min, bounds.max))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setWidth(bounds.min)
    } else if (event.key === 'End') {
      event.preventDefault()
      setWidth(bounds.max)
    }
  }

  const current = layoutFor(shown, compact ? 'card' : 'stage')
  const bp = BREAKPOINTS[compact ? 'card' : 'stage']
  const baseline = variant === 'baseline'

  return (
    <div className="relative flex size-full flex-col items-center justify-center gap-3 overflow-hidden px-4">
      <div className="w-full" style={{ maxWidth: metrics.max + 28 }}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-0.5" data-demo="readout">
          <div className={cn('flex items-center gap-1.5 tabular-nums', compact ? 'text-[10px]' : 'text-xs')}>
            <span className="text-muted-foreground">{t('Width')}</span>
            <span className="rounded-md bg-muted px-1.5 py-0.5 font-semibold text-foreground" data-demo="width">{shown}{' px'}</span>
          </div>
          <div className="flex items-center gap-1" role="status" aria-label={t('Active layout')}>
            {(['Stacked', 'Compact', 'Horizontal'] as const).map((name) => (
              <span
                key={name}
                data-active={baseline ? undefined : current === name}
                className={cn(
                  'rounded-full border px-2 py-0.5 font-medium',
                  compact ? 'text-[9px]' : 'text-[11px]',
                  !baseline && current === name ? 'border-accent-blue/50 bg-accent-blue/10 text-accent-blue-text' : 'border-transparent text-muted-foreground',
                  baseline && 'hidden',
                )}
              >
                {t(name)}
              </span>
            ))}
            {baseline ? <span className={cn('rounded-full border border-warning/50 bg-warning/10 px-2 py-0.5 font-medium text-foreground', compact ? 'text-[9px]' : 'text-[11px]')}>{t('Viewport queries')}</span> : null}
          </div>
        </div>

        <div ref={trackRef} className="relative" style={{ width: shown }} data-demo="frame">
          <div className="@container overflow-hidden rounded-xl bg-card shadow-md ring-1 ring-border" data-demo="container">
            <article data-demo="card" data-layout={baseline ? 'viewport' : current.toLowerCase()} className={classes.article}>
              <div
                className={cn('relative flex items-center justify-center overflow-hidden', classes.media)}
                style={{ background: 'linear-gradient(135deg, color-mix(in oklab, var(--accent-blue) 22%, var(--card)), color-mix(in oklab, var(--chart-4) 28%, var(--card)))' }}
                aria-hidden
              >
                <LampDeskIcon className={compact ? 'size-5 text-foreground/70' : 'size-9 text-foreground/70'} strokeWidth={1.5} />
              </div>
              <div className={classes.body}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className={cn('m-0 font-semibold text-foreground', classes.title)}>{'Arc Desk Lamp'}</h2>
                    <div className={cn('mt-0.5 flex items-center gap-1 text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[11.5px]')}>
                      <StarIcon className={cn('fill-warning text-warning', compact ? 'size-2.5' : 'size-3')} aria-hidden />
                      {t('4.8 · 312 reviews')}
                    </div>
                  </div>
                  <span className={cn('size-7 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground', classes.save)} aria-hidden>
                    <HeartIcon className="size-3.5" />
                  </span>
                </div>
                <p className={cn('m-0', classes.desc)}>{t('Warm, dimmable LED light on a weighted base with a fully adjustable arm. Fits any desk without clamps.')}</p>
                <div className={cn('flex-wrap', classes.tags)}>
                  {['Dimmable', 'USB-C', 'Aluminium'].map((tag) => (
                    <span key={tag} className="rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground">{t(tag)}</span>
                  ))}
                </div>
                <div className={classes.footer}>
                  <span className={cn('font-semibold text-foreground tabular-nums', compact ? 'text-[12px]' : 'text-[15px]')}>{t('$84.00')}</span>
                  <button
                    type="button"
                    tabIndex={compact ? -1 : 0}
                    className={cn(
                      'rounded-lg bg-primary font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card',
                      compact ? 'h-6 px-2.5 text-[10.5px]' : 'h-8 px-3.5 text-[12.5px]',
                      classes.button,
                    )}
                  >
                    {t('Add to cart')}
                  </button>
                </div>
              </div>
            </article>
          </div>
          <div
            id={sliderId}
            role="slider"
            tabIndex={0}
            aria-label={t('Container width')}
            aria-orientation="horizontal"
            aria-valuemin={bounds.min}
            aria-valuemax={bounds.max}
            aria-valuenow={shown}
            aria-valuetext={baseline ? t('{width} pixels, viewport queries', { width: shown }) : t(VALUE_TEXT[current], { width: shown })}
            data-demo="handle"
            data-dragging={dragging}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onKeyDown={onKeyDown}
            onFocus={(event) => {
              if (showsFocus(event.currentTarget)) setFocusRing(true)
            }}
            onBlur={() => setFocusRing(false)}
            className={cn(
              'absolute top-1/2 -right-3.5 flex h-10 w-6 -translate-y-1/2 touch-none items-center justify-center rounded-full border bg-card text-muted-foreground shadow-sm outline-none select-none',
              'focus-visible:ring-2 focus-visible:ring-focus',
              dragging ? 'cursor-ew-resize border-accent-blue/70 text-accent-blue-text' : 'cursor-ew-resize border-border',
              focusRing && 'ring-2 ring-focus',
              !reduced && 'transition-colors duration-150',
            )}
          >
            <GripVerticalIcon className="size-3.5" aria-hidden />
          </div>
        </div>

        {!compact && config.showBreakpoints && !baseline ? (
          <div className="relative mt-4 h-6 text-[10.5px] text-muted-foreground" aria-hidden>
            <div className="absolute top-0 h-1.5 border-b border-dashed border-border" style={{ width: shown }} />
            {[bp.compact, bp.wide].filter((point) => point <= bounds.max).map((point) => (
              <div key={point} className={cn('absolute top-0 flex -translate-x-1/2 flex-col items-center', shown >= point ? 'text-accent-blue-text' : 'text-muted-foreground')} style={{ left: point }}>
                <span className="h-2 w-px bg-current" />
                <span className="mt-0.5 tabular-nums">{point}{' px'}</span>
              </div>
            ))}
          </div>
        ) : null}
        {!compact ? (
          <p className="mt-2 px-0.5 text-xs text-muted-foreground">
            {baseline ? t('The layout follows the browser window, so the card cannot adapt to the room it is given.') : t('Drag the handle, or focus it and use the arrow keys. The card follows its container, not the window.')}
          </p>
        ) : null}
      </div>
    </div>
  )
}

const HANDLE = '[data-demo="handle"]'

export const script: ScriptFactory<ContainerQueryConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.85] }),
      b.moveTo(HANDLE, { duration: 500 }),
      ...b.press(),
      b.wait(200),
      b.dragBy(-90, 0, { duration: 800 }),
      b.wait(350),
      b.dragBy(-70, 0, { duration: 700 }),
      b.wait(450),
      b.dragBy(160, 0, { duration: 900 }),
      b.release({ click: false }),
      b.wait(500),
    ]
  }
  const span = config.maxWidth - config.minWidth
  // The demo starts at the widest container: what is said of the layouts must be true for this range.
  const startLayout = layoutFor(config.maxWidth, 'stage')
  const afterFirst = layoutFor(config.maxWidth - span * 0.45, 'stage')
  const afterSecond = layoutFor(config.maxWidth - span * 0.9, 'stage')
  return [
    b.mark('Wide'),
    b.caption(startLayout === 'Horizontal' ? 'The card sits in a wide container and uses its horizontal layout' : 'The card starts in the widest container this range allows'),
    b.pointer('mouse', { at: [0.88, 0.2] }),
    b.moveTo(HANDLE, { duration: 900 }),
    b.notice(plain ? 'The card asks for the width of the window, not of its container' : 'The card measures its container, not the window', { target: '[data-demo="container"]', placement: 'bottom', hold: 2000 }),
    ...b.press(),
    b.wait(200),
    b.mark('Narrow'),
    b.caption('Dragging the handle shrinks the container only'),
    b.dragBy(-span * 0.45, 0, { duration: 1500 }),
    ...(plain || afterFirst === 'Compact' ? [b.notice(plain ? 'The window is as wide as before, so the layout stays' : 'Below the first breakpoint the media moves on top: a compact layout', { target: '[data-demo="card"]', placement: 'top', hold: 2000 })] : []),
    b.dragBy(-span * 0.45, 0, { duration: 1500 }),
    ...(plain || afterSecond === 'Stacked' ? [b.notice(plain ? 'Picture and text are squeezed into the width that is left' : 'Narrower still: the stacked layout drops the description', { target: '[data-demo="card"]', placement: 'top', hold: 2000 })] : []),
    b.mark('Wide again'),
    b.caption(plain ? 'Widening the container gives the card its room back' : 'Widening the container brings the layouts back'),
    b.dragBy(span * 0.9, 0, { duration: 1800 }),
    b.release({ click: false }),
    b.wait(600),
    b.hidePointer(),
    b.caption(null),
  ]
}
