import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { ArchiveIcon, MailOpenIcon, MailIcon, PinIcon, PinOffIcon, Trash2Icon, UndoIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, useDemoClock, useDemoTimers, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SwipeActionsConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Mail = { id: number; from: string; initials: string; tone: string; subject: string; preview: string; time: string; read: boolean; pinned: boolean }
type ActionId = 'read' | 'pin' | 'archive' | 'delete'

/*
 * A stage shorter than 500 px has no room for five rows of three lines above the caption: the rows lose their
 * preview line, and the layout keeps the caption's band free, so the Undo bar is never under the caption or below
 * the edge. Rows are five mails of 68 px (or 52 px) plus the list's border; a card shows three of 46 px.
 */
const ROW_HEIGHT = 'h-[68px] [@container_demo_(max-height:499px)]:h-[52px]'
const LIST_HEIGHT = 'min-h-[342px] [@container_demo_(max-height:499px)]:min-h-[262px]'
const SHORT_STAGE_PADDING = '[@container_demo_(max-height:499px)]:pb-10'
const SHORT_STAGE_HIDDEN = '[@container_demo_(max-height:499px)]:hidden'

const MAILS: Mail[] = [
  { id: 1, from: 'Maya Chen', initials: 'MC', tone: 'bg-chart-1/20 text-foreground', subject: 'Design review notes', preview: 'Attached are the comments from today’s session…', time: '9:41', read: false, pinned: false },
  { id: 2, from: 'Linear', initials: 'LN', tone: 'bg-chart-5/20 text-foreground', subject: 'Weekly digest: 12 issues closed', preview: 'Your team shipped more than last week. Highlights…', time: '8:15', read: false, pinned: false },
  { id: 3, from: 'Jonas Weber', initials: 'JW', tone: 'bg-chart-4/25 text-foreground', subject: 'Re: Q1 roadmap', preview: 'Thanks, that works for me. Let’s lock the scope…', time: 'Yesterday', read: true, pinned: false },
  { id: 4, from: 'GitHub', initials: 'GH', tone: 'bg-muted text-muted-foreground', subject: 'PR #482 was merged', preview: 'ui-live-dictionary: Add drag lift feedback…', time: 'Yesterday', read: false, pinned: false },
  { id: 5, from: 'Priya Nair', initials: 'PN', tone: 'bg-chart-3/25 text-foreground', subject: 'Lunch on Thursday?', preview: 'There’s a new place near the office. Are you in?', time: 'Mon', read: true, pinned: false },
]

const EXIT = { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }

/** iOS-style rubber band: the visible distance approaches `limit` asymptotically. */
function band(extra: number, limit: number, c = 0.55) {
  return (1 - 1 / ((extra * c) / limit + 1)) * limit
}

type Undo = { message: string; undo?: () => void }

export default function SwipeActionsDemo({ config, size }: DemoProps<SwipeActionsConfig>) {
  const compact = size === 'card'
  const timers = useDemoTimers()
  const reduced = useReducedMotionAlternative()
  const [rows, setRows] = useState<Mail[]>(() => (compact ? MAILS.slice(0, 3) : MAILS))
  const [openId, setOpenId] = useState<number | null>(null)
  const [notice, setNotice] = useState<Undo | null>(null)
  const [entering, setEntering] = useState<number | null>(null)
  const wraps = useRef(new Map<number, HTMLElement>())
  const rowsRef = useRef(rows)
  rowsRef.current = rows
  const cancelNotice = useRef<(() => void) | null>(null)

  const announce = (next: Undo) => {
    cancelNotice.current?.()
    setNotice(next)
    cancelNotice.current = timers.after(4500, () => setNotice(null))
  }

  const update = (id: number, patch: Partial<Mail>) => setRows((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  const apply = (id: number, action: ActionId) => {
    const row = rowsRef.current.find((r) => r.id === id)
    if (!row) return
    if (action === 'read') {
      update(id, { read: !row.read })
      announce({ message: t(row.read ? 'Marked as unread' : 'Marked as read') })
    } else if (action === 'pin') {
      update(id, { pinned: !row.pinned })
      announce({ message: t(row.pinned ? 'Unpinned' : 'Pinned') })
    } else {
      const index = rowsRef.current.findIndex((r) => r.id === id)
      const wrap = wraps.current.get(id)
      const finish = () => setRows((list) => list.filter((r) => r.id !== id))
      if (wrap) {
        const animation = reduced
          ? wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'linear', fill: 'forwards' })
          : wrap.animate([{ height: `${wrap.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { ...EXIT, fill: 'forwards' })
        animation.onfinish = finish
      } else finish()
      const subject = t(row.subject)
      const short = subject.length > 22 ? `${subject.slice(0, 22)}…` : subject
      announce({
        message: action === 'archive' ? t('Archived “{subject}”', { subject: short }) : t('Deleted “{subject}”', { subject: short }),
        undo: () => {
          setRows((list) => {
            const next = list.slice()
            next.splice(Math.min(index, next.length), 0, row)
            return next
          })
          setEntering(row.id)
          setNotice(null)
        },
      })
    }
  }

  const unread = rows.filter((r) => !r.read).length

  return (
    <div className={cn('relative flex size-full items-center justify-center overflow-hidden', !compact && SHORT_STAGE_PADDING)}>
      <div className={cn('flex flex-col', compact ? 'w-[272px]' : 'w-[460px]')}>
        {!compact ? (
          <div className="mb-3 flex items-end justify-between px-1">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Mail')}</div>
              <div className="text-[15px] font-semibold text-foreground">{t('Inbox')}</div>
            </div>
            <div className="text-xs text-muted-foreground tabular-nums">{t('{count} unread', { count: unread })}</div>
          </div>
        ) : null}
        <ul
          data-demo="list"
          aria-label={t('Inbox')}
          className={cn('relative m-0 overflow-hidden rounded-xl border border-border bg-card p-0 shadow-[var(--shadow-sm)]', compact ? 'min-h-[140px]' : LIST_HEIGHT)}
        >
          {rows.map((row) => (
            <SwipeRow
              key={row.id}
              reduced={reduced}
              row={row}
              config={config}
              compact={compact}
              open={openId === row.id}
              entering={entering === row.id}
              onEntered={() => setEntering(null)}
              onOpen={(open) => setOpenId((current) => (open ? row.id : current === row.id ? null : current))}
              onAction={(action) => apply(row.id, action)}
              register={(node) => {
                if (node) wraps.current.set(row.id, node)
                else wraps.current.delete(row.id)
              }}
            />
          ))}
          {rows.length === 0 ? <li className="list-none px-4 py-8 text-center text-sm text-muted-foreground">{t('Inbox zero. Nothing left to do.')}</li> : null}
        </ul>
        <div className={cn('mt-2 flex items-center justify-between px-1 text-xs', compact ? 'h-5' : 'h-7')}>
          {notice ? (
            <div data-demo="notice" className="flex w-full items-center justify-between rounded-lg bg-foreground px-3 py-1.5 text-background animate-in fade-in slide-in-from-bottom-1 motion-reduce:slide-in-from-bottom-0" role="status">
              <span className="truncate text-[12px]">{notice.message}</span>
              {notice.undo ? (
                <button type="button" data-demo="undo" onClick={notice.undo} className="ml-3 flex shrink-0 items-center gap-1 text-[12px] font-semibold outline-none focus-visible:underline">
                  <UndoIcon className="size-3" /> {t('Undo')}
                </button>
              ) : null}
            </div>
          ) : compact ? null : (
            <span className="text-muted-foreground">{t('Swipe a row, or focus it and press ← or →.')}</span>
          )}
        </div>
      </div>
    </div>
  )
}

type RowProps = {
  reduced: boolean
  row: Mail
  config: SwipeActionsConfig
  compact: boolean
  open: boolean
  entering: boolean
  onEntered: () => void
  onOpen: (open: boolean) => void
  onAction: (action: ActionId) => void
  register: (node: HTMLElement | null) => void
}

type Session = { startX: number; startY: number; scale: number; startOffset: number; phase: 'pending' | 'drag' | 'ignored'; samples: Array<{ t: number; x: number }>; moved: boolean }

function SwipeRow({ reduced, row, config, compact, open, entering, onEntered, onOpen, onAction, register }: RowProps) {
  const clock = useDemoClock()
  const wrapRef = useRef<HTMLLIElement>(null)
  const fgRef = useRef<HTMLDivElement>(null)
  const leadRef = useRef<HTMLDivElement>(null)
  const trailRef = useRef<HTMLDivElement>(null)
  const session = useRef<Session | null>(null)
  const afterDrag = useRef(false)
  const side = useRef<'leading' | 'trailing' | null>(null)
  const armed = useRef<'leading' | 'trailing' | null>(null)
  const [restSide, setRestSide] = useState<'leading' | 'trailing' | null>(null)
  const cfgRef = useRef(config)
  cfgRef.current = config
  const aw = compact ? Math.min(config.actionWidth, 60) : config.actionWidth

  const spring = useSprings({ x: 0 }, { stiffness: config.stiffness, damping: config.damping, mass: 1 }, ({ x }) => {
    const fg = fgRef.current
    if (!fg) return
    fg.style.transform = x === 0 ? '' : `translate3d(${x}px, 0, 0)`
    const lead = leadRef.current
    const trail = trailRef.current
    if (lead) {
      lead.style.width = `${Math.max(0, x)}px`
      lead.style.visibility = x > 2 ? 'visible' : 'hidden'
    }
    if (trail) {
      trail.style.width = `${Math.max(0, -x)}px`
      trail.style.visibility = x < -2 ? 'visible' : 'hidden'
    }
    const width = wrapRef.current?.offsetWidth ?? 400
    const threshold = (cfgRef.current.commitThreshold / 100) * width
    const next = x >= threshold ? 'leading' : x <= -threshold ? 'trailing' : null
    if (next !== armed.current) {
      armed.current = next
      if (lead) lead.dataset.armed = String(next === 'leading')
      if (trail) trail.dataset.armed = String(next === 'trailing')
    }
  })

  useLayoutEffect(() => {
    register(wrapRef.current)
    return () => register(null)
  }, [register])

  useLayoutEffect(() => {
    if (!entering) return
    const wrap = wrapRef.current
    if (wrap) wrap.animate(reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ height: '0px', opacity: 0 }, { height: `${wrap.offsetHeight}px`, opacity: 1 }], reduced ? { duration: 120, easing: 'linear' } : { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    onEntered()
  }, [entering, onEntered, reduced])

  // Another row was opened: close this one.
  useEffect(() => {
    if (!open && side.current) {
      side.current = null
      setRestSide(null)
      if (reduced) spring.jump({ x: 0 })
      else spring.set({ x: 0 })
    }
  }, [open, spring, reduced])

  /** Reduced motion: snap to the target instead of springing (no momentum, no overshoot). */
  const go = (target: { x: number }, velocity?: { x: number }) => (reduced ? spring.jump(target) : spring.set(target, velocity))
  const reveal = aw * 2
  const rowWidth = () => wrapRef.current?.offsetWidth ?? 400

  const settle = (target: 0 | 'leading' | 'trailing', velocity = 0) => {
    const x = target === 'leading' ? reveal : target === 'trailing' ? -reveal : 0
    side.current = target === 0 ? null : target
    setRestSide(side.current)
    onOpen(target !== 0)
    go({ x }, { x: velocity })
  }

  const commit = (which: 'leading' | 'trailing', velocity: number) => {
    const first: ActionId = which === 'leading' ? 'read' : 'archive'
    const w = rowWidth()
    side.current = null
    setRestSide(null)
    onOpen(false)
    if (first === 'read') {
      go({ x: 0 }, { x: velocity })
    } else {
      go({ x: -(w + 24) }, { x: velocity })
    }
    onAction(first)
  }

  const run = (action: ActionId) => {
    if (action === 'archive' || action === 'delete') {
      go({ x: -(rowWidth() + 24) })
      side.current = null
      onOpen(false)
    } else {
      settle(0)
    }
    onAction(action)
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    capturePointer(event)
    spring.jump({ x: spring.get().x })
    afterDrag.current = false
    session.current = { startX: event.clientX, startY: event.clientY, scale: screenScale(wrapRef.current), startOffset: spring.get().x, phase: 'pending', samples: [{ t: clock.time, x: event.clientX }], moved: false }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = session.current
    if (!s || s.phase === 'ignored') return
    // clientX/clientY are in screen pixels; the row offset and the thresholds are layout pixels (the stage may be shown scaled).
    const dx = (event.clientX - s.startX) / s.scale
    const dy = (event.clientY - s.startY) / s.scale
    if (s.phase === 'pending') {
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) s.phase = 'drag'
      else if (Math.abs(dy) > 8) {
        s.phase = 'ignored'
        return
      }
      else return
    }
    s.moved = true
    s.samples.push({ t: clock.time, x: event.clientX })
    if (s.samples.length > 6) s.samples.shift()
    const raw = s.startOffset + dx
    const sign = Math.sign(raw)
    let a = Math.abs(raw)
    const w = rowWidth()
    const threshold = (cfgRef.current.commitThreshold / 100) * w
    // Linear up to the revealed width, then dampened by the resistance factor.
    if (a > reveal) a = reveal + (a - reveal) * cfgRef.current.resistance
    const cap = Math.max(threshold + 24, reveal + 40)
    if (a > cap) a = reduced ? cap : cap + band(a - cap, 60)
    spring.jump({ x: sign * a })
  }

  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const s = session.current
    session.current = null
    if (!s) return
    releasePointer(event)
    if (s.phase !== 'drag') return
    // A mouse drag is followed by a click on the row: it must not close what the drag opened.
    afterDrag.current = true
    const first = s.samples[0]
    const last = s.samples[s.samples.length - 1]
    const dt = Math.max(16, last.t - first.t)
    const velocity = ((last.x - first.x) / s.scale / dt) * 1000
    const x = spring.get().x
    if (cancelled) return settle(side.current ?? 0)
    if (armed.current) return commit(armed.current, velocity)
    const projected = x + (reduced ? 0 : velocity * 0.12)
    if (projected > reveal * 0.5) settle('leading', velocity)
    else if (projected < -reveal * 0.5) settle('trailing', velocity)
    else settle(0, velocity)
  }

  const onClickCapture = () => {
    // A tap on an open row closes it instead of activating anything inside.
    if (afterDrag.current) {
      afterDrag.current = false
      return
    }
    if (side.current && !session.current?.moved) settle(0)
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      if (side.current === 'trailing') settle(0)
      else settle('leading')
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      if (side.current === 'leading') settle(0)
      else settle('trailing')
    } else if (event.key === 'Escape' && side.current) {
      event.preventDefault()
      settle(0)
    }
  }

  const actionBtn = (id: ActionId, label: string, icon: React.ReactNode, tone: string, extra?: string) => (
    <button
      type="button"
      data-action={id}
      data-demo={`${id}-${row.id}`}
      tabIndex={restSide ? 0 : -1}
      onClick={() => run(id)}
      style={{ width: aw }}
      className={cn('flex h-full shrink-0 flex-col items-center justify-center gap-1 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current', compact ? 'text-[10px]' : 'text-[11px]', 'font-semibold', tone, extra)}
    >
      {icon}
      {t(label)}
    </button>
  )
  const iconCls = compact ? 'size-3.5' : 'size-[18px]'

  return (
    <li ref={wrapRef} className={cn('relative m-0 list-none overflow-hidden border-b border-separator last:border-b-0', compact ? 'h-[46px]' : ROW_HEIGHT)}>
      {/* Leading actions (swipe right) — the first action sits at the edge and commits on a full swipe. */}
      <div ref={leadRef} data-demo={`lead-${row.id}`} data-armed="false" style={{ width: 0, visibility: 'hidden' }} className="group/lead absolute inset-y-0 left-0 overflow-hidden bg-accent-blue-solid">
        <div className="flex h-full" style={{ minWidth: aw * 2 }}>
          {actionBtn('read', row.read ? 'Unread' : 'Read', row.read ? <MailIcon className={iconCls} /> : <MailOpenIcon className={iconCls} />, 'bg-accent-blue-solid text-white', 'group-data-[armed=true]/lead:flex-1')}
          {actionBtn('pin', row.pinned ? 'Unpin' : 'Pin', row.pinned ? <PinOffIcon className={iconCls} /> : <PinIcon className={iconCls} />, 'bg-warning text-warning-foreground', 'group-data-[armed=true]/lead:hidden')}
        </div>
      </div>
      {/* Trailing actions (swipe left). Row-reverse puts the first action at the right edge. */}
      <div ref={trailRef} data-demo={`trail-${row.id}`} data-armed="false" style={{ width: 0, visibility: 'hidden' }} className="group/trail absolute inset-y-0 right-0 overflow-hidden bg-success">
        <div className="ml-auto flex h-full flex-row-reverse" style={{ minWidth: aw * 2 }}>
          {actionBtn('archive', 'Archive', <ArchiveIcon className={iconCls} />, 'bg-success text-success-foreground', 'group-data-[armed=true]/trail:flex-1')}
          {actionBtn('delete', 'Delete', <Trash2Icon className={iconCls} />, 'bg-error text-error-foreground', 'group-data-[armed=true]/trail:hidden')}
        </div>
      </div>
      <div
        ref={fgRef}
        data-demo={`row-${row.id}`}
        tabIndex={0}
        role="group"
        aria-label={t('{from}: {subject}. {state}. Press the left or right arrow key for actions.', {
          from: row.from,
          subject: t(row.subject),
          state: row.pinned ? t(row.read ? 'Read, pinned' : 'Unread, pinned') : t(row.read ? 'Read' : 'Unread'),
        })}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => onPointerEnd(e, false)}
        onPointerCancel={(e) => onPointerEnd(e, true)}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
        style={{ touchAction: 'pan-y' }}
        className="relative flex h-full cursor-grab items-center gap-3 bg-card px-3.5 outline-none select-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
      >
        <span className={cn('relative flex shrink-0 items-center justify-center rounded-full font-semibold', compact ? 'size-8 text-[10px]' : 'size-10 text-[12px]', row.tone)}>
          {row.initials}
          {!row.read ? <span className="absolute -top-0.5 -left-0.5 size-2.5 rounded-full bg-accent-blue ring-2 ring-card" /> : null}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className={cn('truncate', compact ? 'text-[12px]' : 'text-[13.5px]', row.read ? 'font-medium text-foreground' : 'font-semibold text-foreground')}>{row.from}</span>
            <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
              {row.pinned ? <PinIcon className="size-3 text-warning" aria-label={t('Pinned')} /> : null}
              {t(row.time)}
            </span>
          </div>
          <div className={cn('truncate', compact ? 'text-[11px]' : 'text-[12.5px]', row.read ? 'text-muted-foreground' : 'text-foreground')}>{t(row.subject)}</div>
          {!compact ? <div className={cn('truncate text-[12px] text-muted-foreground', SHORT_STAGE_HIDDEN)}>{t(row.preview)}</div> : null}
        </div>
      </div>
    </li>
  )
}

const ROW = (n: number) => `[data-demo="row-${n}"]`

export const script: ScriptFactory<SwipeActionsConfig> = (b, { config, size }) => {
  const aw = size === 'card' ? Math.min(config.actionWidth, 60) : config.actionWidth
  if (size === 'card') {
    return [
      ...b.swipe(ROW(2), { dx: -aw * 2 - 8, duration: 500, holdAfter: 500 }),
      b.wait(500),
      ...b.swipe(ROW(2), { dx: aw * 2 + 8, duration: 450, holdAfter: 200 }),
      b.wait(300),
      ...b.swipe(ROW(1), { dx: 190, duration: 600, holdAfter: 300 }),
      b.wait(700),
    ]
  }
  // The first trailing action commits once the row has travelled past the threshold; beyond the revealed width the drag is damped.
  const rowWidth = 458
  const reveal = aw * 2
  const needed = reveal + (Math.max(config.commitThreshold / 100 * rowWidth, reveal) - reveal) / config.resistance + 20
  const dx = Math.min(needed, 420)
  const reachable = needed <= 420
  return [
    b.mark('Reveal'),
    b.caption('Swipe a row left to reveal its trailing actions'),
    ...b.swipe(ROW(2), { dx: -aw * 2 - 10, duration: 650, holdAfter: 200 }),
    b.notice('The row follows the finger one-to-one and snaps open at the reveal width', { target: ROW(2), placement: 'top', hold: 2300 }),
    b.wait(1300),
    b.caption('Tap an action, or swipe back to close'),
    ...b.swipe(ROW(2), { dx: aw * 2 + 10, duration: 500, holdAfter: 200 }),
    b.wait(500),
    b.mark('Pin'),
    b.caption('Swipe right for leading actions: Mark as Read and Pin'),
    ...b.swipe(ROW(3), { dx: aw * 2 + 10, duration: 650, holdAfter: 200 }),
    ...b.tap(`[data-demo="pin-3"]`, { moveDuration: 500 }),
    b.notice('Pin is a toggle: the row stays in place and shows a pin icon', { target: ROW(3), placement: 'bottom', hold: 2200 }),
    b.wait(1200),
    b.mark('Full swipe'),
    ...(reachable
      ? [
          b.caption('A long swipe past the threshold commits the first action'),
          ...b.swipe({ selector: ROW(1), anchor: [0.94, 0.5] }, { dx: -dx, duration: 900, holdAfter: 100, release: false }),
          b.notice('Past the threshold the first action expands; releasing commits it', { target: ROW(1), placement: 'bottom', hold: 2000 }),
          b.wait(1100),
          b.release({ click: false }),
        ]
      : [
          // With this configuration a full swipe cannot be completed inside the row, so reveal and tap the action instead.
          b.caption('Reveal the trailing actions and tap Archive'),
          ...b.swipe(ROW(1), { dx: -aw * 2 - 10, duration: 650, holdAfter: 200 }),
          ...b.tap('[data-demo="archive-1"]', { moveDuration: 500 }),
        ]),
    b.wait(800),
    b.mark('Undo'),
    b.caption('Every destructive action can be undone'),
    ...b.tap('[data-demo="undo"]', { moveDuration: 700 }),
    b.wait(1500),
    b.hidePointer(),
    b.caption(null),
  ]
}
