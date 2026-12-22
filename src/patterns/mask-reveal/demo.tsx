import { useMemo, useRef, useState } from 'react'
import { ArrowRightIcon, RotateCcwIcon, SparklesIcon } from 'lucide-react'
import { parseCssEasing, useDemoApi, useDemoTimeline, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { MaskRevealConfig } from './index'
import { revealStyle, totalDuration } from './masks'
import type { RevealType } from './masks'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const TYPES: Array<{ id: RevealType; label: string }> = [
  { id: 'horizontal', label: 'Horizontal' },
  { id: 'vertical', label: 'Vertical' },
  { id: 'circular', label: 'Circular' },
  { id: 'diagonal', label: 'Diagonal' },
  { id: 'text', label: 'Text' },
]

const HEADLINE = ['Faster builds,', 'fewer surprises,', 'every release.']

const IDLE = Number.POSITIVE_INFINITY

export default function MaskRevealDemo({ config, variant, size }: DemoProps<MaskRevealConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const tween = useTween()
  const [typeState, setTypeState] = useState({ base: config.type, value: config.type })
  if (typeState.base !== config.type) setTypeState({ base: config.type, value: config.type })
  const type = typeState.value
  const [time, setTime] = useState(IDLE)
  const cancelRef = useRef<(() => void) | null>(null)
  const typeRef = useRef(type)
  typeRef.current = type
  const cfg = useRef(config)
  cfg.current = config
  const ease = useMemo(() => parseCssEasing(config.easing), [config.easing])
  const instant = variant === 'baseline' || reduced

  const play = (next: RevealType = typeRef.current) => {
    cancelRef.current?.()
    cancelRef.current = null
    typeRef.current = next
    setTypeState((s) => ({ ...s, value: next }))
    if (instant) {
      setTime(IDLE)
      return
    }
    const total = totalDuration(next, cfg.current.duration, cfg.current.lineStagger)
    const run = tween({ from: 0, to: total, duration: total, onUpdate: setTime })
    cancelRef.current = run.cancel
    void run.promise.then((done) => {
      if (done) setTime(IDLE)
    })
  }

  useDemoApi({ play: (next?: RevealType) => play(next ?? typeRef.current), setType: (next: RevealType) => play(next) })

  const total = totalDuration(type, config.duration, config.lineStagger)
  useDemoTimeline(total, (progress) => {
    cancelRef.current?.()
    cancelRef.current = null
    const t = totalDuration(typeRef.current, cfg.current.duration, cfg.current.lineStagger)
    setTime(progress >= 1 ? IDLE : progress * t)
  })

  const local = (start: number) => (Number.isFinite(time) ? Math.max(0, Math.min(1, (time - start) / config.duration)) : 1)
  const bannerStyle = type === 'text' ? {} : revealStyle(type, config.direction, config.edge, ease(local(0)))
  const hidden = type !== 'text' && Number.isFinite(time) && time <= 0

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden p-4 @max-[559px]/demo:p-3 [@container_demo_(max-height:440px)]:p-3">
      <div className={cn('flex w-full flex-col items-center', compact ? 'max-w-[280px] gap-0' : 'max-w-[640px] gap-5 @max-[559px]/demo:gap-3 [@container_demo_(max-height:440px)]:gap-3')}>
        <div data-demo="banner" className="w-full will-change-[clip-path]" style={{ ...bannerStyle, visibility: hidden ? 'hidden' : undefined }}>
          <div className={cn('flex w-full overflow-hidden rounded-2xl border border-border bg-card shadow-md', compact ? 'gap-3 p-3.5' : 'gap-7 p-7 @max-[559px]/demo:gap-4 [@container_demo_(max-height:440px)]:gap-4 @max-[559px]/demo:p-4 [@container_demo_(max-height:440px)]:p-4')}>
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] text-accent-blue-text uppercase">
                <SparklesIcon className="size-3" /> {t('Release 4.2')}
              </div>
              <h3 data-demo="headline" className={cn('mt-2 font-semibold tracking-tight text-balance', compact ? 'text-[17px] leading-[1.2]' : 'text-[32px] leading-[1.12] @max-[559px]/demo:text-[24px] [@container_demo_(max-height:440px)]:text-[24px]')}>
                {HEADLINE.map((line, i) => {
                  const p = type === 'text' ? ease(local(i * config.lineStagger)) : 1
                  return (
                    <span key={line} className="block overflow-hidden pb-[0.1em]">
                      <span
                        className="block will-change-transform"
                        style={{ transform: `translateY(${(1 - p) * 110}%)`, opacity: type === 'text' ? Math.min(1, p * 3) : 1 }}
                      >
                        {t(line)}
                      </span>
                    </span>
                  )
                })}
              </h3>
              {!compact ? (
                <>
                  <p className="mt-3 max-w-[300px] text-[13.5px] leading-relaxed text-muted-foreground @max-[559px]/demo:hidden [@container_demo_(max-height:440px)]:hidden">{t('Incremental compilation and smarter caching cut the median build from 94 to 31 seconds.')}</p>
                  <div className="mt-4 @max-[559px]/demo:hidden [@container_demo_(max-height:440px)]:hidden">
                    <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-[12.5px] font-medium text-background">
                      {t('Read the changelog')} <ArrowRightIcon className="size-3.5" />
                    </span>
                  </div>
                </>
              ) : null}
            </div>
            <div className={cn('flex shrink-0 flex-col justify-center gap-2 rounded-xl border border-border bg-background p-2.5', compact ? 'w-[96px]' : 'w-[200px] gap-3 p-4 @max-[559px]/demo:w-[150px] [@container_demo_(max-height:440px)]:w-[150px] @max-[559px]/demo:gap-2 [@container_demo_(max-height:440px)]:gap-2 @max-[559px]/demo:p-3 [@container_demo_(max-height:440px)]:p-3')}>
              {!compact ? <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Build summary')}</div> : null}
              {[
                ['Build time', 31, 'bg-accent-blue'],
                ['Cache hits', 88, 'bg-success'],
                ['Bundle size', 54, 'bg-chart-4'],
              ].map(([label, value, color]) => (
                <div key={label as string}>
                  <div className={cn('flex justify-between gap-1 text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-[11px]')}>
                    <span>{t(label as string)}</span>
                    <span className="shrink-0 whitespace-nowrap">{t('{value}%', { value })}</span>
                  </div>
                  <div className={cn('mt-1 overflow-hidden rounded-full bg-muted', compact ? 'h-1' : 'h-1.5')}>
                    <div className={cn('h-full rounded-full', color as string)} style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {!compact ? (
          <div className="flex w-full items-center gap-2 @max-[559px]/demo:gap-1.5 [@container_demo_(max-height:440px)]:gap-1.5">
            <div className="flex items-center gap-1 rounded-lg border @max-[559px]/demo:gap-0 [@container_demo_(max-height:440px)]:gap-0 border-border bg-card p-0.5 shadow-xs">
              {TYPES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  data-demo={`type-${option.id}`}
                  aria-pressed={type === option.id}
                  onClick={() => play(option.id)}
                  className={cn(
                    'h-7 rounded-md px-2.5 @max-[559px]/demo:px-1.5 [@container_demo_(max-height:440px)]:px-1.5 @max-[559px]/demo:text-[11.5px] [@container_demo_(max-height:440px)]:text-[11.5px] text-[12px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus',
                    type === option.id ? 'bg-secondary text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {t(option.label)}
                </button>
              ))}
            </div>
            <Button variant="outline" className="ml-auto" data-demo="replay" onClick={() => play()}>
              <RotateCcwIcon /> {t('Replay')}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export const script: ScriptFactory<MaskRevealConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const wait = (type: RevealType) => totalDuration(type, config.duration, config.lineStagger) + 300
  if (size === 'card') {
    return [
      b.call(({ api }) => (api.setType as (t: RevealType) => void)('horizontal'), { duration: wait('horizontal') }),
      b.call(({ api }) => (api.setType as (t: RevealType) => void)('circular'), { duration: wait('circular') }),
      b.call(({ api }) => (api.setType as (t: RevealType) => void)('text'), { duration: wait('text') }),
    ]
  }
  const soft = config.edge === 'soft'
  const reverse = config.direction === 'reverse'
  const note = config.edge === 'soft' ? 'A mask-image gradient feathers the edge of the reveal' : 'clip-path: inset() hides the part that has not been revealed yet'
  return [
    b.mark('Horizontal'),
    b.caption(plain ? 'The banner is simply there' : soft ? 'The banner is revealed through a horizontal gradient mask' : 'The banner is revealed through a horizontal clipping region'),
    b.pointer('mouse', { at: [0.9, 0.9] }),
    ...b.click('[data-demo="type-horizontal"]', { moveDuration: 900 }),
    b.wait(Math.round(config.duration * 0.45)),
    b.notice(plain ? 'No direction, no moment of arrival' : note, { target: '[data-demo="banner"]', placement: 'top', hold: 1800 }),
    b.wait(wait('horizontal') - Math.round(config.duration * 0.45) + 200),
    b.mark('Vertical'),
    b.caption(plain ? 'Vertical: no difference' : reverse ? 'Vertical: the region grows from bottom to top' : 'Vertical: the region grows from top to bottom'),
    ...b.click('[data-demo="type-vertical"]', { moveDuration: 500 }),
    b.wait(wait('vertical') + 200),
    b.mark('Circular'),
    b.caption(plain ? 'Circular: no difference either' : soft ? (reverse ? 'Circular: a radial-gradient mask grows from the top-left corner' : 'Circular: a radial-gradient mask grows from the centre') : reverse ? 'Circular: clip-path circle() grows from the top-left corner' : 'Circular: clip-path circle() grows from the centre'),
    ...b.click('[data-demo="type-circular"]', { moveDuration: 500 }),
    b.wait(wait('circular') + 200),
    b.mark('Diagonal'),
    b.caption(plain ? 'Diagonal: the same again' : soft ? 'Diagonal: a gradient mask sweeps across the corner' : 'Diagonal: a polygon sweeps across the corner'),
    ...b.click('[data-demo="type-diagonal"]', { moveDuration: 500 }),
    b.wait(wait('diagonal') + 200),
    b.mark('Text'),
    b.caption(plain ? 'Text: all lines are there at once' : 'Text reveal: each line rises out of its own mask'),
    ...b.click('[data-demo="type-text"]', { moveDuration: 500 }),
    b.wait(Math.round(config.duration * 0.5)),
    b.notice(plain ? 'Nothing leads the eye through the lines' : config.lineStagger > 0 ? t('Lines start {stagger} ms apart; every line clips its own text', { stagger: config.lineStagger }) : 'All lines start together; every line clips its own text', { target: '[data-demo="headline"]', placement: 'right', hold: 2000 }),
    b.wait(wait('text') + 500),
    b.hidePointer(),
    b.caption(null),
  ]
}
