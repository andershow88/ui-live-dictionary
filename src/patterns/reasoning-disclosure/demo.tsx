import { useEffect, useId, useRef, useState } from 'react'
import { CheckIcon, ChevronRightIcon, LoaderCircleIcon, RotateCwIcon, SparklesIcon } from 'lucide-react'
import { useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { ReasoningDisclosureConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Scripted work for a fictional policy assistant. The durations are scaled from the configuration. */
export const STEPS = [
  { working: 'Searching documents…', done: 'Searched documents', detail: 'Matched the Travel Policy, Expense Handbook and Finance FAQ', weight: 0.8 },
  { working: 'Reading 3 sources…', done: 'Read 3 sources', detail: 'Travel Policy §4.2 and §5.1, Expense Handbook §2.3', weight: 1.4 },
  { working: 'Comparing policy sections…', done: 'Compared policy sections', detail: 'Checked the fare rules against the approval rules', weight: 1.0 },
  { working: 'Drafting answer…', done: 'Drafted answer', detail: 'Two sentences, citing the sections it used', weight: 1.2 },
]
const QUESTION = 'Can I book premium economy for a four-hour flight?'
const ANSWER = 'Economy class is the default fare for flights under six hours. Premium economy needs written approval from a department lead.'

export const steps: StepDefinition[] = [
  { title: 'Working', description: 'A compact status row names the current step and shimmers only while the assistant is working. The text is announced politely when it changes.', highlight: '[data-demo="status"]', property: 'shimmer: running · role="status"' },
  { title: 'Collapsed summary', description: 'When the work is done the shimmer stops and the row collapses to a one-line summary. The answer takes the space below.', highlight: '[data-demo="disclosure"]', property: 'aria-expanded="false"' },
  { title: 'Expanded timeline', description: 'The disclosure button reveals the steps that were taken, each with its duration, for readers who want to know how the answer was produced.', highlight: '[data-demo="timeline"]', property: 'aria-expanded="true"' },
]

export const durationsFor = (config: ReasoningDisclosureConfig, compact: boolean) => STEPS.map((s) => Math.round(s.weight * config.stepTime * (compact ? 0.45 : 1)))
/** One decimal as before (toFixed), with the decimal separator of the current language. */
const seconds = (ms: number) => {
  const [integer, decimal] = (ms / 1000).toFixed(1).split('.')
  return t('{integer}.{decimal}', { integer, decimal })
}

export default function ReasoningDisclosureDemo({ config, mode, variant, step, size }: DemoProps<ReasoningDisclosureConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const isStep = mode === 'step'
  const timers = useDemoTimers()
  const reduced = useReducedMotionAlternative()
  const panelId = useId()
  const [phase, setPhase] = useState<'working' | 'done'>('done')
  const [index, setIndex] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [announce, setAnnounce] = useState('')
  const textRef = useRef<HTMLSpanElement>(null)
  const cancels = useRef<Array<() => void>>([])
  const configRef = useRef(config)
  configRef.current = config

  const durations = durationsFor(config, compact)
  const total = durations.reduce((a, b) => a + b, 0)

  const view = isStep ? { phase: step === 0 ? ('working' as const) : ('done' as const), index: 1, expanded: step >= 2 } : { phase, index, expanded }
  const working = view.phase === 'working'

  const run = () => {
    cancels.current.forEach((cancel) => cancel())
    cancels.current = []
    const times = durationsFor(configRef.current, compact)
    setPhase('working')
    setIndex(0)
    setExpanded(false)
    setAnnounce(configRef.current && enhanced ? t(STEPS[0].working) : t('Thinking…'))
    let at = 0
    times.forEach((ms, i) => {
      at += ms
      cancels.current.push(
        timers.after(at, () => {
          if (i === times.length - 1) {
            setPhase('done')
            setAnnounce(t('Worked for {seconds} seconds. Answer ready.', { seconds: Math.max(1, Math.round(at / 1000)) }))
          } else {
            setIndex(i + 1)
            if (enhanced) setAnnounce(t(STEPS[i + 1].working))
          }
        }),
      )
    })
  }

  useDemoApi({ run })

  // The shimmer is a looping animation, so it exists only while the assistant is working.
  const shimmer = working && enhanced && !reduced
  useEffect(() => {
    const el = textRef.current
    if (!shimmer || !el) return
    const animation = el.animate([{ backgroundPosition: '100% 0' }, { backgroundPosition: '-100% 0' }], { duration: 1800, iterations: Infinity, easing: 'linear' })
    return () => animation.cancel()
  }, [shimmer])

  const text = compact ? 'text-[10.5px] leading-[1.5]' : 'text-[13.5px] leading-[1.6]'
  const seconds1 = Math.max(1, Math.round(total / 1000))

  const statusRow = working ? (
    <div
      data-demo="status"
      className={cn('flex items-center gap-2 rounded-xl border border-border bg-background', compact ? 'h-7 px-2' : 'h-10 px-3')}
    >
      <LoaderCircleIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3' : 'size-4', !reduced && 'animate-spin')} aria-hidden />
      {enhanced ? (
        <>
          <span
            ref={textRef}
            className={cn(
              'font-medium',
              text,
              shimmer
                ? 'bg-[linear-gradient(90deg,var(--muted-foreground)_35%,var(--foreground)_50%,var(--muted-foreground)_65%)] bg-[length:200%_100%] bg-clip-text text-transparent'
                : 'text-foreground',
            )}
          >
            {t(STEPS[view.index].working)}
          </span>
          <span className={cn('ml-auto tabular-nums text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[12px]')}>
            {t('Step {step} of {total}', { step: view.index + 1, total: STEPS.length })}
          </span>
        </>
      ) : (
        <span className={cn('text-muted-foreground', text)}>{t('Thinking…')}</span>
      )}
    </div>
  ) : enhanced ? (
    <div>
      <button
        type="button"
        data-demo="disclosure"
        aria-expanded={view.expanded}
        aria-controls={panelId}
        onClick={() => setExpanded((v) => !v)}
        disabled={isStep}
        className={cn(
          'flex w-full items-center gap-2 rounded-xl border border-border bg-background text-left outline-none focus-visible:ring-2 focus-visible:ring-focus',
          compact ? 'h-7 px-2' : 'h-10 px-3',
        )}
      >
        <CheckIcon className={cn('shrink-0 text-success', compact ? 'size-3' : 'size-4')} aria-hidden />
        <span className={cn('font-medium', text)}>{t('Worked for {seconds} s', { seconds: seconds1 })}</span>
        <ChevronRightIcon className={cn('ml-auto shrink-0 text-muted-foreground', compact ? 'size-3' : 'size-4', !reduced && 'transition-transform duration-200', view.expanded && 'rotate-90')} aria-hidden />
      </button>
      <div
        id={panelId}
        data-demo="timeline"
        className={cn('grid', !reduced && 'transition-[grid-template-rows,visibility] duration-250 ease-out', view.expanded ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]')}
      >
        <div className="min-h-0 overflow-hidden">
          <ol className={cn('relative space-y-0 border-l border-border', compact ? 'mt-1.5 ml-3 pl-3' : 'mt-2.5 ml-[18px] pl-4')}>
            {STEPS.map((s, i) => (
              <li key={s.done} className={cn('relative', compact ? 'pb-1' : 'pb-2.5')}>
                <span aria-hidden className={cn('absolute rounded-full bg-success', compact ? '-left-[15.5px] top-[5px] size-1.5' : '-left-[20.5px] top-[7px] size-2.5')} />
                <div className="flex items-baseline gap-2">
                  <span className={cn('font-medium', compact ? 'text-[10px]' : 'text-[13px]')}>{t(s.done)}</span>
                  <span className={cn('ml-auto tabular-nums text-muted-foreground', compact ? 'text-[9px]' : 'text-[12px]')}>{seconds(durations[i])} s</span>
                </div>
                {!compact ? <div className="text-[12px] leading-[1.45] text-muted-foreground">{t(s.detail)}</div> : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  ) : null

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden" data-demo="root" data-phase={view.phase}>
      <div className={cn('flex flex-col border border-border bg-card shadow-md', compact ? 'w-[92%] gap-2 rounded-xl p-3' : 'w-[min(94%,600px)] gap-4 rounded-2xl p-5')}>
        {!compact ? (
          <>
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-md bg-accent-blue/15 text-accent-blue-text">
                <SparklesIcon className="size-3.5" aria-hidden />
              </span>
              <span className="text-[13px] font-semibold tracking-tight">{t('Travel Assistant')}</span>
              <Button variant="ghost" size="sm" className="ml-auto" data-demo="rerun" onClick={run} disabled={isStep || working}>
                <RotateCwIcon /> {t('Run again')}
              </Button>
            </div>
            <div className="flex justify-end">
              <p className="rounded-2xl rounded-br-md bg-muted px-3.5 py-2 text-[13px]">{t(QUESTION)}</p>
            </div>
          </>
        ) : null}
        <div aria-busy={working}>{statusRow}</div>
        <p data-demo="answer" className={cn(text, compact ? 'min-h-[3.1em]' : 'min-h-[3.3em]', compact && view.expanded && 'hidden', 'transition-opacity', working ? 'opacity-0' : 'opacity-100', reduced ? 'duration-100' : 'duration-300')} aria-hidden={working}>
          {t(ANSWER)}
        </p>
      </div>
      <div role="status" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

export const script: ScriptFactory<ReasoningDisclosureConfig> = (b, { config, variant, size }) => {
  const compact = size === 'card'
  const total = durationsFor(config, compact).reduce((a, c) => a + c, 0)
  const rerun = () => b.click('[data-demo="rerun"]', { moveDuration: 700 })
  if (compact)
    return [b.call(({ api }) => (api.run as () => void)()), b.wait(total + 500), ...(variant === 'baseline' ? [b.wait(800)] : [...b.click('[data-demo="disclosure"]', { moveDuration: 500 }), b.wait(1200)])]
  if (variant === 'baseline')
    return [
      b.mark('Working'),
      b.caption('A spinner says only that something is happening'),
      b.pointer('mouse', { at: [0.8, 0.2] }),
      ...rerun(),
      b.wait(Math.round(total * 0.5)),
      b.notice('No step, no source, no sense of progress', { target: '[data-demo="status"]', placement: 'bottom', hold: 2400 }),
      b.wait(Math.round(total * 0.5) + 600),
      b.mark('Done'),
      b.caption('The answer appears with no record of the work'),
      b.wait(1800),
      b.hidePointer(),
      b.caption(null),
    ]
  return [
    b.mark('Working'),
    b.caption('A compact row names the current step'),
    b.pointer('mouse', { at: [0.8, 0.2] }),
    ...rerun(),
    b.wait(Math.round(total * 0.35)),
    b.notice('The shimmer runs only while the assistant is working', { target: '[data-demo="status"]', placement: 'bottom', hold: 2400 }),
    b.wait(Math.round(total * 0.65) + 500),
    b.mark('Summary'),
    b.caption('Afterwards the row collapses to a one-line summary'),
    b.wait(1200),
    b.mark('Disclose'),
    b.caption('A disclosure button reveals the steps and their durations'),
    ...b.click('[data-demo="disclosure"]', { moveDuration: 800 }),
    b.wait(700),
    b.notice('aria-expanded tells assistive technology the timeline is open', { target: '[data-demo="timeline"]', placement: 'right', hold: 2400 }),
    b.wait(2400),
    b.hidePointer(),
    b.caption(null),
  ]
}
