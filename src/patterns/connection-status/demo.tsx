import { useId, useRef, useState } from 'react'
import { CircleCheckIcon, DownloadIcon, LoaderCircleIcon, Share2Icon, StarIcon, WifiOffIcon } from 'lucide-react'
import { useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { ConnectionStatusConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Status = 'online' | 'offline' | 'trying' | 'waiting' | 'synced'
type Note = { id: number; title: string; meta: string; starred: boolean }

const NOTES: Note[] = [
  { id: 1, title: 'Q4 planning meeting', meta: 'Edited 2 hours ago', starred: false },
  { id: 2, title: 'Customer interview summary', meta: 'Edited yesterday', starred: false },
  { id: 3, title: 'Launch checklist draft', meta: 'Edited Monday', starred: false },
]

/** Rounded by toFixed first: Intl would round 0.85 up where toFixed gives 0.8 (a base delay off the 100 ms grid, e.g. from the URL). */
const seconds = (ms: number) => `${formatNumber(Number((ms / 1000).toFixed(1)), { maximumFractionDigits: 1, useGrouping: false })} s`

export default function ConnectionStatusDemo({ config, variant, size }: DemoProps<ConnectionStatusConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const cfg = useLatest(config)
  const uid = useId()
  const [notes, setNotes] = useState<Note[]>(() => (compact ? NOTES.slice(0, 2) : NOTES))
  const [status, setStatus] = useState<Status>('online')
  const [queue, setQueue] = useState<number[]>([])
  const [attempt, setAttempt] = useState(1)
  const [nextIn, setNextIn] = useState(0)
  const [syncedCount, setSyncedCount] = useState(0)
  const run = useRef(0)
  // Edits made while offline, also those made while a reconnect is under way: read when the reconnect succeeds.
  const queueRef = useRef<number[]>([])

  const offline = status !== 'online' && status !== 'synced'

  const toggleStar = (id: number) => {
    setNotes((current) => current.map((n) => (n.id === id ? { ...n, starred: !n.starred } : n)))
    if (offline) {
      queueRef.current = [...queueRef.current, id]
      setQueue(queueRef.current)
    }
  }

  const attemptReconnect = (n: number, id: number) => {
    setStatus('trying')
    setAttempt(n)
    timers.after(cfg.current.retryBase, () => {
      if (run.current !== id) return
      const failures = compact ? 0 : cfg.current.failedAttempts
      if (n <= failures) {
        const delay = cfg.current.retryBase * 2 ** n
        setStatus('waiting')
        setNextIn(delay)
        timers.after(delay, () => {
          if (run.current === id) attemptReconnect(n + 1, id)
        })
        return
      }
      const queued = queueRef.current
      queueRef.current = []
      setSyncedCount(queued.length)
      if (!enhanced) {
        // Without a status system the queued edits were never stored: they silently revert.
        setNotes((current) => current.map((note) => (queued.filter((q) => q === note.id).length % 2 === 1 ? { ...note, starred: !note.starred } : note)))
      }
      setQueue([])
      setStatus('synced')
      timers.after(cfg.current.syncedDuration, () => {
        if (run.current === id) setStatus('online')
      })
    })
  }

  const setConnectivity = (goOffline: boolean) => {
    run.current += 1
    if (goOffline) {
      setStatus('offline')
      return
    }
    attemptReconnect(1, run.current)
  }

  const bannerOpen = enhanced && status !== 'online'
  const label = (() => {
    switch (status) {
      case 'offline':
        return { icon: WifiOffIcon, text: t('You’re offline. Changes will sync when you reconnect.'), tone: 'warn' as const }
      case 'trying':
        return { icon: LoaderCircleIcon, text: t('Reconnecting… attempt {attempt}', { attempt }), tone: 'warn' as const }
      case 'waiting':
        return { icon: WifiOffIcon, text: t('Still can’t reach the server. Retrying in {time} (attempt {next}).', { time: seconds(nextIn), next: attempt + 1 }), tone: 'warn' as const }
      case 'synced':
        return { icon: CircleCheckIcon, text: t.n(syncedCount, 'Back online · {count} change synced', 'Back online · {count} changes synced'), tone: 'ok' as const }
      default:
        return { icon: CircleCheckIcon, text: '', tone: 'ok' as const }
    }
  })()
  const BannerIcon = label.icon
  const duration = reduced ? 120 : 300
  const helpId = `${uid}-help`

  const action = (text: string, Icon: typeof Share2Icon, key: string) => (
    <button
      type="button"
      data-demo={key}
      disabled={enhanced && offline}
      aria-describedby={enhanced && offline ? helpId : undefined}
      className={cn('inline-flex items-center gap-1.5 rounded-lg border border-border bg-background font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50', compact ? 'h-6 px-2 text-[9px]' : 'h-8 px-3 text-[12px]')}
    >
      <Icon className={compact ? 'size-2.5' : 'size-3.5'} />
      {t(text)}
    </button>
  )

  return (
    <div data-demo="root" className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-3' : 'p-6')}>
      <div className={cn('flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md', compact ? 'max-w-[290px]' : 'max-w-[560px]')} data-demo="app">
        <header className={cn('flex items-center justify-between gap-3 border-b border-border', compact ? 'px-3 py-1.5' : 'px-5 py-3')}>
          <div className="min-w-0">
            <h2 className={cn('truncate font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-[15px]')}>{t('Project Notes')}</h2>
            {!compact ? <p className="text-[12px] text-muted-foreground">{t('Simulated connectivity: no real network is used.')}</p> : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span id={`${uid}-switch-label`} className={cn('font-medium', compact ? 'text-[9px]' : 'text-[12px]')}>{t('Simulate offline')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={offline}
              aria-labelledby={`${uid}-switch-label`}
              data-demo="switch"
              onClick={() => setConnectivity(!offline)}
              className={cn('relative inline-flex shrink-0 items-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1', compact ? 'h-4 w-7' : 'h-6 w-10', offline ? 'bg-accent-blue' : 'bg-input')}
              style={{ transitionDuration: `${reduced ? 100 : 200}ms` }}
            >
              <span className={cn('absolute rounded-full bg-white shadow-xs transition-transform', compact ? 'top-0.5 left-0.5 size-3' : 'top-0.5 left-0.5 size-5')} style={{ transform: offline ? `translateX(${compact ? 12 : 16}px)` : 'none', transitionDuration: reduced ? '0ms' : '200ms' }} />
            </button>
          </div>
        </header>

        {/* Banner: its region is always mounted so that changes are announced; the height is reserved only while it is shown */}
        <div role={enhanced ? 'status' : undefined} aria-live={enhanced ? 'polite' : undefined} aria-hidden={enhanced ? undefined : true} data-demo="banner-region" className="grid" style={{ gridTemplateRows: bannerOpen ? '1fr' : '0fr', transition: `grid-template-rows ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)` }}>
          <div className="min-h-0 overflow-hidden">
            <div
              data-demo="banner"
              data-status={status}
              className={cn('flex items-center gap-2 border-b border-border', compact ? 'px-3 py-1.5 text-[9px] leading-3' : 'px-5 py-2.5 text-[12.5px] leading-4', label.tone === 'ok' ? 'bg-success/12' : 'bg-warning/18')}
              style={{ opacity: bannerOpen ? 1 : 0, transition: `opacity ${duration}ms ease-out` }}
            >
              <BannerIcon className={cn('shrink-0', status === 'trying' && 'animate-spin', compact ? 'size-3' : 'size-4')} />
              <span className="min-w-0 flex-1 font-medium">{label.text}</span>
              {queue.length > 0 ? (
                <span data-demo="queued" className={cn('shrink-0 rounded-full bg-background/80 font-semibold tabular-nums ring-1 ring-border', compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2.5 py-0.5 text-[11px]')}>
                  {t('{count} queued', { count: queue.length })}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <ul className="flex flex-col px-1">
          {notes.map((note) => (
            <li key={note.id} className={cn('flex items-center gap-3 border-t border-separator first:border-t-0', compact ? 'px-2 py-1' : 'px-4 py-2.5')}>
              <div className="min-w-0 flex-1">
                <div className={cn('truncate font-medium', compact ? 'text-[10px] leading-3.5' : 'text-[13px] leading-5')}>{t(note.title)}</div>
                <div className={cn('text-muted-foreground', compact ? 'text-[8px] leading-3' : 'text-[11px] leading-4')}>{t(note.meta)}</div>
              </div>
              <button
                type="button"
                data-demo={`star-${note.id}`}
                aria-pressed={note.starred}
                aria-label={t('Star {title}', { title: t(note.title) })}
                onClick={() => toggleStar(note.id)}
                className={cn('grid shrink-0 place-items-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'size-5' : 'size-7')}
              >
                <StarIcon className={cn(compact ? 'size-3' : 'size-4', note.starred ? 'fill-warning text-warning' : 'text-muted-foreground')} />
              </button>
            </li>
          ))}
        </ul>
        <footer className={cn('flex flex-wrap items-center gap-2 border-t border-border', compact ? 'px-3 py-1.5' : 'px-5 py-3')}>
          {action('Share link', Share2Icon, 'share')}
          {action('Export PDF', DownloadIcon, 'export')}
          {enhanced && offline ? (
            <span id={helpId} className={cn('text-muted-foreground', compact ? 'text-[8px]' : 'text-[11px]')} data-demo="help">
              {t('Needs a connection.')}
            </span>
          ) : null}
        </footer>
      </div>
    </div>
  )
}

export const script: ScriptFactory<ConnectionStatusConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  const failures = size === 'card' ? 0 : config.failedAttempts
  let reconnect = config.retryBase
  for (let n = 1; n <= failures; n++) reconnect += config.retryBase * 2 ** n + config.retryBase
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      ...b.click('[data-demo="switch"]', { moveDuration: 500 }),
      b.wait(700),
      ...b.click('[data-demo="star-1"]', { moveDuration: 500 }),
      b.wait(500),
      ...b.click('[data-demo="switch"]', { moveDuration: 500 }),
      b.wait(reconnect + 1200),
    ]
  }
  return [
    b.mark('Online'),
    b.caption('Everything works while the connection is up'),
    b.pointer('mouse', { at: [0.8, 0.9] }),
    b.wait(700),
    b.mark('Offline'),
    b.caption(baseline ? 'The connection drops, and nothing tells the user' : 'The connection drops: a banner explains what that means'),
    ...b.click('[data-demo="switch"]', { moveDuration: 800 }),
    b.wait(700),
    b.notice(baseline ? 'No banner, no indicator: the app looks exactly the same' : 'The banner says what happens next, without blaming the user', { target: baseline ? '[data-demo="app"]' : '[data-demo="banner"]', placement: 'bottom', hold: 1700 }),
    b.mark('Queue'),
    b.caption(baseline ? 'Edits look saved, but they only exist on this screen' : 'Edits are kept locally and counted'),
    ...b.click('[data-demo="star-1"]', { moveDuration: 600 }),
    b.wait(300),
    ...b.click('[data-demo="star-2"]', { moveDuration: 400 }),
    b.wait(300),
    ...b.click('[data-demo="star-3"]', { moveDuration: 400 }),
    b.wait(500),
    b.notice(baseline ? 'Share link still looks available, but it can only fail' : 'Network-dependent actions are disabled, with a reason', { target: '[data-demo="share"]', placement: 'top', hold: 1700 }),
    b.mark('Reconnect'),
    b.caption(baseline ? 'Back online: the offline edits are silently gone' : failures > 0 ? 'On reconnect the app retries with growing delays' : 'On reconnect the queued edits are sent at once'),
    ...b.click('[data-demo="switch"]', { moveDuration: 700 }),
    b.wait(reconnect + 500),
    b.mark('Synced'),
    b.caption(baseline ? 'The stars have reverted without a word' : 'The result is confirmed, then the banner steps aside'),
    b.wait(config.syncedDuration + 800),
    b.hidePointer(),
    b.caption(null),
  ]
}
