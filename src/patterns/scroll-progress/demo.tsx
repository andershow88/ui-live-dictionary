import { useEffect, useRef, useState } from 'react'
import { ClockIcon } from 'lucide-react'
import { useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ScrollProgressConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const TIMELINE = '--lds-article-scroll'

const STYLE = `
@keyframes lds-progress-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.lds-progress-css { transform-origin: left center; animation: lds-progress-grow linear both; animation-timeline: ${TIMELINE}; }
`

const ARTICLE = [
  { h: 'Why calm interfaces win', p: ['Most products compete for attention. The ones people keep using tend to do the opposite: they answer quickly, stay out of the way, and make it obvious what happened after every action.', 'Calm is not the absence of features. It is the careful ordering of them, so the next step is always the most visible one.'] },
  { h: 'Start with the quiet moments', p: ['Think about what a person sees between tasks. An empty state, a loading indicator, a confirmation: these small moments set the tone far more than the landing page does.', 'Treat each of them as a message. A skeleton that matches the final layout says “this is on its way”; a spinner on a blank page says “wait and see”.'] },
  { h: 'Give feedback proportionate to the action', p: ['A saved draft needs a whisper, a deleted project needs a clear confirmation, and a failed payment needs a loud, specific explanation. Matching the volume to the stakes keeps people informed without making them anxious.', 'Whenever possible, show the result where the person is already looking instead of adding a notification somewhere else.'] },
  { h: 'Use motion to explain, not to decorate', p: ['Movement is a language for continuity. A panel that slides in from the edge it came from explains where it lives; a list item that fades while its neighbours close the gap explains what was removed.', 'If an animation does not explain anything, it is probably just making the interface slower.'] },
  { h: 'Show progress where people need it', p: ['Long documents, multi-step forms and uploads all share one fear: not knowing how much is left. A progress cue answers that question without a single word, and it lets readers decide whether to continue now or come back later.', 'The cue should be passive. It should never demand attention, move on its own, or compete with the content.'] },
  { h: 'Measure what you ship', p: ['Calm is easy to claim and hard to verify. Watch where people hesitate, which messages they dismiss unread, and how often they retry. Small changes in these numbers often tell a clearer story than any survey.', 'Review the results together, keep the changes that reduce effort, and retire the ones that only add noise.'] },
]

export const steps: StepDefinition[] = [
  { title: 'Top of the article', description: 'The scroll position is zero, so the progress bar is empty and the label shows the full reading time.', highlight: '[data-demo="bar"]', property: 'scrollTop / max = 0' },
  { title: 'Scrolling fills the bar', description: 'The bar width tracks the fraction of the article that has scrolled by. In browsers with scroll-driven animations this is pure CSS; otherwise a script sets transform: scaleX().', highlight: '[data-demo="bar"]', property: 'animation-timeline: scroll()' },
  { title: 'Time left updates', description: 'The remaining reading time is estimated from the same fraction. It is computed in script in both paths.', highlight: '[data-demo="label"]', property: 'ceil(minutes × (1 − progress))' },
  { title: 'End of the article', description: 'At the bottom the bar is full and the label switches to a finished state.', highlight: '[data-demo="bar"]', property: 'scaleX(1)' },
]

const STEP_PROGRESS = [0, 0.35, 0.65, 1]

function supportsScrollTimeline() {
  return typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: scroll()') && CSS.supports('timeline-scope: --a')
}

export default function ScrollProgressDemo({ config, variant, mode, step, size }: DemoProps<ScrollProgressConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const [native] = useState(supportsScrollTimeline)
  const [progress, setProgress] = useState(0)
  const isStep = mode === 'step'
  const useCss = config.technique === 'css' ? native : config.technique === 'js' ? false : native
  const { minutes, height } = config

  const applyProgress = () => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const max = scroller.scrollHeight - scroller.clientHeight
    const value = max > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / max)) : 0
    // With animation-timeline the browser moves the bar and no script runs for it; otherwise the script does.
    const fill = fillRef.current
    if (fill) fill.style.transform = useCss ? '' : `scaleX(${value})`
    // The label is a plain text change: update state only when the visible text can change.
    setProgress((previous) => (Math.abs(previous - value) < 0.004 ? previous : value))
  }

  useEffect(() => {
    applyProgress()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useCss, size])

  // Step Through scrolls the container to a fixed fraction.
  useEffect(() => {
    if (!isStep) return
    const scroller = scrollerRef.current
    if (!scroller) return
    const max = scroller.scrollHeight - scroller.clientHeight
    scroller.scrollTo({ top: max * STEP_PROGRESS[Math.min(step, 3)], behavior: reduced ? 'auto' : 'smooth' })
  }, [isStep, step, reduced])

  const left = Math.ceil(minutes * (1 - progress))
  const finished = progress >= 0.995
  const percent = Math.round(progress * 100)
  const label = finished ? t('Finished') : left <= 0 ? t('< 1 min left') : t('{left} min left', { left })

  return (
    <div className={cn('relative size-full', compact ? 'p-2' : 'p-4')}>
      <style>{STYLE}</style>
      <div className="relative flex size-full flex-col overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]" style={{ timelineScope: TIMELINE }}>
        {enhanced ? (
          <div data-demo="bar" data-technique={useCss ? 'css' : 'js'} className="absolute inset-x-0 top-0 z-20 bg-border/70" style={{ height }} aria-hidden>
            <div
              ref={fillRef}
              className={cn('h-full w-full origin-left bg-accent-blue', useCss && 'lds-progress-css')}
              style={useCss ? undefined : { transform: 'scaleX(0)' }}
            />
          </div>
        ) : null}

        <div className={cn('flex shrink-0 items-center justify-between border-b border-border', compact ? 'px-3 pt-2 pb-1.5' : 'px-6 pt-4 pb-3')}>
          <span className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[10px]' : 'text-[13px]')}>{'Atlas Journal'}</span>
          {enhanced ? (
            <span data-demo="label" className={cn('inline-flex items-center gap-1.5 rounded-full bg-muted font-medium text-muted-foreground tabular-nums', compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2.5 py-1 text-xs')}>
              <ClockIcon className={compact ? 'size-2.5' : 'size-3.5'} aria-hidden />
              {reduced ? t('{percent}% · {label}', { percent, label }) : label}
            </span>
          ) : null}
        </div>

        <div
          ref={scrollerRef}
          data-demo="scroller"
          onScroll={applyProgress}
          role="region"
          aria-label={t('Article')}
          tabIndex={0}
          style={enhanced && useCss ? { scrollTimeline: `${TIMELINE} block` } : undefined}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus"
        >
          <article className={cn('mx-auto', compact ? 'px-3 py-3' : 'max-w-[620px] px-8 py-8')}>
            <p className={cn('font-semibold tracking-[0.06em] text-accent-blue-text uppercase', compact ? 'text-[8px]' : 'text-[11px]')}>{t('Product design')}</p>
            <h2 className={cn('mt-1 font-semibold tracking-tight text-foreground', compact ? 'text-sm' : 'text-3xl')}>{t('Designing calm interfaces')}</h2>
            <p className={cn('mt-1 text-muted-foreground', compact ? 'text-[9px]' : 'text-[13px]')}>{t('By Priya Nair · {minutes} min read', { minutes })}</p>
            {(compact ? ARTICLE.slice(0, 4) : ARTICLE).map((section) => (
              <section key={section.h} className={compact ? 'mt-3' : 'mt-8'}>
                <h3 className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[11px]' : 'text-lg')}>{t(section.h)}</h3>
                {section.p.map((text) => (
                  <p key={text} className={cn('leading-relaxed text-muted-foreground', compact ? 'mt-1 text-[9px]' : 'mt-3 text-[15px]')}>{t(text)}</p>
                ))}
              </section>
            ))}
          </article>
        </div>

        {enhanced && !compact ? (
          <div className="flex shrink-0 items-center justify-between border-t border-border bg-muted/50 px-4 py-1.5 text-[11px] text-muted-foreground" data-demo="technique">
            <span>
              {t.rich(
                'Bar driven by: <b>{technique}</b>',
                { b: (children) => <b className="font-semibold text-foreground">{children}</b> },
                { technique: useCss ? 'CSS animation-timeline: scroll()' : t('JavaScript scroll position → transform: scaleX()') },
              )}
            </span>
            <span className="tabular-nums">{t('{percent}%', { percent })}</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'

export const script: ScriptFactory<ScrollProgressConfig> = (b, { variant, size }) => {
  const none = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.7] }),
      b.wait(500),
      b.scroll(SCROLLER, { by: 160, duration: 1200 }),
      b.wait(250),
      b.scroll(SCROLLER, { to: 'end', duration: 1400 }),
      b.wait(600),
    ]
  }
  return [
    b.mark('Top'),
    b.caption(none ? 'Without an indicator the reader cannot tell how long the article is' : 'At the top the bar is empty'),
    b.pointer('mouse', { at: [0.75, 0.6] }),
    b.wait(800),
    b.mark('Reading'),
    b.caption(none ? 'Scrolling gives no sense of progress' : 'The bar fills as the article scrolls'),
    b.scroll(SCROLLER, { to: 0.4 * 1200, duration: 2200 }),
    b.notice(none ? 'No cue where the reader is' : 'The fill tracks the scroll position', { target: '[data-demo="bar"]', placement: 'bottom', hold: 2200 }),
    b.wait(500),
    b.scroll(SCROLLER, { by: 420, duration: 1800 }),
    b.notice(none ? 'The article still looks endless' : 'Time left updates with it', { target: '[data-demo="label"]', placement: 'bottom', hold: 2200 }),
    b.wait(600),
    b.mark('Finish'),
    b.caption(none ? 'There is no sign of the end either' : 'At the end the bar is full'),
    b.scroll(SCROLLER, { to: 'end', duration: 2000 }),
    b.wait(1200),
    b.mark('Back'),
    b.scroll(SCROLLER, { to: 'start', duration: 1400 }),
    b.wait(600),
    b.caption(null),
  ]
}
