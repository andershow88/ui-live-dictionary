import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MousePointer2Icon } from 'lucide-react'
import { focusWithin, showsFocus, useDemoApi, useDemoClock, useDemoTimers, useLatest, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { LiveCursorsConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Collaborator = 'maya' | 'jonas' | 'aiko'
type Phase = 'hidden' | 'active' | 'idle'
type Keyframe = [t: number, x: number, y: number]

/** Length of one simulated session loop in seconds. All paths start and end at the same point. */
const LOOP = 12
/** A cursor that has sent nothing for this long fades out (ms of demo time). */
const IDLE_AFTER = 1500

const PEOPLE: Array<{ id: Collaborator; name: string; full: string; color: string }> = [
  { id: 'maya', name: 'Maya', full: 'Maya Chen', color: 'var(--chart-1)' },
  { id: 'jonas', name: 'Jonas', full: 'Jonas Weber', color: 'var(--chart-4)' },
  { id: 'aiko', name: 'Aiko', full: 'Aiko Tanaka', color: 'var(--chart-5)' },
]

/** Sticky notes in normalised board coordinates (fractions of the board). */
const NOTES = [
  { id: 'note-1', title: 'Pricing page copy', body: 'Three plans, annual toggle', x: 0.06, y: 0.14, w: 0.26, h: 0.26 },
  { id: 'note-2', title: 'Onboarding emails', body: 'Day 1, day 3, day 7', x: 0.38, y: 0.52, w: 0.26, h: 0.26 },
  { id: 'note-3', title: 'Release checklist', body: 'QA, changelog, announce', x: 0.67, y: 0.12, w: 0.26, h: 0.26 },
]
const CARD_NOTES = NOTES.filter((note) => note.id !== 'note-2')

/** The "true" movement of each collaborator, as keyframes in normalised board coordinates. */
const PATHS: Record<Collaborator, Keyframe[]> = {
  maya: [[0, 0.2, 0.62], [1.5, 0.45, 0.4], [3, 0.6, 0.6], [4.5, 0.35, 0.78], [6, 0.52, 0.5], [7.5, 0.72, 0.62], [9, 0.55, 0.82], [10.5, 0.3, 0.7], [12, 0.2, 0.62]],
  jonas: [[0, 0.9, 0.78], [2.2, 0.8, 0.3], [2.8, 0.78, 0.27], [4, 0.82, 0.31], [5, 0.77, 0.3], [8.4, 0.77, 0.3], [10, 0.92, 0.7], [12, 0.9, 0.78]],
  aiko: [[0, 0.1, 0.85], [2, 0.2, 0.5], [3.4, 0.17, 0.3], [3.8, 0.18, 0.32], [8.4, 0.18, 0.32], [9.6, 0.34, 0.7], [10.8, 0.12, 0.88], [12, 0.1, 0.85]],
}
/** Jonas selects the release checklist from 3.0 s to 8.4 s of each loop. */
const SELECTION = { who: 'jonas' as Collaborator, note: 'note-3', from: 3, to: 8.4 }

const smoothstep = (t: number) => t * t * (3 - 2 * t)

/** Pure: the position of a collaborator at time `t` (seconds into the loop). */
export function positionAt(path: Keyframe[], t: number) {
  const time = ((t % LOOP) + LOOP) % LOOP
  for (let i = 1; i < path.length; i++) {
    if (time <= path[i][0]) {
      const [t0, x0, y0] = path[i - 1]
      const [t1, x1, y1] = path[i]
      const u = smoothstep((time - t0) / Math.max(1e-6, t1 - t0))
      return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u }
    }
  }
  const last = path[path.length - 1]
  return { x: last[1], y: last[2] }
}

/** Spring values are stored in thousandths of the board size so the engine's rest thresholds (0.5 units) are sub-pixel. */
const SCALE = 1000
const initial = { mayax: 500, mayay: 500, jonasx: 500, jonasy: 500, aikox: 500, aikoy: 500 }
type SpringKey = keyof typeof initial

export default function LiveCursorsDemo({ config, variant, size }: DemoProps<LiveCursorsConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const clock = useDemoClock()
  const timers = useDemoTimers()
  const boardRef = useRef<HTMLDivElement>(null)
  const youRef = useRef<HTMLSpanElement>(null)
  const cursorRefs = useRef<Partial<Record<Collaborator, HTMLDivElement | null>>>({})
  const boardSize = useRef({ w: 1, h: 1 })
  const live = useRef(false)
  const startedAt = useRef(0)
  const lastSent = useRef<Record<Collaborator, { x: number; y: number; at: number } | null>>({ maya: null, jonas: null, aiko: null })
  const phaseRef = useRef<Record<Collaborator, Phase>>({ maya: 'hidden', jonas: 'hidden', aiko: 'hidden' })
  const seq = useRef(7)
  const stopTimer = useRef<(() => void) | null>(null)
  const idleTimer = useRef<(() => void) | null>(null)
  const [phase, setPhase] = useState<Record<Collaborator, Phase>>(phaseRef.current)
  const [selection, setSelection] = useState<{ note: string; by: Collaborator } | null>(null)

  const smoothing = reduced ? config.smoothing * 0.5 : config.smoothing
  const rate = 1000 / Math.max(20, smoothing)
  const interpolate = enhanced && config.interpolate
  const latest = useLatest({ interval: config.updateInterval, interpolate })

  const place = (values: Record<SpringKey, number>) => {
    const { w, h } = boardSize.current
    for (const person of PEOPLE) {
      const element = cursorRefs.current[person.id]
      if (element) element.style.transform = `translate3d(${(values[`${person.id}x` as SpringKey] / SCALE) * w}px, ${(values[`${person.id}y` as SpringKey] / SCALE) * h}px, 0)`
    }
  }
  const spring = useSprings<SpringKey>(initial, { stiffness: rate * rate, damping: 2 * rate, mass: 1 }, place)

  /** The card preview rests on a frozen moment of the session so it is informative while idle. */
  const restSnapshot = () => {
    const values: Partial<Record<SpringKey, number>> = {}
    const rest: Record<Collaborator, { x: number; y: number }> = { maya: { x: 0.5, y: 0.78 }, jonas: { x: 0.78, y: 0.55 }, aiko: { x: 0.2, y: 0.7 } }
    for (const person of PEOPLE) {
      const point = rest[person.id]
      values[`${person.id}x` as SpringKey] = point.x * SCALE
      values[`${person.id}y` as SpringKey] = point.y * SCALE
    }
    spring.jump(values)
    phaseRef.current = { maya: 'active', jonas: 'active', aiko: 'active' }
    setPhase(phaseRef.current)
    setSelection({ note: SELECTION.note, by: SELECTION.who })
  }

  useLayoutEffect(() => {
    const board = boardRef.current
    if (!board) return
    const measure = () => {
      boardSize.current = { w: board.clientWidth || 1, h: board.clientHeight || 1 }
      place(spring.get())
    }
    measure()
    if (compact) restSnapshot()
    const observer = new ResizeObserver(measure)
    observer.observe(board)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const setPhaseOf = (id: Collaborator, next: Phase) => {
    if (phaseRef.current[id] === next) return
    phaseRef.current = { ...phaseRef.current, [id]: next }
    setPhase(phaseRef.current)
  }

  /** One "network message" from a collaborator arrives. */
  const receive = (id: Collaborator, x: number, y: number) => {
    const wasActive = phaseRef.current[id] === 'active'
    const target = { [`${id}x`]: x * SCALE, [`${id}y`]: y * SCALE } as Partial<Record<SpringKey, number>>
    // A cursor that (re)appears jumps to its position instead of flying across the board.
    if (!latest.current.interpolate || !wasActive) spring.jump(target)
    else spring.set(target)
    setPhaseOf(id, 'active')
  }

  const nextDelay = () => {
    seq.current = (seq.current * 48271) % 2147483647
    const jitter = 0.7 + 0.6 * (seq.current / 2147483647)
    return Math.max(20, latest.current.interval * jitter)
  }

  const tick = (id: Collaborator) => {
    if (!live.current) return
    const now = clock.time
    const t = (now - startedAt.current) / 1000
    const point = positionAt(PATHS[id], t)
    const previous = lastSent.current[id]
    // Like a real presence channel, nothing is sent while the pointer is not moving.
    if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) > 0.002) {
      lastSent.current[id] = { ...point, at: now }
      receive(id, point.x, point.y)
    }
    if (id === SELECTION.who) {
      const inside = (t % LOOP) >= SELECTION.from && (t % LOOP) < SELECTION.to
      setSelection((current) => (inside ? (current ?? { note: SELECTION.note, by: id }) : null))
    }
    timers.after(nextDelay(), () => tick(id))
  }

  const checkIdle = () => {
    for (const person of PEOPLE) {
      const sent = lastSent.current[person.id]
      if (phaseRef.current[person.id] === 'active' && sent && clock.time - sent.at > IDLE_AFTER) setPhaseOf(person.id, 'idle')
    }
  }

  const start = () => {
    stopTimer.current?.()
    stopTimer.current = null
    if (live.current) return
    live.current = true
    startedAt.current = clock.time
    lastSent.current = { maya: null, jonas: null, aiko: null }
    PEOPLE.forEach((person, index) => timers.after(60 + index * 90, () => tick(person.id)))
    idleTimer.current = timers.every(250, checkIdle)
  }

  const stop = () => {
    timers.clearAll()
    if (!live.current) return
    live.current = false
    idleTimer.current = null
    stopTimer.current = null
    phaseRef.current = { maya: 'hidden', jonas: 'hidden', aiko: 'hidden' }
    setPhase(phaseRef.current)
    setSelection(null)
    if (compact) restSnapshot()
  }

  useDemoApi({ start, stop })
  useEffect(() => () => timers.clearAll(), [timers])

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const board = boardRef.current
    if (!board || !youRef.current) return
    const rect = board.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    // Rounded by toFixed first: Intl would round 0.075 up where toFixed gives 0.07.
    const coordinate = (value: number) => formatNumber(Number(value.toFixed(2)), { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false })
    youRef.current.textContent = t('{x}, {y}', { x: coordinate(x), y: coordinate(y) })
  }

  const notes = compact ? CARD_NOTES : NOTES
  const people = compact ? PEOPLE.slice(0, 2) : PEOPLE
  const activeCount = people.filter((person) => phase[person.id] === 'active').length

  return (
    <div className={cn('relative flex size-full items-center justify-center', compact ? 'p-2.5' : 'p-6')}>
      <div className={cn('flex size-full flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-md ring-card', compact ? '' : 'max-h-[460px] max-w-[780px]')}>
        <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-8 px-2.5' : 'h-12 px-4')}>
          <div className="flex min-w-0 items-center gap-2">
            <span className={cn('truncate font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-sm')}>{t('Launch plan')}</span>
            {compact ? null : <span className="hidden rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground @min-[360px]/demo:inline">{t('Whiteboard')}</span>}
          </div>
          <div className="flex items-center gap-2">
            {compact ? null : (
              <span className="hidden text-[11px] text-muted-foreground tabular-nums @min-[520px]/demo:inline" data-demo="status">
                {enhanced && config.interpolate ? t('Updates every {interval} ms · smoothed', { interval: config.updateInterval }) : t('Updates every {interval} ms · raw', { interval: config.updateInterval })}
              </span>
            )}
            <ul className="flex items-center -space-x-1.5" aria-label={t('People on this board, {count} active', { count: activeCount + 1 })} data-demo="presence">
              <li className={cn('grid place-items-center rounded-full bg-foreground font-semibold text-background ring-2 ring-card', compact ? 'h-5 min-w-5 px-1 text-[8px]' : 'h-7 min-w-7 px-1.5 text-[10px]')} aria-label={t('You')}>
                {t('You')}
              </li>
              {people.map((person) => (
                <li
                  key={person.id}
                  data-demo={`avatar-${person.id}`}
                  aria-label={phase[person.id] === 'active' ? t('{name}, active', { name: person.full }) : phase[person.id] === 'idle' ? t('{name}, idle', { name: person.full }) : t('{name}, not editing', { name: person.full })}
                  className={cn('relative grid place-items-center rounded-full font-semibold ring-2 ring-card transition-[background-color,box-shadow,color] duration-200', compact ? 'size-5 text-[8px]' : 'size-7 text-[10px]', phase[person.id] === 'active' ? 'text-foreground' : 'text-muted-foreground')}
                  // Somebody who is away loses the colour, not the initial: a faded element would fade its text as well.
                  style={
                    phase[person.id] === 'active'
                      ? { backgroundColor: `color-mix(in oklab, ${person.color} 30%, var(--card))`, boxShadow: `inset 0 0 0 1.5px ${person.color}` }
                      : { backgroundColor: `color-mix(in oklab, ${person.color} 10%, var(--card))`, boxShadow: `inset 0 0 0 1.5px color-mix(in oklab, ${person.color} 45%, var(--card))` }
                  }
                >
                  {person.name.slice(0, 1)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          ref={boardRef}
          data-demo="board"
          role="group"
          aria-label={t('Whiteboard')}
          tabIndex={compact ? undefined : 0}
          onFocus={() => {
            // Without a pointer the session starts with the focus: the board is the only thing there is to reach.
            stopTimer.current?.()
            stopTimer.current = null
            start()
          }}
          onBlur={(event) => {
            if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
            stopTimer.current?.()
            stopTimer.current = live.current ? timers.after(4000, stop) : null
          }}
          className="relative min-h-0 flex-1 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_16%,transparent)_1px,transparent_1px)] bg-size-[18px_18px]"
          onPointerEnter={() => {
            stopTimer.current?.()
            stopTimer.current = null
            start()
          }}
          onPointerLeave={() => {
            stopTimer.current?.()
            // While the board has the focus of a keyboard the session goes on; a click has only left the focus here.
            const focused = focusWithin(boardRef.current)
            stopTimer.current = live.current && !(focused && showsFocus(focused)) ? timers.after(4000, stop) : null
          }}
          onPointerMove={onPointerMove}
        >
          {notes.map((note) => {
            const chosen = selection?.note === note.id ? PEOPLE.find((person) => person.id === selection.by) : undefined
            return (
              <div
                key={note.id}
                data-demo={note.id}
                data-selected={chosen ? chosen.id : undefined}
                className="absolute rounded-lg bg-card p-2 shadow-sm ring-card"
                style={{
                  left: `min(${note.x * 100}%, calc(100% - ${(compact ? 92 : 112) + 8}px))`,
                  top: `${(compact ? Math.max(note.y, 0.26) : note.y) * 100}%`,
                  width: `max(${note.w * 100}%, ${compact ? 92 : 112}px)`,
                  height: `max(${note.h * 100}%, ${compact ? 40 : 64}px)`,
                  outline: chosen ? `2px solid ${chosen.color}` : '2px solid transparent',
                  outlineOffset: 2,
                  transition: reduced ? 'none' : 'outline-color 160ms ease-out',
                }}
              >
                <div className={cn('font-semibold tracking-tight', compact ? 'text-[10px]' : 'text-[13px]')}>{t(note.title)}</div>
                {compact ? null : <div className="mt-1 text-[12px] text-muted-foreground">{t(note.body)}</div>}
                {chosen ? (
                  <span
                    className={cn('absolute -top-5 -left-0.5 rounded px-1.5 py-px font-medium text-foreground', compact ? 'text-[8px]' : 'text-[10px]')}
                    style={{ background: `color-mix(in oklab, ${chosen.color} 28%, var(--card))`, boxShadow: `0 0 0 1px ${chosen.color}` }}
                  >
                    {t('{name} selected', { name: chosen.name })}
                  </span>
                ) : null}
              </div>
            )
          })}

          {people.map((person) => (
            <div
              key={person.id}
              ref={(element) => {
                cursorRefs.current[person.id] = element
              }}
              data-demo={`cursor-${person.id}`}
              data-phase={phase[person.id]}
              aria-hidden
              className={cn('pointer-events-none absolute top-0 left-0 z-20 transition-opacity', reduced ? 'duration-150' : 'duration-300', phase[person.id] === 'active' ? 'opacity-100' : 'opacity-0')}
              style={{ willChange: 'transform' }}
            >
              <MousePointer2Icon className={compact ? 'size-3.5' : 'size-[18px]'} style={{ color: person.color, fill: person.color }} strokeWidth={1.5} />
              <span
                className={cn('absolute top-3.5 left-3 rounded-full px-1.5 py-px font-medium whitespace-nowrap text-foreground', compact ? 'text-[8px]' : 'text-[11px]')}
                style={{ background: `color-mix(in oklab, ${person.color} 26%, var(--card))`, boxShadow: `0 0 0 1px ${person.color}` }}
              >
                {person.name}
              </span>
            </div>
          ))}

          {compact ? null : (
            <div className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-[11px] text-muted-foreground shadow-sm ring-card">
              <span>{t('Your pointer')}</span>
              <span ref={youRef} className="font-mono text-foreground tabular-nums" data-demo="you">
                –
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const BOARD = '[data-demo="board"]'

export const script: ScriptFactory<LiveCursorsConfig> = (b, { config, variant, size }) => {
  const raw = variant === 'baseline' || !config.interpolate
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.8] }),
      b.moveTo({ selector: BOARD, anchor: [0.5, 0.75] }, { duration: 400 }),
      b.call(({ api }) => (api.start as () => void)()),
      b.moveTo({ selector: BOARD, anchor: [0.3, 0.55] }, { duration: 1200 }),
      b.moveTo({ selector: BOARD, anchor: [0.62, 0.7] }, { duration: 1200 }),
      b.wait(600),
      b.call(({ api }) => (api.stop as () => void)()),
      b.wait(500),
    ]
  }
  return [
    b.mark('Join'),
    b.caption('Collaborators join the board and their cursors appear'),
    b.pointer('mouse', { at: [0.5, 0.9] }),
    b.moveTo({ selector: BOARD, anchor: [0.5, 0.8] }, { duration: 500 }),
    b.call(({ api }) => (api.start as () => void)()),
    b.wait(1100),
    b.mark('Movement'),
    b.caption(raw ? 'Raw positions jump at the rate they arrive' : 'Positions arrive a few times a second; the cursor glides between them'),
    b.notice(raw ? 'Each network message moves the cursor in a step' : 'Interpolation fills the gaps between messages', { target: '[data-demo="cursor-maya"]', placement: 'right', hold: 2400 }),
    b.moveTo({ selector: BOARD, anchor: [0.3, 0.6] }, { duration: 1300 }),
    b.moveTo({ selector: BOARD, anchor: [0.55, 0.45] }, { duration: 1300 }),
    b.mark('Selection'),
    b.caption('A collaborator selects a note and it gets an outline in their colour'),
    b.notice('The selection outline uses the person’s colour', { target: '[data-demo="note-3"]', placement: 'bottom', hold: 2400 }),
    b.moveTo({ selector: BOARD, anchor: [0.7, 0.7] }, { duration: 1500 }),
    b.wait(900),
    b.mark('Idle'),
    b.caption('Cursors that stop sending updates fade out'),
    b.notice('No update for about a second and a half: the cursor fades', { target: '[data-demo="cursor-aiko"]', placement: 'right', hold: 2200 }),
    b.moveTo({ selector: BOARD, anchor: [0.4, 0.8] }, { duration: 1300 }),
    b.wait(600),
    b.call(({ api }) => (api.stop as () => void)()),
    b.moveTo({ at: [0.5, 0.97] }, { duration: 400 }),
    b.caption(null),
    b.wait(500),
  ]
}
