import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { BarChart3Icon, HistoryIcon, KeyRoundIcon, ScrollTextIcon, ShieldCheckIcon, ZapIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { layoutPoint, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { PointerSpotlightConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const FEATURES: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: ZapIcon, title: 'Real-time sync', text: 'Changes appear for everyone within milliseconds.' },
  { icon: HistoryIcon, title: 'Version history', text: 'Restore any earlier state of a document.' },
  { icon: ShieldCheckIcon, title: 'Team permissions', text: 'Control who can view, comment or edit.' },
  { icon: BarChart3Icon, title: 'Usage analytics', text: 'See which features your team relies on.' },
  { icon: KeyRoundIcon, title: 'API access', text: 'Automate workflows with scoped tokens.' },
  { icon: ScrollTextIcon, title: 'Audit log', text: 'A searchable record of every change.' },
]

/** Alpha multipliers along the gradient (position in %) for each falloff curve. */
export const FALLOFF_STOPS: Record<string, Array<[number, number]>> = {
  soft: [[0, 1], [20, 0.82], [40, 0.52], [60, 0.24], [80, 0.07], [100, 0]],
  linear: [[0, 1], [100, 0]],
  sharp: [[0, 1], [62, 0.88], [70, 0.2], [76, 0]],
}

/** The light colour: the chosen colour with `brightness` percent white mixed in. */
export function lightColor(config: Pick<PointerSpotlightConfig, 'color' | 'brightness'>) {
  return `color-mix(in srgb, ${config.color} ${100 - config.brightness}%, white)`
}

/** Builds the radial-gradient that is positioned by the --x / --y custom properties. */
export function spotlightGradient(config: PointerSpotlightConfig, strength: number) {
  const light = lightColor(config)
  const stops = (FALLOFF_STOPS[config.falloff] ?? FALLOFF_STOPS.soft)
    .map(([position, factor]) => `color-mix(in srgb, ${light} ${Math.round(strength * factor * 1000) / 10}%, transparent) ${position}%`)
    .join(', ')
  return `radial-gradient(${config.radius}px circle at var(--x, -999px) var(--y, -999px), ${stops})`
}

const GLOW_MASK: CSSProperties = {
  padding: 1,
  WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
}

export default function PointerSpotlightDemo({ config, variant, size }: DemoProps<PointerSpotlightConfig>) {
  const gridRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(false)
  const [hot, setHot] = useState<number | null>(null)
  const reduced = useReducedMotionAlternative()
  const enabled = variant === 'enhanced'
  const compact = size === 'card'

  const update = (clientX: number, clientY: number, target: EventTarget | null) => {
    const grid = gridRef.current
    if (!grid) return
    if (reduced) {
      const card = target instanceof Element ? target.closest<HTMLElement>('[data-spot]') : null
      setHot(card ? Array.from(grid.querySelectorAll('[data-spot]')).indexOf(card) : null)
      return
    }
    for (const card of Array.from(grid.querySelectorAll<HTMLElement>('[data-spot]'))) {
      // --x / --y position a gradient inside the card, so they are layout pixels, not screen pixels.
      const point = layoutPoint({ clientX, clientY }, card)
      card.style.setProperty('--x', `${Math.round(point.x)}px`)
      card.style.setProperty('--y', `${Math.round(point.y)}px`)
    }
    if (readoutRef.current) {
      const card = target instanceof Element ? target.closest<HTMLElement>('[data-spot]') : null
      readoutRef.current.textContent = card ? `--x: ${card.style.getPropertyValue('--x')}   --y: ${card.style.getPropertyValue('--y')}` : t('--x / --y relative to the nearest card')
    }
  }

  const gradient = spotlightGradient(config, config.intensity)
  const glowGradient = spotlightGradient({ ...config, radius: config.radius * 1.15 }, Math.min(1, config.intensity * 3.2 + 0.25))

  return (
    <div className={cn('relative flex size-full flex-col items-center justify-center overflow-hidden', compact ? 'gap-0 p-3' : 'gap-4 p-6 @max-[559px]/demo:gap-2 [@container_demo_(max-height:479px)]:gap-2 @max-[559px]/demo:p-3 [@container_demo_(max-height:479px)]:p-3')}>
      {!compact ? (
        <div className="text-center @max-[559px]/demo:hidden [@container_demo_(max-height:479px)]:hidden">
          <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Platform')}</div>
          <div className="mt-0.5 text-lg font-semibold tracking-tight">{t('Everything your team needs')}</div>
        </div>
      ) : null}
      <div
        ref={gridRef}
        data-demo="grid"
        className={cn('grid w-full', compact ? 'max-w-[290px] grid-cols-3 gap-1.5' : 'max-w-[760px] grid-cols-3 gap-3')}
        onPointerEnter={() => setActive(true)}
        onPointerMove={(event) => update(event.clientX, event.clientY, event.target)}
        onPointerLeave={() => {
          setActive(false)
          setHot(null)
        }}
      >
        {FEATURES.map((feature, index) => (
          <div
            key={feature.title}
            data-spot
            data-demo={`card-${index + 1}`}
            className={cn(
              'relative overflow-hidden border bg-card text-card-foreground',
              enabled && reduced && hot === index ? 'border-accent-blue bg-muted' : 'border-border',
              compact ? 'rounded-lg p-2' : 'rounded-2xl p-5 @max-[559px]/demo:p-3 [@container_demo_(max-height:479px)]:p-3',
            )}
          >
            {enabled && !reduced ? (
              <>
                <div
                  aria-hidden
                  data-demo="surface-light"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{ background: gradient, opacity: active ? 1 : 0 }}
                />
                {config.borderGlow ? (
                  <div
                    aria-hidden
                    data-demo="border-light"
                    className={cn('pointer-events-none absolute inset-0 transition-opacity duration-300', compact ? 'rounded-lg' : 'rounded-2xl')}
                    style={{ ...GLOW_MASK, background: glowGradient, opacity: active ? 1 : 0 }}
                  />
                ) : null}
              </>
            ) : null}
            <div className="relative">
              <div className={cn('grid place-items-center rounded-lg bg-muted text-accent-blue-text', compact ? 'mb-1.5 size-5' : 'mb-4 size-9 @max-[559px]/demo:mb-2 [@container_demo_(max-height:479px)]:mb-2 @max-[559px]/demo:size-7 [@container_demo_(max-height:479px)]:size-7')}>
                <feature.icon className={compact ? 'size-3' : 'size-[18px]'} />
              </div>
              <div className={cn('font-semibold tracking-tight', compact ? 'text-[10px] leading-tight' : 'text-sm @max-[559px]/demo:text-[13px] [@container_demo_(max-height:479px)]:text-[13px]')}>{t(feature.title)}</div>
              {!compact ? <p className="mt-1 text-[13px] leading-snug text-muted-foreground @max-[559px]/demo:text-[12px] [@container_demo_(max-height:479px)]:text-[12px]">{t(feature.text)}</p> : null}
            </div>
          </div>
        ))}
      </div>
      {!compact ? (
        <div className="rounded-full bg-muted px-3 py-1 font-mono text-[11px] text-muted-foreground">
          {enabled && reduced ? t('Reduced motion: the card under the pointer is highlighted, no moving light') : enabled ? <span ref={readoutRef}>{t('--x / --y relative to the nearest card')}</span> : t('No pointer-reactive light — cards stay static')}
        </div>
      ) : null}
    </div>
  )
}

export const script: ScriptFactory<PointerSpotlightConfig> = (b, { variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.1, 0.9] }),
      b.moveTo('[data-demo="card-1"]', { duration: 600 }),
      b.path(['[data-demo="card-2"]', '[data-demo="card-3"]', { selector: '[data-demo="card-6"]', anchor: [0.7, 0.4] }], { duration: 1700 }),
      b.moveTo({ selector: '[data-demo="card-4"]', anchor: [0.3, 0.5] }, { duration: 800 }),
      b.wait(300),
    ]
  }
  return [
    b.mark('Enter'),
    b.caption('The pointer enters the feature grid'),
    b.pointer('mouse', { at: [0.1, 0.92] }),
    b.moveTo('[data-demo="card-1"]', { duration: 1000 }),
    b.notice(plain ? 'The card under the pointer looks like all the others' : 'A radial gradient is centred on the pointer inside each card', { target: '[data-demo="card-1"]', placement: 'bottom', hold: 2200 }),
    b.wait(700),
    b.mark('Follow'),
    b.caption(plain ? 'The pointer crosses the cards; nothing follows it' : 'The light follows the pointer across card boundaries'),
    b.path(['[data-demo="card-2"]', { selector: '[data-demo="card-3"]', anchor: [0.3, 0.3] }, { selector: '[data-demo="card-6"]', anchor: [0.6, 0.7] }], { duration: 2800 }),
    b.notice(plain ? 'No tint, no edge, no light: the grid does not react' : 'Neighbouring cards catch the edge of the light', { target: '[data-demo="card-5"]', placement: 'top', hold: 2000 }),
    b.mark('Explore'),
    b.orbit('[data-demo="card-5"]', { radius: 70, radiusY: 40, duration: 2400 }),
    b.moveTo({ selector: '[data-demo="card-4"]', anchor: [0.2, 0.3] }, { duration: 900 }),
    b.wait(500),
    b.mark('Leave'),
    b.caption(plain ? 'Leaving the grid changes nothing either' : 'Leaving the grid fades the light out'),
    b.moveTo({ at: [0.5, 0.97] }, { duration: 800 }),
    b.wait(900),
    b.caption(null),
  ]
}
