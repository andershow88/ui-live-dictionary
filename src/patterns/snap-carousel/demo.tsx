import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, ClockIcon, MountainIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, showsFocus, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SnapCarouselConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Trail = { id: string; title: string; area: string; length: string; time: string; hue: number }

const TRAILS: Trail[] = [
  { id: 'cedar', title: 'Cedar Ridge Loop', area: 'Alder Hills', length: '8.4 km', time: '2 h 30', hue: 150 },
  { id: 'glass', title: 'Glass Lake Shore', area: 'North Basin', length: '5.1 km', time: '1 h 20', hue: 230 },
  { id: 'fern', title: 'Fern Hollow', area: 'Alder Hills', length: '3.7 km', time: '55 min', hue: 175 },
  { id: 'summit', title: 'Summit Saddle', area: 'High Range', length: '12.9 km', time: '5 h 10', hue: 30 },
  { id: 'quarry', title: 'Old Quarry Path', area: 'Stone Valley', length: '6.2 km', time: '1 h 45', hue: 300 },
  { id: 'meadow', title: 'Meadow Traverse', area: 'High Range', length: '9.8 km', time: '3 h 05', hue: 95 },
  { id: 'harbor', title: 'Harbor Headland', area: 'East Coast', length: '7.0 km', time: '2 h 00', hue: 205 },
  { id: 'ember', title: 'Ember Canyon', area: 'Stone Valley', length: '10.6 km', time: '3 h 40', hue: 55 },
]

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export default function SnapCarouselDemo({ config, variant, size }: DemoProps<SnapCarouselConfig>) {
  const regionId = useId()
  const compact = size === 'card'
  const snapping = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const perPage = compact ? 2 : config.perPage
  const peek = compact ? 34 : config.peek
  const gap = compact ? 10 : config.gap
  const trails = compact ? TRAILS.slice(0, 6) : TRAILS
  const pages = Math.ceil(trails.length / perPage)

  const scrollerRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startX: number; startLeft: number; scale: number; moved: boolean } | null>(null)
  const [state, setState] = useState({ page: 0, atStart: true, atEnd: false })
  const [dragging, setDragging] = useState(false)
  const [focusRing, setFocusRing] = useState(false)

  const read = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const pageWidth = Math.max(1, el.clientWidth - peek)
    const atStart = el.scrollLeft <= 1
    const atEnd = max <= 1 || el.scrollLeft >= max - 1
    const page = atEnd ? pages - 1 : clamp(Math.round(el.scrollLeft / pageWidth), 0, pages - 1)
    setState((prev) => (prev.page === page && prev.atStart === atStart && prev.atEnd === atEnd ? prev : { page, atStart, atEnd }))
  }, [pages, peek])

  useLayoutEffect(() => {
    read()
  }, [read, perPage, gap, trails.length])

  const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth'

  const goToPage = useCallback(
    (page: number) => {
      const el = scrollerRef.current
      if (!el) return
      const max = el.scrollWidth - el.clientWidth
      const first = el.children[clamp(page, 0, pages - 1) * perPage] as HTMLElement | undefined
      el.scrollTo({ left: clamp(first?.offsetLeft ?? 0, 0, max), behavior })
    },
    [pages, perPage, behavior],
  )
  const step = (direction: 1 | -1) => goToPage(state.page + direction)

  useDemoApi({ next: () => step(1), prev: () => step(-1) })

  // Releasing a mouse drag: with snapping, the scroll container settles on the nearest card; without it, it stays where it is.
  const settle = () => {
    const el = scrollerRef.current
    if (!el || !snapping) return
    const max = el.scrollWidth - el.clientWidth
    let best = 0
    let distance = Infinity
    for (const child of Array.from(el.children) as HTMLElement[]) {
      const d = Math.abs(child.offsetLeft - el.scrollLeft)
      if (d < distance) {
        distance = d
        best = child.offsetLeft
      }
    }
    el.scrollTo({ left: clamp(best, 0, max), behavior })
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || event.pointerType === 'touch') return
    const el = scrollerRef.current
    if (!el) return
    capturePointer(event)
    drag.current = { startX: event.clientX, startLeft: el.scrollLeft, scale: screenScale(el), moved: false }
    setDragging(true)
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = scrollerRef.current
    if (!d || !el) return
    d.moved = true
    // clientX is in screen pixels, scrollLeft in layout pixels (the stage may be shown scaled).
    el.scrollLeft = d.startLeft - (event.clientX - d.startX) / d.scale
  }
  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    releasePointer(event)
    drag.current = null
    setDragging(false)
    settle()
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    setFocusRing(true)
    const el = scrollerRef.current
    if (!el) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      step(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      step(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goToPage(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      goToPage(pages - 1)
    }
  }

  const cardBasis = `calc((100% - ${peek}px - ${perPage * gap}px) / ${perPage})`
  const maxWidth = compact ? 290 : perPage * 250 + perPage * gap + peek
  const iconButton = cn(
    'flex items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-focus',
    compact ? 'size-6' : 'size-8',
  )

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden px-4" onPointerDown={() => setFocusRing(false)}>
      <div className="w-full" style={{ maxWidth }}>
        <div className={cn('flex items-end justify-between px-0.5', compact ? 'mb-1.5' : 'mb-3')}>
          <div>
            {!compact ? <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Recommended for you')}</div> : null}
            <h2 id={`${regionId}-title`} className={cn('m-0 font-semibold text-foreground', compact ? 'text-[12px]' : 'text-[15px]')}>
              {t('Featured trails')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={cn('mr-1 text-muted-foreground tabular-nums', compact ? 'text-[10px]' : 'text-xs')} aria-live="polite" data-demo="counter">
              {t('Page {page} of {pages}', { page: state.page + 1, pages })}
            </span>
            <button type="button" data-demo="prev" aria-label={t('Previous page')} aria-disabled={state.atStart} tabIndex={compact ? -1 : 0} onClick={() => !state.atStart && step(-1)} className={cn(iconButton, state.atStart && 'opacity-40')}>
              <ChevronLeftIcon className={compact ? 'size-3.5' : 'size-4'} aria-hidden />
            </button>
            <button type="button" data-demo="next" aria-label={t('Next page')} aria-disabled={state.atEnd} tabIndex={compact ? -1 : 0} onClick={() => !state.atEnd && step(1)} className={cn(iconButton, state.atEnd && 'opacity-40')}>
              <ChevronRightIcon className={compact ? 'size-3.5' : 'size-4'} aria-hidden />
            </button>
          </div>
        </div>

        <div
          ref={scrollerRef}
          data-demo="scroller"
          data-snap={snapping ? config.strictness : 'none'}
          role="region"
          aria-roledescription={t('carousel')}
          aria-labelledby={`${regionId}-title`}
          tabIndex={compact ? -1 : 0}
          onScroll={read}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onFocus={(event) => {
            if (event.currentTarget === event.target && showsFocus(event.currentTarget)) setFocusRing(true)
          }}
          onBlur={() => setFocusRing(false)}
          className={cn(
            'relative flex overflow-x-auto overflow-y-hidden rounded-xl outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            'focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]',
            focusRing && 'ring-2 ring-focus ring-offset-2 ring-offset-[var(--canvas)]',
            dragging ? 'cursor-grabbing select-none' : 'cursor-grab',
          )}
          style={{
            gap,
            scrollSnapType: snapping && !dragging ? `x ${config.strictness}` : 'none',
            overscrollBehaviorX: 'contain',
            touchAction: 'pan-x pan-y',
          }}
        >
          {trails.map((trail, index) => (
            <div
              key={trail.id}
              role="group"
              aria-roledescription={t('slide')}
              aria-label={t('{index} of {total}', { index: index + 1, total: trails.length })}
              data-demo={`slide-${index}`}
              className="shrink-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm"
              style={{ flexBasis: cardBasis, scrollSnapAlign: snapping ? 'start' : undefined }}
            >
              <div
                className={cn('flex items-center justify-center', compact ? 'h-[58px]' : 'h-28')}
                style={{ background: `linear-gradient(140deg, oklch(0.86 0.07 ${trail.hue}), oklch(0.66 0.12 ${trail.hue + 25}))` }}
                aria-hidden
              >
                <MountainIcon className={cn('text-white/90', compact ? 'size-5' : 'size-8')} strokeWidth={1.5} />
              </div>
              <div className={compact ? 'p-2' : 'p-3.5'}>
                <div className={cn('truncate font-semibold text-foreground', compact ? 'text-[11px]' : 'text-[13.5px]')}>{trail.title}</div>
                <div className={cn('truncate text-muted-foreground', compact ? 'text-[9.5px]' : 'text-xs')}>{trail.area}</div>
                <div className={cn('flex items-center gap-1.5 text-muted-foreground tabular-nums', compact ? 'mt-1 text-[9.5px]' : 'mt-2.5 text-xs')}>
                  <ClockIcon className={compact ? 'size-2.5' : 'size-3'} aria-hidden />
                  {t(trail.time)} · {t(trail.length)}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={cn('flex items-center justify-center', compact ? 'mt-1' : 'mt-2.5')} data-demo="dots">
          {Array.from({ length: pages }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={t('Go to page {page}', { page: index + 1 })}
              aria-current={state.page === index ? 'true' : undefined}
              tabIndex={compact ? -1 : 0}
              onClick={() => goToPage(index)}
              className={cn('group flex items-center justify-center outline-none', compact ? 'size-4' : 'size-6')}
            >
              <span className={cn('rounded-full transition-[width,background-color] duration-200 group-focus-visible:ring-2 group-focus-visible:ring-focus group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[var(--canvas)]', compact ? 'h-1' : 'h-1.5', state.page === index ? (compact ? 'w-3' : 'w-5') + ' bg-foreground' : (compact ? 'w-1' : 'w-1.5') + ' bg-border')} />
            </button>
          ))}
        </div>
        {!compact ? (
          <p className="mt-1 px-0.5 text-center text-xs text-muted-foreground">
            {snapping ? t('Drag, use the arrows or press Left and Right: the row always settles on a card.') : t('Without snapping the row stops wherever the gesture ends, often between two cards.')}
          </p>
        ) : null}
      </div>
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'

export const script: ScriptFactory<SnapCarouselConfig> = (b, { variant, size, config }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.2] }),
      ...b.click('[data-demo="next"]', { moveDuration: 600 }),
      b.wait(800),
      b.moveTo({ selector: SCROLLER, anchor: [0.7, 0.5] }, { duration: 500 }),
      ...b.press(),
      b.dragBy(-70, 0, { duration: 600 }),
      b.release({ click: false }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Buttons'),
    b.caption('The next button scrolls the row by one page'),
    b.pointer('mouse', { at: [0.9, 0.15] }),
    ...b.click('[data-demo="next"]', { moveDuration: 800 }),
    b.notice(plain ? 'A button knows where the next page begins; a gesture does not' : config.strictness === 'mandatory' ? 'Cards land exactly on their snap points; the next card stays partly visible' : 'Cards settle on a snap point when a scroll ends near one; the next card stays partly visible', { target: SCROLLER, placement: 'top', hold: 2400 }),
    b.wait(900),
    b.mark('Drag'),
    b.caption(plain ? 'A drag stays where it ends: the cards are cut in half' : 'A drag that ends between two cards settles on the nearest one'),
    b.moveTo({ selector: SCROLLER, anchor: [0.75, 0.45] }, { duration: 700 }),
    ...b.press(),
    b.wait(150),
    b.dragBy(-150, 0, { duration: 900 }),
    b.wait(250),
    b.release({ click: false }),
    b.wait(900),
    b.mark('Keyboard'),
    b.caption('Left and Right Arrow move by one page; the dots follow'),
    b.focus(SCROLLER),
    b.key('ArrowRight'),
    b.notice('The pagination dots and the page counter follow the scroll position', { target: '[data-demo="dots"]', placement: 'top', hold: 2200 }),
    b.wait(600),
    b.key('ArrowLeft'),
    b.wait(900),
    b.hidePointer(),
    b.caption(null),
  ]
}
