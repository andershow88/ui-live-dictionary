import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  BarChart3Icon,
  ChevronDownIcon,
  FolderKanbanIcon,
  InboxIcon,
  LayoutDashboardIcon,
  MenuIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SettingsIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { layoutBox, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn, MOD } from '@/lib/utils'
import type { CollapsibleSidebarConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Page = 'overview' | 'inbox' | 'reports' | 'settings' | 'q4' | 'brand' | 'mobile'

type NavItem = { id: Page; label: string; icon: LucideIcon; badge?: number }

const TOP: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboardIcon },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon, badge: 4 },
]
const PROJECTS: Array<{ id: Page; label: string }> = [
  { id: 'q4', label: 'Q4 Launch' },
  { id: 'brand', label: 'Brand Refresh' },
  { id: 'mobile', label: 'Mobile App 2.0' },
]
const AFTER: NavItem[] = [{ id: 'reports', label: 'Reports', icon: BarChart3Icon }]
const SETTINGS: NavItem = { id: 'settings', label: 'Settings', icon: SettingsIcon }

const TITLES: Record<Page, string> = {
  overview: 'Overview',
  inbox: 'Inbox',
  reports: 'Reports',
  settings: 'Settings',
  q4: 'Q4 Launch',
  brand: 'Brand Refresh',
  mobile: 'Mobile App 2.0',
}

const CONTENT: Record<Page, Array<[string, string]>> = {
  overview: [['Active projects', '12'], ['Open tasks', '48'], ['Due this week', '7']],
  inbox: [['Unread', '4'], ['Mentions', '2'], ['Assigned to you', '9']],
  reports: [['Weekly active users', '8,214'], ['Tasks completed', '312'], ['Avg. cycle time', '3.4 d']],
  settings: [['Members', '14'], ['Plan', 'Team'], ['Integrations', '5']],
  q4: [['Progress', '68%'], ['Open tasks', '11'], ['Due', 'Dec 20']],
  brand: [['Progress', '41%'], ['Open tasks', '17'], ['Due', 'Jan 12']],
  mobile: [['Progress', '23%'], ['Open tasks', '29'], ['Due', 'Feb 3']],
}

const ROWS: Record<Page, Array<[string, string]>> = {
  overview: [['Maya updated Design System.fig', '2 min ago'], ['Leo commented on Product Roadmap.md', '18 min ago'], ['Build 482 deployed to staging', '1 h ago']],
  inbox: [['Maya Chen · Launch checklist is ready for review', '9:41'], ['Leo Hartmann · Brand assets exported', '8:12'], ['Priya Nair · Can we move the sync?', 'Yesterday']],
  reports: [['Usage by team', 'Updated today'], ['Release health', 'Updated yesterday'], ['Support backlog', 'Updated Mon']],
  settings: [['Workspace name', 'Meridian'], ['Default role', 'Member'], ['Two-factor authentication', 'Required']],
  q4: [['Finalize press kit', 'Due Dec 18'], ['Schedule launch email', 'Due Dec 19'], ['Publish changelog', 'Due Dec 20']],
  brand: [['Review logo variants', 'Due Dec 22'], ['Update colour tokens', 'Due Dec 29'], ['Export guidelines PDF', 'Due Jan 5']],
  mobile: [['Onboarding screens', 'Due Jan 14'], ['Push notification copy', 'Due Jan 21'], ['Beta invite list', 'Due Jan 28']],
}

export default function CollapsibleSidebarDemo({ config, variant, size }: DemoProps<CollapsibleSidebarConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reducedMotion = useReducedMotionAlternative()
  const duration = reducedMotion ? 0 : config.duration

  const rootRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef(new Map<string, HTMLElement>())

  const [collapsed, setCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(true) // baseline: hamburger menu
  const [active, setActive] = useState<Page>('overview')
  const [groupOpen, setGroupOpen] = useState(false)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [tip, setTip] = useState<{ id: string; top: number } | null>(null)

  const expandedWidth = compact ? 128 : 224
  const railWidth = compact ? Math.min(config.railWidth, 44) : config.railWidth
  const rail = enhanced && collapsed
  const hidden = !enhanced && !menuOpen
  const sidebarWidth = hidden ? 0 : rail ? railWidth : expandedWidth

  const tipId = !enhanced || !collapsed || !config.tooltips ? null : (hoverId ?? (keyboard ? focusId : null))
  const tipLabel = tipId ? (tipId === 'toggle' ? t('Expand sidebar') : tipId === 'group' ? t('Projects') : t(TITLES[tipId as Page] ?? tipId)) : null

  useLayoutEffect(() => {
    if (!tipId) {
      setTip(null)
      return
    }
    const element = itemRefs.current.get(tipId)
    const root = rootRef.current
    if (!element || !root) return
    // The tooltip's top is written in layout pixels; the stage may be shown scaled.
    const box = layoutBox(element, root)
    setTip({ id: tipId, top: box.top + box.height / 2 })
  }, [tipId, collapsed, groupOpen])

  const toggle = () => {
    setCollapsed((value) => !value)
    setHoverId(null)
  }

  const select = (id: Page) => {
    setActive(id)
    if (!enhanced) setMenuOpen(false)
  }

  useDemoApi({
    toggle: () => (enhanced ? toggle() : setMenuOpen((value) => !value)),
    hover: (id: string | null) => setHoverId(id),
    select: (id: Page) => select(id),
    group: (value: boolean) => setGroupOpen(value),
  })

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    setKeyboard(true)
    if (event.key.toLowerCase() === 'b' && (event.metaKey || event.ctrlKey) && !event.altKey) {
      event.preventDefault()
      if (enhanced) toggle()
      else setMenuOpen((value) => !value)
    }
  }

  const onGroupClick = () => {
    if (rail) {
      setCollapsed(false)
      setGroupOpen(true)
      return
    }
    setGroupOpen((value) => !value)
  }

  const setItemRef = (id: string) => (element: HTMLElement | null) => {
    if (element) itemRefs.current.set(id, element)
    else itemRefs.current.delete(id)
  }

  const transitionStyle = { transitionDuration: `${duration}ms`, transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }
  const labelStyle = { transitionDuration: `${Math.round(duration * (rail ? 0.4 : 0.7))}ms`, transitionDelay: rail || duration === 0 ? '0ms' : `${Math.round(duration * 0.3)}ms` }

  const itemBase = cn(
    'relative flex items-center rounded-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-focus',
    compact ? 'h-8 gap-2 pl-[9px] text-[11.5px]' : 'h-10 gap-3 pl-[12px] text-[13.5px]',
  )
  const iconClass = compact ? 'size-4 shrink-0' : 'size-5 shrink-0'

  const renderItem = (item: NavItem) => {
    const Icon = item.icon
    const current = active === item.id
    return (
      <li key={item.id}>
        <a
          ref={setItemRef(item.id)}
          href="#"
          data-demo={`nav-${item.id}`}
          aria-current={current ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault()
            select(item.id)
          }}
          onPointerEnter={() => setHoverId(item.id)}
          onPointerLeave={() => setHoverId((value) => (value === item.id ? null : value))}
          onFocus={() => setFocusId(item.id)}
          onBlur={() => setFocusId((value) => (value === item.id ? null : value))}
          className={cn(itemBase, current ? 'bg-chip-on font-medium text-foreground' : hoverId === item.id ? 'bg-muted text-foreground' : 'text-muted-foreground')}
        >
          <span aria-hidden className={cn('absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-accent-blue transition-opacity', current ? 'opacity-100' : 'opacity-0')} style={transitionStyle} />
          <Icon className={iconClass} aria-hidden />
          <span className="min-w-0 flex-1 truncate whitespace-nowrap transition-opacity" style={{ ...labelStyle, opacity: rail ? 0 : 1 }}>
            {t(item.label)}
          </span>
          {item.badge ? (
            <>
              <span
                aria-hidden
                className={cn('mr-2 rounded-full bg-foreground px-1.5 text-[11px] leading-[18px] font-semibold text-background transition-opacity', rail && 'opacity-0')}
                style={labelStyle}
              >
                {item.badge}
              </span>
              <span className="sr-only">{t('{count} unread', { count: item.badge })}</span>
              <span aria-hidden className={cn('absolute top-1.5 size-2 rounded-full bg-accent-blue ring-2 ring-sidebar transition-opacity', compact ? 'left-[22px]' : 'left-[28px]', rail ? 'opacity-100' : 'opacity-0')} style={labelStyle} />
            </>
          ) : null}
        </a>
      </li>
    )
  }

  const sidebar = (
    <div
      id={`${uid}-sidebar`}
      data-demo="sidebar"
      data-state={hidden ? 'hidden' : rail ? 'rail' : 'expanded'}
      inert={hidden}
      className="relative flex shrink-0 flex-col overflow-hidden border-r border-separator bg-sidebar transition-[width]"
      style={{ width: sidebarWidth, ...(enhanced ? transitionStyle : { transitionDuration: '0ms' }), borderRightWidth: hidden ? 0 : 1 }}
    >
      <div className={cn('flex shrink-0 items-center', compact ? 'h-9 gap-2 pl-[11px]' : 'h-14 gap-3 pl-[18px]')}>
        <span className={cn('grid shrink-0 place-items-center rounded-md bg-foreground font-bold text-background', compact ? 'size-4 text-[9px]' : 'size-6 text-[12px]')} aria-hidden>
          M
        </span>
        <span className={cn('truncate font-semibold tracking-tight whitespace-nowrap transition-opacity', compact ? 'text-[12px]' : 'text-[14px]')} style={{ ...labelStyle, opacity: rail ? 0 : 1 }}>
          {'Meridian'}
        </span>
      </div>
      <nav aria-label={t('Main')} className="min-h-0 flex-1 overflow-hidden px-2">
        <ul className="flex flex-col gap-0.5">
          {TOP.map(renderItem)}
          {compact ? null : (
          <li>
            <button
              ref={setItemRef('group')}
              type="button"
              data-demo="group"
              aria-expanded={groupOpen && !rail}
              aria-controls={`${uid}-projects`}
              onClick={onGroupClick}
              onPointerEnter={() => setHoverId('group')}
              onPointerLeave={() => setHoverId((value) => (value === 'group' ? null : value))}
              onFocus={() => setFocusId('group')}
              onBlur={() => setFocusId((value) => (value === 'group' ? null : value))}
              className={cn(itemBase, 'w-full text-left', hoverId === 'group' ? 'bg-muted text-foreground' : 'text-muted-foreground')}
            >
              <FolderKanbanIcon className={iconClass} aria-hidden />
              <span className="min-w-0 flex-1 truncate whitespace-nowrap transition-opacity" style={{ ...labelStyle, opacity: rail ? 0 : 1 }}>
                {t('Projects')}
              </span>
              <ChevronDownIcon className={cn('mr-2 size-3.5 transition-[transform,opacity]', groupOpen && !rail && 'rotate-180', rail && 'opacity-0')} style={labelStyle} aria-hidden />
            </button>
            <div
              id={`${uid}-projects`}
              className="grid transition-[grid-template-rows]"
              style={{ gridTemplateRows: groupOpen && !rail ? '1fr' : '0fr', transitionDuration: `${Math.round(duration * 0.8)}ms` }}
            >
              <ul className="min-h-0 overflow-hidden" inert={!(groupOpen && !rail)}>
                {PROJECTS.map((project) => {
                  const current = active === project.id
                  return (
                    <li key={project.id}>
                      <a
                        ref={setItemRef(project.id)}
                        href="#"
                        data-demo={`nav-${project.id}`}
                        aria-current={current ? 'page' : undefined}
                        onClick={(event) => {
                          event.preventDefault()
                          select(project.id)
                        }}
                        onPointerEnter={() => setHoverId(project.id)}
                        onPointerLeave={() => setHoverId((value) => (value === project.id ? null : value))}
                        className={cn(
                          'relative flex items-center rounded-lg whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-focus',
                          compact ? 'h-7 pl-[28px] text-[11px]' : 'h-8 pl-[44px] text-[13px]',
                          current ? 'bg-chip-on font-medium text-foreground' : hoverId === project.id ? 'bg-muted text-foreground' : 'text-muted-foreground',
                        )}
                      >
                        <span aria-hidden className={cn('absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-accent-blue transition-opacity', current ? 'opacity-100' : 'opacity-0')} />
                        {t(project.label)}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          </li>
          )}
          {AFTER.map(renderItem)}
        </ul>
      </nav>
      <div className="shrink-0 px-2 pb-2">
        <ul className="flex flex-col gap-0.5">
          {compact ? null : renderItem(SETTINGS)}
          {enhanced ? (
          <li>
            <button
              ref={setItemRef('toggle')}
              type="button"
              data-demo="toggle"
              aria-expanded={!collapsed}
              aria-controls={`${uid}-sidebar`}
              aria-label={rail ? t('Expand sidebar') : undefined}
              onClick={toggle}
              onPointerEnter={() => setHoverId('toggle')}
              onPointerLeave={() => setHoverId((value) => (value === 'toggle' ? null : value))}
              onFocus={() => setFocusId('toggle')}
              onBlur={() => setFocusId((value) => (value === 'toggle' ? null : value))}
              className={cn(itemBase, 'w-full text-left', hoverId === 'toggle' ? 'bg-muted text-foreground' : 'text-muted-foreground')}
            >
              {rail ? <PanelLeftOpenIcon className={iconClass} aria-hidden /> : <PanelLeftCloseIcon className={iconClass} aria-hidden />}
              <span className="min-w-0 flex-1 truncate whitespace-nowrap transition-opacity" style={{ ...labelStyle, opacity: rail ? 0 : 1 }}>
                {rail ? t('Expand') : t('Collapse')}
              </span>
              {compact ? null : (
                <span className="mr-2 text-[11px] text-tertiary transition-opacity" style={{ ...labelStyle, opacity: rail ? 0 : 1 }} aria-hidden>
                  {MOD} B
                </span>
              )}
            </button>
          </li>
          ) : null}
        </ul>
      </div>
    </div>
  )

  const rows = ROWS[active]
  const stats = CONTENT[active]
  const page = (
    <div className="flex min-w-0 flex-1 flex-col">
      <header className={cn('flex shrink-0 items-center gap-3 border-b border-separator', compact ? 'h-9 px-3' : 'h-14 px-5')}>
        {enhanced ? null : (
          <button
            type="button"
            data-demo="hamburger"
            aria-expanded={menuOpen}
            aria-controls={`${uid}-sidebar`}
            aria-label={t('Menu')}
            onClick={() => setMenuOpen((value) => !value)}
            className="grid size-8 place-items-center rounded-lg text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <MenuIcon className="size-4" aria-hidden />
          </button>
        )}
        <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[12.5px]' : 'text-[16px]')} data-demo="title">
          {t(TITLES[active])}
        </h2>
      </header>
      <div key={active} className={cn('min-h-0 flex-1 overflow-hidden', compact ? 'p-3' : 'p-5 @max-[559px]/demo:p-3', !reducedMotion || duration === 0 ? 'animate-fade-in' : '')}>
        <div className={cn('grid grid-cols-3', compact ? 'gap-2' : 'gap-3 @max-[559px]/demo:gap-2')}>
          {stats.map(([label, value]) => (
            <div key={label} className={cn('min-w-0 rounded-xl bg-muted/60', compact ? 'px-2 py-1.5' : 'px-3.5 py-3 @max-[559px]/demo:px-2.5 @max-[559px]/demo:py-2')}>
              <div className={cn('truncate text-muted-foreground', compact ? 'text-[10px]' : 'text-[12px] @max-[559px]/demo:text-[11px] @max-[559px]/demo:leading-tight @max-[559px]/demo:whitespace-normal')}>{t(label)}</div>
              <div className={cn('font-semibold tracking-tight tabular-nums', compact ? 'text-[14px]' : 'text-[22px]')}>{t(value)}</div>
            </div>
          ))}
        </div>
        <ul className={cn('divide-y divide-separator', compact ? 'mt-1.5' : 'mt-4')}>
          {rows.slice(0, compact ? 2 : 3).map(([label, meta]) => (
            <li key={label} className={cn('flex items-center justify-between gap-3', compact ? 'h-7 text-[11px]' : 'h-11 text-[13px] @max-[559px]/demo:text-[12.5px] @max-[559px]/demo:leading-tight')}>
              <span className="min-w-0 truncate @max-[559px]/demo:line-clamp-2 @max-[559px]/demo:whitespace-normal">{t(label)}</span>
              <span className="shrink-0 text-muted-foreground">{t(meta)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )

  return (
    <div ref={rootRef} data-demo="app" onKeyDown={onKeyDown} onPointerDown={() => setKeyboard(false)} className="relative flex size-full overflow-hidden bg-card text-foreground">
      {sidebar}
      {page}
      {tip && tipLabel && tipId ? (
        <div
          role="presentation"
          aria-hidden
          data-demo="tooltip"
          className="pointer-events-none absolute z-20 -translate-y-1/2 rounded-md bg-foreground px-2 py-1 text-[12px] font-medium whitespace-nowrap text-background shadow-md animate-fade-in"
          style={{ left: railWidth + 8, top: tip.top }}
        >
          {tipLabel}
          {tipId === 'toggle' ? <span className="ml-2 opacity-70">{MOD} B</span> : null}
        </div>
      ) : null}
    </div>
  )
}

const TOGGLE = '[data-demo="toggle"]'
const nav = (id: string) => `[data-demo="nav-${id}"]`

export const script: ScriptFactory<CollapsibleSidebarConfig> = (b, { config, size, variant }) => {
  const call = (name: string, ...args: unknown[]) => b.call(({ api }) => (api[name] as (...a: unknown[]) => void)(...args))

  if (size === 'card') {
    if (variant === 'baseline') {
      return [
        b.pointer('mouse', { at: [0.8, 0.8] }),
        b.moveTo('[data-demo="hamburger"]', { duration: 650 }),
        call('toggle'),
        b.wait(900),
        call('toggle'),
        b.wait(700),
        b.moveTo({ at: [0.6, 0.7] }, { duration: 450 }),
      ]
    }
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      b.moveTo(TOGGLE, { duration: 650 }),
      call('toggle'),
      b.wait(850),
      b.moveTo(nav('inbox'), { duration: 500 }),
      call('hover', 'inbox'),
      b.wait(700),
      call('hover', null),
      b.moveTo(nav('reports'), { duration: 400 }),
      call('select', 'reports'),
      b.wait(700),
      call('toggle'),
      b.wait(700),
    ]
  }

  if (variant === 'baseline') {
    return [
      b.mark('Hide'),
      b.caption('A hamburger hides the whole navigation'),
      b.pointer('mouse', { at: [0.7, 0.8] }),
      ...b.click('[data-demo="hamburger"]', { moveDuration: 900 }),
      b.notice('The sidebar disappears completely and the content jumps — no icons remain', { target: '[data-demo="title"]', placement: 'bottom', hold: 2400 }),
      b.wait(1400),
      b.mark('Navigate'),
      b.caption('To go anywhere, the menu has to be opened again'),
      ...b.click('[data-demo="hamburger"]', { moveDuration: 500 }),
      b.wait(900),
      ...b.click(nav('reports'), { moveDuration: 700 }),
      b.wait(900),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  return [
    b.mark('Collapse'),
    b.caption('Collapse the sidebar to an icon rail'),
    b.pointer('mouse', { at: [0.8, 0.8] }),
    ...b.click(TOGGLE, { moveDuration: 900 }),
    b.notice(config.duration > 0 ? 'The width animates, labels fade, and the icons stay exactly where they were' : 'The labels are gone at once, and the icons stay exactly where they were', { target: '[data-demo="sidebar"]', placement: 'right', hold: 2200 }),
    b.wait(900),
    b.mark(config.tooltips ? 'Tooltips' : 'Icon rail'),
    b.caption(config.tooltips ? 'In the rail, tooltips name each destination' : 'Without tooltips, the icons in the rail have to speak for themselves'),
    b.moveTo(nav('inbox'), { duration: 700 }),
    b.wait(900),
    ...b.click(nav('reports'), { moveDuration: 500 }),
    b.notice('The active indicator stays aligned with the icon', { target: nav('reports'), placement: 'right', hold: 1800 }),
    b.wait(800),
    b.mark('Keyboard'),
    b.caption('The same toggle works from the keyboard'),
    b.hidePointer(),
    b.focus(TOGGLE),
    b.key('b', { modifiers: { metaKey: true } }),
    b.wait(900),
    b.mark('Groups'),
    b.caption('Expanded, nav groups open in place'),
    b.pointer('mouse', { at: [0.5, 0.5] }),
    ...b.click('[data-demo="group"]', { moveDuration: 800 }),
    b.wait(700),
    ...b.click(nav('q4'), { moveDuration: 600 }),
    b.wait(900),
    b.hidePointer(),
    b.caption(null),
  ]
}
