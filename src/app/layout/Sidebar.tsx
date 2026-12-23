import { useEffect, useId, useMemo } from 'react'
import { Link, NavLink, useLocation, useMatch, useResolvedPath } from 'react-router'
import type { LucideIcon } from 'lucide-react'
import {
  BookAIcon,
  BotMessageSquareIcon,
  ChartColumnIcon,
  ChevronRightIcon,
  Columns2Icon,
  ContrastIcon,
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
import { CATEGORY_GROUPS, groupOfCategory, type Category, type CategoryGroup } from '@/registry/categories'
import { useLibrary } from '@/stores/library'
import { useSettings } from '@/stores/settings'
import { useUi } from '@/stores/ui'
import { EdgeBounceScroller } from '@/components/ui/edge-bounce'
import { Tip, Shortcut } from '@/components/ui/tooltip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/menu'
import { desktopApp } from '@/lib/desktop-app'
import { cn, decodeSegment, MOD } from '@/lib/utils'
import { LANGUAGES, changeLanguage, useT } from '@/i18n'

/** Until the user changes them, the sections are open and the category groups closed: the overview. */
const DEFAULT_OPEN: Record<string, boolean> = { library: true, categories: true, tools: true }

function useOpenState() {
  const open = useSettings((s) => s.sidebarOpen)
  const update = useSettings((s) => s.update)
  return {
    isOpen: (id: string) => open[id] ?? DEFAULT_OPEN[id] ?? false,
    setOpen: (id: string, value: boolean) => update({ sidebarOpen: { ...useSettings.getState().sidebarOpen, [id]: value } }),
  }
}

/** The visible categories of each group and the number of distinct patterns in the group. */
function useGroups() {
  return useMemo(() => {
    const visible = visibleCategories()
    return CATEGORY_GROUPS.map((group) => {
      const categories = visible.filter((category) => (group.categories as readonly string[]).includes(category.id))
      const ids = new Set<string>(group.categories)
      const count = PATTERNS.filter((pattern) => pattern.categories.some((id) => ids.has(id))).length
      return { group, categories, count }
    }).filter((entry) => entry.categories.length > 0)
  }, [])
}

/**
 * Sidebar modelled on the shared sidebar of MyUsage / Agent Dashboard / News-Site:
 * 256 px / 64 px collapsed, collapsible uppercase section headings, 32 px items, tabular counts. Categories are
 * filed under five expandable main categories (CATEGORY_GROUPS).
 */
export function Sidebar({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const favorites = useLibrary((s) => Object.keys(s.favorites).length)
  const recent = useLibrary((s) => s.recent.length)
  const collections = useLibrary((s) => s.collections.length)
  const counts = categoryCounts()
  const update = useSettings((s) => s.update)
  const setPaletteOpen = useUi((s) => s.setPaletteOpen)
  const { isOpen, setOpen } = useOpenState()
  const groups = useGroups()
  const { pathname } = useLocation()
  const activeCategory = pathname.startsWith('/categories/') ? decodeSegment(pathname.split('/')[2] ?? '') : undefined
  const activeGroup = activeCategory ? groupOfCategory(activeCategory)?.id : undefined
  const t = useT()

  // Opening a category (from the library, the palette or a link) reveals it in the sidebar once; the user can
  // collapse the group again afterwards.
  useEffect(() => {
    if (!activeGroup) return
    const open = useSettings.getState().sidebarOpen
    if (open.categories === false || open[activeGroup] !== true) {
      update({ sidebarOpen: { ...open, categories: true, [activeGroup]: true } })
    }
  }, [activeGroup, update])

  return (
    <div className="flex h-full flex-col">
      {desktopApp ? (
        // The window buttons of the desktop application sit here, and the window is moved by this strip. The rail
        // is narrower than the buttons: up here it gives way to the top bar, which then runs across the window.
        <div
          data-window-strip
          data-window-drag
          className={cn(
            'h-(--window-bar) shrink-0 transition-colors duration-(--duration-panel) ease-(--ease-out)',
            collapsed && '-mr-px border-b border-separator bg-background',
          )}
        />
      ) : null}
      <div className={cn('flex shrink-0 items-start gap-2.5 px-4 pt-4 pb-3', collapsed && 'justify-center px-0')}>
        <AppMark />
        {!collapsed ? (
          <div className="min-w-0">
            <div className="truncate text-[17px] leading-tight font-semibold tracking-[-0.025em]">{'UI Live Dictionary'}</div>
            <div className="mt-0.5 truncate text-xs text-muted-foreground">{t('Interaction reference')}</div>
          </div>
        ) : null}
      </div>

      <div className={cn('shrink-0 px-3 pb-2', collapsed && 'px-2')}>
        <Tip label={t('Search & commands')} shortcut={`${MOD} K`} side="right" disabled={!collapsed}>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className={cn(
              'flex h-8 w-full items-center gap-2 rounded-lg border bg-background px-2.5 text-[13px] text-muted-foreground shadow-xs transition-colors duration-(--duration-hover) hover:text-foreground',
              collapsed && 'justify-center px-0',
            )}
            aria-label={collapsed ? t('Search patterns and commands') : undefined}
            aria-keyshortcuts="Meta+K Control+K"
          >
            <SearchIcon className="size-3.5 shrink-0" aria-hidden />
            {!collapsed ? (
              <>
                <span className="flex-1 text-left">
                  {t('Search…')}
                  <span className="sr-only"> {t('patterns and commands')}</span>
                </span>
                <span aria-hidden>
                  <Shortcut keys={`${MOD} K`} inverted={false} />
                </span>
              </>
            ) : null}
          </button>
        </Tip>
      </div>

      <EdgeBounceScroller
        as="nav"
        aria-label={t('Main navigation')}
        className="flex-1"
        scrollerClassName="no-scrollbar px-2.5 pb-3"
        contentClassName="[&>section+section]:mt-4"
        data-collapsed={collapsed || undefined}
      >
        <NavSection id="library" title={t('Library')} collapsed={collapsed} open={isOpen('library')} onToggle={setOpen}>
          <NavItem to="/patterns" icon={LayoutGridIcon} label={t('All Patterns')} count={PATTERNS.length} collapsed={collapsed} onNavigate={onNavigate} end />
          <NavItem to="/favorites" icon={StarIcon} label={t('Favorites')} count={favorites} collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/recent" icon={HistoryIcon} label={t('Recently Viewed')} count={recent} collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/collections" icon={FolderIcon} label={t('Collections')} count={collections} collapsed={collapsed} onNavigate={onNavigate} />
        </NavSection>

        <NavSection id="categories" title={t('Categories')} collapsed={collapsed} open={isOpen('categories')} onToggle={setOpen}>
          {groups.map(({ group, categories, count }) =>
            collapsed ? (
              <GroupMenu key={group.id} group={group} categories={categories} counts={counts} active={group.id === activeGroup} onNavigate={onNavigate} />
            ) : (
              <GroupItem
                key={group.id}
                group={group}
                categories={categories}
                count={count}
                counts={counts}
                open={isOpen(group.id)}
                onToggle={() => setOpen(group.id, !isOpen(group.id))}
                containsActive={group.id === activeGroup}
                onNavigate={onNavigate}
              />
            ),
          )}
        </NavSection>

        <NavSection id="tools" title={t('Tools')} collapsed={collapsed} open={isOpen('tools')} onToggle={setOpen}>
          <NavItem to="/assistant" except="/assistant/statistics" icon={BotMessageSquareIcon} label={t('Assistant')} collapsed={collapsed} onNavigate={onNavigate} />
          {/* A sub-item of the assistant: what its requests used and cost. In the rail it is an icon of its own. */}
          {collapsed ? (
            <NavItem to="/assistant/statistics" icon={ChartColumnIcon} label={t('AI statistics')} collapsed onNavigate={onNavigate} />
          ) : (
            <div className="relative ml-4 flex flex-col gap-px border-l border-separator py-px pl-1">
              <NavItem to="/assistant/statistics" icon={ChartColumnIcon} label={t('Statistics')} collapsed={false} onNavigate={onNavigate} />
            </div>
          )}
          <NavItem to="/playground" icon={FlaskConicalIcon} label={t('Motion Lab')} collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/compare" icon={Columns2Icon} label={t('Compare')} collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/learn" icon={GraduationCapIcon} label={t('Learning Paths')} collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/glossary" icon={BookAIcon} label={t('Glossary')} collapsed={collapsed} onNavigate={onNavigate} />
          <NavItem to="/contrast" icon={ContrastIcon} label={t('Contrast Checker')} collapsed={collapsed} onNavigate={onNavigate} />
        </NavSection>
      </EdgeBounceScroller>

      <div className={cn('shrink-0 border-t px-3 py-2', collapsed && 'px-2')}>
        <LanguageSwitch collapsed={collapsed} />
        <NavItem to="/settings" icon={SettingsIcon} label={t('Settings')} collapsed={collapsed} onNavigate={onNavigate} />
        <NavItem to="/about" icon={InfoIcon} label={t('About')} collapsed={collapsed} onNavigate={onNavigate} />
        {!onNavigate ? (
          <Tip label={collapsed ? t('Expand sidebar') : t('Collapse sidebar')} shortcut={`${MOD} B`} side="right">
            <button
              type="button"
              onClick={() => update({ sidebarCollapsed: !collapsed })}
              className={cn(navItemClass, 'w-full text-muted-foreground', collapsed && 'justify-center px-0')}
              aria-label={collapsed ? t('Expand sidebar') : t('Collapse sidebar')}
              aria-expanded={!collapsed}
            >
              {collapsed ? <PanelLeftOpenIcon className="size-4" /> : <PanelLeftCloseIcon className="size-4" />}
              {!collapsed ? <span className="flex-1 truncate text-left">{t('Collapse')}</span> : null}
            </button>
          </Tip>
        ) : null}
      </div>
    </div>
  )
}

/**
 * Language of the whole application, as in MyUsage: two buttons side by side in the open sidebar; in the
 * collapsed rail one button that shows the current language and switches to the other one.
 */
function LanguageSwitch({ collapsed }: { collapsed: boolean }) {
  const t = useT()
  const current = LANGUAGES.find((language) => language.id === t.language) ?? LANGUAGES[0]
  const other = LANGUAGES.find((language) => language.id !== current.id) ?? LANGUAGES[0]
  if (collapsed) {
    // Named in the language it switches to, so it can be read by someone who does not understand the current one.
    const label = other.id === 'de' ? 'Auf Deutsch umschalten' : 'Switch to English'
    return (
      <Tip label={label} side="right">
        <button
          type="button"
          lang={other.id}
          aria-label={label}
          data-language-switch={current.id}
          onClick={() => void changeLanguage(other.id)}
          className={cn(navItemClass, 'w-full justify-center px-0 text-[11.5px] font-semibold tracking-[0.04em] text-foreground/80')}
        >
          <span aria-hidden>{current.short}</span>
        </button>
      </Tip>
    )
  }
  return (
    <div role="group" aria-label={t('Language')} data-language-switch={current.id} className="mb-1 grid grid-cols-2 gap-0.5 rounded-lg bg-muted p-0.5">
      {LANGUAGES.map((language) => {
        const active = language.id === current.id
        return (
          <button
            key={language.id}
            type="button"
            lang={language.id}
            aria-pressed={active}
            onClick={() => void changeLanguage(language.id)}
            className={cn(
              'h-7 rounded-md text-[12.5px] outline-hidden transition-[background-color,color,box-shadow] duration-(--duration-hover) ease-(--ease-out) focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2',
              active ? 'bg-background font-medium text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {language.label}
          </button>
        )
      })}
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

/**
 * A sidebar section whose heading collapses it (macOS style: the chevron appears on hover and stays visible
 * while the section is closed). In the collapsed rail the sections are always open, separated by a rule.
 */
function NavSection({
  id,
  title,
  collapsed,
  open,
  onToggle,
  children,
}: {
  id: string
  title: string
  collapsed: boolean
  open: boolean
  onToggle: (id: string, open: boolean) => void
  children: React.ReactNode
}) {
  const contentId = useId()
  if (collapsed) {
    return (
      <section aria-label={title}>
        <div className="mx-auto my-2 h-px w-6 bg-border" aria-hidden />
        <div className="flex flex-col gap-px">{children}</div>
      </section>
    )
  }
  return (
    <section aria-label={title}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => onToggle(id, !open)}
        className="group/section flex w-full items-center gap-1 rounded-md px-2 pt-1 pb-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase outline-hidden transition-colors duration-(--duration-hover) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2"
      >
        <span className="flex-1 text-left">{title}</span>
        <ChevronRightIcon
          aria-hidden
          className={cn(
            'size-3.5 shrink-0 transition-[rotate,opacity] duration-(--duration-panel) ease-(--ease-out)',
            open ? 'rotate-90 opacity-0 group-hover/section:opacity-100 group-focus-visible/section:opacity-100' : 'opacity-100',
          )}
        />
      </button>
      <Collapsible id={contentId} open={open}>
        <div className="flex flex-col gap-px">{children}</div>
      </Collapsible>
    </section>
  )
}

/** Height animation without measuring (grid rows 0fr ↔ 1fr); closed content is inert, so it leaves the tab order. */
function Collapsible({ id, open, children }: { id: string; open: boolean; children: React.ReactNode }) {
  return (
    <div
      id={id}
      inert={!open}
      className={cn('grid transition-[grid-template-rows,opacity] duration-(--duration-panel) ease-(--ease-out)', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

type GroupProps = {
  group: CategoryGroup
  categories: Category[]
  counts: Record<string, number>
  onNavigate?: () => void
}

/** A main category: a disclosure row with the number of patterns, revealing its categories. */
function GroupItem({ group, categories, count, counts, open, onToggle, containsActive, onNavigate }: GroupProps & { count: number; open: boolean; onToggle: () => void; containsActive: boolean }) {
  const listId = useId()
  const t = useT()
  const Icon = group.icon
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={onToggle}
        className={cn(navItemClass, 'w-full', containsActive && !open ? 'font-medium text-foreground' : 'text-foreground/80')}
      >
        <Icon className={cn('size-4 shrink-0', containsActive ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground')} strokeWidth={1.85} aria-hidden />
        <span className="flex-1 truncate text-left">{t(group.label)}</span>
        {containsActive && !open ? <span className="size-1.5 shrink-0 rounded-full bg-accent-blue" aria-hidden /> : null}
        <span className="text-[11.5px] text-muted-foreground tabular-nums">{count}</span>
        <ChevronRightIcon aria-hidden className={cn('-mr-0.5 size-3.5 shrink-0 text-muted-foreground transition-[rotate] duration-(--duration-panel) ease-(--ease-out)', open && 'rotate-90')} />
      </button>
      <Collapsible id={listId} open={open}>
        <div className="relative ml-4 flex flex-col gap-px border-l border-separator py-px pl-1">
          {categories.map((category) => (
            <NavItem
              key={category.id}
              to={`/categories/${category.id}`}
              icon={category.icon}
              label={t(category.label)}
              count={counts[category.id] ?? 0}
              collapsed={false}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </Collapsible>
    </div>
  )
}

/** In the collapsed rail a main category is an icon that opens a menu of its categories. */
function GroupMenu({ group, categories, counts, active, onNavigate }: GroupProps & { active: boolean }) {
  const Icon = group.icon
  const t = useT()
  return (
    <DropdownMenu>
      <Tip label={t(group.label)} side="right">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={t(group.label)}
            className={cn(navItemClass, 'w-full justify-center px-0 data-[state=open]:bg-muted', active ? 'bg-secondary text-foreground' : 'text-foreground/80')}
          >
            <Icon className={cn('size-4 shrink-0', active ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground')} strokeWidth={1.85} aria-hidden />
          </button>
        </DropdownMenuTrigger>
      </Tip>
      <DropdownMenuContent side="right" align="start" sideOffset={8} className="min-w-52">
        <DropdownMenuLabel>{t(group.label)}</DropdownMenuLabel>
        {categories.map((category) => {
          const CategoryIcon = category.icon
          return (
            <DropdownMenuItem key={category.id} asChild>
              <Link to={`/categories/${category.id}`} onClick={onNavigate}>
                <CategoryIcon aria-hidden />
                <span className="flex-1">{t(category.label)}</span>
                <span className="text-[11.5px] text-muted-foreground tabular-nums">{counts[category.id] ?? 0}</span>
              </Link>
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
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
  except,
  onNavigate,
}: {
  to: string
  icon: LucideIcon
  label: string
  count?: number
  collapsed: boolean
  end?: boolean
  /** An address below this one that has an item of its own: this item is not selected there. */
  except?: string
  onNavigate?: () => void
}) {
  const location = useLocation()
  const resolved = useResolvedPath(to)
  const match = useMatch({ path: resolved.pathname, end: Boolean(end) })
  const elsewhere = except !== undefined && (location.pathname === except || location.pathname.startsWith(`${except}/`))
  // "All Patterns" stays selected while an individual pattern is open from the full library.
  const active = (to === '/patterns' && location.pathname.startsWith('/patterns/')) || (Boolean(match) && !elsewhere)
  // Plain className and children (not NavLink's render functions): in the collapsed rail the tooltip trigger
  // merges props through a Slot, which would turn a className function into a string.
  return (
    <Tip label={label} side="right" disabled={!collapsed}>
      <NavLink
        to={to}
        end={end}
        onClick={onNavigate}
        aria-label={collapsed ? label : undefined}
        // The link itself counts every address below its own as its page. Where one of them has an item of its
        // own (`except`), this item must not be announced as the current page as well.
        aria-current={active ? 'page' : 'false'}
        className={cn(navItemClass, active ? 'bg-secondary font-medium text-foreground' : 'text-foreground/80', collapsed && 'justify-center px-0')}
      >
        <Icon className={cn('size-4 shrink-0', active ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground')} strokeWidth={1.85} aria-hidden />
        {!collapsed ? (
          <>
            <span className="flex-1 truncate">{label}</span>
            {count !== undefined && count > 0 ? <span className="text-[11.5px] text-muted-foreground tabular-nums">{count}</span> : null}
          </>
        ) : null}
      </NavLink>
    </Tip>
  )
}
