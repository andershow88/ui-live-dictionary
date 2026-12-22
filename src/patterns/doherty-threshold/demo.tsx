import { cloneElement, useEffect, useRef, useState } from 'react'
import type { ReactElement } from 'react'
import { CheckIcon, ClockIcon, HourglassIcon, Loader2Icon, PlusIcon } from 'lucide-react'
import { useDemoApi, useDemoClock, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory, ScriptItem } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { DohertyConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ———————————————————— Data ———————————————————— */

export const RESPONSE_TIMES = [50, 100, 200, 400, 800, 1500, 3000] as const
type Feedback = 'none' | 'immediate' | 'spinner' | 'skeleton' | 'optimistic' | 'progress'

export const FEEDBACK_LABEL: Record<Feedback, string> = {
  none: 'No feedback',
  immediate: 'Immediate visual feedback',
  spinner: 'Loading spinner',
  skeleton: 'Skeleton loading',
  optimistic: 'Optimistic UI',
  progress: 'Progress indication',
}
const FEEDBACK_SHORT: Record<Feedback, string> = { none: 'None', immediate: 'Immediate', spinner: 'Spinner', skeleton: 'Skeleton', optimistic: 'Optimistic', progress: 'Progress' }
const FEEDBACKS = Object.keys(FEEDBACK_LABEL) as Feedback[]

const TITLES = ['Review roadmap', 'Update API docs', 'Prepare release notes', 'Fix login redirect', 'Schedule design review', 'Archive old sprints']
const INITIAL = ['Design system audit', 'Write changelog', 'Review pull requests']

const label = (ms: number) => (ms >= 1000 ? `${formatNumber(ms / 1000, { useGrouping: false })} s`.replace('1.5 s', '1.5 s') : `${ms} ms`)

/**
 * Rough, descriptive wording only. These are not thresholds measured in this app; see the notes in the documentation.
 */
export function describeResponse(ms: number) {
  if (ms <= 100) return 'Feels instantaneous'
  if (ms <= 400) return 'Responsive'
  if (ms <= 800) return 'Noticeable delay'
  if (ms <= 1500) return 'Sluggish without feedback'
  return 'Slow — feedback becomes essential'
}

/** Square-root scale so that 50 ms and 3 s fit on one track. */
const pos = (ms: number) => Math.sqrt(Math.min(ms, 3000) / 3000)

type Pending = { id: number; title: string; rt: number; fb: Feedback; speed: number }
type Task = { id: number; title: string; fresh: boolean }
type Log = { key: number; rt: number; fb: Feedback; repeats: number; speed: number }

/* ———————————————————— Rows ———————————————————— */

function RowShell({ children, className, compact, ...rest }: { children: React.ReactNode; className?: string; compact: boolean } & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionAlternative()
  useEffect(() => {
    if (reduced) return
    ref.current?.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }, [reduced])
  return (
    <div ref={ref} className={cn('flex items-center gap-2.5 rounded-lg bg-secondary/60 px-2.5 ring-1 ring-border', compact ? 'h-[28px] text-[11.5px]' : 'h-11 text-[13.5px] @max-[559px]/demo:h-9 [@container_demo_(max-height:440px)]:h-9', className)} {...rest}>
      {children}
    </div>
  )
}

function Check({ ok, compact }: { ok: boolean; compact: boolean }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full', compact ? 'size-3.5' : 'size-4.5', ok ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground')}>
      {ok ? <CheckIcon className={compact ? 'size-2.5' : 'size-3'} strokeWidth={3} /> : <ClockIcon className={compact ? 'size-2.5' : 'size-3'} />}
    </span>
  )
}

function ProgressBar({ rt }: { rt: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionAlternative()
  useEffect(() => {
    // Reduced motion: the bar advances in five discrete steps instead of sweeping continuously.
    ref.current?.animate([{ width: '0%' }, { width: '100%' }], { duration: rt, easing: reduced ? 'steps(5, jump-end)' : 'linear', fill: 'forwards' })
  }, [rt, reduced])
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div ref={ref} className="h-full w-0 rounded-full bg-accent-blue" />
    </div>
  )
}

function TimelineFill({ rt, running, done }: { rt: number; running: boolean; done: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionAlternative()
  useEffect(() => {
    const node = ref.current
    if (!node || !running || reduced) return
    const frames = Array.from({ length: 13 }, (_, i) => ({ width: `${pos((rt * i) / 12) * 100}%`, offset: i / 12 }))
    const animation = node.animate(frames, { duration: rt, easing: 'linear', fill: 'forwards' })
    return () => animation.cancel()
  }, [rt, running, reduced])
  // Reduced motion: no sweeping fill; the span up to the response time appears at once (lighter while waiting, solid when done).
  const width = reduced ? (running || done ? `${pos(rt) * 100}%` : 0) : running ? undefined : done ? `${pos(rt) * 100}%` : 0
  return <div ref={ref} className={cn('absolute inset-y-0 left-0 rounded-full', reduced && running ? 'bg-accent-blue/40' : 'bg-accent-blue/80')} style={{ width }} />
}

/* ———————————————————— Demo ———————————————————— */

export default function DohertyDemo({ config, mode, variant, size }: DemoProps<DohertyConfig>) {
  const clock = useDemoClock()
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const compact = size === 'card'
  const cfgKey = `${config.responseTime}|${config.feedback}`
  const [local, setLocal] = useState<{ key: string; rt?: number; fb?: Feedback }>({ key: cfgKey })
  const picked = local.key === cfgKey ? local : { key: cfgKey }
  const baseRt = picked.rt ?? Number(config.responseTime)
  const configuredFb = (picked.fb ?? config.feedback) as Feedback
  const fb: Feedback = variant === 'baseline' ? 'none' : configuredFb
  const rt = baseRt

  const [tasks, setTasks] = useState<Task[]>(() => INITIAL.map((title, i) => ({ id: -i - 1, title, fresh: false })))
  const [pending, setPending] = useState<Pending | null>(null)
  const [log, setLog] = useState<Log[]>([])
  const [lastDone, setLastDone] = useState<{ rt: number } | null>(null)
  const [repeats, setRepeats] = useState(0)
  const seq = useRef(0)
  const repeatRef = useRef(0)
  const pendingRef = useRef<Pending | null>(null)
  const logKey = useRef(0)

  useEffect(() => {
    if (mode === 'manual') setLocal({ key: cfgKey })
  }, [mode, cfgKey])

  useDemoApi({
    setRt: (ms: number) => setLocal((p) => ({ ...(p.key === cfgKey ? p : { key: cfgKey }), rt: ms })),
    setFeedback: (f: string) => setLocal((p) => ({ ...(p.key === cfgKey ? p : { key: cfgKey }), fb: f as Feedback })),
  })

  const add = () => {
    if (pendingRef.current) {
      repeatRef.current += 1
      setRepeats(repeatRef.current)
      return
    }
    const id = ++seq.current
    const next: Pending = { id, title: TITLES[(id - 1) % TITLES.length], rt, fb, speed: clock.speed }
    pendingRef.current = next
    repeatRef.current = 0
    setRepeats(0)
    setPending(next)
    setLastDone(null)
    timers.after(rt, () => {
      pendingRef.current = null
      setTasks((previous) => [{ id, title: next.title, fresh: true }, ...previous.map((t) => ({ ...t, fresh: false }))].slice(0, compact ? 3 : 5))
      setPending(null)
      setLastDone({ rt: next.rt })
      setLog((previous) => [...previous.slice(-5), { key: ++logKey.current, rt: next.rt, fb: next.fb, repeats: repeatRef.current, speed: next.speed }])
    })
  }

  const simulated = mode !== 'manual'
  const busy = !!pending
  const shownRows = compact ? 2 : 4

  /* pending row, per strategy */
  const pendingRow = pending ? (() => {
    const title = pending.title
    switch (pending.fb) {
      case 'spinner':
        return (
          <RowShell key={`p${pending.id}`} compact={compact} data-demo="pending-row" data-kind="spinner">
            {reduced ? (
              <HourglassIcon className={cn('shrink-0 text-accent-blue-text', compact ? 'size-3.5' : 'size-4')} />
            ) : (
              <Loader2Icon className={cn('shrink-0 animate-spin text-accent-blue-text', compact ? 'size-3.5' : 'size-4')} />
            )}
            <span className="truncate text-muted-foreground">{t('Adding “{title}”…', { title: t(title) })}</span>
          </RowShell>
        )
      case 'skeleton':
        return (
          <RowShell key={`p${pending.id}`} compact={compact} data-demo="pending-row" data-kind="skeleton" className={reduced ? undefined : 'animate-pulse'}>
            <span className={cn('shrink-0 rounded-full bg-muted-foreground/25', compact ? 'size-3.5' : 'size-4.5')} />
            <span className={cn('rounded bg-muted-foreground/25', compact ? 'h-2 w-24' : 'h-2.5 w-36')} />
            <span className={cn('ml-auto rounded bg-muted-foreground/15', compact ? 'h-2 w-8' : 'h-2.5 w-12')} />
          </RowShell>
        )
      case 'optimistic':
        return (
          <RowShell key={`p${pending.id}`} compact={compact} data-demo="pending-row" data-kind="optimistic">
            <Check ok={false} compact={compact} />
            <span className="truncate text-foreground/80">{t(title)}</span>
            <span className="ml-auto shrink-0 text-[11px] text-muted-foreground">{t('Saving…')}</span>
          </RowShell>
        )
      case 'progress':
        return (
          <RowShell key={`p${pending.id}`} compact={compact} data-demo="pending-row" data-kind="progress" className="flex-col items-stretch justify-center gap-1 py-1.5">
            <div className="flex items-center justify-between gap-2 text-muted-foreground">
              <span className="truncate">{t(reduced ? 'Adding “{title}”…' : 'Adding “{title}”', { title: t(title) })}</span>
            </div>
            <ProgressBar rt={pending.rt} />
          </RowShell>
        )
      default:
        return null
    }
  })() : null

  const rows = [pendingRow, ...tasks.map((task) => (
    <RowShell key={task.id} compact={compact} data-demo="task-row" className={cn(task.fresh && 'bg-success/10 ring-success/30')}>
      <Check ok compact={compact} />
      <span className="truncate">{t(task.title)}</span>
    </RowShell>
  ))].filter(Boolean).slice(0, shownRows + (pendingRow ? 1 : 0)).map((row, i) => {
    const el = row as ReactElement<{ className?: string }>
    return i >= 3 ? cloneElement(el, { className: cn(el.props.className, 'hidden @min-[700px]/demo:flex') }) : el
  })

  const immediate = pending?.fb === 'immediate'
  const statusLine = t('{time} · {strategy}', { time: label(rt), strategy: t(FEEDBACK_SHORT[fb]) })

  const chip = (active: boolean, onClick: () => void, text: string, testId: string) => (
    <button
      key={testId}
      type="button"
      data-demo={testId}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'h-6 shrink-0 rounded-md px-2 text-[11.5px] font-medium tabular-nums outline-none ring-1 transition-colors focus-visible:ring-2 focus-visible:ring-focus',
        active ? 'bg-accent-blue/10 text-foreground ring-accent-blue/60' : 'bg-card text-muted-foreground ring-border hover:text-foreground',
      )}
    >
      {text}
    </button>
  )

  return (
    <div className={cn('relative flex size-full gap-4 overflow-hidden', compact ? 'flex-col justify-center p-3' : 'flex-col p-5 @max-[559px]/demo:p-3 [@container_demo_(max-height:440px)]:p-3 @max-[559px]/demo:pb-10 [@container_demo_(max-height:440px)]:pb-10 @max-[559px]/demo:gap-2 [@container_demo_(max-height:440px)]:gap-2 @min-[700px]/demo:flex-row')}>
      <div className={cn('flex min-w-0 flex-1 flex-col', compact ? 'gap-2' : 'gap-3 @max-[559px]/demo:gap-2 [@container_demo_(max-height:440px)]:gap-2')}>
        {compact ? null : (
          <div className="hidden flex-col gap-2 @min-[700px]/demo:flex" data-demo="controls">
            <div className="flex items-center gap-1.5">
              <span className="w-[74px] shrink-0 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Response')}</span>
              <div className="flex flex-wrap gap-1">{RESPONSE_TIMES.map((ms) => chip(rt === ms, () => setLocal({ key: cfgKey, fb: picked.fb, rt: ms }), label(ms), `rt-${ms}`))}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-[74px] shrink-0 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Feedback')}</span>
              <div className="flex flex-wrap gap-1">{FEEDBACKS.map((f) => chip(configuredFb === f, () => setLocal({ key: cfgKey, rt: picked.rt, fb: f }), t(FEEDBACK_SHORT[f]), `fb-${f}`))}</div>
            </div>
          </div>
        )}
        {compact ? null : (
          <div className="flex items-center justify-between gap-2 @min-[700px]/demo:hidden">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{statusLine}</div>
            {simulated ? <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium ring-1 ring-warning/40">{t('Simulated pointer')}</span> : null}
          </div>
        )}

        {/* The application */}
        <div className={cn('flex flex-col rounded-xl bg-card ring-1 ring-border', compact ? 'gap-1.5 p-2.5' : 'gap-3 p-3.5 @max-[559px]/demo:gap-2 [@container_demo_(max-height:440px)]:gap-2 @max-[559px]/demo:p-2.5 [@container_demo_(max-height:440px)]:p-2.5')}>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className={cn('font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[15px]')}>{t('Project tasks')}</div>
              {compact ? <div className="text-[11px] text-muted-foreground tabular-nums">{statusLine}</div> : <div className="text-[12px] text-muted-foreground">{t('Roadmap Q1 · {count} tasks', { count: tasks.length })}</div>}
            </div>
            <button
              type="button"
              data-demo="action"
              onClick={add}
              data-state={busy ? 'pending' : 'idle'}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-neutral-900 font-medium text-white shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] dark:bg-white dark:text-neutral-900',
                reduced ? 'transition-none' : 'transition-[background-color,scale,opacity] duration-100',
                compact ? 'h-7 px-2.5 text-[11.5px]' : 'h-9 px-3.5 text-[13px]',
                immediate && (reduced ? 'bg-neutral-700 opacity-80 dark:bg-neutral-300' : 'scale-[0.97] bg-neutral-700 opacity-80 dark:bg-neutral-300'),
              )}
            >
              <PlusIcon className="size-3.5" />
              {immediate ? t('Adding…') : t('Add task')}
            </button>
          </div>
          <div data-demo="list" className={cn('flex flex-col', compact ? 'gap-1' : 'gap-1.5')}>
            {rows}
          </div>
        </div>
      </div>

      {compact ? null : (
        <div data-demo="results" className="flex min-h-0 w-full shrink-0 flex-col gap-2.5 @max-[559px]/demo:gap-1.5 [@container_demo_(max-height:440px)]:gap-1.5 rounded-xl bg-card p-3.5 @max-[559px]/demo:p-2.5 [@container_demo_(max-height:440px)]:p-2.5 ring-1 ring-border @min-[700px]/demo:w-[300px]">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Response timeline')}</div>
            {simulated ? <span className="hidden shrink-0 rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium ring-1 ring-warning/40 @min-[700px]/demo:inline">{t('Simulated pointer')}</span> : null}
          </div>

          <div data-demo="timeline">
            <div className="relative mt-3 mb-5 @max-[559px]/demo:mt-2 [@container_demo_(max-height:440px)]:mt-2 h-2.5 rounded-full bg-muted">
              <TimelineFill rt={pending?.rt ?? lastDone?.rt ?? rt} running={busy} done={!!lastDone} />
              {[100, 400].map((m) => (
                <div key={m} className="absolute -top-1.5 -bottom-1.5 w-px bg-foreground/40" style={{ left: `${pos(m) * 100}%` }}>
                  <span className="absolute top-[26px] -translate-x-1/2 text-[10px] whitespace-nowrap text-muted-foreground tabular-nums">{m === 100 ? t('0.1 s') : '≈400 ms'}</span>
                </div>
              ))}
              <div className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-card ring-2 ring-foreground" style={{ left: `${pos(rt) * 100}%` }} title={t('Configured response: {time}', { time: label(rt) })} />
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground"><span>{t('click')}</span><span>{t('3 s (square-root scale)')}</span></div>
          </div>

          <div className="hidden rounded-lg bg-secondary/60 px-2.5 py-1.5 ring-1 ring-border @min-[700px]/demo:block">
            <div className="text-[13px] font-semibold tabular-nums">{label(rt)} · {t(describeResponse(rt))}</div>
            <div className="text-[11px] leading-snug text-muted-foreground">
              {t('Descriptive wording only — not a measured threshold.')} {busy ? t('{strategy} is showing now.', { strategy: t(FEEDBACK_LABEL[fb]) }) : t('{strategy}.', { strategy: t(FEEDBACK_LABEL[fb]) })}
            </div>
          </div>

          <table className="hidden w-full border-collapse text-[11.5px] tabular-nums @min-[700px]/demo:table">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-1 pr-1 font-medium">{t('Response')}</th>
                <th className="py-1 pr-1 font-medium">{t('Feedback')}</th>
                <th className="py-1 text-right font-medium">{t('Re-clicks')}</th>
              </tr>
            </thead>
            <tbody>
              {log.length === 0 ? (
                <tr><td colSpan={3} className="py-2 text-center text-muted-foreground">{t('Click “Add task” to start.')}</td></tr>
              ) : (
                log.slice().reverse().slice(0, 4).map((l, i) => (
                  <tr key={l.key} className={cn('border-t border-border', i >= 2 && 'hidden @min-[700px]/demo:table-row')}>
                    <td className="py-1 pr-1">{label(l.rt)}{l.speed !== 1 ? <span className="text-muted-foreground"> ×{formatNumber(l.speed)}</span> : null}</td>
                    <td className="py-1 pr-1">{t(FEEDBACK_SHORT[l.fb])}</td>
                    <td className="py-1 text-right">{l.repeats}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {busy && repeats > 0 ? <div className="hidden text-[11px] @min-[700px]/demo:block text-muted-foreground">{t.n(repeats, '{count} repeat click ignored while waiting.', '{count} repeat clicks ignored while waiting.')}</div> : null}

          <div className="hidden text-[11px] leading-snug text-muted-foreground @min-[700px]/demo:block">
            {t('The ≈400 ms marker is the figure historically associated with Doherty and Thadani (1982), shown as a reference — not a hard boundary. Delays are simulated; at 1× speed they run in real time, and the playback speed scales them.')}
          </div>
          <div className="mt-auto border-t border-border pt-1.5 text-[10.5px] leading-snug text-muted-foreground">
            {t('Your impression of these delays is subjective; nothing here is a validated measurement.')}
          </div>
        </div>
      )}
    </div>
  )
}

/* ———————————————————— Automatic demonstration ———————————————————— */

const ACTION = '[data-demo="action"]'

export const script: ScriptFactory<DohertyConfig> = (b, { config, variant, size }) => {
  const setRt = (ms: number) => b.call(({ api }) => (api.setRt as (v: number) => void)(ms))
  const setFb = (f: string) => b.call(({ api }) => (api.setFeedback as (v: string) => void)(f))
  if (size === 'card') {
    const rt = Number(config.responseTime)
    return [b.pointer('mouse', { at: [0.85, 0.85] }), ...b.click(ACTION, { moveDuration: 600 }), b.wait(Math.min(rt, 2200) + 500)]
  }
  const items: ScriptItem[] = [
    b.pointer('mouse', { at: [0.15, 0.85] }),
    b.caption('Simulated pointer — the response times are simulated delays. Try it yourself in Manual mode.'),
  ]
  const sweep = [50, 400, 1500]
  sweep.forEach((ms, i) => {
    items.push(b.mark(`${label(ms)}`), setRt(ms), b.wait(200), ...b.click(ACTION, { moveDuration: i === 0 ? 800 : 450 }))
    if (ms === 400) items.push(b.notice('The ≈400 ms marker is a historical reference point, not a hard boundary', { target: '[data-demo="timeline"]', placement: 'top', hold: 2600 }))
    if (ms === 1500) items.push(b.notice(variant === 'baseline' || config.feedback === 'none' ? 'Same delay, but nothing on screen shows that the action was received' : 'Same delay, but the feedback shows that the interface has understood the action', { target: '[data-demo="list"]', placement: 'bottom', hold: 2400 }))
    items.push(b.wait(ms + 450))
  })
  const alt = config.feedback === 'none' ? 'skeleton' : 'none'
  items.push(
    b.mark(alt === 'none' ? 'Without feedback' : 'With feedback'),
    b.caption(alt === 'none' ? 'The same 1.5 s delay with no feedback at all' : 'The same 1.5 s delay with skeleton feedback'),
    setFb(alt),
    b.wait(200),
    ...b.click(ACTION, { moveDuration: 450 }),
    b.wait(700),
    ...b.click(ACTION, { moveDuration: 150 }),
    b.wait(1000),
    b.caption(null),
  )
  return items
}
