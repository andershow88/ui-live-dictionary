import { useEffect, useId, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { BotMessageSquareIcon, ChartColumnIcon, ChevronDownIcon, DownloadIcon, FlaskConicalIcon, RefreshCwIcon, ServerOffIcon, Trash2Icon, TriangleAlertIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/controls'
import { ConfirmDialog } from '@/components/ui/dialog'
import { HoldButton } from '@/components/ui/hold'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/menu'
import { Badge, EmptyState } from '@/components/ui/misc'
import { SegmentedControl } from '@/components/ui/segmented'
import { Tip } from '@/components/ui/tooltip'
import { useMediaQuery } from '@/hooks/use-media'
import { useT, type Translator } from '@/i18n'
import { isoDate, parseIsoDate } from '@/lib/calendar'
import { downloadJson, downloadText } from '@/lib/clipboard'
import { desktopApp } from '@/lib/desktop-app'
import { cn } from '@/lib/utils'
import { restartText } from '../wording'
import { clearUsage } from '../api'
import { useAssistantPreferences } from '../preferences'
import { estimateNote, useCustomModels } from '../models'
import { PRICES_AS_OF, type UsageRecord } from '../protocol'
import { useAssistantServer } from '../server'
import { MAX_CUSTOM_DAYS, daysIn } from './aggregate'
import { csvStyleOf, exportName, toCsv } from './export'
import { dayLabel, rangeLabel, whole } from './format'
import { RANGE_CHOICES, STEP_CHOICES, type RangeChoice, type StepChoice } from './options'
import { Breakdowns, BudgetCard, CostChart, OutcomeCard, RequestsChart, RequestsTable, Tiles, TokensChart } from './sections'
import { useUsage } from './use-usage'
import { buildView, type View } from './view'

function rangeChoiceLabel(t: Translator, choice: RangeChoice): string {
  switch (choice) {
    case 'today':
      return t.c('period', 'Today')
    case '7d':
      return t('7 days')
    case '30d':
      return t('30 days')
    case '90d':
      return t('90 days')
    case 'month':
      return t('This month')
    case 'year':
      return t('This year')
    case 'all':
      return t('All time')
    case 'custom':
      return t.c('period', 'Custom')
  }
}

function stepChoiceLabel(t: Translator, choice: StepChoice): string {
  switch (choice) {
    case 'auto':
      return t.c('step', 'Auto')
    case 'hour':
      return t.c('step', 'Hour')
    case 'day':
      return t.c('step', 'Day')
    case 'week':
      return t.c('step', 'Week')
    case 'month':
      return t.c('step', 'Month')
  }
}

/**
 * A date that is typed part by part. While the field has the focus it shows what is being typed; only a
 * complete date within the limits is taken over, so a year half typed ("0002") never moves the range.
 */
function DateField({ label, value, min, max, onCommit }: { label: string; value: string; min: string; max: string; onCommit: (value: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <Input
      type="date"
      aria-label={label}
      value={draft ?? value}
      min={min}
      max={max}
      className="h-7 w-[9.25rem] px-2 text-[0.8rem] tabular-nums"
      onChange={(event) => {
        const text = event.target.value
        setDraft(text)
        // ISO dates of four-digit years compare like the days they stand for.
        if (/^\d{4}-\d{2}-\d{2}$/.test(text) && text >= min && text <= max) onCommit(text)
      }}
      onBlur={() => setDraft(null)}
    />
  )
}

/** The range and the step everything on the page is computed for: one row above all of it. */
function Filters({ view }: { view: View }) {
  const t = useT()
  // Eight periods do not fit a narrow window as buttons: there they are a menu.
  const roomy = useMediaQuery('(min-width: 1024px)')
  const choice = useAssistantPreferences((state) => state.statisticsRange)
  const step = useAssistantPreferences((state) => state.statisticsStep)
  const set = useAssistantPreferences((state) => state.set)
  const stepLabelId = useId()

  const pickRange = (next: RangeChoice) =>
    // A range chosen by hand starts from the one on screen.
    set(next === 'custom' ? { statisticsRange: 'custom', statisticsFrom: isoDate(view.range.from), statisticsTo: isoDate(view.range.to) } : { statisticsRange: next })
  const setFrom = (text: string) => {
    const from = parseIsoDate(text)
    if (from !== null) set({ statisticsFrom: isoDate(from), statisticsTo: isoDate(Math.max(view.range.to, from)) })
  }
  const setTo = (text: string) => {
    const to = parseIsoDate(text)
    if (to !== null) set({ statisticsTo: isoDate(to), statisticsFrom: isoDate(Math.min(view.range.from, to)) })
  }

  const shownStep: StepChoice = step !== 'auto' && view.choices.includes(step) ? step : 'auto'
  const stepOptions = STEP_CHOICES.map((value) => {
    const fits = value === 'auto' || view.choices.includes(value)
    return { value, label: stepChoiceLabel(t, value), disabled: !fits, title: fits ? undefined : t('This step does not fit the chosen period.') }
  })
  const days = daysIn(view.range)
  const length = t.n(days, '{count} day', '{count} days', { count: whole(days) })
  const earliest = isoDate(view.today - (MAX_CUSTOM_DAYS - 1))
  const latest = isoDate(view.today)

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2.5" data-statistics-filters="">
      {roomy ? (
        <SegmentedControl size="sm" aria-label={t.c('usage', 'Period')} value={choice} onValueChange={pickRange} options={RANGE_CHOICES.map((value) => ({ value, label: rangeChoiceLabel(t, value) }))} />
      ) : (
        <Select
          size="sm"
          aria-label={t.c('usage', 'Period')}
          value={choice}
          onValueChange={(value) => pickRange(value as RangeChoice)}
          options={RANGE_CHOICES.map((value) => ({ value, label: rangeChoiceLabel(t, value) }))}
          triggerClassName="w-auto min-w-[9.5rem]"
        />
      )}
      {choice === 'custom' ? (
        <div className="flex items-center gap-1.5" role="group" aria-label={t('Start and end of the period')}>
          <DateField label={t.c('period', 'From')} value={isoDate(view.range.from)} min={earliest} max={latest} onCommit={setFrom} />
          <span className="text-xs text-muted-foreground" aria-hidden>
            –
          </span>
          <DateField label={t.c('period', 'To')} value={isoDate(view.range.to)} min={earliest} max={latest} onCommit={setTo} />
        </div>
      ) : null}
      <span className="text-xs text-muted-foreground tabular-nums" data-statistics-range="">
        {choice === 'custom' ? length : `${rangeLabel(view.range)} · ${length}`}
        {/* A period that reaches back before the first counted request: the charts are empty there, not zero. */}
        {view.first !== null && view.range.from < view.first ? ` · ${t('counted since {date}', { date: dayLabel(view.first) })}` : ''}
      </span>
      <div className="ml-auto flex items-center gap-2">
        <span id={stepLabelId} className="text-xs text-muted-foreground">
          {t('Step')}
        </span>
        {roomy ? (
          <SegmentedControl size="sm" aria-label={t('Step')} value={shownStep} onValueChange={(value) => set({ statisticsStep: value })} options={stepOptions} />
        ) : (
          <Select
            size="sm"
            aria-label={t('Step')}
            value={shownStep}
            onValueChange={(value) => set({ statisticsStep: value as StepChoice })}
            // The menu has no disabled entries: it offers what fits.
            options={stepOptions.filter((option) => !option.disabled).map(({ value, label }) => ({ value, label }))}
            triggerClassName="w-auto min-w-[6.5rem]"
          />
        )}
      </div>
    </div>
  )
}

/** Where the numbers come from and what they are not. */
function Footnote({ view, mock, location }: { view: View; mock: boolean; location: string | null }) {
  const t = useT()
  const custom = useCustomModels()
  return (
    <footer className="mt-6 space-y-1 border-t pt-4 text-xs text-pretty text-muted-foreground" data-statistics-footnote="">
      {view.first !== null ? <p>{t('Counted since {date}. Requests made before that are not included.', { date: dayLabel(view.first) })}</p> : null}
      <p>{estimateNote(t, custom)}</p>
      <p>
        {t('A record holds numbers and settings only: never a message, an image or the API key.')}{' '}
        {mock || !location
          ? t('In test mode the records are kept in memory and are gone when the server stops.')
          : t.rich('They are kept on this computer in <code>{location}</code>.', { code: (children) => <code className="rounded bg-muted px-1 py-px font-mono text-[11px]">{children}</code> }, { location })}
      </p>
    </footer>
  )
}

function Dashboard({ view, mock, location, sorted }: { view: View; mock: boolean; location: string | null; sorted: readonly UsageRecord[] }) {
  const budget = useAssistantPreferences((state) => state.budget)
  return (
    <>
      <Filters view={view} />
      <div className="mt-4 space-y-4">
        <Tiles view={view} />
        <div className="grid gap-4 xl:grid-cols-2">
          <CostChart view={view} budget={budget} />
          <TokensChart view={view} />
          <RequestsChart view={view} />
        </div>
        <Breakdowns view={view} />
        <div className="grid gap-4 lg:grid-cols-2">
          <OutcomeCard view={view} />
          <BudgetCard sorted={sorted} now={view.now} />
        </div>
        <RequestsTable view={view} />
      </div>
      <Footnote view={view} mock={mock} location={location} />
    </>
  )
}

/** The usage of the assistant over time: Assistant → Statistics. */
export function StatisticsPage() {
  const t = useT()
  const { state, refreshing, refresh, emptied } = useUsage()
  const custom = useCustomModels()
  // The names, the colours and the origin of the prices come from the list of models, which the assistant's status brings.
  useEffect(() => {
    const { server, refresh: load } = useAssistantServer.getState()
    if (server.phase === 'loading') void load()
  }, [])
  const choice = useAssistantPreferences((preferences) => preferences.statisticsRange)
  const from = useAssistantPreferences((preferences) => preferences.statisticsFrom)
  const to = useAssistantPreferences((preferences) => preferences.statisticsTo)
  const step = useAssistantPreferences((preferences) => preferences.statisticsStep)
  const [confirming, setConfirming] = useState(false)

  const ready = state.phase === 'ready' ? state : null
  // Weeks begin where the language expects them to.
  const weekStart = t.language === 'de' ? 'monday' : 'sunday'
  const language = t.language
  const view = useMemo(
    () => (ready ? buildView({ sorted: ready.records, now: ready.at, choice, from, to, step, weekStart }) : null),
    // The names of the steps are written in the application language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, choice, from, to, step, weekStart, language],
  )

  const update = async () => {
    if (!(await refresh())) toast.error(t('The statistics could not be updated'), { description: t('The numbers on screen are the ones read last.') })
  }
  const reset = async () => {
    try {
      await clearUsage()
    } catch {
      return void toast.error(t('The statistics could not be deleted'))
    }
    // The server confirmed it: the page is empty without having to read the ledger again.
    emptied()
    toast.success(t('The statistics were deleted'))
  }
  const exportCsv = () => view && downloadText(exportName(view.range, 'csv'), toCsv(view.records, csvStyleOf()), 'text/csv;charset=utf-8')
  const exportJson = () => view && downloadJson(exportName(view.range, 'json'), { exported: new Date().toISOString(), from: isoDate(view.range.from), to: isoDate(view.range.to), pricesAsOf: custom ? null : PRICES_AS_OF, records: view.records })

  const counted = !!ready && ready.records.length > 0
  return (
    <Page wide data-statistics-page={state.phase}>
      <PageHeader
        icon={<ChartColumnIcon />}
        title={t('AI statistics')}
        description={t('What the assistant used: requests, tokens and estimated cost, counted on this computer.')}
        actions={
          ready ? (
            <>
              {ready.mock ? (
                <Tip label={t('The server answers from a test script. No AI model is called.')}>
                  <Badge variant="warning" className="shrink-0">
                    <FlaskConicalIcon aria-hidden />
                    {t('Test mode')}
                  </Badge>
                </Tip>
              ) : null}
              <Tip label={t('Refresh')}>
                <Button variant="ghost" size="icon-sm" aria-label={t('Refresh')} onClick={() => void update()} disabled={refreshing}>
                  <RefreshCwIcon className={cn(refreshing && 'motion-safe:animate-spin')} />
                </Button>
              </Tip>
              {counted ? (
                <>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" disabled={!view?.records.length}>
                        <DownloadIcon />
                        {t('Export')}
                        <ChevronDownIcon className="text-muted-foreground" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={exportCsv}>{t('Requests of this period as CSV')}</DropdownMenuItem>
                      <DropdownMenuItem onSelect={exportJson}>{t('Requests of this period as JSON')}</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <HoldButton variant="ghost" size="icon-sm" tip={t('Delete the statistics…')} aria-label={t('Delete the statistics…')} onAsk={() => setConfirming(true)} onConfirm={() => void reset()}>
                    <Trash2Icon />
                  </HoldButton>
                </>
              ) : null}
            </>
          ) : null
        }
      />

      {state.phase === 'loading' ? (
        <p role="status" className="py-24 text-center text-sm text-muted-foreground">
          {t('Loading…')}
        </p>
      ) : state.phase === 'unavailable' ? (
        desktopApp ? (
          <EmptyState icon={<ServerOffIcon />} title={t('The statistics could not be loaded')} description={restartText(t)} />
        ) : (
          <EmptyState
            icon={<ServerOffIcon />}
            title={t('The statistics need the local server')}
            description={t.rich('Start the application with <code>npm run dev</code> or <code>npm run preview</code>. Requests are counted by the local server, so a static copy of the site has no statistics.', {
              code: (children) => <code className="rounded bg-muted px-1 py-px font-mono text-[12px]">{children}</code>,
            })}
          />
        )
      ) : state.phase === 'failed' ? (
        <EmptyState icon={<TriangleAlertIcon />} title={t('The statistics could not be loaded')} description={desktopApp ? t('The application did not answer as expected.') : t('The local server did not answer as expected.')}>
          <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={refreshing}>
            {t('Try again')}
          </Button>
        </EmptyState>
      ) : !counted || !view ? (
        <>
          <EmptyState
            icon={<ChartColumnIcon />}
            title={t('No requests counted yet')}
            description={t('From now on every request the assistant sends to the API is counted here: its tokens, its estimated cost and how long it took. Messages and images are never stored.')}
          >
            <Button asChild variant="outline" size="sm">
              <Link to="/assistant">
                <BotMessageSquareIcon />
                {t('Open the assistant')}
              </Link>
            </Button>
          </EmptyState>
          {ready?.mock ? <p className="text-center text-xs text-muted-foreground">{t('In test mode the records are kept in memory and are gone when the server stops.')}</p> : null}
        </>
      ) : (
        <Dashboard view={view} mock={ready!.mock} location={ready!.location} sorted={ready!.records} />
      )}

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('Delete the statistics?')}
        description={t('Every counted request is removed from this computer, and counting starts again with the next one. Conversations stay. This cannot be undone.')}
        confirmLabel={t('Delete statistics')}
        onConfirm={() => void reset()}
      />
    </Page>
  )
}
