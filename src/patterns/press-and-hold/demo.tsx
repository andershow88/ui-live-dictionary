import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CheckIcon, FolderIcon, Trash2Icon } from 'lucide-react'
import { useDemoFrame, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { PressAndHoldConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Phase = 'idle' | 'holding' | 'rewinding' | 'done'

const RING_R = 9
const RING_C = 2 * Math.PI * RING_R

export default function PressAndHoldDemo({ config, variant, size }: DemoProps<PressAndHoldConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const hintId = useId()
  const timers = useDemoTimers()
  const rewindMs = reduced ? 0 : config.rewindDuration
  const [phase, setPhase] = useState<Phase>('idle')
  const [pressed, setPressed] = useState(false)
  const [message, setMessage] = useState<'idle' | 'holding' | 'cancelled' | 'done'>('idle')
  const progress = useRef(0)
  const fillRef = useRef<HTMLSpanElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const phaseRef = useRef<Phase>('idle')
  const keyHeld = useRef(false)

  const setPhaseBoth = (next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }

  const paint = (p: number) => {
    progress.current = p
    if (fillRef.current) fillRef.current.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`
    if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING_C * (1 - p))
  }

  const complete = () => {
    paint(1)
    setPhaseBoth('done')
    setMessage('done')
    setPressed(false)
    timers.after(2000, () => {
      paint(0)
      setPhaseBoth('idle')
      setMessage('idle')
    })
  }

  // Accumulate progress while held; drain it while rewinding. Inactive phases run no frame loop.
  useDemoFrame((dt) => {
    if (phaseRef.current === 'holding') {
      const next = Math.min(1, progress.current + dt / config.holdDuration)
      paint(next)
      if (next >= 1) complete()
    } else if (phaseRef.current === 'rewinding') {
      const next = rewindMs <= 0 ? 0 : Math.max(0, progress.current - dt / rewindMs)
      paint(next)
      if (next <= 0) setPhaseBoth('idle')
    }
  }, enhanced && (phase === 'holding' || phase === 'rewinding'))

  const begin = () => {
    if (phaseRef.current === 'done') return
    setPressed(true)
    setMessage('holding')
    setPhaseBoth('holding')
  }

  const cancel = () => {
    setPressed(false)
    if (phaseRef.current !== 'holding') return
    setMessage('cancelled')
    if (rewindMs <= 0) {
      paint(0)
      setPhaseBoth('idle')
    } else setPhaseBoth('rewinding')
  }

  // Baseline: a plain button that acts on the first click.
  const instantDelete = () => {
    if (phaseRef.current === 'done') return
    complete()
  }

  useEffect(() => {
    paint(progress.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.indicator])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== ' ' && event.key !== 'Enter') return
    event.preventDefault()
    if (event.repeat || keyHeld.current) return
    keyHeld.current = true
    if (enhanced) begin()
    else instantDelete()
  }
  const onKeyUp = (event: KeyboardEvent) => {
    if (event.key !== ' ' && event.key !== 'Enter') return
    event.preventDefault()
    keyHeld.current = false
    if (enhanced) cancel()
  }

  const done = phase === 'done'
  const digits = config.holdDuration % 1000 === 0 ? 0 : 1
  // Rounded by toFixed first: Intl would round 1.15 up where toFixed gives 1.1 (a duration off the 100 ms grid, e.g. from the URL).
  const seconds = formatNumber(Number((config.holdDuration / 1000).toFixed(digits)), { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false })
  const hint = !enhanced
    ? done ? t('Project deleted') : t('Click once to delete — no protection against accidents')
    : message === 'done' ? t('Project deleted') : message === 'holding' ? t('Keep holding…') : message === 'cancelled' ? t('Released early — nothing was deleted') : t('Hold for {seconds} s to delete', { seconds })
  const ring = config.indicator === 'ring'

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden px-4">
      <div className={cn('flex w-full flex-col items-stretch', compact ? 'max-w-[250px] gap-3' : 'max-w-[340px] gap-5')}>
        <div className={cn('flex items-center gap-3 rounded-xl bg-card shadow-md ring-1 ring-border transition-[opacity,filter] duration-300', compact ? 'p-2.5' : 'p-4', done && 'opacity-45 saturate-50')}>
          <span className={cn('flex shrink-0 items-center justify-center rounded-lg bg-accent-blue/12 text-accent-blue-text', compact ? 'size-8' : 'size-11')}>
            <FolderIcon className={compact ? 'size-4' : 'size-5'} />
          </span>
          <div className="min-w-0 flex-1">
            <div className={cn('truncate font-semibold', compact ? 'text-[13px]' : 'text-[15px]', done && 'line-through decoration-muted-foreground/60')}>{'Marketing Website'}</div>
            <div className={cn('truncate text-muted-foreground', compact ? 'text-[11px]' : 'text-[12.5px]')}>{done ? t('Moved to trash') : t('42 files · Edited 2 days ago')}</div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            data-demo="hold-button"
            data-phase={phase}
            aria-describedby={hintId}
            className={cn(
              'relative isolate w-full touch-none overflow-hidden rounded-xl font-medium outline-none select-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]',
              'transition-[transform,background-color,color] duration-150',
              compact ? 'h-10 text-[13px]' : 'h-12 text-sm',
              done ? 'bg-success text-success-foreground' : 'bg-destructive/10 text-error-text',
              enhanced && config.pressScale && !reduced && pressed && !done && 'scale-[0.97]',
            )}
            onPointerDown={(event) => {
              if (event.button !== 0) return
              if (enhanced) begin()
              else setPressed(true)
            }}
            onPointerUp={() => {
              if (enhanced) cancel()
              else {
                // A release without its own press (pressed elsewhere, released here) is no click.
                const own = pressed
                setPressed(false)
                if (own) instantDelete()
              }
            }}
            onPointerLeave={() => {
              setPressed(false)
              if (enhanced) cancel()
            }}
            onPointerCancel={() => enhanced && cancel()}
            onBlur={() => {
              // Focus left while a key was held: the keyup will never arrive here, so the hold ends now.
              if (!keyHeld.current) return
              keyHeld.current = false
              if (enhanced) cancel()
            }}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
            onClick={(event) => event.preventDefault()}
            onContextMenu={(event) => event.preventDefault()}
          >
            <Label done={done} hold={enhanced} ring={ring && enhanced} ringRef={ringRef} compact={compact} />
            {enhanced && !ring ? (
              <span
                ref={fillRef}
                aria-hidden
                className={cn('absolute inset-0 z-10 flex items-center justify-center bg-destructive text-error-foreground', done && 'opacity-0 transition-opacity duration-200')}
                style={{ clipPath: 'inset(0 100% 0 0)' }}
              >
                <Label done={false} hold ring={false} compact={compact} />
              </span>
            ) : null}
          </button>
          <div className={cn('flex w-full items-center justify-center gap-2', compact ? 'h-4' : 'h-5')}>
            <p
              id={hintId}
              aria-live="polite"
              className={cn('text-center text-muted-foreground transition-colors', compact ? 'text-[11px]' : 'text-[12.5px]', message === 'cancelled' && 'text-warning-text', message === 'done' && 'text-success-text')}
            >
              {hint}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Label({ done, hold, ring, ringRef, compact }: { done: boolean; hold: boolean; ring: boolean; ringRef?: React.Ref<SVGCircleElement>; compact: boolean }) {
  const icon = compact ? 'size-4' : 'size-[18px]'
  return (
    <span className="flex size-full items-center justify-center gap-2">
      {done ? (
        <CheckIcon className={icon} />
      ) : ring ? (
        <span className="relative flex size-6 items-center justify-center">
          <svg viewBox="0 0 24 24" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="12" cy="12" r={RING_R} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
            <circle ref={ringRef} cx="12" cy="12" r={RING_R} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray={RING_C} strokeDashoffset={RING_C} />
          </svg>
          <Trash2Icon className="size-3.5" />
        </span>
      ) : (
        <Trash2Icon className={icon} />
      )}
      {done ? t('Project deleted') : hold ? t('Hold to delete project') : t('Delete project')}
    </span>
  )
}

export const script: ScriptFactory<PressAndHoldConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const BUTTON = '[data-demo="hold-button"]'
  const full = config.holdDuration
  if (size === 'card') {
    const part = Math.min(600, full * 0.4)
    return [
      b.pointer('mouse', { at: [0.85, 0.9] }),
      b.moveTo(BUTTON, { duration: 600 }),
      ...b.press(),
      b.hold(part),
      b.release({ click: false }),
      b.wait(config.rewindDuration + 300),
      ...b.press(),
      b.hold(full + 120),
      b.release({ click: false }),
      b.wait(1100),
    ]
  }
  return [
    b.mark(plain ? 'First press' : 'Cancelled hold'),
    b.caption(plain ? 'A press on the button…' : 'Press and hold the button…'),
    b.pointer('mouse', { at: [0.86, 0.88] }),
    b.moveTo(BUTTON, { duration: 900 }),
    ...b.press(),
    b.notice(plain ? 'Nothing shows that this press is about to be final' : 'Progress fills for as long as the press continues', { target: BUTTON, placement: 'right', hold: 1500 }),
    b.hold(Math.min(1200, full * 0.8)),
    b.caption(plain ? '…and letting go deletes the project' : '…releasing early cancels and rewinds'),
    b.release({ click: false }),
    b.notice(plain ? 'An accidental click would have done the same' : 'Early release rewinds the progress — nothing is deleted', { target: BUTTON, placement: 'right', hold: 1900 }),
    b.wait(config.rewindDuration + 900),
    b.mark(plain ? 'Long press' : 'Completed hold'),
    b.caption(plain ? 'However long the press lasts, it makes no difference' : 'Holding for the full duration confirms the action'),
    ...b.press(),
    b.hold(full + 100),
    b.notice(plain ? 'The first click is always the last word' : 'Completion switches to a clear success state', { target: BUTTON, placement: 'top', hold: 1900 }),
    b.release({ click: false }),
    b.wait(1700),
    b.mark('Reset'),
    b.caption('The control resets for the next use'),
    b.hidePointer(),
    b.wait(900),
    b.caption(null),
  ]
}
