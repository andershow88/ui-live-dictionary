import { NavLink, useLocation } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import {
  BookAIcon,
  Columns2Icon,
  FlaskConicalIcon,
  FolderIcon,
  GraduationCapIcon,
  HistoryIcon,
  InfoIcon,
  LayoutGridIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SearchIcon,
  SettingsIcon,
  StarIcon,
} from 'lucide-react'
import { PATTERNS, categoryCounts, visibleCategories } from '@/registry/patterns'
import { useLibrary } from '@/stores/library'
import { useSettings } from '@/stores/settings'
import { useUi } from '@/stores/ui'
import { Tip, Shortcut } from '@/components/ui/tooltip'
import { cn, MOD } from '@/lib/utils'

/**
 * Sidebar modelled on the shared sidebar of MyUsage / Agent Dashboard / News-Site:
 * 224 px / 64 px collapsed, uppercase section headings, 32 px items, tabular counts.
 */
export function Sidebar({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const favorites = useLibrary((s) => Object.keys(s.favorites).length)
  const recent = useLibrary((s) => s.recent.length)
  const collections = useLibrary((s) => s.collections.length)
  const counts = categoryCounts()
  const update = useSettings((s) => s.update)
  const setPaletteOpen = useUi((s) => s.setPaletteOpen)

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex shrink-0 items-start gap-2.5 px-4 pt-4 pb-3', collapsed && 'justify-center px-0')}>
        <AppMark />
        {!collapsed ? (
          <div className="min-w-0">
            <div className="truncate text-[17px] leading-tight font-semibold tracking-[-0.025em]">UI Live Dictionary</div>
            <div className="mt-0.5 truncate text-xs text-muted-foreground">Interaction reference</div>
          </div>
        ) : null}
      </div>

      <div className={cn('shrink-0 px-3 pb-2', collapsed && 'px-2')}>
        <Tip label="Search & commands" shortcut={`${MOD} K`} side="right" disabled={!collapsed}>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className={cn(
              'flex h-8 w-full items-center gap-2 rounded-lg border bg-background px-2.5 text-[13px] text-muted-foreground shadow-xs transition-colors duration-(--duration-hover) hover:text-foreground',
              collapsed && 'justify-center px-0',
            )}
            aria-label={collapsed ? 'Search patterns and commands' : undefined}
            aria-keyshortcuts="Meta+K Control+K"
          >
            <SearchIcon className="size-3.5 shrink-0" aria-hidden />
            {!collapsed ? (
              <>
                <span className="flex-1 text-left">
                  Search…<span className="sr-only"> patterns and commands</span>
                </span>
                <span aria-hidden>
                  <Shortcut keys={`${MOD} K`} inverted={false} />
                </span>
              </>
            ) : null}
          </button>
        </Tip>
      </div>

      <nav aria-label="Main navigation" className="no-scrollbar flex-1 overflow-y-auto px-2.5 pb-3 [&>section+section]:mt-4" data-collapsed={collapsed || undefined}>
        <NavSection title="Library" collapsed={collapsed}>
          <NavItem to="/patterns" icon={LayoutGridIcon} label="All Patterns" count={PATTERNS.length} collapsed={collapsed} onNavigate={onNavigate} end />
          <NavItem to="/favorites" icon={StarIcon} label="Favorites" count={favorites} collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/recent" icon={HistoryIcon} label="Recently Viewed" count={recent} collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/collections" icon={FolderIcon} label="Collections" count={collections} collapsed={collapsed} onNavigate={onNavigate} />
        </NavSection>

        <NavSection title="Categories" collapsed={collapsed}>
          {visibleCategories().map((category) => (
            <NavItem
              key={category.id}
              to={`/categories/${category.id}`}
              icon={category.icon}
              label={category.label}
              count={counts[category.id] ?? 0}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </NavSection>

        <NavSection title="Tools" collapsed={collapsed}>
          <NavItem to="/playground" icon={FlaskConicalIcon} label="Motion Lab" collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/compare" icon={Columns2Icon} label="Compare" collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/learn" icon={GraduationCapIcon} label="Learning Paths" collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/glossary" icon={BookAIcon} label="Glossary" collapsed={collapsed} onNavigate={onNavigate} />
        </NavSection>
      </nav>

      <div className={cn('shrink-0 border-t px-3 py-2', collapsed && 'px-2')}>
        <NavItem to="/settings" icon={SettingsIcon} label="Settings" collapsed={collapsed} onNavigate={onNavigate} />
        <NavItem to="/about" icon={InfoIcon} label="About" collapsed={collapsed} onNavigate={onNavigate} />
        {!onNavigate ? (
          <Tip label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} shortcut={`${MOD} B`} side="right">
            <button
              type="button"
              onClick={() => update({ sidebarCollapsed: !collapsed })}
              className={cn(navItemClass, 'w-full text-muted-foreground', collapsed && 'justify-center px-0')}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
            >
              {collapsed ? <PanelLeftOpenIcon className="size-4" /> : <PanelLeftCloseIcon className="size-4" />}
              {!collapsed ? <span className="flex-1 truncate text-left">Collapse</span> : null}
            </button>
          </Tip>
        ) : null}
      </div>
    </div>
  )
}

function AppMark() {
  return (
    <div className="relative mt-0.5 flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-foreground text-background shadow-sm" aria-hidden>
      <svg viewBox="0 0 32 32" className="size-8">
        <rect x="7" y="9" width="12" height="14" rx="3.5" fill="currentColor" opacity="0.28" />
        <rect x="11" y="9" width="12" height="14" rx="3.5" fill="currentColor" opacity="0.55" />
        <path d="M18.4 13.2 24.6 18l-2.9.5 1.6 3.2-1.4.7-1.6-3.2-2 2.1Z" fill="currentColor" />
      </svg>
    </div>
  )
}

function NavSection({ title, collapsed, children }: { title: string; collapsed: boolean; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      {collapsed ? (
        <div className="mx-auto my-2 h-px w-6 bg-border" aria-hidden />
      ) : (
        <div className="px-2 pt-1 pb-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{title}</div>
      )}
      <div className="flex flex-col gap-px">{children}</div>
    </section>
  )
}

const navItemClass =
  'group flex h-8 items-center gap-2.5 rounded-lg px-2 text-[13px] outline-hidden transition-[background-color,color] duration-(--duration-hover) ease-(--ease-out) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2'

function NavItem({
  to,
  icon: Icon,
  label,
  count,
  collapsed,
  end,
  onNavigate,
}: {
  to: string
  icon: LucideIcon
  label: string
  count?: number
  collapsed: boolean
  end?: boolean
  onNavigate?: () => void
}) {
  const location = useLocation()
  // "All Patterns" stays selected while an individual pattern is open from the full library.
  const activeOverride = to === '/patterns' && location.pathname.startsWith('/patterns/') ? true : undefined
  return (
    <Tip label={label} side="right" disabled={!collapsed}>
      <NavLink
        to={to}
        end={end}
        onClick={onNavigate}
        aria-label={collapsed ? label : undefined}
        className={({ isActive }) =>
          cn(
            navItemClass,
            (activeOverride ?? isActive) ? 'bg-secondary font-medium text-foreground' : 'text-foreground/80',
            collapsed && 'justify-center px-0',
          )
        }
      >
        {({ isActive }) => (
          <>
            <Icon className={cn('size-4 shrink-0', (activeOverride ?? isActive) ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground')} strokeWidth={1.85} />
            {!collapsed ? (
              <>
                <span className="flex-1 truncate">{label}</span>
                {count !== undefined && count > 0 ? <span className="text-[11.5px] text-muted-foreground tabular-nums">{count}</span> : null}
              </>
            ) : null}
          </>
        )}
      </NavLink>
    </Tip>
  )
}
