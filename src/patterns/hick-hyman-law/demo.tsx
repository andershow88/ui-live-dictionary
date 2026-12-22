import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, SyntheticEvent } from 'react'
import { CheckIcon, ChevronRightIcon, RotateCcwIcon, SearchIcon, XIcon } from 'lucide-react'
import { useDemoApi, useDemoClock, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory, ScriptItem } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { HickConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ———————————————————— Data ———————————————————— */

type Layout = 'flat' | 'grouped' | 'searchable' | 'progressive' | 'cluttered'
type Item = { id: string; group: string }

const ALL: Item[] = [
  { id: 'New file', group: 'File' },
  { id: 'Open…', group: 'File' },
  { id: 'Save', group: 'File' },
  { id: 'Save as…', group: 'File' },
  { id: 'Export as PDF', group: 'File' },
  { id: 'Print', group: 'File' },
  { id: 'Share link', group: 'Organise' },
  { id: 'Duplicate', group: 'Organise' },
  { id: 'Rename', group: 'Organise' },
  { id: 'Move to…', group: 'Organise' },
  { id: 'Archive', group: 'Organise' },
  { id: 'Delete', group: 'Organise' },
  { id: 'Find', group: 'Tools' },
  { id: 'Replace', group: 'Tools' },
  { id: 'Preferences', group: 'Tools' },
  { id: 'Help', group: 'Tools' },
]

const SUBSETS: Record<number, string[]> = {
  2: ['Save', 'Delete'],
  4: ['New file', 'Save', 'Share link', 'Delete'],
  8: ['New file', 'Save', 'Export as PDF', 'Share link', 'Rename', 'Delete', 'Find', 'Preferences'],
  16: ALL.map((i) => i.id),
}

export const itemsFor = (n: number): Item[] => ALL.filter((i) => (SUBSETS[n] ?? SUBSETS[8]).includes(i.id))
const groupsOf = (items: Item[]) => Array.from(new Set(items.map((i) => i.group)))
const byId = (id: string) => ALL.find((i) => i.id === id)!

const LAYOUT_LABEL: Record<Layout, string> = { flat: 'Flat', grouped: 'Grouped', searchable: 'Search', progressive: 'Progressive', cluttered: 'Cluttered' }
const ITI_MS = 300
const FEEDBACK_MS = 350

/** Small deterministic PRNG (mulberry32) so the automatic demonstration is repeatable. */
export function makeRng(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled<T>(list: T[], rand: () => number) {
  const out = list.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Target commands for one run: uniformly random (equally probable), never the same twice in a row. */
export function targetSequence(items: Item[], count: number, rand: () => number): string[] {
  const out: string[] = []
  for (let i = 0; i < count; i++) {
    let pick = items[Math.floor(rand() * items.length)].id
    if (items.length > 1 && pick === out[i - 1]) pick = items[(items.findIndex((x) => x.id === pick) + 1) % items.length].id
    out.push(pick)
  }
  return out
}

function orderFor(layout: Layout, items: Item[], shuffle: boolean, rand: () => number): string[] {
  if (layout === 'cluttered') return shuffled(items, rand).map((i) => i.id)
  // Alphabetical by the shown label (in English the id itself).
  if (layout === 'flat') return (shuffle ? shuffled(items, rand) : items.slice().sort((a, b) => t(a.id).localeCompare(t(b.id)))).map((i) => i.id)
  const grouped = groupsOf(items).map((g) => items.filter((i) => i.group === g))
  return grouped.flatMap((g) => (shuffle ? shuffled(g, rand) : g)).map((i) => i.id)
}

export const log2n1 = (n: number) => Math.log2(n + 1)

export function fitLine(points: Array<{ x: number; y: number }>) {
  if (points.length < 2) return null
  const n = points.length
  const mx = points.reduce((s, p) => s + p.x, 0) / n
  const my = points.reduce((s, p) => s + p.y, 0) / n
  const sxx = points.reduce((s, p) => s + (p.x - mx) ** 2, 0)
  if (sxx < 0.05) return null
  const b = points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / sxx
  return { a: my - b * mx, b }
}

/* ———————————————————— State types ———————————————————— */

type Cond = { n: number; layout: Layout; trials: number; seed: number }
type Source = 'human' | 'simulated'
type Result = { rt: number; ok: boolean }
type RunState = {
  condKey: string
  phase: 'ready' | 'iti' | 'cue' | 'feedback' | 'done'
  trial: number
  targets: string[]
  order: string[]
  onset: number
  results: Result[]
  source: Source
  picked: string | null
}
type Summary = { key: number; n: number; layout: Layout; meanRt: number; acc: number; source: Source }

const initialRun = (condKey: string, order: string[]): RunState => ({ condKey, phase: 'ready', trial: 0, targets: [], order, onset: 0, results: [], source: 'human', picked: null })
/** Fixed digits as toFixed, with the decimal separator of the language (no grouping, as toFixed). */
const fmt = (v: number, d = 0) => (d === 0 || !Number.isFinite(v) ? v.toFixed(d) : formatNumber(v, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }))
const isSim = (event: { nativeEvent: Event }) => !event.nativeEvent.isTrusted

/* ———————————————————— Plot ———————————————————— */

function RtPlot({ runs, simulated }: { runs: Summary[]; simulated: boolean }) {
  const W = 264
  const H = 128
  const pad = { l: 34, r: 10, t: 8, b: 24 }
  const maxY = Math.max(1000, Math.ceil(Math.max(0, ...runs.map((r) => r.meanRt)) / 500) * 500)
  const maxX = 4.5
  const sx = (x: number) => pad.l + (x / maxX) * (W - pad.l - pad.r)
  const sy = (y: number) => H - pad.b - (y / maxY) * (H - pad.t - pad.b)
  const last = runs[runs.length - 1]
  const fit = fitLine(runs.filter((r) => r.layout === last?.layout).map((r) => ({ x: log2n1(r.n), y: r.meanRt })))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full text-muted-foreground" role="img" aria-label={t('Scatter plot of mean decision time against log2(n+1)')}>
      {[0, maxY / 2, maxY].map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={sy(t)} y2={sy(t)} stroke="var(--border)" />
          <text x={pad.l - 5} y={sy(t) + 3} textAnchor="end" fontSize="9" fill="currentColor">{fmt(t)}</text>
        </g>
      ))}
      {[2, 4, 8, 16].map((n) => (
        <g key={n}>
          <line x1={sx(log2n1(n))} x2={sx(log2n1(n))} y1={pad.t} y2={H - pad.b} stroke="var(--border)" strokeDasharray="2 3" />
          <text x={sx(log2n1(n))} y={H - pad.b + 11} textAnchor="middle" fontSize="9" fill="currentColor">{n}</text>
        </g>
      ))}
      <text x={(pad.l + W - pad.r) / 2} y={H - 2} textAnchor="middle" fontSize="9" fill="currentColor">{t('n choices, spaced by log₂(n + 1)')}</text>
      <text x={8} y={(pad.t + H - pad.b) / 2} textAnchor="middle" fontSize="9" fill="currentColor" transform={`rotate(-90 8 ${(pad.t + H - pad.b) / 2})`}>{t('Mean RT (ms)')}</text>
      {fit ? <line x1={sx(0.8)} y1={sy(fit.a + fit.b * 0.8)} x2={sx(4.3)} y2={sy(fit.a + fit.b * 4.3)} stroke="var(--chart-1)" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.7" /> : null}
      {runs.map((r) => (
        <circle key={r.key} cx={sx(log2n1(r.n))} cy={sy(r.meanRt)} r="4" fill={simulated ? 'transparent' : 'var(--chart-1)'} stroke="var(--chart-1)" strokeWidth="1.8" />
      ))}
    </svg>
  )
}

/* ———————————————————— Demo ———————————————————— */

export default function HickDemo({ config, mode, variant, size }: DemoProps<HickConfig>) {
  const reduced = useReducedMotionAlternative()
  const clock = useDemoClock()
  const timers = useDemoTimers()
  const compact = size === 'card'
  const [override, setOverride] = useState<Cond | null>(null)
  const [planIndex, setPlanIndex] = useState(0)
  const [runs, setRuns] = useState<Summary[]>([])
  const [query, setQuery] = useState('')
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const runKey = useRef(0)

  const sweep = config.protocol === 'sweep'
  const plan = useMemo<Cond[]>(
    () => (sweep ? [2, 4, 8, 16] : [Number(config.choices)]).map((n) => ({ n, layout: config.layout as Layout, trials: config.trials, seed: 0 })),
    [sweep, config.choices, config.layout, config.trials],
  )
  const planStep = Math.min(planIndex, plan.length - 1)
  const raw = override ?? plan[planStep]
  const layout: Layout = variant === 'baseline' ? 'cluttered' : raw.layout
  const cond: Cond = { ...raw, layout }
  const shuffle = config.shuffle || layout === 'cluttered'
  const items = useMemo(() => itemsFor(cond.n), [cond.n])
  const condKey = `${cond.n}|${layout}|${cond.trials}|${config.shuffle}|${planStep}|${cond.seed}`

  const restingOrder = useMemo(() => orderFor(layout, items, shuffle, makeRng(7)), [layout, items, shuffle])
  const runRef = useRef<RunState>(initialRun(condKey, restingOrder))
  const [run, setRunState] = useState<RunState>(runRef.current)
  const commit = (next: RunState) => {
    runRef.current = next
    setRunState(next)
  }
  const live = useRef({ condKey, cond, items, shuffle, layout, plan, planStep, sweep, override: !!override, restingOrder })
  useEffect(() => {
    live.current = { condKey, cond, items, shuffle, layout, plan, planStep, sweep, override: !!override, restingOrder }
  })

  const current = run.condKey === condKey ? run : initialRun(condKey, restingOrder)

  useEffect(() => {
    if (mode === 'manual') setOverride(null)
  }, [mode])

  useDemoApi({
    setCondition: (n: number, lay: string, trials: number, seed: number) => setOverride({ n, layout: lay as Layout, trials, seed }),
    clearCondition: () => setOverride(null),
  })

  const nowFor = (source: Source) => (source === 'simulated' ? clock.time : performance.now())
  const randFor = (c: Cond) => (c.seed > 0 ? makeRng(c.seed) : Math.random)
  const currentRun = () => {
    const r = runRef.current
    return r.condKey === live.current.condKey ? r : initialRun(live.current.condKey, live.current.restingOrder)
  }

  /** iti → cue after a short pause; the timestamp is taken when the cue is shown. */
  const scheduleCue = () => {
    const key = live.current.condKey
    timers.after(ITI_MS, () => {
      const r = runRef.current
      if (r.condKey !== key || r.phase !== 'iti') return
      setQuery('')
      setOpenGroup(null)
      commit({ ...r, phase: 'cue', onset: nowFor(r.source), picked: null })
    })
  }

  const start = (event: SyntheticEvent) => {
    const { cond: c, items: its, layout: lay, shuffle: sh, condKey: key } = live.current
    const rand = randFor(c)
    const source: Source = isSim(event) ? 'simulated' : 'human'
    commit({
      condKey: key,
      phase: 'iti',
      trial: 0,
      targets: targetSequence(its, c.trials, rand),
      order: orderFor(lay, its, sh, rand),
      onset: 0,
      results: [],
      source,
      picked: null,
    })
    scheduleCue()
  }

  const finish = () => {
    const r = runRef.current
    const l = live.current
    const correct = r.results.filter((x) => x.ok)
    const summary: Summary = {
      key: ++runKey.current,
      n: l.cond.n,
      layout: l.layout,
      meanRt: correct.length ? correct.reduce((s, x) => s + x.rt, 0) / correct.length : 0,
      acc: (correct.length / r.results.length) * 100,
      source: r.source,
    }
    if (correct.length) setRuns((previous) => [...previous.slice(-11), summary])
    if (l.sweep && !l.override && l.planStep < l.plan.length - 1) {
      setPlanIndex(l.planStep + 1)
      return
    }
    commit({ ...r, phase: 'done' })
  }

  const select = (itemId: string, event: SyntheticEvent) => {
    const r = currentRun()
    if (r.phase !== 'cue' || (isSim(event) ? 'simulated' : 'human') !== r.source) return
    const rt = nowFor(r.source) - r.onset
    const ok = itemId === r.targets[r.trial]
    const results = [...r.results, { rt, ok }]
    commit({ ...r, phase: 'feedback', results, picked: itemId })
    const key = r.condKey
    timers.after(FEEDBACK_MS, () => {
      const now = runRef.current
      if (now.condKey !== key || now.phase !== 'feedback') return
      if (results.length >= live.current.cond.trials) {
        finish()
        return
      }
      const rand = randFor(live.current.cond)
      // Burn the draws already used so that seeded runs stay repeatable per trial.
      for (let i = 0; i < results.length + 3; i++) rand()
      commit({ ...now, phase: 'iti', trial: now.trial + 1, order: orderFor(live.current.layout, live.current.items, live.current.shuffle, rand), picked: null })
      scheduleCue()
    })
  }

  const restart = () => {
    setPlanIndex(0)
    commit(initialRun(live.current.condKey, live.current.restingOrder))
  }

  useEffect(() => {
    if (current.phase === 'cue' && layout === 'searchable') inputRef.current?.focus({ preventScroll: true })
  }, [current.phase, layout])

  /* ——— derived ——— */
  const simulatedView = mode !== 'manual'
  const shownSource: Source = simulatedView ? 'simulated' : 'human'
  const shownRuns = runs.filter((r) => r.source === shownSource).slice(-6)
  const targetId = current.phase === 'cue' || current.phase === 'feedback' ? current.targets[current.trial] : undefined
  const active = current.phase === 'cue'
  const lastResult = current.results[current.results.length - 1]
  const order = current.order.map(byId)
  const fit = fitLine(shownRuns.filter((r) => r.layout === shownRuns[shownRuns.length - 1]?.layout).map((r) => ({ x: log2n1(r.n), y: r.meanRt })))
  const meanDone = (() => {
    const ok = current.results.filter((x) => x.ok)
    return ok.length ? ok.reduce((s, x) => s + x.rt, 0) / ok.length : 0
  })()

  const itemButton = (item: Item, extra?: string) => {
    const picked = current.picked === item.id
    const isTarget = current.phase === 'feedback' && targetId === item.id
    return (
      <button
        key={item.id}
        type="button"
        data-item={item.id}
        data-group={undefined}
        disabled={!active}
        onClick={(event) => select(item.id, event)}
        className={cn(
          'min-w-0 truncate rounded-md px-2 @max-[559px]/demo:px-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-focus',
          !reduced && 'transition-colors duration-100',
          compact ? 'h-[22px] text-[11px]' : 'h-8 text-[13px] @max-[699px]/demo:h-7 @max-[699px]/demo:text-[12px] @max-[559px]/demo:text-[11px]',
          'bg-secondary/70 text-foreground ring-1 ring-border',
          active ? 'cursor-pointer hover:bg-accent' : 'cursor-default text-foreground/80',
          picked && lastResult?.ok && 'bg-success/20 ring-success/60',
          picked && !lastResult?.ok && 'bg-destructive/15 ring-destructive/60',
          isTarget && !picked && 'ring-2 ring-success/70',
          extra,
        )}
      >
        {t(item.id)}
      </button>
    )
  }

  const heading = (text: string) => <div className={cn('font-semibold tracking-[0.06em] text-muted-foreground uppercase', compact ? 'mb-0.5 text-[9px]' : 'mb-1 text-[10.5px]')}>{text}</div>

  const renderChoices = () => {
    if (layout === 'grouped') {
      const gs = groupsOf(items)
      return (
        <div className={cn('grid', compact ? 'gap-2' : 'gap-3 @max-[559px]/demo:gap-1.5')} style={{ gridTemplateColumns: `repeat(${gs.length}, minmax(0, 1fr))` }}>
          {gs.map((g) => (
            <div key={g} data-demo={`group-${g}`} className={cn('flex flex-col', compact ? 'gap-[3px]' : 'gap-1.5')}>
              {heading(t(g))}
              {order.filter((i) => i.group === g).map((i) => itemButton(i))}
            </div>
          ))}
        </div>
      )
    }
    if (layout === 'progressive') {
      const gs = groupsOf(items)
      return (
        <div className={cn('flex flex-col', compact ? 'gap-1' : 'gap-2')}>
          <div className="flex gap-1.5">
            {gs.map((g) => (
              <button
                key={g}
                type="button"
                data-group={g}
                disabled={!active}
                onClick={() => setOpenGroup((prev) => (prev === g ? null : g))}
                className={cn(
                  'flex min-w-0 flex-1 items-center justify-between rounded-md px-2 outline-none ring-1 ring-border focus-visible:ring-2 focus-visible:ring-focus',
                  compact ? 'h-[24px] text-[11px]' : 'h-8 text-[13px]',
                  openGroup === g ? 'bg-accent-blue-solid text-white ring-accent-blue-solid' : 'bg-secondary/70 text-foreground',
                )}
              >
                <span className="truncate">{t(g)}</span>
                <ChevronRightIcon className={cn('size-3.5 shrink-0', !reduced && 'transition-transform', openGroup === g && 'rotate-90')} />
              </button>
            ))}
          </div>
          {openGroup ? (
            <div className={cn('grid grid-cols-2', compact ? 'gap-1' : 'gap-1.5')}>{order.filter((i) => i.group === openGroup).map((i) => itemButton(i))}</div>
          ) : (
            <div className={cn('rounded-md border border-dashed border-border text-center text-muted-foreground', compact ? 'py-1 text-[10px]' : 'py-2 text-[12px]')}>
              {t(items.length > 6 ? 'Open a category to see its commands' : 'Open a category to see its command')}
            </div>
          )}
        </div>
      )
    }
    if (layout === 'searchable') {
      const q = query.trim().toLowerCase()
      const matches = q ? order.filter((i) => t(i.id).toLowerCase().includes(q)).slice(0, compact ? 3 : 5) : []
      const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && matches[0]) select(matches[0].id, event)
      }
      return (
        <div className={cn('flex flex-col', compact ? 'gap-1' : 'gap-1.5')}>
          <div className={cn('flex items-center gap-2 rounded-md bg-card px-2 ring-1 ring-border focus-within:ring-2 focus-within:ring-focus', compact ? 'h-[24px]' : 'h-9')}>
            <SearchIcon className="size-3.5 shrink-0 text-muted-foreground" />
            <input
              ref={inputRef}
              data-demo="search"
              value={query}
              disabled={!active}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onKey}
              placeholder={t('Search {count} commands…', { count: items.length })}
              aria-label={t('Search commands')}
              className={cn('min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground', compact ? 'text-[11px]' : 'text-[13px]')}
            />
          </div>
          <div className={cn('flex flex-col', compact ? 'gap-[3px]' : 'gap-1')}>
            {matches.length ? matches.map((i) => itemButton(i, 'w-full')) : <div className={cn('text-muted-foreground', compact ? 'text-[10px]' : 'px-1 text-[12px]')}>{q ? t('No matching command') : t('Type part of the command name, then press Enter or click a result.')}</div>}
          </div>
        </div>
      )
    }
    if (layout === 'cluttered') {
      return (
        <div className="flex flex-wrap gap-[3px]">
          {order.map((i, idx) => itemButton(i, cn('shrink-0', idx % 3 === 0 ? 'px-3 text-[12px]' : idx % 3 === 1 ? 'px-1.5 text-[10px]' : 'px-2.5 text-[11px]', compact ? 'h-[20px]' : idx % 2 ? 'h-7' : 'h-[26px]'))).map((el) => el)}
        </div>
      )
    }
    return <div className={cn('grid', compact ? 'grid-cols-4 gap-1' : 'grid-cols-4 gap-1.5', cond.n === 2 && 'grid-cols-2', cond.n === 4 && 'grid-cols-4')}>{order.map((i) => itemButton(i))}</div>
  }

  const cueText =
    current.phase === 'ready' ? (
      <span className="text-muted-foreground">{compact ? t('Find the named command') : <><span className="@max-[559px]/demo:hidden">{t('You will be asked to find a named command')}</span><span className="hidden @max-[559px]/demo:inline">{t('Find the named command')}</span></>}</span>
    ) : current.phase === 'iti' ? (
      <span className="text-muted-foreground">{t('Get ready…')}</span>
    ) : current.phase === 'done' ? (
      <span className="text-foreground">
        {t('Run complete · mean {mean} ms · {correct}/{total} correct', { mean: fmt(meanDone), correct: current.results.filter((r) => r.ok).length, total: current.results.length })}
      </span>
    ) : current.phase === 'feedback' && lastResult ? (
      lastResult.ok ? (
        <span className="inline-flex items-center gap-1 text-success-text"><CheckIcon className="size-3.5" /> {fmt(lastResult.rt)}{' ms'}</span>
      ) : (
        <span className="inline-flex items-center gap-1 text-error-text"><XIcon className="size-3.5" /> {t('It was “{target}”', { target: t(targetId ?? '') })}</span>
      )
    ) : (
      <span>
        {t.rich('<m>Find </m><b>{target}</b>', { m: (children) => <span className="text-muted-foreground">{children}</span>, b: (children) => <strong className="font-semibold">{children}</strong> }, { target: t(targetId ?? '') })}
      </span>
    )

  return (
    <div className={cn('relative flex size-full gap-4 overflow-hidden', compact ? 'flex-col justify-center p-3' : 'flex-row p-5 @max-[699px]/demo:gap-3 @max-[699px]/demo:p-3 @max-[699px]/demo:pb-11')}>
      <div className={cn('flex min-w-0 flex-1 flex-col', compact ? 'gap-1.5' : 'gap-3')}>
        {compact ? null : (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Find the command')}</div>
              <div data-demo="status" className="mt-0.5 truncate text-[13px] text-muted-foreground tabular-nums">
                {current.phase === 'ready'
                  ? sweep && !override ? t('Step {step} of {total} · {n} choices', { step: planStep + 1, total: plan.length, n: cond.n }) : t('{n} choices · {layout}', { n: cond.n, layout: t(LAYOUT_LABEL[layout]) })
                  : current.phase === 'done'
                    ? t('Done')
                    : sweep && !override
                      ? t('{n} choices · Trial {trial} of {trials}', { n: cond.n, trial: Math.min(current.trial + 1, cond.trials), trials: cond.trials })
                      : t('Trial {trial} of {trials}', { trial: Math.min(current.trial + 1, cond.trials), trials: cond.trials })}
              </div>
            </div>
            {simulatedView ? <span className="shrink-0 rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-medium text-foreground ring-1 ring-warning/40">{t('Simulated pointer')}</span> : null}
          </div>
        )}

        <div data-demo="interface" className={cn('flex flex-col rounded-xl bg-card ring-1 ring-border', compact ? 'gap-1.5 p-2' : 'gap-3 p-3 @max-[699px]/demo:gap-2 @max-[699px]/demo:p-2 @max-[559px]/demo:p-1.5')}>
          <div data-demo="cue" data-target={current.phase === 'cue' ? targetId : undefined} className={cn('flex items-center justify-between gap-2 rounded-lg bg-muted/70 px-2.5', compact ? 'h-7 text-[12px]' : 'h-10 @max-[699px]/demo:h-8 text-[14px]')}>
            <div className="min-w-0 truncate tabular-nums">{cueText}</div>
            {current.phase === 'ready' || current.phase === 'done' ? (
              <button
                type="button"
                data-demo="start"
                onClick={(event) => (current.phase === 'done' ? (restart(), undefined) : start(event))}
                className={cn('inline-flex shrink-0 items-center gap-1 rounded-md bg-accent-blue-solid font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]', compact ? 'h-5 px-2 text-[11px]' : 'h-7 px-3 text-[12.5px]')}
              >
                {current.phase === 'done' ? (<><RotateCcwIcon className="size-3" /> {t('Again')}</>) : t('Start')}
              </button>
            ) : (
              <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">{Math.min(current.trial + 1, cond.trials)}/{cond.trials}</span>
            )}
          </div>
          {renderChoices()}
        </div>

        {compact ? (
          <div data-demo="info" className="flex items-baseline justify-between text-[12px]">
            <span className="text-muted-foreground">{`log₂(${cond.n} + 1)`}</span>
            <span className="font-semibold tabular-nums">{t('{value} bits', { value: fmt(log2n1(cond.n), 2) })}</span>
          </div>
        ) : (
          <div className="hidden flex-wrap items-stretch gap-3 @min-[700px]/demo:flex">
            <div data-demo="info" className="min-w-[170px] flex-1 rounded-xl bg-card px-3.5 py-2 ring-1 ring-border">
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Decision information')}</div>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-xl font-semibold tracking-tight tabular-nums">{fmt(log2n1(cond.n), 2)}</span>
                <span className="text-sm text-muted-foreground">{t('bits · log₂({n} + 1)', { n: cond.n })}</span>
              </div>
            </div>
            <div className="min-w-[200px] flex-[1.5] rounded-xl bg-card px-3.5 py-2 ring-1 ring-border">
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Model (equally likely choices)')}</div>
              <div className="mt-0.5 text-[15px] font-medium">{'RT = '}<i>a</i> + <i>b</i>{' × log₂('}<i>n</i> + 1)</div>
              <div className="text-[11px] leading-snug text-muted-foreground">{t.rich('Not “fewer is always better” — grouping, familiarity and search change <i>a</i> and <i>b</i>.', { i: (children) => <i>{children}</i> })}</div>
            </div>
          </div>
        )}
      </div>

      {compact ? null : (
        <div data-demo="results" className="flex min-h-0 shrink-0 flex-col gap-2 rounded-xl bg-card p-3.5 @max-[699px]/demo:p-2.5 ring-1 ring-border @max-[559px]/demo:w-[170px] @max-[559px]/demo:text-[10.5px] @min-[560px]/demo:w-[240px] @min-[700px]/demo:w-[260px] @min-[780px]/demo:w-[300px]">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{simulatedView ? t('Simulated results') : t('Your results')}</div>
            {shownRuns.length ? (
              <button type="button" onClick={() => { setRuns((p) => p.filter((r) => r.source !== shownSource)); restart() }} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus">
                <RotateCcwIcon className="size-3" /> {t('Clear')}
              </button>
            ) : null}
          </div>
          {simulatedView ? (
            <div className="rounded-md bg-warning/12 px-2 py-1 text-[11px] leading-snug text-foreground ring-1 ring-warning/30 @min-[700px]/demo:[@container_demo_(max-height:479px)]:hidden">
              {t('Simulated trials — run it yourself in Manual mode. The pointer’s delay is scripted with a log₂(n + 1) term, so this trend is built in and is not evidence.')}
            </div>
          ) : null}
          <table className="w-full border-collapse text-[11.5px] tabular-nums @max-[559px]/demo:text-[10.5px]">
            <thead>
              <tr className="text-left text-muted-foreground">
                <th className="py-1 pr-1 font-medium">n</th>
                <th className="py-1 pr-1 font-medium">{t('Layout')}</th>
                <th className="py-1 pr-1 text-right font-medium">{'RT ms'}</th>
                <th className="py-1 text-right font-medium">{t('Correct')}</th>
              </tr>
            </thead>
            <tbody>
              {shownRuns.length === 0 ? (
                <tr><td colSpan={4} className="py-3 text-center text-muted-foreground">{simulatedView ? t('Waiting for the simulated pointer…') : t('Complete a run to see results.')}</td></tr>
              ) : (
                shownRuns.slice().reverse().map((r, i) => (
                  <tr key={r.key} className={cn('border-t border-border', i >= 2 && 'hidden @min-[700px]/demo:table-row')}>
                    <td className="py-1 pr-1">{r.n}</td>
                    <td className="py-1 pr-1">{t(LAYOUT_LABEL[r.layout])}</td>
                    <td className="py-1 pr-1 text-right font-medium">{fmt(r.meanRt)}</td>
                    <td className="py-1 text-right">{t('{percent}%', { percent: fmt(r.acc) })}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <div className="hidden @min-[700px]/demo:block"><RtPlot runs={shownRuns} simulated={simulatedView} /></div>
          <div className="hidden text-[11.5px] leading-snug text-muted-foreground tabular-nums @min-[700px]/demo:block [@container_demo_(max-height:479px)]:hidden">
            {fit
              ? t.rich('Fit ({layout}): <i>a</i> ≈ {a} ms, <i>b</i> ≈ {b} ms/bit. Not a validated estimate.', { i: (children) => <i>{children}</i> }, { layout: t(LAYOUT_LABEL[shownRuns[shownRuns.length - 1].layout]), a: fmt(fit.a), b: fmt(fit.b) })
              : t.rich('Run two or more sizes (try the Sweep protocol) to fit <i>a</i> and <i>b</i>. RT is the mean of correct trials and includes search and pointing.', { i: (children) => <i>{children}</i> })}
          </div>
          <div className="mt-auto border-t border-border pt-1.5 text-[10.5px] leading-snug text-muted-foreground">
            {t('A personal in-browser experiment is illustrative, not a validated measurement. Practice, familiarity and search strategy all change the result.')}
          </div>
        </div>
      )}
    </div>
  )
}

/* ———————————————————— Automatic demonstration ———————————————————— */

const THINK_BASE = 150
const THINK_PER_BIT = 130

export const script: ScriptFactory<HickConfig> = (b, { config, variant, size }) => {
  const card = size === 'card'
  const layout: Layout = variant === 'baseline' ? 'cluttered' : (config.layout as Layout)
  const scenes: Cond[] = card
    ? [{ n: Number(config.choices), layout, trials: 2, seed: 41 }]
    : [{ n: 2, layout, trials: 3, seed: 11 }, { n: 16, layout, trials: 3, seed: 23 }]
  const items: ScriptItem[] = [b.pointer('mouse', { at: [0.5, 0.9] })]
  if (!card) items.push(b.caption('Simulated trials — run it yourself in Manual mode'))

  scenes.forEach((c, si) => {
    const its = itemsFor(c.n)
    const targets = targetSequence(its, c.trials, makeRng(c.seed))
    items.push(
      b.mark(t('{n} choices', { n: c.n })),
      b.call(({ api }) => (api.setCondition as (n: number, l: string, t: number, s: number) => void)(c.n, c.layout, c.trials, c.seed)),
      b.wait(card ? 150 : 400),
      ...b.click('[data-demo="start"]', { moveDuration: card ? 500 : 650 }),
    )
    targets.forEach((target, i) => {
      const jitter = 0.9 + 0.2 * (((i * 5 + c.n) % 4) / 3)
      const think = Math.round((THINK_BASE + THINK_PER_BIT * log2n1(c.n)) * jitter)
      items.push(b.waitFor((root) => !!root.querySelector('[data-demo="cue"][data-target]'), { timeout: ITI_MS + 150 }), b.wait(think))
      const item = byId(target)
      const sel = `[data-item="${item.id}"]`
      if (c.layout === 'progressive') {
        items.push(...b.click(`[data-group="${item.group}"]`, { moveDuration: 380 }), b.wait(120), ...b.click(sel, { moveDuration: 300 }))
      } else if (c.layout === 'searchable') {
        items.push(b.type('[data-demo="search"]', t(item.id).replace('…', '')), b.key('Enter', { target: '[data-demo="search"]' }))
      } else {
        items.push(...b.click(sel, { moveDuration: 420 }))
      }
      items.push(b.wait(FEEDBACK_MS + 30))
    })
    if (!card) {
      items.push(
        b.notice(si === 0 ? 'Two choices: the smallest decision' : 'Sixteen choices: a longer decision — organisation changes how much longer', { target: '[data-demo="info"]', placement: 'bottom', hold: 1300 }),
        b.wait(1300),
      )
    }
  })
  if (!card) {
    items.push(
      b.caption('Compare mean decision time per run; try other layouts yourself'),
      b.notice('Each row is one simulated run, not a measurement', { target: '[data-demo="results"]', placement: 'left', hold: 2000 }),
      b.wait(1500),
      b.caption(null),
    )
  } else {
    items.push(b.wait(500))
  }
  return items
}
