import { useEffect, useRef, useState } from 'react'
import { CheckIcon, DownloadIcon, FileTextIcon, RotateCcwIcon, XIcon } from 'lucide-react'
import { useDemoApi, useDemoTimers, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ButtonToProgressConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Phase = 'idle' | 'contracted' | 'loading' | 'progress' | 'success' | 'error'

/** Where the simulated request fails when the outcome is "error". */
export const ERROR_AT = 0.64

export const steps: StepDefinition[] = [
  { title: 'Idle state', description: 'The button shows its label and invites an action. Nothing is running.', highlight: '[data-demo="button"]', property: 'state: idle' },
  { title: 'Pointer enters', description: 'Hover feedback — a slightly darker surface and a lifted shadow — confirms that the button is interactive.', highlight: '[data-demo="button"]', property: 'state: hover' },
  { title: 'Button pressed', description: 'Pressing scales the button down a few percent so the press feels physical.', highlight: '[data-demo="button"]', property: 'transform: scale(0.97)' },
  { title: 'Button contracts', description: 'On activation the width animates from a pill to a circle and the label fades out. The button is now disabled so it cannot be triggered twice.', highlight: '[data-demo="button"]', property: 'width: pill → circle' },
  { title: 'Loading indicator appears', description: 'A spinner replaces the label while the request starts and its duration is still unknown.', highlight: '[data-demo="spinner"]', property: 'indeterminate progress' },
  { title: 'Progress advances', description: 'As soon as progress can be measured, the spinner becomes a determinate ring that fills up. The caption reports the percentage.', highlight: '[data-demo="ring"]', property: 'stroke-dashoffset: 40%' },
  { title: 'Success state appears', description: 'The circle widens into a pill, turns green and shows a check mark with a short confirmation.', highlight: '[data-demo="button"]', property: 'state: success' },
  { title: 'Original state restored', description: 'After a moment the button returns to its idle appearance and can be used again.', highlight: '[data-demo="button"]', property: 'state: idle' },
]

const STEP_STATE: Array<{ phase: Phase; hover: boolean; pressed: boolean; progress: number }> = [
  { phase: 'idle', hover: false, pressed: false, progress: 0 },
  { phase: 'idle', hover: true, pressed: false, progress: 0 },
  { phase: 'idle', hover: true, pressed: true, progress: 0 },
  { phase: 'contracted', hover: false, pressed: false, progress: 0 },
  { phase: 'loading', hover: false, pressed: false, progress: 0 },
  { phase: 'progress', hover: false, pressed: false, progress: 0.4 },
  { phase: 'success', hover: false, pressed: false, progress: 1 },
  { phase: 'idle', hover: false, pressed: false, progress: 0 },
]

const RING = 2 * Math.PI * 12

export default function ButtonToProgressDemo({ config, variant, mode, step, size }: DemoProps<ButtonToProgressConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const tween = useTween()
  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState(0)
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [override, setOverride] = useState({ base: config.outcome, value: config.outcome })
  if (override.base !== config.outcome) setOverride({ base: config.outcome, value: config.outcome })
  const outcomeRef = useRef(override.value)
  outcomeRef.current = override.value
  const cfg = useRef(config)
  cfg.current = config
  const tweenCancel = useRef<(() => void) | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const baseline = variant === 'baseline'

  const cancelAll = () => {
    timers.clearAll()
    tweenCancel.current?.()
    tweenCancel.current = null
  }

  const start = () => {
    if (phase !== 'idle' || mode === 'step') return
    cancelAll()
    const c = cfg.current
    const outcome = outcomeRef.current
    const morph = reduced ? 0 : c.morphDuration
    setProgress(0)
    setPhase('loading')
    timers.after(morph + c.loadingDuration, () => {
      setPhase('progress')
      const end = outcome === 'error' ? ERROR_AT : 1
      const run = tween({
        from: 0,
        to: end,
        duration: Math.max(1, c.progressDuration * end),
        easing: (t) => 0.55 * t + 0.45 * t * t * (3 - 2 * t),
        onUpdate: setProgress,
      })
      tweenCancel.current = run.cancel
      void run.promise.then((done) => {
        if (!done) return
        setPhase(outcome)
        timers.after(c.resetDelay + morph, () => setPhase('idle'))
      })
    })
  }

  useDemoApi({
    setOutcome: (outcome: 'success' | 'error') => setOverride((o) => ({ ...o, value: outcome })),
    start,
  })

  // Step Through: render the state of the selected step with the same components as live interaction.
  useEffect(() => {
    if (mode !== 'step') return
    cancelAll()
    const s = STEP_STATE[Math.min(step, STEP_STATE.length - 1)]
    setPhase(s.phase)
    setHover(s.hover)
    setPressed(s.pressed)
    setProgress(s.progress)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, step])

  // Shake on error.
  useEffect(() => {
    if (phase === 'error' && !reduced) {
      buttonRef.current?.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }],
        { duration: 380, easing: 'ease-in-out' },
      )
    }
  }, [phase, reduced])

  // Comparison baseline: no intermediate feedback at all — the label simply changes at the very end.
  const shown: Phase = baseline ? (phase === 'success' || phase === 'error' ? phase : 'idle') : phase
  const busy = phase === 'loading' || phase === 'progress'
  const height = compact ? 38 : 44
  const widths: Record<Phase, number> = {
    idle: compact ? 148 : 172,
    contracted: height,
    loading: height,
    progress: height,
    success: compact ? 128 : 148,
    error: compact ? 118 : 136,
  }
  const width = widths[shown]
  const percent = Math.round(progress * 100)

  const caption = baseline
    ? phase === 'success'
      ? t('Saved to Downloads')
      : phase === 'error'
        ? t('Export failed. Try again.')
        : t('Monthly Report.pdf · 2.4 MB')
    : {
        idle: t('Monthly Report.pdf · 2.4 MB'),
        contracted: t('Starting export…'),
        loading: t('Preparing export…'),
        progress: t('Exporting… {percent}%', { percent }),
        success: t('Saved to Downloads'),
        error: t('Export failed. Try again.'),
      }[phase]

  // What is spoken changes in steps of a quarter: a polite message for every percent would be about a hundred.
  const spoken = Math.min(75, Math.floor(percent / 25) * 25)
  const liveCaption = !baseline && phase === 'progress' ? t('Exporting… {percent}%', { percent: spoken }) : caption
  const tone = shown === 'success' ? 'success' : shown === 'error' ? 'error' : 'neutral'

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden p-4">
      <div className={cn('flex flex-col items-center', compact ? 'gap-2.5' : 'gap-6')}>
        {!compact ? (
          <div className="flex w-[300px] items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3 shadow-xs">
            <span className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
              <FileTextIcon className="size-4.5" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[13.5px] font-medium">{'Monthly Report.pdf'}</div>
              <div className="text-[12px] text-muted-foreground">{t('Generated today · 2.4 MB')}</div>
            </div>
          </div>
        ) : null}

        <button
          ref={buttonRef}
          type="button"
          data-demo="button"
          data-phase={shown}
          aria-busy={busy}
          aria-disabled={phase !== 'idle'}
          aria-label={busy ? t('Exporting, {percent} percent', { percent: spoken }) : shown === 'success' ? t('Export complete') : shown === 'error' ? t('Export failed') : t('Export report')}
          onClick={start}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => {
            setHover(false)
            setPressed(false)
          }}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          className={cn(
            'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium outline-none will-change-[width] focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]',
            compact ? 'text-[13px]' : 'text-sm',
            tone === 'neutral' && 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900',
            tone === 'success' && 'bg-success text-success-foreground',
            tone === 'error' && 'bg-destructive text-error-foreground',
            tone === 'neutral' && shown === 'idle' && hover && 'bg-neutral-800 dark:bg-neutral-100',
            phase === 'idle' && hover ? 'shadow-[0_2px_4px_rgb(0_0_0/0.2),0_10px_24px_rgb(0_0_0/0.2)]' : 'shadow-[0_1px_2px_rgb(0_0_0/0.2),0_4px_14px_rgb(0_0_0/0.14)]',
            pressed && phase === 'idle' && 'scale-[0.97]',
          )}
          style={{
            width,
            height,
            transition: `width ${reduced ? 0 : config.morphDuration}ms ${config.easing}, background-color 220ms ease-out, box-shadow 150ms ease-out, scale 100ms ease-out`,
          }}
        >
          <span className={cn('absolute inset-0 flex items-center justify-center gap-2 whitespace-nowrap transition-opacity duration-150', shown === 'idle' ? 'opacity-100' : 'opacity-0')}>
            <DownloadIcon className="size-4" /> {t('Export report')}
          </span>
          <span className={cn('absolute inset-0 flex items-center justify-center transition-opacity duration-150', shown === 'loading' ? 'opacity-100' : 'opacity-0')}>
            <svg data-demo="spinner" viewBox="0 0 32 32" className="size-7 animate-spin" aria-hidden>
              <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
              <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={`${RING * 0.28} ${RING}`} />
            </svg>
          </span>
          <span className={cn('absolute inset-0 flex items-center justify-center transition-opacity duration-150', shown === 'progress' ? 'opacity-100' : 'opacity-0')}>
            <svg data-demo="ring" viewBox="0 0 32 32" className="size-7 -rotate-90" aria-hidden>
              <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
              <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - progress)} />
            </svg>
          </span>
          <span className={cn('absolute inset-0 flex items-center justify-center gap-1.5 whitespace-nowrap transition-opacity duration-200', shown === 'success' ? 'opacity-100' : 'opacity-0')}>
            <CheckIcon className="size-4" strokeWidth={2.5} /> {t('Done')}
          </span>
          <span className={cn('absolute inset-0 flex items-center justify-center gap-1.5 whitespace-nowrap transition-opacity duration-200', shown === 'error' ? 'opacity-100' : 'opacity-0')}>
            <XIcon className="size-4" strokeWidth={2.5} /> {t('Failed')}
          </span>
        </button>

        <div role="status" aria-live="polite" className="sr-only">
          {liveCaption}
        </div>
        <div
          aria-hidden
          data-demo="caption"
          className={cn(
            'h-5 text-center tabular-nums transition-colors duration-200',
            compact ? 'text-[11.5px]' : 'text-[12.5px]',
            tone === 'success' ? 'text-success-text' : tone === 'error' ? 'text-error-text' : 'text-muted-foreground',
          )}
        >
          {caption}
        </div>

        {!compact ? (
          <button
            type="button"
            data-demo="reset"
            onClick={() => {
              cancelAll()
              setPhase('idle')
              setProgress(0)
            }}
            className={cn('inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', mode === 'step' && 'invisible')}
            tabIndex={mode === 'step' ? -1 : 0}
          >
            <RotateCcwIcon className="size-3" /> {t('Reset button')}
          </button>
        ) : null}
      </div>
    </div>
  )
}

export const script: ScriptFactory<ButtonToProgressConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const run = (outcome: 'success' | 'error') =>
    config.morphDuration + config.loadingDuration + config.progressDuration * (outcome === 'error' ? ERROR_AT : 1) + 250
  const back = config.resetDelay + config.morphDuration + 250
  const BUTTON = '[data-demo="button"]'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      ...b.click(BUTTON, { moveDuration: 600 }),
      b.wait(run(config.outcome)),
      b.wait(Math.min(back, 1400)),
      b.hidePointer(),
    ]
  }
  const other = config.outcome === 'success' ? 'error' : 'success'
  const working = Math.round(config.progressDuration * (config.outcome === 'error' ? ERROR_AT : 1)) + 150
  // The export takes its own time: how much longer the notice about its beginning has to stand to be read.
  const untilRead = Math.max(0, Math.min(1300 - (config.morphDuration + config.loadingDuration - Math.round(config.morphDuration * 0.6)), Math.round(working * 0.4)))
  return [
    b.mark('Idle'),
    b.caption('The button invites an action'),
    b.pointer('mouse', { at: [0.84, 0.88] }),
    b.moveTo({ selector: BUTTON, offset: [30, 40] }, { duration: 900 }),
    b.moveTo(BUTTON, { duration: 450 }),
    b.mark('Press'),
    b.caption('Pressing starts the export'),
    ...b.click(),
    b.mark('Loading'),
    b.wait(Math.round(config.morphDuration * 0.6)),
    b.notice(plain ? 'The button looks as if nothing had happened' : 'The pill contracts into a circle and is disabled while work is running', { target: BUTTON, placement: 'right', hold: 1800 }),
    b.caption(plain ? 'The export is running, but nothing shows it' : config.loadingDuration > 0 ? 'The button contracts; a spinner replaces the label' : 'The button contracts; a ring replaces the label'),
    b.wait(config.morphDuration + config.loadingDuration - Math.round(config.morphDuration * 0.6)),
    b.mark('Progress'),
    b.caption(plain ? 'No progress, no end in sight' : config.outcome === 'error' ? 'Progress advances …' : 'Progress advances as the file is prepared'),
    b.wait(untilRead),
    b.notice(plain ? 'An invitation to click again' : config.loadingDuration > 0 ? 'Once progress is measurable, the spinner becomes a determinate ring' : 'Progress is measurable from the start: a determinate ring', { target: '[data-demo="caption"]', placement: 'bottom', hold: 1800 }),
    b.wait(working - untilRead),
    b.mark(config.outcome === 'success' ? 'Success' : 'Error'),
    b.caption(plain ? 'The result appears out of nowhere' : config.outcome === 'success' ? 'Success: the button turns green and confirms' : 'Error: the button turns red and shakes'),
    b.wait(Math.round(back * 0.7)),
    b.caption('The original state is restored'),
    b.wait(Math.round(back * 0.5)),
    b.mark(other === 'error' ? 'Error path' : 'Success path'),
    b.caption(other === 'error' ? 'The error path with the same component' : 'The success path with the same component'),
    b.call(({ api }) => (api.setOutcome as (o: string) => void)(other)),
    ...b.click(BUTTON, { moveDuration: 300 }),
    b.wait(run(other) - 150),
    b.notice(plain ? 'Until the very end, nothing hinted at the outcome' : other === 'error' ? 'A failure ends in a clear error state, not a frozen spinner' : 'Success is confirmed in the button itself', { target: BUTTON, placement: 'right', hold: 1600 }),
    b.wait(back + 100),
    b.hidePointer(),
    b.caption(null),
  ]
}
