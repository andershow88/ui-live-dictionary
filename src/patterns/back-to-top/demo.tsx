import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpIcon } from 'lucide-react'
import { focusWithin, parseCssEasing, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { BackToTopConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const ENTRIES = [
  { version: '4.2.0', title: 'Faster incremental builds', text: 'Module graphs are cached between runs, so rebuilding after a small edit no longer starts from scratch.', tag: 'Performance' },
  { version: '4.1.3', title: 'Fixed export for large reports', text: 'Exports with more than ten thousand rows no longer time out and now include column formatting.', tag: 'Fix' },
  { version: '4.1.2', title: 'Keyboard shortcuts for navigation', text: 'Move between workspaces, projects and recent files without leaving the keyboard.', tag: 'Feature' },
  { version: '4.1.0', title: 'Adaptive appearance', text: 'The interface now follows the system theme and switches at sunset when automatic mode is enabled.', tag: 'Feature' },
  { version: '4.0.5', title: 'Improved offline sync', text: 'Changes made without a connection are merged more reliably, with clearer conflict messages.', tag: 'Improvement' },
  { version: '4.0.4', title: 'Audit log filters', text: 'Filter the audit log by person, action type and date range, and export the result.', tag: 'Feature' },
  { version: '4.0.2', title: 'Webhook retries', text: 'Failed webhook deliveries are retried with exponential backoff and show up in the delivery log.', tag: 'Improvement' },
  { version: '4.0.0', title: 'New navigation', text: 'A redesigned sidebar groups projects by team and keeps recently used items one click away.', tag: 'Feature' },
  { version: '3.9.6', title: 'Accessible charts', text: 'Charts now expose their data as tables for screen readers and support keyboard exploration.', tag: 'Improvement' },
  { version: '3.9.4', title: 'Team roles', text: 'Grant read, comment or edit access per project instead of per workspace.', tag: 'Feature' },
  { version: '3.9.1', title: 'Scheduled reports', text: 'Deliver weekly summaries to any inbox or channel at a time you choose.', tag: 'Feature' },
  { version: '3.9.0', title: 'Smaller bundle', text: 'The default build is smaller after removing unused locale data and polyfills.', tag: 'Performance' },
  { version: '3.8.7', title: 'Search improvements', text: 'Search now understands typos, abbreviations and file extensions.', tag: 'Improvement' },
  { version: '3.8.5', title: 'Fixed duplicate notifications', text: 'A rare race condition could deliver the same notification twice; it is resolved.', tag: 'Fix' },
]

const SIZE = 44
const RADIUS = 19
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function BackToTopDemo({ config, variant, size }: DemoProps<BackToTopConfig>) {
  const { threshold, showProgress, duration, easing, position, moveFocus } = config
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const topRef = useRef<HTMLHeadingElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const running = useRef<{ cancel: () => void } | null>(null)
  const tween = useTween()
  const [offset, setOffset] = useState(0)
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)

  const visible = offset > threshold
  const ring = enhanced && showProgress

  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget
    const max = Math.max(1, el.scrollHeight - el.clientHeight)
    ringRef.current?.setAttribute('stroke-dashoffset', String(CIRCUMFERENCE * (1 - Math.min(1, el.scrollTop / max))))
    const rounded = Math.round(el.scrollTop)
    setOffset((previous) => (previous === rounded ? previous : rounded))
  }

  // The ring is drawn from the scroll position: it needs it when it appears, not only on the next scroll.
  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!ring || !el) return
    const max = Math.max(1, el.scrollHeight - el.clientHeight)
    ringRef.current?.setAttribute('stroke-dashoffset', String(CIRCUMFERENCE * (1 - Math.min(1, el.scrollTop / max))))
  }, [ring])

  const interrupt = () => {
    if (!running.current) return
    running.current.cancel()
    running.current = null
    if (scrollerRef.current) scrollerRef.current.dataset.scrolling = 'false'
  }

  const returnToTop = () => {
    const scroller = scrollerRef.current
    if (!scroller) return
    interrupt()
    const done = () => {
      if (moveFocus) topRef.current?.focus({ preventScroll: true })
      // The button is about to hide: a focus that was on it moves to the scrolling region instead of being lost.
      else if (focusWithin(buttonRef.current)) scroller.focus({ preventScroll: true })
    }
    if (!enhanced || reduced || duration <= 0) {
      scroller.scrollTop = 0
      done()
      return
    }
    scroller.dataset.scrolling = 'true'
    const run = tween({ from: scroller.scrollTop, to: 0, duration, easing: parseCssEasing(easing), onUpdate: (value) => { scroller.scrollTop = value } })
    running.current = run
    void run.promise.then((completed) => {
      if (!completed) return
      running.current = null
      scroller.dataset.scrolling = 'false'
      done()
    })
  }

  const motion = enhanced && !reduced
  const buttonStyle = {
    opacity: visible ? 1 : 0,
    transform: visible ? `translate3d(0, 0, 0) scale(${pressed ? 0.92 : 1})` : motion ? 'translate3d(0, 10px, 0) scale(0.8)' : 'none',
    visibility: visible ? ('visible' as const) : ('hidden' as const),
    transition: enhanced
      ? `opacity ${reduced ? 100 : 220}ms ease-out, transform ${reduced ? 0 : 260}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${visible ? 0 : reduced ? 100 : 220}ms`
      : 'none',
  }

  return (
    <div className={cn('relative size-full', compact ? 'p-2' : 'p-4')}>
      <div className="relative size-full overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]">
        <div
          ref={scrollerRef}
          data-demo="scroller"
          data-scrolling="false"
          tabIndex={0}
          role="region"
            aria-label={t('Release notes')}
          onScroll={onScroll}
          onWheel={interrupt}
          onTouchStart={interrupt}
          onKeyDown={interrupt}
          className={cn('size-full overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus', compact ? 'px-3 py-3' : 'px-9 py-8')}
        >
          <div className={cn('mx-auto', compact ? '' : 'max-w-[600px]')}>
            <div className={compact ? 'pb-2' : 'pb-6'}>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-accent-blue-text uppercase">{t('Changelog')}</div>
              <h2 ref={topRef} data-demo="top" tabIndex={-1} className={cn('mt-0.5 rounded-sm font-semibold tracking-tight text-foreground outline-none focus:underline focus:decoration-accent-blue focus:decoration-2 focus:underline-offset-4', compact ? 'text-base' : 'text-2xl')}>
                {t('Release notes')}
              </h2>
              {compact ? null : <p className="mt-1.5 text-sm text-muted-foreground">{t('Everything that changed in Meridian, newest first.')}</p>}
            </div>
            <ol className={compact ? 'space-y-2' : 'space-y-6'}>
              {ENTRIES.map((entry) => (
                <li key={entry.version} className={cn('border-t border-border', compact ? 'pt-2' : 'pt-5')}>
                  <div className="flex items-center gap-2">
                    <span className={cn('rounded-md bg-muted font-mono font-medium text-muted-foreground tabular-nums', compact ? 'px-1 text-[9px]' : 'px-1.5 py-0.5 text-xs')}>{entry.version}</span>
                    <span className={cn('rounded-full bg-accent-blue/10 font-medium text-accent-blue-text', compact ? 'px-1.5 text-[8px]' : 'px-2 py-0.5 text-[11px]')}>{t(entry.tag)}</span>
                  </div>
                  <h3 className={cn('font-semibold text-foreground', compact ? 'mt-1 text-[11px]' : 'mt-2 text-base')}>{t(entry.title)}</h3>
                  {compact ? null : <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(entry.text)}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <button
          ref={buttonRef}
          type="button"
          data-demo="button"
          aria-label={t('Back to top')}
          onClick={returnToTop}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => {
            setHover(false)
            setPressed(false)
          }}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          style={{ ...buttonStyle, width: compact ? 34 : SIZE, height: compact ? 34 : SIZE, marginLeft: position === 'center' ? -(compact ? 17 : SIZE / 2) : undefined }}
          className={cn(
            'absolute bottom-4 flex items-center justify-center rounded-full bg-card text-foreground shadow-[var(--shadow-popover),var(--ring-card)] outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card',
            compact ? 'bottom-3' : '',
            position === 'center' ? 'left-1/2' : compact ? 'right-4' : 'right-6',
            hover && enhanced && 'bg-muted',
          )}
        >
          {ring ? (
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="pointer-events-none absolute inset-0 -rotate-90" aria-hidden>
              <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" stroke="var(--border)" strokeWidth="2.5" />
              <circle
                ref={ringRef}
                data-demo="ring"
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke="var(--accent-blue)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE}
              />
            </svg>
          ) : null}
          <ArrowUpIcon className={compact ? 'size-3.5' : 'size-[18px]'} />
        </button>
      </div>
      {/* Top right, beside the short heading: at rest no text of the page lies there, in any size of the stage. */}
      {compact ? null : (
        <div className="pointer-events-none absolute top-7 right-7 rounded-full bg-foreground/85 px-2.5 py-1 text-[11px] font-medium text-background tabular-nums shadow-md" data-demo="status">
          {visible ? t('Scrolled {offset} px · button shown', { offset }) : t('Scrolled {offset} px · button at {threshold} px', { offset, threshold })}
        </div>
      )}
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'
const BUTTON = '[data-demo="button"]'

export const script: ScriptFactory<BackToTopConfig> = (b, { config, variant, size }) => {
  const d = variant === 'baseline' ? 0 : config.duration
  const settle = b.waitFor((root) => (root.querySelector(SCROLLER)?.scrollTop ?? 0) < 1, { timeout: d + 600 })
  const past = config.threshold + 220
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.55, 0.55] }),
      b.wait(300),
      b.scroll(SCROLLER, { by: Math.max(past, 260), duration: 1400 }),
      b.wait(300),
      ...b.click(BUTTON, { moveDuration: 600 }),
      settle,
      b.wait(500),
    ]
  }
  return [
    b.mark('Below the threshold'),
    b.caption('Near the top the control stays out of the way'),
    b.pointer('mouse', { at: [0.55, 0.55] }),
    b.wait(900),
    b.mark('Scroll down'),
    b.caption(t('The button appears after scrolling past {threshold} px', { threshold: config.threshold })),
    b.scroll(SCROLLER, { by: past, duration: 1900 }),
    b.notice('It fades and scales in once the threshold is passed', { target: BUTTON, placement: 'left', hold: 2200 }),
    b.wait(700),
    ...(config.showProgress && variant !== 'baseline'
      ? [b.caption('The ring shows how far through the content you are'), b.scroll(SCROLLER, { by: 900, duration: 2000 }), b.notice('The ring fills with the scroll position', { target: BUTTON, placement: 'left', hold: 2200 }), b.wait(500)]
      : [b.scroll(SCROLLER, { by: 900, duration: 2000 }), b.wait(500)]),
    b.mark('Return'),
    b.caption(
      variant === 'baseline' || config.duration <= 0
        ? config.moveFocus ? 'Activating it jumps to the top and moves focus there' : 'Activating it jumps to the top instantly'
        : config.moveFocus ? 'Activating it returns smoothly and moves focus to the top' : 'Activating it returns smoothly to the top',
    ),
    ...b.click(BUTTON, { moveDuration: 800 }),
    settle,
    b.notice(config.moveFocus ? 'Focus now sits on the heading, so Tab continues from the top' : 'The button hides again once the top region is reached', { target: '[data-demo="top"]', placement: 'bottom', hold: 2400 }),
    b.wait(1400),
    b.caption(null),
  ]
}
