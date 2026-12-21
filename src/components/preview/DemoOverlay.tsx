import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { MouseIcon } from 'lucide-react'
import type { OverlayNotice, OverlayStore } from '@/engine/pointer-simulation/overlay-store'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import { NOTICE_INSET, placeNotice } from './notice-placement'
import type { NoticeLayout, NoticeRect } from './notice-placement'

/**
 * Presentation layer above a demonstration: simulated pointer, click/press/hold indicators, drag
 * path, key caps, captions and "What to Notice" annotations. It never receives pointer events. The engine
 * gives every position relative to the demo root; the overlay lies over the demo and moves with it, so
 * what it draws stays in place when the page scrolls.
 */
export function DemoOverlay({
  store,
  showCursor,
  compact,
  scale = 1,
  highlight,
  highlightLabel,
  demoRoot,
}: {
  store: OverlayStore
  showCursor: boolean
  compact: boolean
  /** Scale of a small card preview: the pointer shrinks with it, down to a size that can still be followed. */
  scale?: number
  /** Step Through: selector of the element(s) to outline. */
  highlight?: string
  highlightLabel?: string
  demoRoot: HTMLElement | null
}) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const size = Math.max(0.5, scale)
  const t = useT()

  /** A place in the demo (relative to the demo root) as a place in this overlay. */
  const toLocal = (x: number, y: number) => {
    const overlay = overlayRef.current?.getBoundingClientRect()
    const root = demoRoot?.getBoundingClientRect()
    return overlay && root ? { x: x + root.left - overlay.left, y: y + root.top - overlay.top } : { x, y }
  }

  useEffect(() => {
    return store.onPointer((pointer) => {
      const overlay = overlayRef.current
      const element = pointerRef.current
      if (!overlay || !element) return
      const root = demoRoot?.getBoundingClientRect()
      const rect = overlay.getBoundingClientRect()
      const x = pointer.x + (root ? root.left - rect.left : 0)
      const y = pointer.y + (root ? root.top - rect.top : 0)
      const pressed = pointer.pressed ? (pointer.kind === 'touch' ? 0.82 : 0.88) : 1
      element.style.transform = `translate3d(${x}px, ${y}px, 0)${size === 1 ? '' : ` scale(${size})`}`
      element.dataset.pressed = String(pointer.pressed)
      const visual = element.firstElementChild as HTMLElement | null
      if (visual) visual.style.transform = `scale(${pressed})`
      if (ringRef.current) {
        const circumference = 2 * Math.PI * 17
        ringRef.current.style.strokeDasharray = `${circumference}`
        ringRef.current.style.strokeDashoffset = `${circumference * (1 - (pointer.holdProgress ?? 0))}`
        ringRef.current.parentElement!.style.opacity = pointer.holdProgress === null ? '0' : '1'
      }
      if (scrollRef.current) scrollRef.current.style.opacity = pointer.scrolling ? '1' : '0'
    })
  }, [store, size, demoRoot])

  const visible = snapshot.pointerVisible && showCursor

  return (
    <div ref={overlayRef} className="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none" aria-hidden data-sim-ignore data-demo-overlay="">
      {highlight && demoRoot ? <StepHighlight selector={highlight} label={highlightLabel} root={demoRoot} overlay={overlayRef} /> : null}

      {snapshot.trail && snapshot.trail.length > 1 && showCursor ? (
        <svg className="absolute inset-0 size-full overflow-visible">
          <polyline
            points={snapshot.trail.map((p) => toLocal(p.x, p.y)).map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke="var(--accent-blue)"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="1 5"
            strokeLinecap="round"
          />
        </svg>
      ) : null}

      {showCursor
        ? snapshot.ripples.map((ripple) => {
            const p = toLocal(ripple.x, ripple.y)
            return (
              <span
                key={ripple.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-blue/70 [animation:uld-ripple_600ms_var(--ease-out)_forwards]"
                style={{ left: p.x, top: p.y, width: 36 * size, height: 36 * size }}
              />
            )
          })
        : null}

      <div
        ref={pointerRef}
        data-sim-pointer={visible ? 'visible' : 'hidden'}
        className={cn('absolute top-0 left-0 origin-top-left transition-opacity duration-200 will-change-transform', visible ? 'opacity-100' : 'opacity-0')}
      >
        <div className="transition-transform duration-100 ease-out">
          {snapshot.pointerKind === 'mouse' ? (
            <svg width="22" height="22" viewBox="0 0 22 22" className="-translate-x-[3px] -translate-y-[2px] drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)]">
              <path d="M4 2.5v15.2l3.9-3.6 2.5 5.7 2.6-1.1-2.5-5.6h5.3L4 2.5Z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          ) : (
            <span className="block size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/90 bg-accent-blue/25 shadow-[0_2px_10px_rgb(0_0_0/0.25)] backdrop-blur-[1px] transition-colors group-data-[pressed=true]:bg-accent-blue/45" />
          )}
        </div>
        <svg width="44" height="44" viewBox="0 0 44 44" className="absolute -top-[22px] -left-[22px] -rotate-90 opacity-0 transition-opacity duration-150">
          <circle cx="22" cy="22" r="17" fill="none" stroke="rgb(255 255 255 / 0.6)" strokeWidth="4" />
          <circle ref={ringRef} cx="22" cy="22" r="17" fill="none" stroke="var(--accent-blue)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div ref={scrollRef} className="absolute top-3 left-5 flex items-center gap-1 rounded-full bg-black/70 px-1.5 py-1 text-[10px] font-medium text-white opacity-0 transition-opacity duration-150">
          <MouseIcon className="size-3" />
          <span>{t('Scroll')}</span>
        </div>
      </div>

      {snapshot.keys.length > 0 ? (
        <div className={cn('absolute left-3 flex origin-bottom-left gap-1.5', compact ? 'bottom-2' : 'bottom-3')} style={size === 1 ? undefined : { transform: `scale(${size})`, left: 12 * size, bottom: 8 * size }}>
          {snapshot.keys.map((key) => (
            <kbd
              key={key.id}
              className="animate-scale-in inline-flex h-7 min-w-7 items-center justify-center rounded-md border border-black/10 bg-white/95 px-2 font-sans text-xs font-semibold text-neutral-800 shadow-[0_2px_0_rgb(0_0_0/0.12),0_4px_12px_rgb(0_0_0/0.12)] dark:border-white/10 dark:bg-neutral-800/95 dark:text-neutral-100"
            >
              {key.label}
            </kbd>
          ))}
        </div>
      ) : null}

      {snapshot.caption && !compact ? (
        <div className="absolute inset-x-0 bottom-3 flex justify-center px-4">
          <div key={snapshot.caption} ref={captionRef} className="animate-rise-in max-w-[90%] rounded-full bg-[color-mix(in_oklch,var(--foreground)_82%,transparent)] px-3 py-1.5 text-center text-xs font-medium text-background shadow-md backdrop-blur-sm">
            {snapshot.caption}
          </div>
        </div>
      ) : null}

      {!compact ? snapshot.notices.map((notice) => <NoticeCallout key={notice.id} notice={notice} toLocal={toLocal} overlay={overlayRef} caption={captionRef} />) : null}
    </div>
  )
}

function NoticeCallout({
  notice,
  toLocal,
  overlay,
  caption,
}: {
  notice: OverlayNotice
  toLocal: (x: number, y: number) => { x: number; y: number }
  overlay: React.RefObject<HTMLDivElement | null>
  caption: React.RefObject<HTMLDivElement | null>
}) {
  const labelRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<(NoticeLayout & { target: NoticeRect }) | null>(null)

  // Placed once, before the first paint, from the label's measured size: the anchor is a snapshot taken when the
  // notice was added, and the label must not jump when the caption changes underneath it.
  useLayoutEffect(() => {
    const label = labelRef.current
    const bounds = overlay.current?.getBoundingClientRect()
    if (!notice.anchor || !label || !bounds) return
    const corner = toLocal(notice.anchor.left, notice.anchor.top)
    const target = { x: corner.x, y: corner.y, w: notice.anchor.width, h: notice.anchor.height }
    const captionTop = caption.current ? caption.current.getBoundingClientRect().top - bounds.top : null
    const bottomInset = captionTop === null ? NOTICE_INSET : bounds.height - captionTop + 6
    setLayout({ target, ...placeNotice(target, { w: label.offsetWidth, h: label.offsetHeight }, { w: bounds.width, h: bounds.height, bottomInset }, notice.placement) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!notice.anchor) {
    return (
      <div className="animate-rise-in absolute top-3 left-1/2 max-w-[80%] -translate-x-1/2">
        <NoticeLabel text={notice.text} />
      </div>
    )
  }
  return (
    <>
      {layout ? (
        <svg className="animate-fade-in absolute inset-0 size-full overflow-visible">
          <rect x={layout.target.x - 4} y={layout.target.y - 4} width={layout.target.w + 8} height={layout.target.h + 8} rx="10" fill="none" stroke="var(--chart-4)" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1={layout.line.x1} y1={layout.line.y1} x2={layout.line.x2} y2={layout.line.y2} stroke="var(--chart-4)" strokeWidth="1.25" />
          <circle cx={layout.line.x1} cy={layout.line.y1} r="2.5" fill="var(--chart-4)" />
        </svg>
      ) : null}
      {/* Measured first (hidden at the corner, at its natural width), then placed. */}
      <div ref={labelRef} className="animate-rise-in absolute w-max max-w-[min(260px,70%)]" style={layout ? { left: layout.left, top: layout.top } : { left: 0, top: 0, visibility: 'hidden' }}>
        <NoticeLabel text={notice.text} />
      </div>
    </>
  )
}

function NoticeLabel({ text }: { text: string }) {
  const t = useT()
  return (
    <div
      className="rounded-lg border border-[color-mix(in_oklch,var(--chart-4)_45%,transparent)] bg-[color-mix(in_oklch,var(--popover)_94%,var(--chart-4))] px-2.5 py-1.5 text-[11.5px] leading-snug font-medium text-popover-foreground shadow-popover"
      data-demo-notice=""
    >
      <span className="mr-1 font-semibold text-warning-text">{t('Notice')}</span>
      {text}
    </div>
  )
}

function StepHighlight({ selector, label, root, overlay }: { selector: string; label?: string; root: HTMLElement; overlay: React.RefObject<HTMLDivElement | null> }) {
  const [rects, setRects] = useState<Array<{ x: number; y: number; w: number; h: number }>>([])
  useLayoutEffect(() => {
    let frame = 0
    let count = 0
    const measure = () => {
      const base = overlay.current?.getBoundingClientRect()
      if (!base) return
      const next = Array.from(root.querySelectorAll(selector))
        .slice(0, 6)
        .map((element) => {
          const r = element.getBoundingClientRect()
          return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height }
        })
      setRects((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
      // Track the element while its transition settles (~1 s), then stop.
      if (count++ < 70) frame = requestAnimationFrame(measure)
    }
    measure()
    return () => cancelAnimationFrame(frame)
  }, [selector, root, overlay])
  return (
    <>
      {rects.map((r, index) => (
        <div
          key={index}
          className="absolute rounded-[10px] border-2 border-accent-blue/80 shadow-[0_0_0_4px_color-mix(in_oklch,var(--accent-blue)_16%,transparent)] transition-[left,top,width,height] duration-200"
          style={{ left: r.x - 5, top: r.y - 5, width: r.w + 10, height: r.h + 10 }}
        >
          {index === 0 && label ? (
            <span className="absolute -top-6 left-0 rounded-md bg-accent-blue-solid px-1.5 py-0.5 font-mono text-[10.5px] whitespace-nowrap text-white" data-demo-step-label="">
              {label}
            </span>
          ) : null}
        </div>
      ))}
    </>
  )
}
