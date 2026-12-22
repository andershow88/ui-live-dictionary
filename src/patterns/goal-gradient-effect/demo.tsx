import { useState } from 'react'
import { CheckIcon, CircleIcon, RotateCcwIcon } from 'lucide-react'
import { useDemoApi } from '@/engine'
import type { ScriptFactory, ScriptItem } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { GoalGradientConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const PRIOR = ['Create your account', 'Verify your email', 'Choose a workspace name']
const TASKS = [
  'Add a profile photo',
  'Connect your calendar',
  'Invite a teammate',
  'Create your first project',
  'Set notification preferences',
  'Choose a theme',
  'Import your contacts',
  'Turn on two-step verification',
]

type PanelProps = {
  title: string
  note: string
  steps: string[]
  done: number
  compact: boolean
  nearGoal: boolean
  demo: string
  showBar: boolean
}

function Panel({ title, note, steps, done, compact, nearGoal, demo, showBar }: PanelProps) {
  const total = steps.length
  const left = total - done
  const near = nearGoal && left > 0 && left <= 2
  const complete = left === 0
  const pct = (done / total) * 100
  return (
    <section data-demo={demo} aria-label={title} className={cn('flex min-w-0 flex-col rounded-xl border bg-card', compact ? 'p-2.5' : 'p-4 @max-[559px]/demo:p-3', near ? 'border-accent-blue/60' : 'border-border')}>
      <div className="flex items-baseline justify-between gap-2">
        <div className={cn('font-semibold', compact ? 'text-[11.5px]' : 'text-[13.5px]')}>{title}</div>
        {showBar ? (
          <span data-demo={`${demo}-count`} className={cn('shrink-0 font-semibold whitespace-nowrap tabular-nums', compact ? 'text-[11px]' : 'text-[13px]', near || complete ? 'text-accent-blue-text' : 'text-foreground')}>
            {t('{done} of {total}', { done, total })}
          </span>
        ) : null}
      </div>
      {!compact ? <p className="mt-0.5 text-[12px] text-muted-foreground @max-[559px]/demo:hidden">{note}</p> : null}
      {showBar ? (
        <>
          <div
            role="progressbar"
            aria-label={t('{title} progress', { title })}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
            aria-valuetext={t('{done} of {total} steps done', { done, total })}
            className={cn('mt-2 overflow-hidden rounded-full bg-muted', near ? (compact ? 'h-2.5' : 'h-3.5') : compact ? 'h-1.5' : 'h-2.5', 'transition-[height] duration-200')}
          >
            <div className={cn('h-full rounded-full transition-[width,background-color] duration-300', near || complete ? 'bg-accent-blue' : 'bg-foreground/55')} style={{ width: `${pct}%` }} />
          </div>
          <div className={cn('mt-1 tabular-nums', compact ? 'text-[10.5px]' : 'text-[12px]', near ? 'font-semibold text-accent-blue-text' : 'text-muted-foreground')}>
            {complete ? t('All done') : near ? t.n(left, 'Almost there: {count} step to go', 'Almost there: {count} steps to go') : t.n(left, '{count} step to go', '{count} steps to go')}
          </div>
        </>
      ) : (
        <div className={cn('mt-1 text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[12px]')}>{t('No progress shown.')}</div>
      )}
      {!compact ? (
        <ul className="mt-3 flex flex-col gap-1 @max-[559px]/demo:mt-2">
          {steps.map((step, i) => (
            <li key={step} className={cn('flex items-center gap-2 text-[12.5px]', i < done ? 'text-muted-foreground' : 'text-foreground')}>
              {i < done ? <CheckIcon className="size-3.5 shrink-0 text-success" aria-label={t('Done')} /> : <CircleIcon className="size-3.5 shrink-0 text-muted-foreground/70" aria-label={t('To do')} />}
              <span className={cn(i < done && 'line-through decoration-muted-foreground/50')}>{t(step)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

export default function GoalGradientDemo({ config, variant, size }: DemoProps<GoalGradientConfig>) {
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const tasks = TASKS.slice(0, config.steps)
  const prior = PRIOR.slice(0, config.priorDone)
  const [advanced, setAdvanced] = useState(0)
  const [announce, setAnnounce] = useState('')
  const taken = Math.min(advanced, tasks.length)
  const finished = taken >= tasks.length

  const advance = () => {
    if (finished) return
    setAdvanced(taken + 1)
    setAnnounce(t('Step done: {step}', { step: t(tasks[taken]) }))
  }
  const reset = () => {
    setAdvanced(0)
    setAnnounce(t('Progress reset'))
  }

  useDemoApi({ advance, reset })

  return (
    <div className={cn('relative flex size-full flex-col overflow-hidden', compact ? 'justify-center gap-2 p-3' : 'justify-center gap-4 px-5 pt-5 pb-12 @max-[559px]/demo:gap-2 @max-[559px]/demo:px-3 @max-[559px]/demo:pt-3')}>
      <div className={cn('grid gap-3', baseline ? 'grid-cols-1' : 'grid-cols-2', compact && 'gap-2')}>
        {baseline ? (
          <Panel title={t('Profile setup')} note={t('A checklist with no progress indication.')} steps={tasks} done={taken} compact={compact} nearGoal={false} demo="panel-plain" showBar={false} />
        ) : (
          <>
            <Panel title={compact ? t('From zero') : t('Starts at zero')} note={t('Counts only the {count} steps still ahead.', { count: tasks.length })} steps={tasks} done={taken} compact={compact} nearGoal={config.nearGoal} demo="panel-zero" showBar />
            <Panel title={compact ? t('With prior') : t('Shows prior progress')} note={t.n(prior.length, 'Also counts the {count} step already done.', 'Also counts the {count} steps already done.')} steps={[...prior, ...tasks]} done={prior.length + taken} compact={compact} nearGoal={config.nearGoal} demo="panel-prior" showBar />
          </>
        )}
      </div>
      <div className="flex items-center justify-between gap-3">
        {!compact ? (
          <p className="max-w-[420px] text-[12px] leading-snug text-muted-foreground">
            {t('The prior steps were really completed. Counting them is honest; adding invented steps just to look further along would not be.')}
          </p>
        ) : (
          <span />
        )}
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" data-demo="reset" onClick={reset} className={cn('inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-7 text-[11px]' : 'h-9 text-[12.5px]')}>
            <RotateCcwIcon className="size-3.5" aria-hidden />
            {t('Reset')}
          </button>
          <button
            type="button"
            data-demo="advance"
            disabled={finished}
            onClick={advance}
            className={cn('inline-flex items-center rounded-lg bg-accent-blue-solid px-3 font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] disabled:opacity-60', compact ? 'h-7 text-[11px]' : 'h-9 text-[12.5px]')}
          >
            {finished ? t('Setup complete') : t('Complete next step')}
          </button>
        </div>
      </div>
      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
    </div>
  )
}

const ADVANCE = '[data-demo="advance"]'

export const script: ScriptFactory<GoalGradientConfig> = (b, { config, variant, size }) => {
  const clicks = Math.min(config.steps, size === 'card' ? 4 : 8)
  const tap = () => b.call(({ api }) => (api.advance as () => void)(), { duration: 0 })
  if (size === 'card') {
    const items: ScriptItem[] = [b.pointer('mouse', { at: [0.7, 0.9] }), b.moveTo(ADVANCE, { duration: 500 })]
    for (let i = 0; i < clicks; i++) items.push(tap(), b.wait(450))
    items.push(b.wait(500))
    return items
  }
  const items: ScriptItem[] = [
    b.mark(variant === 'baseline' ? 'No progress shown' : 'Two displays'),
    b.caption(variant === 'baseline' ? 'A checklist without any progress indication' : 'Both panels track the same real work'),
    b.pointer('mouse', { at: [0.8, 0.9] }),
    b.moveTo(ADVANCE, { duration: 800 }),
  ]
  for (let i = 0; i < clicks; i++) {
    const last = i === clicks - 1
    items.push(...b.click(undefined, { pressDuration: 90 }), b.wait(last ? 300 : 520))
    if (variant === 'enhanced' && i === 0)
      items.push(b.notice(config.priorDone > 0 ? 'Same first step, different starting point: the second display already counts the earlier steps' : 'Without earlier steps, both displays start at zero', { target: '[data-demo="panel-prior-count"]', placement: 'top', hold: 2300 }))
    if (variant === 'enhanced' && config.nearGoal && i === clicks - 3) items.push(b.caption('Near the goal the remaining steps stand out more'))
  }
  items.push(
    ...(variant === 'enhanced' ? [b.notice('Only real, completed steps are counted: no padding with invented steps', { target: '[data-demo="panel-prior"]', placement: 'top', hold: 2200 })] : []),
    b.wait(1500),
    b.hidePointer(),
    b.caption(null),
  )
  return items
}
