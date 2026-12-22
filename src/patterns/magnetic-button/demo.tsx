import { useEffect, useRef, useState } from 'react'
import { ArrowRightIcon } from 'lucide-react'
import { layoutBox, screenScale, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { MagneticButtonConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/**
 * Displacement of the button's visual layer for a pointer at (dx, dy) from the button centre.
 * Attraction fades out over the outer 40 % of the activation radius so entering the radius does
 * not cause a jump; the result is clamped to the maximum displacement.
 */
export function magneticOffset(dx: number, dy: number, config: Pick<MagneticButtonConfig, 'strength' | 'radius' | 'distance'>) {
  const distance = Math.hypot(dx, dy)
  if (distance >= config.radius) return { x: 0, y: 0 }
  const inner = config.radius * 0.6
  const falloff = distance <= inner ? 1 : 1 - (distance - inner) / (config.radius - inner)
  let x = dx * config.strength * falloff
  let y = dy * config.strength * falloff
  const magnitude = Math.hypot(x, y)
  if (magnitude > config.distance) {
    x = (x / magnitude) * config.distance
    y = (y / magnitude) * config.distance
  }
  return { x, y }
}

/** Ghost pointer positions for Step Through, as multiples of the activation radius. */
const STEP_POINTER: Array<[number, number]> = [
  [1.55, 0.45],
  [0.86, 0.22],
  [0.34, 0.16],
  [0.55, -0.62],
  [1.7, -0.35],
]

export const steps: StepDefinition[] = [
  { title: 'At rest', description: 'The pointer is outside the activation radius. The button sits at its original position.', highlight: '[data-demo="magnetic"]', property: 'transform: translate(0, 0)' },
  { title: 'Pointer enters the radius', description: 'Attraction begins gently: near the edge of the radius only a small part of the offset is applied, so there is no jump.', highlight: '[data-demo="radius"]', property: 'distance < radius' },
  { title: 'Attraction', description: 'The button’s visual layer moves by the pointer offset multiplied by the attraction strength.', highlight: '[data-demo="visual"]', property: 'translate = offset × strength' },
  { title: 'Clamped displacement', description: 'However far the pointer moves inside the radius, the button never travels further than the maximum displacement.', highlight: '[data-demo="visual"]', property: 'max displacement' },
  { title: 'Spring back', description: 'The pointer leaves the radius. A spring animation returns the button to its resting position.', highlight: '[data-demo="visual"]', property: 'spring(stiffness, damping)' },
]

export default function MagneticButtonDemo({ config, variant, mode, step, size }: DemoProps<MagneticButtonConfig>) {
  const areaRef = useRef<HTMLDivElement>(null)
  const hitRef = useRef<HTMLButtonElement>(null)
  const visualRef = useRef<HTMLSpanElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const [inside, setInside] = useState(false)
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null)
  const reducedMotion = useReducedMotionAlternative()
  const magnetic = variant === 'enhanced' && !reducedMotion
  const compact = size === 'card'

  const spring = useSprings({ x: 0, y: 0 }, { stiffness: config.stiffness, damping: config.damping, mass: 1 }, ({ x, y }) => {
    if (visualRef.current) visualRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
    if (labelRef.current) {
      const factor = config.labelParallax ? 0.4 : 0
      labelRef.current.style.transform = `translate3d(${x * factor}px, ${y * factor}px, 0)`
    }
  })

  const update = (clientX: number, clientY: number) => {
    const hit = hitRef.current
    if (!hit) return
    const rect = hit.getBoundingClientRect()
    // Measured on screen; the radius and the displacement are layout pixels.
    const scale = screenScale(areaRef.current)
    const dx = (clientX - (rect.left + rect.width / 2)) / scale
    const dy = (clientY - (rect.top + rect.height / 2)) / scale
    const isInside = Math.hypot(dx, dy) < config.radius
    setInside((previous) => (previous === isInside ? previous : isInside))
    if (!magnetic) return
    spring.set(magneticOffset(dx, dy, config))
  }

  const release = () => {
    setInside(false)
    spring.set({ x: 0, y: 0 })
  }

  // Step Through: place a ghost pointer and apply the same calculation as live interaction.
  useEffect(() => {
    if (mode !== 'step') {
      setGhost(null)
      return
    }
    const hit = hitRef.current
    const area = areaRef.current
    if (!hit || !area) return
    const [fx, fy] = STEP_POINTER[Math.min(step, STEP_POINTER.length - 1)]
    const dx = fx * config.radius
    const dy = fy * config.radius
    const box = layoutBox(hit, area)
    setGhost({ x: box.left + box.width / 2 + dx, y: box.top + box.height / 2 + dy })
    setInside(Math.hypot(dx, dy) < config.radius)
    if (magnetic) spring.set(magneticOffset(dx, dy, config))
  }, [mode, step, config, magnetic, spring])

  const radiusVisible = !compact && (inside || mode === 'step')

  return (
    <div
      ref={areaRef}
      className="relative flex size-full items-center justify-center overflow-hidden"
      onPointerMove={(event) => update(event.clientX, event.clientY)}
      onPointerLeave={release}
    >
      <div className="flex flex-col items-center gap-3">
        {!compact ? (
          <div className="text-center">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Deploy preview ready')}</div>
            <div className="mt-1 text-sm text-muted-foreground">{t('3 changes · Built in 42 s')}</div>
          </div>
        ) : null}
        <div className="relative">
          <span
            data-demo="radius"
            aria-hidden
            className={cn(
              'pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-accent-blue/50 bg-accent-blue/[0.04] transition-opacity duration-300',
              radiusVisible ? 'opacity-100' : 'opacity-0',
            )}
            style={{ width: config.radius * 2, height: config.radius * 2 }}
          />
          <button
            ref={hitRef}
            type="button"
            data-demo="magnetic"
            className="relative block rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]"
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => {
              setHover(false)
              setPressed(false)
            }}
            onPointerDown={() => setPressed(true)}
            onPointerUp={() => setPressed(false)}
          >
            <span
              ref={visualRef}
              data-demo="visual"
              className={cn(
                'flex items-center gap-2 rounded-[12px] bg-neutral-900 font-medium text-white shadow-[0_1px_2px_rgb(0_0_0/0.2),0_4px_14px_rgb(0_0_0/0.18)] transition-[background-color,box-shadow,scale] duration-150 will-change-transform dark:bg-white dark:text-neutral-900',
                compact ? 'h-10 px-4 text-[13px]' : 'h-11 px-5 text-sm',
                hover && 'bg-neutral-800 shadow-[0_2px_4px_rgb(0_0_0/0.2),0_10px_24px_rgb(0_0_0/0.22)] dark:bg-neutral-100',
                pressed && 'scale-[0.97]',
              )}
            >
              <span ref={labelRef} className="flex items-center gap-2 will-change-transform">
                {t('Publish changes')}
                <ArrowRightIcon className="size-4" />
              </span>
            </span>
          </button>
        </div>
      </div>
      {ghost ? (
        <svg width="22" height="22" viewBox="0 0 22 22" className="pointer-events-none absolute opacity-70 transition-[left,top] duration-500 ease-out" style={{ left: ghost.x - 3, top: ghost.y - 2 }} aria-hidden>
          <path d="M4 2.5v15.2l3.9-3.6 2.5 5.7 2.6-1.1-2.5-5.6h5.3L4 2.5Z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" strokeDasharray="2 1.5" />
        </svg>
      ) : null}
    </div>
  )
}

const BUTTON = '[data-demo="magnetic"]'

export const script: ScriptFactory<MagneticButtonConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const r = config.radius
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.moveTo({ selector: BUTTON, offset: [r * 0.5, r * 0.25] }, { duration: 700 }),
      b.orbit(BUTTON, { radius: Math.min(48, r * 0.45), radiusY: 24, duration: 1600 }),
      b.moveTo({ at: [0.08, 0.12] }, { duration: 700 }),
      b.wait(500),
    ]
  }
  return [
    b.mark('Approach'),
    b.caption('A pointer approaches the button'),
    b.pointer('mouse', { at: [0.88, 0.86] }),
    b.moveTo({ selector: BUTTON, offset: [r * 0.8, r * 0.35] }, { duration: 1000 }),
    b.notice(plain ? 'However close the pointer comes, the button does not react' : 'Inside the activation radius, the button starts moving toward the pointer', { target: BUTTON, placement: 'top', hold: 2000 }),
    b.moveTo({ selector: BUTTON, offset: [r * 0.3, r * 0.12] }, { duration: 800 }),
    b.wait(300),
    b.mark('Follow'),
    b.caption(plain ? 'The pointer moves around it; the button stays where it is' : 'The button follows as the pointer moves around it'),
    b.orbit(BUTTON, { radius: Math.min(70, r * 0.5), radiusY: Math.min(40, r * 0.3), duration: 2400 }),
    b.notice(plain ? 'A conventional hover: only the colour changes' : 'Only the visual layer moves — the clickable area stays in place', { target: BUTTON, placement: 'bottom', hold: 2200 }),
    b.moveTo({ selector: BUTTON, offset: [-r * 0.2, -4] }, { duration: 600 }),
    ...b.click(),
    b.mark('Release'),
    b.caption(plain ? 'The pointer leaves — the colour goes back' : 'The pointer leaves — a spring returns the button to rest'),
    b.moveTo({ at: [0.12, 0.16] }, { duration: 900 }),
    ...(plain ? [] : [b.notice('The spring settles without a hard stop', { target: BUTTON, placement: 'top', hold: 1600 })]),
    b.wait(1400),
    b.caption(null),
  ]
}
