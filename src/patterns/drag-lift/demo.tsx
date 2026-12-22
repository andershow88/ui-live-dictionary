import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { CheckIcon, GripVerticalIcon } from 'lucide-react'
import { capturePointer, captureLayout, releasePointer, screenScale, useDemoTimers, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { DragLiftConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Task = { id: string; title: string; tag: string; tone: string; owner: string; due: string }

const TASKS: Task[] = [
  { id: 'review', title: 'Review pull request #482', tag: 'Engineering', tone: 'bg-accent-blue', owner: 'MK', due: 'Today' },
  { id: 'copy', title: 'Update onboarding copy', tag: 'Content', tone: 'bg-success', owner: 'AL', due: 'Tomorrow' },
  { id: 'checkout', title: 'Fix checkout validation', tag: 'Bug', tone: 'bg-error', owner: 'JT', due: 'Today' },
  { id: 'notes', title: 'Prepare release notes', tag: 'Docs', tone: 'bg-warning', owner: 'SR', due: 'Friday' },
  { id: 'audit', title: 'Design system audit', tag: 'Design', tone: 'bg-chart-3', owner: 'NP', due: 'Next week' },
]

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Pointer positions (grabY, startX, x, y) are client positions in screen pixels; `scale` converts them to layout pixels. */
type Drag = { id: string; grabY: number; startX: number; x: number; y: number; scale: number; source: 'pointer' | 'key'; origin: string[] }

export default function DragLiftDemo({ config, variant, size }: DemoProps<DragLiftConfig>) {
  const instructionsId = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const tasks = compact ? TASKS.slice(0, 3) : TASKS
  const [order, setOrder] = useState<string[]>(() => tasks.map((t) => t.id))
  const [activeId, setActiveId] = useState<string | null>(null)
  const [pointerDragId, setPointerDragId] = useState<string | null>(null)
  const [badge, setBadge] = useState<{ id: string; position: number } | null>(null)
  const [announcement, setAnnouncement] = useState(() => t('Drag a task to change its priority.'))
  const listRef = useRef<HTMLUListElement>(null)
  const cardRefs = useRef(new Map<string, HTMLElement>())
  const wrapRefs = useRef(new Map<string, HTMLElement>())
  const drag = useRef<Drag | null>(null)
  const styled = useRef<string | null>(null)
  const snapshot = useRef<ReturnType<typeof captureLayout> | null>(null)
  const focusAfter = useRef<string | null>(null)
  const orderRef = useRef(order)
  orderRef.current = order
  const cfg = useRef(config)
  cfg.current = config
  const lifted = enhanced && !reduced

  const spring = useSprings({ x: 0, y: 0, lift: 0 }, { stiffness: config.stiffness, damping: config.damping, mass: 1 }, ({ x, y, lift }) => {
    const id = styled.current
    const card = id ? cardRefs.current.get(id) : null
    if (!card) return
    const c = cfg.current
    const l = Math.max(0, lift)
    const scale = enhanced && !reduced ? 1 + (c.liftScale - 1) * l : 1
    const rot = enhanced && !reduced ? c.rotation * l : 0
    card.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`
    if (enhanced) {
      const e = c.elevation * l
      card.style.boxShadow = l > 0.001 ? `0 ${e * 0.45}px ${e}px rgb(0 0 0 / ${0.2 * Math.min(1.2, l)}), 0 2px 6px rgb(0 0 0 / ${0.08 * l})` : ''
    }
  })

  /** Positions the held card under the pointer, relative to its current slot. */
  const place = useCallback(() => {
    const d = drag.current
    if (!d || d.source !== 'pointer') return
    const wrap = wrapRefs.current.get(d.id)
    const list = listRef.current
    if (!wrap || !list) return
    // Measured on screen, written as a transform in layout pixels: everything is taken from the list's top edge.
    const lr = list.getBoundingClientRect()
    const slot = (wrap.getBoundingClientRect().top - lr.top) / d.scale
    const card = cardRefs.current.get(d.id)
    const h = card?.offsetHeight ?? 0
    const top = clamp((d.y - d.grabY - lr.top) / d.scale, -10, lr.height / d.scale - h + 10)
    spring.jump({ x: clamp(((d.x - d.startX) / d.scale) * 0.35, -26, 26), y: top - slot })
  }, [spring])

  const change = (next: string[]) => {
    if (enhanced && listRef.current) snapshot.current = captureLayout(listRef.current)
    setOrder(next)
  }

  useLayoutEffect(() => {
    const snap = snapshot.current
    snapshot.current = null
    if (snap && listRef.current && config.reorderDuration > 0 && !reduced) {
      snap.play(listRef.current, { duration: config.reorderDuration })
    }
    place()
    if (focusAfter.current) {
      cardRefs.current.get(focusAfter.current)?.focus({ preventScroll: true })
      focusAfter.current = null
    }
  }, [order, config.reorderDuration, reduced, place])

  const targetIndex = (d: Drag) => {
    const list = listRef.current
    if (!list) return orderRef.current.indexOf(d.id)
    const lr = list.getBoundingClientRect()
    const card = cardRefs.current.get(d.id)
    const centre = (d.y - d.grabY - lr.top) / d.scale + (card?.offsetHeight ?? 0) / 2
    let index = 0
    for (const id of orderRef.current) {
      if (id === d.id) continue
      const w = wrapRefs.current.get(id)
      if (w && w.offsetTop + w.offsetHeight / 2 < centre) index++
    }
    return index
  }

  const moveTo = (id: string, index: number) => {
    const current = orderRef.current
    const from = current.indexOf(id)
    if (from === index) return false
    const next = current.filter((x) => x !== id)
    next.splice(index, 0, id)
    change(next)
    return true
  }

  const pickUp = (id: string, source: 'pointer' | 'key', x = 0, y = 0, grabY = 0) => {
    if (styled.current && styled.current !== id) {
      const old = cardRefs.current.get(styled.current)
      if (old) {
        old.style.transform = ''
        old.style.boxShadow = ''
      }
      spring.jump({ x: 0, y: 0, lift: 0 })
    }
    styled.current = id
    drag.current = { id, grabY, startX: x, x, y, scale: source === 'pointer' ? screenScale(listRef.current) : 1, source, origin: orderRef.current.slice() }
    setActiveId(id)
    setBadge(null)
    if (source === 'pointer') setPointerDragId(id)
    spring.set({ lift: 1 })
    const held = tasks.find((task) => task.id === id)
    setAnnouncement(t('Picked up {title}. Position {position} of {total}.', { title: t(held?.title ?? ''), position: orderRef.current.indexOf(id) + 1, total: orderRef.current.length }))
  }

  const drop = (cancelled = false) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    setActiveId(null)
    setPointerDragId(null)
    if (cancelled && d.origin.join() !== orderRef.current.join()) change(d.origin)
    const position = (cancelled ? d.origin : orderRef.current).indexOf(d.id) + 1
    const held = tasks.find((task) => task.id === d.id)
    const title = t(held?.title ?? '')
    setAnnouncement(cancelled ? t('Cancelled. {title} returned to position {position}.', { title, position }) : t('Dropped {title} at position {position} of {total}.', { title, position, total: orderRef.current.length }))
    if (enhanced) {
      spring.set({ x: 0, y: 0, lift: 0 })
    } else {
      spring.jump({ x: 0, y: 0, lift: 0 })
    }
    if (!cancelled) {
      setBadge({ id: d.id, position })
      timers.after(1400, () => setBadge((b) => (b?.id === d.id ? null : b)))
    }
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>, id: string) => {
    if (event.button !== 0) return
    // A pick-up with the keyboard ends when the pointer takes over: it would otherwise block every drag.
    if (drag.current?.source === 'key') drop(true)
    if (drag.current) return
    capturePointer(event)
    const rect = event.currentTarget.getBoundingClientRect()
    pickUp(id, 'pointer', event.clientX, event.clientY, event.clientY - rect.top)
    place()
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>, id: string) => {
    const d = drag.current
    if (!d || d.source !== 'pointer' || d.id !== id) return
    d.x = event.clientX
    d.y = event.clientY
    const index = targetIndex(d)
    if (!moveTo(id, index)) place()
  }

  const onPointerEnd = (event: ReactPointerEvent<HTMLElement>, id: string, cancelled: boolean) => {
    if (drag.current?.id !== id || drag.current.source !== 'pointer') return
    releasePointer(event)
    drop(cancelled)
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLElement>, id: string) => {
    const d = drag.current
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      if (d?.id === id && d.source === 'key') drop(false)
      else if (!d) pickUp(id, 'key')
      return
    }
    if (!d || d.id !== id || d.source !== 'key') return
    if (event.key === 'Escape') {
      event.preventDefault()
      drop(true)
      focusAfter.current = id
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      const index = orderRef.current.indexOf(id) + (event.key === 'ArrowUp' ? -1 : 1)
      if (index < 0 || index >= orderRef.current.length) return
      focusAfter.current = id
      moveTo(id, index)
      setAnnouncement(t('Moved to position {position} of {total}.', { position: index + 1, total: orderRef.current.length }))
    }
  }

  const byId = new Map(tasks.map((t) => [t.id, t]))
  const heldTitle = activeId ? byId.get(activeId)?.title : null

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden">
      <div className={cn('flex flex-col', compact ? 'w-[250px]' : 'w-[400px]')}>
        {!compact ? (
          <div className="mb-3 flex items-end justify-between px-1">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('This week')}</div>
              <div className="text-[15px] font-semibold text-foreground">{t('Priorities')}</div>
            </div>
            <div className="text-xs text-muted-foreground tabular-nums">{t.n(order.length, '{count} task', '{count} tasks')}</div>
          </div>
        ) : null}
        <p id={instructionsId} hidden>
          {t('Press Space to pick up, arrow keys to move, Space to drop, Escape to cancel.')}
        </p>
        <ul ref={listRef} data-demo="list" className={cn('relative flex flex-col', compact ? 'gap-1.5' : 'gap-2')} aria-label={t('Priorities, reorderable')}>
          {order.map((id, index) => {
            const task = byId.get(id)!
            const isActive = activeId === id
            return (
              <li
                key={id}
                ref={(node) => {
                  if (node) wrapRefs.current.set(id, node)
                  else wrapRefs.current.delete(id)
                }}
                data-flip-id={pointerDragId === id ? undefined : id}
                className={cn('relative list-none', isActive && 'z-10')}
              >
                <div
                  ref={(node) => {
                    if (node) cardRefs.current.set(id, node)
                    else cardRefs.current.delete(id)
                  }}
                  data-demo={`item-${id}`}
                  data-lifted={isActive}
                  role="button"
                  tabIndex={0}
                  aria-roledescription={t('sortable item')}
                  aria-pressed={isActive && drag.current?.source === 'key'}
                  aria-describedby={instructionsId}
                  onPointerDown={(e) => onPointerDown(e, id)}
                  onPointerMove={(e) => onPointerMove(e, id)}
                  onPointerUp={(e) => onPointerEnd(e, id, false)}
                  onPointerCancel={(e) => onPointerEnd(e, id, true)}
                  onKeyDown={(e) => onKeyDown(e, id)}
                  onBlur={(e) => {
                    // Focus went to another element (Tab) while the item was held with the keyboard: put it back.
                    // A blur without a target is the browser moving the node while it is being reordered.
                    const d = drag.current
                    if (d?.id === id && d.source === 'key' && e.relatedTarget && e.relatedTarget !== e.currentTarget) drop(true)
                  }}
                  className={cn(
                    'relative flex touch-none items-center gap-3 rounded-xl border bg-card text-card-foreground outline-none select-none',
                    'shadow-[0_1px_2px_rgb(0_0_0/0.06)] will-change-transform focus-visible:ring-2 focus-visible:ring-focus',
                    compact ? 'h-[40px] px-2.5' : 'h-[58px] px-3 [@container_demo_(max-height:419px)]:h-[52px]',
                    isActive ? 'cursor-grabbing border-accent-blue/60' : 'cursor-grab border-border',
                    badge?.id === id && enhanced && 'border-success/60',
                  )}
                >
                  <GripVerticalIcon className={cn('shrink-0 text-tertiary transition-colors', compact ? 'size-3.5' : 'size-4', isActive && 'text-accent-blue-text')} />
                  <span className={cn('flex shrink-0 items-center justify-center rounded-md bg-muted font-semibold text-muted-foreground tabular-nums', compact ? 'size-5 text-[10px]' : 'size-6 text-[11px]')}>{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className={cn('truncate font-medium text-foreground', compact ? 'text-[12px]' : 'text-[13.5px]')}>
                      {t(task.title)}
                      <span className="sr-only">{t(', position {position} of {total}', { position: index + 1, total: order.length })}</span>
                    </div>
                    {!compact ? (
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                        <span className={cn('size-1.5 rounded-full', task.tone)} />
                        {t('{tag} · Due {due}', { tag: t(task.tag), due: t(task.due) })}
                      </div>
                    ) : null}
                  </div>
                  {badge?.id === id ? (
                    <span className="flex items-center gap-1 rounded-full bg-success/15 px-2 py-0.5 text-[11px] font-medium text-success-text animate-in fade-in zoom-in-95">
                      <CheckIcon className="size-3" /> {compact ? `#${badge.position}` : t('Moved to #{position}', { position: badge.position })}
                    </span>
                  ) : null}
                  {!compact ? (
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-secondary-foreground">{task.owner}</span>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
        {!compact ? (
          <div className="mt-3 h-4 px-1 text-xs text-muted-foreground [@container_demo_(max-height:419px)]:h-8" data-demo="status">
            {lifted && heldTitle ? <span className="text-foreground">{t('Holding “{title}”', { title: t(heldTitle) })}</span> : t('Press and drag a task, or focus one and press Space.')}
          </div>
        ) : null}
      </div>
      <div className="sr-only" aria-live="assertive">{announcement}</div>
    </div>
  )
}


export const script: ScriptFactory<DragLiftConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  // The three signs of being picked up; each can be switched off.
  const lifts = config.liftScale > 1 && config.rotation > 0 && config.elevation > 0
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.9] }),
      b.moveTo({ selector: '[data-demo="item-checkout"]', anchor: [0.5, 0.5] }, { duration: 500 }),
      ...b.press(),
      b.wait(250),
      b.drag({ selector: '[data-demo="item-review"]', anchor: [0.5, 0.15] }, { duration: 750 }),
      b.wait(250),
      b.release({ click: false }),
      b.wait(900),
    ]
  }
  return [
    b.mark('Grab'),
    b.caption('Press on a card to pick it up'),
    b.pointer('mouse', { at: [0.9, 0.85] }),
    b.moveTo({ selector: '[data-demo="item-checkout"]', anchor: [0.4, 0.5] }, { duration: 800 }),
    ...b.press(),
    b.notice(plain ? 'The card looks as it did before: nothing says that it is held' : lifts ? 'The card scales up, tilts and casts a larger shadow — it now sits above the list' : 'The picked-up card now sits above the list', { target: '[data-demo="item-checkout"]', placement: 'right', hold: 2400 }),
    b.wait(900),
    b.mark('Drag'),
    b.caption(plain ? 'The list jumps when the order changes' : config.reorderDuration > 0 ? 'Other cards slide apart to make room' : 'Other cards make room at once'),
    b.drag({ selector: '[data-demo="item-copy"]', anchor: [0.4, 0.5] }, { duration: 700 }),
    b.wait(200),
    b.drag({ selector: '[data-demo="item-review"]', anchor: [0.45, 0.1] }, { duration: 700 }),
    b.notice(plain ? 'From one frame to the next, the cards are somewhere else' : config.reorderDuration > 0 ? 'Neighbours animate with FLIP while the held card stays under the pointer' : 'Neighbours jump to their new places while the held card stays under the pointer', { target: '[data-demo="item-copy"]', placement: 'right', hold: 2200 }),
    b.wait(1300),
    b.mark('Drop'),
    b.caption(plain ? 'Release — the card snaps into place' : 'Release — the card springs into its slot'),
    b.release({ click: false }),
    b.notice(plain ? 'Nothing says that it has been put down' : lifts ? 'Scale, tilt and shadow ease back to rest as the card settles' : 'The card comes to rest in its new place', { target: '[data-demo="item-checkout"]', placement: 'right', hold: 2200 }),
    b.wait(1300),
    ...b.dragFromTo({ selector: '[data-demo="item-audit"]', anchor: [0.4, 0.5] }, { selector: '[data-demo="item-copy"]', anchor: [0.4, 0.5] }, { duration: 900 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}
