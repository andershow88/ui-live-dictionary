import { useEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { CircleCheckIcon, CircleXIcon, DownloadIcon, InfoIcon, RefreshCwIcon, SaveIcon, TriangleAlertIcon, WifiOffIcon, XIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, useDemoFrame, useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ToastStackConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type ToastType = 'success' | 'info' | 'warning' | 'error'
type Toast = { id: number; type: ToastType; title: string; description: string; leaving: boolean }

const TYPES = {
  success: { icon: CircleCheckIcon, color: 'text-success', label: 'Success' },
  info: { icon: InfoIcon, color: 'text-accent-blue-text', label: 'Info' },
  warning: { icon: TriangleAlertIcon, color: 'text-warning', label: 'Warning' },
  error: { icon: CircleXIcon, color: 'text-destructive', label: 'Error' },
} as const

const MESSAGES: Record<string, Omit<Toast, 'id' | 'leaving'>> = {
  save: { type: 'success', title: 'Changes saved successfully', description: 'Design System.fig was synced to all devices.' },
  export: { type: 'info', title: 'Your export is ready', description: 'Monthly Report.pdf is ready to download.' },
  update: { type: 'warning', title: 'Update available', description: 'Version 2.4 includes performance improvements.' },
  offline: { type: 'error', title: 'Connection lost', description: 'Changes will sync when you are back online.' },
  restored: { type: 'success', title: 'Connection restored', description: 'All pending changes were synced.' },
}

// `short` is the card's one-word label (the first word of the English label).
const ACTIONS: Array<{ key: string; label: string; short: string; hint: string; icon: typeof SaveIcon }> = [
  { key: 'save', label: 'Save changes', short: 'Save', hint: 'Success', icon: SaveIcon },
  { key: 'export', label: 'Export report', short: 'Export', hint: 'Info', icon: DownloadIcon },
  { key: 'update', label: 'Check for updates', short: 'Check', hint: 'Warning', icon: RefreshCwIcon },
  { key: 'offline', label: 'Go offline', short: 'Go', hint: 'Error', icon: WifiOffIcon },
]

const STEP_TOASTS: Array<Array<{ key: string; leaving?: boolean; fraction: number }>> = [
  [{ key: 'save', fraction: 0.9 }],
  [{ key: 'update', fraction: 0.35 }, { key: 'export', fraction: 0.6 }, { key: 'save', fraction: 0.85 }],
  [{ key: 'update', fraction: 0.35 }, { key: 'export', fraction: 0.6 }, { key: 'save', fraction: 0.85 }],
  [{ key: 'update', leaving: true, fraction: 0.35 }, { key: 'export', fraction: 0.6 }, { key: 'save', fraction: 0.85 }],
  [{ key: 'export', fraction: 0.18 }, { key: 'save', fraction: 0.42 }],
]

export const steps: StepDefinition[] = [
  { title: 'First toast', description: 'An action completes and a toast slides in from below. It carries a type icon, a short message and a countdown bar.', highlight: '[data-demo="toast"]', property: 'transform: translateY(100%) → none' },
  { title: 'Depth', description: 'Newer toasts arrive in front. Older ones move up by a small offset and shrink a little, so the stack reads as ordered by time.', highlight: '[data-demo="stack"]', property: 'translateY(−i × offset) scale(1 − i × step)' },
  { title: 'Hover expansion', description: 'While the pointer (or focus) is on the stack, the toasts spread out at full size and every countdown pauses, so nothing expires while it is being read.', highlight: '[data-demo="stack"]', property: 'translateY(−i × (height + gap)); timers paused' },
  { title: 'Dismissal', description: 'A toast can be closed with its button or swiped away. It leaves sideways and the toasts behind it move forward.', highlight: '[data-demo="toast"][data-front="true"]', property: 'translateX(120%) · opacity: 0' },
  { title: 'Expiry', description: 'Unattended toasts expire when their countdown ends, oldest first, and the stack settles back to fewer items.', highlight: '[data-demo="bar"]', property: 'scaleX(remaining / lifetime)' },
]

export default function ToastStackDemo({ config, mode, variant, step, size }: DemoProps<ToastStackConfig>) {
  const compact = size === 'card'
  const stacked = variant === 'enhanced'
  const isStep = mode === 'step'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()

  const H = compact ? 40 : 68
  const W = compact ? 196 : 340
  const GAP = compact ? 6 : 10
  const maxVisible = stacked ? config.maxVisible : 1

  const remaining = useRef(new Map<number, number>())
  // The library card starts with a small sample stack so that it is informative while idle.
  const [toasts, setToasts] = useState<Toast[]>(() => {
    if (!compact || isStep) return []
    return (stacked ? ['update', 'export', 'save'] : ['update']).map((key, i) => {
      remaining.current.set(i + 1, config.lifetime)
      return { ...MESSAGES[key], id: i + 1, leaving: false }
    })
  })
  const [pointerIn, setPointerIn] = useState(false)
  const [focusIn, setFocusIn] = useState(false)
  const [drag, setDrag] = useState<{ id: number; dx: number } | null>(null)
  const idRef = useRef(10)
  const rootRef = useRef<HTMLDivElement>(null)
  const dragStart = useRef<{ x: number; scale: number; id: number } | null>(null)

  const hoverExpand = stacked && config.expandOnHover
  const paused = isStep || (hoverExpand && (pointerIn || focusIn))
  const expanded = isStep ? step === 2 || step === 3 : hoverExpand && (pointerIn || focusIn)

  const push = (key: string) => {
    if (isStep) return
    const message = MESSAGES[key]
    const id = idRef.current++
    remaining.current.set(id, config.lifetime)
    setToasts((current) => {
      const alive = current.filter((t) => !t.leaving)
      const next = [{ ...message, id, leaving: false }, ...alive]
      return next.slice(0, maxVisible + 1).map((t, i) => (i >= maxVisible ? { ...t, leaving: true } : t))
    })
  }

  const dismiss = (id: number) => {
    setToasts((current) => current.map((t) => (t.id === id ? { ...t, leaving: true } : t)))
    timers.after(260, () => {
      remaining.current.delete(id)
      setToasts((current) => current.filter((t) => t.id !== id))
    })
  }
  const dismissRef = useLatest(dismiss)

  // Drop toasts that overflowed (they were marked leaving) after their exit animation.
  useEffect(() => {
    const leaving = toasts.filter((t) => t.leaving)
    if (leaving.length === 0) return
    const cancel = timers.after(260, () => {
      for (const t of leaving) remaining.current.delete(t.id)
      setToasts((current) => current.filter((t) => !t.leaving))
    })
    return cancel
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toasts.filter((t) => t.leaving).map((t) => t.id).join(',')])

  // Countdown: one frame loop while toasts exist, writing progress straight to the DOM.
  useDemoFrame((dt) => {
    if (paused) return
    for (const toast of toasts) {
      if (toast.leaving) continue
      const left = (remaining.current.get(toast.id) ?? config.lifetime) - dt
      remaining.current.set(toast.id, left)
      const bar = rootRef.current?.querySelector<HTMLElement>(`[data-bar="${toast.id}"]`)
      if (bar) bar.style.transform = `scaleX(${Math.max(0, left / config.lifetime)})`
      if (left <= 0) dismissRef.current(toast.id)
    }
  }, !isStep && toasts.some((t) => !t.leaving))

  // Step Through: the stack is derived from the step.
  const view: Array<Toast & { fraction: number }> = isStep
    ? STEP_TOASTS[Math.min(step, STEP_TOASTS.length - 1)].map((item, i) => {
        const message = MESSAGES[item.key]
        return { ...message, id: 100 + i, leaving: !!item.leaving, fraction: item.fraction }
      })
    : toasts.map((t) => ({ ...t, fraction: Math.max(0, (remaining.current.get(t.id) ?? config.lifetime) / config.lifetime) }))

  const alive = view.filter((t) => !t.leaving)
  const aliveCount = alive.length
  const regionHeight = expanded ? Math.max(1, aliveCount) * H + Math.max(0, aliveCount - 1) * GAP : H + Math.max(0, aliveCount - 1) * Math.min(config.offset, 24)
  const duration = reduced ? 120 : 360

  const onDragStart = (event: ReactPointerEvent, id: number) => {
    if ((event.pointerType === 'mouse' && event.button !== 0) || (event.target as HTMLElement).closest('button')) return
    capturePointer(event)
    dragStart.current = { x: event.clientX, scale: screenScale(rootRef.current), id }
    setDrag({ id, dx: 0 })
  }
  const onDragMove = (event: ReactPointerEvent) => {
    const start = dragStart.current
    if (!start) return
    // clientX is in screen pixels; the swipe offset and the threshold are layout pixels (the stage may be shown scaled).
    setDrag({ id: start.id, dx: Math.max(-12, (event.clientX - start.x) / start.scale) })
  }
  const onDragEnd = (event: ReactPointerEvent) => {
    const start = dragStart.current
    if (!start) return
    releasePointer(event)
    const dx = (event.clientX - start.x) / start.scale
    dragStart.current = null
    setDrag(null)
    if (dx > 70) dismiss(start.id)
  }

  const buttonClass = cn(
    'flex items-center gap-2.5 rounded-xl border border-border bg-card text-left shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-focus',
    compact ? 'h-7 px-2' : 'h-14 px-3.5',
  )

  return (
    <div ref={rootRef} data-demo="root" className="relative size-full overflow-hidden">
      {/* The application the notifications belong to */}
      <div className={cn('absolute', compact ? 'top-3 left-3 w-[56%]' : 'top-6 left-7 w-[min(360px,52%)]')}>
        {!compact ? (
          <div className="mb-3.5">
            <div className="text-[15px] font-semibold tracking-tight">{'Design System.fig'}</div>
            <div className="text-[12px] text-muted-foreground">{t('Last edited 2 hours ago')}</div>
          </div>
        ) : null}
        <div className={cn('grid grid-cols-2', compact ? 'gap-1.5' : 'gap-2.5')}>
          {ACTIONS.map(({ key, label, short, hint, icon: Icon }) => (
            <button key={key} type="button" data-demo={`action-${key}`} onClick={() => push(key)} className={buttonClass}>
              <Icon className={cn('shrink-0', compact ? 'size-3' : 'size-4', key === 'save' ? 'text-success' : key === 'export' ? 'text-accent-blue-text' : key === 'update' ? 'text-warning' : 'text-destructive')} />
              <span className="min-w-0">
                <span className={cn('block truncate font-medium', compact ? 'text-[9px]' : 'text-[12px] leading-4')}>{compact ? t(short) : t(label)}</span>
                {!compact ? <span className="block text-[11px] leading-4 text-muted-foreground">{t(hint)}</span> : null}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* The toast stack, positioned inside the demo */}
      <section
        aria-label={t('Notifications')}
        data-demo="stack"
        className={cn('absolute', compact ? 'right-2.5 bottom-2.5' : 'right-6 bottom-6')}
        style={{ width: W, height: regionHeight }}
        onPointerEnter={() => setPointerIn(true)}
        onPointerLeave={() => setPointerIn(false)}
        onFocus={() => setFocusIn(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusIn(false)
        }}
      >
        {view.map((toast) => {
          const index = alive.findIndex((t) => t.id === toast.id)
          const position = index === -1 ? view.filter((t) => !t.leaving && view.indexOf(t) < view.indexOf(toast)).length : index
          const isFront = position === 0 && !toast.leaving
          const type = TYPES[toast.type]
          const Icon = type.icon
          const depth = expanded || !stacked ? 0 : position
          const scale = expanded ? 1 : Math.max(0.7, 1 - position * config.scaleStep)
          const y = expanded ? -position * (H + GAP) : -depth * config.offset
          const dragging = drag?.id === toast.id
          const dx = dragging ? drag.dx : 0
          const hiddenBehind = position >= maxVisible
          return (
            <div
              key={toast.id}
              data-demo="toast"
              data-front={isFront}
              data-type={toast.type}
              role={toast.type === 'error' ? 'alert' : 'status'}
              className="absolute right-0 bottom-0 touch-pan-y select-none"
              style={{
                width: W,
                height: H,
                zIndex: 50 - position,
                transformOrigin: 'bottom center',
                transform: toast.leaving ? `translateX(${isStep ? W * 0.5 : W + 40}px)` : `translate(${dx}px, ${y}px) scale(${scale})`,
                opacity: toast.leaving ? (isStep ? 0.35 : 0) : hiddenBehind ? 0 : dragging ? 1 - Math.min(0.5, Math.abs(dx) / 240) : 1,
                transition: dragging ? 'none' : `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${duration * 0.7}ms ease-out`,
                pointerEvents: toast.leaving || (!expanded && position > 0) ? 'none' : 'auto',
              }}
              onPointerDown={(event) => onDragStart(event, toast.id)}
              onPointerMove={onDragMove}
              onPointerUp={onDragEnd}
              onPointerCancel={onDragEnd}
            >
              <ToastBody toast={toast} Icon={Icon} colorClass={type.color} showContent={expanded || position === 0 || !stacked} compact={compact} onClose={(event) => {
                dismiss(toast.id)
                // A person who closed it with the keyboard keeps their place: the toast and its button are about to go.
                if (event.isTrusted && event.detail === 0) rootRef.current?.querySelector<HTMLElement>('[data-demo^="action-"]')?.focus()
              }} fraction={toast.fraction} reduced={reduced} />
            </div>
          )
        })}
      </section>
    </div>
  )
}

function ToastBody({
  toast,
  Icon,
  colorClass,
  showContent,
  compact,
  onClose,
  fraction,
  reduced,
}: {
  toast: Toast
  Icon: typeof InfoIcon
  colorClass: string
  showContent: boolean
  compact: boolean
  onClose: (event: ReactMouseEvent<HTMLButtonElement>) => void
  fraction: number
  reduced: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Entrance: the toast rises into place. Runs once on mount.
  useEffect(() => {
    if (reduced) {
      ref.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: 'backwards' })
      return
    }
    ref.current?.animate([{ opacity: 0, transform: 'translateY(60%) scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' })
  }, [reduced])
  return (
    <div ref={ref} className="relative size-full overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-popover">
      <div className={cn('flex size-full items-center transition-opacity duration-200', compact ? 'gap-1.5 pr-5 pl-2' : 'gap-3 pr-9 pl-3.5', showContent ? 'opacity-100' : 'opacity-0')}>
        <Icon className={cn('shrink-0', colorClass, compact ? 'size-3.5' : 'size-5')} />
        <div className="min-w-0">
          <div className={cn('truncate font-semibold tracking-tight', compact ? 'text-[10px] leading-3.5' : 'text-[13px] leading-5')}>{t(toast.title)}</div>
          {!compact ? <div className="truncate text-[12px] leading-4 text-muted-foreground">{t(toast.description)}</div> : null}
        </div>
        <button
          type="button"
          data-demo="close"
          aria-label={t('Dismiss: {title}', { title: t(toast.title) })}
          onClick={onClose}
          className={cn('absolute grid place-items-center rounded-md text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus', compact ? 'top-1 right-1 size-4' : 'top-2 right-2 size-6')}
        >
          <XIcon className={compact ? 'size-2.5' : 'size-3.5'} />
        </button>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-muted/60" aria-hidden>
        <div data-demo="bar" data-bar={toast.id} className={cn('h-full origin-left', colorClass.replace('text-', 'bg-'))} style={{ transform: `scaleX(${fraction})` }} />
      </div>
    </div>
  )
}

const STACK = '[data-demo="stack"]'
const FRONT = '[data-demo="toast"][data-front="true"]'

export const script: ScriptFactory<ToastStackConfig> = (b, { config, size, variant }) => {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.2] }),
      ...b.click('[data-demo="action-save"]', { moveDuration: 600 }),
      b.wait(250),
      ...b.click('[data-demo="action-export"]', { moveDuration: 350 }),
      b.wait(250),
      ...b.click('[data-demo="action-update"]', { moveDuration: 350 }),
      b.wait(500),
      b.moveTo(STACK, { duration: 500 }),
      b.wait(900),
      b.moveTo({ at: [0.4, 0.8] }, { duration: 500 }),
      b.wait(600),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Notify'),
      b.caption('Each new notification replaces the previous one'),
      b.pointer('mouse', { at: [0.9, 0.2] }),
      ...b.click('[data-demo="action-save"]', { moveDuration: 800 }),
      b.wait(900),
      ...b.click('[data-demo="action-export"]', { moveDuration: 450 }),
      b.wait(900),
      ...b.click('[data-demo="action-update"]', { moveDuration: 450 }),
      b.wait(700),
      b.notice('Only the latest message survives: the save confirmation and the export message were replaced before they could be read', { target: STACK, placement: 'left', hold: 3200 }),
      ...b.click('[data-demo="action-offline"]', { moveDuration: 450 }),
      b.wait(3200),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Notify'),
    b.caption('Actions trigger notifications'),
    b.pointer('mouse', { at: [0.9, 0.2] }),
    ...b.click('[data-demo="action-save"]', { moveDuration: 800 }),
    b.wait(200),
    ...b.click('[data-demo="action-export"]', { moveDuration: 450 }),
    b.wait(200),
    ...b.click('[data-demo="action-update"]', { moveDuration: 450 }),
    b.mark('Stack'),
    b.caption('New toasts arrive in front; older ones recede behind'),
    b.notice(config.scaleStep > 0 ? 'Older toasts peek out behind the newest, smaller and offset' : 'Older toasts peek out behind the newest, each a little higher', { target: STACK, placement: 'left', hold: 2400 }),
    b.wait(500),
    ...b.click('[data-demo="action-offline"]', { moveDuration: 450 }),
    b.wait(700),
    b.mark(config.expandOnHover ? 'Expand' : 'Hover'),
    b.caption(config.expandOnHover ? 'Hover expands the stack and pauses every timer' : 'Without the expansion, hovering changes nothing: the countdowns run on'),
    b.moveTo(STACK, { duration: 800 }),
    b.wait(500),
    config.expandOnHover && b.notice('The countdown bars stop while the stack is hovered, so nothing expires while it is being read', { target: STACK, placement: 'left', hold: 2600 }),
    b.wait(config.expandOnHover ? 1900 : 1200),
    b.mark('Dismiss'),
    b.caption('A swipe or the close button dismisses a toast'),
    ...b.swipe(FRONT, { dx: 190, duration: 450 }),
    b.wait(900),
    b.moveTo({ at: [0.4, 0.5] }, { duration: 700 }),
    b.mark('Expire'),
    b.caption('Left alone, toasts expire when their countdown ends'),
    b.wait(3600),
    b.hidePointer(),
    b.caption(null),
  ]
}
