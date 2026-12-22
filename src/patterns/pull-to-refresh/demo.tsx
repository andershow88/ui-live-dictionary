import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ArrowDownIcon, CheckIcon, LoaderCircleIcon, RefreshCwIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, useDemoApi, useDemoTimers, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { PullToRefreshConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** The pull never exceeds this many pixels, however far the finger travels. */
export const MAX_PULL = 150

/** Resistance: the content follows the finger less and less (offset approaches MAX_PULL asymptotically). */
export function pullOffset(raw: number, resistance: number) {
  return (1 - 1 / ((Math.max(0, raw) * resistance) / MAX_PULL + 1)) * MAX_PULL
}

/** Finger distance that produces a given content offset (inverse of pullOffset). */
export function pullInverse(offset: number, resistance: number) {
  const o = Math.min(offset, MAX_PULL * 0.999)
  return (o * MAX_PULL) / ((MAX_PULL - o) * resistance)
}

type Post = { id: number; title: string; meta: string; fresh?: boolean }

const INITIAL: Omit<Post, 'id'>[] = [
  { title: 'Release 2.14 is live for all workspaces', meta: 'Release Bot · 12 min ago' },
  { title: 'Design review moved to Thursday, 10:30', meta: 'Mara Ellis · 38 min ago' },
  { title: 'Weekly metrics: sign-ups up, churn flat', meta: 'Analytics · 1 h ago' },
  { title: 'New onboarding checklist is ready for QA', meta: 'Julien Vale · 2 h ago' },
  { title: 'Status: all systems operational', meta: 'Status · 3 h ago' },
  { title: 'Reminder: update your billing contact', meta: 'Billing · 5 h ago' },
  { title: 'Roadmap draft for Q1 shared in Docs', meta: 'Ada Rivers · yesterday' },
  { title: 'Welcome Noor Haddad to the platform team', meta: 'People · yesterday' },
]

const INCOMING: Omit<Post, 'id'>[][] = [
  [
    { title: 'Hotfix 2.14.1 deployed to production', meta: 'Release Bot · just now' },
    { title: 'Ines shared “Pricing experiments”', meta: 'Ines Moreau · just now' },
    { title: 'Backup completed successfully', meta: 'Status · just now' },
  ],
  [
    { title: 'Standup notes from this morning', meta: 'Wren Okafor · just now' },
    { title: 'Invoice #2041 was paid', meta: 'Billing · just now' },
    { title: 'Search latency back to normal', meta: 'Status · just now' },
  ],
]

let nextId = 100

export default function PullToRefreshDemo({ config, variant, size, mode }: DemoProps<PullToRefreshConfig>) {
  const compact = size === 'card'
  const pullable = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const tween = useTween()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const rowH = compact ? 40 : 58
  const hold = Math.min(config.threshold, 56)

  const [posts, setPosts] = useState<Post[]>(() => INITIAL.map((p, i) => ({ ...p, id: i })))
  const [offset, setOffset] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'pulling' | 'ready' | 'loading' | 'settling'>('idle')
  const [reveal, setReveal] = useState<{ count: number; h: number } | null>(null)
  const [announce, setAnnounce] = useState('')
  const [dragging, setDragging] = useState(false)
  const batch = useRef(0)
  const live = useRef({ phase: 'idle' as typeof phase, offset: 0, armed: false, pulling: false, startY: 0, scale: 1, cancel: null as null | (() => void) })
  const cfg = useRef(config)
  cfg.current = config
  const reducedRef = useRef(reduced)
  reducedRef.current = reduced

  const set = (nextPhase: typeof phase, nextOffset?: number) => {
    live.current.phase = nextPhase
    setPhase(nextPhase)
    if (nextOffset !== undefined) {
      live.current.offset = nextOffset
      setOffset(nextOffset)
    }
  }

  const animateOffset = async (to: number, duration: number) => {
    live.current.cancel?.()
    const from = live.current.offset
    if (reducedRef.current || duration <= 0 || from === to) {
      live.current.offset = to
      setOffset(to)
      return
    }
    const handle = tween({ from, to, duration, easing: (t) => 1 - Math.pow(1 - t, 3), onUpdate: (v) => { live.current.offset = v; setOffset(v) } })
    live.current.cancel = handle.cancel
    await handle.promise
  }

  const finishRefresh = async () => {
    const incoming = INCOMING[batch.current++ % INCOMING.length].map((p) => ({ ...p, id: nextId++, fresh: true }))
    const total = incoming.length * rowH
    setAnnounce(t.n(incoming.length, 'Feed refreshed. {count} new post.', 'Feed refreshed. {count} new posts.'))
    setPosts((previous) => [...incoming, ...previous.map((p) => ({ ...p, fresh: false }))])
    if (!pullable || reducedRef.current) {
      setReveal(null)
      set('idle', 0)
      return
    }
    set('settling')
    setReveal({ count: incoming.length, h: 0 })
    live.current.cancel?.()
    const from = live.current.offset
    const handle = tween({
      from: 0,
      to: 1,
      duration: 380,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      onUpdate: (p) => {
        live.current.offset = from * (1 - p)
        setOffset(live.current.offset)
        setReveal({ count: incoming.length, h: total * p })
      },
    })
    live.current.cancel = handle.cancel
    await handle.promise
    setReveal(null)
    set('idle', 0)
  }

  const startRefresh = async (fromPull: boolean) => {
    if (live.current.phase === 'loading' || live.current.phase === 'settling') return
    set('loading')
    setAnnounce(t('Refreshing'))
    if (pullable) await animateOffset(fromPull ? hold : hold, 200)
    timers.after(cfg.current.loadMs, () => void finishRefresh())
  }

  const springBack = async () => {
    set('settling')
    await animateOffset(0, 320)
    set('idle', 0)
  }

  useDemoApi({
    refresh: () => void startRefresh(false),
    setPull: (px: number) => {
      const o = pullOffset(px, cfg.current.resistance)
      setDragging(px > 0)
      set(o >= cfg.current.threshold ? 'ready' : px > 0 ? 'pulling' : 'idle', o)
    },
    release: () => {
      setDragging(false)
      if (live.current.offset >= cfg.current.threshold) void startRefresh(true)
      else void springBack()
    },
  })

  // Prevent the browser from taking over a pull that starts at the top (non-passive, element-level listener).
  useEffect(() => {
    const node = scrollerRef.current
    if (!node || !pullable) return
    const onTouchMove = (event: TouchEvent) => {
      if (live.current.pulling && event.cancelable) event.preventDefault()
    }
    node.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => node.removeEventListener('touchmove', onTouchMove)
  }, [pullable])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pullable || event.button !== 0) return
    const l = live.current
    if (l.phase !== 'idle' || (scrollerRef.current?.scrollTop ?? 0) > 0) return
    l.armed = true
    l.pulling = false
    l.startY = event.clientY
    l.scale = screenScale(event.currentTarget)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const l = live.current
    if (!l.armed) return
    // Released outside the list before the pull began: nothing had captured the pointer, so nobody heard of it.
    if (!l.pulling && event.buttons === 0) {
      l.armed = false
      return
    }
    // clientY is in screen pixels; the pull offset is in layout pixels (the stage may be shown scaled).
    const dy = (event.clientY - l.startY) / l.scale
    if (!l.pulling) {
      if (dy < 2) return
      if ((scrollerRef.current?.scrollTop ?? 0) > 0) {
        l.armed = false
        return
      }
      l.pulling = true
      capturePointer(event)
      setDragging(true)
    }
    const o = pullOffset(dy, cfg.current.resistance)
    set(o >= cfg.current.threshold ? 'ready' : 'pulling', o)
  }

  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const l = live.current
    if (!l.armed) return
    const wasPulling = l.pulling
    l.armed = false
    l.pulling = false
    if (!wasPulling) return
    releasePointer(event)
    setDragging(false)
    if (l.offset >= cfg.current.threshold) void startRefresh(true)
    else void springBack()
  }

  useEffect(() => () => live.current.cancel?.(), [])

  const progress = Math.min(1, offset / config.threshold)
  const loading = phase === 'loading'
  const ready = phase === 'ready'
  const showText = offset >= 34 || loading
  const label = t(loading ? 'Refreshing…' : ready ? 'Release to refresh' : 'Pull to refresh')
  const freshCount = reveal?.count ?? 0

  const rows = (list: Post[]) =>
    list.map((post) => (
      <div key={post.id} data-demo={post.fresh ? 'row-fresh' : 'row'} className="flex items-center gap-3 border-b border-separator px-4" style={{ height: rowH }}>
        <span className={cn('shrink-0 rounded-full', compact ? 'size-6' : 'size-8')} style={{ background: `linear-gradient(135deg, var(--chart-${(post.id % 5) + 1}), color-mix(in oklch, var(--chart-${((post.id + 2) % 5) + 1}) 65%, black))` }} aria-hidden />
        <div className="min-w-0 flex-1">
          <div className={cn('truncate font-medium text-foreground', compact ? 'text-[11.5px]' : 'text-[13px]')}>{t(post.title)}</div>
          {!compact ? <div className="truncate text-[11.5px] text-muted-foreground">{t(post.meta)}</div> : null}
        </div>
        {post.fresh ? <span className="shrink-0 rounded-full bg-accent-blue/15 px-1.5 text-[10px] font-semibold text-accent-blue-text">{t('New')}</span> : null}
      </div>
    ))

  return (
    <div className="relative flex size-full items-center justify-center gap-8 overflow-hidden p-3">
      <div
        data-demo="phone"
        className={cn('flex flex-col overflow-hidden border border-border bg-card shadow-[var(--shadow-md)]', compact ? 'h-[168px] w-[236px] rounded-xl' : 'h-[420px] w-[300px] rounded-[26px]')}
      >
        <div className={cn('flex shrink-0 items-center justify-between border-b border-separator px-4', compact ? 'h-8' : 'h-12')}>
          <div className={cn('font-semibold', compact ? 'text-[12px]' : 'text-[14px]')}>{t('Team feed')}</div>
          <button
            type="button"
            data-demo="refresh"
            aria-label={t('Refresh feed')}
            aria-busy={loading || undefined}
            onClick={() => void startRefresh(false)}
            className={cn('inline-flex items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus', compact ? 'size-6' : 'size-8')}
          >
            <RefreshCwIcon className={cn('size-4', loading && 'animate-spin')} aria-hidden />
          </button>
        </div>
        <div className="relative min-h-0 flex-1 bg-muted/50">
          <div
            aria-hidden
            data-demo="indicator"
            className="absolute inset-x-0 top-0 flex items-center justify-center gap-2 overflow-hidden text-[12px] font-medium text-muted-foreground"
            style={{ height: Math.max(0, offset) }}
          >
            <span
              className={cn('flex size-7 items-center justify-center rounded-full bg-card shadow-[var(--shadow-xs)] ring-1 ring-border', ready && 'text-accent-blue-text')}
              style={{ opacity: loading ? 1 : Math.min(1, progress * 1.4) }}
            >
              {loading ? (
                <LoaderCircleIcon className="size-4 animate-spin" />
              ) : (
                <ArrowDownIcon className={cn('size-4 transition-transform', reduced ? 'duration-0' : 'duration-200')} style={{ transform: ready && !reduced ? 'rotate(180deg)' : undefined }} />
              )}
            </span>
            {showText ? <span className={cn(ready && 'text-accent-blue-text')}>{ready && reduced ? <><CheckIcon className="mr-1 inline size-3" />{label}</> : label}</span> : null}
          </div>
          <div
            ref={scrollerRef}
            data-demo="scroller"
            tabIndex={0}
            role="region"
            aria-label={t('Team feed posts')}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            style={{ overscrollBehaviorY: 'contain', touchAction: 'pan-y' }}
            className={cn('absolute inset-0 overflow-y-auto outline-none select-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus', dragging && 'cursor-grabbing')}
          >
            <div data-demo="content" style={{ transform: offset ? `translate3d(0, ${offset}px, 0)` : undefined }} className="bg-card will-change-transform">
              {reveal ? <div style={{ height: reveal.h, overflow: 'hidden' }}>{rows(posts.slice(0, freshCount))}</div> : null}
              {rows(reveal ? posts.slice(freshCount) : posts)}
            </div>
          </div>
        </div>
      </div>
      {!compact && mode !== 'thumbnail' ? (
        <div className="hidden max-w-[220px] flex-col gap-2 text-[12.5px] leading-snug text-muted-foreground min-[820px]:flex" data-sim-ignore>
          <div className="text-[11px] font-semibold tracking-[0.06em] uppercase">{t(pullable ? 'Pull indicator' : 'Refresh button only')}</div>
          {pullable ? (
            <>
              <div>{t('Threshold: {threshold} px of content offset.', { threshold: config.threshold })}</div>
              <div className="text-foreground tabular-nums">{t('Offset now: {offset} px', { offset: Math.round(offset) })}</div>
              <div>{t('Dragging with a mouse also works here. The Refresh button is the alternative for everyone else.')}</div>
            </>
          ) : (
            <div>{t('Without a gesture, the only way to refresh is the button in the header.')}</div>
          )}
        </div>
      ) : null}
      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'
const REFRESH = '[data-demo="refresh"]'
const TOP = { selector: SCROLLER, anchor: [0.5, 0.2] as [number, number] }
const linear = (t: number) => t

export const script: ScriptFactory<PullToRefreshConfig> = (b, { config, variant, size }) => {
  const finger = (ratio: number) => Math.round(pullInverse(config.threshold * ratio, config.resistance))
  const tap = (name: string, ...args: unknown[]) => b.call(({ api }) => (api[name] as (...x: unknown[]) => void)(...args), { duration: 0 })
  if (size === 'card') {
    if (variant === 'baseline') return [b.pointer('mouse', { at: [0.5, 0.8] }), ...b.click(REFRESH, { moveDuration: 700 }), b.wait(config.loadMs + 600)]
    return [
      b.pointer('touch', { at: [0.5, 0.9] }),
      b.moveTo(TOP, { duration: 450 }),
      tap('setPull', finger(0.5)),
      b.wait(500),
      tap('release'),
      b.wait(500),
      tap('setPull', finger(1.3)),
      b.wait(500),
      tap('release'),
      b.wait(config.loadMs + 800),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Pull'),
      b.caption('Dragging down at the top does nothing without the gesture'),
      b.pointer('touch', { at: [0.5, 0.9] }),
      ...b.press(TOP, { moveDuration: 800 }),
      b.dragBy(0, 150, { duration: 800 }),
      b.release({ click: false }),
      b.wait(500),
      b.mark('Button'),
      b.caption('Only the header button refreshes the feed'),
      ...b.click(REFRESH, { moveDuration: 800 }),
      b.wait(config.loadMs + 900),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Pull'),
    b.caption('At the top of the feed, drag down: the content follows with resistance'),
    b.pointer('touch', { at: [0.5, 0.9] }),
    ...b.press(TOP, { moveDuration: 800 }),
    b.wait(150),
    b.dragBy(0, finger(0.55), { duration: 900, easing: linear }),
    b.notice('Below the threshold the indicator reads “Pull to refresh”', { target: '[data-demo="indicator"]', placement: 'right', hold: 1700 }),
    b.wait(500),
    b.mark('Early release'),
    b.caption('Releasing early springs back without refreshing'),
    b.release({ click: false }),
    b.wait(900),
    b.mark('Threshold'),
    b.caption('Pull past the threshold: the arrow flips'),
    ...b.press(TOP, { moveDuration: 600 }),
    b.dragBy(0, finger(1.35), { duration: 1100, easing: linear }),
    b.notice('Past the threshold the message changes to “Release to refresh”', { target: '[data-demo="indicator"]', placement: 'right', hold: 1700 }),
    b.wait(600),
    b.release({ click: false }),
    b.mark('Loading'),
    b.caption('Release: the list holds the indicator while loading, then new posts appear'),
    b.wait(config.loadMs + 700),
    b.notice('Three new posts were inserted above the existing ones', { target: '[data-demo="row-fresh"]', placement: 'right', hold: 1800 }),
    b.wait(900),
    b.mark('Alternative'),
    b.caption('The Refresh button does the same without a gesture'),
    ...b.click(REFRESH, { moveDuration: 900 }),
    b.wait(config.loadMs + 800),
    b.hidePointer(),
    b.caption(null),
  ]
}
