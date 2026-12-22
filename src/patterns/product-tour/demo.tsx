import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent as ReactFocusEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import { BarChart3Icon, CircleHelpIcon, CompassIcon, FileTextIcon, LayoutDashboardIcon, PlusIcon, SearchIcon, SettingsIcon, UsersIcon, XIcon } from 'lucide-react'
import { focusWithin, layoutBox, showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ProductTourConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Placement = 'right' | 'bottom' | 'top' | 'left'
type TourStep = { id: string; selector: string; title: string; body: string; placement: Placement }
type Box = { x: number; y: number; w: number; h: number }

const TOUR: TourStep[] = [
  { id: 'nav', selector: '[data-tour="nav"]', title: 'Your workspace', body: 'Switch between the overview, reports and your audience from the sidebar.', placement: 'right' },
  { id: 'search', selector: '[data-tour="search"]', title: 'Find anything', body: 'Search reports, people and settings from one place.', placement: 'bottom' },
  { id: 'new', selector: '[data-tour="new"]', title: 'Create a report', body: 'Start from a template or a blank page and share it with your team.', placement: 'bottom' },
  { id: 'chart', selector: '[data-tour="chart"]', title: 'Track performance', body: 'Revenue and activity update live, so you always see where you stand.', placement: 'top' },
]

export const steps: StepDefinition[] = [
  { title: 'Entry point', description: 'The tour is offered, never forced: a visible “Take the tour” button starts it, and it can be restarted at any time.', highlight: '[data-demo="start"]', property: 'button → start()' },
  { title: 'Spotlight and popover', description: 'A dimmed layer with a cut-out highlights the first target. A popover next to it explains the feature and shows the position (“1 of 4”). Focus moves into the popover.', highlight: '[data-demo="spotlight"]', property: 'box-shadow spread · focus → popover' },
  { title: 'Moving between targets', description: 'Next moves the cut-out and the popover smoothly to the next target. Back returns, Skip ends the tour.', highlight: '[data-demo="popover"]', property: 'transform + width/height transition' },
  { title: 'Last step', description: 'The final step replaces Next with Done and closes the tour.', highlight: '[data-demo="done"]', property: 'Next → Done' },
  { title: 'Finish', description: 'The layer disappears, the page is interactive again and focus returns to the control that started the tour.', highlight: '[data-demo="start"]', property: 'focus() → start button' },
]

/** Pure: where a popover of size `pop` goes relative to the spotlight `spot` inside a root of size `root`. */
export function placePopover(spot: Box, pop: { w: number; h: number }, root: { w: number; h: number }, preferred: Placement, gap = 14, margin = 8) {
  const fits: Record<Placement, boolean> = {
    right: spot.x + spot.w + gap + pop.w + margin <= root.w,
    left: spot.x - gap - pop.w - margin >= 0,
    bottom: spot.y + spot.h + gap + pop.h + margin <= root.h,
    top: spot.y - gap - pop.h - margin >= 0,
  }
  const order: Placement[] = [preferred, 'bottom', 'top', 'right', 'left']
  const placement = order.find((candidate) => fits[candidate]) ?? preferred
  const clamp = (value: number, max: number) => Math.max(margin, Math.min(max - margin, value))
  let x: number
  let y: number
  if (placement === 'right') {
    x = spot.x + spot.w + gap
    y = clamp(spot.y, root.h - pop.h + margin)
  } else if (placement === 'left') {
    x = spot.x - gap - pop.w
    y = clamp(spot.y, root.h - pop.h + margin)
  } else {
    x = clamp(spot.x, root.w - pop.w + margin)
    y = placement === 'bottom' ? spot.y + spot.h + gap : spot.y - gap - pop.h
  }
  return { x, y: Math.max(margin, Math.min(root.h - pop.h - margin, y)), placement }
}

const BARS = [34, 48, 41, 62, 55, 71, 66, 84]

export default function ProductTourDemo({ config, mode, variant, step, size }: DemoProps<ProductTourConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const isStepMode = mode === 'step'
  const rootRef = useRef<HTMLDivElement>(null)
  const startRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const primaryRef = useRef<HTMLButtonElement>(null)
  const modalButtonRef = useRef<HTMLButtonElement>(null)
  const keyboardRef = useRef(false)
  const focusRequest = useRef<'popover' | 'start' | 'modal' | null>(null)
  const titleId = useId()
  const bodyId = useId()
  const modalTitleId = useId()

  const tour = TOUR.filter((item) => !(compact && item.id === 'nav'))
  const [open, setOpen] = useState(compact && enhanced)
  const [index, setIndex] = useState(compact ? 1 : 0)
  const [boxes, setBoxes] = useState<{ spot: Box; pop: { x: number; y: number } } | null>(null)
  const [ringed, setRinged] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  // Step Through renders the same states the live tour passes through.
  const stepOpen = isStepMode ? step >= 1 && step <= 3 : open
  const stepIndex = isStepMode ? (step === 3 ? tour.length - 1 : Math.min(tour.length - 1, Math.max(0, step - 1))) : index
  const current = tour[stepIndex]
  const active = enhanced && stepOpen
  const last = stepIndex === tour.length - 1

  const openTour = () => {
    setIndex(0)
    setOpen(true)
    focusRequest.current = 'popover'
  }
  const closeTour = () => {
    setOpen(false)
    focusRequest.current = 'start'
  }
  const go = (next: number) => {
    setIndex(next)
    focusRequest.current = 'popover'
  }

  // Measure the target and place the popover. Re-measured when the step or the canvas size changes.
  const measure = () => {
    const root = rootRef.current
    const pop = popRef.current
    if (!root || !pop || !active) return
    const target = root.querySelector<HTMLElement>(current.selector)
    if (!target) return
    // Layout pixels, like offsetWidth, the padding and the translate (the stage may be shown scaled).
    const rootBox = layoutBox(root, root)
    const box = layoutBox(target, root)
    const pad = config.padding
    const spot = { x: box.left - pad, y: box.top - pad, w: box.width + pad * 2, h: box.height + pad * 2 }
    const placed = placePopover(spot, { w: pop.offsetWidth, h: pop.offsetHeight }, { w: rootBox.width, h: rootBox.height }, current.placement)
    setBoxes((previous) => (previous && previous.spot.x === spot.x && previous.spot.y === spot.y && previous.spot.w === spot.w && previous.spot.h === spot.h && previous.pop.x === placed.x && previous.pop.y === placed.y ? previous : { spot, pop: { x: placed.x, y: placed.y } }))
  }

  useLayoutEffect(() => {
    if (!active) {
      setBoxes(null)
      return
    }
    measure()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, stepIndex, config.padding, compact])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !active) return
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, stepIndex, config.padding])

  // Focus management: into the popover when a step is shown, back to the start button at the end.
  useEffect(() => {
    const request = focusRequest.current
    if (!request) return
    focusRequest.current = null
    if (request === 'popover') primaryRef.current?.focus({ preventScroll: true })
    else if (request === 'modal') modalButtonRef.current?.focus({ preventScroll: true })
    else startRef.current?.focus({ preventScroll: true })
  })

  // Content crossfade when the step changes (opacity only).
  useEffect(() => {
    if (!active) return
    contentRef.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 120 : 220, easing: 'ease-out' })
  }, [stepIndex, active, reduced])

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    keyboardRef.current = true
    if (event.key === 'Escape' && config.escapeSkips && (active || modalOpen)) {
      event.stopPropagation()
      if (modalOpen) {
        setModalOpen(false)
        focusRequest.current = 'start'
      } else closeTour()
    }
  }

  const ring = (id: string) => ({
    onFocus: (event: ReactFocusEvent<HTMLElement>) => {
      if (keyboardRef.current || showsFocus(event.currentTarget)) setRinged(id)
    },
    onBlur: () => setRinged((previous) => (previous === id ? null : previous)),
  })
  const focusRing = (id: string) => (ringed === id || (isStepMode && step === 4 && id === 'start') ? 'ring-2 ring-focus ring-offset-2 ring-offset-card' : '')

  const duration = reduced ? 0 : config.moveMs
  const spotStyle = boxes
    ? { transform: `translate3d(${boxes.spot.x}px, ${boxes.spot.y}px, 0)`, width: boxes.spot.w, height: boxes.spot.h }
    : { transform: 'translate3d(0, 0, 0)', width: 0, height: 0 }
  const transition = boxes ? `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), width ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), height ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none'

  const features = [
    { icon: LayoutDashboardIcon, title: 'Workspace sidebar', text: 'Switch between overview, reports and audience.' },
    { icon: SearchIcon, title: 'Search', text: 'Find reports, people and settings.' },
    { icon: PlusIcon, title: 'New report', text: 'Start from a template or a blank page.' },
    { icon: BarChart3Icon, title: 'Live chart', text: 'Revenue and activity update in real time.' },
  ]

  return (
    <div
      ref={rootRef}
      data-demo="root"
      onKeyDown={onKeyDown}
      onPointerDownCapture={() => {
        keyboardRef.current = false
      }}
      className="relative size-full overflow-hidden bg-background text-foreground"
    >
      <div inert={active || modalOpen} className="flex size-full">
        {compact ? null : (
          <aside className="flex w-[168px] shrink-0 flex-col gap-1 border-r @max-[559px]/demo:w-[132px] border-separator bg-card p-3" data-tour="nav">
            <div className="mb-3 flex items-center gap-2 px-2 pt-1 text-sm font-semibold tracking-tight">
              <span className="grid size-6 place-items-center rounded-md bg-foreground text-background">
                <CompassIcon className="size-3.5" aria-hidden />
              </span>
              {'Northwind'}
            </div>
            {[
              { icon: LayoutDashboardIcon, label: 'Overview', current: true },
              { icon: FileTextIcon, label: 'Reports' },
              { icon: UsersIcon, label: 'Audience' },
              { icon: SettingsIcon, label: 'Settings' },
            ].map((item) => (
              <span key={item.label} className={cn('flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px]', item.current ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground')}>
                <item.icon className="size-4" aria-hidden />
                {t(item.label)}
              </span>
            ))}
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className={cn('flex items-center gap-2 border-b border-separator bg-card', compact ? 'h-10 px-2.5' : 'h-14 px-5 @max-[559px]/demo:px-3')}>
            <div data-tour="search" className={cn('flex min-w-0 items-center gap-2 rounded-lg border border-border bg-background text-muted-foreground', compact ? 'h-6 flex-1 px-2 text-[10px]' : 'h-8 max-w-52 min-w-16 flex-1 px-2.5 text-[13px]')}>
              <SearchIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
              <span className="truncate">{t('Search')}</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                ref={startRef}
                type="button"
                data-demo="start"
                onClick={() => {
                  if (enhanced) openTour()
                  else {
                    setModalOpen(true)
                    focusRequest.current = 'modal'
                  }
                }}
                {...ring('start')}
                className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background font-medium whitespace-nowrap text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card', compact ? 'h-6 px-2 text-[10px]' : 'h-8 px-3 text-[13px]', focusRing('start'))}
              >
                <CircleHelpIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
                {t('Take the tour')}
              </button>
              <span
                data-tour="new"
                className={cn('inline-flex shrink-0 items-center gap-1 rounded-lg bg-foreground font-medium whitespace-nowrap text-background', compact ? 'h-6 px-2 text-[10px]' : 'h-8 px-3 text-[13px]')}
              >
                <PlusIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
                {t('New report')}
              </span>
            </div>
          </header>

          <section aria-label={t('Dashboard')} className={cn('grid min-h-0 flex-1 content-start', compact ? 'gap-2 p-2.5' : 'gap-4 p-5 @max-[559px]/demo:gap-3 @max-[559px]/demo:p-3')}>
            <div className={cn('grid', compact ? 'grid-cols-2 gap-2' : 'grid-cols-3 gap-4 @max-[559px]/demo:gap-2')}>
              {[
                { label: 'Revenue', value: '$48.2k', delta: '+12.4%' },
                { label: 'Active users', value: '8,431', delta: '+3.1%' },
                { label: 'Conversion', value: '4.8%', delta: '+0.6%' },
              ]
                .slice(0, compact ? 2 : 3)
                .map((stat) => (
                  <div key={stat.label} className={cn('rounded-xl bg-card ring-card', compact ? 'p-2' : 'p-4 @max-[559px]/demo:p-3')}>
                    <div className={cn('text-muted-foreground', compact ? 'text-[9px]' : 'text-xs')}>{t(stat.label)}</div>
                    <div className={cn('mt-0.5 flex flex-wrap items-baseline gap-x-1.5 font-semibold tracking-tight tabular-nums', compact ? 'text-sm' : 'text-xl')}>
                      {t(stat.value)}
                      <span className={cn('font-medium text-success-text', compact ? 'text-[8px]' : 'text-[11px]')}>{t(stat.delta)}</span>
                    </div>
                  </div>
                ))}
            </div>
            <div data-tour="chart" className={cn('rounded-xl bg-card ring-card', compact ? 'p-2' : 'p-4')}>
              <div className={cn('font-semibold', compact ? 'text-[10px]' : 'text-[13px]')}>{t('Revenue this quarter')}</div>
              <div className={cn('mt-2 flex items-end gap-1.5', compact ? 'h-10' : 'h-24')} aria-hidden>
                {BARS.map((value, i) => (
                  <span key={i} className="flex-1 rounded-sm bg-accent-blue/70" style={{ height: `${value}%` }} />
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {active ? (
        <>
          <div aria-hidden className="absolute inset-0 z-30" data-demo="scrim" />
          <div
            data-demo="spotlight"
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-30 rounded-xl"
            style={{ ...spotStyle, transition, boxShadow: `0 0 0 9999px rgb(0 0 0 / ${config.dim}), 0 0 0 2px var(--accent-blue)`, opacity: boxes ? 1 : 0 }}
          />
          <div
            ref={popRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={bodyId}
            onKeyDown={(event) => {
              // The page behind is inert: Tab wraps inside the popover instead of leaving the document.
              if (event.key !== 'Tab') return
              const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button'))
              const first = buttons[0]
              const lastButton = buttons[buttons.length - 1]
              if (!first || !lastButton) return
              const focused = focusWithin(event.currentTarget)
              if (event.shiftKey && focused === first) {
                event.preventDefault()
                lastButton.focus({ preventScroll: true })
              } else if (!event.shiftKey && focused === lastButton) {
                event.preventDefault()
                first.focus({ preventScroll: true })
              }
            }}
            data-demo="popover"
            className={cn('absolute top-0 left-0 z-40 rounded-xl bg-popover text-popover-foreground shadow-[var(--shadow-popover)] ring-card', compact ? 'w-[200px] p-2.5' : 'w-[300px] p-4')}
            style={{
              transform: `translate3d(${boxes?.pop.x ?? 0}px, ${boxes?.pop.y ?? 0}px, 0)`,
              transition: boxes ? `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none',
              opacity: boxes ? 1 : 0,
            }}
          >
            <div ref={contentRef}>
              <div className="flex items-center justify-between">
                <span data-demo="progress" className={cn('font-medium text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-xs')}>
                  {t('{current} of {total}', { current: stepIndex + 1, total: tour.length })}
                </span>
                <div className="flex gap-1" aria-hidden>
                  {tour.map((item, i) => (
                    <span key={item.id} className={cn('rounded-full transition-colors', compact ? 'size-1' : 'size-1.5', i === stepIndex ? 'bg-foreground' : 'bg-border')} />
                  ))}
                </div>
              </div>
              <h2 id={titleId} className={cn('mt-1.5 font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-[15px]')}>
                {t(current.title)}
              </h2>
              <p id={bodyId} className={cn('mt-1 text-muted-foreground', compact ? 'text-[10px] leading-snug' : 'text-[13px] leading-relaxed')}>
                {t(current.body)}
              </p>
            </div>
            <div className={cn('flex items-center justify-between', compact ? 'mt-2' : 'mt-4')}>
              <button
                type="button"
                data-demo="skip"
                onClick={closeTour}
                {...ring('skip')}
                className={cn('rounded-md py-1 font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'px-1 text-[10px]' : 'px-1.5 text-xs', focusRing('skip'))}
              >
                {t('Skip tour')}
              </button>
              <div className={cn('flex items-center', compact ? 'gap-1' : 'gap-1.5')}>
                {stepIndex > 0 ? (
                  <button
                    type="button"
                    data-demo="back"
                    onClick={() => go(stepIndex - 1)}
                    {...ring('back')}
                    className={cn('rounded-lg border border-border bg-background font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[10px]' : 'h-8 px-3 text-[13px]', focusRing('back'))}
                  >
                    {t('Back')}
                  </button>
                ) : null}
                <button
                  ref={primaryRef}
                  type="button"
                  data-demo={last ? 'done' : 'next'}
                  onClick={() => (last ? closeTour() : go(stepIndex + 1))}
                  {...ring('primary')}
                  className={cn('rounded-lg bg-foreground font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-popover', compact ? 'h-6 px-2 text-[10px]' : 'h-8 px-3.5 text-[13px]', focusRing('primary'))}
                >
                  {last ? t('Done') : t('Next')}
                </button>
              </div>
            </div>
          </div>
        </>
      ) : null}

      {!enhanced && modalOpen ? (
        <div className="absolute inset-0 z-40 grid place-items-center bg-black/45 p-3" data-demo="modal-scrim">
          <div role="dialog" aria-modal="true" aria-labelledby={modalTitleId} data-demo="modal" className={cn('w-full rounded-2xl bg-popover text-popover-foreground shadow-[var(--shadow-dialog)] ring-card', compact ? 'max-w-[250px] p-3' : 'max-w-[420px] p-6')}>
            <div className="flex items-start justify-between">
              <h2 id={modalTitleId} className={cn('font-semibold tracking-tight', compact ? 'text-xs' : 'text-lg')}>
                {t('Welcome to Northwind')}
              </h2>
              <button type="button" aria-label={t('Close')} onClick={() => setModalOpen(false)} className="grid size-6 place-items-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus">
                <XIcon className="size-4" />
              </button>
            </div>
            <ul className={cn(compact ? 'mt-1.5 space-y-1' : 'mt-4 space-y-3')}>
              {features.slice(0, compact ? 3 : 4).map((feature) => (
                <li key={feature.title} className="flex gap-2.5">
                  <feature.icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3' : 'mt-0.5 size-4')} aria-hidden />
                  <div className={compact ? 'text-[9px] leading-tight' : 'text-[13px] leading-snug'}>
                    <span className="font-semibold">{t(feature.title)}.</span> <span className="text-muted-foreground">{t(feature.text)}</span>
                  </div>
                </li>
              ))}
            </ul>
            <button
              ref={modalButtonRef}
              type="button"
              data-demo="close"
              onClick={() => {
                setModalOpen(false)
                focusRequest.current = 'start'
              }}
              className={cn('ml-auto flex rounded-lg bg-foreground font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'mt-2 h-6 px-2.5 text-[10px]' : 'mt-5 h-8 px-4 text-[13px]')}
            >
              {t('Got it')}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export const script: ScriptFactory<ProductTourConfig> = (b, { config, variant, size }) => {
  const START = '[data-demo="start"]'
  const NEXT = '[data-demo="next"]'
  const settle = config.moveMs + 250
  if (variant === 'baseline') {
    return size === 'card'
      ? [b.pointer('mouse', { at: [0.6, 0.8] }), ...b.click(START, { moveDuration: 700 }), b.wait(1900), ...b.click('[data-demo="close"]', { moveDuration: 600 }), b.wait(500)]
      : [
          b.mark('Modal'),
          b.caption('A static modal explains every feature at once'),
          b.pointer('mouse', { at: [0.6, 0.8] }),
          ...b.click(START, { moveDuration: 900 }),
          b.notice('Four features in one block: easy to skim, hard to remember', { hold: 2800 }),
          b.wait(3600),
          b.caption('Dismissing it leaves no connection to the interface behind'),
          ...b.click('[data-demo="close"]', { moveDuration: 800 }),
          b.wait(900),
          b.caption(null),
        ]
  }
  if (size === 'card') {
    return [b.pointer('mouse', { at: [0.7, 0.85] }), b.wait(600), ...b.click(NEXT, { moveDuration: 700 }), b.wait(settle + 500), ...b.click('[data-demo="done"]', { moveDuration: 600 }), b.wait(500)]
  }
  return [
    b.mark('Start'),
    b.caption('The tour starts from a visible button'),
    b.pointer('mouse', { at: [0.7, 0.9] }),
    ...b.click(START, { moveDuration: 900 }),
    b.wait(settle),
    b.notice('The cut-out highlights the target; everything else is dimmed', { hold: 2300 }),
    b.wait(1300),
    b.mark('Steps'),
    b.caption('Next moves the spotlight and the popover to the next target'),
    ...b.click(NEXT, { moveDuration: 700 }),
    b.wait(settle + 600),
    ...b.click(NEXT, { moveDuration: 600 }),
    b.notice('The popover shows the position in the tour: “3 of 4”', { target: '[data-demo="progress"]', placement: 'bottom', hold: 2200 }),
    b.wait(settle + 600),
    ...b.click(NEXT, { moveDuration: 600 }),
    b.wait(settle + 400),
    b.mark('Finish'),
    b.caption('Done ends the tour and returns focus to the button that started it'),
    ...b.click('[data-demo="done"]', { moveDuration: 600 }),
    b.wait(700),
    b.mark('Escape'),
    b.caption(config.escapeSkips ? 'Escape skips the tour at any time' : 'Escape is switched off: only the buttons end the tour'),
    ...b.click(START, { moveDuration: 800 }),
    b.wait(settle + 400),
    b.key('Escape', { target: '[data-demo="popover"]' }),
    b.wait(900),
    b.caption(null),
  ]
}
