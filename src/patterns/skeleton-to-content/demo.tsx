import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { FileTextIcon, FolderIcon, LoaderCircleIcon, PaletteIcon, RotateCwIcon } from 'lucide-react'
import { useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SkeletonConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const METRICS: Array<[string, string]> = [
  ['Monthly Usage', '84.2k'],
  ['Active Sessions', '1,284'],
  ['API Requests', '2.1M'],
]
const ROWS: Array<[string, string, 'file' | 'folder']> = [
  ['Monthly Report.pdf', 'Updated 2 hours ago · 2.4 MB', 'file'],
  ['Design System.fig', 'Updated yesterday · 18.7 MB', 'file'],
  ['Project Assets', 'Updated 3 days ago · 42 items', 'folder'],
]

export const steps: StepDefinition[] = [
  { title: 'Request sent', description: 'While the data is on its way the interface shows placeholder shapes with a gentle shimmer, so the user sees that something is happening.', highlight: '[data-demo="panel"]', property: 'state: loading' },
  { title: 'Same geometry', description: 'Every placeholder has the exact size of the content it stands for. The dashed outlines show that the real content already occupies these boxes.', highlight: '[data-demo="panel"]', property: 'layout: reserved' },
  { title: 'First block arrives', description: 'The header’s placeholder crossfades into the real header. Nothing around it moves.', highlight: '[data-block="0"]', property: 'opacity: 0 → 1' },
  { title: 'Staggered handoff', description: 'The remaining blocks follow one after another, each delayed a little more than the last, so the eye can follow the update top to bottom.', highlight: '[data-demo="panel"]', property: 'transition-delay: i × stagger' },
  { title: 'Settled', description: 'The placeholders are gone and the page has not shifted: the layout was the same before and after.', highlight: '[data-demo="panel"]', property: 'layout shift: none' },
]

function Bar({ className, round }: { className?: string; round?: boolean }) {
  return (
    <span
      data-shimmer
      className={cn('block', round ? 'rounded-full' : 'rounded-md', className)}
      style={{ backgroundColor: 'color-mix(in oklch, var(--foreground) 9%, var(--card))', backgroundImage: 'linear-gradient(100deg, transparent 30%, color-mix(in oklch, var(--card) 70%, transparent) 50%, transparent 70%)', backgroundSize: '250% 100%', backgroundPosition: '100% 0', backgroundRepeat: 'no-repeat' }}
    />
  )
}

export default function SkeletonDemo({ config, mode, variant, step, size }: DemoProps<SkeletonConfig>) {
  const compact = size === 'card'
  const rootRef = useRef<HTMLDivElement>(null)
  const timers = useDemoTimers()
  const reduced = useReducedMotionAlternative()
  const enhanced = variant === 'enhanced'
  const isStep = mode === 'step'
  const [loading, setLoading] = useState(true)
  const cancel = useRef<(() => void) | null>(null)

  const reload = () => {
    cancel.current?.()
    setLoading(true)
    cancel.current = timers.after(config.loadTime, () => setLoading(false))
  }
  useDemoApi({ reload })

  // Initial load.
  useEffect(() => {
    if (isStep) return
    reload()
    return () => cancel.current?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStep])

  // Step Through: block visibility is derived from the step.
  const revealedBlock = (index: number) => {
    if (!isStep) return !loading
    if (step >= 3) return true
    if (step === 2) return index === 0
    return false
  }
  const guides = isStep && step === 1
  const stepDelay = isStep && step < 3

  // Shimmer: animate the gradient on every placeholder bar while loading.
  const showShimmer = config.shimmer && enhanced && !reduced && (isStep ? step <= 2 : loading)
  useEffect(() => {
    if (!showShimmer) return
    const bars = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[data-shimmer]') ?? [])
    const animations = bars.map((bar) => bar.animate([{ backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0' }], { duration: 1500, iterations: Infinity, easing: 'linear' }))
    return () => animations.forEach((animation) => animation.cancel())
  }, [showShimmer, loading, isStep, step, variant])

  const delayFor = (index: number) => (stepDelay ? 0 : index * config.stagger)
  const fadeMs = reduced ? 120 : config.duration

  /** A block holds the real content (always laid out) and a skeleton drawn over the exact same box. */
  const block = (index: number, content: ReactNode, skeleton: ReactNode, className?: string) => {
    const shown = revealedBlock(index)
    const blur = config.blurIn && !reduced
    const transition = (props: string) => `${props} ${fadeMs}ms ease-out ${delayFor(index)}ms`
    const contentStyle: CSSProperties = {
      opacity: shown ? 1 : 0,
      filter: blur && !shown ? 'blur(4px)' : 'none',
      transition: transition('opacity') + (blur ? `, ${transition('filter')}` : ''),
    }
    const skeletonStyle: CSSProperties = { opacity: shown ? 0 : 1, transition: transition('opacity') }
    return (
      <div key={index} data-block={index} className={cn('relative', guides && 'rounded-md outline-1 outline-dashed outline-offset-2 outline-accent-blue/70', className)}>
        <div style={contentStyle}>{content}</div>
        <div aria-hidden className="pointer-events-none absolute inset-0" style={skeletonStyle}>{skeleton}</div>
      </div>
    )
  }

  const avatar = compact ? 'size-8' : 'size-11'
  const header = block(
    0,
    <div className="flex items-center gap-3">
      <span className={cn('grid shrink-0 place-items-center rounded-full bg-accent-blue/15 text-accent-blue-text', avatar)}><PaletteIcon className={compact ? 'size-4' : 'size-5'} /></span>
      <div className="min-w-0">
        <div className={cn('truncate font-semibold tracking-tight', compact ? 'text-[11px] leading-4' : 'text-[15px] leading-5')}>{'Aurora Design System'}</div>
        <div className={cn('truncate text-muted-foreground', compact ? 'text-[9px] leading-3' : 'text-[12px] leading-4')}>{t('Maintained by Mara Lindqvist')}</div>
      </div>
    </div>,
    <div className="flex items-center gap-3">
      <Bar round className={cn('shrink-0', avatar)} />
      <div className="flex min-w-0 flex-col gap-0">
        <div className={cn('flex items-center', compact ? 'h-4' : 'h-5')}><Bar className={compact ? 'h-2.5 w-24' : 'h-3 w-36'} /></div>
        <div className={cn('flex items-center', compact ? 'h-3' : 'h-4')}><Bar className={compact ? 'h-2 w-16' : 'h-2.5 w-24'} /></div>
      </div>
    </div>,
  )

  const metrics = METRICS.map(([label, value], i) =>
    block(
      1 + i,
      <div className={cn('rounded-xl border border-border bg-card', compact ? 'px-2 py-1.5' : 'px-3.5 py-3')}>
        <div className={cn('text-muted-foreground', compact ? 'text-[8px] leading-3' : 'text-[11px] leading-4')}>{t(label)}</div>
        <div className={cn('font-semibold tracking-tight tabular-nums', compact ? 'text-[13px] leading-4' : 'text-xl leading-7')}>{t(value)}</div>
      </div>,
      <div className={cn('rounded-xl border border-border bg-card', compact ? 'px-2 py-1.5' : 'px-3.5 py-3')}>
        <div className={cn('flex items-center', compact ? 'h-3' : 'h-4')}><Bar className={compact ? 'h-1.5 w-10' : 'h-2 w-16'} /></div>
        <div className={cn('flex items-center', compact ? 'h-4' : 'h-7')}><Bar className={compact ? 'h-2.5 w-8' : 'h-4 w-14'} /></div>
      </div>,
    ),
  )

  const rows = ROWS.slice(0, compact ? 2 : 3).map(([title, meta, kind], i) =>
    block(
      4 + i,
      <div className="flex items-center gap-3">
        <span className={cn('grid shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground', compact ? 'size-6' : 'size-10')}>
          {kind === 'folder' ? <FolderIcon className={compact ? 'size-3' : 'size-4'} /> : <FileTextIcon className={compact ? 'size-3' : 'size-4'} />}
        </span>
        <div className="min-w-0">
          <div className={cn('truncate font-medium', compact ? 'text-[10px] leading-3.5' : 'text-[13px] leading-5')}>{title}</div>
          <div className={cn('truncate text-muted-foreground', compact ? 'text-[8px] leading-3' : 'text-[11px] leading-4')}>{t(meta)}</div>
        </div>
      </div>,
      <div className="flex items-center gap-3">
        <Bar className={cn('shrink-0 rounded-lg', compact ? 'size-6' : 'size-10')} />
        <div className="min-w-0">
          <div className={cn('flex items-center', compact ? 'h-3.5' : 'h-5')}><Bar className={compact ? 'h-2 w-24' : 'h-3 w-40'} /></div>
          <div className={cn('flex items-center', compact ? 'h-3' : 'h-4')}><Bar className={compact ? 'h-1.5 w-16' : 'h-2 w-28'} /></div>
        </div>
      </div>,
    ),
  )

  // Baseline: spinner in a small box, then the content replaces it abruptly (the layout jumps).
  const baselineLoaded = isStep ? step >= 3 : !loading
  const baselineBody = baselineLoaded ? (
    <div className={cn('flex flex-col', compact ? 'gap-2' : 'gap-4')}>
      {header}
      <div className="grid grid-cols-3 gap-2.5">{metrics}</div>
      <div className={cn('flex flex-col', compact ? 'gap-1.5' : 'gap-2.5')}>{rows}</div>
    </div>
  ) : (
    <div className={cn('flex items-center justify-center text-muted-foreground', compact ? 'h-16' : 'h-28')}>
      <LoaderCircleIcon className={cn('animate-spin', compact ? 'size-4' : 'size-6')} />
    </div>
  )

  const body = enhanced ? (
    <div className={cn('flex flex-col', compact ? 'gap-2' : 'gap-4')}>
      {header}
      <div className={cn('grid grid-cols-3', compact ? 'gap-1.5' : 'gap-2.5')}>{metrics}</div>
      <div className={cn('flex flex-col', compact ? 'gap-1.5' : 'gap-2.5')}>{rows}</div>
    </div>
  ) : (
    baselineBody
  )

  return (
    <div ref={rootRef} className="relative flex size-full items-center justify-center overflow-hidden" data-demo="root" data-state={loading ? 'loading' : 'loaded'}>
      <div
        data-demo="panel"
        aria-busy={loading}
        className={cn('rounded-2xl border border-border bg-card shadow-md', compact ? 'w-[88%] p-3' : 'w-[min(560px,88%)] p-6')}
      >
        {!compact ? (
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Project overview')}</span>
            <button
              type="button"
              data-demo="reload"
              onClick={reload}
              disabled={isStep}
              className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-[12px] font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-focus"
            >
              <RotateCwIcon className={cn('size-3.5', loading && 'animate-spin')} />
              {t('Reload')}
            </button>
          </div>
        ) : null}
        {body}
      </div>
    </div>
  )
}

export const script: ScriptFactory<SkeletonConfig> = (b, { config, variant, size }) => {
  const settle = config.duration + config.stagger * 6
  const call = b.call(({ api }) => (api.reload as () => void)())
  if (size === 'card') {
    return [call, b.wait(config.loadTime + settle + 700)]
  }
  const baseline = variant === 'baseline'
  return [
    b.mark('Loading'),
    call,
    b.caption(baseline ? 'A spinner says “wait”, but not what is coming' : 'The skeleton already shows where the content will be'),
    b.wait(500),
    b.notice(baseline ? 'The spinner box is much smaller than the content that will replace it' : 'Every placeholder has the exact size of the content it stands for', { target: '[data-demo="panel"]', placement: 'right', hold: 1300 }),
    b.wait(Math.max(700, config.loadTime - 500)),
    b.mark('Handoff'),
    b.caption(baseline ? 'The content appears at once and everything jumps' : config.stagger > 0 ? 'Each placeholder crossfades into real content, one after another' : 'Every placeholder crossfades into real content at the same time'),
    b.wait(config.duration * 0.6 + config.stagger * 2),
    b.notice(baseline ? 'The panel grows and its edges move: a layout shift' : config.stagger > 0 ? 'Staggered crossfades guide the eye from top to bottom' : 'Without a stagger, everything changes at once', { target: '[data-block="2"]', placement: 'bottom', hold: 2400 }),
    b.wait(settle + 500),
    b.mark('Settled'),
    b.caption(baseline ? 'The page has shifted while the user was looking at it' : 'The page never changed size: no layout shift'),
    b.wait(1800),
    b.caption(null),
  ]
}
