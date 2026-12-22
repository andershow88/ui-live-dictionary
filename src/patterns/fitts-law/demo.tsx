import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { RotateCcwIcon } from 'lucide-react'
import { isSimulatedPointer, layoutPoint, useDemoApi, useDemoClock, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory, ScriptItem } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { FittsConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ———————————————————— Model helpers ———————————————————— */

/** Shannon formulation (MacKenzie, 1992): ID = log₂(D / W + 1), in bits. */
export function indexOfDifficulty(distance: number, width: number) {
  return Math.log2(distance / width + 1)
}

/** Ordinary least-squares line y = a + b·x. Returns null when x has (almost) no spread. */
export function fitLine(points: Array<{ x: number; y: number }>) {
  if (points.length < 2) return null
  const n = points.length
  const mx = points.reduce((s, p) => s + p.x, 0) / n
  const my = points.reduce((s, p) => s + p.y, 0) / n
  const sxx = points.reduce((s, p) => s + (p.x - mx) ** 2, 0)
  if (sxx < 0.05) return null
  const sxy = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0)
  const b = sxy / sxx
  return { a: my - b * mx, b }
}

type Cond = { w: number; d: number; n: number; label?: string }
type Trial = { mt: number; hit: boolean }
type Mark = { x: number; y: number; hit: boolean }
type Source = 'human' | 'simulated'
type RunState = { condKey: string; phase: 'ready' | 'running' | 'done'; side: 'a' | 'b'; trials: Trial[]; marks: Mark[]; source: Source; last: number }
type Run = { key: number; w: number; d: number; n: number; id: number; meanMt: number; errPct: number; tp: number; source: Source; label?: string }

const MATRIX: Array<Omit<Cond, 'n'>> = [
  { w: 64, d: 110, label: 'Large · near' },
  { w: 64, d: 320, label: 'Large · far' },
  { w: 14, d: 110, label: 'Small · near' },
  { w: 14, d: 320, label: 'Small · far' },
]

const MAX_D = 400
const degrade = (c: { w: number; d: number }) => ({ w: Math.max(8, Math.round(c.w / 3)), d: Math.min(MAX_D, Math.round(c.d * 1.5)) })
const harder = (c: { w: number; d: number }) => ({ w: Math.max(8, Math.round(c.w / 4)), d: Math.min(MAX_D, Math.round(c.d * 1.8)) })

/** Constants of the *simulated* pointer only (illustrative; not empirical values). */
const SIM_A = 120
const SIM_B = 160

const initialRun = (condKey: string): RunState => ({ condKey, phase: 'ready', side: 'b', trials: [], marks: [], source: 'human', last: 0 })

/**
 * Fixed digits as toFixed, with the decimal separator of the language (no grouping, as toFixed). Rounded by toFixed
 * first: Intl would round 3.525 (1 + 101 / 40) up where toFixed gives 3.52.
 */
const fmt = (value: number, digits = 0) => (digits === 0 || !Number.isFinite(value) ? value.toFixed(digits) : formatNumber(Number(value.toFixed(digits)), { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false }))

/* ———————————————————— Result plot ———————————————————— */

function ScatterPlot({ runs, simulated }: { runs: Run[]; simulated: boolean }) {
  const W = 264
  const H = 132
  const pad = { l: 34, r: 10, t: 8, b: 24 }
  const maxX = Math.max(5, Math.ceil(Math.max(0, ...runs.map((r) => r.id)) + 0.5))
  const maxY = Math.max(1000, Math.ceil(Math.max(0, ...runs.map((r) => r.meanMt)) / 250) * 250)
  const sx = (x: number) => pad.l + (x / maxX) * (W - pad.l - pad.r)
  const sy = (y: number) => H - pad.b - (y / maxY) * (H - pad.t - pad.b)
  const fit = fitLine(runs.map((r) => ({ x: r.id, y: r.meanMt })))
  const yTicks = [0, maxY / 2, maxY]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full text-muted-foreground" role="img" aria-label={t('Scatter plot of mean movement time against index of difficulty')}>
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={sy(t)} y2={sy(t)} stroke="var(--border)" strokeWidth="1" />
          <text x={pad.l - 5} y={sy(t) + 3} textAnchor="end" fontSize="9" fill="currentColor">{fmt(t)}</text>
        </g>
      ))}
      {Array.from({ length: maxX + 1 }, (_, i) => (
        <text key={i} x={sx(i)} y={H - pad.b + 11} textAnchor="middle" fontSize="9" fill="currentColor">{i}</text>
      ))}
      <text x={(pad.l + W - pad.r) / 2} y={H - 2} textAnchor="middle" fontSize="9" fill="currentColor">{t('Index of difficulty (bits)')}</text>
      <text x={8} y={(pad.t + H - pad.b) / 2} textAnchor="middle" fontSize="9" fill="currentColor" transform={`rotate(-90 8 ${(pad.t + H - pad.b) / 2})`}>{t('Mean MT (ms)')}</text>
      {fit ? (
        <line x1={sx(0)} y1={sy(Math.max(0, fit.a))} x2={sx(maxX)} y2={sy(Math.min(maxY, fit.a + fit.b * maxX))} stroke="var(--chart-1)" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.7" />
      ) : null}
      {runs.map((r) => (
        <circle key={r.key} cx={sx(r.id)} cy={sy(r.meanMt)} r="4" fill={simulated ? 'transparent' : 'var(--chart-1)'} stroke="var(--chart-1)" strokeWidth="1.8" />
      ))}
    </svg>
  )
}

/* ———————————————————— Demo ———————————————————— */

export default function FittsDemo({ config, mode, variant, size }: DemoProps<FittsConfig>) {
  const clock = useDemoClock()
  const reduced = useReducedMotionAlternative()
  const compact = size === 'card'
  const arenaRef = useRef<HTMLDivElement>(null)
  const [arenaW, setArenaW] = useState(0)
  const [override, setOverride] = useState<Cond | null>(null)
  const [planIndex, setPlanIndex] = useState(0)
  const [runs, setRuns] = useState<Run[]>([])
  const runKey = useRef(0)

  const matrix = config.protocol === 'matrix'
  const plan = useMemo<Cond[]>(
    () => (matrix ? MATRIX.map((m) => ({ ...m, n: config.trials })) : [{ w: config.targetWidth, d: config.distance, n: config.trials }]),
    [matrix, config.targetWidth, config.distance, config.trials],
  )
  const planStep = Math.min(planIndex, plan.length - 1)
  const raw = override ?? plan[planStep]
  const cond: Cond = variant === 'baseline' && !override ? { ...raw, ...degrade(raw) } : raw
  const dEff = arenaW > 0 ? Math.max(cond.w + 12, Math.min(cond.d, arenaW - cond.w - 28)) : cond.d
  const clamped = Math.abs(dEff - cond.d) > 0.5
  const idBits = indexOfDifficulty(dEff, cond.w)
  const condKey = `${cond.w}|${cond.d}|${cond.n}|${planStep}`

  const [run, setRun] = useState<RunState>(() => initialRun(condKey))
  const current = run.condKey === condKey ? run : initialRun(condKey)
  const latest = useLatest({ current, cond, dEff, idBits, planStep, plan, matrix })

  useEffect(() => {
    const node = arenaRef.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setArenaW(node.clientWidth))
    observer.observe(node)
    setArenaW(node.clientWidth)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (mode === 'manual') setOverride(null)
  }, [mode])

  useDemoApi({
    setCondition: (w: number, d: number, n: number) => setOverride({ w, d, n }),
    clearCondition: () => setOverride(null),
  })

  const simulatedView = mode !== 'manual'
  const shownSource: Source = simulatedView ? 'simulated' : 'human'
  const shownRuns = runs.filter((r) => r.source === shownSource).slice(-6)

  const onArenaPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    const arena = arenaRef.current
    if (!arena) return
    const sim = isSimulatedPointer(event)
    const now = sim ? clock.time : performance.now()
    const { current: cur, cond: c, dEff: d, idBits: id, planStep: step, plan: p, matrix: isMatrix } = latest.current
    const inside = (side: 'a' | 'b') => {
      const rect = arena.querySelector(`[data-demo="target-${side}"]`)?.getBoundingClientRect()
      return !!rect && event.clientX >= rect.left && event.clientX <= rect.right
    }
    if (cur.phase !== 'running') {
      if (!inside('a')) return
      setRun({ condKey, phase: 'running', side: 'b', trials: [], marks: [], source: sim ? 'simulated' : 'human', last: now })
      return
    }
    if (cur.source !== (sim ? 'simulated' : 'human')) return
    const hit = inside(cur.side)
    const trials = [...cur.trials, { mt: now - cur.last, hit }]
    const marks = [...cur.marks, { ...layoutPoint(event, arena), hit }]
    if (trials.length < c.n) {
      setRun({ ...cur, trials, marks, side: cur.side === 'a' ? 'b' : 'a', last: now })
      return
    }
    const meanMt = trials.reduce((s, t) => s + t.mt, 0) / trials.length
    const misses = trials.filter((t) => !t.hit).length
    setRuns((previous) => [
      ...previous.slice(-11),
      { key: ++runKey.current, w: c.w, d: Math.round(d), n: c.n, id, meanMt, errPct: (misses / trials.length) * 100, tp: id / (meanMt / 1000), source: cur.source, label: c.label },
    ])
    if (isMatrix && !override && step < p.length - 1) {
      setPlanIndex(step + 1)
      return
    }
    setRun({ ...cur, trials, marks, phase: 'done', last: now })
  }

  const restart = () => {
    setPlanIndex(0)
    setRun(initialRun(condKey))
  }

  const resetRuns = () => {
    setRuns((previous) => previous.filter((r) => r.source !== shownSource))
    restart()
  }

  /* ——— derived display values ——— */
  const trialNo = Math.min(current.trials.length + (current.phase === 'running' ? 1 : 0), cond.n)
  const lastMean = current.trials.length ? current.trials.reduce((s, t) => s + t.mt, 0) / current.trials.length : 0
  const status =
    current.phase === 'ready'
      ? matrix && !override
        ? t('Condition {step} of {total} · click the blue bar to start', { step: planStep + 1, total: plan.length })
        : t('Ready · click the blue bar to start')
      : current.phase === 'running'
        ? matrix && !override
          ? t('Condition {step}/{total} · Trial {trial} of {trials}', { step: planStep + 1, total: plan.length, trial: trialNo, trials: cond.n })
          : t('Trial {trial} of {trials}', { trial: trialNo, trials: cond.n })
        : t('Run complete · click the blue bar to run again')
  const center = arenaW / 2
  const ax = center - dEff / 2
  const bx = center + dEff / 2
  const fit = fitLine(shownRuns.map((r) => ({ x: r.id, y: r.meanMt })))

  const bar = (side: 'a' | 'b', x: number) => {
    const active = side === current.side && current.phase === 'running'
    const start = side === 'a' && current.phase !== 'running'
    return (
      <div
        data-demo={`target-${side}`}
        data-active={active || start ? 'true' : 'false'}
        className={cn(
          reduced ? 'transition-none' : 'transition-[background-color,box-shadow] duration-100',
          'absolute top-0 h-full',
          active || start ? 'bg-accent-blue shadow-[0_0_0_4px_color-mix(in_oklch,var(--accent-blue)_18%,transparent)]' : 'bg-muted-foreground/25',
        )}
        style={{ left: x - cond.w / 2, width: cond.w }}
      />
    )
  }

  return (
    <div className={cn('relative flex size-full gap-4 overflow-hidden', compact ? 'flex-col justify-center p-3' : 'flex-col p-5 @max-[699px]/demo:gap-2 @max-[699px]/demo:p-3 @min-[700px]/demo:flex-row')}>
      {/* Task column */}
      <div className={cn('flex min-w-0 flex-1 flex-col', compact ? 'gap-1.5' : 'gap-3 @max-[699px]/demo:gap-1.5')}>
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            {compact ? null : <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase @max-[699px]/demo:hidden">{t('Reciprocal tapping task')}</div>}
            <div data-demo="status" className={cn('truncate text-muted-foreground tabular-nums', compact ? 'text-[11px]' : 'mt-0.5 text-[13px]')}>
              {compact && current.phase === 'done' ? t('Mean {mean} ms · {misses} miss', { mean: fmt(lastMean), misses: current.trials.filter((trial) => !trial.hit).length }) : status}
            </div>
          </div>
          {simulatedView && !compact ? <span className="shrink-0 rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-foreground ring-1 ring-warning/40">{t('Simulated pointer')}</span> : null}
        </div>

        <div
          ref={arenaRef}
          data-demo="arena"
          onPointerDown={onArenaPointerDown}
          className={cn('relative w-full cursor-crosshair touch-none overflow-hidden rounded-xl bg-card ring-1 ring-border select-none', compact ? 'h-[78px]' : 'h-[96px] @max-[699px]/demo:h-[64px] @min-[700px]/demo:h-[150px]')}
        >
          {arenaW > 0 ? (
            <>
              {bar('a', ax)}
              {bar('b', bx)}
              {current.phase === 'ready' && !compact ? (
                <span className="pointer-events-none absolute top-2 rounded-full bg-accent-blue-solid px-2 py-0.5 text-[10px] font-semibold text-white" style={{ left: ax + cond.w / 2 + 8 }}>
                  {t('Start')}
                </span>
              ) : null}
              {config.showMarks
                ? current.marks.map((m, i) => (
                    <span key={i} className={cn('pointer-events-none absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-1 ring-card', m.hit ? 'bg-foreground' : 'bg-destructive')} style={{ left: m.x, top: m.y }} />
                  ))
                : null}
            </>
          ) : null}
        </div>

        {/* Dimension annotations */}
        <div className="relative h-7 text-[11px] text-muted-foreground tabular-nums" aria-hidden>
          {arenaW > 0 ? (
            <>
              <div className="absolute top-1.5 h-px bg-muted-foreground/50" style={{ left: ax, width: dEff }} />
              <div className="absolute top-0.5 h-2 w-px bg-muted-foreground/50" style={{ left: ax }} />
              <div className="absolute top-0.5 h-2 w-px bg-muted-foreground/50" style={{ left: bx }} />
              <div className="absolute top-2.5 -translate-x-1/2 whitespace-nowrap" style={{ left: center }}>
                {t(clamped ? 'D = {distance} px (fitted)' : 'D = {distance} px', { distance: fmt(dEff) })}
              </div>
              {compact ? null : (
                <div className="absolute top-2.5 whitespace-nowrap" style={{ left: Math.min(arenaW - 60, bx + cond.w / 2 + 8) }}>
                  W = {cond.w}{' px'}
                </div>
              )}
            </>
          ) : null}
        </div>

        {compact ? (
          <div data-demo="id" className="flex items-baseline justify-between text-[12px]">
            <span className="text-muted-foreground">{t('Index of difficulty')}</span>
            <span className="font-semibold tabular-nums">{t('{value} bits', { value: fmt(idBits, 2) })}</span>
          </div>
        ) : (
          <div className="flex items-stretch gap-3">
            <div data-demo="id" className="flex min-w-[200px] flex-1 items-baseline justify-between rounded-xl bg-card px-3.5 py-2 @max-[699px]/demo:py-1 ring-1 ring-border @min-[700px]/demo:block @min-[700px]/demo:py-2.5">
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Index of difficulty')}</div>
              <div className="mt-0.5 flex items-baseline gap-1.5 @max-[699px]/demo:mt-0">
                <span className="text-2xl @max-[699px]/demo:text-xl font-semibold tracking-tight tabular-nums">{fmt(idBits, 2)}</span>
                <span className="text-sm text-muted-foreground">{t('bits')}</span>
              </div>
              <div className="mt-0.5 hidden text-[12px] text-muted-foreground tabular-nums @min-[700px]/demo:block">
                {`log₂(1 + ${fmt(dEff)} / ${cond.w}) = log₂(${fmt(1 + dEff / cond.w, 2)})`}
              </div>
            </div>
            <div className="hidden min-w-[200px] flex-[1.3] rounded-xl bg-card px-3.5 py-2.5 ring-1 ring-border @min-[780px]/demo:block">
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Model')}</div>
              <div className="mt-0.5 text-[15px] font-medium">
                {'MT = '}<i>a</i> + <i>b</i>{' × log₂(1 + '}<i>D</i>/<i>W</i>)
              </div>
              <div className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
                {t.rich('MT movement time · <i>a</i>, <i>b</i> empirical constants (device, person) · <i>D</i> distance · <i>W</i> target width', { i: (children) => <i>{children}</i> })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results column */}
      {compact ? null : (
        <div data-demo="results" className="flex min-h-0 w-full shrink-0 flex-col gap-2 rounded-xl bg-card p-3.5 @max-[699px]/demo:gap-1.5 @max-[699px]/demo:p-2.5 ring-1 ring-border @min-[700px]/demo:w-[300px]">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{simulatedView ? t('Simulated results') : t('Your results')}</div>
            {shownRuns.length ? (
              <button type="button" data-demo="reset-runs" onClick={resetRuns} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus">
                <RotateCcwIcon className="size-3" /> {t('Clear')}
              </button>
            ) : null}
          </div>
          {simulatedView ? (
            <div className="rounded-md bg-warning/12 px-2 py-1 @max-[699px]/demo:hidden [@container_demo_(max-height:440px)]:hidden text-[11px] leading-snug text-foreground ring-1 ring-warning/30">
              {t('Simulated trials — run it yourself in Manual mode.')}<span className="hidden @min-[700px]/demo:inline"> {t('Times are scripted from an illustrative model, not measured.')}</span>
            </div>
          ) : null}
          <table className="w-full border-collapse text-[11.5px] tabular-nums">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-1 pr-1 font-medium">W×D</th>
                <th className="py-1 pr-1 text-right font-medium">{'ID'}</th>
                <th className="py-1 pr-1 text-right font-medium">{'MT ms'}</th>
                <th className="py-1 pr-1 text-right font-medium">{t('Err')}</th>
                <th className="py-1 text-right font-medium">{'TP'}</th>
              </tr>
            </thead>
            <tbody>
              {shownRuns.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-3 text-center text-muted-foreground">
                    {simulatedView ? t('Waiting for the simulated pointer…') : t('Complete a run to see results.')}
                  </td>
                </tr>
              ) : (
                shownRuns
                  .slice()
                  .reverse()
                  .map((r, i) => (
                    <tr key={r.key} className={cn('border-t border-border', i >= 2 && 'hidden @min-[700px]/demo:table-row')}>
                      <td className="py-1 pr-1">{r.w}×{r.d}</td>
                      <td className="py-1 pr-1 text-right">{fmt(r.id, 2)}</td>
                      <td className="py-1 pr-1 text-right font-medium">{fmt(r.meanMt)}</td>
                      <td className="py-1 pr-1 text-right">{t('{percent}%', { percent: fmt(r.errPct) })}</td>
                      <td className="py-1 text-right">{fmt(r.tp, 1)}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
          <div className="hidden @min-[700px]/demo:block">
            <ScatterPlot runs={shownRuns} simulated={simulatedView} />
          </div>
          <div className="text-[11.5px] leading-snug text-muted-foreground tabular-nums @max-[699px]/demo:hidden [@container_demo_(max-height:440px)]:hidden">
            {fit ? (
              t.rich('Fit over {runs} runs: <i>a</i> ≈ {a} ms, <i>b</i> ≈ {b} ms/bit. Not a validated estimate.', { i: (children) => <i>{children}</i> }, { runs: shownRuns.length, a: fmt(fit.a), b: fmt(fit.b) })
            ) : (
              t.rich('Run at least two different difficulties to fit <i>a</i> and <i>b</i>. TP = throughput in bits/s.', { i: (children) => <i>{children}</i> })
            )}
          </div>
          <div className="mt-auto border-t border-border pt-1.5 text-[10.5px] leading-snug text-muted-foreground">
            {t('A personal in-browser experiment is illustrative, not a validated measurement.')}<span className="hidden @min-[700px]/demo:inline"> {t('Results depend on device, input and practice.')}</span>
          </div>
        </div>
      )}
    </div>
  )
}

/* ———————————————————— Automatic demonstration ———————————————————— */

const A = '[data-demo="target-a"]'
const B = '[data-demo="target-b"]'
const OFFSETS = [0.08, -0.22, 0.3, -0.12, 0.18, -0.3, 0.1, -0.2]

export const script: ScriptFactory<FittsConfig> = (b, { config, variant, size }) => {
  const card = size === 'card'
  const start = { w: config.targetWidth, d: config.distance }
  const base = variant === 'baseline' ? degrade(start) : start
  const scenes: Cond[] = card ? [{ ...base, n: 3 }] : [{ ...base, n: 5 }, { ...harder(base), n: 5 }]
  const items: ScriptItem[] = [b.pointer('mouse', { at: [0.12, 0.8] })]
  if (!card) items.push(b.caption('Simulated trials — run it yourself in Manual mode'))

  scenes.forEach((c, sceneIndex) => {
    const id = indexOfDifficulty(c.d, c.w)
    items.push(
      b.mark(sceneIndex === 0 ? (variant === 'baseline' ? 'Small, distant' : 'Configured target') : 'Harder target'),
      b.call(({ api }) => (api.setCondition as (w: number, d: number, n: number) => void)(c.w, c.d, c.n)),
      b.wait(card ? 200 : 450),
      ...b.click(A, { moveDuration: 600 }),
    )
    for (let i = 0; i < c.n; i++) {
      const side = i % 2 === 0 ? B : A
      const duration = Math.round((SIM_A + SIM_B * id) * (0.9 + 0.2 * (((i * 37) % 7) / 6)))
      const miss = sceneIndex === 1 && i === 2
      const dx = miss ? c.w / 2 + 7 : OFFSETS[i % OFFSETS.length] * c.w
      const dy = (((i * 53) % 60) - 30) * (card ? 0.4 : 1)
      items.push(...b.click({ selector: side, offset: [dx, dy] }, { moveDuration: duration }))
    }
    if (!card) {
      items.push(
        b.notice(
          sceneIndex === 0 ? 'The index of difficulty combines target distance and width into one number' : 'Smaller, farther targets: higher index of difficulty — and in this simulation, longer movement times',
          { target: '[data-demo="id"]', placement: 'top', hold: 2200 },
        ),
        b.wait(sceneIndex === 0 ? 500 : 1400),
      )
    }
  })
  if (!card) {
    items.push(
      b.caption('Compare mean time (MT), errors and throughput (TP) per run'),
      b.notice('Each row is one simulated run. Do it yourself to see your own numbers.', { target: '[data-demo="results"]', placement: 'left', hold: 2200 }),
      b.wait(1700),
      b.caption(null),
    )
  } else {
    items.push(b.wait(600))
  }
  return items
}
