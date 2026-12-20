import { Link, useParams } from 'react-router'
import { ArrowLeftIcon, ArrowRightIcon, BookAIcon, CheckIcon, FlaskConicalIcon, GraduationCapIcon } from 'lucide-react'
import { usePatternLookup } from '@/registry/localize'
import { LEARNING_STATES } from '@/registry/taxonomy'
import type { LearningState } from '@/registry/taxonomy'
import { useLocalizedGlossary } from '@/content/glossary/localize'
import { useLibrary } from '@/stores/library'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/controls'
import { EmptyState } from '@/components/ui/misc'
import { LEARNING_PATHS } from './paths'
import type { LearningPath, LearningStep } from './paths'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'

const LEARNING_ORDER: LearningState[] = ['not-explored', 'viewed', 'practiced', 'understood']

/** Learning paths (spec §29I): curated sequences with optional, quiet progress — no gamification. */
export function LearnPage() {
  const { pathId } = useParams()
  const t = useT()
  if (pathId) {
    const path = LEARNING_PATHS.find((p) => p.id === pathId)
    if (!path)
      return (
        <Page>
          <EmptyState icon={<GraduationCapIcon />} title={t('Learning path not found')}>
            <Button asChild variant="outline" size="sm">
              <Link to="/learn">{t('All learning paths')}</Link>
            </Button>
          </EmptyState>
        </Page>
      )
    return <PathDetail path={path} />
  }
  return <PathOverview />
}

function usePatternProgress(path: LearningPath) {
  const learning = useLibrary((s) => s.learning)
  const patternSteps = path.steps.filter((s): s is Extract<LearningStep, { kind: 'pattern' }> => s.kind === 'pattern')
  const understood = patternSteps.filter((s) => learning[s.slug] === 'understood').length
  const explored = patternSteps.filter((s) => learning[s.slug] && learning[s.slug] !== 'not-explored').length
  return { total: patternSteps.length, understood, explored }
}

function PathOverview() {
  const t = useT()
  return (
    <Page>
      <PageHeader
        title={t('Learning Paths')}
        icon={<GraduationCapIcon />}
        description={t(
          'Short, curated sequences through related techniques. Mark patterns as viewed, practiced or understood if it helps you — progress stays on this device and is entirely optional.',
        )}
      />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {LEARNING_PATHS.map((path) => (
          <PathCard key={path.id} path={path} />
        ))}
      </div>
    </Page>
  )
}

function PathCard({ path }: { path: LearningPath }) {
  const progress = usePatternProgress(path)
  const t = useT()
  const stepTitle = useStepTitle()
  return (
    <article className="group relative flex flex-col rounded-xl bg-card p-5 ring-card transition-shadow duration-(--duration-small) hover:shadow-md">
      <h2 className="text-[15px] font-semibold tracking-[-0.01em]">
        <Link to={`/learn/${path.id}`} className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-(--focus)">
          {t(path.title)}
        </Link>
      </h2>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{t(path.description)}</p>
      <ol className="mt-4 space-y-1 text-[13px]">
        {path.steps.map((step, index) => (
          <li key={index} className="flex items-center gap-2.5 text-foreground/85">
            <span className="w-4 text-right text-xs text-muted-foreground tabular-nums">{index + 1}</span>
            {stepTitle(step)}
          </li>
        ))}
      </ol>
      <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
        <span>
          {progress.total
            ? t('{understood} of {total} patterns understood', { understood: progress.understood, total: progress.total })
            : t('{count} steps', { count: path.steps.length })}
        </span>
        <ArrowRightIcon className="size-4 transition-transform duration-(--duration-small) group-hover:translate-x-0.5" />
      </div>
    </article>
  )
}

/** The name of the pattern (in the application language) or the title of the lab tool or glossary step. */
function useStepTitle() {
  const t = useT()
  const find = usePatternLookup()
  return (step: LearningStep) => (step.kind === 'pattern' ? (find(step.slug)?.name ?? step.slug) : t(step.title))
}

function stepLink(step: LearningStep) {
  if (step.kind === 'pattern') return `/patterns/${step.slug}`
  if (step.kind === 'lab') return `/playground?tool=${step.tool}`
  return `/glossary/${step.id}`
}

function PathDetail({ path }: { path: LearningPath }) {
  const learning = useLibrary((s) => s.learning)
  const setLearning = useLibrary((s) => s.setLearning)
  const progress = usePatternProgress(path)
  const index = LEARNING_PATHS.indexOf(path)
  const nextPath = LEARNING_PATHS[index + 1]
  const t = useT()
  const find = usePatternLookup()
  const { getGlossaryEntry } = useLocalizedGlossary()
  const stepTitle = useStepTitle()
  return (
    <Page>
      <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
        <Link to="/learn">
          <ArrowLeftIcon /> {t('Learning Paths')}
        </Link>
      </Button>
      <PageHeader className="mt-2" title={t(path.title)} description={t(path.description)} />
      {progress.total ? (
        <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex h-1.5 w-40 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className="bg-foreground/70" style={{ width: `${(progress.understood / progress.total) * 100}%` }} />
            <div className="bg-foreground/25" style={{ width: `${((progress.explored - progress.understood) / progress.total) * 100}%` }} />
          </div>
          {t('{understood} understood · {explored} explored · {total} patterns', { understood: progress.understood, explored: progress.explored, total: progress.total })}
        </div>
      ) : null}
      <ol className="mt-6 space-y-3">
        {path.steps.map((step, stepIndex) => {
          const state = step.kind === 'pattern' ? (learning[step.slug] ?? 'not-explored') : null
          const pattern = step.kind === 'pattern' ? find(step.slug) : undefined
          const glossary = step.kind === 'glossary' ? getGlossaryEntry(step.id) : undefined
          return (
            <li key={stepIndex} className="flex gap-4 rounded-xl bg-card p-4 ring-card">
              <div
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums',
                  state === 'understood' ? 'border-transparent bg-foreground text-background' : 'text-muted-foreground',
                )}
              >
                {state === 'understood' ? <CheckIcon className="size-3.5" /> : stepIndex + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={stepLink(step)} className="text-[14px] font-semibold hover:underline">
                    {stepTitle(step)}
                  </Link>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {step.kind === 'lab' ? (
                      <>
                        <FlaskConicalIcon className="size-3" /> {t('Motion Lab')}
                      </>
                    ) : step.kind === 'glossary' ? (
                      <>
                        <BookAIcon className="size-3" /> {t('Glossary')}
                      </>
                    ) : (
                      pattern?.interactionLabel
                    )}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{t(step.note)}</p>
                {glossary ? <p className="mt-1.5 text-[13px] text-foreground/85">{glossary.short}</p> : null}
              </div>
              {step.kind === 'pattern' ? (
                <div className="w-[150px] shrink-0 self-center">
                  <Select
                    value={state ?? 'not-explored'}
                    onValueChange={(value) => setLearning(step.slug, value as LearningState)}
                    options={LEARNING_ORDER.map((value) => ({ value, label: t(LEARNING_STATES[value]) }))}
                    aria-label={t('Learning progress for {pattern}', { pattern: stepTitle(step) })}
                    size="sm"
                  />
                </div>
              ) : null}
            </li>
          )
        })}
      </ol>
      {nextPath ? (
        <div className="mt-8 flex justify-end">
          <Button asChild variant="outline" size="sm">
            <Link to={`/learn/${nextPath.id}`}>
              {t('Next path: {title}', { title: t(nextPath.title) })} <ArrowRightIcon />
            </Link>
          </Button>
        </div>
      ) : null}
    </Page>
  )
}
