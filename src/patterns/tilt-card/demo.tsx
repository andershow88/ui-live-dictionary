import { useRef } from 'react'
import { NfcIcon } from 'lucide-react'
import { useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { TiltCardConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Rotation for a pointer at fractions (px, py) of the card (0–1). The hovered edge is pushed away. */
export function tiltFor(px: number, py: number, maxTilt: number) {
  const x = Math.min(1, Math.max(0, px))
  const y = Math.min(1, Math.max(0, py))
  return { rx: (0.5 - y) * 2 * maxTilt, ry: (x - 0.5) * 2 * maxTilt }
}

/** Spring parameters for each return behaviour. */
export function springFor(config: Pick<TiltCardConfig, 'returnMode' | 'stiffness' | 'damping'>) {
  if (config.returnMode === 'instant') return { stiffness: 900, damping: 62, mass: 1 }
  if (config.returnMode === 'smooth') return { stiffness: config.stiffness, damping: 2 * Math.sqrt(config.stiffness), mass: 1 }
  return { stiffness: config.stiffness, damping: config.damping, mass: 1 }
}

export default function TiltCardDemo({ config, variant, size }: DemoProps<TiltCardConfig>) {
  const areaRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const glareRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotionAlternative()
  const enabled = variant === 'enhanced' && !reduced
  const compact = size === 'card'

  const spring = useSprings({ rx: 0, ry: 0, s: 1, gx: 50, gy: 50, go: 0 }, springFor(config), ({ rx, ry, s, gx, gy, go }) => {
    const card = cardRef.current
    if (card) {
      card.style.transform = `perspective(${config.perspective}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`
      const lift = Math.min(1, Math.hypot(rx, ry) / Math.max(1, config.maxTilt))
      card.style.boxShadow = `${(-ry * 1.1).toFixed(1)}px ${(rx * 1.1 + 14 + lift * 10).toFixed(1)}px ${(26 + lift * 18).toFixed(0)}px rgb(0 0 0 / ${(0.2 + lift * 0.12).toFixed(2)}), 0 2px 6px rgb(0 0 0 / 0.12)`
    }
    const glare = glareRef.current
    if (glare) {
      glare.style.background = `radial-gradient(circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgb(255 255 255 / ${(config.glare * 0.9).toFixed(2)}), rgb(255 255 255 / 0) 62%)`
      glare.style.opacity = String(Math.max(0, Math.min(1, go)))
    }
    if (readoutRef.current) readoutRef.current.textContent = `rotateX ${rx.toFixed(1).padStart(5)}°   rotateY ${ry.toFixed(1).padStart(5)}°`
  })

  const move = (clientX: number, clientY: number) => {
    const area = areaRef.current
    if (!area || !enabled) return
    const rect = area.getBoundingClientRect()
    const px = (clientX - rect.left) / rect.width
    const py = (clientY - rect.top) / rect.height
    const { rx, ry } = tiltFor(px, py, config.maxTilt)
    spring.set({ rx, ry, s: config.hoverScale, gx: px * 100, gy: py * 100, go: config.glare > 0 ? 1 : 0 })
  }

  const leave = () => {
    if (!enabled) return
    if (config.returnMode === 'instant') {
      spring.jump({ rx: 0, ry: 0, s: 1, go: 0 })
      return
    }
    spring.set({ rx: 0, ry: 0, s: 1, go: 0 })
  }

  const z = (px: number) => (enabled && config.depth ? `translateZ(${compact ? px * 0.6 : px}px)` : undefined)
  const w = compact ? 190 : 340
  const h = compact ? 120 : 214

  return (
    <div className="relative flex size-full flex-col items-center justify-center gap-5 overflow-hidden">
      <div
        ref={areaRef}
        data-demo="tilt-area"
        style={{ width: w, height: h }}
        onPointerMove={(event) => move(event.clientX, event.clientY)}
        onPointerEnter={(event) => move(event.clientX, event.clientY)}
        onPointerLeave={leave}
      >
        <div
          ref={cardRef}
          data-demo="card"
          // No overflow-hidden here: it would flatten the card, and the layers could not float above it.
          className={cn('relative size-full text-white will-change-transform', compact ? 'rounded-xl p-3.5' : 'rounded-[20px] p-6')}
          style={{
            transformStyle: 'preserve-3d',
            // A dark card: the white text keeps its contrast on every part of it, also where the reflection lies.
            background:
              'linear-gradient(135deg, color-mix(in oklch, var(--chart-1) 46%, black) 0%, color-mix(in oklch, color-mix(in oklch, var(--chart-1) 55%, var(--chart-3)) 46%, black) 55%, color-mix(in oklch, var(--chart-3) 40%, black) 100%)',
            boxShadow: '0 14px 26px rgb(0 0 0 / 0.2), 0 2px 6px rgb(0 0 0 / 0.12)',
          }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_85%_-10%,rgb(255_255_255/0.28),transparent_50%)]" />
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-white/25 ring-inset" />
          {/* The reflection lies on the card, under what is printed on it. */}
          {enabled && config.glare > 0 ? <div ref={glareRef} aria-hidden data-demo="glare" className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0" /> : null}
          <div className="relative flex h-full flex-col justify-between" style={{ transformStyle: 'preserve-3d' }}>
            <div className="flex items-start justify-between" style={{ transform: z(34) }}>
              <span className={cn('font-semibold tracking-[0.04em]', compact ? 'text-xs' : 'text-lg')}>{'Meridian'}</span>
              <NfcIcon className={compact ? 'size-3.5' : 'size-5'} />
            </div>
            <div style={{ transform: z(18) }}>
              <div
                className={cn('rounded-md', compact ? 'mb-1.5 h-4 w-5' : 'mb-3 h-7 w-9')}
                style={{ background: 'linear-gradient(135deg, color-mix(in oklch, var(--chart-4) 85%, white), var(--chart-4))', boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.18)' }}
              />
              <div className={cn('font-mono tracking-[0.14em] tabular-nums', compact ? 'text-[10px]' : 'text-[17px]')}>•••• •••• •••• 4821</div>
            </div>
            <div className={cn('flex items-end justify-between uppercase', compact ? 'text-[8px]' : 'text-[11px]')} style={{ transform: z(26) }}>
              <span className="tracking-[0.08em]">{'Alex Morgan'}</span>
              <span className="tracking-[0.08em]">12 / 29</span>
            </div>
          </div>
        </div>
      </div>
      {!compact ? (
        <div className="relative rounded-full bg-muted px-3 py-1 font-mono text-[11px] whitespace-pre text-muted-foreground">
          {enabled ? <span ref={readoutRef}>{'rotateX   0.0°   rotateY   0.0°'}</span> : reduced ? t('Reduced motion: the card stays flat') : t('No tilt — the card does not react to the pointer')}
        </div>
      ) : null}
    </div>
  )
}

export const script: ScriptFactory<TiltCardConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const CARD = '[data-demo="tilt-area"]'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.92, 0.9] }),
      b.moveTo({ selector: CARD, anchor: [0.15, 0.2] }, { duration: 650 }),
      b.path([{ selector: CARD, anchor: [0.85, 0.2] }, { selector: CARD, anchor: [0.85, 0.85] }, { selector: CARD, anchor: [0.15, 0.85] }], { duration: 1700 }),
      b.moveTo({ at: [0.06, 0.1] }, { duration: 600 }),
      b.wait(500),
    ]
  }
  return [
    b.mark('Approach'),
    b.caption('The pointer enters the card near its top-left corner'),
    b.pointer('mouse', { at: [0.9, 0.9] }),
    b.moveTo({ selector: CARD, anchor: [0.12, 0.18] }, { duration: 1000 }),
    b.notice(plain ? 'The card stays flat: it does not notice the pointer' : config.hoverScale > 1 ? 'The edge under the pointer tilts away; the card rises slightly' : 'The edge under the pointer tilts away', { target: CARD, placement: 'top', hold: 2200 }),
    b.wait(700),
    b.mark('Track'),
    b.caption(plain ? 'The pointer moves across the card; nothing answers' : 'Rotation follows the pointer position across the card'),
    b.path([{ selector: CARD, anchor: [0.88, 0.2] }, { selector: CARD, anchor: [0.88, 0.85] }, { selector: CARD, anchor: [0.12, 0.85] }, { selector: CARD, anchor: [0.5, 0.5] }], { duration: 3000 }),
    ...(!plain && config.glare > 0 ? [b.notice('The light reflection moves toward the pointer', { target: CARD, placement: 'bottom', hold: 2200 })] : []),
    b.wait(400),
    b.mark('Return'),
    b.caption(plain ? 'Leaving the card changes nothing: it never moved' : 'Leaving the card returns it to rest'),
    b.moveTo({ at: [0.9, 0.1] }, { duration: 900 }),
    b.wait(1200),
    b.caption(null),
  ]
}
