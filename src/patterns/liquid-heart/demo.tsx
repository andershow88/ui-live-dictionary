import { useEffect, useId, useRef, useState } from 'react'
import { MessageCircleIcon, ShareIcon } from 'lucide-react'
import { useDemoFrame, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { LiquidHeartConfig } from './index'
import { formatNumber } from '@/i18n'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const HEART = 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'
const PERIOD = 12

/** Liquid body with a sine-shaped surface of amplitude `amp`, shifted by `shift` units, closed downwards. */
function wavePath(amp: number, shift: number) {
  let d = ''
  for (let x = 0; x <= 24; x += 0.5) d += `${d ? ' L' : 'M'} ${x} ${(amp * Math.sin(((x + shift) / PERIOD) * Math.PI * 2)).toFixed(3)}`
  return `${d} L 24 30 L 0 30 Z`
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

function HeartButton({ config, enhanced, size }: { config: LiquidHeartConfig; enhanced: boolean; size: 'card' | 'stage' }) {
  const reduced = useReducedMotionAlternative()
  const animate = enhanced && !reduced
  const clipId = useId().replace(/:/g, '')
  const [liked, setLiked] = useState(false)
  const [count, setCount] = useState(1248)
  const [moving, setMoving] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const bodyRef = useRef<HTMLSpanElement>(null)
  const frontRef = useRef<SVGGElement>(null)
  const backRef = useRef<SVGGElement>(null)
  const frontPath = useRef<SVGPathElement>(null)
  const backPath = useRef<SVGPathElement>(null)
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([])
  const countRef = useRef<HTMLSpanElement>(null)
  const progress = useRef(0) // 0 = empty, 1 = full
  const direction = useRef<1 | -1>(1)
  const phase = useRef(0)
  const movingRef = useRef(false)
  const shownCount = useRef<string | null>(null)
  const compact = size === 'card'
  const px = compact ? 30 : 40

  const squash = useSprings({ sx: 1, sy: 1 }, { stiffness: 520, damping: 13, mass: 1, restDelta: 0.002, restSpeed: 0.05 }, ({ sx, sy }) => {
    if (bodyRef.current) bodyRef.current.style.transform = `scale(${sx}, ${sy})`
  })

  const paint = () => {
    const e = easeInOut(progress.current)
    const y = 23.5 - 21.5 * e
    const amp = config.waveHeight * (1 - e * 0.92)
    frontRef.current?.setAttribute('transform', `translate(0 ${y})`)
    backRef.current?.setAttribute('transform', `translate(0 ${y - 0.5 * (1 - e)})`)
    frontPath.current?.setAttribute('d', wavePath(amp, phase.current))
    backPath.current?.setAttribute('d', wavePath(amp * 1.25, phase.current * 0.7 + 5))
  }

  useDemoFrame((dt) => {
    const duration = direction.current === 1 ? config.fillDuration : Math.max(200, config.fillDuration * 0.45)
    phase.current += dt * 0.012
    progress.current = Math.max(0, Math.min(1, progress.current + (direction.current * dt) / duration))
    paint()
    const finished = direction.current === 1 ? progress.current >= 1 : progress.current <= 0
    if (finished) {
      movingRef.current = false
      setMoving(false)
    }
  }, moving)

  // Settle the visual state whenever the mode (animated / instant) or likeness changes.
  useEffect(() => {
    if (!animate) {
      progress.current = liked ? 1 : 0
      paint()
      return
    }
    direction.current = liked ? 1 : -1
    movingRef.current = true
    setMoving(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liked, animate])
  useEffect(() => paint(), []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // The count moves on a change only: not when the demo mounts, also when React runs the effects of a mount twice
    // (in development).
    const now = `${count}/${liked}/${animate}`
    const before = shownCount.current
    shownCount.current = now
    if (before === null || before === now) return
    if (animate) countRef.current?.animate([{ transform: `translateY(${liked ? 9 : -9}px)`, opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }, [count, liked, animate])

  const burst = () => {
    const n = Math.min(config.particles, 14)
    const rect = size === 'card' ? 44 : 58
    for (let i = 0; i < n; i++) {
      const el = dotRefs.current[i]
      if (!el) continue
      const angle = (i / n) * Math.PI * 2 - Math.PI / 2 + (i % 2 ? 0.14 : -0.1)
      const distance = rect * (i % 2 ? 0.95 : 0.7)
      el.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px), calc(-50% + ${Math.sin(angle) * distance}px)) scale(${i % 2 ? 0.55 : 1})`, opacity: 0 },
        ],
        { duration: 620, delay: 110, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'backwards' },
      )
    }
  }

  const toggle = () => {
    const next = !liked
    setLiked(next)
    setCount((c) => c + (next ? 1 : -1))
    if (!animate) return
    // Release: the spring overshoots into a stretch before settling at 1.
    squash.set({ sx: 1, sy: 1 }, { sx: -4 * (config.squash / 0.14 || 0), sy: 6 * (config.squash / 0.14 || 0) })
    if (next) burst()
  }

  const pressDown = () => {
    if (animate) squash.set({ sx: 1 + config.squash, sy: 1 - config.squash })
  }
  const pressUp = () => {
    if (animate) squash.set({ sx: 1, sy: 1 })
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      data-demo="heart"
      aria-pressed={liked}
      className="group flex items-center gap-2 rounded-full py-1 pr-2 pl-1 outline-none focus-visible:ring-2 focus-visible:ring-focus"
      onPointerDown={pressDown}
      onPointerUp={pressUp}
      onPointerLeave={pressUp}
      onClick={toggle}
    >
      <span className="sr-only">{t('Like')}</span>
      <span className="relative flex items-center justify-center" style={{ width: px + 8, height: px + 8 }}>
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            ref={(el) => void (dotRefs.current[i] = el)}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 rounded-full opacity-0"
            style={{ width: i % 2 ? 4 : 6, height: i % 2 ? 4 : 6, background: i % 3 === 0 ? 'var(--warning)' : config.color }}
          />
        ))}
        <span ref={bodyRef} className="flex will-change-transform">
          <svg width={px} height={px} viewBox="0 0 24 24" aria-hidden overflow="visible">
            <defs>
              <clipPath id={clipId}>
                <path d={HEART} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipId})`}>
              <g ref={backRef} opacity="0.45">
                <path ref={backPath} fill={config.color} />
              </g>
              <g ref={frontRef}>
                <path ref={frontPath} fill={config.color} />
              </g>
            </g>
            <path d={HEART} fill="none" stroke={liked ? config.color : 'var(--muted-foreground)'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'stroke 200ms' }} />
          </svg>
        </span>
      </span>
      <span className={cn('overflow-hidden font-medium tabular-nums', compact ? 'text-[13px]' : 'text-[15px]', liked ? 'text-foreground' : 'text-muted-foreground')}>
        <span ref={countRef} className="inline-block">{formatNumber(count)}</span>
      </span>
    </button>
  )
}

export default function LiquidHeartDemo({ config, variant, size }: DemoProps<LiquidHeartConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden px-4">
      <article className={cn('w-full rounded-2xl bg-card shadow-md ring-1 ring-border', compact ? 'max-w-[270px] p-3' : 'max-w-[420px] p-5')}>
        <header className="flex items-center gap-3">
          <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-accent-blue/15 font-semibold text-accent-blue-text', compact ? 'size-8 text-[11px]' : 'size-10 text-xs')}>{'ML'}</span>
          <div className="min-w-0 leading-tight">
            <div className={cn('font-semibold', compact ? 'text-[13px]' : 'text-sm')}>{'Maya Lindqvist'}</div>
            <div className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-[12.5px]')}>{t('@maya · 2h')}</div>
          </div>
        </header>
        <p className={cn('text-foreground', compact ? 'mt-2 text-[12.5px] leading-snug' : 'mt-3 text-[14.5px] leading-relaxed')}>
          {compact ? t('Finally finished the type specimen for our new typeface.') : t('Finally finished the type specimen for our new typeface. Six weights, one very opinionated ampersand.')}
        </p>
        <footer className={cn('flex items-center border-t border-separator', compact ? 'mt-2 gap-3 pt-1.5' : 'mt-4 gap-5 pt-2.5')}>
          <HeartButton config={config} enhanced={enhanced} size={size} />
          <span className={cn('flex items-center gap-1.5 text-muted-foreground', compact ? 'text-[12px]' : 'text-sm')}>
            <MessageCircleIcon className={compact ? 'size-4' : 'size-[18px]'} /> 48
          </span>
          {!compact ? <ShareIcon className="ml-auto size-[18px] text-muted-foreground" /> : null}
        </footer>
      </article>
    </div>
  )
}

export const script: ScriptFactory<LiquidHeartConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const HEART_BTN = '[data-demo="heart"]'
  const fill = config.fillDuration
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.9] }),
      ...b.click(HEART_BTN, { moveDuration: 600 }),
      b.wait(fill + 500),
      ...b.click(HEART_BTN, { moveDuration: 150 }),
      b.wait(600),
    ]
  }
  return [
    b.mark('Press'),
    b.caption('Liking the post'),
    b.pointer('mouse', { at: [0.84, 0.84] }),
    b.moveTo(HEART_BTN, { duration: 900 }),
    ...b.press(),
    ...(!plain && config.squash > 0 ? [b.notice('The button squashes under the press', { target: HEART_BTN, placement: 'bottom', hold: 1200 })] : []),
    b.wait(!plain && config.squash > 0 ? 1250 : 220),
    b.release(),
    b.mark('Fill'),
    b.notice(plain ? 'A filled heart replaces the outline in a single frame' : config.waveHeight > 0 ? 'A wavy liquid rises inside the heart-shaped clip' : 'The liquid rises inside the heart-shaped clip', { target: HEART_BTN, placement: 'right', hold: Math.max(1400, fill) }),
    b.wait(Math.max(1250, fill * 0.8)),
    b.notice(plain ? 'The number changes without a transition' : config.particles > 0 ? 'A small burst and a count roll confirm the like' : 'A count roll confirms the like', { target: HEART_BTN, placement: 'bottom', hold: 1500 }),
    b.wait(Math.max(1400, fill * 0.5 + 1000)),
    b.mark('Unlike'),
    b.caption(plain ? 'Unliking swaps the heart back' : 'Unliking drains the heart'),
    ...b.click(HEART_BTN, { moveDuration: 300 }),
    b.wait(1400),
    b.caption(null),
    b.hidePointer(),
  ]
}
