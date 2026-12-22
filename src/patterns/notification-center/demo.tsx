import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { AtSignIcon, BellIcon, CheckCheckIcon, CircleCheckIcon, MessageSquareIcon, PlusIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { captureLayout, useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { NotificationCenterConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Kind = 'mention' | 'comment' | 'system'
type Note = { id: number; kind: Kind; who: string; text: string; time: string; unread: boolean; group: 'today' | 'earlier' }

const KIND_ICON: Record<Kind, LucideIcon> = { mention: AtSignIcon, comment: MessageSquareIcon, system: CircleCheckIcon }

const INITIAL: Note[] = [
  { id: 1, kind: 'mention', who: 'Priya Nair', text: 'mentioned you in “Q4 roadmap review”', time: '12 min ago', unread: true, group: 'today' },
  { id: 2, kind: 'comment', who: 'Marcus Webb', text: 'commented on “Pricing page copy”', time: '38 min ago', unread: true, group: 'today' },
  { id: 3, kind: 'system', who: 'Build 482', text: 'passed on the main branch', time: '1 h ago', unread: true, group: 'today' },
  { id: 4, kind: 'mention', who: 'Lena Okafor', text: 'mentioned you in “Onboarding flow”', time: '2 h ago', unread: true, group: 'today' },
  { id: 5, kind: 'comment', who: 'Tomás Rivera', text: 'replied to your comment', time: '3 h ago', unread: true, group: 'today' },
  { id: 6, kind: 'system', who: 'Weekly report', text: 'is ready to download', time: 'Yesterday', unread: true, group: 'earlier' },
  { id: 7, kind: 'mention', who: 'Dana Whitfield', text: 'mentioned you in “Launch checklist”', time: 'Yesterday', unread: true, group: 'earlier' },
  { id: 8, kind: 'comment', who: 'Jonas Berg', text: 'commented on “Design tokens”', time: 'Yesterday', unread: true, group: 'earlier' },
  { id: 9, kind: 'system', who: 'Storage', text: 'is 80% full', time: 'Mon', unread: true, group: 'earlier' },
  { id: 10, kind: 'mention', who: 'Hana Sato', text: 'mentioned you in “API changelog”', time: 'Mon', unread: true, group: 'earlier' },
  { id: 11, kind: 'comment', who: 'Rui Almeida', text: 'commented on “Release notes”', time: 'Mon', unread: false, group: 'earlier' },
  { id: 12, kind: 'system', who: 'Invoice 1043', text: 'was paid', time: 'Sun', unread: false, group: 'earlier' },
]

const INCOMING: Array<Omit<Note, 'id' | 'unread' | 'time' | 'group'>> = [
  { kind: 'mention', who: 'Elena Vogt', text: 'mentioned you in “Brand guidelines”' },
  { kind: 'comment', who: 'Samir Haddad', text: 'commented on “Support macros”' },
  { kind: 'mention', who: 'Nora Lindgren', text: 'mentioned you in “Sprint 31 plan”' },
]

function Badge({ count, max, animate, compact, reduced }: { count: number; max: number; animate: boolean; compact: boolean; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const previous = useRef(count)
  useEffect(() => {
    const changed = previous.current !== count
    previous.current = count
    if (!changed || count === 0 || !animate || !ref.current) return
    ref.current.animate(reduced ? [{ opacity: 0.4 }, { opacity: 1 }] : [{ transform: 'scale(0.6)' }, { transform: 'scale(1.18)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: reduced ? 120 : 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }, [count, animate, reduced])
  if (count === 0) return null
  return (
    <span
      ref={ref}
      aria-hidden
      data-demo="badge"
      className={cn('absolute grid place-items-center rounded-full bg-destructive font-semibold text-error-foreground tabular-nums ring-2 ring-card', compact ? '-top-1 -right-1 h-3.5 min-w-3.5 px-0.5 text-[8px]' : '-top-1.5 -right-1.5 h-[18px] min-w-[18px] px-1 text-[10px]')}
    >
      {count > max ? `${max}+` : count}
    </span>
  )
}

function Row({ note, fresh, highlight, reduced, compact, onOpen }: { note: Note; fresh: boolean; highlight: number; reduced: boolean; compact: boolean; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!fresh || !ref.current) return
    const colour = 'color-mix(in oklab, var(--accent-blue) 20%, transparent)'
    ref.current.animate(
      reduced ? [{ backgroundColor: colour }, { backgroundColor: colour, offset: 0.8 }, { backgroundColor: 'transparent' }] : [{ opacity: 0, transform: 'translateY(-10px)', backgroundColor: colour }, { opacity: 1, transform: 'none', backgroundColor: colour, offset: 0.22 }, { backgroundColor: colour, offset: 0.55 }, { backgroundColor: 'transparent' }],
      { duration: highlight, easing: 'ease-out' },
    )
  }, [fresh, highlight, reduced])
  const Icon = KIND_ICON[note.kind]
  return (
    <button
      ref={ref}
      type="button"
      data-demo="note"
      data-unread={note.unread}
      onClick={onOpen}
      className={cn('flex w-full items-start gap-2.5 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'px-1.5 py-1' : 'px-2 py-2')}
    >
      <span className={cn('mt-0.5 grid shrink-0 place-items-center rounded-full bg-muted text-muted-foreground', compact ? 'size-5' : 'size-7')}><Icon className={compact ? 'size-2.5' : 'size-3.5'} /></span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-foreground', compact ? 'text-[9px] leading-3' : 'text-[12.5px] leading-[17px]', note.unread ? 'font-medium' : 'text-muted-foreground')}>
          <span className="font-semibold">{t(note.who)}</span> {t(note.text)}
        </span>
        <span className={cn('block text-muted-foreground', compact ? 'text-[8px] leading-3' : 'text-[11px] leading-4')}>{t(note.time)}</span>
      </span>
      {note.unread ? (
        <span className={cn('mt-1.5 shrink-0 rounded-full bg-accent-blue', compact ? 'size-1.5' : 'size-2')} data-demo="dot">
          <span className="sr-only">{t('Unread')}</span>
        </span>
      ) : null}
    </button>
  )
}

export default function NotificationCenterDemo({ config, variant, size }: DemoProps<NotificationCenterConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const [notes, setNotes] = useState<Note[]>(() => (enhanced ? (compact ? INITIAL.slice(0, 4) : INITIAL) : []))
  const [open, setOpen] = useState(compact && enhanced)
  const [tab, setTab] = useState<'all' | 'mentions'>('all')
  const [fresh, setFresh] = useState<number | null>(null)
  const [announce, setAnnounce] = useState('')
  const [toasts, setToasts] = useState<Array<{ id: number; text: string }>>([])
  const nextId = useRef(100)
  const arrivals = useRef(0)
  const listRef = useRef<HTMLDivElement>(null)
  const snapshot = useRef<ReturnType<typeof captureLayout> | null>(null)
  const uid = useId()

  const unread = notes.filter((n) => n.unread).length
  const shown = tab === 'mentions' ? notes.filter((n) => n.kind === 'mention') : notes

  useLayoutEffect(() => {
    if (snapshot.current && listRef.current) {
      snapshot.current.play(listRef.current, { duration: reduced ? 1 : 320 })
      snapshot.current = null
    }
  }, [notes, reduced])

  const arrive = () => {
    const template = INCOMING[arrivals.current++ % INCOMING.length]
    const id = nextId.current++
    const text = `${t(template.who)} ${t(template.text)}`
    if (enhanced) {
      if (listRef.current) snapshot.current = captureLayout(listRef.current)
      setNotes((current) => [{ ...template, id, time: 'Just now', unread: true, group: 'today' }, ...current])
      setFresh(id)
      timers.after(config.highlight + 100, () => setFresh((value) => (value === id ? null : value)))
      setAnnounce(t('New notification: {text}', { text }))
    } else {
      setToasts((current) => [...current, { id, text }].slice(-2))
      timers.after(2200, () => setToasts((current) => current.filter((t) => t.id !== id)))
    }
  }
  useDemoApi({ arrive })

  const markRead = (id: number) => setNotes((current) => current.map((n) => (n.id === id ? { ...n, unread: false } : n)))
  const markAll = () => {
    setNotes((current) => current.map((n) => ({ ...n, unread: false })))
    setAnnounce(t('All notifications marked as read'))
  }
  const TABS = ['all', 'mentions'] as const
  const onTabKey = (event: KeyboardEvent) => {
    const index = TABS.indexOf(tab)
    const next = event.key === 'ArrowRight' ? (index + 1) % TABS.length : event.key === 'ArrowLeft' ? (index + TABS.length - 1) % TABS.length : event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 : null
    if (next === null) return
    event.preventDefault()
    setTab(TABS[next])
    // The roving tab stop moves with the selection (the stage emulates the focus where the real one is not for the taking).
    document.getElementById(`${uid}-tab-${TABS[next]}`)?.focus({ preventScroll: true })
  }

  const groups: Array<{ key: 'today' | 'earlier'; label: string }> = [{ key: 'today', label: 'Today' }, { key: 'earlier', label: 'Earlier' }]

  return (
    <div data-demo="root" className="relative size-full overflow-hidden">
      {/* The application */}
      <header className={cn('absolute inset-x-0 top-0 flex items-center justify-between border-b border-border bg-card', compact ? 'h-9 px-3' : 'h-[52px] px-6')}>
        <span className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-[14px]')}>{'Northwind Workspace'}</span>
        <button
          type="button"
          data-demo="bell"
          aria-label={enhanced ? t('Notifications, {count} unread', { count: unread > config.badgeMax ? `${config.badgeMax}+` : unread }) : t('Notifications')}
          aria-expanded={open}
          aria-controls={`${uid}-panel`}
          onClick={() => setOpen((v) => !v)}
          className={cn('relative grid place-items-center rounded-lg border border-border bg-background outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'size-6' : 'size-9')}
        >
          <BellIcon className={compact ? 'size-3' : 'size-4'} />
          {enhanced ? <Badge count={unread} max={config.badgeMax} animate={config.animateBadge} compact={compact} reduced={reduced} /> : null}
        </button>
      </header>
      {!compact ? (
        <div className="absolute top-[76px] left-6 w-[min(320px,38%)]">
          <div className="text-[15px] font-semibold tracking-tight">{t('Product Roadmap')}</div>
          <div className="mb-3 text-[12px] text-muted-foreground">{t('Updated by the team today')}</div>
          <div className="flex flex-col gap-2">
            {['Q4 roadmap review', 'Onboarding flow', 'Pricing page copy'].map((title) => (
              <div key={title} className="rounded-xl border border-border bg-card px-3 py-2 text-[12.5px] shadow-xs">{t(title)}</div>
            ))}
          </div>
          <button type="button" data-demo="simulate" onClick={arrive} className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus">
            <PlusIcon className="size-3.5" />
            {t('Simulate new notification')}
          </button>
        </div>
      ) : null}

      {/* Panel, positioned inside the demo */}
      {open ? (
        <section
          id={`${uid}-panel`}
          data-demo="panel"
          aria-label={t('Notifications')}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(false)
          }}
          className={cn('absolute flex flex-col overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-popover', compact ? 'top-11 right-2 bottom-2 w-[216px]' : 'top-[60px] right-6 max-h-[calc(100%-72px)] w-[min(360px,92%)]')}
        >
          <div className={cn('flex items-center justify-between', compact ? 'px-2.5 pt-2 pb-1' : 'px-4 pt-3.5 pb-2')}>
            <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-[14px]')}>{t('Notifications')}</h2>
            {enhanced ? (
              <button type="button" data-demo="mark-all" onClick={markAll} disabled={unread === 0} className={cn('inline-flex items-center gap-1 rounded-md px-1.5 font-medium text-accent-blue-text outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:text-muted-foreground', compact ? 'h-5 text-[9px]' : 'h-7 text-[12px]')}>
                <CheckCheckIcon className={compact ? 'size-2.5' : 'size-3.5'} />
                {t('Mark all as read')}
              </button>
            ) : null}
          </div>
          {enhanced && !compact ? (
            <div role="tablist" aria-label={t('Filter notifications')} className="mx-4 mb-1 flex gap-1 border-b border-separator" onKeyDown={onTabKey}>
              {(['all', 'mentions'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${value}`}
                  data-demo={`tab-${value}`}
                  aria-selected={tab === value}
                  aria-controls={`${uid}-tabpanel`}
                  tabIndex={tab === value ? 0 : -1}
                  onClick={() => setTab(value)}
                  className={cn('-mb-px h-8 rounded-t-md border-b-2 px-2.5 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus', tab === value ? 'border-accent-blue text-foreground' : 'border-transparent text-muted-foreground')}
                >
                  {value === 'all' ? t('All') : t('Mentions')}
                </button>
              ))}
            </div>
          ) : null}
          <div ref={listRef} id={`${uid}-tabpanel`} role={enhanced && !compact ? 'tabpanel' : undefined} aria-labelledby={enhanced && !compact ? `${uid}-tab-${tab}` : undefined} data-demo="list" className={cn('min-h-0 flex-1 overflow-y-auto', compact ? 'px-1 pb-1' : 'px-2 pb-2')}>
            {!enhanced ? (
              <div className={cn('flex flex-col items-center justify-center text-center text-muted-foreground', compact ? 'h-24 px-3 text-[9px]' : 'h-44 px-8 text-[12.5px]')} data-demo="empty">
                <BellIcon className={cn('mb-2 opacity-60', compact ? 'size-4' : 'size-6')} />
                {t('Nothing here. Earlier messages were shown as toasts and are gone.')}
              </div>
            ) : (
              groups.map(({ key, label }) => {
                const items = shown.filter((n) => n.group === key)
                if (items.length === 0) return null
                return (
                  <div key={key} role="group" aria-label={t(label)}>
                    <h3 className={cn('font-semibold tracking-[0.06em] text-muted-foreground uppercase', compact ? 'px-1.5 pt-1 pb-0.5 text-[8px]' : 'px-2 pt-2 pb-1 text-[11px]')}>{t(label)}</h3>
                    {items.map((note) => (
                      <div key={note.id} data-flip-id={note.id}>
                        <Row note={note} fresh={fresh === note.id} highlight={config.highlight} reduced={reduced} compact={compact} onOpen={() => markRead(note.id)} />
                      </div>
                    ))}
                  </div>
                )
              })
            )}
          </div>
        </section>
      ) : null}

      {/* Baseline: transient toasts */}
      {!enhanced ? (
        <div className={cn('pointer-events-none absolute flex flex-col gap-2', compact ? 'bottom-2 left-2 w-[170px]' : 'bottom-6 left-6 w-[300px]')}>
          {toasts.map((toast) => (
            <div key={toast.id} data-demo="toast" className={cn('rounded-xl border border-border bg-popover text-popover-foreground shadow-popover', compact ? 'px-2 py-1.5 text-[9px]' : 'px-3.5 py-2.5 text-[12.5px]')}>{toast.text}</div>
          ))}
        </div>
      ) : null}
      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
    </div>
  )
}

export const script: ScriptFactory<NotificationCenterConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  if (size === 'card') {
    return baseline
      ? [b.wait(300), b.call(({ api }) => (api.arrive as () => void)()), b.wait(1000), b.call(({ api }) => (api.arrive as () => void)()), b.wait(1800), b.pointer('mouse', { at: [0.5, 0.5] }), ...b.click('[data-demo="bell"]', { moveDuration: 600 }), b.wait(900)]
      : [b.pointer('mouse', { at: [0.4, 0.9] }), b.wait(300), b.call(({ api }) => (api.arrive as () => void)()), b.wait(config.highlight * 0.7 + 400), ...b.click('[data-demo="note"]', { moveDuration: 600 }), b.wait(500), ...b.click('[data-demo="mark-all"]', { moveDuration: 500 }), b.wait(900)]
  }
  if (baseline) {
    return [
      b.mark('Arrive'),
      b.caption('Notifications arrive as transient toasts'),
      b.pointer('mouse', { at: [0.5, 0.7] }),
      b.wait(500),
      b.call(({ api }) => (api.arrive as () => void)()),
      b.wait(1000),
      b.call(({ api }) => (api.arrive as () => void)()),
      b.wait(1100),
      b.notice('Toasts disappear after a couple of seconds', { target: '[data-demo="toast"]', placement: 'top', hold: 1500 }),
      b.wait(1600),
      b.mark('Missed'),
      b.caption('Opening the bell shows nothing: the missed messages are gone'),
      ...b.click('[data-demo="bell"]', { moveDuration: 800 }),
      b.wait(2200),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  // The panel opens with these unread notes; the badge only caps when there are more than the cap allows.
  const capped = INITIAL.filter((n) => n.unread).length > config.badgeMax
  return [
    b.mark('Badge'),
    b.caption(capped ? 'The bell badge counts unread notifications and caps at the maximum' : 'The bell badge counts unread notifications'),
    b.pointer('mouse', { at: [0.5, 0.7] }),
    b.wait(600),
    b.notice(
      capped
        ? t('The badge reads {max}+ once the count exceeds the cap; the button’s accessible name carries the same count', { max: config.badgeMax })
        : 'The badge shows the number of unread notifications; the button’s accessible name carries the same count',
      { target: '[data-demo="bell"]', placement: 'bottom', hold: 1800 },
    ),
    ...b.click('[data-demo="bell"]', { moveDuration: 800 }),
    b.mark('Read'),
    b.caption('Clicking a notification marks it as read'),
    b.wait(700),
    ...b.click('[data-demo="note"]', { moveDuration: 700 }),
    b.wait(700),
    b.mark('Arrive'),
    b.caption('A new notification arrives while the panel is open'),
    b.call(({ api }) => (api.arrive as () => void)()),
    b.wait(600),
    b.notice('It is inserted at the top with a highlight that fades; screen readers hear it through a polite live region', { target: '[data-demo="list"]', placement: 'left', hold: 2000 }),
    b.wait(Math.max(900, config.highlight - 600)),
    b.mark('Filter'),
    b.caption('Tabs filter the list; Mark all as read clears the badge'),
    ...b.click('[data-demo="tab-mentions"]', { moveDuration: 600 }),
    b.wait(900),
    ...b.click('[data-demo="tab-all"]', { moveDuration: 400 }),
    b.wait(500),
    ...b.click('[data-demo="mark-all"]', { moveDuration: 600 }),
    b.wait(1200),
    b.hidePointer(),
    b.caption(null),
  ]
}
