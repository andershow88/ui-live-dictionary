import { useId, useRef, useState } from 'react'
import { BellIcon, CalendarIcon, FileTextIcon, HomeIcon, InboxIcon, MenuIcon, MessageSquareIcon, SearchIcon, ShieldCheckIcon, SlidersHorizontalIcon, UserIcon, UsersIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useDemoApi, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { BottomTabBarConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type TabId = 'home' | 'search' | 'inbox' | 'profile'

type Tab = { id: TabId; label: string; icon: LucideIcon; filled: boolean; badge?: number }
const TABS: Tab[] = [
  { id: 'home', label: 'Home', icon: HomeIcon, filled: true },
  { id: 'search', label: 'Search', icon: SearchIcon, filled: false },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon, filled: true, badge: 3 },
  { id: 'profile', label: 'Profile', icon: UserIcon, filled: true },
]

const FEED: Array<[LucideIcon, string, string]> = [
  [CalendarIcon, 'Design review', 'Today, 10:30 · Studio B'],
  [FileTextIcon, 'Monthly Report.pdf is ready', '2 hours ago'],
  [UsersIcon, 'Leo joined “Q4 Launch”', '3 hours ago'],
  [MessageSquareIcon, 'Priya commented on Roadmap', 'Yesterday'],
  [CalendarIcon, 'Sprint planning', 'Tomorrow, 9:00 · Room 4'],
  [FileTextIcon, 'Brand Guidelines.pdf updated', 'Mon'],
  [UsersIcon, 'Team offsite poll closes', 'Mon'],
  [CalendarIcon, 'Quarterly review', 'Wed, 14:00'],
  [FileTextIcon, 'Onboarding Flow.mp4 uploaded', 'Last week'],
]
const MESSAGES: Array<[string, string, string]> = [
  ['Maya Chen', 'Launch checklist is ready for review', '9:41'],
  ['Leo Hartmann', 'Brand assets exported to the shared folder', '8:12'],
  ['Priya Nair', 'Can we move Thursday’s sync to 11:00?', 'Yesterday'],
  ['Finance', 'Your December invoice is available', 'Yesterday'],
  ['Sam Okafor', 'Thanks — merging this now', 'Mon'],
  ['Design System', 'Release 4.2 notes', 'Mon'],
  ['Ana Torres', 'Photos from the workshop', 'Sun'],
  ['Support', 'Your ticket #2841 was resolved', 'Fri'],
]
const RECENT = ['Product Roadmap', 'Monthly Report', 'Design System', 'Brand Guidelines', 'Onboarding Flow', 'Q4 Budget', 'Team calendar', 'Launch checklist']
const SETTINGS: Array<[LucideIcon, string]> = [[BellIcon, 'Notifications'], [ShieldCheckIcon, 'Privacy & security'], [SlidersHorizontalIcon, 'Preferences']]

export default function BottomTabBarDemo({ config, variant, size }: DemoProps<BottomTabBarConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reducedMotion = useReducedMotionAlternative()
  const tween = useTween()
  const duration = reducedMotion ? 0 : config.duration

  const scrollers = useRef(new Map<TabId, HTMLDivElement>())
  const [active, setActive] = useState<TabId>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [pressed, setPressed] = useState<TabId | null>(null)
  const [query, setQuery] = useState('')
  const [announce, setAnnounce] = useState('')

  const index = TABS.findIndex((tab) => tab.id === active)
  const current = TABS[index]

  const scrollToTop = (id: TabId) => {
    const element = scrollers.current.get(id)
    if (!element || element.scrollTop === 0) return
    if (duration === 0) {
      element.scrollTop = 0
      return
    }
    void tween({ from: element.scrollTop, to: 0, duration: 380, easing: (t) => 1 - Math.pow(1 - t, 3), onUpdate: (value) => (element.scrollTop = value) })
  }

  const select = (id: TabId) => {
    setMenuOpen(false)
    if (id === active) {
      if (config.resetOnReselect && enhanced) {
        scrollToTop(id)
        setAnnounce(t('{tab}, scrolled to top', { tab: t(TABS.find((tab) => tab.id === id)!.label) }))
      }
      return
    }
    setActive(id)
    setAnnounce(t('{tab} tab', { tab: t(TABS.find((tab) => tab.id === id)!.label) }))
  }

  useDemoApi({
    select: (id: TabId) => select(id),
    menu: (value: boolean) => setMenuOpen(value),
    scroll: (id: TabId, top: number) => {
      const element = scrollers.current.get(id)
      if (element) element.scrollTop = top
    },
  })

  const rowH = compact ? 'h-9' : 'h-[52px]'
  const iconBox = (Icon: LucideIcon) => (
    <span className={cn('grid shrink-0 place-items-center rounded-full bg-muted text-muted-foreground', compact ? 'size-6' : 'size-8')}>
      <Icon className={compact ? 'size-3' : 'size-4'} aria-hidden />
    </span>
  )

  const screens: Record<TabId, React.ReactNode> = {
    home: (
      <ul className="divide-y divide-separator px-4">
        {FEED.map(([Icon, title, meta]) => (
          <li key={title} className={cn('flex items-center gap-3', rowH)}>
            {iconBox(Icon)}
            <span className="min-w-0 flex-1">
              <span className={cn('block truncate font-medium', compact ? 'text-[11px]' : 'text-[13px]')}>{t(title)}</span>
              <span className={cn('block truncate text-muted-foreground', compact ? 'text-[10px]' : 'text-[11.5px]')}>{t(meta)}</span>
            </span>
          </li>
        ))}
      </ul>
    ),
    search: (
      <div className="px-4">
        <label className={cn('flex items-center gap-2 rounded-xl bg-muted px-3 text-muted-foreground focus-within:ring-2 focus-within:ring-focus', compact ? 'h-8' : 'h-10')}>
          <SearchIcon className="size-4 shrink-0" aria-hidden />
          <input
            type="search"
            aria-label={t('Search')}
            placeholder={t('Search files and people')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-tertiary"
          />
        </label>
        <div className={cn('font-semibold tracking-[0.06em] text-tertiary uppercase', compact ? 'pt-2 pb-1 text-[9.5px]' : 'pt-4 pb-1 text-[11px]')}>{t('Recent searches')}</div>
        <ul className="divide-y divide-separator">
          {RECENT.filter((item) => t(item).toLowerCase().includes(query.trim().toLowerCase())).map((item) => (
            <li key={item} className={cn('flex items-center gap-3', compact ? 'h-8 text-[11px]' : 'h-11 text-[13px]')}>
              <SearchIcon className="size-3.5 text-muted-foreground" aria-hidden />
              {t(item)}
            </li>
          ))}
        </ul>
      </div>
    ),
    inbox: (
      <ul className="divide-y divide-separator px-4">
        {MESSAGES.map(([from, subject, time], rowIndex) => (
          <li key={from} className={cn('flex items-center gap-3', rowH)}>
            <span className={cn('grid shrink-0 place-items-center rounded-full bg-muted font-semibold text-muted-foreground', compact ? 'size-6 text-[9px]' : 'size-8 text-[11px]')} aria-hidden>
              {t(from).split(' ').map((part) => part[0]).join('').slice(0, 2)}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn('block truncate', compact ? 'text-[11px]' : 'text-[13px]', rowIndex < 3 ? 'font-semibold' : 'font-medium')}>{t(from)}</span>
              <span className={cn('block truncate text-muted-foreground', compact ? 'text-[10px]' : 'text-[11.5px]')}>{t(subject)}</span>
            </span>
            <span className="text-[10.5px] text-tertiary">{t(time)}</span>
          </li>
        ))}
      </ul>
    ),
    profile: (
      <div className="px-4">
        <div className={cn('flex items-center gap-3', compact ? 'py-2' : 'py-4')}>
          <span className={cn('grid place-items-center rounded-full bg-foreground font-semibold text-background', compact ? 'size-9 text-[13px]' : 'size-14 text-[20px]')} aria-hidden>{'MC'}</span>
          <span>
            <span className={cn('block font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[16px]')}>{'Maya Chen'}</span>
            <span className={cn('block text-muted-foreground', compact ? 'text-[10px]' : 'text-[12.5px]')}>{t('Product Designer · Team plan')}</span>
          </span>
        </div>
        <ul className="divide-y divide-separator">
          {SETTINGS.map(([Icon, label]) => (
            <li key={label} className={cn('flex items-center gap-3', rowH)}>
              {iconBox(Icon)}
              <span className={compact ? 'text-[11px]' : 'text-[13px]'}>{t(label)}</span>
            </li>
          ))}
        </ul>
      </div>
    ),
  }

  const appBar = (
    <div className={cn('relative flex shrink-0 items-center gap-2 border-b border-separator bg-card', compact ? 'h-9 px-3' : 'h-12 px-4')}>
      {enhanced ? null : (
        <button
          type="button"
          data-demo="hamburger"
          aria-expanded={menuOpen}
          aria-controls={`${uid}-menu`}
          aria-label={t('Menu')}
          onClick={() => setMenuOpen((value) => !value)}
          className="-ml-2 grid size-8 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <MenuIcon className="size-4" aria-hidden />
        </button>
      )}
      <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[17px]')} data-demo="title">
        {t(current.label)}
      </h2>
      {enhanced ? null : (
        <div
          id={`${uid}-menu`}
          hidden={!menuOpen}
          data-demo="menu"
          className={cn('absolute top-full left-2 z-20 mt-1 rounded-xl bg-popover p-1 shadow-popover ring-1 ring-border', compact ? 'w-32' : 'w-44')}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-demo={`menu-${tab.id}`}
              aria-current={tab.id === active ? 'page' : undefined}
              onClick={() => select(tab.id)}
              className={cn('flex w-full items-center rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-7 px-2 text-[11px]' : 'h-9 px-2.5 text-[13px]', tab.id === active && 'bg-muted font-medium')}
            >
              {t(tab.label)}
            </button>
          ))}
        </div>
      )}
    </div>
  )

  const tabBar = enhanced ? (
    <nav aria-label={t('Primary')} className={cn('relative shrink-0 border-t border-separator bg-card', compact ? 'h-[46px]' : 'h-[76px] pb-3.5')}>
      <div className="relative grid h-full grid-cols-4">
        <span
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 w-1/4"
          style={{ transform: `translateX(${index * 100}%)`, transition: `transform ${duration}ms cubic-bezier(0.34, 1.3, 0.5, 1)`, paddingTop: compact ? 4 : 8 }}
          data-demo="indicator"
        >
          <span className={cn('mx-auto block rounded-full bg-chip-on ring-1 ring-chip-on-border', compact ? 'h-5 w-9' : 'h-8 w-16')} />
        </span>
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = tab.id === active
          return (
            <a
              key={tab.id}
              href="#"
              data-demo={`tab-${tab.id}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault()
                select(tab.id)
              }}
              onPointerDown={() => setPressed(tab.id)}
              onPointerUp={() => setPressed(null)}
              onPointerLeave={() => setPressed((value) => (value === tab.id ? null : value))}
              className="relative flex flex-col items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
              style={{ paddingTop: compact ? 4 : 8 }}
            >
              <span
                className={cn('relative grid place-items-center transition-[transform,color]', compact ? 'h-5 w-9' : 'h-8 w-16', isActive ? 'text-accent-blue-text' : 'text-muted-foreground')}
                style={{ transform: pressed === tab.id ? 'scale(0.9)' : 'scale(1)', transitionDuration: `${reducedMotion ? 0 : 140}ms` }}
              >
                <Icon className={compact ? 'size-3.5' : 'size-[22px]'} fill={isActive && tab.filled ? 'currentColor' : 'none'} strokeWidth={isActive && !tab.filled ? 2.6 : 2} aria-hidden />
                {tab.badge ? (
                  <>
                    <span
                      aria-hidden
                      className={cn('absolute grid place-items-center rounded-full bg-foreground font-semibold text-background ring-2 ring-card', compact ? '-top-0.5 right-1 size-3 text-[8px]' : 'top-0 right-2 size-[18px] text-[10.5px]')}
                    >
                      {tab.badge}
                    </span>
                    <span className="sr-only">{t('{count} unread', { count: tab.badge })}</span>
                  </>
                ) : null}
              </span>
              <span
                className={cn('font-medium transition-colors', compact ? 'mt-px text-[9.5px]' : 'mt-0.5 text-[11.5px]', isActive ? 'text-foreground' : 'text-muted-foreground', config.labels === 'active' && !isActive && 'opacity-0')}
                style={{ transitionDuration: `${reducedMotion ? 0 : 160}ms` }}
              >
                {t(tab.label)}
              </span>
            </a>
          )
        })}
      </div>
    </nav>
  ) : null

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden">
      <div
        data-demo="phone"
        className={cn(
          'relative flex flex-col overflow-hidden bg-card text-foreground shadow-md ring-1 ring-border',
          compact ? 'h-[158px] w-[200px] rounded-2xl' : 'h-[min(calc(100%-28px),540px)] w-[280px] rounded-[34px] ring-[6px] ring-foreground/90',
        )}
      >
        {compact ? null : (
          <div className="flex h-7 shrink-0 items-center justify-between px-6 pt-1 text-[11.5px] font-semibold" aria-hidden>
            <span>9:41</span>
            <span className="h-1.5 w-16 rounded-full bg-foreground/80" />
            <span className="w-6" />
          </div>
        )}
        {appBar}
        <div className="relative min-h-0 flex-1">
          {TABS.filter((tab) => enhanced || tab.id === active).map((tab) => {
            const isActive = tab.id === active
            return (
              <div
                key={enhanced ? tab.id : `${tab.id}-${active}`}
                ref={(element) => {
                  if (element) scrollers.current.set(tab.id, element)
                  else scrollers.current.delete(tab.id)
                }}
                data-demo={`scroller-${tab.id}`}
                data-state={isActive ? 'active' : 'inactive'}
                inert={!isActive}
                tabIndex={0}
                role="region"
                aria-label={t('{tab} content', { tab: t(tab.label) })}
                className="absolute inset-0 overflow-y-auto overscroll-contain py-1 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
                style={{
                  opacity: isActive ? 1 : 0,
                  visibility: isActive ? 'visible' : 'hidden',
                  transition: enhanced ? `opacity ${Math.round(duration * 0.8)}ms linear, visibility 0s linear ${isActive ? 0 : Math.round(duration * 0.8)}ms` : 'none',
                }}
              >
                {screens[tab.id]}
              </div>
            )
          })}
        </div>
        {tabBar}
        {compact || !enhanced ? null : <span aria-hidden className="absolute bottom-1 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-foreground/70" />}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

const tab = (id: string) => `[data-demo="tab-${id}"]`
const scroller = (id: string) => `[data-demo="scroller-${id}"]`

export const script: ScriptFactory<BottomTabBarConfig> = (b, { size, variant, config }) => {
  const call = (name: string, ...args: unknown[]) => b.call(({ api }) => (api[name] as (...a: unknown[]) => void)(...args))

  if (size === 'card') {
    if (variant === 'baseline') {
      return [
        b.pointer('touch', { at: [0.8, 0.85] }),
        b.moveTo('[data-demo="hamburger"]', { duration: 650 }),
        call('menu', true),
        b.wait(700),
        b.moveTo('[data-demo="menu-inbox"]', { duration: 450 }),
        call('select', 'inbox'),
        b.wait(900),
        b.moveTo({ at: [0.6, 0.7] }, { duration: 400 }),
      ]
    }
    return [
      b.pointer('touch', { at: [0.8, 0.85] }),
      call('scroll', 'home', 40),
      b.moveTo(tab('search'), { duration: 600 }),
      call('select', 'search'),
      b.wait(800),
      b.moveTo(tab('inbox'), { duration: 450 }),
      call('select', 'inbox'),
      b.wait(800),
      b.moveTo(tab('home'), { duration: 500 }),
      call('select', 'home'),
      b.wait(500),
      call('select', 'home'),
      b.wait(800),
    ]
  }

  if (variant === 'baseline') {
    return [
      b.mark('Menu'),
      b.caption('The destinations are hidden behind a hamburger'),
      b.pointer('touch', { at: [0.5, 0.9] }),
      b.scroll(scroller('home'), { by: 200, duration: 900 }),
      ...b.tap('[data-demo="hamburger"]', { moveDuration: 800 }),
      b.notice('Every switch takes two taps, and the menu covers the content', { target: '[data-demo="menu"]', placement: 'right', hold: 2200 }),
      b.wait(500),
      ...b.tap('[data-demo="menu-inbox"]', { moveDuration: 600 }),
      b.wait(900),
      b.mark('Return'),
      b.caption('Going back to Home starts at the top again'),
      ...b.tap('[data-demo="hamburger"]', { moveDuration: 600 }),
      ...b.tap('[data-demo="menu-home"]', { moveDuration: 600 }),
      b.notice('The scroll position is lost', { target: '[data-demo="title"]', placement: 'bottom', hold: 2000 }),
      b.wait(1400),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  return [
    b.mark('Switch'),
    b.caption(config.duration > 0 ? 'Tap a tab: the indicator pill slides and the active icon fills' : 'Tap a tab: the indicator pill moves and the active icon fills'),
    b.pointer('touch', { at: [0.5, 0.92] }),
    b.scroll(scroller('home'), { by: 220, duration: 1000 }),
    ...b.tap(tab('search'), { moveDuration: 800 }),
    b.notice(config.duration > 0 ? 'The content cross-fades; the pill moves with one transform' : 'Content and pill change at once', { target: '[data-demo="indicator"]', placement: 'right', hold: 2200 }),
    b.wait(600),
    ...b.tap(tab('inbox'), { moveDuration: 500 }),
    b.wait(500),
    b.scroll(scroller('inbox'), { by: 120, duration: 700 }),
    b.mark('Scroll memory'),
    b.caption('Each tab keeps its own scroll position'),
    ...b.tap(tab('home'), { moveDuration: 600 }),
    b.notice('Home is exactly where it was left', { target: scroller('home'), placement: 'right', hold: 2000 }),
    b.wait(1000),
    b.mark('Reselect'),
    b.caption(config.resetOnReselect ? 'Tapping the active tab scrolls it back to the top' : 'Tapping the active tab does nothing in this configuration'),
    ...b.tap(tab('home'), { moveDuration: 300 }),
    b.wait(1200),
    ...b.tap(tab('profile'), { moveDuration: 600 }),
    b.wait(800),
    b.hidePointer(),
    b.caption(null),
  ]
}
