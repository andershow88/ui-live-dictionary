import { useEffect, useId, useRef, useState } from 'react'
import { ArchiveIcon, CircleCheckBigIcon, FileTextIcon, FileUpIcon, FolderIcon, FolderPlusIcon, PlusIcon, SearchIcon, SearchXIcon, UsersIcon, Undo2Icon } from 'lucide-react'
import { useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { EmptyStateConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Project = { id: number; name: string; meta: string; shared: boolean; archived: boolean }
type Kind = 'first' | 'noresults' | 'cleared' | 'content'

const SAMPLE: Array<Omit<Project, 'archived'>> = [
  { id: 1, name: 'Website Redesign', meta: 'Updated 2 hours ago · 4 members', shared: true },
  { id: 2, name: 'Mobile App Launch', meta: 'Updated yesterday · 6 members', shared: false },
  { id: 3, name: 'Q3 Marketing Plan', meta: 'Updated 3 days ago · 3 members', shared: true },
]
const QUERY = 'invoice'

export const steps: StepDefinition[] = [
  { title: 'First use', description: 'Nothing exists yet, so the space explains what it is for and offers one primary action. A secondary action covers people who already have data elsewhere.', highlight: '[data-demo="empty"]', property: 'kind: first use' },
  { title: 'No results', description: 'The list is not empty, the search is. The message echoes the search term and the main action undoes the cause: Clear filters.', highlight: '[data-demo="empty"]', property: 'kind: no results' },
  { title: 'Cleared', description: 'Everything has been dealt with. This is a positive state: say so, and offer the next step instead of leaving a blank area.', highlight: '[data-demo="empty"]', property: 'kind: all caught up' },
]

function copyFor(kind: Exclude<Kind, 'content'>, query: string, sharedOnly: boolean, echo: boolean) {
  if (kind === 'first') return { title: t('Create your first project'), body: t('Projects bring files, tasks and teammates together. Start from scratch or bring in an existing workspace.') }
  if (kind === 'noresults')
    return {
      title: echo && query.trim() ? t('No projects match “{query}”', { query: query.trim().slice(0, 28) }) : t('No projects match these filters'),
      body: sharedOnly ? t('Nothing here is shared with you yet. Clear the filters to see all projects.') : t('Check the spelling, try a broader term, or clear the filters.'),
    }
  return { title: t('All caught up'), body: t('You have archived every project. New projects will show up here.') }
}

export default function EmptyStateDemo({ config, mode, variant, step, size }: DemoProps<EmptyStateConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const isStep = mode === 'step'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const uid = useId()
  const [items, setItems] = useState<Project[]>([])
  const [query, setQuery] = useState('')
  const [sharedOnly, setSharedOnly] = useState(false)
  const [announce, setAnnounce] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const nextId = useRef(1)
  const announced = useRef<string | null>(null)

  // Step Through renders each kind of empty state deterministically.
  const stepKind: Kind | null = isStep ? (['first', 'noresults', 'cleared'] as const)[Math.min(2, step)] : null
  const needle = query.trim().toLowerCase()
  const visible = items.filter((p) => !p.archived && (!sharedOnly || p.shared) && p.name.toLowerCase().includes(needle))
  const active = items.filter((p) => !p.archived)
  const derived: Kind = visible.length > 0 ? 'content' : items.length === 0 ? 'first' : active.length === 0 ? 'cleared' : 'noresults'
  const kind: Kind = stepKind ?? derived
  const shownQuery = stepKind === 'noresults' ? t(QUERY) : query
  const shownShared = stepKind === 'noresults' ? false : sharedOnly

  useEffect(() => {
    // Announce a change only: not the state the demo starts in, also when React runs the effects of a mount twice
    // (in development).
    const now = `${kind}/${visible.length}`
    const before = announced.current
    announced.current = now
    if (before === null || before === now) return
    const copy = kind === 'content' ? t.n(visible.length, '{count} project shown.', '{count} projects shown.') : copyFor(kind, query, sharedOnly, config.echoQuery).title + '.'
    setAnnounce(copy)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, visible.length])

  const focusLater = (get: () => HTMLElement | null) => timers.after(40, () => get()?.focus({ preventScroll: true }))

  const create = () => {
    const base = SAMPLE[(nextId.current - 1) % SAMPLE.length]
    const id = nextId.current++
    const name = id <= SAMPLE.length ? base.name : t('Untitled project {number}', { number: id })
    setItems((list) => [{ id, name, meta: 'Created just now · 1 member', shared: id <= SAMPLE.length ? base.shared : false, archived: false }, ...list])
    focusLater(() => listRef.current)
  }
  const importProjects = () => {
    nextId.current = SAMPLE.length + 1
    setItems(SAMPLE.map((p) => ({ ...p, meta: p.meta, archived: false })))
    focusLater(() => listRef.current)
  }
  const clearFilters = () => {
    setQuery('')
    setSharedOnly(false)
    focusLater(() => searchRef.current)
  }
  const archive = (id: number) => {
    setItems((list) => list.map((p) => (p.id === id ? { ...p, archived: true } : p)))
    // The button that was pressed leaves with its row: focus the empty state's heading, or the next row's button.
    const index = visible.findIndex((p) => p.id === id)
    if (visible.length <= 1) focusLater(() => headRef.current)
    else
      focusLater(() => {
        const buttons = listRef.current?.querySelectorAll<HTMLElement>('[data-demo="archive"]')
        return buttons && buttons.length ? buttons[Math.min(index, buttons.length - 1)] : listRef.current
      })
  }
  const restore = () => {
    setItems((list) => list.map((p) => ({ ...p, archived: false })))
    focusLater(() => listRef.current)
  }
  const choose = (target: Exclude<Kind, 'content'>) => {
    nextId.current = SAMPLE.length + 1
    setSharedOnly(false)
    if (target === 'first') {
      setItems([])
      setQuery('')
      nextId.current = 1
    } else if (target === 'noresults') {
      setItems(SAMPLE.map((p) => ({ ...p, archived: false })))
      setQuery(t(QUERY))
    } else {
      setItems(SAMPLE.map((p) => ({ ...p, archived: true })))
      setQuery('')
    }
  }

  const fade = reduced ? 'animate-in fade-in-0 duration-100' : 'animate-in fade-in-0 slide-in-from-bottom-1 duration-300'
  const iconFor = { first: FolderPlusIcon, noresults: SearchXIcon, cleared: CircleCheckBigIcon }

  const emptyBody = () => {
    if (kind === 'content') return null
    if (!enhanced)
      return (
        <div data-demo="empty" key="baseline" className="grid h-full place-items-center text-[13px] text-muted-foreground">
          {t('No data')}
        </div>
      )
    const copy = copyFor(kind, shownQuery, shownShared, config.echoQuery)
    const Icon = iconFor[kind]
    const tone = kind === 'cleared' ? 'text-success' : 'text-accent-blue-text'
    return (
      <div data-demo="empty" key={kind} data-kind={kind} className={cn('flex h-full flex-col items-center justify-center text-center', fade, compact ? 'gap-1 px-3' : 'gap-3 px-6')}>
        {config.illustration ? (
        <div aria-hidden className={cn('relative grid place-items-center', compact ? 'size-11' : 'size-[92px]')}>
          <span className={cn('absolute inset-0 rounded-full ring-1', kind === 'cleared' ? 'bg-success/10 ring-success/20' : 'bg-accent-blue/10 ring-accent-blue/20')} />
          {!compact ? (
            <>
              <span className="absolute -left-3 top-4 grid size-8 -rotate-6 place-items-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm">
                <FileTextIcon className="size-4" />
              </span>
              <span className="absolute -right-3 bottom-3 grid size-8 rotate-6 place-items-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm">
                <UsersIcon className="size-4" />
              </span>
            </>
          ) : null}
          <span className={cn('relative grid place-items-center rounded-2xl border border-border bg-card shadow-md', tone, compact ? 'size-8' : 'size-14')}>
            <Icon className={compact ? 'size-4' : 'size-7'} />
          </span>
        </div>
        ) : null}
        <div className="space-y-1">
          <h3 ref={headRef} tabIndex={-1} className={cn('font-semibold tracking-tight outline-none', compact ? 'text-[12px]' : 'text-[16px]')}>
            {copy.title}
          </h3>
          <p className={cn('mx-auto text-muted-foreground', compact ? 'max-w-[260px] text-[10px] leading-[1.4]' : 'max-w-[360px] text-[13px] leading-[1.5]')}>{copy.body}</p>
        </div>
        <div className={cn('flex items-center gap-2', compact ? 'mt-0.5' : 'mt-1')}>
          {kind === 'first' ? (
            <>
              <Button variant="accent" size={compact ? 'xs' : 'default'} data-demo="create" onClick={create} disabled={isStep}>
                <PlusIcon /> {t('Create project')}
              </Button>
              {config.secondaryAction ? (
                <Button variant="outline" size={compact ? 'xs' : 'default'} data-demo="import" onClick={importProjects} disabled={isStep}>
                  <FileUpIcon /> {t('Import')}
                </Button>
              ) : null}
            </>
          ) : kind === 'noresults' ? (
            <Button variant="accent" size={compact ? 'xs' : 'default'} data-demo="clear-filters" onClick={clearFilters} disabled={isStep}>
              {t('Clear filters')}
            </Button>
          ) : (
            <>
              <Button variant="accent" size={compact ? 'xs' : 'default'} data-demo="create" onClick={create} disabled={isStep}>
                <PlusIcon /> {t('New project')}
              </Button>
              {config.secondaryAction ? (
                <Button variant="outline" size={compact ? 'xs' : 'default'} data-demo="restore" onClick={restore} disabled={isStep}>
                  <Undo2Icon /> {t('Restore all')}
                </Button>
              ) : null}
            </>
          )}
        </div>
      </div>
    )
  }

  const list =
    kind === 'content' ? (
      <ul ref={listRef} tabIndex={-1} aria-label={t('Projects')} data-demo="list" className={cn('divide-y divide-border outline-none', fade)}>
        {visible.map((p) => (
          <li key={p.id} className={cn('flex items-center gap-3', compact ? 'px-2 py-1.5' : 'px-3 py-2.5')}>
            <span className={cn('grid shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground', compact ? 'size-6' : 'size-9')}>
              <FolderIcon className={compact ? 'size-3' : 'size-4'} />
            </span>
            <div className="min-w-0 flex-1">
              <div className={cn('truncate font-medium', compact ? 'text-[10.5px]' : 'text-[13.5px]')}>{p.name}</div>
              <div className={cn('truncate text-muted-foreground', compact ? 'text-[9px]' : 'text-[12px]')}>{t(p.meta)}</div>
            </div>
            <Button variant="ghost" size={compact ? 'xs' : 'sm'} data-demo="archive" onClick={() => archive(p.id)} aria-label={compact ? t('Archive {name}', { name: p.name }) : undefined}>
              <ArchiveIcon /> {compact ? null : t('Archive')}
            </Button>
          </li>
        ))}
      </ul>
    ) : null

  const kinds: Array<[Exclude<Kind, 'content'>, string]> = [
    ['first', 'First use'],
    ['noresults', 'No results'],
    ['cleared', 'Cleared'],
  ]

  return (
    <div className={cn('relative flex size-full flex-col items-center justify-center gap-3 overflow-hidden', !compact && '@max-[520px]:pt-8')} data-demo="root" data-kind={kind}>
      {!compact ? (
        <div role="group" aria-label={t('Empty state kind')} className="flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-xs">
          {kinds.map(([id, label]) => (
            <button
              key={id}
              type="button"
              data-demo={`kind-${id}`}
              aria-pressed={kind === id}
              disabled={isStep}
              onClick={() => choose(id)}
              className={cn(
                'h-7 rounded-full px-3 text-[12.5px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus',
                kind === id ? 'bg-chip-on text-foreground shadow-[inset_0_0_0_1px_var(--chip-on-border)]' : 'text-muted-foreground',
              )}
            >
              {t(label)}
            </button>
          ))}
        </div>
      ) : null}
      <div className={cn('flex flex-col overflow-hidden border border-border bg-card shadow-md', compact ? 'h-[92%] w-[92%] rounded-xl' : 'h-[min(78%,360px)] w-[min(94%,620px)] rounded-2xl')}>
        <div className={cn('flex items-center gap-2 border-b border-border', compact ? 'px-2.5 py-1.5' : 'px-4 py-3')}>
          <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-[15px]')}>{t('Projects')}</h2>
          <div className={cn('relative ml-auto', compact ? 'w-[120px]' : 'w-[150px] @min-[520px]:w-[220px]')}>
            <SearchIcon aria-hidden className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground', compact ? 'left-1.5 size-3' : 'left-2.5 size-3.5')} />
            <input
              ref={searchRef}
              id={`${uid}-search`}
              data-demo="search"
              aria-label={t('Search projects')}
              placeholder={t('Search projects')}
              value={isStep ? shownQuery : query}
              readOnly={isStep}
              onChange={(event) => setQuery(event.target.value)}
              className={cn('w-full rounded-lg border border-border bg-background outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 pr-1.5 pl-5 text-[10px]' : 'h-8 pr-2 pl-8 text-[13px]')}
            />
          </div>
          {!compact ? (
            <button
              type="button"
              data-demo="shared"
              aria-pressed={shownShared}
              aria-label={t('Shared with me')}
              disabled={isStep}
              onClick={() => setSharedOnly((v) => !v)}
              className={cn('inline-flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-full border px-2 text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus @min-[520px]:px-3', shownShared ? 'border-chip-on-border bg-chip-on text-foreground' : 'border-border bg-secondary text-muted-foreground')}
            >
              {/* Narrow container: an icon keeps the filter reachable; the name stays on the button. */}
              <UsersIcon aria-hidden className="size-3.5 @min-[520px]:hidden" />
              <span aria-hidden className="hidden @min-[520px]:inline">{t('Shared with me')}</span>
            </button>
          ) : null}
          {kind === 'content' || !enhanced ? (
            <Button variant={enhanced ? 'outline' : 'default'} size={compact ? 'xs' : 'default'} data-demo="header-create" onClick={create} disabled={isStep}>
              <PlusIcon /> {compact ? t('New') : <><span className="@min-[520px]:hidden">{t('New')}</span><span className="hidden @min-[520px]:inline">{t('New project')}</span></>}
            </Button>
          ) : null}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{kind === 'content' ? list : emptyBody()}</div>
      </div>
      <div role="status" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

export const script: ScriptFactory<EmptyStateConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  const compact = size === 'card'
  const create = baseline ? '[data-demo="header-create"]' : '[data-demo="create"]'
  if (compact)
    return [
      b.pointer('mouse', { at: [0.85, 0.9] }),
      ...b.click(create, { moveDuration: 700 }),
      b.wait(800),
      b.type('[data-demo="search"]', t(QUERY), { perChar: 70 }),
      b.wait(1000),
      ...(baseline ? [b.clear('[data-demo="search"]'), b.wait(500)] : b.click('[data-demo="clear-filters"]', { moveDuration: 600 })),
      b.wait(700),
      b.hidePointer(),
    ]
  return [
    b.mark('First use'),
    b.caption(baseline ? 'An empty area that only says “No data”' : 'First use: explain the space and offer one clear next step'),
    b.pointer('mouse', { at: [0.85, 0.9] }),
    b.wait(900),
    ...(baseline ? [] : [b.notice(config.secondaryAction ? 'One primary action, one secondary' : 'One clear primary action', { target: '[data-demo="create"]', placement: 'right', hold: 2200 })]),
    b.wait(baseline ? 500 : 900),
    ...b.click(create, { moveDuration: 900 }),
    b.mark('Content'),
    b.caption('The first project turns the empty state into content'),
    b.wait(1500),
    b.mark('No results'),
    b.caption('A search finds nothing'),
    ...b.click('[data-demo="search"]', { moveDuration: 700 }),
    b.type('[data-demo="search"]', t(QUERY), { perChar: 90 }),
    b.wait(600),
    ...(baseline ? [] : [b.notice(config.echoQuery ? 'The message echoes the search term and offers the way out' : 'The message offers the way out', { target: '[data-demo="empty"]', placement: 'top', hold: 2400 })]),
    b.wait(1400),
    ...(baseline ? [b.clear('[data-demo="search"]'), b.wait(600)] : b.click('[data-demo="clear-filters"]', { moveDuration: 800 })),
    b.wait(900),
    b.mark('Cleared'),
    b.caption(baseline ? 'Archiving the last project leaves the same blank area' : 'Finishing everything is a state worth celebrating'),
    ...b.click('[data-demo="archive"]', { moveDuration: 900 }),
    b.wait(600),
    ...(baseline ? [] : [b.notice('A positive empty state: say so and offer the next step', { target: '[data-demo="empty"]', placement: 'top', hold: 2400 })]),
    b.wait(2000),
    b.hidePointer(),
    b.caption(null),
  ]
}
