import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  BookmarkIcon,
  FolderIcon,
  HistoryIcon,
  LayoutGridIcon,
  ListIcon,
  PencilIcon,
  PlusIcon,
  SearchXIcon,
  ShuffleIcon,
  SlidersHorizontalIcon,
  StarIcon,
  Trash2Icon,
  XIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { PATTERNS } from '@/registry/patterns'
import { getCategory } from '@/registry/categories'
import type { CategoryId } from '@/registry/categories'
import { useLibrary } from '@/stores/library'
import { useSettings, SORT_OPTIONS } from '@/stores/settings'
import type { SortKey } from '@/stores/settings'
import { useUi } from '@/stores/ui'
import { EMPTY_FILTERS, FILTER_DIMENSIONS, countActiveFilters, filtersFromSearch, filtersToSearch } from '@/stores/filters'
import type { LibraryFilters } from '@/stores/filters'
import { computeResults } from './results'
import type { LibraryScope } from './results'
import { PatternCard, PatternRow, useOpenPattern } from './PatternCard'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { SearchField, Select, Popover, PopoverContent, PopoverTrigger, Switch } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { EmptyState, SectionLabel } from '@/components/ui/misc'
import { Tip } from '@/components/ui/tooltip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/menu'
import { ConfirmDialog, Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/controls'
import { EditPatternsDialog } from '@/features/collections/EditPatternsDialog'
import { useShortcuts } from '@/lib/shortcuts'
import { cn, plural } from '@/lib/utils'

export function LibraryRoute({ kind }: { kind: LibraryScope['kind'] }) {
  const params = useParams()
  const scope: LibraryScope | null =
    kind === 'category'
      ? getCategory(params.categoryId ?? '')
        ? { kind: 'category', id: params.categoryId as CategoryId }
        : null
      : kind === 'collection'
        ? { kind: 'collection', id: params.collectionId ?? '' }
        : ({ kind } as LibraryScope)
  if (!scope) return <NotFoundCategory />
  const key = scope.kind === 'category' || scope.kind === 'collection' ? `${scope.kind}:${scope.id}` : scope.kind
  return <LibraryPage key={key} scope={scope} />
}

function NotFoundCategory() {
  return (
    <Page>
      <EmptyState icon={<SearchXIcon />} title="Category not found" description="This category does not exist. It may have been renamed.">
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">Show all patterns</Link>
        </Button>
      </EmptyState>
    </Page>
  )
}

function useScopeHeader(scope: LibraryScope) {
  const collection = useLibrary((s) => (scope.kind === 'collection' ? s.collections.find((c) => c.id === scope.id) : undefined))
  switch (scope.kind) {
    case 'all':
      return { title: 'All Patterns', description: 'Interaction patterns, motion techniques and UX principles — each with a live, playable demonstration.', icon: null }
    case 'category': {
      const category = getCategory(scope.id)!
      return { title: category.label, description: category.description, icon: <category.icon /> }
    }
    case 'favorites':
      return { title: 'Favorites', description: 'Patterns you starred. Press F in the inspector to add or remove one.', icon: <StarIcon /> }
    case 'recent':
      return { title: 'Recently Viewed', description: 'The patterns you opened most recently, newest first.', icon: <HistoryIcon /> }
    case 'collection':
      return collection
        ? { title: collection.name, description: `${plural(collection.slugs.length, 'pattern')} · Collection`, icon: <FolderIcon /> }
        : { title: 'Collection not found', description: 'This collection was deleted or does not exist on this device.', icon: <FolderIcon /> }
  }
}

export function LibraryPage({ scope }: { scope: LibraryScope }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { filters, query: urlQuery, sort: urlSort } = useMemo(() => filtersFromSearch(searchParams), [searchParams])
  const [query, setQuery] = useState(urlQuery)
  const deferredQuery = useDeferredValue(query)
  const defaultSort = useSettings((s) => s.defaultSort)
  const sort = (SORT_OPTIONS.some((o) => o.value === urlSort) ? urlSort : defaultSort) as SortKey
  const viewMode = useSettings((s) => s.viewMode)
  const update = useSettings((s) => s.update)
  const favorites = useLibrary((s) => s.favorites)
  const recent = useLibrary((s) => s.recent)
  const collections = useLibrary((s) => s.collections)
  const statuses = useLibrary((s) => s.statuses)
  const viewCounts = useLibrary((s) => s.viewCounts)
  const clearRecent = useLibrary((s) => s.clearRecent)
  const setLastCategory = useLibrary((s) => s.setLastCategory)
  const setVisibleSlugs = useUi((s) => s.setVisibleSlugs)
  const setLastLibrary = useUi((s) => s.setLastLibrary)
  const select = useUi((s) => s.select)
  const openQuickLook = useUi((s) => s.openQuickLook)
  const searchRef = useRef<HTMLInputElement>(null)
  const header = useScopeHeader(scope)
  const open = useOpenPattern()

  // Keep the query in the URL (debounced through useDeferredValue) so it survives navigation.
  useEffect(() => {
    if (deferredQuery === urlQuery) return
    const next = filtersToSearch(filters, deferredQuery, urlSort)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }, [deferredQuery, urlQuery, filters, urlSort, setSearchParams])

  // Back/forward navigation changes the URL — mirror it into the input.
  useEffect(() => {
    setQuery((current) => (current === urlQuery ? current : urlQuery))
  }, [urlQuery])

  const results = useMemo(
    () => computeResults(PATTERNS, { scope, query: deferredQuery, filters, sort, library: { favorites, recent, collections, statuses, viewCounts } }),
    [scope, deferredQuery, filters, sort, favorites, recent, collections, statuses, viewCounts],
  )

  useEffect(() => {
    setVisibleSlugs(results.map((r) => r.pattern.slug))
  }, [results, setVisibleSlugs])

  useEffect(() => {
    setLastLibrary(location.pathname + location.search)
    if (scope.kind === 'category') setLastCategory(scope.id)
  }, [location.pathname, location.search, scope, setLastLibrary, setLastCategory])

  useScrollMemory(location.pathname + location.search)

  const setFilters = useCallback(
    (next: LibraryFilters) => setSearchParams(filtersToSearch(next, query, urlSort), { replace: true, preventScrollReset: true }),
    [query, urlSort, setSearchParams],
  )
  const setSort = (value: string) => setSearchParams(filtersToSearch(filters, query, value === defaultSort ? null : value), { replace: true, preventScrollReset: true })

  const surprise = useCallback(() => {
    const pool = results.length ? results.map((r) => r.pattern) : [...PATTERNS]
    const recentSlugs = new Set(recent.slice(0, 5).map((r) => r.slug))
    const candidates = pool.filter((p) => !recentSlugs.has(p.slug))
    const pick = (candidates.length ? candidates : pool)[Math.floor(Math.random() * (candidates.length || pool.length))]
    if (pick) open(pick.slug)
  }, [results, recent, open])

  useShortcuts({
    '/': () => searchRef.current?.focus(),
    g: () => update({ viewMode: 'grid' }),
    l: () => update({ viewMode: 'list' }),
    q: () => {
      const selected = useUi.getState().selected
      if (selected) openQuickLook(selected)
      else if (results[0]) openQuickLook(results[0].pattern.slug)
    },
    s: surprise,
  }, { allowOnControls: true })

  const activeCount = countActiveFilters(filters)
  const isEmptyScope = !query && activeCount === 0 && results.length === 0

  return (
    <Page wide>
      <PageHeader
        title={header.title}
        description={header.description}
        icon={header.icon}
        actions={
          <>
            {scope.kind === 'recent' && recent.length ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const previous = useLibrary.getState().recent
                  clearRecent()
                  toast('History cleared', { action: { label: 'Undo', onClick: () => useLibrary.setState({ recent: previous }) } })
                }}
              >
                <Trash2Icon /> Clear history
              </Button>
            ) : null}
            {scope.kind === 'collection' ? <CollectionActions id={scope.id} /> : null}
            <Tip label="Open a random pattern" shortcut="S">
              <Button variant="outline" size="sm" onClick={surprise}>
                <ShuffleIcon /> Surprise Me
              </Button>
            </Tip>
          </>
        }
      />

      <div className="sticky top-0 z-20 -mx-(--page-padding) mt-5 border-b border-transparent bg-background/92 px-(--page-padding) py-2.5 backdrop-blur-md [&:has(+*)]:border-separator">
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            ref={searchRef}
            value={query}
            onValueChange={setQuery}
            placeholder="Search patterns — try “button follows mouse”"
            aria-label="Search patterns"
            containerClassName="min-w-[240px] flex-1 basis-[320px] md:max-w-[460px]"
            trailing={query ? null : <kbd className="kbd">/</kbd>}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && results[0]) open(results[0].pattern.slug)
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                document.querySelector<HTMLElement>('[data-pattern-card] a')?.focus()
              }
            }}
          />
          <FilterPopover filters={filters} onChange={setFilters} activeCount={activeCount} />
          <SavedFiltersMenu filters={filters} query={query} onApply={(f, q) => setSearchParams(filtersToSearch(f, q, urlSort), { preventScrollReset: true })} />
          <span className="ml-auto hidden text-[13px] text-muted-foreground tabular-nums sm:inline" aria-live="polite">
            {plural(results.length, 'pattern')}
          </span>
          <Select
            value={query && sort === 'default' ? 'relevance' : sort}
            onValueChange={(value) => setSort(value === 'relevance' ? 'default' : value)}
            options={[...(query ? [{ value: 'relevance', label: 'Best match' }] : []), ...SORT_OPTIONS]}
            aria-label="Sort patterns"
            triggerClassName="w-[168px]"
          />
          <SegmentedControl
            value={viewMode}
            onValueChange={(value) => update({ viewMode: value })}
            aria-label="View mode"
            options={[
              { value: 'grid', label: <LayoutGridIcon className="size-4" />, title: 'Grid view (G)' },
              { value: 'list', label: <ListIcon className="size-4" />, title: 'List view (L)' },
            ]}
          />
        </div>
        {activeCount > 0 ? <ActiveFilterChips filters={filters} onChange={setFilters} /> : null}
      </div>

      <div className="mt-4">
        {results.length === 0 ? (
          isEmptyScope ? (
            <ScopeEmptyState scope={scope} />
          ) : (
            <EmptyState
              icon={<SearchXIcon />}
              title="No patterns found"
              description={
                query ? (
                  <>
                    Nothing matches “{query}”{activeCount ? ' with the current filters' : ''}. Try a different word, an alias, or a CSS property such as “clip-path”.
                  </>
                ) : (
                  'No pattern matches the current filters.'
                )
              }
            >
              {query ? (
                <Button variant="outline" size="sm" onClick={() => setQuery('')}>
                  Clear search
                </Button>
              ) : null}
              {activeCount ? (
                <Button variant="outline" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
                  Clear filters
                </Button>
              ) : null}
            </EmptyState>
          )
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,272px),1fr))] gap-4" role="list" aria-label="Patterns">
            {results.map((result) => (
              <div role="listitem" key={result.pattern.slug} className="flex">
                <div className="flex w-full flex-col [&>article]:flex-1">
                  <PatternCard result={result} query={deferredQuery} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div role="table" aria-label="Patterns" className="overflow-hidden rounded-xl bg-card ring-card">
            <div role="row" className="hidden grid-cols-[112px_minmax(0,1fr)_170px_150px_110px_auto] gap-4 border-b px-3 py-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase md:grid">
              <span role="columnheader">Preview</span>
              <span role="columnheader">Pattern</span>
              <span role="columnheader">Category</span>
              <span role="columnheader">Interaction</span>
              <span role="columnheader">Difficulty</span>
              <span role="columnheader" className="w-[60px]" />
            </div>
            <div className="divide-y divide-separator">
              {results.map((result) => (
                <PatternRow key={result.pattern.slug} result={result} query={deferredQuery} />
              ))}
            </div>
          </div>
        )}
      </div>
      {results.length > 0 ? (
        <p className="mt-8 text-center text-xs text-muted-foreground">
          Tip: select a card (Tab or arrow keys) and press <kbd className="kbd">Q</kbd> for Quick Look · <kbd className="kbd">S</kbd> opens a random pattern.
        </p>
      ) : null}
      <SelectionKeyboard onOpen={(slug) => open(slug)} onClear={() => select(null)} navigate={navigate} />
    </Page>
  )
}

/** Restores the library's scroll position after returning from the inspector (spec §29B). */
function useScrollMemory(key: string) {
  const saveScroll = useUi((s) => s.saveScroll)
  useLayoutEffect(() => {
    const main = document.getElementById('main')
    if (!main) return
    const saved = useUi.getState().scroll[key]
    if (saved) main.scrollTop = saved
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => saveScroll(key, main.scrollTop))
    }
    main.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      main.removeEventListener('scroll', onScroll)
    }
  }, [key, saveScroll])
}

function SelectionKeyboard({ onClear }: { onOpen: (slug: string) => void; onClear: () => void; navigate: ReturnType<typeof useNavigate> }) {
  useShortcuts({ escape: onClear })
  return null
}

function ScopeEmptyState({ scope }: { scope: LibraryScope }) {
  if (scope.kind === 'favorites')
    return (
      <EmptyState icon={<StarIcon />} title="No favorites yet" description="Star a pattern from its card or inspector (shortcut F) to keep it here.">
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">Browse all patterns</Link>
        </Button>
      </EmptyState>
    )
  if (scope.kind === 'recent')
    return (
      <EmptyState icon={<HistoryIcon />} title="Nothing viewed yet" description="Patterns you open in the inspector appear here, newest first.">
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">Browse all patterns</Link>
        </Button>
      </EmptyState>
    )
  if (scope.kind === 'collection')
    return (
      <EmptyState icon={<FolderIcon />} title="This collection is empty" description="Add patterns from the inspector with “Add to Collection”, or from the command palette.">
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">Browse all patterns</Link>
        </Button>
      </EmptyState>
    )
  return <EmptyState icon={<SearchXIcon />} title="No patterns in this view" />
}

function CollectionActions({ id }: { id: string }) {
  const collection = useLibrary((s) => s.collections.find((c) => c.id === id))
  const renameCollection = useLibrary((s) => s.renameCollection)
  const deleteCollection = useLibrary((s) => s.deleteCollection)
  const restoreCollection = useLibrary((s) => s.restoreCollection)
  const navigate = useNavigate()
  const [renaming, setRenaming] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [name, setName] = useState(collection?.name ?? '')
  if (!collection) return null
  return (
    <>
      <EditPatternsDialog
        collection={collection}
        trigger={
          <Button variant="ghost" size="sm">
            <PlusIcon /> Edit Patterns
          </Button>
        }
      />
      <Button variant="ghost" size="sm" onClick={() => (setName(collection.name), setRenaming(true))}>
        <PencilIcon /> Rename
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
        <Trash2Icon /> Delete
      </Button>
      <Dialog open={renaming} onOpenChange={setRenaming}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Rename collection</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (!name.trim()) return
              renameCollection(collection.id, name.trim())
              setRenaming(false)
            }}
          >
            <DialogBody>
              <Input autoFocus value={name} onChange={(event) => setName(event.target.value)} aria-label="Collection name" maxLength={80} />
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" type="button" onClick={() => setRenaming(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete “${collection.name}”?`}
        description="The collection is removed. The patterns themselves are not affected. You can undo this right after."
        confirmLabel="Delete collection"
        onConfirm={() => {
          const index = useLibrary.getState().collections.findIndex((c) => c.id === collection.id)
          const snapshot = collection
          deleteCollection(collection.id)
          navigate('/collections')
          toast(`Deleted “${snapshot.name}”`, { action: { label: 'Undo', onClick: () => restoreCollection(snapshot, index) } })
        }}
      />
    </>
  )
}

/* ——— Filters ——— */

function FilterPopover({ filters, onChange, activeCount }: { filters: LibraryFilters; onChange: (filters: LibraryFilters) => void; activeCount: number }) {
  const collections = useLibrary((s) => s.collections)
  const toggle = (key: keyof LibraryFilters, value: string) => {
    const current = filters[key] as string[]
    onChange({ ...filters, [key]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value] })
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn(activeCount && 'border-(--chip-on-border) bg-(--chip-on)')} aria-label={`Filters${activeCount ? ` (${activeCount} active)` : ''}`}>
          <SlidersHorizontalIcon /> Filters
          {activeCount ? <span className="ml-0.5 rounded-full bg-foreground px-1.5 text-[10.5px] leading-4 font-semibold text-background tabular-nums">{activeCount}</span> : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-h-[min(70vh,620px)] w-[min(92vw,440px)] overflow-y-auto p-0" align="start">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-popover px-4 py-2.5">
          <span className="text-sm font-semibold">Filters</span>
          <Button variant="ghost" size="xs" disabled={!activeCount} onClick={() => onChange(EMPTY_FILTERS)}>
            Clear all
          </Button>
        </div>
        <div className="space-y-4 px-4 py-3">
          <label className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2">
              <StarIcon className="size-3.5 text-muted-foreground" /> Favorites only
            </span>
            <Switch size="sm" checked={filters.favoritesOnly} onCheckedChange={(checked) => onChange({ ...filters, favoritesOnly: checked })} />
          </label>
          {FILTER_DIMENSIONS.map((dimension) => (
            <FilterGroup key={dimension.key} label={dimension.label}>
              {dimension.options().map((option) => (
                <FilterChip key={option.value} active={(filters[dimension.key] as string[]).includes(option.value)} onClick={() => toggle(dimension.key, option.value)}>
                  {option.label}
                </FilterChip>
              ))}
            </FilterGroup>
          ))}
          <FilterGroup label="Category">
            {PATTERNS.length
              ? [...new Set(PATTERNS.flatMap((p) => p.categories))].map((id) => (
                  <FilterChip key={id} active={filters.categories.includes(id)} onClick={() => toggle('categories', id)}>
                    {getCategory(id)?.label ?? id}
                  </FilterChip>
                ))
              : null}
          </FilterGroup>
          {collections.length ? (
            <FilterGroup label="Collection">
              {collections.map((collection) => (
                <FilterChip key={collection.id} active={filters.collections.includes(collection.id)} onClick={() => toggle('collections', collection.id)}>
                  {collection.name}
                </FilterChip>
              ))}
            </FilterGroup>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-1.5">
        <SectionLabel>{label}</SectionLabel>
      </legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  )
}

export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-7 items-center rounded-full border px-2.5 text-[12.5px] transition-[background-color,border-color,color] duration-(--duration-hover)',
        active ? 'border-(--chip-on-border) bg-(--chip-on) font-semibold text-foreground' : 'bg-secondary/60 text-foreground/80 hover:bg-secondary',
      )}
    >
      {children}
    </button>
  )
}

function labelFor(key: keyof LibraryFilters, value: string, collections: Array<{ id: string; name: string }>) {
  if (key === 'categories') return getCategory(value)?.label ?? value
  if (key === 'collections') return collections.find((c) => c.id === value)?.name ?? 'Unknown collection'
  const dimension = FILTER_DIMENSIONS.find((d) => d.key === key)
  return dimension?.options().find((o) => o.value === value)?.label ?? value
}

function ActiveFilterChips({ filters, onChange }: { filters: LibraryFilters; onChange: (filters: LibraryFilters) => void }) {
  const collections = useLibrary((s) => s.collections)
  const chips: Array<{ key: keyof LibraryFilters; value: string; label: string; group: string }> = []
  if (filters.favoritesOnly) chips.push({ key: 'favoritesOnly', value: '1', label: 'Favorites only', group: '' })
  for (const key of ['categories', ...FILTER_DIMENSIONS.map((d) => d.key), 'collections'] as Array<keyof LibraryFilters>) {
    const values = filters[key]
    if (!Array.isArray(values)) continue
    const group = key === 'categories' ? 'Category' : key === 'collections' ? 'Collection' : (FILTER_DIMENSIONS.find((d) => d.key === key)?.label ?? '')
    for (const value of values) chips.push({ key, value, label: labelFor(key, value, collections), group })
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="Active filters">
      {chips.map((chip) => (
        <span key={`${chip.key}-${chip.value}`} className="inline-flex h-7 items-center gap-1 rounded-full border border-(--chip-on-border) bg-(--chip-on) pr-1 pl-2.5 text-[12.5px]">
          {chip.group ? <span className="text-muted-foreground">{chip.group}:</span> : null}
          <span className="font-medium">{chip.label}</span>
          <button
            type="button"
            aria-label={`Remove filter ${chip.label}`}
            className="flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-background/60 hover:text-foreground"
            onClick={() => {
              if (chip.key === 'favoritesOnly') onChange({ ...filters, favoritesOnly: false })
              else onChange({ ...filters, [chip.key]: (filters[chip.key] as string[]).filter((v) => v !== chip.value) })
            }}
          >
            <XIcon className="size-3" />
          </button>
        </span>
      ))}
      <Button variant="ghost" size="xs" onClick={() => onChange(EMPTY_FILTERS)}>
        Clear all
      </Button>
    </div>
  )
}

function SavedFiltersMenu({ filters, query, onApply }: { filters: LibraryFilters; query: string; onApply: (filters: LibraryFilters, query: string) => void }) {
  const saved = useLibrary((s) => s.savedFilters)
  const saveFilter = useLibrary((s) => s.saveFilter)
  const deleteFilter = useLibrary((s) => s.deleteFilter)
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')
  const canSave = countActiveFilters(filters) > 0 || !!query.trim()
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" aria-label="Saved filters">
            <BookmarkIcon /> <span className="hidden lg:inline">Saved</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          <DropdownMenuLabel>Saved filters</DropdownMenuLabel>
          {saved.length === 0 ? <div className="px-2 py-1.5 text-[13px] text-muted-foreground">No saved filters yet.</div> : null}
          {saved.map((entry) => (
            <DropdownMenuItem key={entry.id} onSelect={() => onApply(entry.filters, entry.query)} className="group/item justify-between">
              <span className="truncate">{entry.name}</span>
              <button
                type="button"
                className="rounded p-0.5 text-muted-foreground opacity-0 group-hover/item:opacity-100 hover:text-foreground"
                aria-label={`Delete saved filter ${entry.name}`}
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  deleteFilter(entry.id)
                }}
              >
                <XIcon className="size-3.5" />
              </button>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={!canSave} onSelect={() => (setName(''), setNaming(true))}>
            <BookmarkIcon /> Save current filters…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={naming} onOpenChange={setNaming}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Save filters</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (!name.trim()) return
              saveFilter(name.trim(), filters, query)
              setNaming(false)
              toast.success(`Saved filter “${name.trim()}”`)
            }}
          >
            <DialogBody>
              <Input autoFocus placeholder="e.g. Spring-based hover effects" value={name} onChange={(event) => setName(event.target.value)} aria-label="Filter name" maxLength={60} />
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" type="button" onClick={() => setNaming(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
