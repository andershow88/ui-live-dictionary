import { useId, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, MouseEvent } from 'react'
import { ArrowRightIcon, HexagonIcon, SearchIcon } from 'lucide-react'
import { showsFocus, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SkipLinkConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const NAV = ['Products', 'Solutions', 'Pricing', 'Customers', 'Docs', 'Blog', 'Changelog', 'Support', 'Company', 'Contact']

const FEATURES = [
  { title: 'Live dashboards', text: 'Usage, sessions and requests update as they happen, across every workspace.' },
  { title: 'Scheduled reports', text: 'Send a weekly summary to any inbox or channel at a time you choose.' },
  { title: 'Team permissions', text: 'Grant read, comment or edit access per project instead of per workspace.' },
]

export const steps: StepDefinition[] = [
  { title: 'Without a skip link', description: 'Keyboard users must Tab through the brand, every navigation link and the search button before they reach the page content.', highlight: '[data-demo="nav"]', property: 'Tab stops before main: links + 2' },
  { title: 'First Tab reveals the link', description: 'The skip link is the first focusable element. It is visually hidden until it receives focus, then appears at the top-left.', highlight: '[data-demo="skip"]', property: 'transform + opacity on :focus' },
  { title: 'Enter moves focus', description: 'Activating it moves focus to the main region and scrolls the page container to it. The next Tab starts inside the content.', highlight: '[data-demo="heading"]', property: 'main[tabindex="-1"].focus()' },
]

type Stats = { presses: number; reached: boolean }

export default function SkipLinkDemo({ config, variant, mode, step, size }: DemoProps<SkipLinkConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const withSkip = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  /** A repeat restarts the highlight instead of inheriting the earlier timer, which would end it early. */
  const cancelFlash = useRef<(() => void) | null>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const [keyboard, setKeyboard] = useState(true)
  const [flash, setFlash] = useState(false)
  const [stats, setStats] = useState<Stats>({ presses: 0, reached: false })
  const statsRef = useRef(stats)
  const modalityRef = useRef(true)
  const focusedRef = useRef<string | null>(null)

  const isStep = mode === 'step'
  const nav = NAV.slice(0, compact ? Math.min(config.navLinks, 4) : config.navLinks)
  const headerStops = nav.length + 2
  const stepFocus = isStep ? (step === 1 ? 'skip' : step === 2 ? 'main' : null) : null
  const focusedNow = isStep ? stepFocus : focused
  const showRing = isStep || keyboard

  const commit = (next: Stats) => {
    statsRef.current = next
    setStats(next)
  }

  const setModality = (isKeyboard: boolean) => {
    modalityRef.current = isKeyboard
    setKeyboard(isKeyboard)
  }

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    const key = target.dataset.fk
    if (!key) return
    if (showsFocus(target)) setModality(true)
    if (focusedRef.current === key) return
    focusedRef.current = key
    setFocused(key)
    if (!modalityRef.current) return
    const inMain = key === 'main' || key === 'cta' || key === 'demo-link'
    const current = statsRef.current
    if (current.reached) {
      // Focus came back to the header (Shift+Tab): start a new count.
      if (!inMain) commit({ presses: 1, reached: false })
      return
    }
    commit({ presses: current.presses + 1, reached: inMain })
  }

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      focusedRef.current = null
      setFocused(null)
    }
  }

  const skip = () => {
    const scroller = scrollerRef.current
    const main = mainRef.current
    const heading = headingRef.current
    if (!scroller || !main || !heading) return
    // Mark the content as reached before focusing, so the focus event is not counted as another Tab press.
    if (!statsRef.current.reached) commit({ presses: statsRef.current.presses, reached: true })
    // Focus (preventScroll), then scroll the demo's own container.
    heading.focus({ preventScroll: true })
    focusedRef.current = 'main'
    setFocused('main')
    scroller.scrollTo({ top: Math.max(0, main.offsetTop - 12), behavior: reduced ? 'auto' : 'smooth' })
    setFlash(true)
    cancelFlash.current?.()
    cancelFlash.current = timers.after(config.highlightMs, () => setFlash(false))
  }

  const onSkipClick = (event: MouseEvent) => {
    event.preventDefault()
    skip()
  }
  // Synthetic key events have no default action, so the scripted Enter is handled here; a real Enter on a
  // link fires click natively.
  const onSkipKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.isTrusted) skip()
  }
  const stop = (event: MouseEvent) => event.preventDefault()

  const ring = (key: string) => (showRing && focusedNow === key ? 'outline-2 outline-offset-2 outline-solid outline-focus' : 'outline-none')
  const tabs = headerStops + 1

  return (
    <div
      className={cn('relative size-full', compact ? 'p-2' : 'p-4')}
      onFocus={onFocus}
      onBlur={onBlur}
      onPointerDown={() => setModality(false)}
      onKeyDown={() => setModality(true)}
    >
      <div className="relative flex size-full flex-col overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]">
        {withSkip ? (
          <a
            href={`#${uid}-main`}
            data-demo="skip"
            data-fk="skip"
            onClick={onSkipClick}
            onKeyDown={onSkipKeyDown}
            className={cn(
              'absolute z-30 inline-flex items-center gap-1.5 rounded-lg bg-foreground font-semibold text-background shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus',
              compact ? 'top-2 left-2 px-2.5 py-1 text-[10px]' : 'top-3 left-3 px-3.5 py-2 text-[13px]',
              focusedNow === 'skip' ? 'translate-y-0 opacity-100' : reduced ? 'pointer-events-none opacity-0' : 'pointer-events-none -translate-y-[200%] opacity-0',
              reduced ? 'transition-opacity duration-100' : 'transition-[transform,opacity] duration-200 ease-out',
              ring('skip'),
            )}
          >
            {t('Skip to main content')}
            <ArrowRightIcon className="size-3.5 rotate-90" aria-hidden />
          </a>
        ) : null}

        <div ref={scrollerRef} data-demo="scroller" className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <header data-demo="header" className={cn('border-b border-border bg-card', compact ? 'px-3 py-2' : 'px-6 py-4')}>
            <div className="flex items-center justify-between gap-3">
              <a href={`#${uid}-home`} data-fk="brand" onClick={stop} className={cn('flex items-center gap-2 rounded-md font-semibold tracking-tight text-foreground', compact ? 'text-[11px]' : 'text-sm', ring('brand'))}>
                <span className={cn('flex items-center justify-center rounded-lg bg-foreground text-background', compact ? 'size-5' : 'size-7')}>
                  <HexagonIcon className={compact ? 'size-3' : 'size-4'} aria-hidden />
                </span>
                {'Northwind'}
              </a>
              <button type="button" data-fk="search" className={cn('flex items-center gap-1.5 rounded-md bg-muted px-2.5 text-muted-foreground', compact ? 'h-6 text-[10px]' : 'h-8 text-xs', ring('search'))}>
                <SearchIcon className="size-3.5" aria-hidden />
                {t('Search')}
              </button>
            </div>
            <nav aria-label={t('Primary')} data-demo="nav" className={cn('flex flex-wrap items-center', compact ? 'mt-1.5 gap-x-2' : 'mt-3 gap-x-1 gap-y-0.5')}>
              {nav.map((link, index) => (
                <a
                  key={link}
                  href={`#${uid}-${link}`}
                  data-fk={`nav-${index}`}
                  data-demo={`nav-${index}`}
                  onClick={stop}
                  className={cn('rounded-md font-medium text-muted-foreground', compact ? 'px-0.5 py-0.5 text-[10px]' : 'px-2.5 py-1.5 text-[13px]', ring(`nav-${index}`), focusedNow === `nav-${index}` && 'bg-muted text-foreground')}
                >
                  {t(link)}
                </a>
              ))}
            </nav>
          </header>

          <div ref={mainRef} id={`${uid}-main`} role="region" aria-label={t('Main content')} className={cn('mx-auto', compact ? 'min-h-[170px] px-3 py-3' : 'max-w-[760px] px-8 py-8')}>
            <h1
              ref={headingRef}
              tabIndex={-1}
              data-demo="heading"
              data-fk="main"
              className={cn(
                'inline-block rounded-md font-semibold tracking-tight text-foreground transition-colors',
                compact ? 'text-sm' : 'text-3xl',
                flash || (focusedNow === 'main' && showRing) ? 'bg-accent-blue/10' : 'bg-transparent',
                ring('main'),
              )}
              style={{ transitionDuration: `${reduced ? 100 : 240}ms` }}
            >
              {t('See how your team is really doing')}
            </h1>
            <p className={cn('mt-2 max-w-[52ch] leading-relaxed text-muted-foreground', compact ? 'text-[10px]' : 'text-sm')}>
              {t('Northwind turns usage, sessions and requests into one calm overview, so you can spot trends before your customers do.')}
            </p>
            <div className={cn('flex items-center gap-2', compact ? 'mt-2' : 'mt-5 gap-3')}>
              <button type="button" data-demo="cta" data-fk="cta" className={cn('rounded-lg bg-accent-blue-solid font-semibold text-white', compact ? 'px-2.5 py-1 text-[10px]' : 'px-4 py-2 text-[13px]', ring('cta'))}>
                {t('Start free trial')}
              </button>
              <a href={`#${uid}-demo`} data-fk="demo-link" onClick={stop} className={cn('rounded-md font-medium text-accent-blue-text', compact ? 'text-[10px]' : 'px-1 py-1 text-[13px]', ring('demo-link'))}>
                {t('Book a demo')}
              </a>
            </div>
            {compact ? null : (
              <div className="mt-8 grid grid-cols-3 gap-3">
                {FEATURES.map((feature) => (
                  <div key={feature.title} className="min-w-0 rounded-xl bg-background p-4 shadow-[var(--ring-card)] @max-[639px]/demo:p-3">
                    <div className="mb-3 h-1.5 w-8 rounded-full bg-accent-blue" />
                    <h2 className="text-[13px] font-semibold text-foreground [overflow-wrap:anywhere]">{t(feature.title)}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t(feature.text)}</p>
                  </div>
                ))}
              </div>
            )}
            {compact ? null : (
              <p className="mt-8 max-w-[56ch] text-sm leading-relaxed text-muted-foreground">
                {t('Every chart has a table view, every report can be exported, and every workspace keeps its own history. Plans start free and scale with your team.')}
              </p>
            )}
          </div>
        </div>

        <div
          data-demo="counter"
          role="group"
          aria-label={t('Tab press counter')}
          className={cn(compact ? 'pointer-events-none absolute right-2 bottom-2 z-20 rounded-xl bg-foreground/90 px-2 py-1 text-[9px] text-background shadow-md' : 'flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border bg-muted/50 px-5 py-2 text-xs text-muted-foreground @max-[559px]/demo:px-3')}
        >
          {compact ? (
            <span className="font-medium tabular-nums">{t('Tab presses: {count}', { count: stats.presses })}</span>
          ) : (
            <>
              <span className="whitespace-nowrap">{t.rich('Without skip link <b>{count} Tab presses</b>', { b: (children) => <b className="font-semibold text-foreground tabular-nums">{children}</b> }, { count: tabs })}</span>
              <span className="whitespace-nowrap @max-[639px]/demo:hidden">{t.rich('With skip link <b>1 Tab + Enter</b>', { b: (children) => <b className="font-semibold text-foreground tabular-nums">{children}</b> })}</span>
              <span className="rounded-full bg-card px-2.5 py-1 whitespace-nowrap shadow-[var(--ring-card)]">
                {withSkip ? t('This run (with link)') : t('This run (no link)')} <b className="font-semibold text-foreground tabular-nums" data-demo="presses">{t.n(stats.presses, '{count} press', '{count} presses')}</b>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export const script: ScriptFactory<SkipLinkConfig> = (b, { config, variant, size }) => {
  if (variant === 'baseline') {
    const links = size === 'card' ? Math.min(config.navLinks, 4) : config.navLinks
    const presses = links + 3
    return [
      b.mark('Tab through the header'),
      b.caption(size === 'card' ? null : 'No skip link: every navigation link is a Tab stop'),
      b.wait(400),
      ...Array.from({ length: presses }, () => b.tab({ hold: 30 })),
      b.wait(600),
      b.caption(null),
    ]
  }
  if (size === 'card') {
    return [b.wait(500), b.tab(), b.wait(700), b.key('Enter'), b.wait(900), b.tab(), b.wait(500)]
  }
  return [
    b.mark('First Tab'),
    b.caption('The first Tab press reveals the skip link'),
    b.wait(700),
    b.tab(),
    b.notice('Hidden until it receives keyboard focus', { target: '[data-demo="skip"]', placement: 'right', hold: 2400 }),
    b.wait(1200),
    b.mark('Skip'),
    b.caption('Enter moves focus to the main content'),
    b.key('Enter'),
    b.wait(500),
    b.notice('Focus lands on the heading; the container scrolled to it', { target: '[data-demo="heading"]', placement: 'bottom', hold: 2400 }),
    b.wait(1500),
    b.mark('Continue'),
    b.caption('The next Tab starts inside the content'),
    b.tab(),
    b.notice('One Tab press instead of the whole header', { target: '[data-demo="counter"]', placement: 'top', hold: 2200 }),
    b.wait(1400),
    b.caption(null),
  ]
}
