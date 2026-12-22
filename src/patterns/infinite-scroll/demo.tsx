import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDownIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, LoaderCircleIcon } from 'lucide-react'
import { focusWithin, useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory, ScriptItem } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { InfiniteScrollConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const AREAS = ['Billing API', 'Search index', 'Mobile app 4.8', 'Export service', 'Webhooks', 'Dashboard', 'Auth service', 'Notifications']
const EVENTS = [
  'latency is back to normal',
  'shipped to all workspaces',
  'scheduled maintenance completed',
  'got a new rate limit',
  'is now in public beta',
  'fixed an intermittent timeout',
  'added audit log entries',
  'moved to the new region',
]
const PEOPLE = ['Mara Lindqvist', 'Tomas Reyes', 'Ines Okafor', 'Jonas Weber', 'Priya Nair', 'Callum Doyle', 'Sofia Marin', 'Henrik Aalto']
const TONES = ['bg-accent-blue/15 text-accent-blue-text', 'bg-success/15 text-success-text', 'bg-warning/20 text-foreground', 'bg-muted text-muted-foreground']

type Update = { id: number; title: string; author: string; initials: string; time: string; tone: string }

function ago(index: number) {
  const minutes = 4 + index * 17
  return minutes < 60 ? t('{minutes} min ago', { minutes }) : t('{hours} h ago', { hours: Math.floor(minutes / 60) })
}

function makeUpdate(index: number): Update {
  const author = PEOPLE[(index * 3 + 1) % PEOPLE.length]
  return {
    id: index,
    title: t('{area} {event}', { area: t(AREAS[index % 8]), event: t(EVENTS[(index + Math.floor(index / 8)) % 8]) }),
    author,
    initials: author
      .split(' ')
      .map((part) => part[0])
      .join(''),
    time: ago(index),
    tone: TONES[index % TONES.length],
  }
}

const ROW_H = { stage: 58, card: 38 }

function SkeletonRow({ compact }: { compact: boolean }) {
  return (
    <div aria-hidden data-demo="skeleton" className="flex items-center gap-3 border-b border-separator px-4" style={{ height: compact ? ROW_H.card : ROW_H.stage }}>
      <span className={cn('shrink-0 rounded-full bg-muted', compact ? 'size-5' : 'size-8')} />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className={cn('block rounded-md bg-muted', compact ? 'h-2 w-3/4' : 'h-2.5 w-3/4')} />
        {compact ? null : <span className="block h-2 w-2/5 rounded-md bg-muted" />}
      </span>
    </div>
  )
}

export default function InfiniteScrollDemo({ config, variant, size }: DemoProps<InfiniteScrollConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const uid = useId()
  const titleId = `${uid}-title`
  const total = config.pageSize * config.pages
  const initial = config.pageSize * 2

  const scrollerRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [count, setCount] = useState(initial)
  const [loading, setLoading] = useState(false)
  const [autoUsed, setAutoUsed] = useState(0)
  const [announcement, setAnnouncement] = useState('')
  const [pageState, setPage] = useState(1)
  // A page count lowered in the configuration while a later page is shown leaves the last page, not a page that does not exist.
  const page = Math.min(pageState, config.pages)
  const busy = useRef(false)
  const shown = useRef(initial)
  const configRef = useLatest(config)

  const loadMore = (source: 'auto' | 'button') => {
    if (busy.current || shown.current >= total) return
    busy.current = true
    if (source === 'button') {
      focusNew.current = true
      scrollerRef.current?.focus({ preventScroll: true })
    }
    setLoading(true)
    if (source === 'auto') setAutoUsed((used) => used + 1)
    timers.after(configRef.current.latency, () => {
      const next = Math.min(total, shown.current + configRef.current.pageSize)
      const added = next - shown.current
      shown.current = next
      busy.current = false
      setCount(next)
      setLoading(false)
      setAnnouncement(t('{added} more updates loaded. Showing {next} of {total}.', { added, next, total }))
    })
  }
  const loadMoreRef = useLatest(loadMore)
  // A smaller configuration (fewer pages, smaller pages) while more is shown ends the list at the new total.
  useEffect(() => {
    if (shown.current <= total) return
    shown.current = total
    setCount(total)
  }, [total])
  // The button disappears while a page loads: its focus waits in the list and goes to the first new item.
  const focusNew = useRef(false)

  // The sentinel is observed relative to the scroll container, not the browser viewport.
  useEffect(() => {
    const root = scrollerRef.current
    const sentinel = sentinelRef.current
    if (!enhanced || !root || !sentinel || loading || count >= total || autoUsed >= config.autoLoads) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMoreRef.current('auto')
      },
      { root, rootMargin: `0px 0px ${config.prefetch}px 0px` },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [enhanced, loading, count, total, autoUsed, config.autoLoads, config.prefetch, loadMoreRef])

  // New rows fade in once, staggered.
  const animatedCount = useRef(initial)
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!enhanced || !scroller || count <= animatedCount.current) {
      animatedCount.current = count
      return
    }
    const from = animatedCount.current
    animatedCount.current = count
    if (focusNew.current) {
      focusNew.current = false
      // Whoever has gone somewhere else in the meantime stays there.
      if (focusWithin(scroller)) scroller.querySelector<HTMLElement>(`[data-idx="${from}"]`)?.focus({ preventScroll: true })
    }
    scroller.querySelectorAll<HTMLElement>('[data-idx]').forEach((row) => {
      const index = Number(row.dataset.idx)
      if (index < from) return
      const delay = reduced ? 0 : (index - from) * 45
      row.animate(reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], {
        duration: reduced ? 120 : 320,
        delay,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'backwards',
      })
    })
  }, [count, enhanced, reduced])

  // Baseline: numbered pagination replaces the list and resets the scroll position.
  const [pageLoading, setPageLoading] = useState(false)
  const goTo = (next: number) => {
    if (next === page || next < 1 || next > config.pages || pageLoading) return
    setPageLoading(true)
    scrollerRef.current?.scrollTo({ top: 0 })
    timers.after(Math.min(config.latency, 700), () => {
      setPage(next)
      setPageLoading(false)
      setAnnouncement(t('Page {page} of {pages}.', { page: next, pages: config.pages }))
    })
  }

  const rowHeight = compact ? ROW_H.card : ROW_H.stage
  const visible = enhanced ? Array.from({ length: count }, (_, i) => makeUpdate(i)) : Array.from({ length: config.pageSize }, (_, i) => makeUpdate((page - 1) * config.pageSize + i))
  const hasMore = count < total

  const row = (item: Update, index: number) => (
    <li key={item.id} data-idx={index} tabIndex={-1} className="flex items-center gap-3 border-b border-separator px-4 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset" style={{ height: rowHeight }}>
      <span className={cn('flex shrink-0 items-center justify-center rounded-full font-semibold', item.tone, compact ? 'size-5 text-[8px]' : 'size-8 text-[11px]')}>{item.initials}</span>
      <div className="min-w-0 flex-1">
        <div className={cn('truncate font-medium text-foreground', compact ? 'text-[11px]' : 'text-[13.5px]')}>{item.title}</div>
        {compact ? null : <div className="truncate text-[12px] text-muted-foreground">{item.author}</div>}
      </div>
      <span className={cn('shrink-0 text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-[12px]')}>{item.time}</span>
    </li>
  )

  return (
    <div className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-2.5' : 'p-5')}>
      <div className={cn('flex w-[min(540px,100%)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md', compact ? 'h-full' : 'h-full max-h-[440px]')}>
        <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-7 px-3' : 'h-12 px-4')}>
          <h2 id={titleId} className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[11px]' : 'text-[14px]')}>
            {t('Platform updates')}
          </h2>
          <span data-demo="count" className={cn('text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-[12px]')}>
            {enhanced ? t('{count} of {total}', { count, total }) : t('Page {page} of {pages}', { page, pages: config.pages })}
          </span>
        </div>

        <div
          ref={scrollerRef}
          data-demo="scroller"
          role="region"
          aria-labelledby={titleId}
          tabIndex={0}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
        >
          {enhanced || !pageLoading ? (
            <ul aria-busy={loading} className="m-0 list-none p-0">
              {visible.map(row)}
            </ul>
          ) : (
            <div role="status" data-demo="page-loading" className="flex items-center justify-center gap-2 text-muted-foreground" style={{ height: rowHeight * config.pageSize }}>
              <LoaderCircleIcon className="size-4 animate-spin" />
              <span className="text-[12px]">{t('Loading page…')}</span>
            </div>
          )}
          {enhanced ? (
            <>
              <div ref={sentinelRef} data-demo="sentinel" aria-hidden className="h-px" />
              {loading ? (
                <div data-demo="skeletons" className={reduced ? '' : 'animate-pulse'}>
                  {Array.from({ length: Math.min(config.pageSize, 3) }, (_, i) => (
                    <SkeletonRow key={i} compact={compact} />
                  ))}
                </div>
              ) : hasMore ? (
                <div className="flex items-center justify-center" style={{ height: rowHeight + 8 }}>
                  <button
                    type="button"
                    data-demo="load-more"
                    onClick={() => loadMore('button')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg border border-border bg-background font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
                      compact ? 'h-6 px-2.5 text-[10px]' : 'h-8 px-3 text-[12.5px]',
                    )}
                  >
                    <ArrowDownIcon className={compact ? 'size-3' : 'size-3.5'} />
                    {t('Load more updates')}
                  </button>
                </div>
              ) : (
                <div data-demo="end" className={cn('flex items-center justify-center gap-1.5 text-muted-foreground', compact ? 'h-8 text-[10px]' : 'h-14 text-[12.5px]')}>
                  <CheckIcon className={compact ? 'size-3' : 'size-3.5'} />
                  {t('You’re all caught up — {total} updates', { total })}
                </div>
              )}
            </>
          ) : null}
        </div>

        {enhanced ? (
          <div data-demo="footer" className={cn('flex shrink-0 items-center justify-between border-t border-separator bg-muted/40 text-muted-foreground', compact ? 'h-6 px-3 text-[9px]' : 'h-10 px-4 text-[12px]')}>
            <span>{t('Status page · Changelog')}</span>
            <button type="button" className={cn('rounded-md px-1.5 font-medium text-accent-blue-text outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-4' : 'h-6')}>
              {t('Subscribe')}
            </button>
          </div>
        ) : (
          <nav
            aria-label={t('Pagination')}
            data-demo="pager"
            className={cn('flex shrink-0 items-center justify-center gap-1 border-t border-separator', compact ? 'h-7' : 'h-11')}
          >
            <button type="button" aria-label={t('Previous page')} disabled={page === 1} onClick={() => goTo(page - 1)} className="flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-40">
              <ChevronLeftIcon className="size-3.5" />
            </button>
            {Array.from({ length: config.pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                data-demo={`page-${n}`}
                aria-label={t('Page {n}', { n })}
                aria-current={n === page ? 'page' : undefined}
                onClick={() => goTo(n)}
                className={cn(
                  'flex size-6 items-center justify-center rounded-md text-[12px] font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-focus',
                  n === page ? 'bg-foreground text-background' : 'text-foreground',
                )}
              >
                {n}
              </button>
            ))}
            <button type="button" aria-label={t('Next page')} disabled={page === config.pages} onClick={() => goTo(page + 1)} className="flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-40">
              <ChevronRightIcon className="size-3.5" />
            </button>
          </nav>
        )}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'

export const script: ScriptFactory<InfiniteScrollConfig> = (b, { config, variant, size }) => {
  const loads = Math.max(0, config.pages - 2)
  const settle = config.latency + 150 + config.pageSize * 45 + 400

  if (variant === 'baseline') {
    const wait = Math.min(config.latency, 700) + 450
    if (size === 'card') {
      return [b.pointer('mouse', { at: [0.7, 0.6] }), ...b.click('[data-demo="page-2"]', { moveDuration: 600 }), b.wait(wait), ...b.click('[data-demo="page-3"]', { moveDuration: 500 }), b.wait(wait)]
    }
    return [
      b.mark('Pagination'),
      b.caption('Numbered pagination: each page is a separate view'),
      b.pointer('mouse', { at: [0.7, 0.5] }),
      b.wait(500),
      ...b.click('[data-demo="page-2"]', { moveDuration: 900 }),
      b.notice('The list empties, then the next page replaces it', { target: SCROLLER, placement: 'right', hold: 2000 }),
      b.wait(wait),
      b.caption('Every page costs a click, and the position in the list is lost'),
      ...b.click('[data-demo="page-3"]', { moveDuration: 700 }),
      b.wait(wait),
      // The shortest list has three pages: from the last one back to the first.
      ...b.click(config.pages > 3 ? '[data-demo="page-4"]' : '[data-demo="page-1"]', { moveDuration: 600 }),
      b.wait(wait + 400),
      b.caption(null),
    ]
  }

  const auto = Math.min(loads, config.autoLoads)
  const manual = Math.min(Math.max(0, loads - config.autoLoads), 2)

  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.72, 0.55] }),
      b.wait(300),
      b.scroll(SCROLLER, { to: 'end', duration: 1000 }),
      b.wait(config.latency + 700),
      b.scroll(SCROLLER, { by: 140, duration: 700 }),
      b.wait(500),
    ]
  }

  const steps: ScriptItem[] = [
    b.mark('Scroll'),
    b.caption('Scroll to the end of the loaded items'),
    b.pointer('mouse', { at: [0.74, 0.55] }),
    b.wait(700),
  ]
  for (let i = 0; i < auto; i++) {
    steps.push(b.scroll(SCROLLER, { to: 'end', duration: 1300 }))
    if (i === 0) {
      steps.push(b.caption('The sentinel enters the scroll container: the next page is requested'))
      steps.push(b.notice('Skeleton rows hold the space while the data loads', { target: '[data-demo="scroller"]', placement: 'right', hold: Math.max(1200, config.latency) }))
    }
    steps.push(b.wait(settle))
    if (i === 0) steps.push(b.caption('New items fade in below; nothing above them moves'))
  }
  if (manual > 0) {
    steps.push(b.mark('Fallback'))
    steps.push(b.caption('Automatic loading stops after a few pages: a button takes over'))
    steps.push(b.scroll(SCROLLER, { to: 'end', duration: 1000 }))
    steps.push(b.notice('A real button: reachable with the keyboard and works without IntersectionObserver', { target: '[data-demo="load-more"]', placement: 'top', hold: 2200 }))
    steps.push(b.wait(700))
    for (let i = 0; i < manual; i++) {
      steps.push(...b.click('[data-demo="load-more"]', { moveDuration: 700 }))
      steps.push(b.wait(settle))
      steps.push(b.scroll(SCROLLER, { to: 'end', duration: 900 }))
    }
  }
  steps.push(b.mark('End'))
  steps.push(b.caption('At the end, a message replaces the button, and the footer stays reachable'))
  steps.push(b.notice('The footer lives outside the scroll area', { target: '[data-demo="footer"]', placement: 'top', hold: 2000 }))
  steps.push(b.wait(1200))
  steps.push(b.caption(null))
  return steps
}
