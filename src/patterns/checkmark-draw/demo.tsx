import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CreditCardIcon, Loader2Icon } from 'lucide-react'
import { focusWithin, parseCssEasing, useDemoTimeline, useLatest, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { CheckmarkDrawConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Timeline layout in ms (1× speed): processing, circle, check (overlapping the circle), details, settle. */
export function timings(drawDuration: number) {
  const proc = 600
  const checkStart = drawDuration * 0.75
  const checkLen = drawDuration * 0.7
  const detailsStart = checkStart + checkLen
  const total = proc + detailsStart + 350 + 300
  return { proc, checkStart, checkLen, detailsStart, total }
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const CHECK_PATH = 'M15.5 27.5 L23 35 L37 19'

export default function CheckmarkDrawDemo({ config, variant, size }: DemoProps<CheckmarkDrawConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const instant = !enhanced || reduced
  const px = compact ? 56 : 88
  const tween = useTween()
  const rootRef = useRef<HTMLDivElement>(null)
  const orderRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const circleRef = useRef<SVGCircleElement>(null)
  const discRef = useRef<SVGCircleElement>(null)
  const checkRef = useRef<SVGPathElement>(null)
  const detailsRef = useRef<HTMLDivElement>(null)
  const statusRef = useRef<HTMLSpanElement>(null)
  const progress = useRef(0)
  const cancelPlay = useRef<(() => void) | null>(null)
  const [pressed, setPressed] = useState(false)
  const ease = useMemo(() => parseCssEasing(config.easing), [config.easing])
  const state = useLatest({ config, instant, ease })
  const { total } = timings(config.drawDuration)

  /** Pure function of progress: draws the whole sequence (idle → processing → success) at p ∈ [0, 1]. */
  const renderAt = (p: number) => {
    progress.current = p
    const { config: c, instant: skip, ease: fn } = state.current
    const T = timings(c.drawDuration)
    const elapsed = p * T.total
    const phase = p <= 0 ? 'idle' : elapsed < T.proc ? 'processing' : 'success'
    const root = rootRef.current
    if (!root) return
    root.dataset.phase = phase
    const ts = elapsed - T.proc
    const success = phase === 'success'
    const fade = skip ? 1 : clamp01(ts / 160)
    if (orderRef.current) orderRef.current.style.opacity = String(success ? 1 - fade : 1)
    if (successRef.current) successRef.current.style.opacity = String(success ? fade : 0)
    // The layer that is not shown is out of reach too: no focus, nothing for a screen reader. A focus that was on the
    // layer that leaves moves to the one that arrives; a focus elsewhere (or an emulated one) stays where it is.
    const order = orderRef.current
    const done = successRef.current
    if (order && done && (order.inert !== success || done.inert === success)) {
      const leaving = success ? order : done
      const arriving = success ? done : order
      const holdsFocus = focusWithin(leaving) !== null
      leaving.inert = true
      arriving.inert = false
      if (holdsFocus) arriving.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
    }

    const circle = success ? (skip ? 1 : clamp01(fn(clamp01(ts / c.drawDuration)))) : 0
    const check = success ? (skip ? 1 : clamp01(fn(clamp01((ts - T.checkStart) / T.checkLen)))) : 0
    const details = success ? (skip ? 1 : clamp01((ts - T.detailsStart) / 350)) : 0
    if (circleRef.current) {
      circleRef.current.style.strokeDashoffset = String(1 - circle)
      circleRef.current.style.strokeOpacity = circle > 0 ? '1' : '0'
    }
    if (checkRef.current) {
      checkRef.current.style.strokeDashoffset = String(1 - check)
      checkRef.current.style.strokeOpacity = check > 0 ? '1' : '0'
    }
    if (discRef.current) discRef.current.style.fillOpacity = String(c.tint ? 0.13 * (skip ? 1 : clamp01((ts - c.drawDuration * 0.55) / (c.drawDuration * 0.6))) : 0)
    if (markRef.current) {
      const u = success && !skip && c.pop ? clamp01((ts - T.detailsStart) / 320) : 1
      markRef.current.style.transform = c.pop && !skip && success ? `scale(${1 + 0.09 * Math.sin(Math.PI * u)})` : 'none'
    }
    if (detailsRef.current) {
      detailsRef.current.style.opacity = String(details)
      detailsRef.current.style.transform = `translateY(${(1 - details) * 6}px)`
    }
    if (statusRef.current) statusRef.current.textContent = success && details >= 1 ? t('Payment complete. $48.00 paid to Northwind Studio.') : ''
  }

  // Registered timeline: the whole sequence is a pure function of progress, so the stage can scrub it.
  useDemoTimeline(total, renderAt)
  useLayoutEffect(() => renderAt(progress.current))
  useEffect(() => () => cancelPlay.current?.(), [])

  const play = () => {
    if (progress.current > 0) return
    cancelPlay.current?.()
    const run = tween({ from: 0, to: 1, duration: timings(state.current.config.drawDuration).total, onUpdate: renderAt })
    cancelPlay.current = run.cancel
  }
  const reset = () => {
    cancelPlay.current?.()
    renderAt(0)
  }

  const sw = (config.strokeWidth * 52) / px
  return (
    <div ref={rootRef} data-phase="idle" className="group relative flex size-full items-center justify-center overflow-hidden px-4">
      <div className={cn('relative grid w-full overflow-hidden rounded-2xl bg-card shadow-md ring-1 ring-border', compact ? 'max-w-[250px]' : 'max-w-[340px]')}>
        <div ref={orderRef} className={cn('col-start-1 row-start-1 group-data-[phase=success]:pointer-events-none', compact ? 'p-3.5' : 'p-5')}>
          <div className="flex items-center gap-3">
            <span className={cn('flex shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground', compact ? 'size-8' : 'size-10')}>
              <CreditCardIcon className={compact ? 'size-4' : 'size-5'} />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <div className={cn('font-semibold', compact ? 'text-[13px]' : 'text-[15px]')}>{'Northwind Studio'}</div>
              <div className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-[12.5px]')}>{t('Pro plan · billed annually')}</div>
            </div>
            <div className={cn('font-semibold tabular-nums', compact ? 'text-[13px]' : 'text-[15px]')}>{t('$48.00')}</div>
          </div>
          {!compact ? (
            <dl className="mt-4 space-y-1.5 border-t border-separator pt-3 text-[13px]">
              <div className="flex justify-between"><dt className="text-muted-foreground">{t('Subtotal')}</dt><dd className="tabular-nums">{t('$48.00')}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">{t('Tax')}</dt><dd className="tabular-nums">{t('$0.00')}</dd></div>
            </dl>
          ) : null}
          <button
            type="button"
            data-demo="pay"
            aria-label={t('Pay $48.00')}
            className={cn(
              'flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 font-medium text-white outline-none transition-[transform,background-color] duration-150 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card dark:bg-white dark:text-neutral-900 group-data-[phase=processing]:pointer-events-none group-data-[phase=processing]:opacity-80 group-data-[phase=success]:pointer-events-none',
              compact ? 'mt-3 h-9 text-[13px]' : 'mt-4 h-11 text-sm',
              pressed && 'scale-[0.97]',
            )}
            onPointerDown={() => setPressed(true)}
            onPointerUp={() => setPressed(false)}
            onPointerLeave={() => setPressed(false)}
            onClick={play}
          >
            <span className="flex items-center gap-2 group-data-[phase=processing]:hidden">{t('Pay $48.00')}</span>
            <span className="hidden items-center gap-2 group-data-[phase=processing]:flex">
              <Loader2Icon className="size-4 animate-spin" /> {t('Processing…')}
            </span>
          </button>
        </div>

        <div ref={successRef} className={cn('pointer-events-none relative z-10 col-start-1 row-start-1 flex flex-col items-center justify-center text-center opacity-0 group-data-[phase=success]:pointer-events-auto', compact ? 'gap-2 p-3' : 'gap-4 p-6')}>
          <div ref={markRef} data-demo="mark" className="will-change-transform">
            <svg width={px} height={px} viewBox="0 0 52 52" fill="none" aria-hidden className="text-success">
              <circle ref={discRef} cx="26" cy="26" r="23" fill="currentColor" fillOpacity="0" />
              <circle
                ref={circleRef}
                data-demo="circle"
                cx="26"
                cy="26"
                r="23"
                pathLength={1}
                stroke="currentColor"
                strokeWidth={sw}
                strokeLinecap="round"
                strokeDasharray="1 1"
                strokeDashoffset={1}
                strokeOpacity={0}
                transform="rotate(-90 26 26)"
              />
              <path ref={checkRef} data-demo="check" d={CHECK_PATH} pathLength={1} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1} strokeOpacity={0} />
            </svg>
          </div>
          <div ref={detailsRef} data-demo="details" className="opacity-0">
            <div className={cn('font-semibold', compact ? 'text-[13px]' : 'text-[17px]')}>{t('Payment complete')}</div>
            {!compact ? <div className="mt-1 text-[13px] text-muted-foreground">{t('$48.00 paid · Receipt #20418')}</div> : null}
          </div>
          {!compact ? (
            <button type="button" data-demo="done" className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus" onClick={reset}>
              {t('Done')}
            </button>
          ) : null}
        </div>
      </div>
      <span ref={statusRef} role="status" className="sr-only" />
    </div>
  )
}

export const script: ScriptFactory<CheckmarkDrawConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const PAY = '[data-demo="pay"]'
  const t = timings(config.drawDuration)
  if (size === 'card') {
    return [b.pointer('mouse', { at: [0.85, 0.9] }), ...b.click(PAY, { moveDuration: 650 }), b.wait(t.total + 300)]
  }
  const dd = config.drawDuration
  return [
    b.mark('Checkout'),
    b.caption('Paying for the order'),
    b.pointer('mouse', { at: [0.86, 0.88] }),
    ...b.click(PAY, { moveDuration: 950 }),
    b.mark('Draw'),
    b.caption(plain ? 'Icon and message appear together, finished' : 'The circle is drawn first'),
    b.wait(t.proc + dd * 0.35),
    b.notice(plain ? 'No stroke, no order: everything is there at once' : 'The path is drawn by animating stroke-dashoffset from full length to zero', { target: '[data-demo="mark"]', placement: 'right', hold: Math.max(1400, dd) }),
    b.wait(dd * 0.55),
    b.caption(plain ? 'Nothing leads the eye from the mark to the message' : 'Then the check follows in a second stroke'),
    b.wait(t.checkLen + 500),
    b.mark('Reveal'),
    b.caption(plain ? 'The details were there from the start' : 'The details appear once the mark is complete'),
    b.notice('The result is stated in words too — motion alone is not enough', { target: '[data-demo="details"]', placement: 'right', hold: 1800 }),
    b.wait(900 + 300),
    b.wait(900),
    b.caption(null),
    b.hidePointer(),
  ]
}
