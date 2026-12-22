import { useRef, useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, HexagonIcon, SearchIcon } from 'lucide-react'
import { showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { StickyNavigationConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const LINKS = ['Overview', 'Activity', 'Analytics', 'Settings']
const METRICS = [
  { label: 'Monthly Usage', value: '2.4 TB', tone: 'bg-accent-blue' },
  { label: 'Active Sessions', value: '1,284', tone: 'bg-success' },
  { label: 'API Requests', value: '86.2k', tone: 'bg-warning' },
]
const ACTIVITY = [
  { who: 'Maya Chen', what: 'deployed Design System v3.2', when: '9:41', tone: 'bg-accent-blue' },
  { who: 'Jonas Weber', what: 'commented on Product Roadmap.md', when: '9:12', tone: 'bg-success' },
  { who: 'Priya Nair', what: 'exported Monthly Report.pdf', when: '8:55', tone: 'bg-warning' },
  { who: 'Luca Moretti', what: 'invited three teammates', when: '8:30', tone: 'bg-accent-blue' },
  { who: 'Sofia Alvarez', what: 'archived Project Assets', when: 'Yesterday', tone: 'bg-success' },
  { who: 'Daniel Okafor', what: 'rotated the API key', when: 'Yesterday', tone: 'bg-warning' },
]
const PARAGRAPHS = [
  'Usage is trending upward across every region, driven mostly by scheduled exports and the new offline sync. Peak load still arrives on Monday mornings.',
  'Session length has stayed stable while the number of short sessions has grown, which suggests people are returning more often for quick checks.',
  'Most requests are reads. Write traffic is concentrated in a small number of workspaces that use the import tools every night.',
]

const BAR_HEIGHT = 64

export default function StickyNavigationDemo({ config, variant, size }: DemoProps<StickyNavigationConfig>) {
  const { behavior, threshold, condenseAt, duration } = config
  const compact = size === 'card'
  const sticky = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const [hidden, setHidden] = useState(false)
  const [condensed, setCondensed] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [direction, setDirection] = useState<'up' | 'down' | null>(null)
  const [active, setActive] = useState('Overview')
  const last = useRef(0)
  const accumulated = useRef(0)
  const lastSign = useRef(0)

  const hides = sticky && (behavior === 'hide-down' || behavior === 'reveal-up')
  const translucent = sticky && behavior === 'translucent'
  const condenses = sticky && behavior === 'condensed'
  const solid = !translucent

  const hiddenNow = hides && hidden
  const reveal = () => setHidden(false)

  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const y = event.currentTarget.scrollTop
    const delta = y - last.current
    last.current = y
    setScrolled(y > 2)
    setCondensed(y >= condenseAt)
    if (delta === 0) return
    const sign = Math.sign(delta)
    // Direction threshold: accumulate movement in one direction; a reversal starts a new run.
    if (sign !== lastSign.current) {
      lastSign.current = sign
      accumulated.current = 0
    }
    accumulated.current += delta
    if (y <= 4) {
      setHidden(false)
      setDirection(null)
      return
    }
    if (Math.abs(accumulated.current) < threshold) return
    const next = accumulated.current > 0 ? 'down' : 'up'
    setDirection(next)
    if (!hides) return
    if (next === 'down' && y > BAR_HEIGHT) setHidden(true)
    else if (next === 'up' && behavior === 'reveal-up') setHidden(false)
  }

  const slide = !reduced
  const barStyle = {
    height: condenses && condensed ? 44 : BAR_HEIGHT,
    transitionDuration: `${reduced ? 0 : duration}ms`,
  }

  return (
    <div className={cn('relative flex size-full flex-col', compact ? 'p-2' : 'p-4')}>
      <div className="relative min-h-0 w-full flex-1 overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]">
        <div data-demo="scroller" tabIndex={0} role="region" aria-label={t('Dashboard content')} onScroll={onScroll}
          // A hidden header cannot take focus: bring it back before the keyboard moves into it.
          onFocus={(event) => {
            if (event.target === event.currentTarget && hiddenNow && showsFocus(event.currentTarget)) reveal()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Tab' && hiddenNow) reveal()
          }}
          className="size-full overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus">
          <header
            data-demo="header"
            data-state={hiddenNow ? 'hidden' : 'visible'}
            onFocusCapture={reveal}
            className={cn('z-10 w-full', sticky ? 'sticky top-0' : 'relative', translucent && '-mb-16')}
            style={{
              height: BAR_HEIGHT,
              pointerEvents: 'none',
              transform: hiddenNow && slide ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
              opacity: hiddenNow && !slide ? 0 : 1,
              visibility: hiddenNow ? 'hidden' : 'visible',
              transition: `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${reduced ? 120 : duration}ms ease, visibility 0s linear ${hiddenNow ? (slide ? duration : 120) : 0}ms`,
            }}
          >
            <div
              data-demo="bar"
              className={cn(
                'pointer-events-auto absolute inset-x-0 top-0 flex items-center justify-between transition-[height,background-color,box-shadow,backdrop-filter] ease-out',
                compact ? 'px-3' : 'px-6 @max-[559px]/demo:px-3',
                solid && 'bg-card',
                translucent && (scrolled && condensed ? 'bg-card/65 backdrop-blur-xl backdrop-saturate-150' : scrolled ? 'bg-card/30 backdrop-blur-md' : 'bg-transparent'),
                sticky && scrolled && (translucent ? (condensed ? 'shadow-[0_1px_0_var(--separator)]' : '') : 'shadow-[0_1px_0_var(--separator),0_6px_16px_rgb(0_0_0/0.05)]'),
                !sticky && 'bg-card shadow-[0_1px_0_var(--separator)]',
              )}
              style={barStyle}
            >
              <div className="flex items-center gap-2">
                <span className={cn('flex items-center justify-center rounded-lg transition-[width,height] ease-out', translucent && !scrolled ? 'bg-white/20 text-white' : 'bg-foreground text-background', condenses && condensed ? 'size-6' : compact ? 'size-6' : 'size-8')} style={{ transitionDuration: `${reduced ? 0 : duration}ms` }}>
                  <HexagonIcon className={condenses && condensed ? 'size-3.5' : 'size-4'} />
                </span>
                {compact ? null : <span className={cn('@max-[559px]/demo:hidden font-semibold tracking-tight transition-colors', translucent && !scrolled ? 'text-white' : 'text-foreground', condenses && condensed ? 'text-[13px]' : 'text-sm')}>{'Northwind'}</span>}
              </div>
              <nav aria-label={t('Primary')} className="flex items-center gap-0.5">
                {(compact ? LINKS.slice(0, 3) : LINKS).map((link) => (
                  <button
                    key={link}
                    type="button"
                    onClick={() => setActive(link)}
                    aria-current={active === link ? 'page' : undefined}
                    className={cn(
                      'rounded-md px-2 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus',
                      compact ? 'py-1 text-[11px]' : 'py-1.5 text-[13px]',
                      translucent && !scrolled
                        ? active === link ? 'bg-black/20 text-white' : 'text-white'
                        : active === link ? 'bg-muted text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    {t(link)}
                  </button>
                ))}
              </nav>
              <div className="flex items-center gap-2">
                {compact ? null : <SearchIcon className={cn('size-4 @max-[559px]/demo:hidden', translucent && !scrolled ? 'text-white/80' : 'text-muted-foreground')} />}
                <span className={cn('flex items-center justify-center rounded-full bg-accent-blue-solid font-semibold text-white', compact ? 'size-5 text-[9px]' : 'size-7 text-[11px]')}>{'AK'}</span>
              </div>
            </div>
          </header>

          <div className={cn('bg-accent-blue-solid text-white', compact ? 'px-3 pt-4 pb-5' : 'px-8 pt-12 pb-10', translucent && (compact ? 'pt-[72px]' : 'pt-[104px]'))}>
            <div className="text-[11px] font-semibold tracking-[0.06em] text-white uppercase">{t('December report')}</div>
            <h2 className={cn('mt-1 font-semibold tracking-tight', compact ? 'text-base' : 'text-3xl')}>{t('Insights that keep up with you')}</h2>
            {compact ? null : <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-white">{t('Usage, activity and requests across every workspace, refreshed as they happen.')}</p>}
          </div>

          <div className={cn('mx-auto space-y-5', compact ? 'p-3' : 'max-w-[720px] space-y-8 px-8 py-8')}>
            <div className="grid grid-cols-3 gap-3">
              {METRICS.map((metric) => (
                <div key={metric.label} className={cn('rounded-xl bg-background shadow-[var(--ring-card)]', compact ? 'p-2' : 'p-4')}>
                  <div className={cn('rounded-full', metric.tone, compact ? 'mb-1 h-1 w-6' : 'mb-3 h-1.5 w-8')} />
                  <div className={cn('text-muted-foreground', compact ? 'text-[9px]' : 'text-xs')}>{t(metric.label)}</div>
                  <div className={cn('font-semibold tracking-tight text-foreground tabular-nums', compact ? 'text-xs' : 'text-xl')}>{t(metric.value)}</div>
                </div>
              ))}
            </div>
            <section>
              <h3 className={cn('font-semibold text-foreground', compact ? 'text-xs' : 'text-base')}>{t('Recent activity')}</h3>
              <ul className={cn('mt-2 divide-y divide-border rounded-xl bg-background shadow-[var(--ring-card)]')}>
                {ACTIVITY.map((item) => (
                  <li key={item.who} className={cn('flex items-center gap-3', compact ? 'p-2' : 'px-4 py-3')}>
                    <span className={cn('shrink-0 rounded-full', item.tone, compact ? 'size-5' : 'size-8')} />
                    <span className={cn('min-w-0 flex-1 truncate text-foreground', compact ? 'text-[10px]' : 'text-sm')}>
                      <span className="font-medium">{item.who}</span> <span className="text-muted-foreground">{t(item.what)}</span>
                    </span>
                    <span className={cn('text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-xs')}>{t(item.when)}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="space-y-3">
              <h3 className={cn('font-semibold text-foreground', compact ? 'text-xs' : 'text-base')}>{t('Summary')}</h3>
              {PARAGRAPHS.map((text) => (
                <p key={text} className={cn('leading-relaxed text-muted-foreground', compact ? 'text-[10px]' : 'text-sm')}>{t(text)}</p>
              ))}
            </section>
            <section className={cn('rounded-xl bg-muted text-muted-foreground', compact ? 'p-2 text-[10px]' : 'p-5 text-sm')}>
              {t('End of report. Scroll back up to navigate between sections.')}
            </section>
          </div>
        </div>
      </div>
      {/* The readout has a row of its own under the page, so it never lies on the page's text; the baseline keeps the
          row empty and stays as tall as the enhanced side. */}
      {compact ? null : (
        <div className="mt-2 flex h-6 shrink-0 items-center">
          {sticky ? (
            <div className="pointer-events-none flex items-center gap-1.5 rounded-full bg-foreground/85 px-2.5 py-1 text-[11px] font-medium text-background shadow-md" data-demo="status">
              {direction === 'up' ? <ArrowUpIcon className="size-3" /> : direction === 'down' ? <ArrowDownIcon className="size-3" /> : <span className="size-3" />}
              {direction ? (direction === 'up' ? t('Scrolling up') : t('Scrolling down')) : t('At rest')} · {hiddenNow ? t('header hidden') : t('header visible')}
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'

const CAPTIONS: Record<string, [string, string, string]> = {
  always: ['The header stays pinned while the content scrolls', 'It is still there when scrolling back up', 'Always available, always taking space'],
  'hide-down': ['Scrolling down hides the header to give content room', 'Scrolling up does not bring it back…', 'It returns only at the top of the content'],
  'reveal-up': ['Scrolling down hides the header to give content room', 'The first upward scroll brings it straight back', 'Pinned again when the reader wants to navigate'],
  condensed: ['After a short scroll the header condenses', 'The slimmer bar keeps navigation while saving space', 'It expands again at the top'],
  translucent: ['The header turns translucent once content passes beneath it', 'The blurred backdrop keeps context without a heavy bar', 'At the top it is transparent over the hero'],
}

/** What the notices add to the captions while the reader scrolls down and up again. */
const NOTES: Record<string, [string, string]> = {
  always: ['The links are in the same place at every scroll position', 'The pinned bar costs its height on every screen'],
  'hide-down': ['The header slides out of view once the direction is clear', 'Still hidden: the way back leads all the way to the top'],
  'reveal-up': ['The header slides out of view once the direction is clear', 'A short movement upward is enough, anywhere in the page'],
  condensed: ['A lower bar with the same links: the content gains the difference', 'The compact form stays in both directions'],
  translucent: ['The content shows through, softened by the blur', 'The bar looks the same in both directions'],
}

export const script: ScriptFactory<StickyNavigationConfig> = (b, { config, variant, size }) => {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.65] }),
      b.wait(400),
      b.scroll(SCROLLER, { by: 280, duration: 1300 }),
      b.wait(250),
      b.scroll(SCROLLER, { by: -130, duration: 800 }),
      b.wait(500),
      b.scroll(SCROLLER, { to: 'start', duration: 900 }),
      b.wait(300),
    ]
  }
  const plain = variant === 'baseline'
  const [c1, c2, c3] = plain
    ? ['The header scrolls away with the content', 'To navigate, the reader has to scroll all the way back', 'Only back at the top is the navigation reachable again']
    : (CAPTIONS[config.behavior] ?? CAPTIONS.always)
  const [n1, n2] = plain ? ['The links are gone with the header', 'The way back to them is as long as the way down'] : (NOTES[config.behavior] ?? NOTES.always)
  const hidesHeader = config.behavior === 'hide-down' || config.behavior === 'reveal-up'
  return [
    b.mark('Scroll down'),
    b.caption(c1),
    b.pointer('mouse', { at: [0.7, 0.65] }),
    b.wait(800),
    b.scroll(SCROLLER, { by: 520, duration: 2000 }),
    b.notice(n1, plain ? { target: SCROLLER, placement: 'top', hold: 2200 } : { target: hidesHeader ? '[data-demo="status"]' : '[data-demo="bar"]', placement: hidesHeader ? 'top' : 'bottom', hold: 2200 }),
    b.wait(700),
    b.mark('Scroll up'),
    b.caption(c2),
    b.scroll(SCROLLER, { by: -220, duration: 1300 }),
    b.wait(900),
    b.notice(n2, plain ? { target: SCROLLER, placement: 'top', hold: 2200 } : { target: '[data-demo="status"]', placement: 'top', hold: 2200 }),
    b.scroll(SCROLLER, { by: 380, duration: 1500 }),
    b.wait(400),
    b.mark('Back to top'),
    b.caption(c3),
    b.scroll(SCROLLER, { to: 'start', duration: 1800 }),
    b.wait(1000),
    b.caption(null),
  ]
}
