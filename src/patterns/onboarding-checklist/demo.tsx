import { useEffect, useRef, useState } from 'react'
import { focusWithin, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { OnboardingChecklistConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const TASKS = [
  { id: 'account', title: 'Create your account', text: 'Your workspace is ready to use.' },
  { id: 'email', title: 'Verify your email', text: 'Confirm the address you signed up with.' },
  { id: 'invite', title: 'Invite a teammate', text: 'Collaboration works best with two.' },
  { id: 'source', title: 'Connect a data source', text: 'Import sales data from a file or database.' },
  { id: 'report', title: 'Publish your first report', text: 'Share a live dashboard with your team.' },
]

export const steps: StepDefinition[] = [
  { title: 'Progress at a glance', description: 'Two of five tasks are done. The ring and the “2 of 5 done” text show how far along the user is, which makes the remaining work feel finite.', highlight: '[data-demo="progress"]', property: 'stroke-dashoffset = 1 − done / total' },
  { title: 'The next suggested task', description: 'The first open task is emphasised with a tinted row and an “Up next” label, so the user always knows what to do.', highlight: '[data-demo="task-3"]', property: 'first incomplete task' },
  { title: 'Completing a task', description: 'Activating a task draws its check mark and advances the ring and the counter. The emphasis moves to the next open task.', highlight: '[data-demo="task-3"] svg', property: 'stroke-dashoffset 1 → 0' },
  { title: 'Almost there', description: 'With one task left the copy changes to “Almost there”: progress already made is a strong reason to finish.', highlight: '[data-demo="progress"]', property: 'copy follows progress' },
  { title: 'Success state', description: 'When everything is done the list collapses into a calm confirmation that can be dismissed.', highlight: '[data-demo="success"]', property: 'grid-template-rows: 1fr → 0fr' },
]

/** Pure: the heading and the line below it for a given progress. */
export function progressCopy(done: number, total: number) {
  if (done >= total) return { title: t('All set'), hint: t('Every step is complete.') }
  const left = total - done
  if (left === 1) return { title: t('Almost there'), hint: t.n(left, '{count} step left', '{count} steps left') }
  return { title: t('Get started'), hint: t.n(left, '{count} step left', '{count} steps left') }
}

const RING = 2 * Math.PI * 18

function Check({ checked, animate, ms, className }: { checked: boolean; animate: boolean; ms: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none">
      <path
        d="M5.5 12.5l4.2 4.2L18.5 7.5"
        pathLength={1}
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={1}
        strokeDashoffset={checked ? 0 : 1}
        style={{ transition: animate ? `stroke-dashoffset ${ms}ms cubic-bezier(0.65, 0, 0.35, 1) 60ms` : 'none' }}
      />
    </svg>
  )
}

export default function OnboardingChecklistDemo({ config, mode, variant, step, size }: DemoProps<OnboardingChecklistConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const restoreRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const dismissRef = useRef<HTMLButtonElement>(null)
  const focusDismiss = useRef(false)
  const focusRestore = useRef(false)
  const [done, setDone] = useState<boolean[]>([true, true, false, false, false])
  const [collapsed, setCollapsed] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [announce, setAnnounce] = useState('')

  // Step Through renders the stages deterministically.
  const stepDone = mode === 'step' ? [[true, true, false, false, false], [true, true, false, false, false], [true, true, true, false, false], [true, true, true, true, false], [true, true, true, true, true]][Math.min(4, step)] : null
  const tasks = stepDone ?? done
  const count = tasks.filter(Boolean).length
  const total = TASKS.length
  const finished = count === total
  const isCollapsed = mode === 'step' ? step >= 4 : collapsed
  const nextIndex = tasks.findIndex((value) => !value)
  const copy = progressCopy(count, total)
  const animate = enhanced && !reduced
  const ringColor = finished ? 'var(--success)' : 'var(--accent-blue)'

  const toggle = (index: number) => {
    setDone((previous) => {
      const next = [...previous]
      next[index] = !next[index]
      return next
    })
  }

  // Announce a change of the count, never the count the demo mounts with.
  const lastCount = useRef(count)
  useEffect(() => {
    if (lastCount.current === count) return
    lastCount.current = count
    setAnnounce(enhanced ? t('{count} of {total} steps done', { count, total }) : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, enhanced])

  // When everything is done, hold for a moment, then collapse into the success state.
  useEffect(() => {
    if (!enhanced || mode === 'step') return
    if (!finished) {
      setCollapsed(false)
      return
    }
    return timers.after(reduced ? Math.min(300, config.successDelay) : config.successDelay, () => {
      // Focus inside the list would be lost when the list turns inert: hand it to the Dismiss button.
      if (focusWithin(listRef.current)) focusDismiss.current = true
      setCollapsed(true)
    })
  }, [finished, enhanced, mode, reduced, timers, config.successDelay])

  useEffect(() => {
    if (collapsed && focusDismiss.current) {
      focusDismiss.current = false
      dismissRef.current?.focus({ preventScroll: true })
    }
  }, [collapsed])

  useEffect(() => {
    if (dismissed && focusRestore.current) {
      focusRestore.current = false
      restoreRef.current?.focus({ preventScroll: true })
    }
  }, [dismissed])

  const restart = () => {
    setDone([true, true, false, false, false])
    setCollapsed(false)
    setDismissed(false)
  }

  if (dismissed && enhanced) {
    return (
      <div className="flex size-full items-center justify-center p-4">
        <div className={cn('flex w-full items-center justify-between rounded-2xl bg-card ring-card', compact ? 'max-w-[280px] gap-2 p-2.5 text-[10px]' : 'max-w-[440px] gap-3 p-4 text-[13px]')}>
          <span className="text-muted-foreground">{t('Setup guide dismissed.')}</span>
          <button
            ref={restoreRef}
            type="button"
            data-demo="restore"
            onClick={restart}
            className="rounded-md px-1.5 py-1 font-medium text-accent-blue-text outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {t('Show setup guide')}
          </button>
        </div>
      </div>
    )
  }

  const gridTransition = animate ? 'grid-template-rows 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out' : 'opacity 120ms linear'

  if (!enhanced) {
    return (
      <div className="flex size-full items-center justify-center p-4">
        <div className={cn('w-full rounded-2xl bg-card ring-card', compact ? 'max-w-[280px] p-3' : 'max-w-[440px] p-6')}>
          <h2 className={cn('font-semibold tracking-tight', compact ? 'text-xs' : 'text-base')}>{t('Get started')}</h2>
          <ul className={cn('mt-2 space-y-1.5', compact ? 'text-[10px]' : 'text-sm')}>
            {TASKS.map((task, index) => (
              <li key={task.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={tasks[index]}
                  data-demo={`task-${index + 1}`}
                  onClick={() => toggle(index)}
                  className={cn('flex w-full gap-2 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-focus', tasks[index] && 'text-muted-foreground line-through')}
                >
                  <span aria-hidden>•</span>
                  {t(task.title)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  }

  return (
    <div className="flex size-full items-center justify-center p-4">
      <div data-demo="card" data-state={isCollapsed ? 'done' : 'open'} className={cn('w-full rounded-2xl bg-card text-card-foreground shadow-md ring-card', compact ? 'max-w-[290px] p-3' : 'max-w-[440px] p-5')}>
        <div className="flex items-center gap-3" data-demo="progress">
          <div className={cn('relative shrink-0', compact ? 'size-9' : 'size-12')}>
            <svg viewBox="0 0 44 44" className="size-full -rotate-90" aria-hidden>
              <circle cx="22" cy="22" r="18" fill="none" stroke="var(--border)" strokeWidth="4" />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke={ringColor}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={RING}
                strokeDashoffset={RING * (1 - count / total)}
                style={{ transition: animate ? `stroke-dashoffset ${config.ringMs}ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms` : 'none' }}
              />
            </svg>
            <span className={cn('absolute inset-0 grid place-items-center font-semibold tabular-nums', compact ? 'text-[10px]' : 'text-[13px]')}>
              {count}/{total}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className={cn('font-semibold tracking-tight', compact ? 'text-xs' : 'text-base')}>{copy.title}</h2>
            <p className={cn('text-muted-foreground tabular-nums', compact ? 'text-[10px]' : 'text-[13px]')}>
              <span data-demo="count">{t('{count} of {total} done', { count, total })}</span> · {copy.hint}
            </p>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateRows: isCollapsed ? '0fr' : '1fr', opacity: isCollapsed ? 0 : 1, transition: gridTransition }} inert={isCollapsed}>
          <div className="min-h-0 overflow-hidden">
            <ul ref={listRef} className={cn('p-0.5', compact ? 'mt-1.5 space-y-0.5' : 'mt-4 space-y-1.5')}>
              {TASKS.map((task, index) => {
                const isDone = tasks[index]
                const isNext = index === nextIndex
                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isDone}
                      data-demo={`task-${index + 1}`}
                      data-next={isNext || undefined}
                      onClick={() => toggle(index)}
                      className={cn(
                        'flex w-full items-center gap-2.5 rounded-xl text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus',
                        compact ? 'px-1.5 py-1' : 'px-3 py-2.5',
                        isNext && !isDone ? 'bg-[var(--chip-on)] shadow-[inset_0_0_0_1px_var(--chip-on-border)]' : '',
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn('grid shrink-0 place-items-center rounded-full border-[1.5px] transition-colors', compact ? 'size-4' : 'size-6', isDone ? 'border-success bg-success text-success-foreground' : isNext ? 'border-accent-blue' : 'border-border')}
                        style={{ transitionDuration: animate ? '220ms' : '0ms' }}
                      >
                        <Check checked={isDone} animate={animate} ms={config.checkMs} className={compact ? 'size-3' : 'size-4'} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn('block font-medium transition-colors', compact ? 'text-[10px] leading-tight' : 'text-[13px]', isDone ? 'text-muted-foreground' : 'text-foreground')}>{t(task.title)}</span>
                        {compact ? null : <span className="block text-xs text-muted-foreground">{t(task.text)}</span>}
                      </span>
                      {isNext && !isDone ? (
                        <span className={cn('shrink-0 rounded-full bg-accent-blue/15 font-medium text-accent-blue-text', compact ? 'px-1.5 text-[8px]' : 'px-2 py-0.5 text-[11px]')}>{t('Up next')}</span>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateRows: isCollapsed ? '1fr' : '0fr', opacity: isCollapsed ? 1 : 0, transition: gridTransition }} inert={!isCollapsed} data-demo="success">
          <div className="min-h-0 overflow-hidden">
            <div className={cn('flex items-center justify-between gap-3', compact ? 'pt-2' : 'pt-4')}>
              <p className={cn('text-muted-foreground', compact ? 'text-[10px] leading-tight' : 'text-[13px]')}>{t('Your workspace is ready. Your team can start collaborating.')}</p>
              <button
                ref={dismissRef}
                type="button"
                data-demo="dismiss"
                onClick={() => {
                  focusRestore.current = true
                  setDismissed(true)
                }}
                className={cn('shrink-0 rounded-lg bg-foreground font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card', compact ? 'h-6 px-2 text-[10px]' : 'h-8 px-3.5 text-[13px]')}
              >
                {t('Dismiss')}
              </button>
            </div>
          </div>
        </div>
        <span role="status" className="sr-only">
          {announce}
        </span>
      </div>
    </div>
  )
}

export const script: ScriptFactory<OnboardingChecklistConfig> = (b, { variant, size }) => {
  const task = (n: number) => `[data-demo="task-${n}"]`
  const baseline = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.8] }),
      ...b.click(task(3), { moveDuration: 650 }),
      b.wait(450),
      ...b.click(task(4), { moveDuration: 500 }),
      b.wait(450),
      ...b.click(task(5), { moveDuration: 500 }),
      b.wait(baseline ? 500 : 1700),
    ]
  }
  if (baseline) {
    return [
      b.mark('To-do list'),
      b.caption('A plain list: no progress, no emphasis on what comes next'),
      b.pointer('mouse', { at: [0.8, 0.85] }),
      ...b.click(task(3), { moveDuration: 900 }),
      b.wait(700),
      ...b.click(task(4), { moveDuration: 600 }),
      b.wait(700),
      ...b.click(task(5), { moveDuration: 600 }),
      b.notice('Finishing looks exactly like not finishing', { target: task(5), placement: 'right', hold: 2400 }),
      b.wait(1600),
      b.caption(null),
    ]
  }
  return [
    b.mark('Progress'),
    b.caption('The card shows how far along the user is and what comes next'),
    b.pointer('mouse', { at: [0.8, 0.85] }),
    b.notice('Two of five done: the ring and the counter make progress visible', { target: '[data-demo="progress"]', placement: 'right', hold: 2400 }),
    b.wait(1500),
    b.mark('Complete a task'),
    b.caption('Completing a task draws its check and advances the progress'),
    ...b.click(task(3), { moveDuration: 900 }),
    b.notice('The check draws itself and the ring advances', { target: task(3), placement: 'right', hold: 2200 }),
    b.wait(1000),
    b.caption('The emphasis moves to the next suggested task'),
    ...b.click(task(4), { moveDuration: 700 }),
    b.wait(1000),
    b.mark('Almost there'),
    b.caption('With one step left the copy encourages the user to finish'),
    ...b.click(task(5), { moveDuration: 700 }),
    b.wait(1400),
    b.mark('Done'),
    b.caption('The list collapses into a calm success state that can be dismissed'),
    b.waitFor((root) => root.querySelector('[data-demo="card"]')?.getAttribute('data-state') === 'done', { timeout: 2000 }),
    b.wait(900),
    ...b.click('[data-demo="dismiss"]', { moveDuration: 700 }),
    b.wait(800),
    b.caption(null),
  ]
}
