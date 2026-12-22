import { useLayoutEffect, useRef, useState } from 'react'
import { CalendarClockIcon, KeyRoundIcon, KeyboardIcon, MoonIcon, SearchIcon, ShieldCheckIcon, UsersIcon, WebhookIcon, WifiOffIcon, ZapIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { screenScale, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ScrollRevealConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

interface Feature {
  icon: LucideIcon
  title: string
  text: string
  tone: string
}

const FEATURES: Feature[] = [
  { icon: ZapIcon, title: 'Faster builds', text: 'Incremental compilation reuses cached modules between runs.', tone: 'text-accent-blue-text bg-accent-blue/10' },
  { icon: UsersIcon, title: 'Live collaboration', text: 'See teammates’ cursors and edits as they happen.', tone: 'text-success bg-success/10' },
  { icon: ShieldCheckIcon, title: 'Audit log', text: 'Every permission change is recorded and exportable.', tone: 'text-warning bg-warning/10' },
  { icon: SearchIcon, title: 'Unified search', text: 'Find files, people and commands from one place.', tone: 'text-accent-blue-text bg-accent-blue/10' },
  { icon: MoonIcon, title: 'Adaptive appearance', text: 'The interface follows your system theme automatically.', tone: 'text-muted-foreground bg-muted' },
  { icon: WifiOffIcon, title: 'Offline mode', text: 'Keep working without a connection and sync on return.', tone: 'text-success bg-success/10' },
  { icon: KeyboardIcon, title: 'Keyboard shortcuts', text: 'Every action is reachable without leaving the keys.', tone: 'text-warning bg-warning/10' },
  { icon: WebhookIcon, title: 'Webhooks', text: 'Send events to your own services with signed payloads.', tone: 'text-accent-blue-text bg-accent-blue/10' },
  { icon: CalendarClockIcon, title: 'Scheduled reports', text: 'Deliver weekly summaries to any inbox or channel.', tone: 'text-success bg-success/10' },
  { icon: KeyRoundIcon, title: 'Team roles', text: 'Grant exactly the access each person needs.', tone: 'text-warning bg-warning/10' },
]

interface Look {
  opacity: string
  transform: string
  filter: string
}

/** Hidden state per effect. Visible state is always opacity 1, no transform, no filter. */
function hiddenLook(effect: string, distance: number, reduced: boolean): Look {
  if (reduced) return { opacity: '0', transform: 'none', filter: 'none' }
  switch (effect) {
    case 'slide':
      return { opacity: '0', transform: `translate3d(0, ${distance}px, 0)`, filter: 'none' }
    case 'scale':
      return { opacity: '0', transform: 'scale(0.86)', filter: 'none' }
    case 'blur':
      return { opacity: '0', transform: 'none', filter: 'blur(12px)' }
    case 'blur-slide':
      return { opacity: '0', transform: `translate3d(0, ${distance}px, 0)`, filter: 'blur(10px)' }
    default:
      return { opacity: '0', transform: 'none', filter: 'none' }
  }
}

function animatedChild(wrapper: HTMLElement) {
  return wrapper.firstElementChild as HTMLElement | null
}

export default function ScrollRevealDemo({ config, variant, size }: DemoProps<ScrollRevealConfig>) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [revealed, setRevealed] = useState(0)
  const [total, setTotal] = useState(0)
  const reduced = useReducedMotionAlternative()
  const configRef = useLatest(config)
  const compact = size === 'card'
  const enabled = variant === 'enhanced'
  const { effect, threshold, distance, once } = config

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const items = Array.from(scroller.querySelectorAll<HTMLElement>('[data-reveal]'))
    setTotal(items.length)
    if (!enabled) {
      for (const item of items) {
        const child = animatedChild(item)
        if (child) Object.assign(child.style, { transition: 'none', opacity: '1', transform: 'none', filter: 'none' })
      }
      setRevealed(items.length)
      return
    }

    const shown = new Set<HTMLElement>()
    const hidden = hiddenLook(effect, distance, reduced)
    // Reset every element to its hidden state without a transition.
    for (const item of items) {
      const child = animatedChild(item)
      if (child) Object.assign(child.style, { transition: 'none', ...hidden })
    }
    setRevealed(0)

    const setShown = (item: HTMLElement, visible: boolean, delay: number) => {
      const child = animatedChild(item)
      if (!child) return
      const current = configRef.current
      const duration = reduced ? Math.min(current.duration, 220) : visible ? current.duration : Math.min(current.duration, 260)
      const easing = visible ? current.easing : 'ease-out'
      const look = visible ? { opacity: '1', transform: 'none', filter: 'none' } : hiddenLook(current.effect, current.distance, reduced)
      child.style.transition = ['opacity', 'transform', 'filter'].map((p) => `${p} ${duration}ms ${easing} ${delay}ms`).join(', ')
      Object.assign(child.style, look)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const current = configRef.current
        const entering: HTMLElement[] = []
        for (const entry of entries) {
          const target = entry.target as HTMLElement
          const visible = current.threshold === 0 ? entry.isIntersecting : entry.isIntersecting && entry.intersectionRatio >= current.threshold - 0.001
          if (visible) {
            if (!shown.has(target)) entering.push(target)
          } else if (!current.once && shown.has(target)) {
            shown.delete(target)
            setShown(target, false, 0)
          }
        }
        // Elements that become visible in the same callback are staggered in reading order.
        // The 4 px row tolerance is in layout pixels; the rectangles are measured on screen.
        const scale = screenScale(scroller)
        entering.sort((a, b) => {
          const ra = a.getBoundingClientRect()
          const rb = b.getBoundingClientRect()
          return Math.abs(ra.top - rb.top) / scale > 4 ? ra.top - rb.top : ra.left - rb.left
        })
        entering.forEach((target, index) => {
          shown.add(target)
          setShown(target, true, reduced ? 0 : index * current.stagger)
          if (current.once) observer.unobserve(target)
        })
        setRevealed(shown.size)
      },
      // The scroll container is the root, not the browser viewport.
      { root: scroller, threshold },
    )
    // Commit the hidden state before observing so the first reveal transitions.
    void scroller.offsetHeight
    for (const item of items) observer.observe(item)
    return () => observer.disconnect()
  }, [effect, threshold, distance, once, enabled, reduced, configRef])

  return (
    <div className={cn('relative flex size-full items-stretch justify-center overflow-hidden', compact ? 'p-2' : 'p-4')}>
      <div
        ref={scrollerRef}
        data-demo="scroller"
        tabIndex={0}
        role="region"
            aria-label={t('Release notes')}
        className={cn(
          'relative size-full overflow-y-auto overscroll-contain rounded-xl bg-card shadow-[var(--ring-card)] outline-none focus-visible:ring-2 focus-visible:ring-focus',
          compact ? 'px-3 py-3' : 'px-8 py-7',
        )}
      >
        <div className={cn('mx-auto', compact ? 'max-w-none' : 'max-w-[680px]')}>
          <div data-reveal data-demo="item-header">
            <div className={cn(compact ? 'pb-2' : 'pb-6')}>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-accent-blue-text uppercase">{'Meridian 4.2'}</div>
              <h2 className={cn('font-semibold tracking-tight text-foreground', compact ? 'mt-0.5 text-base' : 'mt-1 text-2xl')}>{t('What’s new')}</h2>
              {compact ? null : <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-muted-foreground">{t('Ten improvements shipped this quarter, from faster builds to finer access control.')}</p>}
            </div>
          </div>
          <div className={cn('grid grid-cols-2', compact ? 'gap-2' : 'gap-4')}>
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div key={feature.title} data-reveal data-demo={`item-${index}`}>
                  <div className={cn('h-full rounded-xl bg-background shadow-[var(--ring-card)]', compact ? 'flex items-center gap-2 p-2' : 'p-4')}>
                    <span className={cn('flex shrink-0 items-center justify-center rounded-lg', feature.tone, compact ? 'size-6' : 'size-9')}>
                      <Icon className={compact ? 'size-3.5' : 'size-[18px]'} />
                    </span>
                    <div className={compact ? 'min-w-0' : 'mt-3'}>
                      <div className={cn('truncate font-medium text-foreground', compact ? 'text-[11px]' : 'text-sm')}>{t(feature.title)}</div>
                      {compact ? null : <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{t(feature.text)}</p>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div data-reveal data-demo="item-footer" className={compact ? 'mt-2' : 'mt-4'}>
            <div className={cn('flex items-center justify-between rounded-xl bg-accent-blue/10 text-accent-blue-text', compact ? 'p-2 text-[11px]' : 'p-4 text-sm')}>
              <span className="font-medium">{t('Ready to upgrade?')}</span>
              <span className="font-semibold">{t('Read the guide')}</span>
            </div>
          </div>
        </div>
      </div>
      {compact || !enabled ? null : (
        <div className="pointer-events-none absolute top-7 right-7 rounded-full bg-foreground/85 px-2.5 py-1 text-[11px] font-medium text-background tabular-nums shadow-md" data-demo="counter">
          {t('Revealed {revealed} / {total}', { revealed, total })}
        </div>
      )}
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'

export const script: ScriptFactory<ScrollRevealConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.6] }),
      b.wait(500),
      b.scroll(SCROLLER, { to: 'end', duration: 2200 }),
      b.wait(500),
      b.scroll(SCROLLER, { to: 'start', duration: 900 }),
      b.wait(300),
    ]
  }
  return [
    b.mark('Initial view'),
    b.caption(plain ? 'All content is simply present, whether or not it is in view' : 'Content inside the viewport is revealed; the rest stays hidden'),
    b.pointer('mouse', { at: [0.74, 0.6] }),
    b.wait(1400),
    ...(plain ? [] : [b.notice(config.stagger > 0 ? 'Elements that appear together are staggered in reading order' : 'Elements that appear together are revealed at the same time', { target: '[data-demo="item-1"]', placement: 'bottom', hold: 2200 })]),
    b.mark('Scroll down'),
    b.caption(plain ? 'New content arrives with no sense of progression' : 'Scrolling brings new elements past the visibility threshold'),
    b.wait(900),
    b.scroll(SCROLLER, { by: 380, duration: 2200 }),
    ...(plain ? [] : [b.notice('Each element is revealed the moment enough of it is visible', { target: '[data-demo="counter"]', placement: 'left', hold: 2200 })]),
    b.wait(500),
    b.scroll(SCROLLER, { to: 'end', duration: 2200 }),
    b.wait(600),
    b.mark(config.once || plain ? 'Scroll back' : 'Re-enter'),
    b.caption(plain ? 'Scrolling back changes nothing' : config.once ? 'Revealed elements stay in place when scrolling back' : 'Elements hide again when they leave and animate on re-entry'),
    b.scroll(SCROLLER, { to: 'start', duration: 2200 }),
    b.wait(config.once || plain ? 800 : 500),
    ...(config.once || plain ? [] : [b.scroll(SCROLLER, { by: 420, duration: 1800 }), b.wait(700)]),
    b.caption(null),
  ]
}
