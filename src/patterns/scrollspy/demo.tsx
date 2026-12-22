import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { parseCssEasing, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ScrollspyConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

interface Section {
  id: string
  title: string
  paragraphs: string[]
  code?: string
}

const SECTIONS: Section[] = [
  { id: 'introduction', title: 'Introduction', paragraphs: ['The Atlas API lets you read usage data, manage workspaces and receive events from your own services. It is organised around plain HTTPS resources and returns JSON.', 'This guide covers everything you need to make your first request and to run an integration in production.'] },
  { id: 'installation', title: 'Installation', paragraphs: ['Install the official client library with your package manager. The client handles authentication headers, retries and pagination for you.'], code: 'npm install @atlas/client' },
  { id: 'configuration', title: 'Configuration', paragraphs: ['Create a client once and share it across your application. Every option has a sensible default, so you only set what you need.', 'Keep keys in environment variables; never commit them to your repository.'], code: "const atlas = new Atlas({ apiKey: process.env.ATLAS_KEY })" },
  { id: 'authentication', title: 'Authentication', paragraphs: ['Requests are authenticated with a bearer token. Create separate keys for each environment and revoke any key that may have been exposed.', 'Keys carry the permissions of the role they were created with, so prefer read-only keys for dashboards.'] },
  { id: 'webhooks', title: 'Webhooks', paragraphs: ['Webhooks deliver events such as report.ready or member.invited to an endpoint you control. Respond with a 2xx status within ten seconds to acknowledge a delivery.', 'Failed deliveries are retried with exponential backoff and appear in the delivery log.'] },
  { id: 'rate-limits', title: 'Rate limits', paragraphs: ['Each key can make a fixed number of requests per minute. When the limit is reached the API responds with status 429 and a Retry-After header.', 'Spread bulk work over time and cache responses that do not change often.'] },
  { id: 'errors', title: 'Error handling', paragraphs: ['Errors use conventional status codes and a JSON body with a machine-readable code and a human-readable message. Treat 5xx responses as retryable and 4xx responses as problems with the request.'] },
]

export const steps: StepDefinition[] = [
  { title: 'Observe the sections', description: 'Every section heading is observed with an IntersectionObserver whose root is the scroll container, not the viewport.', highlight: '[data-demo="scroller"]', property: 'root: scroller' },
  { title: 'An activation line', description: 'A negative rootMargin turns the observed area into a thin band near the top. The first section inside the band is the active one.', highlight: '[data-demo="toc-installation"]', property: 'rootMargin: -20% 0 -75% 0' },
  { title: 'The TOC follows', description: 'The matching link gets aria-current="true" and a sliding indicator moves to it.', highlight: '[data-demo="indicator"]', property: 'aria-current="true"' },
  { title: 'Click to jump', description: 'Activating a link scrolls the container smoothly, locks the highlight on the destination, and moves focus to the section heading.', highlight: '[data-demo="toc-webhooks"]', property: 'scrollTo + focus()' },
]

const STEP_ACTIVE = ['introduction', 'installation', 'configuration', 'webhooks']

const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

export default function ScrollspyDemo({ config, variant, mode, step, size }: DemoProps<ScrollspyConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const spy = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const tween = useTween()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>())
  const lockedRef = useRef(false)
  const running = useRef<{ cancel: () => void } | null>(null)
  const [activeState, setActive] = useState(SECTIONS[0].id)
  const [bar, setBar] = useState({ y: 0, h: 0, ready: false })
  const isStep = mode === 'step'
  const sections = compact ? SECTIONS.slice(0, 5) : SECTIONS
  const active = isStep ? STEP_ACTIVE[Math.min(step, 3)] : activeState
  const { activationLine, scrollMs, indicator } = config

  const sectionEl = (id: string) => scrollerRef.current?.querySelector<HTMLElement>(`[data-section="${id}"]`) ?? null

  // Scrollspy: IntersectionObserver with the scroll container as root and a thin band near the top.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || !spy || isStep) return
    const ids = sections.map((section) => section.id)
    const visible = new Set<string>()
    const pick = () => {
      if (lockedRef.current) return
      const max = scroller.scrollHeight - scroller.clientHeight
      if (max > 0 && scroller.scrollTop >= max - 2) return setActive(ids[ids.length - 1])
      const first = ids.find((id) => visible.has(id))
      if (first) setActive(first)
    }
    scroller.addEventListener('scroll', pick, { passive: true })
    if (typeof IntersectionObserver === 'undefined') {
      // Fallback for environments without IntersectionObserver: nearest section above the activation line.
      const fallback = () => {
        if (lockedRef.current) return
        const line = scroller.scrollTop + (scroller.clientHeight * activationLine) / 100
        let current = ids[0]
        for (const id of ids) if ((sectionEl(id)?.offsetTop ?? 0) <= line) current = id
        setActive(current)
      }
      scroller.addEventListener('scroll', fallback, { passive: true })
      return () => {
        scroller.removeEventListener('scroll', pick)
        scroller.removeEventListener('scroll', fallback)
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.section
          if (!id) continue
          if (entry.isIntersecting) visible.add(id)
          else visible.delete(id)
        }
        pick()
      },
      { root: scroller, rootMargin: `-${activationLine}% 0px -${Math.max(0, 100 - activationLine - 5)}% 0px`, threshold: 0 },
    )
    for (const id of ids) {
      const el = sectionEl(id)
      if (el) observer.observe(el)
    }
    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', pick)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spy, isStep, activationLine, compact])

  // Step Through scrolls to the section of the step.
  useEffect(() => {
    if (!isStep) return
    const scroller = scrollerRef.current
    const el = sectionEl(STEP_ACTIVE[Math.min(step, 3)])
    if (scroller && el) scroller.scrollTo({ top: Math.max(0, el.offsetTop - 12), behavior: reduced ? 'auto' : 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStep, step, reduced])

  // Sliding indicator geometry from the active link.
  const measure = useCallback(() => {
    const link = linkRefs.current.get(active)
    if (!link) return
    setBar((previous) => (previous.y === link.offsetTop && previous.h === link.offsetHeight && previous.ready ? previous : { y: link.offsetTop, h: link.offsetHeight, ready: true }))
  }, [active])
  useLayoutEffect(() => {
    measure()
    const list = listRef.current
    if (!list) return
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [measure, compact])

  const finish = () => {
    running.current = null
    lockedRef.current = false
  }

  // Any other way of scrolling (wheel, touch, keys) takes the scroll position back from a running jump.
  const interrupt = () => {
    running.current?.cancel()
    finish()
  }

  const goTo = (id: string) => {
    const scroller = scrollerRef.current
    const section = sectionEl(id)
    if (!scroller || !section) return
    running.current?.cancel()
    const max = scroller.scrollHeight - scroller.clientHeight
    const target = Math.max(0, Math.min(max, section.offsetTop - 12))
    const focusHeading = () => section.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    if (spy) {
      lockedRef.current = true
      setActive(id)
    }
    if (reduced || scrollMs <= 0) {
      scroller.scrollTop = target
      finish()
      focusHeading()
      return
    }
    const run = tween({ from: scroller.scrollTop, to: target, duration: scrollMs, easing: parseCssEasing('cubic-bezier(0.22, 1, 0.36, 1)'), onUpdate: (value) => { scroller.scrollTop = value } })
    running.current = run
    void run.promise.then((completed) => {
      if (!completed) return
      finish()
      focusHeading()
    })
  }

  return (
    <div className={cn('relative size-full', compact ? 'p-2' : 'p-4')}>
      <div className="flex size-full flex-col overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]">
        <div
          ref={scrollerRef}
          data-demo="scroller"
          role="region"
          aria-label={t('Developer guide')}
          tabIndex={0}
          onWheel={interrupt}
          onTouchStart={interrupt}
          onKeyDown={(event) => {
            if (event.target === event.currentTarget && SCROLL_KEYS.has(event.key)) interrupt()
          }}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus"
        >
          <div className={cn('flex items-start', compact ? 'gap-2 px-2' : 'gap-8 px-6')}>
            <nav
              aria-label={t('On this page')}
              data-demo="toc"
              className={cn('sticky top-0 shrink-0 self-start', compact ? 'w-[86px] py-2' : 'w-[200px] py-8')}
            >
              {compact ? null : <div className="mb-2 px-3 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('On this page')}</div>}
              <ul ref={listRef} className="relative">
                {spy && indicator ? (
                  <span
                    data-demo="indicator"
                    aria-hidden
                    className="absolute left-0 w-0.5 rounded-full bg-accent-blue"
                    style={{
                      height: Math.max(0, bar.h - 8),
                      transform: `translate3d(0, ${bar.y + 4}px, 0)`,
                      opacity: bar.ready ? 1 : 0,
                      transition: bar.ready ? (reduced ? 'opacity 100ms linear' : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), height 260ms cubic-bezier(0.22, 1, 0.36, 1)') : 'none',
                    }}
                  />
                ) : null}
                {sections.map((section) => {
                  const isActive = spy && active === section.id
                  return (
                    <li key={section.id}>
                      <a
                        ref={(element) => {
                          if (element) linkRefs.current.set(section.id, element)
                          else linkRefs.current.delete(section.id)
                        }}
                        href={`#${uid}-${section.id}`}
                        data-demo={`toc-${section.id}`}
                        aria-current={isActive ? 'true' : undefined}
                        onClick={(event) => {
                          event.preventDefault()
                          goTo(section.id)
                        }}
                        className={cn(
                          'block rounded-md font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus',
                          compact ? 'truncate px-1.5 py-1 text-[9px]' : 'px-3 py-1.5 text-[13px]',
                          isActive ? (indicator ? 'text-accent-blue-text' : 'bg-accent-blue/10 text-accent-blue-text') : 'text-muted-foreground',
                        )}
                      >
                        {t(section.title)}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <article className={cn('min-w-0 flex-1', compact ? 'py-2' : 'max-w-[560px] py-8')}>
              {compact ? null : (
                <header className="mb-4">
                  <p className="text-[11px] font-semibold tracking-[0.06em] text-accent-blue-text uppercase">{t('Developer guide')}</p>
                  <h1 className="mt-1 text-3xl font-semibold tracking-tight text-foreground">{'Atlas API'}</h1>
                </header>
              )}
              {sections.map((section, index) => (
                <section
                  key={section.id}
                  id={`${uid}-${section.id}`}
                  data-section={section.id}
                  className={cn('border-b border-border/60', compact ? 'min-h-[120px] py-2' : 'min-h-[300px] py-7', index === sections.length - 1 && (compact ? 'min-h-[150px] border-b-0' : 'min-h-[360px] border-b-0'))}
                >
                  <h2 tabIndex={-1} className={cn('rounded-sm font-semibold tracking-tight text-foreground outline-none focus:underline focus:decoration-accent-blue focus:decoration-2 focus:underline-offset-4', compact ? 'text-[11px]' : 'text-xl')}>
                    {t(section.title)}
                  </h2>
                  <div className={cn('space-y-3', compact ? 'mt-1 space-y-1' : 'mt-3')}>
                    {section.paragraphs.map((text) => (
                      <p key={text} className={cn('leading-relaxed text-muted-foreground', compact ? 'text-[8px]' : 'text-sm')}>{t(text)}</p>
                    ))}
                    {section.code ? <pre className={cn('overflow-hidden rounded-lg bg-muted font-mono text-foreground', compact ? 'p-1 text-[8px]' : 'p-3 text-[13px]')}>{section.code}</pre> : null}
                  </div>
                </section>
              ))}
            </article>
          </div>
        </div>
      </div>
    </div>
  )
}

const toc = (id: string) => `[data-demo="toc-${id}"]`
const SCROLLER = '[data-demo="scroller"]'

export const script: ScriptFactory<ScrollspyConfig> = (b, { config, variant, size }) => {
  const none = variant === 'baseline'
  const wait = (config.scrollMs ?? 500) + 500
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.7] }),
      b.wait(400),
      b.scroll(SCROLLER, { by: 200, duration: 1200 }),
      b.wait(300),
      ...b.click(toc('webhooks'), { moveDuration: 600 }),
      b.wait(wait),
      ...b.click(toc('introduction'), { moveDuration: 500 }),
      b.wait(wait),
    ]
  }
  return [
    b.mark('Scroll'),
    b.caption(none ? 'A static table of contents does not follow the reader' : 'The active entry follows the section being read'),
    b.pointer('mouse', { at: [0.75, 0.6] }),
    b.wait(700),
    b.scroll(SCROLLER, { by: 780, duration: 3400 }),
    b.notice(none ? 'No entry is highlighted' : config.indicator ? 'The indicator slides to the current section' : 'The current entry is tinted', { target: '[data-demo="toc"]', placement: 'right', hold: 2400 }),
    b.wait(700),
    b.mark('Jump'),
    b.caption(none ? 'Clicking a link still scrolls, but there is no state' : config.scrollMs > 0 ? 'Clicking an entry scrolls smoothly and moves focus to the heading' : 'Clicking an entry jumps there and moves focus to the heading'),
    ...b.click(toc('webhooks'), { moveDuration: 800 }),
    b.wait(wait),
    b.notice(none ? 'Where am I now? The TOC does not say' : config.scrollMs > 0 ? 'The highlight stays on the destination while scrolling' : 'The highlight is on the destination at once', { target: toc('webhooks'), placement: 'right', hold: 2200 }),
    b.wait(900),
    b.mark('Back'),
    ...b.click(toc('introduction'), { moveDuration: 700 }),
    b.wait(wait + 500),
    b.caption(null),
  ]
}
