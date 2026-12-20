import { useEffect, useId, useRef, useState } from 'react'
import type { FocusEvent as ReactFocusEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { FrameIcon, MessageSquareIcon, MousePointer2Icon, Share2Icon, TypeIcon, WandSparklesIcon } from 'lucide-react'
import { showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { FeatureHotspotConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Phase = 'beacon' | 'open' | 'seen'

const TOOLS = [
  { id: 'move', label: 'Move', icon: MousePointer2Icon },
  { id: 'frame', label: 'Frame', icon: FrameIcon },
  { id: 'text', label: 'Text', icon: TypeIcon },
]
const AFTER = [
  { id: 'comment', label: 'Comment', icon: MessageSquareIcon },
  { id: 'share', label: 'Share', icon: Share2Icon },
]

export default function FeatureHotspotDemo({ config, variant, size }: DemoProps<FeatureHotspotConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const popoverId = useId()
  const titleId = useId()
  const bodyId = useId()
  const featureRef = useRef<HTMLButtonElement>(null)
  const beaconRef = useRef<HTMLButtonElement>(null)
  const ringRef = useRef<HTMLSpanElement>(null)
  const gotItRef = useRef<HTMLButtonElement>(null)
  const keyboardRef = useRef(false)
  const focusRequest = useRef<'popover' | 'feature' | 'beacon' | null>(null)
  const [phase, setPhase] = useState<Phase>('beacon')
  const [quiet, setQuiet] = useState(false)
  const [tool, setTool] = useState('move')
  const [aligned, setAligned] = useState(false)
  const [ringed, setRinged] = useState<string | null>(null)
  const open = phase === 'open'
  const beaconVisible = enhanced && phase !== 'seen'

  // The beacon pulses a limited number of times and then rests as a steady dot.
  useEffect(() => {
    const ring = ringRef.current
    if (!ring || !beaconVisible || open || quiet || reduced || config.pulses <= 0) return
    const animation = ring.animate?.(
      [
        { transform: 'scale(1)', opacity: 0.55 },
        { transform: 'scale(2.6)', opacity: 0 },
      ],
      { duration: config.pulseMs, iterations: config.pulses, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    return () => animation?.cancel()
  }, [beaconVisible, open, quiet, reduced, config.pulses, config.pulseMs])

  useEffect(() => {
    const request = focusRequest.current
    if (!request) return
    focusRequest.current = null
    if (request === 'popover') gotItRef.current?.focus({ preventScroll: true })
    else if (request === 'feature') featureRef.current?.focus({ preventScroll: true })
    else beaconRef.current?.focus({ preventScroll: true })
  })

  const openPopover = () => {
    if (phase !== 'beacon') return
    setQuiet(true)
    setPhase('open')
    focusRequest.current = 'popover'
  }
  const gotIt = () => {
    setPhase('seen')
    focusRequest.current = 'feature'
  }
  const escape = (event: ReactKeyboardEvent<HTMLElement>) => {
    keyboardRef.current = true
    if (event.key === 'Escape' && open) {
      event.stopPropagation()
      setPhase('beacon')
      focusRequest.current = 'beacon'
    }
  }

  const ring = (id: string) => ({
    onFocus: (event: ReactFocusEvent<HTMLElement>) => {
      if (keyboardRef.current || showsFocus(event.currentTarget)) setRinged(id)
    },
    onBlur: () => setRinged((previous) => (previous === id ? null : previous)),
  })
  const focusRing = (id: string) => (ringed === id ? 'ring-2 ring-focus ring-offset-2 ring-offset-card' : '')

  const buttonSize = compact ? 'size-7' : 'size-9'
  const iconSize = compact ? 'size-3.5' : 'size-[18px]'
  const toolButton = (item: { id: string; label: string; icon: typeof FrameIcon }) => (
    <button
      key={item.id}
      type="button"
      aria-label={t(item.label)}
      aria-pressed={tool === item.id}
      onClick={() => setTool(item.id)}
      className={cn('grid place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-focus', buttonSize, tool === item.id ? 'bg-muted text-foreground' : 'text-muted-foreground')}
    >
      <item.icon className={iconSize} aria-hidden />
    </button>
  )

  const beaconDot = config.beaconSize

  return (
    <div
      className={cn('relative flex size-full items-start justify-center', compact ? 'p-2.5' : 'p-6')}
      onKeyDown={escape}
      onPointerDownCapture={() => {
        keyboardRef.current = false
      }}
    >
      <div className={cn('flex size-full flex-col rounded-2xl bg-card text-card-foreground shadow-md ring-card', compact ? '' : 'max-h-[400px] max-w-[640px]')}>
        <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-7 px-3' : 'h-10 px-4')}>
          <span className={cn('font-semibold tracking-tight', compact ? 'text-[10px]' : 'text-[13px]')}>{'Poster.fig'}</span>
          <span className={cn('text-muted-foreground', compact ? 'text-[9px]' : 'text-xs')}>{t('Edited just now')}</span>
        </div>

        <div role="group" aria-label={t('Editor tools')} className={cn('relative z-10 flex shrink-0 items-center border-b border-separator', compact ? 'gap-0.5 px-2 py-1.5' : 'gap-1 px-3 py-2')}>
          {TOOLS.map(toolButton)}
          <span className="mx-1 h-5 w-px bg-border" aria-hidden />
          <div className="relative">
            <button
              ref={featureRef}
              type="button"
              data-demo="feature"
              aria-pressed={aligned}
              onClick={() => {
                setAligned((value) => !value)
                if (beaconVisible) openPopover()
              }}
              {...ring('feature')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus',
                compact ? 'h-7 px-2 text-[10px]' : 'h-9 px-3 text-[13px]',
                aligned ? 'bg-muted text-foreground' : 'text-muted-foreground',
                focusRing('feature'),
              )}
            >
              <WandSparklesIcon className={iconSize} aria-hidden />
              {t('Smart align')}
              {!enhanced ? (
                <span data-demo="badge" className={cn('rounded-full bg-accent-blue/15 font-semibold tracking-wide text-accent-blue-text uppercase', compact ? 'px-1 text-[8px]' : 'px-1.5 py-px text-[10px]')}>
                  {t('New')}
                </span>
              ) : null}
            </button>

            {beaconVisible && !open ? (
              <button
                ref={beaconRef}
                type="button"
                data-demo="beacon"
                aria-label={t('New feature: Smart align')}
                aria-haspopup="dialog"
                aria-expanded={false}
                onClick={openPopover}
                {...ring('beacon')}
                className={cn('absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus', focusRing('beacon'))}
              >
                <span ref={ringRef} aria-hidden className="absolute rounded-full bg-accent-blue/50" style={{ width: beaconDot, height: beaconDot, opacity: reduced ? 1 : 0 }} />
                {reduced ? <span aria-hidden className="absolute rounded-full border-2 border-accent-blue/60" style={{ width: beaconDot + 8, height: beaconDot + 8 }} /> : null}
                <span aria-hidden className="relative rounded-full bg-accent-blue ring-2 ring-card" style={{ width: beaconDot, height: beaconDot }} />
              </button>
            ) : null}

            {enhanced && open ? (
              <div
                id={popoverId}
                role="dialog"
                aria-labelledby={titleId}
                aria-describedby={bodyId}
                data-demo="popover"
                className={cn('absolute top-full left-1/2 z-30 -translate-x-1/2 rounded-xl bg-popover text-popover-foreground shadow-[var(--shadow-popover)] ring-card', compact ? 'mt-2 w-[180px] p-2.5' : 'mt-3 w-[270px] p-4')}
              >
                <div className="flex items-center gap-1.5">
                  <span className={cn('rounded-full bg-accent-blue/15 font-semibold tracking-wide text-accent-blue-text uppercase', compact ? 'px-1.5 text-[8px]' : 'px-2 py-0.5 text-[10px]')}>{t('New')}</span>
                  <h2 id={titleId} className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-sm')}>
                    {t('Smart align')}
                  </h2>
                </div>
                <p id={bodyId} className={cn('mt-1.5 text-muted-foreground', compact ? 'text-[10px] leading-snug' : 'text-[13px] leading-relaxed')}>
                  {t('Snap layers to each other while you drag. Hold Alt to turn it off for a moment.')}
                </p>
                <button
                  ref={gotItRef}
                  type="button"
                  data-demo="got-it"
                  onClick={gotIt}
                  {...ring('gotit')}
                  className={cn('ml-auto flex rounded-lg bg-foreground font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-popover', compact ? 'mt-2 h-6 px-2.5 text-[10px]' : 'mt-3 h-8 px-3.5 text-[13px]', focusRing('gotit'))}
                >
                  {t('Got it')}
                </button>
              </div>
            ) : null}
          </div>
          {AFTER.map(toolButton)}
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden rounded-b-2xl bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_14%,transparent)_1px,transparent_1px)] bg-size-[16px_16px]">
          <div className={cn('absolute rounded-lg bg-accent-blue/20 ring-1 ring-accent-blue/50', compact ? 'top-3 left-5 h-8 w-14' : 'top-8 left-12 h-20 w-36')} />
          <div className={cn('absolute rounded-lg bg-card shadow-sm ring-card', compact ? 'top-5 left-28 h-9 w-14' : 'top-16 left-64 h-24 w-40')}>
            <span className={cn('block text-muted-foreground', compact ? 'p-1 text-[8px]' : 'p-3 text-xs')}>{t('Headline')}</span>
          </div>
          <div className={cn('absolute rounded-lg bg-chart-3/25 ring-1 ring-chart-3/50', compact ? 'top-14 left-12 h-6 w-16' : 'top-40 left-24 h-16 w-44')} />
          {aligned ? (
            <>
              <span aria-hidden data-demo="guide" className="absolute inset-y-0 w-px bg-chart-3" style={{ left: compact ? 96 : 256 }} />
              <span aria-hidden className="absolute inset-x-0 h-px bg-chart-3" style={{ top: compact ? 44 : 130 }} />
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export const script: ScriptFactory<FeatureHotspotConfig> = (b, { config, variant, size }) => {
  const FEATURE = '[data-demo="feature"]'
  const BEACON = '[data-demo="beacon"]'
  if (variant === 'baseline') {
    return size === 'card'
      ? [b.pointer('mouse', { at: [0.7, 0.8] }), b.wait(600), ...b.click(FEATURE, { moveDuration: 800 }), b.wait(1600)]
      : [
          b.mark('Badge'),
          b.caption('A “NEW” badge only says that something is new'),
          b.pointer('mouse', { at: [0.75, 0.85] }),
          b.notice('The badge gives no hint what the feature does', { target: '[data-demo="badge"]', placement: 'bottom', hold: 2400 }),
          b.wait(2400),
          b.mark('Use'),
          b.caption('Nothing explains the feature and the badge stays'),
          ...b.click(FEATURE, { moveDuration: 900 }),
          b.wait(2200),
          b.caption(null),
        ]
  }
  if (size === 'card') {
    return [b.pointer('mouse', { at: [0.8, 0.85] }), b.wait(700), ...b.click(BEACON, { moveDuration: 800 }), b.wait(1400), ...b.click('[data-demo="got-it"]', { moveDuration: 600 }), b.wait(600)]
  }
  return [
    b.mark('Beacon'),
    b.caption('A beacon pulses a few times on the new feature'),
    b.pointer('mouse', { at: [0.8, 0.85] }),
    b.notice(t.n(config.pulses, 'It pulses {count} time and then rests as a steady dot', 'It pulses {count} times and then rests as a steady dot'), { target: BEACON, placement: 'top', hold: 2400 }),
    b.wait(1800),
    b.mark('Explain'),
    b.caption('Activating the beacon explains the feature in a small popover'),
    ...b.click(BEACON, { moveDuration: 900 }),
    b.notice('Focus moves into the popover; Escape would close it', { target: '[data-demo="popover"]', placement: 'right', hold: 2400 }),
    b.wait(2400),
    b.mark('Got it'),
    b.caption('“Got it” removes the beacon for good'),
    ...b.click('[data-demo="got-it"]', { moveDuration: 700 }),
    b.wait(900),
    b.mark('Use it'),
    b.caption('The feature itself works as before'),
    ...b.click(FEATURE, { moveDuration: 700 }),
    b.wait(1500),
    b.caption(null),
  ]
}
