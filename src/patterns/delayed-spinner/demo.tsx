import { useEffect, useRef, useState } from 'react'
import { CircleCheckIcon, LoaderCircleIcon } from 'lucide-react'
import { useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { DelayedSpinnerConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Key = 'fast' | 'medium' | 'slow'
const REQUESTS: Array<{ key: Key; label: string; short: string; ms: number; title: string; detail: string }> = [
  { key: 'fast', label: 'Fast', short: '150 ms', ms: 150, title: 'Profile loaded', detail: 'Mara Lindqvist · Product Designer' },
  { key: 'medium', label: 'Medium', short: '700 ms', ms: 700, title: 'Report ready', detail: 'Q4 revenue summary · 12 pages' },
  { key: 'slow', label: 'Slow', short: '2.5 s', ms: 2500, title: 'Export complete', detail: 'customers.csv · 2.4 MB' },
]
const SCALE = 3000

type Run = { key: Key; duration: number; shownAt: number | null; hiddenAt: number | null; id: number }

function RequestBar({ run, left, width, reduced }: { run: Run; left: number; width: number; reduced: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    ref.current?.animate(reduced ? [{ opacity: 0.3 }, { opacity: 1 }] : [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: reduced ? 120 : run.duration, easing: 'linear' })
  }, [run.id, run.duration, reduced])
  return <span ref={ref} data-demo="request-bar" className="absolute top-[3px] h-2 origin-left rounded-full bg-muted-foreground/45" style={{ left: `${left}%`, width: `${width}%` }} />
}

export default function DelayedSpinnerDemo({ config, variant, size }: DemoProps<DelayedSpinnerConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const cfg = useLatest(config)
  const [spinner, setSpinner] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Key | null>(null)
  const [runs, setRuns] = useState<Partial<Record<Key, Run>>>({})
  const runId = useRef(0)

  const patch = (key: Key, change: Partial<Run>) => setRuns((current) => ({ ...current, [key]: { ...current[key]!, ...change } }))

  const start = (key: Key) => {
    if (loading) return
    const request = REQUESTS.find((r) => r.key === key)!
    const d = request.ms
    const { delay, minDisplay } = cfg.current
    const id = ++runId.current
    setLoading(true)
    setResult(null)
    setSpinner(false)
    setRuns((current) => ({ ...current, [key]: { key, duration: d, shownAt: null, hiddenAt: null, id } }))
    const finish = () => {
      setSpinner(false)
      setLoading(false)
      setResult(key)
    }
    if (!enhanced) {
      // Baseline: the indicator appears immediately and disappears with the response.
      setSpinner(true)
      patch(key, { shownAt: 0 })
      timers.after(d, () => {
        patch(key, { hiddenAt: d })
        finish()
      })
      return
    }
    if (d <= delay) {
      timers.after(d, finish)
      return
    }
    timers.after(delay, () => {
      setSpinner(true)
      patch(key, { shownAt: delay })
    })
    const hideAt = Math.max(d, delay + minDisplay)
    timers.after(hideAt, () => {
      patch(key, { hiddenAt: hideAt })
      finish()
    })
  }

  const shownResult = REQUESTS.find((r) => r.key === result)
  const T = enhanced ? config.delay : 0
  const M = enhanced ? config.minDisplay : 0

  const buttons = (
    <div className={cn('flex', compact ? 'gap-1' : 'gap-2')} role="group" aria-label={t('Simulated requests')}>
      {REQUESTS.map((r) => (
        <button
          key={r.key}
          type="button"
          data-demo={`req-${r.key}`}
          aria-disabled={loading || undefined}
          onClick={() => start(r.key)}
          className={cn('flex-1 rounded-lg border border-border bg-background text-center font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus aria-disabled:opacity-60', compact ? 'h-6 text-[9px]' : 'h-10 text-[12px] leading-4')}
        >
          {compact ? (
            t(r.short)
          ) : (
            <>
              <span className="block">{t(r.label)}</span>
              <span className="block text-[11px] font-normal text-muted-foreground">{t(r.short)}</span>
            </>
          )}
        </button>
      ))}
    </div>
  )

  const resultArea = (
    <div aria-busy={loading} data-demo="result" className={cn('flex items-center justify-center rounded-xl border border-dashed border-border bg-background/60', compact ? 'h-[58px]' : 'h-[112px]')}>
      {/* One live region that is always present, so a change of its text is announced. */}
      <div role="status" className="sr-only">
        {spinner ? t('Loading…') : shownResult ? `${t(shownResult.title)}. ${t(shownResult.detail)}` : ''}
      </div>
      {spinner ? (
        <div data-demo="spinner" className={cn('flex items-center gap-2 text-muted-foreground', compact ? 'text-[9px]' : 'text-[13px]')}>
          <LoaderCircleIcon className={cn('animate-spin', compact ? 'size-3.5' : 'size-5')} />
          {t('Loading…')}
        </div>
      ) : shownResult ? (
        <div className="flex items-center gap-2.5 px-3" data-demo="content">
          <CircleCheckIcon className={cn('shrink-0 text-success', compact ? 'size-4' : 'size-6')} />
          <div className="min-w-0">
            <div className={cn('truncate font-semibold tracking-tight', compact ? 'text-[10px] leading-3' : 'text-[14px] leading-5')}>{t(shownResult.title)}</div>
            <div className={cn('truncate text-muted-foreground', compact ? 'text-[8px] leading-3' : 'text-[12px] leading-4')}>{t(shownResult.detail)}</div>
          </div>
        </div>
      ) : (
        <span className={cn('text-muted-foreground', compact ? 'text-[9px]' : 'text-[12.5px]')} data-demo="placeholder">{loading ? '' : t('Choose a request')}</span>
      )}
    </div>
  )

  const pct = (ms: number) => (ms / SCALE) * 100
  const timeline = (
    <div data-demo="timeline" role="img" aria-label={enhanced ? t('Timeline: the indicator appears after {delay} ms and stays at least {min} ms', { delay: config.delay, min: config.minDisplay }) : t('Timeline: the indicator appears immediately')} className={cn('rounded-xl border border-border bg-card', compact ? 'p-1.5' : 'px-3 pt-6 pb-3')}>
      <div className={cn('relative', compact ? 'ml-7' : 'ml-[74px]')}>
        {/* threshold marker */}
        {enhanced ? (
          <>
            <span className="absolute top-0 bottom-0 w-px border-l border-dashed border-accent-blue" style={{ left: `${pct(T)}%` }} data-demo="threshold" />
            {!compact ? <span className="absolute -top-0.5 -translate-x-1/2 -translate-y-full text-[10px] whitespace-nowrap text-accent-blue-text" style={{ left: `${pct(T)}%` }}>{t('delay {ms} ms', { ms: T })}</span> : null}
          </>
        ) : null}
        <div className={cn('flex flex-col', compact ? 'gap-0.5' : 'gap-1.5')}>
          {REQUESTS.map((r) => {
            const run = runs[r.key]
            const hidden = run?.hiddenAt ?? null
            const shown = run?.shownAt ?? null
            return (
              <div key={r.key} className={cn('relative', compact ? 'h-3.5' : 'h-[22px]')} data-run={r.key}>
                <span className={cn('absolute right-full mr-2 text-right whitespace-nowrap text-muted-foreground', compact ? 'top-0 -mr-0 w-6 pr-1 text-[8px] leading-3.5' : 'top-0 text-[11px] leading-[22px]')}>{compact ? t(r.short).replace(' ', '') : t('{label} · {duration}', { label: t(r.label), duration: t(r.short) })}</span>
                <span className={cn('absolute inset-x-0 rounded-full bg-muted/70', compact ? 'top-[5px] h-[3px]' : 'top-[9px] h-[3px]')} />
                {run ? <RequestBar run={run} left={0} width={pct(run.duration)} reduced={reduced} /> : null}
                {shown !== null && run ? (
                  <span
                    data-demo="spinner-window"
                    className="absolute h-2 rounded-full bg-accent-blue"
                    style={{ top: compact ? 3 : 3, left: `${pct(shown)}%`, width: `${pct((hidden ?? shown) - shown)}%` }}
                  />
                ) : null}
                {run && enhanced && shown === null && hidden === null && run.duration <= T ? (
                  <span className={cn('absolute text-muted-foreground', compact ? 'top-0 text-[7px] leading-3.5' : 'top-0 text-[10px] leading-[22px]')} style={{ left: `${pct(run.duration) + 1.5}%` }}>{t('no indicator')}</span>
                ) : null}
              </div>
            )
          })}
        </div>
        <div className={cn('relative flex justify-between text-muted-foreground', compact ? 'mt-0.5 text-[7px]' : 'mt-1.5 text-[10px]')} aria-hidden>
          {['0', '1 s', '2 s', '3 s'].map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>
      {!compact ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-muted-foreground/45" />{t('Request in flight')}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-accent-blue" />{enhanced && M > 0 ? t('Indicator visible (min {ms} ms)', { ms: M }) : t('Indicator visible')}</span>
        </div>
      ) : null}
    </div>
  )

  return (
    <div data-demo="root" className={cn('@container relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-2.5' : 'p-6')}>
      <div className={cn('flex w-full flex-col', compact ? 'max-w-[300px] gap-1.5' : 'max-w-[560px] gap-3.5')}>
        <div className="flex flex-col gap-2">
          {!compact ? <h2 className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Simulated requests')}</h2> : null}
          {buttons}
        </div>
        {resultArea}
        {timeline}
      </div>
    </div>
  )
}

export const script: ScriptFactory<DelayedSpinnerConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  const wait = (ms: number) => b.wait(ms)
  const medium = Math.max(700, config.delay + config.minDisplay)
  const slow = Math.max(2500, config.delay + config.minDisplay)
  if (size === 'card') {
    return [b.pointer('mouse', { at: [0.9, 0.9] }), ...b.click('[data-demo="req-fast"]', { moveDuration: 500 }), wait(500), ...b.click('[data-demo="req-medium"]', { moveDuration: 350 }), wait(medium + 600)]
  }
  return [
    b.mark('Fast'),
    b.caption('A fast request: 150 ms'),
    b.pointer('mouse', { at: [0.9, 0.2] }),
    ...b.click('[data-demo="req-fast"]', { moveDuration: 700 }),
    wait(350),
    b.notice(baseline ? 'The spinner flashes for a fraction of a second: a flicker, not feedback' : config.delay >= REQUESTS[0].ms ? 'The response arrives before the delay: no indicator at all' : 'The delay is over before the response: the indicator appears even here', { target: '[data-demo="result"]', placement: 'bottom', hold: 1500 }),
    wait(1500),
    b.mark('Medium'),
    b.caption('A medium request: 700 ms'),
    ...b.click('[data-demo="req-medium"]', { moveDuration: 500 }),
    wait(medium + 400),
    b.notice(baseline ? 'The indicator spans the whole wait, however short' : config.delay >= REQUESTS[1].ms ? 'Still faster than the delay: no indicator here either' : config.delay + config.minDisplay > REQUESTS[1].ms ? 'Once shown, the indicator stays for the minimum time so it does not blink' : config.minDisplay > 0 ? 'The response takes longer than the minimum time: the indicator leaves with it' : 'Without a minimum time, the indicator leaves the moment the response arrives', { target: '[data-demo="timeline"]', placement: 'top', hold: 2000 }),
    wait(1500),
    b.mark('Slow'),
    b.caption('A slow request: 2.5 s'),
    ...b.click('[data-demo="req-slow"]', { moveDuration: 500 }),
    wait(slow + 500),
    b.hidePointer(),
    b.caption(null),
  ]
}
