import { useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { CalendarIcon, MessageSquareIcon } from 'lucide-react'
import { capturePointer, layoutBox, releasePointer, screenScale, useDemoFrame, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { VelocityTiltConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Velocity-based tilt targets: the card leans into the direction of motion. Velocities in px/s. */
export function velocityTilt(vx: number, vy: number, config: Pick<VelocityTiltConfig, 'sensitivity' | 'maxTilt'>) {
  return {
    rz: clamp((vx / 1000) * config.sensitivity, -config.maxTilt, config.maxTilt),
    rx: clamp((vy / 1000) * config.sensitivity * 0.6, -config.maxTilt * 0.6, config.maxTilt * 0.6),
  }
}

/** Position-based tilt targets (the baseline): the angle depends on where the card is, not how fast it moves. */
export function positionTilt(center: { x: number; y: number }, board: { w: number; h: number }, config: Pick<VelocityTiltConfig, 'maxTilt'>) {
  return {
    rz: clamp(((center.x - board.w / 2) / (board.w / 2)) * config.maxTilt * 0.75, -config.maxTilt, config.maxTilt),
    rx: clamp(((center.y - board.h / 2) / (board.h / 2)) * config.maxTilt * 0.45, -config.maxTilt * 0.6, config.maxTilt * 0.6),
  }
}

const LANES = [
  { title: 'To do', count: 3, ghosts: ['Fix signup redirect'] },
  { title: 'In progress', count: 2, ghosts: ['Write release notes', 'Review analytics'] },
  { title: 'Done', count: 4, ghosts: ['Set up billing alerts'] },
]

export default function VelocityTiltDemo({ config, variant, size }: DemoProps<VelocityTiltConfig>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const velocityRef = useRef<HTMLSpanElement>(null)
  const tiltRef = useRef<HTMLSpanElement>(null)
  const compact = size === 'card'
  const velocityMode = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const [running, setRunning] = useState(false)

  // The card is as wide as a lane allows (a lane is about 140 px wide in a narrow stage), never wider than 204 px.
  const [laneInner, setLaneInner] = useState(228)
  const cardW = compact ? 88 : clamp(laneInner - 24, 112, 204)
  const tight = !compact && cardW < 170
  const cardH = compact ? 52 : 116

  const sim = useRef({
    pos: { x: 0, y: 0 },
    last: { x: 0, y: 0 },
    vel: { x: 0, y: 0 },
    home: { x: 0, y: 0 },
    board: { w: 0, h: 0 },
    dragging: false,
    coasting: false,
    startPointer: { x: 0, y: 0 },
    startPos: { x: 0, y: 0 },
    tilt: { rz: 0, rx: 0, lift: 0 },
    target: { rz: NaN, rx: NaN, lift: NaN },
  })

  const render = () => {
    const card = cardRef.current
    if (!card) return
    const s = sim.current
    const speed = Math.hypot(s.vel.x, s.vel.y)
    const lift = s.tilt.lift
    card.style.transform = `translate3d(${s.pos.x.toFixed(1)}px, ${s.pos.y.toFixed(1)}px, 0) perspective(700px) rotateX(${s.tilt.rx.toFixed(2)}deg) rotateZ(${s.tilt.rz.toFixed(2)}deg) scale(${(1 + 0.04 * lift).toFixed(3)})`
    const energy = Math.min(1, speed / 1600)
    card.style.boxShadow = `0 ${(3 + lift * 10 + energy * 8).toFixed(1)}px ${(10 + lift * 18 + energy * 14).toFixed(1)}px rgb(0 0 0 / ${(0.1 + lift * 0.08 + energy * 0.06).toFixed(2)}), 0 1px 2px rgb(0 0 0 / 0.1)`
    if (velocityRef.current) velocityRef.current.textContent = `${String(Math.round(speed)).padStart(4)} px/s`
    if (tiltRef.current) tiltRef.current.textContent = `${s.tilt.rz >= 0 ? '+' : '−'}${formatNumber(Number(Math.abs(s.tilt.rz).toFixed(1)), { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false }).padStart(4)}°`
  }

  const spring = useSprings({ rz: 0, rx: 0, lift: 0 }, { stiffness: config.stiffness, damping: config.damping, mass: 1 }, (values) => {
    sim.current.tilt = values
    render()
  })

  const bounds = () => {
    const s = sim.current
    const root = rootRef.current
    if (root && root.clientWidth > 0) s.board = { w: root.clientWidth, h: root.clientHeight }
    return { maxX: Math.max(4, s.board.w - cardW - 4), maxY: Math.max(4, s.board.h - cardH - 4) }
  }

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || compact) return
    const measure = () => {
      const lane = root.querySelector<HTMLElement>('[data-demo="lane-1"]')
      if (lane) setLaneInner(Math.round(layoutBox(lane, root).width))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [compact])

  // Place the card in the first lane once the layout is known.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const scale = screenScale(root)
    const rect = root.getBoundingClientRect()
    const laneElement = root.querySelector<HTMLElement>('[data-demo="lane-1"]')
    const lane = laneElement ? layoutBox(laneElement, root) : null
    const s = sim.current
    s.board = { w: rect.width / scale, h: rect.height / scale }
    const home = lane
      ? { x: Math.max(4, lane.left + lane.width / 2 - cardW / 2), y: lane.top + (compact ? 26 : 44) }
      : { x: s.board.w * 0.15, y: s.board.h * 0.25 }
    s.home = home
    s.pos = { ...home }
    s.last = { ...home }
    render()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardW, cardH, compact])

  const setTarget = (rz: number, rx: number, lift: number) => {
    const s = sim.current
    if (s.target.rz === rz && s.target.rx === rx && s.target.lift === lift) return
    s.target = { rz, rx, lift }
    spring.set({ rz, rx, lift })
  }

  useDemoFrame((dt) => {
    const s = sim.current
    const seconds = Math.max(dt, 1) / 1000
    if (s.dragging) {
      const instant = { x: (s.pos.x - s.last.x) / seconds, y: (s.pos.y - s.last.y) / seconds }
      const blend = 1 - Math.exp(-dt / 70)
      s.vel.x += (instant.x - s.vel.x) * blend
      s.vel.y += (instant.y - s.vel.y) * blend
    } else if (s.coasting) {
      const { maxX, maxY } = bounds()
      s.pos.x += s.vel.x * seconds
      s.pos.y += s.vel.y * seconds
      if (s.pos.x < 4 || s.pos.x > maxX) {
        s.pos.x = clamp(s.pos.x, 4, maxX)
        s.vel.x *= -0.35
      }
      if (s.pos.y < 4 || s.pos.y > maxY) {
        s.pos.y = clamp(s.pos.y, 4, maxY)
        s.vel.y *= -0.35
      }
      const friction = Math.exp(-config.friction * seconds)
      s.vel.x *= friction
      s.vel.y *= friction
      if (Math.hypot(s.vel.x, s.vel.y) < 14) {
        s.vel = { x: 0, y: 0 }
        s.coasting = false
      }
    } else {
      const decay = Math.exp(-14 * seconds)
      s.vel.x *= decay
      s.vel.y *= decay
      if (Math.hypot(s.vel.x, s.vel.y) < 2) s.vel = { x: 0, y: 0 }
    }
    s.last = { ...s.pos }

    const lift = s.dragging ? 1 : 0
    if (reduced) {
      setTarget(0, 0, lift)
    } else if (velocityMode) {
      const t = velocityTilt(s.vel.x, s.vel.y, config)
      setTarget(t.rz, t.rx, lift)
    } else {
      const t = positionTilt({ x: s.pos.x + cardW / 2, y: s.pos.y + cardH / 2 }, s.board, config)
      setTarget(t.rz, t.rx, lift)
    }
    render()
    if (!s.dragging && !s.coasting && !spring.isAnimating() && Math.hypot(s.vel.x, s.vel.y) === 0) setRunning(false)
  }, running)

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    // The right button opens a menu that keeps the release to itself: the card would stick to the pointer.
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const s = sim.current
    capturePointer(event)
    s.dragging = true
    s.coasting = false
    s.startPointer = { x: event.clientX, y: event.clientY }
    s.startPos = { ...s.pos }
    s.last = { ...s.pos }
    s.vel = { x: 0, y: 0 }
    setRunning(true)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = sim.current
    if (!s.dragging) return
    const { maxX, maxY } = bounds()
    // The pointer moves in screen pixels, the card (and so the measured velocity) in layout pixels.
    const scale = screenScale(rootRef.current)
    s.pos = {
      x: clamp(s.startPos.x + (event.clientX - s.startPointer.x) / scale, 4, maxX),
      y: clamp(s.startPos.y + (event.clientY - s.startPointer.y) / scale, 4, maxY),
    }
    render()
  }

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const s = sim.current
    if (!s.dragging) return
    releasePointer(event)
    s.dragging = false
    s.coasting = config.inertia && Math.hypot(s.vel.x, s.vel.y) > 60
    if (!s.coasting) s.vel = { x: 0, y: 0 }
    setRunning(true)
  }

  return (
    <div ref={rootRef} className="relative size-full overflow-hidden select-none">
      <div className={cn('absolute grid grid-cols-3', compact ? 'inset-x-3 top-3 bottom-3 gap-2' : 'inset-x-4 top-14 bottom-14 gap-3')}>
        {LANES.map((lane, index) => (
          <div key={lane.title} data-demo={`lane-${index + 1}`} className={cn('flex flex-col rounded-xl bg-muted/60 ring-1 ring-border/70', compact ? 'p-1.5' : 'p-3')}>
            <div className={cn('flex items-center justify-between font-semibold text-muted-foreground', compact ? 'text-[9px]' : 'text-xs')}>
              <span>{t(lane.title)}</span>
              <span className="rounded-full bg-background px-1.5 font-medium tabular-nums">{lane.count}</span>
            </div>
            {!compact ? (
              <div className="mt-3 flex flex-col gap-2">
                {index === 0 ? <div style={{ height: cardH }} aria-hidden className="rounded-lg border border-dashed border-border" /> : null}
                {lane.ghosts.map((ghost) => (
                  <div key={ghost} className="rounded-lg border border-border bg-card/70 px-3 py-2.5 text-[13px] break-words hyphens-auto text-muted-foreground">
                    {t(ghost)}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div
        ref={cardRef}
        data-demo="card"
        className={cn(
          'absolute top-0 left-0 cursor-grab touch-none rounded-xl border border-border bg-card text-card-foreground will-change-transform active:cursor-grabbing',
          compact ? 'p-2' : tight ? 'p-2.5' : 'p-3.5',
        )}
        style={{ width: cardW, height: cardH }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className={cn('font-semibold tracking-tight', compact ? 'text-[10px] leading-tight' : tight ? 'text-[13px] leading-tight' : 'text-sm')}>{t('Ship onboarding v2')}</div>
        <div className={cn('flex items-center gap-1.5', compact ? 'mt-1' : tight ? 'mt-1.5' : 'mt-2.5')}>
          <span className={cn('rounded-md bg-accent-blue/15 font-medium text-accent-blue-text', compact ? 'px-1 text-[7px]' : 'px-1.5 py-0.5 text-[11px]')}>{t('Design')}</span>
          {!compact && !tight ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <CalendarIcon className="size-3" /> {t('Due Fri')}
            </span>
          ) : null}
        </div>
        {!compact ? (
          <div className={cn('flex items-center justify-between', tight ? 'mt-2' : 'mt-3')}>
            <div className="flex -space-x-1.5">
              {['var(--chart-1)', 'var(--chart-3)', 'var(--chart-5)'].map((color) => (
                <span key={color} className="size-5 rounded-full ring-2 ring-card" style={{ background: color }} />
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <MessageSquareIcon className="size-3" /> 4
            </span>
          </div>
        ) : null}
      </div>

      {!compact ? (
        <div className="absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-card px-4 py-1.5 font-mono text-[11px] whitespace-pre text-muted-foreground shadow-sm ring-card">
          <span className="font-semibold text-foreground">{velocityMode ? t('Velocity-based tilt') : t('Position-based tilt')}</span>
          <span>
            {t('velocity')} <span ref={velocityRef} className="text-foreground">{'   0 px/s'}</span>
          </span>
          <span>
            {t('tilt')} <span ref={tiltRef} className="text-foreground">{'+ 0.0°'}</span>
          </span>
        </div>
      ) : null}
    </div>
  )
}

const CARD = '[data-demo="card"]'

export const script: ScriptFactory<VelocityTiltConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.moveTo(CARD, { duration: 600 }),
      ...b.press(),
      b.wait(150),
      b.drag({ selector: '[data-demo="lane-3"]', anchor: [0.5, 0.6] }, { duration: 650 }),
      b.wait(500),
      b.drag({ selector: '[data-demo="lane-2"]', anchor: [0.5, 0.4] }, { duration: 700 }),
      b.release({ click: false }),
      b.wait(400),
    ]
  }
  return [
    b.mark('Pick up'),
    b.caption('Pick up the card'),
    b.pointer('mouse', { at: [0.9, 0.9] }),
    b.moveTo(CARD, { duration: 900 }),
    ...b.press(),
    b.wait(300),
    b.mark('Fast drag'),
    b.caption(plain ? 'The angle depends on where the card is, not on how fast it moves' : 'A fast drag makes the card lean into the movement'),
    b.drag({ selector: '[data-demo="lane-3"]', anchor: [0.5, 0.65] }, { duration: 750 }),
    b.notice(plain ? 'The further from the centre, the stronger the tilt' : 'Tilt grows with speed, in the direction of travel', { target: CARD, placement: 'top', hold: 2000 }),
    b.mark('Hold still'),
    b.caption(plain ? 'Held still — the card stays tilted' : 'Held still — the card straightens although it is far from where it started'),
    b.wait(1300),
    // Read before the card moves on: what the notice points at would otherwise leave it behind.
    b.notice(plain ? 'Nothing moves any more, and it still leans as if it did' : 'Velocity is zero, so the tilt is zero. A position-based tilt would stay rotated here.', { target: CARD, placement: 'bottom', hold: 2100 }),
    b.wait(2100),
    b.mark('Slow drag'),
    b.caption(plain ? 'A slow drag tilts the card as much as a fast one' : 'A slow drag leans only slightly'),
    b.drag({ selector: '[data-demo="lane-2"]', anchor: [0.5, 0.35] }, { duration: 1600 }),
    b.wait(300),
    b.mark('Fling'),
    b.caption(plain ? (config.inertia ? 'Released with momentum: it glides and takes on the tilt of each place' : 'Released: it keeps the tilt of its place') : config.inertia ? 'Released with momentum: it glides, and the lean fades as it slows' : 'Released in motion: without inertia it stops where it is and straightens'),
    b.dragBy(-170, 50, { duration: 260, easing: (t) => t }),
    b.release({ click: false }),
    b.wait(2000),
    b.moveTo({ at: [0.9, 0.9] }, { duration: 600 }),
    b.caption(null),
  ]
}
