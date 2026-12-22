import { useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { BanIcon, CircleCheckIcon, CircleStopIcon, CircleXIcon, TriangleAlertIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { useT, type Translator } from '@/i18n'
import { firstOfMonth, monthKey } from '@/lib/calendar'
import { desktopApp } from '@/lib/desktop-app'
import { cn } from '@/lib/utils'
import { effortLabel } from '../EffortGauge'
import { createConversationStore } from '../persistence'
import { clampBudget, useAssistantPreferences } from '../preferences'
import { modelName, useModels } from '../models'
import { EFFORTS, WEB_SEARCH_USD_PER_1000, type UsageRecord } from '../protocol'
import { budgetState, change, cumulative, groupsOf, inputOf, localDay, measureOf, share, tokensOf, type Totals } from './aggregate'
import { BarChart } from './charts/BarChart'
import { ChartCard, type LegendItem } from './charts/ChartCard'
import { Meter, RankedBars, SegmentedBar, StatTile, type RankedRow } from './charts/Figures'
import { LineChart, type LineSeries } from './charts/LineChart'
import { average, compact, dayLabel, duration, money, moneyAxis, momentLabel, percent, rangeLabel, signedPercent, whole } from './format'
import { MAX_BUDGET, MEASURES, type Measure } from './options'
import type { View } from './view'

/* ——— Models and colours ——— */

/** The chart tokens in their order, which was checked for neighbours that stay distinguishable (also with a colour vision deficiency). */
const MODEL_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'] as const
const OTHER_COLOR = 'var(--muted-foreground)'

/**
 * How the models look in the charts. A model keeps its colour wherever it appears, however many models a range
 * holds: the colour follows its place in the list of models. A model that is not on the list (any more), and one
 * further down than there are colours, shares the colour of secondary text.
 */
function useModelLook() {
  const models = useModels()
  return useMemo(() => {
    const place = (id: string) => models.findIndex((model) => model.id === id)
    const listed = (id: string) => MODEL_COLORS[place(id)] !== undefined
    return { place, listed, color: (id: string): string => MODEL_COLORS[place(id)] ?? OTHER_COLOR, name: (id: string) => modelName(id, models) }
  }, [models])
}

const TOKEN_COLORS = { input: 'var(--chart-1)', cacheRead: 'var(--chart-2)', cacheWrite: 'var(--chart-3)', output: 'var(--chart-4)' } as const

/** A value per step, with the steps left empty that hold no counted time: before counting began, and not begun yet. */
const countedOnly = (values: readonly number[], view: View): Array<number | null> => values.map((value, index) => (index >= view.since && index < view.begun ? value : null))
/** The steps that hold counted time, by their index: the rows of a chart's table. */
const countedSteps = (view: View): number[] => Array.from({ length: Math.max(0, view.begun - view.since) }, (_, position) => view.since + position)

const chartHint = (t: Translator) => t('Use the left and right arrow keys to read the values step by step.')
const noRequests = (t: Translator) => t('No requests in this period.')

/* ——— Key figures ——— */

function deltaOf(now: number, before: number | undefined): { text: string; direction: 'up' | 'down' | 'flat' } | null {
  if (before === undefined) return null
  const value = change(now, before)
  if (value === null) return null
  return { text: signedPercent(value), direction: value > 0.0005 ? 'up' : value < -0.0005 ? 'down' : 'flat' }
}

/** Cost per request, over the requests that have an estimate. */
const costPerRequest = (totals: Totals): number | null => (totals.requests - totals.unpriced > 0 ? totals.cost / (totals.requests - totals.unpriced) : null)

/** An average, so it is singular only when the number shown is exactly one: "1 request", "1.7 requests". */
function perConversation(t: Translator, value: number): string {
  const count = average(value)
  return t.n(count === average(1) ? 1 : 2, '{count} request per conversation', '{count} requests per conversation', { count })
}

export function Tiles({ view }: { view: View }) {
  const t = useT()
  const { totals } = view.summary
  const before = view.before?.summary.totals
  const deltaLabel = view.before ? t('compared with {range}', { range: rangeLabel(view.before.range) }) : undefined
  const tokens = tokensOf(totals)
  const perRequest = costPerRequest(totals)
  const perRequestBefore = before ? costPerRequest(before) : null
  const priced = totals.requests - totals.unpriced
  const cached = share(totals.cacheRead, inputOf(totals))
  const unanswered = totals.requests - totals.answered
  const trend = (value: (totals: Totals) => number | null) => view.series.total.map((entry, index) => (index >= view.since && index < view.begun ? value(entry) : null))

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-statistics-tiles="">
      <StatTile
        label={t('Estimated cost')}
        value={money(totals.cost)}
        delta={deltaOf(totals.cost, before?.cost)}
        deltaLabel={deltaLabel}
        note={totals.unpriced ? t.n(totals.unpriced, 'at list prices · {count} request without an estimate', 'at list prices · {count} requests without an estimate') : t('at list prices')}
        trend={trend((entry) => entry.cost)}
      />
      <StatTile
        label={t.c('usage', 'Requests')}
        value={whole(totals.requests)}
        delta={deltaOf(totals.requests, before?.requests)}
        deltaLabel={deltaLabel}
        note={
          !totals.requests
            ? t('to the API')
            : unanswered
              ? t('{answered} answered · {count} not', { answered: whole(totals.answered), count: whole(unanswered) })
              : t.n(view.summary.activeDays, 'on {count} day', 'on {count} days')
        }
        trend={trend((entry) => entry.requests)}
      />
      <StatTile
        label={t.c('usage', 'Tokens')}
        value={compact(tokens)}
        delta={deltaOf(tokens, before ? tokensOf(before) : undefined)}
        deltaLabel={deltaLabel}
        note={t('{input} in · {output} out', { input: compact(inputOf(totals)), output: compact(totals.output) })}
        trend={trend(tokensOf)}
      />
      <StatTile
        label={t('Cost per request')}
        value={perRequest === null ? '–' : money(perRequest)}
        delta={perRequest === null || perRequestBefore === null ? null : deltaOf(perRequest, perRequestBefore)}
        deltaLabel={deltaLabel}
        note={
          !totals.requests
            ? t('on average')
            : totals.unpriced && priced > 0
              ? // The average leaves out what has no estimate, and says so.
                t.n(priced, 'average of {count} request with an estimate', 'average of {count} requests with an estimate', { count: whole(priced) })
              : t('{tokens} tokens per request', { tokens: compact(tokens / totals.requests) })
        }
        trend={trend(costPerRequest)}
        connectTrend
      />
      <StatTile
        label={t('Read from the cache')}
        value={cached === null ? '–' : percent(cached)}
        note={cached === null ? t('of the input') : t('{cached} of {input} input tokens', { cached: compact(totals.cacheRead), input: compact(inputOf(totals)) })}
      />
      <StatTile
        label={t('Web searches')}
        value={whole(totals.searches)}
        note={totals.searches ? t('about {cost} of the estimated cost', { cost: money((totals.searches * WEB_SEARCH_USD_PER_1000) / 1000) }) : t('billed per search')}
      />
      <StatTile
        label={t('Conversations')}
        value={whole(view.summary.conversations)}
        note={view.summary.conversations ? perConversation(t, view.summary.inConversations / view.summary.conversations) : t('with at least one request')}
      />
      <StatTile label={t('Response time')} value={totals.answered ? duration(totals.ms / totals.answered) : '–'} note={t('on average per answered request')} />
    </div>
  )
}

/* ——— Cost over time ——— */

export function CostChart({ view, budget }: { view: View; budget: number }) {
  const t = useT()
  const [mode, setMode] = useState<'step' | 'sum'>('step')
  const sum = mode === 'sum'
  const perStep = view.series.total.map((entry) => entry.cost)
  const current = countedOnly(sum ? cumulative(perStep) : perStep, view)
  const earlier = view.before ? view.before.series.total.map((entry) => entry.cost) : null
  const previous = earlier ? (sum ? cumulative(earlier) : earlier) : null
  // The budget is a limit for a month: it is drawn while the range is the current month and the line adds up.
  const month = view.range.from === firstOfMonth(monthKey(view.today)) && view.range.to === view.today

  const series: LineSeries[] = [
    { id: 'cost', name: sum ? t('Cost so far') : t.c('usage', 'Cost'), color: 'var(--chart-1)', values: current, area: true },
    ...(previous && view.before ? [{ id: 'before', name: t('Period before'), color: OTHER_COLOR, values: previous, comparison: true, labels: view.before.labels } satisfies LineSeries] : []),
  ]
  const legend: LegendItem[] = [
    { name: rangeLabel(view.range), color: 'var(--chart-1)', mark: 'line' },
    ...(view.before ? [{ name: t('{range} (period before)', { range: rangeLabel(view.before.range) }), color: OTHER_COLOR, mark: 'dashed' as const }] : []),
  ]
  const { unpriced, partial } = view.summary.totals
  return (
    <ChartCard
      title={t('Cost over time')}
      description={
        <>
          {t('Estimated from the prices in the list of models at the time of each request.')}
          {unpriced ? ` ${t.n(unpriced, '{count} request has no estimate and is missing here.', '{count} requests have no estimate and are missing here.')}` : ''}
          {partial ? ` ${t.n(partial, '{count} request was stopped or broke off: its output is not known.', '{count} requests were stopped or broke off: their output is not known.')}` : ''}
        </>
      }
      controls={
        <SegmentedControl
          size="xs"
          aria-label={t('How the cost is added up')}
          value={mode}
          onValueChange={setMode}
          options={[
            { value: 'step', label: t('Per step') },
            { value: 'sum', label: t('Running total') },
          ]}
        />
      }
      legend={legend}
      empty={view.records.length ? null : noRequests(t)}
      table={{
        columns: [t.c('usage', 'Period'), sum ? t('Cost so far') : t.c('usage', 'Cost'), ...(previous ? [t('Period before')] : [])],
        rows: countedSteps(view).map((index) => [view.labels[index], money(current[index] ?? 0), ...(previous ? [money(previous[index] ?? 0)] : [])]),
      }}
      className="xl:col-span-2"
    >
      <LineChart
        series={series}
        labels={view.labels}
        ticks={view.ticks}
        formatValue={money}
        formatAxis={moneyAxis}
        limit={sum && month && budget > 0 ? { value: budget, label: t('Budget {amount}', { amount: money(budget) }) } : undefined}
        markMax={!sum}
        label={t('Cost over time')}
        hint={chartHint(t)}
      />
    </ChartCard>
  )
}

/* ——— Tokens over time ——— */

export function TokensChart({ view }: { view: View }) {
  const t = useT()
  const kinds = [
    { id: 'input', name: t('Input'), color: TOKEN_COLORS.input, of: (totals: Totals) => totals.input },
    { id: 'cacheRead', name: t('Read from the cache'), color: TOKEN_COLORS.cacheRead, of: (totals: Totals) => totals.cacheRead },
    { id: 'cacheWrite', name: t('Written to the cache'), color: TOKEN_COLORS.cacheWrite, of: (totals: Totals) => totals.cacheWrite },
    { id: 'output', name: t('Output'), color: TOKEN_COLORS.output, of: (totals: Totals) => totals.output },
  ]
  const series = kinds.map((kind) => ({ id: kind.id, name: kind.name, color: kind.color, values: countedOnly(view.series.total.map(kind.of), view) }))
  const { totals } = view.summary
  const reasoning = share(totals.thinking, totals.output)
  return (
    <ChartCard
      title={t('Tokens over time')}
      description={
        <>
          {t('What the model read and wrote, by how it is billed.')}
          {reasoning !== null && totals.thinking > 0 ? ` ${t('{share} of the output was thinking.', { share: percent(reasoning) })}` : ''}
        </>
      }
      legend={kinds.map((kind) => ({ name: kind.name, color: kind.color, mark: 'bar' }))}
      empty={view.records.length ? null : noRequests(t)}
      table={{
        columns: [t.c('usage', 'Period'), ...kinds.map((kind) => kind.name), t.c('usage', 'Total')],
        rows: countedSteps(view).map((index) => [view.labels[index], ...kinds.map((kind) => whole(kind.of(view.series.total[index]))), whole(tokensOf(view.series.total[index]))]),
      }}
    >
      <BarChart series={series} labels={view.labels} ticks={view.ticks} formatValue={whole} formatAxis={compact} formatPeak={compact} integer totalLabel={t.c('usage', 'Total')} markMax label={t('Tokens over time')} hint={chartHint(t)} />
    </ChartCard>
  )
}

/* ——— Requests over time ——— */

export function RequestsChart({ view }: { view: View }) {
  const t = useT()
  const look = useModelLook()
  // One line per model on the list; models without a colour of their own share one line.
  const lines = useMemo(() => {
    const known = [...view.series.byModel.keys()].filter(look.listed).sort((a, b) => look.place(a) - look.place(b))
    const others = [...view.series.byModel.keys()].filter((id) => !look.listed(id))
    const count = (ids: string[]) => view.steps.map((_, index) => ids.reduce((sum, id) => sum + view.series.byModel.get(id)![index].requests, 0))
    return [...known.map((id) => ({ id, name: look.name(id), color: look.color(id), values: count([id]) })), ...(others.length ? [{ id: 'other', name: others.length === 1 ? look.name(others[0]) : t('Other models'), color: OTHER_COLOR, values: count(others) }] : [])]
  }, [view.series, view.steps, t, look])
  const series: LineSeries[] = lines.map((line) => ({ ...line, values: countedOnly(line.values, view), area: lines.length === 1 }))
  return (
    <ChartCard
      title={t('Requests over time')}
      description={lines.length === 1 ? t('All requests went to {model}.', { model: lines[0].name }) : t('Requests to the API by the model that was asked.')}
      legend={lines.map((line) => ({ name: line.name, color: line.color, mark: 'line' }))}
      empty={view.records.length ? null : noRequests(t)}
      table={{
        columns: [t.c('usage', 'Period'), ...lines.map((line) => line.name), ...(lines.length > 1 ? [t.c('usage', 'Total')] : [])],
        rows: countedSteps(view).map((index) => [view.labels[index], ...lines.map((line) => whole(line.values[index])), ...(lines.length > 1 ? [whole(view.series.total[index].requests)] : [])]),
      }}
    >
      <LineChart series={series} labels={view.labels} ticks={view.ticks} formatValue={whole} formatAxis={whole} integer label={t('Requests over time')} hint={chartHint(t)} />
    </ChartCard>
  )
}

/* ——— Rankings ——— */

const measureLabel = (t: Translator, measure: Measure) => (measure === 'cost' ? t.c('usage', 'Cost') : measure === 'tokens' ? t.c('usage', 'Tokens') : t.c('usage', 'Requests'))

/**
 * The value of a row by the chosen measure, and the two other measures as its note. A cost that leaves requests
 * out, because they have no estimate, names how many: the sum alone would look complete.
 */
function rowTexts(t: Translator, totals: Totals, measure: Measure): { text: string; note: string } {
  const none = totals.unpriced === totals.requests && totals.requests > 0
  const cost = none ? t('no estimate') : money(totals.cost)
  const missing = totals.unpriced && !none ? ` · ${t('{count} without an estimate', { count: whole(totals.unpriced) })}` : ''
  const tokens = t('{tokens} tokens', { tokens: compact(tokensOf(totals)) })
  const requests = t.n(totals.requests, '{count} request', '{count} requests', { count: whole(totals.requests) })
  if (measure === 'cost') return { text: cost, note: `${requests} · ${tokens}${missing}` }
  if (measure === 'tokens') return { text: compact(tokensOf(totals)), note: `${requests} · ${cost}${missing}` }
  return { text: whole(totals.requests), note: `${tokens} · ${cost}${missing}` }
}

function RankingCard({ title, rows, empty, footer }: { title: string; rows: readonly RankedRow[]; empty: string; footer?: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col rounded-xl border bg-card p-4 shadow-xs">
      <h3 id={id} className="text-sm font-semibold tracking-tight">
        {title}
      </h3>
      {rows.length ? <RankedBars rows={rows} className="mt-4" /> : <p className="mt-4 text-sm text-muted-foreground">{empty}</p>}
      {footer ? <div className="mt-auto pt-4 text-xs text-muted-foreground">{footer}</div> : null}
    </section>
  )
}

/** The titles of the conversations this browser keeps, by id. The ledger only knows their ids. */
function useConversationTitles(): ReadonlyMap<string, string> {
  const [titles, setTitles] = useState<ReadonlyMap<string, string>>(new Map())
  useEffect(() => {
    let current = true
    void createConversationStore()
      .summaries()
      .then(
        (summaries) => current && setTitles(new Map(summaries.map((summary) => [summary.id, summary.title]))),
        () => {},
      )
    return () => {
      current = false
    }
  }, [])
  return titles
}

/** How many conversations the ranking shows. */
const TOP_CONVERSATIONS = 5

export function Breakdowns({ view }: { view: View }) {
  const t = useT()
  const [measure, setMeasure] = useState<Measure>('cost')
  const titles = useConversationTitles()
  const headingId = useId()
  const look = useModelLook()

  const models: RankedRow[] = groupsOf(view.records, (record) => record.model, measure).map((group) => ({
    key: group.key,
    label: look.name(group.key),
    value: measureOf(group.totals, measure),
    color: look.color(group.key),
    ...rowTexts(t, group.totals, measure),
  }))
  // Thinking depths have an order of their own: least to most, not largest first.
  const depths = groupsOf(view.records, (record) => record.effort, measure)
  const efforts: RankedRow[] = EFFORTS.flatMap((effort) => {
    const group = depths.find((entry) => entry.key === effort)
    return group ? [{ key: effort, label: effortLabel(t, effort), value: measureOf(group.totals, measure), ...rowTexts(t, group.totals, measure) }] : []
  })
  const conversations = groupsOf(view.records, (record) => record.conversation ?? null, measure)
  const top: RankedRow[] = conversations.slice(0, TOP_CONVERSATIONS).map((group) => {
    const title = titles.get(group.key)
    return {
      key: group.key,
      label:
        title === undefined ? (
          // The ledger knows a conversation by its id only: without its title, the day of its last request tells them apart.
          <span className="text-muted-foreground">{t('Conversation of {date}', { date: dayLabel(localDay(group.last)) })}</span>
        ) : (
          <Link to={`/assistant/${group.key}`} className="rounded-sm underline decoration-border underline-offset-[3px] outline-none hover:decoration-foreground focus-visible:ring-2 focus-visible:ring-ring/60">
            {title || t('Conversation without a title')}
          </Link>
        ),
      value: measureOf(group.totals, measure),
      ...rowTexts(t, group.totals, measure),
    }
  })
  const more = conversations.length - TOP_CONVERSATIONS
  const untitled = conversations.slice(0, TOP_CONVERSATIONS).some((group) => !titles.has(group.key))

  return (
    <section aria-labelledby={headingId} data-statistics-breakdown="">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={headingId} className="text-sm font-semibold tracking-tight">
          {t('Breakdown')}
        </h2>
        <SegmentedControl size="xs" aria-label={t('Measure of the breakdown')} value={measure} onValueChange={setMeasure} options={MEASURES.map((entry) => ({ value: entry, label: measureLabel(t, entry) }))} />
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <RankingCard title={t('By model')} rows={models} empty={noRequests(t)} />
        <RankingCard title={t('By thinking mode')} rows={efforts} empty={noRequests(t)} />
        <RankingCard
          title={t('By conversation')}
          rows={top}
          empty={noRequests(t)}
          footer={
            more > 0 || untitled ? (
              <>
                {more > 0 ? <p>{t.n(more, 'and {count} more conversation', 'and {count} more conversations')}</p> : null}
                {untitled ? <p>{desktopApp ? t('A title is shown for conversations that are kept in this application.') : t('A title is shown for conversations that are kept in this browser.')}</p> : null}
              </>
            ) : undefined
          }
        />
      </div>
    </section>
  )
}

/* ——— How the requests ended ——— */

const outcomeLabel = (t: Translator, outcome: UsageRecord['outcome']) => (outcome === 'ok' ? t('Answered') : outcome === 'stopped' ? t.c('request', 'Stopped') : outcome === 'failed' ? t.c('request', 'Failed') : t.c('request', 'Declined'))
const OUTCOME_COLORS = { ok: 'var(--success)', stopped: 'var(--muted-foreground)', failed: 'var(--destructive)', declined: 'var(--warning)' } as const
const outcomeIcon = (outcome: UsageRecord['outcome']) => (outcome === 'ok' ? <CircleCheckIcon /> : outcome === 'stopped' ? <CircleStopIcon /> : outcome === 'failed' ? <CircleXIcon /> : <BanIcon />)

export function OutcomeCard({ view }: { view: View }) {
  const t = useT()
  const id = useId()
  const { totals } = view.summary
  const counts = { ok: totals.answered, stopped: totals.stopped, failed: totals.failed, declined: totals.declined }
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col rounded-xl border bg-card p-4 shadow-xs" data-statistics-outcomes="">
      <h2 id={id} className="text-sm font-semibold tracking-tight">
        {t('How the requests ended')}
      </h2>
      <SegmentedBar
        className="mt-4"
        label={t('How the requests ended')}
        parts={(['ok', 'stopped', 'failed', 'declined'] as const).map((outcome) => ({ key: outcome, name: outcomeLabel(t, outcome), value: counts[outcome], text: whole(counts[outcome]), color: OUTCOME_COLORS[outcome], icon: outcomeIcon(outcome) }))}
      />
      {totals.partial ? (
        <p className="mt-3 text-xs text-pretty text-muted-foreground">
          {t.n(
            totals.partial,
            '{count} request ended before the API reported its output. Its output tokens, and what they cost, are not in these numbers.',
            '{count} requests ended before the API reported their output. Their output tokens, and what they cost, are not in these numbers.',
          )}
        </p>
      ) : null}
    </section>
  )
}

/* ——— Budget ——— */

export function BudgetCard({ sorted, now }: { sorted: readonly UsageRecord[]; now: number }) {
  const t = useT()
  const id = useId()
  const fieldId = useId()
  const budget = useAssistantPreferences((state) => state.budget)
  const set = useAssistantPreferences((state) => state.set)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const state = useMemo(() => budgetState(sorted, budget, now), [sorted, budget, now])
  const amount = Number(draft.replace(',', '.'))
  const valid = draft.trim() !== '' && Number.isFinite(amount) && amount > 0 && amount <= MAX_BUDGET
  const save = () => {
    if (!valid) return
    set({ budget: clampBudget(amount) })
    setEditing(false)
  }
  const edit = () => {
    setDraft(budget ? String(budget) : '')
    setEditing(true)
  }
  const over = budget > 0 && state.used > 1
  const near = budget > 0 && !over && state.used >= 0.8
  const projectedOver = budget > 0 && state.projected !== null && state.projected > budget

  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col rounded-xl border bg-card p-4 shadow-xs" data-statistics-budget="">
      <div className="flex items-start justify-between gap-3">
        <h2 id={id} className="text-sm font-semibold tracking-tight">
          {t('Monthly budget')}
        </h2>
        {budget > 0 && !editing ? (
          <Button variant="ghost" size="xs" className="-my-0.5 shrink-0 text-muted-foreground" onClick={edit}>
            {t('Change')}
          </Button>
        ) : null}
      </div>
      {editing || budget === 0 ? (
        <form
          className="mt-3"
          onSubmit={(event) => {
            event.preventDefault()
            save()
          }}
        >
          <label htmlFor={fieldId} className="text-xs text-pretty text-muted-foreground">
            {t('What the assistant may cost per month, in US dollars. The statistics compare the month with it; no request is ever stopped by it.')}
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Input id={fieldId} type="number" inputMode="decimal" min={0.01} max={MAX_BUDGET} step="any" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="20" className="h-8 w-28" />
            <Button type="submit" size="sm" disabled={!valid}>
              {t('Set budget')}
            </Button>
            {budget > 0 ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    set({ budget: 0 })
                    setEditing(false)
                  }}
                >
                  {t('Remove budget')}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
                  {t('Cancel')}
                </Button>
              </>
            ) : null}
          </div>
        </form>
      ) : (
        <>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-[22px] leading-none font-semibold tracking-tight" data-budget-spent="">
              {money(state.spent)}
            </span>
            <span className="text-xs text-muted-foreground">{t('of {budget}', { budget: money(budget) })}</span>
            <span className="ml-auto text-xs font-medium tabular-nums">{percent(state.used)}</span>
          </div>
          <Meter value={state.used} label={t('Share of the budget used this month')} className="mt-2.5" />
          {over || near ? (
            <p className={cn('mt-2.5 flex items-center gap-1.5 text-xs font-medium', over ? 'text-error-text' : 'text-foreground')} data-budget-state={over ? 'over' : 'near'}>
              <TriangleAlertIcon className="size-3.5 shrink-0" aria-hidden />
              {over ? t('The budget is used up.') : t('Most of the budget is used.')}
            </p>
          ) : null}
          <p className="mt-2.5 text-xs text-pretty text-muted-foreground" data-budget-projection="">
            {state.projected === null
              ? t('A projection for the month follows once a day of requests has been counted.')
              : projectedOver
                ? t('At the pace so far the month ends at about {amount}, above the budget.', { amount: money(state.projected) })
                : t('At the pace so far the month ends at about {amount}.', { amount: money(state.projected) })}
          </p>
          {state.unpriced ? (
            <p className="mt-1.5 text-xs text-pretty text-muted-foreground" data-budget-unpriced="">
              {t.n(state.unpriced, '{count} request has no estimate and is missing here.', '{count} requests have no estimate and are missing here.')}
            </p>
          ) : null}
        </>
      )}
    </section>
  )
}

/* ——— The requests themselves ——— */

/** Rows the table shows at first, and adds with every "show more". */
const PAGE = 25

export function RequestsTable({ view }: { view: View }) {
  const t = useT()
  const look = useModelLook()
  const id = useId()
  const [shown, setShown] = useState(PAGE)
  // Newest first.
  const newest = useMemo(() => [...view.records].reverse(), [view.records])
  const rows = newest.slice(0, shown)
  const rest = newest.length - rows.length
  const columns = [t('Started'), t.c('usage', 'Model'), t('Thinking mode'), t('Input'), t('From the cache'), t('Output'), t('Web searches'), t.c('usage', 'Cost'), t.c('usage', 'Duration'), t.c('usage', 'Outcome')]
  return (
    <section aria-labelledby={id} className="min-w-0 rounded-xl border bg-card p-4 shadow-xs" data-statistics-requests="">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id={id} className="text-sm font-semibold tracking-tight">
          {t('Requests in this period')}
        </h2>
        <span className="text-xs text-muted-foreground">{newest.length > rows.length ? t('The newest {shown} of {count}', { shown: whole(rows.length), count: whole(newest.length) }) : t.n(newest.length, '{count} request', '{count} requests', { count: whole(newest.length) })}</span>
      </div>
      {rows.length ? (
        <div role="group" aria-labelledby={id} tabIndex={0} className="mt-3 overflow-x-auto rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/60">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr>
                {columns.map((column, index) => (
                  <th key={column} scope="col" className={cn('border-b px-2.5 py-1.5 font-medium whitespace-nowrap text-muted-foreground', index >= 3 && index <= 8 && 'text-right')}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((record) => (
                <tr key={record.id} className="border-b border-separator last:border-b-0" data-request-outcome={record.outcome}>
                  <td className="px-2.5 py-1.5 whitespace-nowrap tabular-nums">{momentLabel(record.at)}</td>
                  <td className="px-2.5 py-1.5 whitespace-nowrap">
                    {look.name(record.model)}
                    {record.answeredBy ? <span className="text-muted-foreground"> {t('(answered by {model})', { model: look.name(record.answeredBy) })}</span> : null}
                  </td>
                  <td className="px-2.5 py-1.5 whitespace-nowrap">{effortLabel(t, record.effort)}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">{whole(record.input + record.cacheRead + record.cacheWrite)}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">{whole(record.cacheRead)}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">{record.partial ? '–' : whole(record.output)}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">{whole(record.searches)}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">{record.cost === null ? '–' : `${record.partial && record.cost > 0 ? '≥ ' : ''}${money(record.cost)}`}</td>
                  <td className="px-2.5 py-1.5 text-right tabular-nums">{duration(record.ms)}</td>
                  <td className="px-2.5 py-1.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="[&_svg]:size-3.5" style={{ color: OUTCOME_COLORS[record.outcome] }} aria-hidden>
                        {outcomeIcon(record.outcome)}
                      </span>
                      {outcomeLabel(t, record.outcome)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">{noRequests(t)}</p>
      )}
      {rest > 0 ? (
        <div className="mt-3 flex justify-center">
          <Button variant="outline" size="sm" onClick={() => setShown((count) => count + PAGE)}>
            {t('Show {count} more', { count: whole(Math.min(PAGE, rest)) })}
          </Button>
        </div>
      ) : null}
    </section>
  )
}
