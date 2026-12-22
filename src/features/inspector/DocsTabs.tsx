import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Tabs as TabsPrimitive } from 'radix-ui'
import {
  AlertTriangleIcon,
  ArrowUpRightIcon,
  CheckCircle2Icon,
  Columns2Icon,
  ExternalLinkIcon,
  InfoIcon,
  Link2Icon,
  PackageIcon,
  SparklesIcon,
  XCircleIcon,
} from 'lucide-react'
import type { AnyPattern, ImplementationExample, PatternConfig } from '@/registry/types'
import { usePatternLookup } from '@/registry/localize'
import { getCategory } from '@/registry/categories'
import { DIFFICULTIES, ENVIRONMENTS, LEARNING_STATES, MOTION_TYPES, NAME_STATUSES, PATTERN_TYPES, PERFORMANCE_CLASSES, PERSONAL_STATUSES, PLATFORMS, TRIGGERS } from '@/registry/taxonomy'
import type { LearningState, PersonalStatus } from '@/registry/taxonomy'
import { describeConfig, formatValue } from '@/engine/configuration/schema'
import { useDocsModule } from '@/components/preview/demo-module'
import { NOTE_LENGTH, useLibrary } from '@/stores/library'
import { Button } from '@/components/ui/button'
import { CodeBlock, LANGUAGE_LABELS } from '@/components/ui/code-block'
import { CopyButton, SectionLabel } from '@/components/ui/misc'
import { Select, Textarea } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { RichText } from '@/features/docs/RichText'
import { DOCS_TABS, type DocsTab } from './docs-tabs'
import { DocsSkeleton } from './DocsPlaceholder'
import { NameStatusBadge } from './NameStatusBadge'
import { cn, formatRelativeTime } from '@/lib/utils'
import { useT } from '@/i18n'
import { AddToCollectionMenu } from './AddToCollectionMenu'


/** Tab panels are focusable (Radix sets tabIndex 0), so they need a visible focus indicator. */
const PANEL_CLASS = 'rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-focus'
export function DocsTabs({
  pattern,
  config,
  tab,
  onTabChange,
  shareUrl,
}: {
  pattern: AnyPattern
  config: PatternConfig
  tab: DocsTab
  onTabChange: (tab: DocsTab) => void
  shareUrl: string
}) {
  const { module, error, retry } = useDocsModule(pattern)
  const t = useT()
  return (
    <TabsPrimitive.Root value={tab} onValueChange={(value) => onTabChange(value as DocsTab)} className="min-w-0">
      <TabsPrimitive.List aria-label={t('Documentation')} className="no-scrollbar -mx-1 flex gap-0.5 overflow-x-auto border-b px-1">
        {DOCS_TABS.map((entry) => (
          <TabsPrimitive.Trigger
            key={entry.value}
            value={entry.value}
            className="relative h-10 shrink-0 rounded-t-md px-3 text-[13px] font-medium whitespace-nowrap text-muted-foreground transition-colors duration-(--duration-hover) outline-hidden hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 data-[state=active]:text-foreground data-[state=active]:after:absolute data-[state=active]:after:inset-x-2 data-[state=active]:after:-bottom-px data-[state=active]:after:h-0.5 data-[state=active]:after:rounded-full data-[state=active]:after:bg-foreground"
          >
            {t(entry.label)}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      <div className="pt-6 pb-16">
        {error ? (
          <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            {t('The documentation could not be loaded.')}{' '}
            <Button variant="link" size="sm" onClick={retry}>
              {t('Try again')}
            </Button>
          </div>
        ) : !module ? (
          <DocsSkeleton />
        ) : (
          <>
            <TabsPrimitive.Content value="overview" className={PANEL_CLASS}>
              <OverviewTab pattern={pattern} docs={module.documentation} />
            </TabsPrimitive.Content>
            <TabsPrimitive.Content value="playground" className={PANEL_CLASS}>
              <PlaygroundTab pattern={pattern} config={config} />
            </TabsPrimitive.Content>
            <TabsPrimitive.Content value="implementation" className={PANEL_CLASS}>
              <ImplementationTab pattern={pattern} docs={module.documentation} examples={module.implementation(config)} />
            </TabsPrimitive.Content>
            <TabsPrimitive.Content value="best-practices" className={PANEL_CLASS}>
              <BestPracticesTab docs={module.documentation} />
            </TabsPrimitive.Content>
            <TabsPrimitive.Content value="related" className={PANEL_CLASS}>
              <RelatedTab pattern={pattern} />
            </TabsPrimitive.Content>
            <TabsPrimitive.Content value="use" className={PANEL_CLASS}>
              <UseThisPatternTab pattern={pattern} config={config} module={module} shareUrl={shareUrl} />
            </TabsPrimitive.Content>
            <TabsPrimitive.Content value="notes" className={PANEL_CLASS}>
              <NotesTab pattern={pattern} />
            </TabsPrimitive.Content>
          </>
        )}
      </div>
    </TabsPrimitive.Root>
  )
}

/* ——— Building blocks ——— */

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('min-w-0', className)}>
      <h3 className="mb-2 text-[14px] font-semibold tracking-[-0.01em]">{title}</h3>
      {children}
    </section>
  )
}

function Prose({ children }: { children: string }) {
  return (
    <p className="max-w-[72ch] text-[13.5px] leading-[1.65] text-pretty text-foreground/90">
      <RichText text={children} />
    </p>
  )
}

function BulletList({ items, icon, tone }: { items: string[]; icon?: React.ReactNode; tone?: 'good' | 'bad' | 'neutral' }) {
  if (!items.length) return <p className="text-[13px] text-muted-foreground">—</p>
  return (
    <ul className="max-w-[72ch] space-y-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-[13.5px] leading-[1.6]">
          <span className={cn('mt-[3px] shrink-0 [&_svg]:size-4', tone === 'good' ? 'text-success' : tone === 'bad' ? 'text-error' : 'text-muted-foreground')} aria-hidden>
            {icon ?? <span className="mt-[5px] block size-1.5 rounded-full bg-current opacity-60" />}
          </span>
          <span className="min-w-0">
            <RichText text={item} />
          </span>
        </li>
      ))}
    </ul>
  )
}

function Chips({ items, mono }: { items: string[]; mono?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item} className={cn('inline-flex h-6 items-center rounded-md border bg-secondary/60 px-2 text-[12px]', mono && 'font-mono text-[11.5px]')}>
          {item}
        </span>
      ))}
    </div>
  )
}

function KeyValue({ rows }: { rows: Array<[string, React.ReactNode]> }) {
  return (
    <dl className="grid grid-cols-[minmax(110px,max-content)_1fr] items-baseline gap-x-5 gap-y-2 text-[13px]">
      {rows.map(([key, value]) => (
        <div key={key} className="contents">
          <dt className="text-muted-foreground">{key}</dt>
          <dd className="min-w-0">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/* ——— Overview ——— */

function OverviewTab({ pattern, docs }: { pattern: AnyPattern; docs: NonNullable<ReturnType<typeof useDocsModule>['module']>['documentation'] }) {
  const c = pattern.classification
  const t = useT()
  return (
    <div className="grid gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-7">
        <Section title={t('What it is')}>
          <Prose>{docs.overview.whatItIs}</Prose>
        </Section>
        <Section title={t('How it works')}>
          <Prose>{docs.overview.howItWorks}</Prose>
        </Section>
        <div className="grid gap-7 md:grid-cols-2">
          <Section title={t('Trigger')}>
            <Prose>{docs.overview.trigger}</Prose>
          </Section>
          <Section title={t('Why it is useful')}>
            <Prose>{docs.overview.whyUseful}</Prose>
          </Section>
        </div>
        <Section title={t('How it feels')}>
          <Prose>{docs.overview.userExperience}</Prose>
        </Section>
        <Section title={t('Commonly used in')}>
          <Chips items={docs.overview.commonlyUsed} />
        </Section>
        {docs.useCases.length ? (
          <Section title={t('Practical use cases')}>
            <div className="overflow-hidden rounded-xl ring-card">
              {docs.useCases.map((useCase) => (
                <div key={useCase.context} className="grid gap-1 border-b border-separator px-4 py-3 last:border-b-0 sm:grid-cols-[180px_1fr] sm:gap-4">
                  <div className="text-[13px] font-medium">{useCase.context}</div>
                  <div className="text-[13px] text-muted-foreground">{useCase.example}</div>
                </div>
              ))}
            </div>
          </Section>
        ) : null}
        {docs.references.length ? (
          <Section title={t('References')}>
            <ul className="space-y-1.5">
              {docs.references.map((reference) => (
                <li key={reference.url}>
                  <a href={reference.url} target="_blank" rel="noreferrer noopener" className="group inline-flex items-center gap-1.5 text-[13px] text-accent-blue-text hover:underline">
                    {reference.title}
                    <span className="text-muted-foreground">· {reference.source}</span>
                    <ExternalLinkIcon className="size-3 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </div>

      <aside className="space-y-5">
        <div className="rounded-xl bg-card p-4 ring-card">
          <SectionLabel className="mb-3">{t('Terminology')}</SectionLabel>
          <div className="text-[13px]">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{pattern.name}</span>
              <NameStatusBadge pattern={pattern} />
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{t(NAME_STATUSES[pattern.nameStatus].description)}</p>
            <dl className="mt-3 space-y-2">
              {pattern.originalName ? (
                <div>
                  <dt className="text-xs text-muted-foreground">{t('Original supplied name')}</dt>
                  <dd className="font-medium">“{pattern.originalName}”</dd>
                </div>
              ) : null}
              {pattern.aliases.length ? (
                <div>
                  <dt className="text-xs text-muted-foreground">{t('Also known as')}</dt>
                  <dd>{pattern.aliases.join(' · ')}</dd>
                </div>
              ) : null}
            </dl>
            {docs.interpretationNote ? (
              <p className="mt-3 flex gap-2 rounded-lg bg-muted/60 p-2.5 text-xs leading-relaxed text-muted-foreground">
                <InfoIcon className="mt-px size-3.5 shrink-0" />
                {docs.interpretationNote}
              </p>
            ) : null}
          </div>
        </div>
        <div className="rounded-xl bg-card p-4 ring-card">
          <SectionLabel className="mb-3">{t('Classification')}</SectionLabel>
          <KeyValue
            rows={[
              [t('Type'), c.types.map((type) => t(PATTERN_TYPES[type])).join(', ')],
              [t('Trigger'), c.triggers.map((trigger) => t(TRIGGERS[trigger])).join(', ')],
              [t('Motion'), c.motion.map((motion) => t(MOTION_TYPES[motion])).join(', ') || '—'],
              [t('Platforms'), c.platforms.map((platform) => t(PLATFORMS[platform])).join(', ')],
              [t('Technology'), c.environments.map((environment) => t(ENVIRONMENTS[environment])).join(', ')],
              [t('Difficulty'), t(DIFFICULTIES[pattern.difficulty])],
              [
                t('Performance'),
                <span key="perf">
                  {t(PERFORMANCE_CLASSES[c.performance])}
                  <span className="mt-0.5 block text-xs text-muted-foreground">{c.performanceNote}</span>
                </span>,
              ],
              [
                t('Categories'),
                // Links side by side: each is a target of 24 px (WCAG 2.5.8), which the height of a line of text is not.
                <span key="cats" className="flex flex-wrap gap-x-3">
                  {pattern.categories.map((id) => {
                    const category = getCategory(id)
                    return (
                      <Link key={id} to={`/categories/${id}`} className="inline-flex min-h-6 min-w-6 items-center text-accent-blue-text hover:underline">
                        {category ? t(category.label) : null}
                      </Link>
                    )
                  })}
                </span>,
              ],
            ]}
          />
        </div>
      </aside>
    </div>
  )
}

/* ——— Playground (parameter reference) ——— */

function PlaygroundTab({ pattern, config }: { pattern: AnyPattern; config: PatternConfig }) {
  const t = useT()
  return (
    <div className="space-y-6">
      <p className="max-w-[72ch] text-[13.5px] leading-relaxed text-muted-foreground">
        {t('Adjust the parameters in the configuration panel — the live preview, the implementation code and the AI prompt update immediately. Double-click a parameter label or slider to reset it.')}{' '}
        {t('The configuration is stored in the page URL, so the link reproduces exactly what you see.')}
      </p>
      {pattern.parameters.length ? (
        // A table that is wider than its place scrolls sideways: the keyboard reaches what scrolls.
        <div role="group" aria-label={t('Parameters')} tabIndex={0} className="overflow-x-auto rounded-xl ring-card">
          <table className="w-full min-w-[560px] text-left text-[13px]">
            <thead className="border-b bg-muted/40 text-[11px] tracking-[0.06em] text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-2 font-semibold">{t('Parameter')}</th>
                <th className="px-4 py-2 font-semibold">{t('Effect')}</th>
                <th className="px-4 py-2 font-semibold">{t('Range')}</th>
                <th className="px-4 py-2 font-semibold">{t('Default')}</th>
                <th className="px-4 py-2 font-semibold">{t('Current')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-separator">
              {pattern.parameters.map((parameter) => (
                <tr key={parameter.key}>
                  <td className="px-4 py-2.5 font-medium whitespace-nowrap">{parameter.label}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{parameter.description ?? '—'}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap text-muted-foreground tabular-nums">
                    {parameter.type === 'number'
                      ? `${formatValue(parameter, parameter.min)} – ${formatValue(parameter, parameter.max)}`
                      : parameter.type === 'select' || parameter.type === 'segmented'
                        ? parameter.options.map((o) => o.label).join(' / ')
                        : parameter.type === 'boolean'
                          ? t('On / Off')
                          : parameter.type === 'easing'
                            ? t('CSS easing function')
                            : t('Colour')}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap tabular-nums">{formatValue(parameter, pattern.defaults[parameter.key])}</td>
                  <td className={cn('px-4 py-2.5 whitespace-nowrap tabular-nums', config[parameter.key] !== pattern.defaults[parameter.key] && 'font-semibold text-accent-blue-text')}>
                    {formatValue(parameter, config[parameter.key])}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t('This demonstration has no adjustable parameters.')}</p>
      )}
      {pattern.presets.length ? (
        <Section title={t('Presets')}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pattern.presets.map((preset) => (
              <div key={preset.id} className="rounded-xl bg-card p-3.5 ring-card">
                <div className="text-[13px] font-semibold">{preset.name}</div>
                <p className="mt-1 text-xs text-muted-foreground">{preset.description}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}
    </div>
  )
}

/* ——— Implementation ——— */

function ImplementationTab({
  pattern,
  docs,
  examples,
}: {
  pattern: AnyPattern
  docs: NonNullable<ReturnType<typeof useDocsModule>['module']>['documentation']
  examples: ImplementationExample[]
}) {
  const [active, setActive] = useState(examples[0]?.id ?? '')
  const example = examples.find((e) => e.id === active) ?? examples[0]
  const t = useT()
  return (
    <div className="grid gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-6">
        {examples.length ? (
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <SegmentedControl value={example?.id ?? ''} onValueChange={setActive} options={examples.map((e) => ({ value: e.id, label: e.label }))} aria-label={t('Implementation language')} size="sm" />
              <span className="text-xs text-muted-foreground">{t('Generated from the current configuration')}</span>
            </div>
            {example ? (
              <>
                <p className="mb-3 max-w-[72ch] text-[13.5px] leading-relaxed text-foreground/90">
                  <RichText text={example.explanation} />
                </p>
                {example.dependencies?.length ? (
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <PackageIcon className="size-3.5" /> {t('Dependencies:')}
                    {example.dependencies.map((dependency) => (
                      <code key={dependency} className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11.5px] text-foreground">
                        {dependency}
                      </code>
                    ))}
                  </div>
                ) : null}
                <CodeBlock code={example.code} language={example.language} title={`${example.label} · ${LANGUAGE_LABELS[example.language]}`} maxHeight={560} />
                {example.notes?.length ? (
                  <div className="mt-3">
                    <BulletList items={example.notes} />
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t('No code examples for this entry.')}</p>
        )}
      </div>
      <aside className="space-y-6">
        <Section title={t('Animated properties')}>
          <Chips items={docs.technical.animationProperties} mono />
        </Section>
        <Section title={t('Techniques')}>
          <BulletList items={docs.technical.implementationTechniques} />
        </Section>
        <Section title={t('Timing & easing')}>
          <KeyValue
            rows={[
              [t('Timing'), docs.technical.suggestedTiming],
              [t('Easing'), docs.technical.suggestedEasing],
            ]}
          />
        </Section>
        {pattern.cssProperties.length ? (
          <Section title={t('CSS properties')}>
            <Chips items={pattern.cssProperties} mono />
          </Section>
        ) : null}
        {pattern.jsApis.length ? (
          <Section title={t('JavaScript APIs')}>
            <Chips items={pattern.jsApis} mono />
          </Section>
        ) : null}
        <Section title={t('Performance')}>
          <BulletList items={docs.technical.performance} />
        </Section>
        <Section title={t('Accessibility')}>
          <BulletList items={docs.technical.accessibility} />
        </Section>
        {docs.technical.compatibility?.length ? (
          <Section title={t('Browser support')}>
            <BulletList items={docs.technical.compatibility} />
          </Section>
        ) : null}
      </aside>
    </div>
  )
}

/* ——— Best practices ——— */

function BestPracticesTab({ docs }: { docs: NonNullable<ReturnType<typeof useDocsModule>['module']>['documentation'] }) {
  const b = docs.bestPractices
  const t = useT()
  return (
    <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
      <Section title={t('When to use it')}>
        <BulletList items={b.whenToUse} icon={<CheckCircle2Icon />} tone="good" />
      </Section>
      <Section title={t('When not to use it')}>
        <BulletList items={b.whenNotToUse} icon={<XCircleIcon />} tone="bad" />
      </Section>
      <Section title={t('Recommended behaviour')}>
        <BulletList items={b.recommendedBehavior} />
      </Section>
      <Section title={t('Common mistakes')}>
        <BulletList items={b.commonMistakes} icon={<AlertTriangleIcon />} tone="bad" />
      </Section>
      <Section title={t('Mobile & touch')}>
        <BulletList items={b.mobile} />
      </Section>
      <Section title={t('Reduced motion')}>
        <Prose>{b.reducedMotion}</Prose>
      </Section>
    </div>
  )
}

/* ——— Related ——— */

function RelatedTab({ pattern }: { pattern: AnyPattern }) {
  const t = useT()
  const find = usePatternLookup()
  const related = pattern.relatedPatterns.map((r) => ({ ...r, pattern: find(r.slug) })).filter((r) => r.pattern)
  if (!related.length) return <p className="text-sm text-muted-foreground">{t('No related patterns yet.')}</p>
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {related.map(({ pattern: other, reason }) => (
        <div key={other!.slug} className="group relative flex flex-col rounded-xl bg-card p-4 ring-card transition-shadow duration-(--duration-small) hover:shadow-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Link to={`/patterns/${other!.slug}`} className="text-[14px] font-semibold outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-(--focus)">
                {other!.name}
              </Link>
              <p className="mt-0.5 text-xs text-muted-foreground">{t(getCategory(other!.categories[0])?.label ?? '')}</p>
            </div>
            <ArrowUpRightIcon className="size-4 text-muted-foreground transition-transform duration-(--duration-small) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-foreground/85">{reason}</p>
          <div className="relative z-10 mt-3">
            <Button asChild variant="ghost" size="xs" className="-ml-2">
              <Link to={`/compare?a=${pattern.slug}&b=${other!.slug}`}>
                <Columns2Icon /> {t('Compare side by side')}
              </Link>
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}

/* ——— Use This Pattern (spec §15) ——— */

function UseThisPatternTab({
  pattern,
  config,
  module,
  shareUrl,
}: {
  pattern: AnyPattern
  config: PatternConfig
  module: NonNullable<ReturnType<typeof useDocsModule>['module']>
  shareUrl: string
}) {
  const prompt = useMemo(() => module.prompt(config), [module, config])
  const examples = useMemo(() => module.implementation(config), [module, config])
  const css = useMemo(() => (module.css ? module.css(config) : null), [module, config])
  const docs = module.documentation
  const t = useT()
  const configLines = describeConfig(pattern.parameters, config)
  // A text summary in the language of the documentation it summarizes.
  const implementationDetails = [
    t('{name} — implementation details', { name: pattern.name }),
    '',
    t('Animated properties: {list}', { list: docs.technical.animationProperties.join(', ') }),
    t('Techniques: {list}', { list: docs.technical.implementationTechniques.join('; ') }),
    t('Suggested timing: {value}', { value: docs.technical.suggestedTiming }),
    t('Suggested easing: {value}', { value: docs.technical.suggestedEasing }),
    pattern.cssProperties.length ? t('CSS properties: {list}', { list: pattern.cssProperties.join(', ') }) : '',
    pattern.jsApis.length ? t('JavaScript APIs: {list}', { list: pattern.jsApis.join(', ') }) : '',
    '',
    t('Performance:'),
    ...docs.technical.performance.map((line) => `- ${line}`),
    '',
    t('Accessibility:'),
    ...docs.technical.accessibility.map((line) => `- ${line}`),
    ...(configLines.length ? ['', t('Current configuration:'), ...configLines.map((line) => `- ${line}`)] : []),
  ]
    .filter((line, index, lines) => line !== '' || lines[index - 1] !== '')
    .join('\n')
  const configurationJson = JSON.stringify({ pattern: pattern.slug, name: pattern.name, values: config }, null, 2)

  return (
    <div className="grid gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-[14px] font-semibold">
              <SparklesIcon className="size-4 text-accent-blue-text" /> {t('AI implementation prompt')}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">{t('Reflects the live configuration. Paste it into Claude Code or another coding assistant.')}</p>
          </div>
          <CopyButton text={prompt} label={t('Copy AI Prompt')} variant="default" size="sm" data-testid="copy-prompt" />
        </div>
        <pre className="max-h-[460px] overflow-auto rounded-xl border bg-muted/40 p-4 font-sans text-[13px] leading-[1.65] whitespace-pre-wrap" tabIndex={0} role="region" aria-label={t('AI prompt')} data-testid="prompt-preview">
          {prompt}
        </pre>
      </div>
      <aside className="space-y-5">
        <div className="rounded-xl bg-card p-4 ring-card">
          <SectionLabel className="mb-3">{t('Copy')}</SectionLabel>
          <div className="grid gap-1.5">
            <CopyRow label={t('Technical Name')} text={pattern.name} />
            <CopyRow label={t('Description')} text={`${pattern.name}: ${pattern.description}`} />
            <CopyRow label={t('Implementation Details')} text={implementationDetails} />
            {css ? <CopyRow label={'CSS'} text={css} /> : null}
            {examples[0] ? <CopyRow label={t('Code Example ({label})', { label: examples[0].label })} text={examples[0].code} /> : null}
            <CopyRow label={t('AI Prompt')} text={prompt} />
            <CopyRow label={t('Current Configuration')} text={configurationJson} />
            <CopyRow label={t('Share Link')} text={shareUrl} icon={<Link2Icon />} />
          </div>
        </div>
        {configLines.length ? (
          <div className="rounded-xl bg-card p-4 ring-card">
            <SectionLabel className="mb-3">{t('Current configuration')}</SectionLabel>
            <ul className="space-y-1 text-[13px]">
              {pattern.parameters.map((parameter) => (
                <li key={parameter.key} className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{parameter.label}</span>
                  <span className={cn('tabular-nums', config[parameter.key] !== pattern.defaults[parameter.key] && 'font-semibold text-accent-blue-text')}>{formatValue(parameter, config[parameter.key])}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </aside>
    </div>
  )
}

function CopyRow({ label, text, icon }: { label: string; text: string; icon?: React.ReactNode }) {
  const t = useT()
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-muted/50">
      <span className="flex items-center gap-2 text-[13px] [&_svg]:size-3.5 [&_svg]:text-muted-foreground">
        {icon}
        {label}
      </span>
      <CopyButton text={text} label={t('Copy')} copiedLabel={t('Copied')} variant="ghost" size="xs" aria-label={t('Copy {label}', { label })} />
    </div>
  )
}

/* ——— Personal notes, status and learning (spec §29I, §29J) ——— */

function NotesTab({ pattern }: { pattern: AnyPattern }) {
  const note = useLibrary((s) => s.notes[pattern.slug])
  const status = useLibrary((s) => s.statuses[pattern.slug])
  const learning = useLibrary((s) => s.learning[pattern.slug] ?? 'not-explored')
  const setNote = useLibrary((s) => s.setNote)
  const setStatus = useLibrary((s) => s.setStatus)
  const setLearning = useLibrary((s) => s.setLearning)
  const stored = note?.text ?? ''
  /** What is typed here. null: the field shows the note as it is stored, whichever window has written it. */
  const [draft, setDraft] = useState<string | null>(null)
  /** What is typed but not stored yet: only that is ever written. */
  const unsaved = useRef<string | null>(null)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const t = useT()

  const save = useCallback(() => {
    if (unsaved.current === null) return
    setNote(pattern.slug, unsaved.current)
    unsaved.current = null
    setSavedAt(Date.now())
  }, [pattern.slug, setNote])
  useEffect(() => {
    if (draft === null) return
    const timer = window.setTimeout(save, 500)
    return () => window.clearTimeout(timer)
  }, [draft, save])
  // The note is stored, here or in another window: the field shows it, unless something is being typed.
  useEffect(() => {
    if (unsaved.current === null) setDraft(null)
  }, [stored])
  // Whoever leaves the tab, the pattern or the window right after typing keeps what they wrote.
  useEffect(() => {
    window.addEventListener('pagehide', save)
    return () => {
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [save])
  // An emptied note is gone, and with it its time: then it is the moment in which that was stored here.
  const storedAt = note?.updatedAt ?? savedAt

  return (
    <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <label htmlFor="pattern-note" className="text-[14px] font-semibold">
            {t('Personal notes')}
          </label>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {storedAt ? t('Saved {time}', { time: formatRelativeTime(storedAt) }) : t('Saved automatically on this device')}
          </span>
        </div>
        <Textarea
          id="pattern-note"
          value={draft ?? stored}
          onChange={(event) => {
            unsaved.current = event.target.value
            setDraft(event.target.value)
          }}
          placeholder={t('Ideas for using {name} — e.g. “Use on the MyUsage dashboard counters”, “Reduce damping for primary buttons”…', { name: pattern.name })}
          className="min-h-[220px] text-[13.5px] leading-relaxed"
          maxLength={NOTE_LENGTH}
        />
      </div>
      <div className="space-y-5">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium" htmlFor="pattern-status">
            {t('Personal status')}
          </label>
          <Select
            id="pattern-status"
            value={status ?? 'none'}
            onValueChange={(value) => setStatus(pattern.slug, value === 'none' ? null : (value as PersonalStatus))}
            options={[{ value: 'none', label: t('No status') }, ...Object.entries(PERSONAL_STATUSES).map(([value, label]) => ({ value, label: t(label) }))]}
          />
        </div>
        <div>
          <div className="mb-1.5 text-[13px] font-medium">{t('Learning progress')}</div>
          <SegmentedControl
            value={learning}
            onValueChange={(value) => setLearning(pattern.slug, value as LearningState)}
            options={Object.entries(LEARNING_STATES).map(([value, label]) => ({ value: value as LearningState, label: t(label) }))}
            aria-label={t('Learning progress')}
            size="sm"
            fullWidth
          />
        </div>
        <div>
          <div className="mb-1.5 text-[13px] font-medium">{t('Collections')}</div>
          <AddToCollectionMenu slug={pattern.slug} name={pattern.name} variant="inline" />
        </div>
      </div>
    </div>
  )
}
