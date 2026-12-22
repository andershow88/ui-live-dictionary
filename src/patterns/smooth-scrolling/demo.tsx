import { useId, useRef, useState } from 'react'
import { Link2Icon } from 'lucide-react'
import { parseCssEasing, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SmoothScrollingConfig } from './index'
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
  {
    id: 'getting-started',
    title: 'Getting started',
    paragraphs: [
      'Atlas is a component library for building dashboards. This guide walks through installing it, configuring a theme and shipping your first screen.',
      'Every step is independent, so you can use the table of contents to jump straight to what you need.',
    ],
  },
  {
    id: 'installation',
    title: 'Installation',
    paragraphs: ['Install the package with your package manager and import the base stylesheet once at the root of your application.'],
    code: 'npm install @atlas/ui',
  },
  {
    id: 'configuration',
    title: 'Configuration',
    paragraphs: [
      'Create a configuration file next to your application entry point. Every option has a sensible default, so start small and add options as you need them.',
      'Environment-specific values are read from environment variables and are never bundled into client code.',
    ],
  },
  {
    id: 'theming',
    title: 'Theming',
    paragraphs: ['Colours, radii and spacing are exposed as design tokens. Override a token once and every component that uses it follows.', 'Light and dark appearances share the same token names.'],
  },
  {
    id: 'components',
    title: 'Components',
    paragraphs: ['The library includes buttons, menus, dialogs, tables and charts. All of them are keyboard accessible and documented with live examples.'],
  },
  {
    id: 'deployment',
    title: 'Deployment',
    paragraphs: ['Build the application, then publish the output directory to any static host. Preview deployments are created automatically for every pull request.'],
  },
]

export default function SmoothScrollingDemo({ config, variant, size }: DemoProps<SmoothScrollingConfig>) {
  const uid = useId()
  const { duration, easing, offset, moveFocus } = config
  const compact = size === 'card'
  const smooth = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const tween = useTween()
  const running = useRef<{ cancel: () => void } | null>(null)
  const [active, setActive] = useState(SECTIONS[0].id)
  const [locked, setLocked] = useState<string | null>(null)
  const [hash, setHash] = useState(SECTIONS[0].id)

  const finish = () => {
    running.current = null
    const scroller = scrollerRef.current
    if (scroller) scroller.dataset.scrolling = 'false'
    setLocked(null)
  }

  /** Stops a running animation as soon as the user takes over (wheel, touch, keys, scrollbar). */
  const interrupt = () => {
    if (!running.current) return
    running.current.cancel()
    finish()
  }

  const goTo = (id: string) => {
    const scroller = scrollerRef.current
    const section = scroller?.querySelector<HTMLElement>(`[data-section="${id}"]`)
    if (!scroller || !section) return
    interrupt()
    setHash(id)
    const max = scroller.scrollHeight - scroller.clientHeight
    const target = Math.max(0, Math.min(max, section.offsetTop - offset))
    const focusHeading = () => {
      if (moveFocus) section.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true })
    }
    if (!smooth || reduced || duration <= 0) {
      scroller.scrollTop = target
      setActive(id)
      focusHeading()
      return
    }
    scroller.dataset.scrolling = 'true'
    setLocked(id) // keep the highlight on the destination instead of flickering through sections
    setActive(id)
    const run = tween({ from: scroller.scrollTop, to: target, duration, easing: parseCssEasing(easing), onUpdate: (value) => { scroller.scrollTop = value } })
    running.current = run
    void run.promise.then((completed) => {
      if (!completed) return
      finish()
      focusHeading()
    })
  }

  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (locked) return
    const scroller = event.currentTarget
    const probe = scroller.scrollTop + offset + 24
    let current = SECTIONS[0].id
    for (const section of SECTIONS) {
      const el = scroller.querySelector<HTMLElement>(`[data-section="${section.id}"]`)
      if (el && el.offsetTop <= probe) current = section.id
    }
    if (scroller.scrollTop >= scroller.scrollHeight - scroller.clientHeight - 2) current = SECTIONS[SECTIONS.length - 1].id
    setActive(current)
  }

  return (
    <div className={cn('relative size-full', compact ? 'p-2' : 'p-4')}>
      <div className="flex size-full flex-col overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]">
        {compact ? null : (
          <div className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-4">
            <div className="flex h-6 min-w-0 items-center gap-1.5 rounded-md bg-muted px-2 text-[11px] text-muted-foreground" data-demo="address">
              <Link2Icon className="size-3 shrink-0" />
              <span className="truncate tabular-nums">{'atlas.dev/docs/guide'}<span className="text-foreground">#{hash}</span></span>
            </div>
          </div>
        )}
        <div className="flex min-h-0 flex-1">
          <nav aria-label={t('On this page')} className={cn('shrink-0 border-r border-border bg-background/60', compact ? 'w-[100px] px-1.5 py-2' : 'w-48 px-3 py-5')} data-demo="toc">
            {compact ? null : <div className="mb-2 px-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('On this page')}</div>}
            <ul className={compact ? 'space-y-0.5' : 'space-y-0.5'}>
              {SECTIONS.map((section) => {
                const isActive = active === section.id
                return (
                  <li key={section.id}>
                    <a
                      href={`#${uid}-${section.id}`}
                      data-demo={`toc-${section.id}`}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={(event) => {
                        event.preventDefault()
                        goTo(section.id)
                      }}
                      className={cn(
                        'relative block rounded-md font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus',
                        compact ? 'truncate px-1.5 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[13px]',
                        isActive ? 'bg-accent-blue/10 text-accent-blue-text' : 'text-muted-foreground',
                      )}
                    >
                      {isActive ? <span className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-accent-blue" aria-hidden /> : null}
                      {t(section.title)}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div
            ref={scrollerRef}
            data-demo="scroller"
            data-scrolling="false"
            tabIndex={0}
            role="region"
            aria-label={t('Guide content')}
            onScroll={onScroll}
            onWheel={interrupt}
            onTouchStart={interrupt}
            onPointerDown={(event) => {
              // A press on the scrollbar track/thumb (not on content) also counts as taking over.
              if (event.target === event.currentTarget) interrupt()
            }}
            onKeyDown={interrupt}
            className="relative min-w-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
          >
            {SECTIONS.map((section, index) => (
              <section
                key={section.id}
                id={`${uid}-${section.id}`}
                data-section={section.id}
                className={cn('border-b border-border/60 last:border-b-0', compact ? 'min-h-[110px] px-3 py-3' : 'min-h-[280px] px-9 py-8', index === SECTIONS.length - 1 && 'min-h-full')}
              >
                <h3 tabIndex={-1} className={cn('rounded-sm font-semibold tracking-tight text-foreground outline-none focus:underline focus:decoration-accent-blue focus:decoration-2 focus:underline-offset-4', compact ? 'text-xs' : 'text-xl')}>
                  {t(section.title)}
                </h3>
                <div className={cn('max-w-[58ch] space-y-3', compact ? 'mt-1 space-y-1.5' : 'mt-3')}>
                  {section.paragraphs.map((text) => (
                    <p key={text} className={cn('leading-relaxed text-muted-foreground', compact ? 'text-[9px]' : 'text-sm')}>{t(text)}</p>
                  ))}
                  {section.code ? (
                    <pre className={cn('rounded-lg bg-muted font-mono text-foreground', compact ? 'p-1.5 text-[9px]' : 'p-3 text-[13px]')}>{section.code}</pre>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const toc = (id: string) => `[data-demo="toc-${id}"]`
const SCROLLER = '[data-demo="scroller"]'

export const script: ScriptFactory<SmoothScrollingConfig> = (b, { config, variant, size }) => {
  const d = variant === 'baseline' ? 0 : config.duration
  // With no duration the scroll is as abrupt as the baseline's: what is said about motion would be false.
  const instant = variant === 'baseline' || config.duration <= 0
  const done = (extra = 0) => b.waitFor((root) => root.querySelector(SCROLLER)?.getAttribute('data-scrolling') !== 'true', { timeout: d + 500 + extra })
  const go = (id: string, hold = 500) => [...b.click(toc(id), { moveDuration: 600 }), b.wait(60), done(), b.wait(hold)]
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.8] }),
      ...go('configuration', 300),
      ...go('deployment', 300),
      ...go('getting-started', 300),
    ]
  }
  return [
    b.mark('Jump to a section'),
    b.caption(instant ? 'An anchor link jumps instantly to the section' : 'An anchor link scrolls the section into view'),
    b.pointer('mouse', { at: [0.62, 0.78] }),
    b.wait(400),
    ...go('configuration', 200),
    b.notice(instant ? 'The content changes instantly; there is no cue where it came from' : 'The motion shows where the section sits relative to the previous one', { target: toc('configuration'), placement: 'right', hold: 2400 }),
    b.wait(900),
    b.mark('Far target'),
    b.caption('The active section follows the destination, not what scrolls past'),
    ...go('deployment', 300),
    b.notice('The address and the highlighted entry already match the destination', { target: '[data-demo="address"]', placement: 'bottom', hold: 2200 }),
    b.wait(700),
    b.mark('Back'),
    b.caption(instant ? 'Going back is an equally abrupt jump' : 'Wheel, touch or keyboard input would interrupt the animation')
,
    ...go('getting-started', 300),
    b.wait(600),
    b.caption(null),
  ]
}
