import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { CoffeeIcon, MapPinIcon, SearchIcon, StarIcon, XIcon } from 'lucide-react'
import { capturePointer, isSimulatedPointer, releasePointer, screenScale, useDemoClock, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn, clamp } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { BottomSheetConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const CLICK_AFTER_DRAG_MS = 400
const DETENTS = ['peek', 'half', 'full'] as const
type Detent = (typeof DETENTS)[number]
const LABEL: Record<Detent, string> = { peek: 'Peek', half: 'Half', full: 'Full' }
const EXTRA = 72 // sheet height beyond the full detent, revealed only while stretching
const RING = 'outline-2 outline-offset-2 outline-solid outline-focus'

const PLACES = [
  { name: 'Blue Heron Coffee', meta: '0.2 mi · Open until 6 PM', rating: '4.7' },
  { name: 'Pine & Pour', meta: '0.4 mi · Open until 8 PM', rating: '4.5' },
  { name: 'Fieldhouse Bakery', meta: '0.5 mi · Open until 4 PM', rating: '4.8' },
  { name: 'Common Grounds', meta: '0.7 mi · Open until 7 PM', rating: '4.4' },
  { name: 'Tidewater Roasters', meta: '0.9 mi · Open until 5 PM', rating: '4.6' },
  { name: 'Juniper Tea Room', meta: '1.1 mi · Open until 6 PM', rating: '4.9' },
  { name: 'Lantern Espresso', meta: '1.2 mi · Open until 9 PM', rating: '4.3' },
  { name: 'Morning Table', meta: '1.4 mi · Open until 3 PM', rating: '4.5' },
]

/** iOS-style resistance: the visible overshoot approaches `limit` asymptotically. */
function band(extra: number, limit = 64, c = 0.55) {
  return (1 - 1 / ((extra * c) / limit + 1)) * limit
}

function useFrameHeight(initial: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(initial)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    setHeight(element.clientHeight || initial)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setHeight(element.clientHeight || initial))
    observer.observe(element)
    return () => observer.disconnect()
  }, [initial])
  return [ref, height] as const
}

function MapLayer({ compact }: { compact: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 300 560" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <rect width="300" height="560" className="fill-muted" />
        <rect x="18" y="86" width="104" height="92" rx="14" className="fill-chart-2/15" />
        <path d="M196 0h104v150c-40 20-80 10-104-20z" className="fill-chart-1/15" />
        <g className="stroke-card" fill="none" strokeLinecap="round">
          <path d="M-10 200 L310 170" strokeWidth="14" />
          <path d="M140 -10 L170 570" strokeWidth="12" />
          <path d="M-10 330 L310 360" strokeWidth="10" />
          <path d="M60 -10 L30 570" strokeWidth="7" />
          <path d="M250 140 L270 570" strokeWidth="7" />
          <path d="M-10 90 L200 110" strokeWidth="6" />
          <path d="M-10 450 L310 430" strokeWidth="7" />
        </g>
      </svg>
      <MapPinIcon className="absolute left-[24%] top-[27%] size-6 fill-card text-destructive" />
      <MapPinIcon className="absolute left-[64%] top-[20%] size-6 fill-card text-destructive" />
      <MapPinIcon className="absolute left-[40%] top-[44%] size-6 fill-card text-destructive" />
      <span className="absolute left-[56%] top-[35%] size-3.5 rounded-full border-2 border-card bg-accent-blue shadow-sm" />
      {!compact ? (
        <div className="absolute inset-x-3 top-3 flex h-10 items-center gap-2 rounded-full bg-card px-3.5 text-[13px] text-muted-foreground shadow-md">
          <SearchIcon className="size-4" />
          {t('Search places')}
        </div>
      ) : (
        <div className="absolute inset-x-2 top-2 flex h-6 items-center gap-1.5 rounded-full bg-card px-2.5 text-[10px] text-muted-foreground shadow-sm">
          <SearchIcon className="size-3" />
          {t('Search places')}
        </div>
      )}
    </div>
  )
}

function PlaceRows({ compact, limit }: { compact: boolean; limit?: number }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {PLACES.slice(0, limit).map((place) => (
        <li key={place.name} className={cn('flex items-center gap-3 border-t border-separator', compact ? 'h-9' : 'h-[58px]')}>
          <span className={cn('flex shrink-0 items-center justify-center rounded-lg bg-chart-4/20 text-foreground', compact ? 'size-6' : 'size-9')} aria-hidden>
            <CoffeeIcon className={compact ? 'size-3' : 'size-4'} />
          </span>
          <span className="min-w-0 flex-1">
            <span className={cn('block truncate font-medium', compact ? 'text-[10.5px]' : 'text-[13.5px]')}>{place.name}</span>
            <span className={cn('block truncate text-muted-foreground', compact ? 'text-[9px]' : 'text-[12px]')}>{t(place.meta)}</span>
          </span>
          <span className={cn('flex shrink-0 items-center gap-0.5 text-muted-foreground tabular-nums', compact ? 'text-[9.5px]' : 'text-[12px]')}>
            <StarIcon className={cn('fill-chart-4 text-chart-4', compact ? 'size-2.5' : 'size-3')} aria-hidden />
            {formatNumber(Number(place.rating), { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </span>
        </li>
      ))}
    </ul>
  )
}

export default function BottomSheetDemo(props: DemoProps<BottomSheetConfig>) {
  return props.variant === 'baseline' ? <ModalSheet {...props} /> : <DetentSheet {...props} />
}

/* ———————————————————— Enhanced: detents + direct manipulation ———————————————————— */

function DetentSheet({ config, mode, step, size }: DemoProps<BottomSheetConfig>) {
  const compact = size === 'card'
  const uid = useId()
  const sheetId = `${uid}-sheet`
  const hintId = `${uid}-hint`
  const clock = useDemoClock()
  const reduced = useReducedMotionAlternative()
  const [frameRef, H] = useFrameHeight(compact ? 172 : 480)

  const sheetRef = useRef<HTMLDivElement>(null)
  const scrimRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  // When a drag ended: the click a mouse sends right after it must not cycle the detent, a later one (Enter) must.
  const draggedAt = useRef(-Infinity)
  const drag = useRef<null | { startY: number; scale: number; startV: number; moved: boolean; samples: Array<{ t: number; v: number }> }>(null)

  const [detent, setDetent] = useState<Detent>('peek')
  const [announce, setAnnounce] = useState('')
  const [kbd, setKbd] = useState(false)
  const [focused, setFocused] = useState(false)
  const active: Detent = mode === 'step' ? DETENTS[clamp(step, 0, 2)] : detent

  // The small card preview raises the lower detents so the first row of content is visible.
  const peekPct = compact ? Math.max(config.peek, 36) : config.peek
  const halfPct = compact ? Math.max(config.half, 62) : config.half
  const px: Record<Detent, number> = { peek: (H * peekPct) / 100, half: (H * halfPct) / 100, full: (H * config.full) / 100 }
  const sheetH = px.full + EXTRA
  const geo = useRef({ sheetH, peek: px.peek, full: px.full, scrim: config.scrim / 100 })
  const activeRef = useRef(active)
  const pxRef = useRef(px)
  useLayoutEffect(() => {
    geo.current = { sheetH, peek: px.peek, full: px.full, scrim: config.scrim / 100 }
    activeRef.current = active
    pxRef.current = px
  })

  const paint = (v: number) => {
    const g = geo.current
    if (sheetRef.current) sheetRef.current.style.transform = `translate3d(0, ${g.sheetH - v}px, 0)`
    if (scrimRef.current) {
      const progress = g.full > g.peek ? clamp((v - g.peek) / (g.full - g.peek), 0, 1) : 0
      scrimRef.current.style.opacity = String(progress * g.scrim)
    }
  }
  const spring = useSprings({ v: 0 }, { stiffness: config.stiffness, damping: config.damping, mass: 1 }, ({ v }) => paint(v))

  // Re-seat the sheet when the frame or the detent heights change.
  useLayoutEffect(() => {
    spring.jump({ v: pxRef.current[activeRef.current] })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [H, config.peek, config.half, config.full])

  const animateTo = useCallback(
    (target: number, velocity?: number) => {
      if (reduced) spring.jump({ v: target })
      else spring.set({ v: target }, velocity === undefined ? undefined : { v: velocity })
    },
    [reduced, spring],
  )

  const goTo = useCallback(
    (name: Detent, velocity?: number) => {
      setDetent(name)
      setAnnounce(name === 'peek' ? t('Places sheet peeking') : name === 'half' ? t('Places sheet half open') : t('Places sheet fully open'))
      animateTo(pxRef.current[name], velocity)
    },
    [animateTo],
  )

  // Step Through renders each detent deterministically through the same animation path.
  useEffect(() => {
    if (mode === 'step') animateTo(pxRef.current[DETENTS[clamp(step, 0, 2)]])
  }, [mode, step, animateTo])

  const nearest = (value: number): Detent => DETENTS.reduce((best, name) => (Math.abs(px[name] - value) < Math.abs(px[best] - value) ? name : best), 'peek' as Detent)

  const timeOf = (event: ReactPointerEvent) => (isSimulatedPointer(event) ? clock.time : event.timeStamp)

  const onDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (mode === 'step' || (event.pointerType === 'mouse' && event.button !== 0)) return
    // No capture yet: a press that stays a press must reach the handle's own click. onMove captures past 4 px.
    draggedAt.current = -Infinity
    const v = spring.get().v
    spring.jump({ v })
    drag.current = { startY: event.clientY, scale: screenScale(frameRef.current), startV: v, moved: false, samples: [{ t: timeOf(event), v }] }
  }
  const onMove = (event: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d) return
    // Released outside the sheet before it became a drag: nothing had captured the pointer, so nobody heard of it.
    if (!d.moved && event.buttons === 0) return onUp(event, true)
    // clientY is in screen pixels; the sheet height is in layout pixels (the stage may be shown scaled).
    const delta = (d.startY - event.clientY) / d.scale
    const raw = d.startV + delta
    if (!d.moved && Math.abs(delta) > 4) {
      d.moved = true
      capturePointer(event)
    }
    const t = timeOf(event)
    d.samples.push({ t, v: raw })
    while (d.samples.length > 2 && t - d.samples[0].t > 120) d.samples.shift()
    const g = geo.current
    spring.jump({ v: raw > g.full ? g.full + band(raw - g.full) : raw < g.peek ? g.peek - band(g.peek - raw) : raw })
  }
  const onUp = (event: ReactPointerEvent<HTMLElement>, cancelled = false) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    releasePointer(event)
    const t = timeOf(event)
    const raw = d.startV + (d.startY - event.clientY) / d.scale
    const recent = d.samples.filter((sample) => t - sample.t <= 100)
    let velocity = 0
    if (!cancelled && recent.length >= 2) {
      const first = recent[0]
      const last = recent[recent.length - 1]
      if (last.t > first.t) velocity = clamp(((last.v - first.v) / (last.t - first.t)) * 1000, -3000, 3000)
    }
    if (d.moved) draggedAt.current = performance.now()
    goTo(nearest(raw + (velocity * config.flick) / 1000), velocity)
  }

  const handlers = {
    onPointerDown: onDown,
    onPointerMove: onMove,
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => onUp(event),
    onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => onUp(event, true),
  }

  const step1 = (direction: 1 | -1) => {
    const index = clamp(DETENTS.indexOf(activeRef.current) + direction, 0, 2)
    goTo(DETENTS[index])
  }
  const onHandleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      step1(1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      step1(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goTo('peek')
    } else if (event.key === 'End') {
      event.preventDefault()
      goTo('full')
    }
  }
  const onHandleClick = () => {
    if (performance.now() - draggedAt.current < CLICK_AFTER_DRAG_MS) return
    goTo(DETENTS[(DETENTS.indexOf(activeRef.current) + 1) % 3])
  }

  const isFull = active === 'full'
  const dragZone = isFull ? {} : handlers

  return (
    <div
      className={cn('@container relative flex size-full items-center justify-center bg-card', compact ? 'p-2' : 'gap-8 p-4')}
      onKeyDownCapture={() => setKbd(true)}
      onPointerDownCapture={() => setKbd(false)}
    >
      <div
        ref={frameRef}
        data-demo="frame"
        className={cn('relative h-full shrink-0 overflow-hidden bg-muted shadow-md ring-1 ring-border', compact ? 'w-[148px] rounded-2xl' : 'max-h-[560px] w-[300px] max-w-full rounded-[28px]')}
      >
        <MapLayer compact={compact} />
        <div
          ref={scrimRef}
          data-demo="scrim"
          aria-hidden="true"
          onClick={() => isFull && goTo('half')}
          className="absolute inset-0 bg-black"
          style={{ opacity: 0, pointerEvents: isFull ? 'auto' : 'none' }}
        />
        <div
          ref={sheetRef}
          id={sheetId}
          data-demo="sheet"
          data-detent={active}
          role="region"
          aria-label={t('Nearby places')}
          className="absolute inset-x-0 bottom-0 flex flex-col rounded-t-[22px] bg-popover text-popover-foreground shadow-popover ring-1 ring-border will-change-transform"
          style={{ height: sheetH, transform: `translate3d(0, ${sheetH - px.peek}px, 0)` }}
        >
          <div data-demo="drag-zone" {...handlers} className="shrink-0 touch-none select-none">
            <button
              type="button"
              data-demo="handle"
              aria-label={t('Resize places sheet')}
              aria-describedby={hintId}
              aria-controls={sheetId}
              onClick={onHandleClick}
              onKeyDown={onHandleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className={cn(
                'mx-auto flex items-center justify-center rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-solid focus-visible:outline-focus',
                compact ? 'h-5 w-12' : 'h-7 w-16',
                kbd && focused && RING,
              )}
            >
              <span className={cn('rounded-full bg-muted-foreground/70', compact ? 'h-[3px] w-7' : 'h-1 w-9')} aria-hidden />
            </button>
            <span id={hintId} className="sr-only">
              {t('Currently {detent}. Arrow Up and Arrow Down change the height; Enter cycles through the heights.', { detent: t(LABEL[active]).toLowerCase() })}
            </span>
            <div className={cn('flex items-baseline justify-between', compact ? 'px-3 pb-1.5' : 'px-5 pb-3')}>
              <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[11.5px]' : 'text-[17px]')}>{t('Coffee nearby')}</h2>
              <span className={cn('text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[12.5px]')}>{t.n(PLACES.length, '{count} place', '{count} places')}</span>
            </div>
          </div>
          <div
            ref={scrollRef}
            data-demo="scroller"
            role="region"
            aria-label={t('Places list')}
            tabIndex={isFull ? 0 : -1}
            {...dragZone}
            className={cn(
              'min-h-0 flex-1 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus',
              compact ? 'px-3' : 'px-5',
              isFull ? 'touch-pan-y overflow-y-auto overscroll-contain' : 'touch-none overflow-hidden',
            )}
            style={{ paddingBottom: EXTRA + 8 }}
          >
            <PlaceRows compact={compact} limit={compact ? 4 : undefined} />
          </div>
        </div>
      </div>

      {!compact ? (
        <div aria-hidden="true" className="relative hidden h-full max-h-[560px] w-40 shrink-0 @xl:block">
          {DETENTS.slice()
            .reverse()
            .map((name) => (
              <div key={name} className="absolute left-0 flex items-center gap-2 text-[12px]" style={{ top: H - px[name] }}>
                <span className={cn('h-px w-6', active === name ? 'bg-foreground' : 'bg-border')} />
                <span className={cn(active === name ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                  {t('{detent} · {percent}%', { detent: t(LABEL[name]), percent: Math.round(px[name] / H * 100) })}
                </span>
              </div>
            ))}
        </div>
      ) : null}

      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

/* ———————————————————— Baseline: a modal sheet that is either open or closed ———————————————————— */

function ModalSheet({ size }: DemoProps<BottomSheetConfig>) {
  const compact = size === 'card'
  const uid = useId()
  const titleId = `${uid}-title`
  const [frameRef] = useFrameHeight(compact ? 172 : 480)
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)

  useLayoutEffect(() => {
    if (open) sheetRef.current?.focus({ preventScroll: true })
    else if (wasOpen.current) triggerRef.current?.focus({ preventScroll: true })
    wasOpen.current = open
  }, [open])

  return (
    <div className={cn('relative flex size-full items-center justify-center bg-card', compact ? 'p-2' : 'p-4')}>
      <div
        ref={frameRef}
        data-demo="frame"
        className={cn('relative h-full shrink-0 overflow-hidden bg-muted shadow-md ring-1 ring-border', compact ? 'w-[148px] rounded-2xl' : 'max-h-[560px] w-[300px] max-w-full rounded-[28px]')}
      >
        <div inert={open}>
          <MapLayer compact={compact} />
          <button
            ref={triggerRef}
            type="button"
            data-demo="handle"
            onClick={() => setOpen(true)}
            className={cn(
              'absolute left-1/2 -translate-x-1/2 rounded-full bg-primary font-medium text-primary-foreground shadow-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus',
              compact ? 'bottom-3 h-6 px-3 text-[10px]' : 'bottom-6 h-10 px-5 text-[13px]',
            )}
          >
            {t('Show places')}
          </button>
        </div>
        <div
          data-demo="scrim"
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="absolute inset-0 bg-black transition-opacity duration-300"
          style={{ opacity: open ? 0.4 : 0, pointerEvents: open ? 'auto' : 'none' }}
        />
        <div
          ref={sheetRef}
          data-demo="sheet"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(false)
          }}
          className="absolute inset-x-0 bottom-0 flex flex-col rounded-t-[22px] bg-popover text-popover-foreground shadow-popover ring-1 ring-border outline-none"
          style={{
            height: '62%',
            transform: open ? 'none' : 'translateY(100%)',
            visibility: open ? 'visible' : 'hidden',
            transition: `transform 300ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${open ? 0 : 300}ms`,
          }}
        >
          <div className={cn('flex shrink-0 items-center justify-between', compact ? 'px-3 pt-2 pb-1.5' : 'px-5 pt-4 pb-3')}>
            <h2 id={titleId} className={cn('font-semibold tracking-tight', compact ? 'text-[11.5px]' : 'text-[17px]')}>
              {t('Coffee nearby')}
            </h2>
            <button
              type="button"
              data-demo="close"
              aria-label={t('Close places')}
              onClick={() => setOpen(false)}
              className="flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus"
            >
              <XIcon className="size-4" aria-hidden />
            </button>
          </div>
          <div data-demo="scroller" role="region" aria-label={t('Places list')} tabIndex={open ? 0 : -1} className={cn('min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus', compact ? 'px-3' : 'px-5')}>
            <PlaceRows compact={compact} limit={compact ? 4 : undefined} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ———————————————————— Script ———————————————————— */

const HANDLE = '[data-demo="handle"]'

/**
 * A point (relative to the demo, in screen pixels like every measured target) where the handle sits when the sheet
 * shows `fraction` of the frame. The handle offset and `lift` are layout pixels and are scaled to the screen.
 */
const handleAt = (fraction: number, lift = 0) => (root: HTMLElement) => {
  const frame = root.querySelector<HTMLElement>('[data-demo="frame"]')
  if (!frame) return root
  const f = frame.getBoundingClientRect()
  const r = root.getBoundingClientRect()
  const k = screenScale(frame)
  const handleHeight = f.width / k < 200 ? 10 : 14
  return { x: f.left - r.left + f.width / 2, y: f.bottom - r.top - f.height * fraction + (handleHeight - lift) * k }
}

export const script: ScriptFactory<BottomSheetConfig> = (b, { size, variant, config }) => {
  const peek = (size === 'card' ? Math.max(config.peek, 36) : config.peek) / 100
  const half = (size === 'card' ? Math.max(config.half, 62) : config.half) / 100
  const full = config.full / 100
  const linear = (t: number) => t

  if (variant === 'baseline') {
    if (size === 'card') {
      return [
        ...b.tap(HANDLE, { moveDuration: 700 }),
        b.wait(1100),
        ...b.tap('[data-demo="scrim"]', { moveDuration: 600 }),
        b.wait(900),
      ]
    }
    return [
      b.mark('Open'),
      b.caption('A modal sheet is either closed or open'),
      b.pointer('touch', { at: [0.5, 0.9] }),
      ...b.tap(HANDLE, { moveDuration: 900 }),
      b.wait(700),
      b.notice('One fixed height: no peek, no half state, nothing to drag', { hold: 2200 }),
      b.scroll('[data-demo="scroller"]', { to: 'end', duration: 1000 }),
      b.wait(500),
      b.caption('Dismiss it to get back to the map'),
      ...b.tap('[data-demo="close"]', { moveDuration: 800 }),
      b.wait(1000),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  if (size === 'card') {
    return [
      b.pointer('touch', { at: [0.5, 0.9] }),
      b.moveTo(HANDLE, { duration: 500, kind: 'touch' }),
      ...b.press(),
      b.wait(80),
      b.drag(handleAt(half), { duration: 600 }),
      b.wait(120),
      b.release({ click: false }),
      b.wait(500),
      ...b.press(HANDLE, { moveDuration: 450 }),
      b.drag(handleAt(half + 0.12), { duration: 150, easing: linear }),
      b.release({ click: false }),
      b.wait(1100),
    ]
  }

  return [
    b.mark('Drag'),
    b.caption('Drag the handle: the sheet follows the finger one to one'),
    b.pointer('touch', { at: [0.5, 0.95] }),
    b.moveTo(HANDLE, { duration: 800, kind: 'touch' }),
    ...b.press(),
    b.wait(120),
    b.drag(handleAt(peek + (half - peek) * 0.7), { duration: 900 }),
    b.notice('The scrim darkens as the sheet rises', { hold: 1600 }),
    b.wait(1100),
    b.release({ click: false }),
    b.wait(250),
    b.notice('On release it settles into the nearest detent', { hold: 1600 }),
    b.wait(800),
    b.mark('Flick'),
    b.caption(config.flick > 0 ? 'A quick flick carries past the next detent' : 'Without flick projection, only the position decides, however quick the flick'),
    ...b.press(HANDLE, { moveDuration: 600 }),
    b.drag(handleAt(half + 0.12), { duration: 150, easing: linear }),
    b.release({ click: false }),
    b.wait(1000),
    b.mark('Scroll'),
    b.caption('Only the full sheet scrolls its content'),
    b.scroll('[data-demo="scroller"]', { to: 'end', duration: 1200 }),
    b.wait(300),
    b.scroll('[data-demo="scroller"]', { to: 'start', duration: 500 }),
    b.mark('Resistance'),
    b.caption('Pulling past the top meets resistance and springs back'),
    ...b.press(HANDLE, { moveDuration: 600 }),
    b.drag(handleAt(full + 0.14), { duration: 600 }),
    b.wait(400),
    b.release({ click: false }),
    b.wait(900),
    b.mark('Keyboard'),
    b.caption('The handle is a button: arrow keys move between detents'),
    b.tab({ to: HANDLE }),
    b.key('ArrowDown'),
    b.wait(500),
    b.key('ArrowDown'),
    b.notice('Same detents, no dragging required', { target: HANDLE, placement: 'auto', hold: 1600 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}

export const steps: StepDefinition[] = [
  { title: 'Peek', description: 'The sheet shows just enough to hint at its content. The map stays fully usable and the scrim is off.', highlight: '[data-demo="sheet"]', property: 'translateY(sheet − peek)' },
  { title: 'Half', description: 'Dragging up or flicking lands on the middle detent: a list preview with the map still visible above.', highlight: '[data-demo="sheet"]', property: 'translateY(sheet − half)' },
  { title: 'Full', description: 'At the full detent the scrim is darkest and the inner content scrolls on its own.', highlight: '[data-demo="scroller"]', property: 'overflow-y: auto' },
]
