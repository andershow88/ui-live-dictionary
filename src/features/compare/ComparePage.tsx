import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowLeftRightIcon, Columns2Icon, LinkIcon, PauseIcon, PlayIcon, RotateCcwIcon, SlidersHorizontalIcon, UnlinkIcon } from 'lucide-react'
import type { AnyPattern, PatternConfig } from '@/registry/types'
import { usePatternLookup, usePatterns } from '@/registry/localize'
import { DIFFICULTIES, ENVIRONMENTS, PERFORMANCE_CLASSES, TRIGGERS, MOTION_TYPES } from '@/registry/taxonomy'
import { DemoStage, useController, useControllerSnapshot } from '@/components/preview/DemoStage'
import { useDocsModule } from '@/components/preview/demo-module'
import { useSettings } from '@/stores/settings'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Select, Popover, PopoverContent, PopoverTrigger } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { SectionLabel } from '@/components/ui/misc'
import { Tip } from '@/components/ui/tooltip'
import { ParameterPanel } from '@/features/inspector/ParameterPanel'
import { loadDocs } from '@/components/preview/demo-module'
import { SPEEDS } from '@/stores/settings'
import { cn } from '@/lib/utils'
import { formatNumber, msg, useT } from '@/i18n'

/**
 * Suggested comparisons (spec §29C). Same-pattern comparisons open the inspector's Compare mode. Labels and notes
 * are English source texts, translated where they are shown.
 */
const SUGGESTIONS: Array<{ label: string; a: string; b?: string; note?: string }> = [
  { label: msg('Magnetic Button vs. 3D Tilt Card'), a: 'magnetic-button', b: 'tilt-card' },
  { label: msg('Position-Based vs. Velocity-Based Tilt'), a: 'tilt-card', b: 'velocity-tilt' },
  { label: msg('Skeleton Loading vs. Progress Indication'), a: 'skeleton-to-content', b: 'button-to-progress' },
  { label: msg('Shared Element vs. Standard Page Transition'), a: 'shared-element-transition', note: msg('Opens the before/after comparison inside the pattern.') },
  { label: msg('CSS Transitions vs. Spring Animations'), a: 'sliding-indicator', b: 'magnetic-button', note: msg('Duration-based easing vs. physics — see also Motion Lab → Curves.') },
  { label: msg('Smooth vs. Instant Scrolling'), a: 'smooth-scrolling', note: msg('Opens the before/after comparison inside the pattern.') },
  { label: msg('Fitts’s Law vs. Hick–Hyman Law'), a: 'fitts-law', b: 'hick-hyman-law' },
  { label: msg('Dropdown Menu vs. Origin-Aware Menu'), a: 'dropdown-menu', b: 'origin-aware-menu' },
]

export function ComparePage() {
  const [params, setParams] = useSearchParams()
  const t = useT()
  // Names, descriptions and techniques in the application language.
  const patterns = usePatterns()
  const find = usePatternLookup()
  const a = find(params.get('a') ?? '') ?? find('magnetic-button') ?? patterns[0]
  const bCandidate = find(params.get('b') ?? '')
  const b = bCandidate && bCandidate.slug !== a.slug ? bCandidate : (find(a.relatedPatterns[0]?.slug) ?? patterns.find((p) => p.slug !== a.slug)!)
  const defaultSpeed = useSettings((s) => s.defaultSpeed)
  const left = useController({ mode: 'automatic', speed: defaultSpeed })
  const right = useController({ mode: 'automatic', speed: defaultSpeed })
  const leftSnap = useControllerSnapshot(left)
  const rightSnap = useControllerSnapshot(right)
  const [synced, setSynced] = useState(true)
  const [configA, setConfigA] = useState<PatternConfig>(() => ({ ...a.defaults }))
  const [configB, setConfigB] = useState<PatternConfig>(() => ({ ...b.defaults }))
  const [keyA, setKeyA] = useState(a.slug)
  const [keyB, setKeyB] = useState(b.slug)
  if (keyA !== a.slug) {
    setKeyA(a.slug)
    setConfigA({ ...a.defaults })
  }
  if (keyB !== b.slug) {
    setKeyB(b.slug)
    setConfigB({ ...b.defaults })
  }

  const options = useMemo(() => patterns.map((p) => ({ value: p.slug, label: p.name })), [patterns])
  const setPair = (nextA: string, nextB: string) => setParams({ a: nextA, b: nextB }, { replace: true })
  const both = [left, right]
  const playing = leftSnap.status === 'playing' || rightSnap.status === 'playing'
  const paused = leftSnap.status === 'paused' || rightSnap.status === 'paused'

  return (
    <Page wide>
      <PageHeader
        title={t('Compare Patterns')}
        icon={<Columns2Icon />}
        description={t('Two live canvases side by side — play them in sync or independently, tune each one, and compare implementation, use cases, accessibility and performance.')}
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">{t('Suggested:')}</span>
        {SUGGESTIONS.map((suggestion) =>
          suggestion.b ? (
            <button
              key={suggestion.label}
              type="button"
              onClick={() => setPair(suggestion.a, suggestion.b!)}
              title={suggestion.note ? t(suggestion.note) : undefined}
              className={cn(
                'inline-flex h-7 items-center rounded-full border px-2.5 text-[12.5px] transition-colors hover:bg-secondary',
                a.slug === suggestion.a && b.slug === suggestion.b ? 'border-(--chip-on-border) bg-(--chip-on) font-semibold' : 'bg-secondary/60',
              )}
            >
              {t(suggestion.label)}
            </button>
          ) : (
            <Link
              key={suggestion.label}
              to={`/patterns/${suggestion.a}?mode=compare`}
              title={suggestion.note ? t(suggestion.note) : undefined}
              className="inline-flex h-7 items-center rounded-full border bg-secondary/60 px-2.5 text-[12.5px] transition-colors hover:bg-secondary"
            >
              {t(suggestion.label)}
            </Link>
          ),
        )}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {[
          { pattern: a, controller: left, config: configA, setConfig: setConfigA, side: 'a' as const },
          { pattern: b, controller: right, config: configB, setConfig: setConfigB, side: 'b' as const },
        ].map(({ pattern, controller, config, setConfig, side }) => (
          <CompareColumn
            key={side}
            pattern={pattern}
            controller={controller}
            config={config}
            onConfigChange={setConfig}
            options={options.filter((o) => o.value !== (side === 'a' ? b.slug : a.slug))}
            onPatternChange={(slug) => (side === 'a' ? setPair(slug, b.slug) : setPair(a.slug, slug))}
            synced={synced}
            isolateFocus={side === 'b'}
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-card px-3 py-2.5 ring-card">
        <Button
          size="sm"
          className="min-w-[124px] rounded-full"
          onClick={() => {
            if (playing) both.forEach((c) => c.pause())
            else if (paused) both.forEach((c) => c.resume())
            else both.forEach((c) => c.replay())
          }}
        >
          {playing ? <PauseIcon className="fill-current" /> : <PlayIcon className="fill-current" />}
          {playing ? t('Pause Both') : paused ? t('Resume Both') : t('Play Both')}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => both.forEach((c) => c.replay())}>
          <RotateCcwIcon /> {t('Replay Both')}
        </Button>
        <Tip label={synced ? t('Both canvases start together') : t('Each canvas has its own play button')}>
          <Button variant="ghost" size="sm" aria-pressed={synced} onClick={() => setSynced(!synced)}>
            {synced ? <LinkIcon /> : <UnlinkIcon />} {synced ? t('Synchronized') : t('Independent')}
          </Button>
        </Tip>
        <Button variant="ghost" size="sm" onClick={() => setPair(b.slug, a.slug)}>
          <ArrowLeftRightIcon /> {t('Swap')}
        </Button>
        <div className="flex-1" />
        <span className="text-xs text-muted-foreground">{t('Shared speed')}</span>
        <SegmentedControl
          value={String(leftSnap.speed)}
          onValueChange={(value) => both.forEach((c) => c.setSpeed(Number(value)))}
          options={SPEEDS.map((s) => ({ value: String(s), label: `${formatNumber(s)}×` }))}
          aria-label={t('Shared playback speed')}
          size="sm"
        />
      </div>

      <ComparisonTable a={a} b={b} />
    </Page>
  )
}

function CompareColumn({
  pattern,
  controller,
  config,
  onConfigChange,
  options,
  onPatternChange,
  synced,
  isolateFocus,
}: {
  pattern: AnyPattern
  controller: ReturnType<typeof useController>
  config: PatternConfig
  onConfigChange: (config: PatternConfig) => void
  options: Array<{ value: string; label: string }>
  onPatternChange: (slug: string) => void
  synced: boolean
  /** See DemoStage: the second column plays without taking the page's focus. */
  isolateFocus: boolean
}) {
  const snapshot = useControllerSnapshot(controller)
  const t = useT()
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center gap-2">
        <Select value={pattern.slug} onValueChange={onPatternChange} options={options} aria-label={t('Pattern')} triggerClassName="h-8 font-medium" className="max-h-80" />
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" aria-label={t('Configure {name}', { name: pattern.name })}>
              <SlidersHorizontalIcon /> {t('Configure')}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="max-h-[70vh] w-[300px] overflow-y-auto">
            <ParameterPanel pattern={pattern} config={config} onChange={onConfigChange} getPrompt={async () => (await loadDocs(pattern)).prompt(config)} />
          </PopoverContent>
        </Popover>
        <Button asChild variant="ghost" size="sm">
          <Link to={`/patterns/${pattern.slug}`}>{t('Open')}</Link>
        </Button>
      </div>
      {/* Never below 400 px, the height every stage layout is written for (docs/PATTERN_AUTHORING.md). */}
      <div className="relative h-[clamp(400px,46vh,460px)] overflow-hidden rounded-xl ring-1 ring-canvas-border">
        <DemoStage
          key={pattern.slug}
          pattern={pattern}
          controller={controller}
          config={config}
          size="stage"
          className="size-full"
          label={t('{name} preview', { name: pattern.name })}
          onTakeOver={pattern.supports.manual ? () => controller.setMode('manual') : undefined}
          isolateFocus={isolateFocus}
        />
        {!synced ? (
          <div className="absolute bottom-2.5 left-2.5 z-30">
            <Button variant="outline" size="xs" className="bg-card/90 backdrop-blur-md" onClick={() => controller.togglePlay()}>
              {snapshot.status === 'playing' ? t('Pause') : snapshot.status === 'paused' ? t('Resume') : t('Play')}
            </Button>
          </div>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 z-20 h-0.5 bg-muted">
          <div className="h-full bg-foreground/60" style={{ width: `${snapshot.progress * 100}%` }} />
        </div>
      </div>
    </div>
  )
}

function ComparisonTable({ a, b }: { a: AnyPattern; b: AnyPattern }) {
  const docsA = useDocsModule(a).module?.documentation
  const docsB = useDocsModule(b).module?.documentation
  const t = useT()
  const rows: Array<{ label: string; render: (p: AnyPattern, d: typeof docsA) => React.ReactNode }> = [
    { label: t('What it is'), render: (p) => p.description },
    { label: t('Trigger'), render: (p) => `${p.trigger} (${p.classification.triggers.map((trigger) => t(TRIGGERS[trigger])).join(', ')})` },
    { label: t('Motion'), render: (p) => p.classification.motion.map((m) => t(MOTION_TYPES[m])).join(', ') || '—' },
    { label: t('Implementation'), render: (p) => <List items={p.techniques} /> },
    { label: t('Technology'), render: (p) => p.classification.environments.map((e) => t(ENVIRONMENTS[e])).join(', ') },
    { label: t('CSS & APIs'), render: (p) => <Mono items={[...p.cssProperties, ...p.jsApis]} /> },
    { label: t('Use cases'), render: (_p, d) => (d ? <List items={d.useCases.map((u) => `${u.context}: ${u.example}`)} /> : <Loading />) },
    { label: t('Accessibility'), render: (_p, d) => (d ? <List items={d.technical.accessibility} /> : <Loading />) },
    {
      label: t('Performance'),
      render: (p, d) => (
        <>
          <div className="font-medium">{t(PERFORMANCE_CLASSES[p.classification.performance])}</div>
          <div className="text-muted-foreground">{p.classification.performanceNote}</div>
          {d ? <List items={d.technical.performance} /> : null}
        </>
      ),
    },
    { label: t('Difficulty'), render: (p) => t(DIFFICULTIES[p.difficulty]) },
  ]
  return (
    <section className="mt-8" aria-label={t('Side-by-side comparison')}>
      <SectionLabel className="mb-3">{t('Side by side')}</SectionLabel>
      {/* A table that is wider than its place scrolls sideways: the keyboard reaches what scrolls. */}
      <div role="group" aria-label={t('Side by side')} tabIndex={0} className="overflow-x-auto rounded-xl bg-card ring-card">
        <table className="w-full min-w-[720px] table-fixed text-left text-[13px]">
          <thead className="border-b">
            <tr>
              <th className="w-[150px] px-4 py-3" />
              <th className="px-4 py-3 text-[14px] font-semibold">{a.name}</th>
              <th className="px-4 py-3 text-[14px] font-semibold">{b.name}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-separator align-top">
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="px-4 py-3 text-[12.5px] font-medium text-muted-foreground">
                  {row.label}
                </th>
                <td className="px-4 py-3 leading-relaxed">{row.render(a, docsA)}</td>
                <td className="px-4 py-3 leading-relaxed">{row.render(b, docsB)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-1 space-y-1">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span className="mt-[7px] size-1 shrink-0 rounded-full bg-muted-foreground" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function Mono({ items }: { items: string[] }) {
  if (!items.length) return <span className="text-muted-foreground">—</span>
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((item) => (
        <code key={item} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11.5px]">
          {item}
        </code>
      ))}
    </div>
  )
}

function Loading() {
  return <span className="inline-block h-3 w-32 animate-pulse rounded bg-muted" />
}
