import { Fragment, useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import {
  ChevronRightIcon,
  CircleDotIcon,
  InboxIcon,
  LayoutDashboardIcon,
  LinkIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SunMoonIcon,
  FolderKanbanIcon,
  ChevronDownIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn, isMac, MOD } from '@/lib/utils'
import type { CommandPaletteConfig } from './index'
import { fuzzyMatch, highlightSegments } from './utils'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type View = 'overview' | 'projects' | 'inbox' | 'settings'
type Status = 'Draft' | 'In review' | 'Approved' | 'Shipped'
type Page = 'root' | 'status'
type Group = 'Recent' | 'Actions' | 'Navigation' | 'Status'

type Command = {
  id: string
  group: Exclude<Group, 'Recent'>
  title: string
  icon: LucideIcon
  keywords?: string
  hint?: string[]
  /** Opens a nested page instead of running. */
  next?: Page
  run?: () => void
}

const ALT = isMac ? '⌥' : 'Alt'
const VIEWS: Array<{ id: View; label: string; icon: LucideIcon; key: string }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboardIcon, key: '1' },
  { id: 'projects', label: 'Projects', icon: FolderKanbanIcon, key: '2' },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon, key: '3' },
  { id: 'settings', label: 'Settings', icon: SettingsIcon, key: '4' },
]
const STATUSES: Status[] = ['Draft', 'In review', 'Approved', 'Shipped']
const STATUS_DOT: Record<Status, string> = { Draft: 'bg-tertiary', 'In review': 'bg-warning', Approved: 'bg-success', Shipped: 'bg-accent-blue' }

type Row = { key: string; command: Command; group: Group; indices: number[] }

function StatusPill({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-foreground" data-demo="status-pill">
      <span className={cn('size-1.5 rounded-full', STATUS_DOT[status])} aria-hidden />
      {t(status)}
    </span>
  )
}

function Kbd({ children }: { children: string }) {
  return <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-border bg-muted px-1 font-sans text-[10.5px] font-medium text-muted-foreground">{children}</kbd>
}

export default function CommandPaletteDemo({ config, variant, size }: DemoProps<CommandPaletteConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reducedMotion = useReducedMotionAlternative()

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const [view, setView] = useState<View>('overview')
  const [status, setStatus] = useState<Status>('Draft')
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null)
  const [extraProjects, setExtraProjects] = useState(0)
  const [note, setNote] = useState(() => t('Meridian · 12 active projects'))
  const [open, setOpen] = useState(false)
  const [page, setPage] = useState<Page>('root')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [recent, setRecent] = useState<string[]>(['go-projects', 'theme'])
  // Baseline (nested menus)
  const [menu, setMenu] = useState<string | null>(null)
  const [subOpen, setSubOpen] = useState(false)

  const dark = theme === 'dark'
  const effectiveDark = () => theme === 'dark' || (theme === null && !!rootRef.current?.parentElement?.closest('.dark'))

  /* ——— commands ——— */
  const go = (next: View) => {
    setView(next)
    setNote(t('Showing {view}', { view: t(VIEWS.find((entry) => entry.id === next)!.label) }))
  }
  const toggleTheme = () => {
    const next = effectiveDark() ? 'light' : 'dark'
    setTheme(next)
    setNote(next === 'dark' ? t('Theme: dark') : t('Theme: light'))
  }
  const newProject = () => {
    setExtraProjects((count) => Math.min(3, count + 1))
    setView('projects')
    setNote(t('New project created'))
  }
  const chooseStatus = (next: Status) => {
    setStatus(next)
    setNote(t('Q4 Launch status set to {status}', { status: t(next) }))
  }

  const commands: Command[] = [
    { id: 'new', group: 'Actions', title: t('New project'), icon: PlusIcon, keywords: t('create add'), hint: [ALT, 'N'], run: newProject },
    { id: 'status', group: 'Actions', title: t('Change status…'), icon: CircleDotIcon, keywords: t('set state'), hint: [ALT, 'S'], next: 'status' },
    { id: 'theme', group: 'Actions', title: t('Toggle theme'), icon: SunMoonIcon, keywords: t('dark light appearance mode'), hint: [ALT, 'T'], run: toggleTheme },
    { id: 'link', group: 'Actions', title: t('Copy project link'), icon: LinkIcon, keywords: t('share url'), run: () => setNote(t('Link to Q4 Launch copied')) },
    ...VIEWS.map<Command>((entry) => ({ id: `go-${entry.id}`, group: 'Navigation', title: t('Go to {view}', { view: t(entry.label) }), icon: entry.icon, hint: [ALT, entry.key], run: () => go(entry.id) })),
  ]
  const statusCommands: Command[] = STATUSES.map((entry) => ({ id: `set-${entry}`, group: 'Status', title: t(entry), icon: CircleDotIcon, run: () => chooseStatus(entry) }))

  const rows = useMemo<Row[]>(() => {
    const pool = page === 'status' ? statusCommands : commands
    if (!query.trim()) {
      if (page === 'status') return pool.map((command) => ({ key: `status-${command.id}`, command, group: command.group, indices: [] }))
      const recents = recent.map((id) => pool.find((command) => command.id === id)).filter((command): command is Command => !!command)
      const result: Row[] = recents.map((command) => ({ key: `recent-${command.id}`, command, group: 'Recent', indices: [] }))
      for (const group of ['Actions', 'Navigation'] as const)
        for (const command of pool) if (command.group === group && !recents.includes(command)) result.push({ key: command.id, command, group, indices: [] })
      return result
    }
    const scored: Array<Row & { score: number }> = []
    for (const command of pool) {
      const byTitle = fuzzyMatch(query, command.title)
      const byKeyword = byTitle ? null : command.keywords ? fuzzyMatch(query, command.keywords) : null
      if (!byTitle && !byKeyword) continue
      scored.push({ key: command.id, command, group: command.group, indices: byTitle?.indices ?? [], score: byTitle ? byTitle.score : byKeyword!.score - 30 })
    }
    const order: Group[] = ['Actions', 'Navigation', 'Status']
    return scored.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || b.score - a.score)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, page, recent, status, theme, view])

  const groups = useMemo(() => {
    const result: Array<{ label: Group; rows: Array<Row & { index: number }> }> = []
    rows.forEach((row, index) => {
      const last = result[result.length - 1]
      if (last && last.label === row.group) last.rows.push({ ...row, index })
      else result.push({ label: row.group, rows: [{ ...row, index }] })
    })
    return result
  }, [rows])

  const activeRow = rows[Math.min(active, rows.length - 1)]
  const optionId = (index: number) => `${uid}-option-${index}`

  /* ——— open / close ——— */
  const openPalette = useCallback(() => {
    setOpen(true)
    setPage('root')
    setQuery('')
    setActive(0)
  }, [])
  const closePalette = useCallback((returnFocus = true) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true })
  }, [])

  useLayoutEffect(() => {
    if (open) inputRef.current?.focus({ preventScroll: true })
  }, [open])

  useLayoutEffect(() => {
    const list = listRef.current
    const element = list?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!list || !element) return
    const top = element.offsetTop
    const bottom = top + element.offsetHeight
    if (top < list.scrollTop + 30) list.scrollTop = Math.max(0, top - 30)
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 8
  }, [active, rows, open])

  const execute = (row: Row | undefined) => {
    if (!row) return
    const { command } = row
    if (command.next) {
      setPage(command.next)
      setQuery('')
      setActive(0)
      return
    }
    command.run?.()
    if (page === 'root') setRecent((list) => [command.id, ...list.filter((id) => id !== command.id)].slice(0, 3))
    closePalette()
  }

  const back = () => {
    setPage('root')
    setQuery('')
    setActive(0)
  }

  useDemoApi({
    open: () => openPalette(),
    setQuery: (value: string) => {
      setQuery(value)
      setActive(0)
    },
    move: (delta: number) => setActive((index) => Math.max(0, Math.min(rows.length - 1, index + delta))),
    run: () => execute(activeRow),
    close: () => setOpen(false),
    menu: (id: string | null) => {
      setMenu(id)
      setSubOpen(false)
    },
    subMenu: (value: boolean) => setSubOpen(value),
    command: (id: string, value?: string) => {
      if (id === 'theme') toggleTheme()
      if (id === 'status' && value) chooseStatus(value as Status)
      if (id.startsWith('go-')) go(id.slice(3) as View)
      setMenu(null)
    },
  })

  /* ——— keyboard ——— */
  const onRootKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!enhanced) {
      if (event.key === 'Escape' && menu) {
        setMenu(null)
        setSubOpen(false)
      }
      return
    }
    if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey) {
      event.preventDefault()
      if (open) closePalette()
      else openPalette()
      return
    }
    if (open || !event.altKey || event.metaKey || event.ctrlKey) return
    const view = VIEWS.find((entry) => event.code === `Digit${entry.key}`)
    if (view) {
      event.preventDefault()
      go(view.id)
    } else if (event.code === 'KeyT') {
      event.preventDefault()
      toggleTheme()
    } else if (event.code === 'KeyN') {
      event.preventDefault()
      newProject()
    } else if (event.code === 'KeyS') {
      event.preventDefault()
      openPalette()
      setPage('status')
    }
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const count = rows.length
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (count) setActive((index) => (index + 1) % count)
        return
      case 'ArrowUp':
        event.preventDefault()
        if (count) setActive((index) => (index - 1 + count) % count)
        return
      case 'Enter':
        event.preventDefault()
        execute(activeRow)
        return
      case 'Escape':
        event.preventDefault()
        closePalette()
        return
      case 'Backspace':
        if (query === '' && page !== 'root') {
          event.preventDefault()
          back()
        }
        return
      case 'Tab':
        event.preventDefault() // the palette is modal: focus stays in the field
        return
    }
  }

  /* ——— the mini app ——— */
  const projects: Array<{ name: string; owner: string; status: Status }> = [
    { name: 'Q4 Launch', owner: 'Maya Chen', status },
    { name: 'Brand Refresh', owner: 'Leo Hartmann', status: 'In review' },
    { name: 'Mobile App 2.0', owner: 'Priya Nair', status: 'Draft' },
    ...Array.from({ length: extraProjects }, (_, index) => ({ name: t('Untitled project {n}', { n: index + 1 }), owner: t('You'), status: 'Draft' as Status })),
  ]
  const shown = compact ? projects.slice(0, 3) : projects.slice(0, 5)
  const viewLabel = t(VIEWS.find((entry) => entry.id === view)!.label)

  const content = (
    <div key={view} className={cn(reducedMotion ? '' : 'animate-fade-in', 'flex flex-col', compact ? 'gap-2' : 'gap-3')} data-demo="content" data-view={view}>
      {view === 'overview' ? (
        <>
          <div className={cn('grid gap-2', compact ? 'grid-cols-3' : 'grid-cols-2 @min-[520px]/demo:grid-cols-3 @min-[520px]/demo:gap-3')}>
            {[['Active projects', '12'], ['Open tasks', '48'], ['Due this week', '7']].map(([label, value], index) => (
              <div key={label} className={cn('rounded-xl bg-muted/60', compact ? 'px-2 py-1.5' : 'px-3 py-2.5', !compact && index === 2 && 'hidden @min-[520px]/demo:block')}>
                <div className={cn('text-muted-foreground', compact ? 'text-[10px]' : 'text-[11.5px]')}>{t(label)}</div>
                <div className={cn('font-semibold tracking-tight tabular-nums', compact ? 'text-[14px]' : 'text-[20px]')}>{value}</div>
              </div>
            ))}
          </div>
          <div className={cn('rounded-xl border border-border', compact ? 'p-2' : 'p-3.5')}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className={cn('font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[14px]')}>{'Q4 Launch'}</div>
                {compact ? null : <div className="text-[12px] text-muted-foreground">{t('Owner Maya Chen · Due Dec 20')}</div>}
              </div>
              <StatusPill status={status} />
            </div>
            <div className={cn('overflow-hidden rounded-full bg-muted', compact ? 'mt-2 h-1' : 'mt-3 h-1.5')}>
              <div className="h-full rounded-full bg-foreground/70" style={{ width: '68%' }} />
            </div>
          </div>
        </>
      ) : null}
      {view === 'projects' ? (
        <ul className="divide-y divide-separator">
          {shown.map((project) => (
            <li key={project.name} className={cn('flex items-center gap-3', compact ? 'h-8' : 'h-11')}>
              <span className={cn('min-w-0 flex-1 truncate font-medium', compact ? 'text-[12px]' : 'text-[13px]')}>{project.name}</span>
              {compact ? null : <span className="text-[12px] text-muted-foreground">{project.owner}</span>}
              <StatusPill status={project.status} />
            </li>
          ))}
        </ul>
      ) : null}
      {view === 'inbox' ? (
        <ul className="divide-y divide-separator">
          {[['Maya Chen', 'Launch checklist is ready for review', '9:41'], ['Leo Hartmann', 'Brand assets exported to the shared folder', '8:12'], ['Priya Nair', 'Can we move the sync to Thursday?', 'Yesterday']].slice(0, compact ? 2 : 3).map(([from, subject, time]) => (
            <li key={from} className={cn('flex items-center gap-3', compact ? 'h-9' : 'h-12')}>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground" aria-hidden>
                {from.split(' ').map((part) => part[0]).join('')}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn('block truncate font-medium', compact ? 'text-[12px]' : 'text-[13px]')}>{from}</span>
                <span className={cn('block truncate text-muted-foreground', compact ? 'text-[11px]' : 'text-[12px]')}>{t(subject)}</span>
              </span>
              <span className="text-[11px] text-tertiary">{t(time)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {view === 'settings' ? (
        <ul className="divide-y divide-separator">
          {[['Workspace name', 'Meridian'], ['Plan', 'Team'], ['Members', '14'], ['Default status', 'Draft']].slice(0, compact ? 3 : 4).map(([label, value]) => (
            <li key={label} className={cn('flex items-center justify-between', compact ? 'h-8 text-[12px]' : 'h-11 text-[13px]')}>
              <span>{t(label)}</span>
              <span className="text-muted-foreground">{t(value)}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )

  const header = (
    <header className={cn('flex shrink-0 items-center gap-3 border-b border-separator', compact ? 'h-9 px-3' : 'h-12 px-4')}>
      <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[14px]')} data-demo="view-title">
        {viewLabel}
      </h2>
      <div className="ml-auto flex items-center gap-2">
        {enhanced ? (
          <button
            ref={triggerRef}
            type="button"
            data-demo="trigger"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={openPalette}
            className={cn(
              'flex items-center gap-2 rounded-lg border border-border bg-card text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
              compact ? 'h-6 px-2 text-[11px]' : 'h-8 px-2.5 text-[12.5px] whitespace-nowrap @min-[520px]/demo:w-64',
            )}
          >
            <SearchIcon className="size-3.5" aria-hidden />
            <span className="flex-1 text-left">{compact ? t('Search') : (<><span className="@min-[520px]/demo:hidden">{t('Search')}</span><span className="hidden @min-[520px]/demo:inline">{t('Search or run a command')}</span></>)}</span>
            {compact ? null : (
              <span className="flex gap-0.5" aria-hidden>
                <Kbd>{MOD}</Kbd>
                <Kbd>K</Kbd>
              </span>
            )}
            {compact ? null : <span className="sr-only">{t('Shortcut: {mod} K', { mod: MOD })}</span>}
          </button>
        ) : (
          <div className="flex items-center gap-0.5" role="group" aria-label={t('Application menu')}>
            {[
              { id: 'go', label: 'Go' },
              { id: 'project', label: 'Project' },
              { id: 'view', label: 'View' },
            ].map((entry) => (
              <div key={entry.id} className="relative">
                <button
                  type="button"
                  data-demo={`menu-${entry.id}`}
                  aria-expanded={menu === entry.id}
                  onClick={() => {
                    setMenu((current) => (current === entry.id ? null : entry.id))
                    setSubOpen(false)
                  }}
                  className={cn(
                    'flex items-center gap-1 rounded-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus',
                    compact ? 'h-6 px-1.5 text-[11px]' : 'h-8 px-2.5 text-[12.5px]',
                    menu === entry.id && 'bg-muted',
                  )}
                >
                  {t(entry.label)}
                  <ChevronDownIcon className="size-3 text-muted-foreground" aria-hidden />
                </button>
                {menu === entry.id ? (
                  <div className={cn('absolute top-full right-0 z-20 mt-1 rounded-xl bg-popover p-1 shadow-popover ring-1 ring-border', compact ? 'w-32' : 'w-44')} data-demo="menu-panel">
                    {entry.id === 'go'
                      ? VIEWS.map((item) => (
                          <button key={item.id} type="button" data-demo={`menu-item-go-${item.id}`} onClick={() => { go(item.id); setMenu(null) }} className={cn('flex w-full items-center rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[11px]' : 'h-8 px-2.5 text-[12.5px]')}>
                            {t(item.label)}
                          </button>
                        ))
                      : null}
                    {entry.id === 'view' ? (
                      <button type="button" data-demo="menu-item-theme" onClick={() => { toggleTheme(); setMenu(null) }} className={cn('flex w-full items-center rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[11px]' : 'h-8 px-2.5 text-[12.5px]')}>
                        {t('Toggle theme')}
                      </button>
                    ) : null}
                    {entry.id === 'project' ? (
                      <>
                        <button type="button" data-demo="menu-item-new" onClick={() => { newProject(); setMenu(null) }} className={cn('flex w-full items-center rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[11px]' : 'h-8 px-2.5 text-[12.5px]')}>
                          {t('New project')}
                        </button>
                        <button
                          type="button"
                          data-demo="menu-item-status"
                          aria-expanded={subOpen}
                          onPointerEnter={() => setSubOpen(true)}
                          // Hovering already opened it; a click must not close it again.
                          onClick={() => setSubOpen(true)}
                          className={cn('flex w-full items-center justify-between rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[11px]' : 'h-8 px-2.5 text-[12.5px]', subOpen && 'bg-muted')}
                        >
                          {t('Change status')}
                          <ChevronRightIcon className="size-3 text-muted-foreground" aria-hidden />
                        </button>
                      </>
                    ) : null}
                    {entry.id === 'project' && subOpen ? (
                      <div className={cn('absolute top-0 right-full z-30 mr-1 rounded-xl bg-popover p-1 shadow-popover ring-1 ring-border', compact ? 'w-24' : 'w-32')} data-demo="submenu-panel">
                        {STATUSES.map((entryStatus) => (
                          <button key={entryStatus} type="button" data-demo={`submenu-item-${entryStatus.toLowerCase().replace(' ', '-')}`} onClick={() => { chooseStatus(entryStatus); setMenu(null); setSubOpen(false) }} className={cn('flex w-full items-center rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[11px]' : 'h-8 px-2.5 text-[12.5px]')}>
                            {t(entryStatus)}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </header>
  )

  return (
    <div
      ref={rootRef}
      data-demo="app"
      data-theme-mode={dark ? 'dark' : theme === 'light' ? 'light' : 'inherit'}
      onKeyDown={onRootKeyDown}
      className={cn('relative flex size-full overflow-hidden bg-card text-foreground', theme)}
    >
      {compact ? null : (
        <aside className="hidden w-[148px] shrink-0 flex-col @min-[520px]/demo:flex gap-0.5 border-r border-separator bg-sidebar p-2">
          <div className="flex items-center gap-2 px-2 py-2">
            <span className="grid size-5 place-items-center rounded-md bg-foreground text-[10px] font-bold text-background" aria-hidden>M</span>
            <span className="text-[13px] font-semibold tracking-tight">{'Meridian'}</span>
          </div>
          {VIEWS.map((entry) => {
            const Icon = entry.icon
            return (
              <button
                key={entry.id}
                type="button"
                data-demo={`nav-${entry.id}`}
                aria-current={view === entry.id ? 'page' : undefined}
                onClick={() => go(entry.id)}
                className={cn(
                  'flex h-8 items-center gap-2 rounded-lg px-2 text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus',
                  view === entry.id ? 'bg-muted text-foreground' : 'text-muted-foreground',
                )}
              >
                <Icon className="size-3.5" aria-hidden />
                {t(entry.label)}
              </button>
            )
          })}
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {header}
        <div className={cn('min-h-0 flex-1 overflow-hidden', compact ? 'p-3' : 'p-5')}>{content}</div>
        <footer className={cn('flex shrink-0 items-center border-t border-separator text-muted-foreground', compact ? 'h-6 px-3 text-[10.5px]' : 'h-8 px-4 text-[12px]')}>
          <span role="status" aria-live="polite" data-demo="note" className="truncate">
            {note}
          </span>
        </footer>
      </div>

      {enhanced && open ? (
        <div className="absolute inset-0 z-30" data-demo="overlay">
          <div className={cn('absolute inset-0 bg-foreground/25', reducedMotion ? '' : 'animate-fade-in')} onPointerDown={() => closePalette()} aria-hidden />
          <div
            role="dialog"
            aria-label={t('Command palette')}
            data-demo="palette"
            style={{ animationDuration: reducedMotion ? '120ms' : `${config.duration}ms` }}
            className={cn(
              'absolute left-1/2 -translate-x-1/2 overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-dialog ring-1 ring-border',
              reducedMotion ? 'animate-fade-in' : 'animate-scale-in',
              compact ? 'top-6 w-[88%]' : 'top-[52px] w-[min(480px,92%)]',
            )}
          >
            <div className={cn('flex items-center gap-2 border-b border-separator', compact ? 'h-9 px-3' : 'h-12 px-4')}>
              <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              {page === 'status' ? (
                <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground" data-demo="page-chip">
                  {t('Change status')}
                </span>
              ) : null}
              <input
                ref={inputRef}
                data-demo="palette-input"
                role="combobox"
                aria-expanded
                aria-autocomplete="list"
                aria-controls={`${uid}-list`}
                aria-activedescendant={activeRow ? optionId(rows.indexOf(activeRow)) : undefined}
                aria-label={page === 'status' ? t('Set status to') : t('Command')}
                value={query}
                placeholder={page === 'status' ? t('Set status to…') : t('Type a command or search…')}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(0)
                }}
                onKeyDown={onInputKeyDown}
                autoComplete="off"
                spellCheck={false}
                className={cn('min-w-0 flex-1 bg-transparent outline-none placeholder:text-tertiary', compact ? 'text-[12px]' : 'text-[14px]')}
              />
            </div>
            <div ref={listRef} id={`${uid}-list`} role="listbox" aria-label={page === 'status' ? t('Statuses') : t('Commands')} data-demo="results" className={cn('relative overflow-y-auto overscroll-contain p-1.5', compact ? 'max-h-[104px]' : 'max-h-[300px]')}>
              {groups.map((group, groupIndex) => (
                <div key={group.label} role="group" aria-labelledby={`${uid}-group-${groupIndex}`}>
                  <div id={`${uid}-group-${groupIndex}`} className={cn('px-2 font-semibold tracking-[0.06em] text-tertiary uppercase', !config.showGroups && 'sr-only', compact ? 'pt-1 pb-0.5 text-[9.5px]' : 'pt-2 pb-1 text-[11px]')}>
                    {t(group.label)}
                  </div>
                  {group.rows.map((row) => {
                    const Icon = row.command.icon
                    const selected = row.index === active
                    return (
                      <div
                        key={row.key}
                        id={optionId(row.index)}
                        role="option"
                        aria-selected={selected}
                        data-demo={`option-${row.command.id}`}
                        onPointerMove={() => {
                          if (!selected) setActive(row.index)
                        }}
                        onClick={() => execute(row)}
                        className={cn(
                          'flex items-center gap-2.5 rounded-lg select-none',
                          compact ? 'h-6 px-2 text-[11.5px]' : 'h-9 px-2.5 text-[13px]',
                          selected && 'bg-chip-on ring-1 ring-chip-on-border ring-inset',
                        )}
                      >
                        <Icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3' : 'size-4')} aria-hidden />
                        <span className="flex-1 truncate">
                          {highlightSegments(row.command.title, row.indices).map((segment, index) =>
                            segment.match ? (
                              <mark key={index} className="bg-transparent font-semibold text-accent-blue-text underline decoration-accent-blue/40 underline-offset-2">
                                {segment.text}
                              </mark>
                            ) : (
                              <Fragment key={index}>{segment.text}</Fragment>
                            ),
                          )}
                        </span>
                        {row.command.next ? <ChevronRightIcon className="size-3.5 text-muted-foreground" aria-hidden /> : null}
                        {row.command.hint && !compact ? (
                          <span className="flex gap-0.5" aria-hidden>
                            {row.command.hint.map((key) => (
                              <Kbd key={key}>{key}</Kbd>
                            ))}
                          </span>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              ))}
              {rows.length === 0 ? (
                <div className={cn('flex flex-col items-center gap-1 text-center text-muted-foreground', compact ? 'py-3 text-[11.5px]' : 'py-8 text-[13px]')} data-demo="empty">
                  <SearchIcon className={compact ? 'size-4' : 'size-5'} aria-hidden />
                  <span className="font-medium text-foreground">{t('No matching commands')}</span>
                  {compact ? null : <span>{t('Try “theme”, “status” or “inbox”.')}</span>}
                </div>
              ) : null}
            </div>
            {compact ? null : (
              <div className="flex h-8 items-center gap-3 border-t border-separator px-3 text-[11.5px] text-muted-foreground" aria-hidden>
                <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> {t('Navigate')}</span>
                <span className="flex items-center gap-1"><Kbd>↵</Kbd> {t('Run')}</span>
                {page === 'status' ? <span className="flex items-center gap-1"><Kbd>⌫</Kbd> {t('Back')}</span> : <span className="flex items-center gap-1"><Kbd>{'Esc'}</Kbd> {t('Close')}</span>}
              </div>
            )}
            <div className="sr-only" aria-live="polite">
              {rows.length === 0 ? t('No matching commands') : t.n(rows.length, '{count} result', '{count} results')}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

const KEY = (b: Parameters<ScriptFactory<CommandPaletteConfig>>[0]) => b.key('k', { modifiers: { metaKey: true } })
const INPUT = '[data-demo="palette-input"]'
const PALETTE = '[data-demo="palette"]'

export const script: ScriptFactory<CommandPaletteConfig> = (b, { config, size, variant }) => {
  const call = (name: string, ...args: unknown[]) => b.call(({ api }) => (api[name] as (...a: unknown[]) => void)(...args))

  if (size === 'card') {
    if (variant === 'baseline') {
      return [
        b.pointer('mouse', { at: [0.8, 0.8] }),
        b.moveTo('[data-demo="menu-view"]', { duration: 650 }),
        call('menu', 'view'),
        b.wait(450),
        b.moveTo('[data-demo="menu-item-theme"]', { duration: 450 }),
        call('command', 'theme'),
        b.wait(900),
        b.moveTo({ at: [0.5, 0.8] }, { duration: 450 }),
      ]
    }
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      b.wait(350),
      call('open'),
      b.wait(550),
      call('setQuery', t('th')),
      b.wait(350),
      call('setQuery', t('them')),
      b.wait(600),
      call('run'),
      b.wait(1100),
    ]
  }

  if (variant === 'baseline') {
    return [
      b.mark('Menus'),
      b.caption('Without a palette, each command lives somewhere in the menus'),
      b.pointer('mouse', { at: [0.7, 0.8] }),
      ...b.click('[data-demo="menu-view"]', { moveDuration: 800 }),
      ...b.click('[data-demo="menu-item-theme"]', { moveDuration: 450 }),
      b.wait(700),
      b.mark('Nested'),
      b.caption('Changing the status takes three nested clicks'),
      ...b.click('[data-demo="menu-project"]', { moveDuration: 700 }),
      ...b.click('[data-demo="menu-item-status"]', { moveDuration: 450 }),
      b.wait(250),
      ...b.click('[data-demo="submenu-item-approved"]', { moveDuration: 500 }),
      b.notice('Three levels deep, and the user has to know where the command lives', { placement: 'top', target: '[data-demo="status-pill"]', hold: 2200 }),
      b.wait(900),
      b.mark('Navigate'),
      ...b.click('[data-demo="menu-go"]', { moveDuration: 600 }),
      ...b.click('[data-demo="menu-item-go-inbox"]', { moveDuration: 450 }),
      b.wait(900),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  return [
    b.mark('Open'),
    b.caption('Press the shortcut inside the app to open the palette'),
    b.focus('[data-demo="trigger"]'),
    b.wait(300),
    KEY(b),
    b.wait(250),
    b.mark('Search'),
    b.caption('Fuzzy matching: a few letters are enough'),
    b.type(INPUT, t('inb'), { perChar: 110 }),
    b.notice(config.showGroups ? 'Matched characters are highlighted; results stay grouped' : 'Matched characters are highlighted', { target: PALETTE, placement: 'auto', hold: 2000 }),
    b.wait(550),
    b.key('Enter'),
    b.wait(600),
    b.mark('Run'),
    b.caption('Enter runs the command — here it changes the app’s own theme'),
    KEY(b),
    b.type(INPUT, t('theme'), { perChar: 80 }),
    b.wait(350),
    b.key('Enter'),
    b.wait(800),
    b.mark('Nested page'),
    b.caption('Some commands open a nested page; Backspace goes back'),
    KEY(b),
    b.type(INPUT, 'stat', { perChar: 80 }),
    b.key('Enter'),
    b.wait(400),
    b.key('Backspace'),
    b.notice('Backspace on an empty field returns to the previous page', { hold: 1800 }),
    b.type(INPUT, 'stat', { perChar: 70 }),
    b.key('Enter'),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.key('Enter'),
    b.wait(700),
    b.mark('Empty'),
    b.caption('No match: an empty state, not a blank box'),
    KEY(b),
    b.type(INPUT, 'zzq', { perChar: 90 }),
    b.wait(900),
    b.key('Escape'),
    b.wait(500),
    b.caption(null),
  ]
}
