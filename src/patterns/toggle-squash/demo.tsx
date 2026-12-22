import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { GaugeIcon, RefreshCwIcon, SignalIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ToggleSquashConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Geometry of the switch in px. The thumb travels `track - thumb - 2 × inset`. */
const SIZES = {
  stage: { width: 56, height: 32, thumb: 26 },
  card: { width: 46, height: 27, thumb: 21 },
} as const

type SwitchProps = {
  label: string
  checked: boolean
  onChange: (next: boolean) => void
  config: ToggleSquashConfig
  enhanced: boolean
  size: 'card' | 'stage'
  demo: string
}

function SquashSwitch({ label, checked, onChange, config, enhanced, size, demo }: SwitchProps) {
  const { width, height, thumb } = SIZES[size]
  const inset = (height - thumb) / 2
  const travel = width - thumb - inset * 2
  const thumbRef = useRef<HTMLSpanElement>(null)
  const arrived = useRef(true)
  const target = useRef(checked ? travel : 0)
  const direction = useRef(1)
  const cfg = useRef(config)
  cfg.current = config

  // Fast, lightly damped spring for the impact deformation. 0 = rest, 1 = full squash.
  const impact = useSprings({ q: 0 }, { stiffness: 520, damping: 15, mass: 1, restDelta: 0.004, restSpeed: 0.05 }, () => paint())
  const move = useSprings(
    { x: checked ? travel : 0 },
    { stiffness: config.stiffness, damping: config.damping, mass: 1, restDelta: 0.05, restSpeed: 0.5 },
    ({ x }) => {
      const speed = Math.abs(move.velocity().x)
      // Landing: the first frame the thumb reaches the end of its travel it hits the "wall".
      if (!arrived.current) {
        const reached = direction.current > 0 ? x >= target.current - 0.05 : x <= target.current + 0.05
        if (reached) {
          arrived.current = true
          impact.set({ q: 0 }, { q: 60 * Math.min(1, speed / (travel * 12)) })
        }
      }
      paint(x)
    },
  )

  function paint(x = move.get().x) {
    const el = thumbRef.current
    if (!el) return
    const speed = Math.abs(move.velocity().x)
    const n = Math.min(1, speed / (travel * 12))
    const q = Math.max(-0.5, Math.min(1.2, impact.get().q))
    const sx = Math.max(0.55, 1 + cfg.current.stretch * n - cfg.current.squash * q)
    const sy = 1 / Math.sqrt(sx)
    // The track clips visually at the inset: let the overshoot reach at most 2 px past either end.
    const cx = Math.max(-2, Math.min(travel + 2, x))
    el.style.transform = `translate3d(${cx}px, 0, 0) scale(${sx}, ${sy})`
  }

  const reduced = useReducedMotionAlternative()
  const useSpring = enhanced && !reduced
  const first = useRef(true)
  useEffect(() => {
    const next = checked ? travel : 0
    if (first.current) {
      first.current = false
      move.jump({ x: next })
      return
    }
    target.current = next
    if (!useSpring) return
    direction.current = next > move.get().x ? 1 : -1
    arrived.current = false
    move.set({ x: next })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked, travel, useSpring])

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      if (!event.repeat) onChange(!checked)
    }
  }
  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === ' ') event.preventDefault() // Firefox would otherwise fire a second click on keyup
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-demo={demo}
      data-state={checked ? 'on' : 'off'}
      className="relative shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      style={{ width, height }}
      onClick={() => onChange(!checked)}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
    >
      <span
        aria-hidden
        className={cn('absolute inset-0 rounded-full transition-colors', checked ? 'bg-success' : 'bg-foreground/20')}
        style={{ transitionDuration: enhanced ? '220ms' : '200ms', transitionTimingFunction: enhanced ? 'cubic-bezier(0.22, 1, 0.36, 1)' : 'linear' }}
      />
      <span aria-hidden className="absolute inset-0 rounded-full shadow-[inset_0_1px_2px_rgb(0_0_0/0.14)]" />
      <span
        ref={thumbRef}
        data-demo={`${demo}-thumb`}
        aria-hidden
        className="absolute rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.28),0_2px_6px_rgb(0_0_0/0.16)] will-change-transform"
        style={{
          width: thumb,
          height: thumb,
          top: inset,
          left: inset,
          // Baseline (and reduced motion): a plain linear slide, no deformation.
          ...(useSpring
            ? null
            : { transform: `translate3d(${checked ? travel : 0}px, 0, 0)`, transition: 'transform 200ms linear' }),
        }}
      />
    </button>
  )
}

type Row = { key: string; label: string; description: string; icon: LucideIcon; initial: boolean }
const ROWS: Row[] = [
  { key: 'cellular', label: 'Sync over cellular', description: 'Use mobile data when Wi-Fi is unavailable', icon: SignalIcon, initial: false },
  { key: 'refresh', label: 'Background refresh', description: 'Update content while the app is closed', icon: RefreshCwIcon, initial: true },
  { key: 'lowdata', label: 'Low data mode', description: 'Pause automatic downloads and previews', icon: GaugeIcon, initial: false },
]

export default function ToggleSquashDemo({ config, variant, size }: DemoProps<ToggleSquashConfig>) {
  const compact = size === 'card'
  const [values, setValues] = useState<Record<string, boolean>>(() => Object.fromEntries(ROWS.map((r) => [r.key, r.initial])))
  const rows = compact ? ROWS.slice(0, 2) : ROWS

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden px-4">
      <div className={cn('w-full overflow-hidden rounded-xl bg-card text-card-foreground shadow-md ring-1 ring-border', compact ? 'max-w-[270px]' : 'max-w-[440px]')}>
        {!compact ? (
          <div className="border-b border-separator px-5 py-3.5">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Network')}</div>
            <div className="mt-0.5 text-[15px] font-semibold">{t('Data & sync')}</div>
          </div>
        ) : null}
        <ul>
          {rows.map((row, index) => (
            <li key={row.key} className={cn('flex items-center gap-3', compact ? 'px-3.5 py-3' : 'px-5 py-4', index > 0 && 'border-t border-separator')}>
              <span className={cn('flex shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground', compact ? 'size-7' : 'size-9')}>
                <row.icon className={compact ? 'size-3.5' : 'size-[18px]'} />
              </span>
              <div className="min-w-0 flex-1">
                <div className={cn('truncate font-medium', compact ? 'text-[13px]' : 'text-sm')}>{t(row.label)}</div>
                {!compact ? <div className="truncate text-[12.5px] text-muted-foreground">{t(row.description)}</div> : null}
              </div>
              <SquashSwitch
                label={t(row.label)}
                checked={values[row.key]}
                onChange={(next) => setValues((previous) => ({ ...previous, [row.key]: next }))}
                config={config}
                enhanced={variant === 'enhanced'}
                size={size}
                demo={`switch-${row.key}`}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export const script: ScriptFactory<ToggleSquashConfig> = (b, { variant, size, config }) => {
  const plain = variant === 'baseline'
  const A = '[data-demo="switch-cellular"]'
  const B = '[data-demo="switch-refresh"]'
  const C = '[data-demo="switch-lowdata"]'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.9] }),
      ...b.click(A, { moveDuration: 600 }),
      b.wait(700),
      ...b.click(B, { moveDuration: 450 }),
      b.wait(800),
      ...b.click(A, { moveDuration: 450 }),
      b.wait(500),
    ]
  }
  return [
    b.mark('Switch on'),
    b.caption('Turning a switch on'),
    b.pointer('mouse', { at: [0.88, 0.86] }),
    ...b.click(A, { moveDuration: 900 }),
    ...(!plain && config.stretch > 0 ? [b.notice('The thumb stretches along its direction of travel while it moves fast', { target: A, placement: 'right', hold: 1500 })] : []),
    b.wait(1600),
    b.notice(plain ? 'The thumb slides at constant speed and keeps its shape' : config.squash > 0 ? 'The track colour follows, and a quick squash marks the landing' : 'The track colour follows the thumb', { target: A, placement: 'right', hold: 1400 }),
    b.wait(1500),
    b.mark('Switch off'),
    b.caption('Turning a switch off reverses the motion'),
    ...b.click(B, { moveDuration: 700 }),
    b.wait(1100),
    b.mark('Keyboard'),
    b.caption('Keyboard: focus the switch and press Space'),
    b.moveTo({ selector: C, offset: [-40, 18] }, { duration: 500 }),
    b.focus(C),
    b.key(' ', { target: C }),
    b.notice(plain ? 'The same plain slide for keyboard activation' : 'The same spring runs for keyboard activation', { target: C, placement: 'right', hold: 1800 }),
    b.wait(1300),
    b.mark('Rapid toggling'),
    b.caption(plain ? 'Toggling again mid-flight simply turns the slide around' : 'Toggling again mid-flight retargets the spring'),
    ...b.click(A, { moveDuration: 600 }),
    b.wait(160),
    ...b.click(A, { moveDuration: 0, pressDuration: 60 }),
    b.wait(1200),
    b.caption(null),
    b.hidePointer(),
  ]
}
