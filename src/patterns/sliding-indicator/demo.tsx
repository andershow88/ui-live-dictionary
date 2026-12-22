import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ActivityIcon, BellIcon, BarChart3Icon, LayoutDashboardIcon, Settings2Icon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { showsFocus, useDemoApi, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SlidingIndicatorConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Tab = {
  id: string
  label: string
  icon: LucideIcon
  title: string
  description: string
  rows: Array<[string, string]>
}

const TABS: Tab[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboardIcon, title: 'Workspace overview', description: 'A summary of this week across all projects.', rows: [['Active projects', '12'], ['Open tasks', '48'], ['Due this week', '7']] },
  { id: 'activity', label: 'Activity', icon: ActivityIcon, title: 'Recent activity', description: 'Latest changes from your team.', rows: [['Maya updated Design System.fig', '2 min ago'], ['Leo commented on Product Roadmap.md', '18 min ago'], ['Build 482 deployed', '1 h ago']] },
  { id: 'analytics', label: 'Analytics', icon: BarChart3Icon, title: 'Usage analytics', description: 'Traffic and engagement for the last 30 days.', rows: [['Active Sessions', '8,214'], ['API Requests', '1.2M'], ['Storage Used', '64%']] },
  { id: 'notifications', label: 'Notifications', icon: BellIcon, title: 'Notifications', description: 'Choose what you are notified about.', rows: [['Mentions and replies', 'On'], ['Weekly digest', 'On'], ['Product updates', 'Off']] },
  { id: 'settings', label: 'Settings', icon: Settings2Icon, title: 'Workspace settings', description: 'Manage members, billing and integrations.', rows: [['Members', '14'], ['Plan', 'Team'], ['Integrations', '5 connected']] },
]

/** Pure helper: index of the next tab for an arrow/Home/End key, or null when the key is not handled. */
export function nextTabIndex(key: string, current: number, count: number): number | null {
  if (key === 'ArrowRight') return (current + 1) % count
  if (key === 'ArrowLeft') return (current - 1 + count) % count
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}

export default function SlidingIndicatorDemo({ config, variant, size }: DemoProps<SlidingIndicatorConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const tabs = compact ? TABS.filter((tab) => tab.id !== 'notifications') : TABS
  const [selected, setSelected] = useState('overview')
  const [hovered, setHovered] = useState<string | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const tabRefs = useRef(new Map<string, HTMLButtonElement>())
  const reducedMotion = useReducedMotionAlternative()
  const animated = variant === 'enhanced'
  const selectedIndex = Math.max(0, tabs.findIndex((tab) => tab.id === selected))
  const activeTab = tabs[selectedIndex]

  const spring = useSprings({ x: 0, w: 0 }, { stiffness: config.stiffness, damping: config.damping, mass: 1 }, ({ x, w }) => {
    const element = indicatorRef.current
    if (!element) return
    element.style.width = `${Math.max(0, w)}px`
    element.style.transform = `translate3d(${x}px, 0, 0)`
  })

  const measure = useCallback(() => {
    const tab = tabRefs.current.get(activeTab.id)
    if (!tab) return null
    return { x: tab.offsetLeft, w: tab.offsetWidth }
  }, [activeTab.id])

  // The indicator is placed without animation on mount and whenever the tab list is re-laid out
  // (style, label widths, size, fonts); a selection change animates it.
  const placed = useRef(false)
  useLayoutEffect(() => {
    const target = measure()
    if (!target) return
    if (!placed.current || !animated || reducedMotion) {
      spring.jump(target)
      placed.current = true
    } else {
      spring.set(target)
    }
  }, [measure, animated, reducedMotion, spring])

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    placed.current = false
    const target = measure()
    if (target) spring.jump(target)
    placed.current = true
    const observer = new ResizeObserver(() => {
      const next = measure()
      if (next && !spring.isAnimating()) spring.jump(next)
    })
    observer.observe(list)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.style, config.equalWidths, compact])

  const select = (index: number, focus: boolean) => {
    const tab = tabs[index]
    setSelected(tab.id)
    if (focus) tabRefs.current.get(tab.id)?.focus({ preventScroll: true })
  }

  // Card previews are inert (no hit-testing, no focus), so their script drives the same state through this API.
  useDemoApi({ select: (id: string) => setSelected(id) })

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    setKeyboard(true)
    const next = nextTabIndex(event.key, selectedIndex, tabs.length)
    if (next === null) return
    event.preventDefault()
    select(next, true)
  }

  const style = config.style
  const trackClass = {
    pill: compact ? 'gap-0.5 rounded-full bg-muted/70 p-[3px]' : 'gap-1 rounded-full bg-muted/70 p-1 @max-[639px]/demo:gap-0.5',
    underline: 'gap-1 border-b border-border @max-[639px]/demo:gap-0.5',
    segmented: 'gap-0 rounded-[10px] bg-muted p-[3px]',
  }[style]
  const indicatorClass = {
    pill: cn(compact ? 'top-[3px] bottom-[3px]' : 'top-1 bottom-1', 'left-0 rounded-full bg-foreground shadow-sm'),
    underline: 'bottom-[-1px] left-0 h-[2px] rounded-full bg-accent-blue',
    segmented: 'top-[3px] bottom-[3px] left-0 rounded-[8px] bg-card shadow-[0_1px_2px_rgb(0_0_0/0.12),0_0_0_1px_color-mix(in_oklch,var(--foreground)_8%,transparent)]',
  }[style]

  return (
    <div className={cn('relative flex size-full flex-col items-center justify-center overflow-hidden', compact ? 'gap-3 px-3' : 'gap-8 px-8 @max-[639px]/demo:gap-6 @max-[639px]/demo:px-3')}>
      <div className={cn('flex flex-col items-center gap-4', compact ? 'w-full' : 'w-full max-w-[640px]')}>
        <div
          ref={listRef}
          role="tablist"
          aria-label={t('Workspace sections')}
          data-demo="tablist"
          data-style={style}
          onKeyDown={onKeyDown}
          onPointerDown={() => setKeyboard(false)}
          className={cn('relative flex max-w-full items-center', trackClass)}
        >
          {animated ? (
            <span
              ref={indicatorRef}
              data-demo="indicator"
              aria-hidden
              className={cn('pointer-events-none absolute will-change-transform', indicatorClass)}
              style={{ width: 0 }}
            />
          ) : null}
          {tabs.map((tab) => {
            const isSelected = tab.id === selected
            const isHovered = hovered === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                ref={(element) => {
                  if (element) tabRefs.current.set(tab.id, element)
                  else tabRefs.current.delete(tab.id)
                }}
                type="button"
                role="tab"
                id={`${uid}-tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`${uid}-panel`}
                tabIndex={isSelected ? 0 : -1}
                data-demo={`tab-${tab.id}`}
                data-selected={isSelected}
                data-keyboard={keyboard}
                onFocus={(event) => {
                  if (showsFocus(event.currentTarget)) setKeyboard(true)
                }}
                onPointerEnter={() => setHovered(tab.id)}
                onPointerLeave={() => setHovered((current) => (current === tab.id ? null : current))}
                onClick={() => select(tabs.indexOf(tab), true)}
                className={cn(
                  'relative z-10 flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap outline-none transition-colors duration-200',
                  compact ? 'h-7 px-2 text-[12px]' : 'h-9 px-4 text-[13.5px] @max-[639px]/demo:px-2.5 @max-[639px]/demo:text-[13px]',
                  style === 'pill' && 'rounded-full',
                  style === 'segmented' && 'rounded-[8px]',
                  style === 'underline' && 'rounded-t-md',
                  config.equalWidths && (compact ? 'min-w-[72px]' : 'min-w-[112px] @max-[639px]/demo:min-w-[88px] @max-[639px]/demo:px-1.5 @max-[639px]/demo:text-[12px]'),
                  // Selected / hovered label colours (state-driven, not :hover, so the simulated pointer works).
                  isSelected
                    ? style === 'pill'
                      ? 'text-background'
                      : 'text-foreground'
                    : isHovered
                      ? 'text-foreground'
                      : 'text-muted-foreground',
                  // Baseline: the selected tab paints its own background and nothing glides.
                  !animated && isSelected && style === 'pill' && 'bg-foreground',
                  !animated && isSelected && style === 'segmented' && 'bg-card shadow-[0_1px_2px_rgb(0_0_0/0.12),0_0_0_1px_color-mix(in_oklch,var(--foreground)_8%,transparent)]',
                  !animated && isSelected && style === 'underline' && 'shadow-[inset_0_-2px_0_var(--accent-blue)]',
                  'data-[keyboard=true]:focus-visible:ring-2 data-[keyboard=true]:focus-visible:ring-focus data-[keyboard=true]:focus-visible:ring-offset-1 data-[keyboard=true]:focus-visible:ring-offset-[var(--canvas)]',
                )}
              >
                {!compact && style !== 'segmented' ? <Icon className="size-3.5 opacity-80 @max-[639px]/demo:hidden" aria-hidden /> : null}
                {t(tab.label)}
              </button>
            )
          })}
        </div>

        {config.showPanel && !compact ? (
          <div
            id={`${uid}-panel`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${activeTab.id}`}
            data-demo="panel"
            key={activeTab.id}
            className="animate-fade-in w-full rounded-xl bg-card p-5 shadow-[var(--ring-card)]"
          >
            <div className="text-[15px] font-semibold tracking-tight">{t(activeTab.title)}</div>
            <div className="mt-0.5 text-[13px] text-muted-foreground">{t(activeTab.description)}</div>
            <ul className="mt-4 divide-y divide-separator">
              {activeTab.rows.map(([label, value]) => (
                <li key={label} className="flex items-center justify-between py-2.5 text-[13px]">
                  <span className="text-foreground">{t(label)}</span>
                  <span className="text-muted-foreground tabular-nums">{t(value)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {compact || !config.showPanel ? (
          <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${activeTab.id}`} className="sr-only">
            {t(activeTab.title)}
          </div>
        ) : null}
        {compact ? <div className="text-[12px] text-muted-foreground">{t(activeTab.title)}</div> : null}
      </div>
    </div>
  )
}

const tab = (id: string) => `[data-demo="tab-${id}"]`

export const script: ScriptFactory<SlidingIndicatorConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.moveTo(tab('analytics'), { duration: 700 }),
      b.call(({ api }) => (api.select as (id: string) => void)('analytics'), { duration: 650 }),
      b.moveTo(tab('settings'), { duration: 500 }),
      b.call(({ api }) => (api.select as (id: string) => void)('settings'), { duration: 650 }),
      b.moveTo(tab('activity'), { duration: 600 }),
      b.call(({ api }) => (api.select as (id: string) => void)('activity'), { duration: 650 }),
      b.moveTo(tab('overview'), { duration: 500 }),
      b.call(({ api }) => (api.select as (id: string) => void)('overview'), { duration: 500 }),
    ]
  }
  return [
    b.mark('Click'),
    b.caption('Select a tab with the pointer'),
    b.pointer('mouse', { at: [0.85, 0.85] }),
    ...b.click(tab('analytics'), { moveDuration: 900 }),
    b.notice(plain ? 'The highlight disappears on one tab and appears on the other' : 'One indicator element glides to the new tab — it is not recreated', { target: tab('analytics'), placement: 'bottom', hold: 2200 }),
    b.wait(900),
    b.mark(config.equalWidths ? 'Equal widths' : 'Variable widths'),
    b.caption(plain ? 'However far the jump, it looks the same' : config.equalWidths ? 'With equal widths only the position changes' : 'The indicator also resizes to fit each label'),
    ...b.click(tab('notifications'), { moveDuration: 600 }),
    b.wait(500),
    ...b.click(tab('overview'), { moveDuration: 700 }),
    b.notice(plain ? 'Nothing shows where the selection came from' : config.equalWidths ? 'A long jump uses the same spring' : 'A long jump uses the same spring — width and position settle together', { target: tab('overview'), placement: 'top', hold: 2400 }),
    b.wait(900),
    b.mark('Keyboard'),
    b.caption('Arrow keys move focus and selection (roving tabindex)'),
    b.key('ArrowRight'),
    b.key('ArrowRight'),
    b.key('End'),
    b.notice(plain ? 'The same jump from the keyboard; only the selected tab is in the Tab order' : 'Keyboard users get the same motion; only the selected tab is in the Tab order', { target: '[data-demo="tablist"]', placement: 'top', hold: 2200 }),
    b.key('Home'),
    b.wait(950),
    b.hidePointer(),
    b.caption(null),
  ]
}
