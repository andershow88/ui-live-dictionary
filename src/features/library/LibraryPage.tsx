import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, NavigationType, useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router'
import {
  BotMessageSquareIcon,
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
import { HOLD, HoldButton } from '@/components/ui/hold'
import { Input } from '@/components/ui/controls'
import { EditPatternsDialog } from '@/features/collections/EditPatternsDialog'
import { askAssistant } from '@/features/assistant/links'
import { useExternalUrl, useUrlWriter } from '@/hooks/use-url-state'
import { useShortcuts } from '@/lib/shortcuts'
import { cn } from '@/lib/utils'
import { useT, type Translator } from '@/i18n'
import { usePatterns } from '@/registry/localize'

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
  const t = useT()
  return (
    <Page>
      <EmptyState icon={<SearchXIcon />} title={t('Category not found')} description={t('This category does not exist. It may have been renamed.')}>
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">{t('Show all patterns')}</Link>
        </Button>
      </EmptyState>
    </Page>
  )
}

function useScopeHeader(scope: LibraryScope) {
  const collection = useLibrary((s) => (scope.kind === 'collection' ? s.collections.find((c) => c.id === scope.id) : undefined))
  const t = useT()
  switch (scope.kind) {
    case 'all':
      return { title: t('All Patterns'), description: t('Interaction patterns, motion techniques and UX principles — each with a live, playable demonstration.'), icon: null }
    case 'category': {
      const category = getCategory(scope.id)!
      return { title: t(category.label), description: t(category.description), icon: <category.icon /> }
    }
    case 'favorites':
      return { title: t('Favorites'), description: t('Patterns you starred. Press F in the inspector to add or remove one.'), icon: <StarIcon /> }
    case 'recent':
      return { title: t('Recently Viewed'), description: t('The patterns you opened most recently, newest first.'), icon: <HistoryIcon /> }
    case 'collection':
      // The name is the user's own and stays as it was written.
      return collection
        ? { title: collection.name, description: t.n(collection.slugs.length, '{count} pattern · Collection', '{count} patterns · Collection'), icon: <FolderIcon /> }
        : { title: t('Collection not found'), description: t('This collection was deleted or does not exist on this device.'), icon: <FolderIcon /> }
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
  const openPattern = useOpenPattern()
  const t = useT()
  // Names, descriptions and tags in the application language: shown, searched and sorted as they read.
  const patterns = usePatterns()

  /** Rewrites this page's address. Based on the current one, not on the last render, so quick changes add up. */
  const updateUrl = (change: Partial<{ filters: (current: LibraryFilters) => LibraryFilters; sort: string | null }> = {}) => {
    const current = filtersFromSearch(new URLSearchParams(window.location.search))
    const next = filtersToSearch(change.filters ? change.filters(current.filters) : current.filters, query, change.sort === undefined ? current.sort : change.sort)
    setSearchParams(next, { replace: true, preventScrollReset: true })
    // Known before the route has re-rendered, for “← All Patterns” after a quick Enter or click.
    const search = next.toString()
    setLastLibrary(location.pathname + (search ? `?${search}` : ''))
  }

  // The field owns the text; the URL follows once typing pauses, so a search survives navigation. Only a URL that
  // this page did not write itself (Back/Forward, a link, a saved filter) is read back into the field.
  useExternalUrl(() => setQuery(urlQuery))
  const flushUrl = useUrlWriter(query.trim() !== urlQuery, query, updateUrl)
  const open = useCallback(
    (slug: string) => {
      flushUrl()
      openPattern(slug)
    },
    [flushUrl, openPattern],
  )

  const resultsFor = (text: string) =>
    computeResults(patterns, { scope, query: text, filters, sort, library: { favorites, recent, collections, statuses, viewCounts }, language: t.language })
  const results = useMemo(
    () => resultsFor(deferredQuery),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [patterns, t.language, scope, deferredQuery, filters, sort, favorites, recent, collections, statuses, viewCounts],
  )

  useEffect(() => {
    setVisibleSlugs(results.map((r) => r.pattern.slug))
  }, [results, setVisibleSlugs])

  useEffect(() => {
    setLastLibrary(location.pathname + location.search)
    if (scope.kind === 'category') setLastCategory(scope.id)
  }, [location.pathname, location.search, scope, setLastLibrary, setLastCategory])

  useScrollMemory(location.pathname + location.search)
  const { toolbarRef, resultsRef, startAtFirstResult } = useSteadyToolbar()
  useKeepInnerScroll(resultsRef, results)

  const changeQuery = (text: string) => {
    startAtFirstResult()
    setQuery(text)
  }
  const changeFilters = (change: (current: LibraryFilters) => LibraryFilters) => {
    startAtFirstResult()
    updateUrl({ filters: change })
  }
  const setSort = (value: string) => {
    startAtFirstResult()
    updateUrl({ sort: value === defaultSort ? null : value })
  }

  const surprise = useCallback(() => {
    const pool = results.length ? results.map((r) => r.pattern) : [...patterns]
    const recentSlugs = new Set(recent.slice(0, 5).map((r) => r.slug))
    const candidates = pool.filter((p) => !recentSlugs.has(p.slug))
    const pick = (candidates.length ? candidates : pool)[Math.floor(Math.random() * (candidates.length || pool.length))]
    if (pick) open(pick.slug)
  }, [results, patterns, recent, open])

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
                  toast(t('History cleared'), { action: { label: t('Undo'), onClick: () => useLibrary.setState({ recent: previous }) } })
                }}
              >
                <Trash2Icon /> {t('Clear history')}
              </Button>
            ) : null}
            {scope.kind === 'collection' ? <CollectionActions id={scope.id} /> : null}
            <Tip label={t('Open a random pattern')} shortcut="S">
              <Button variant="outline" size="sm" onClick={surprise}>
                <ShuffleIcon /> {t('Surprise Me')}
              </Button>
            </Tip>
          </>
        }
      />

      <div ref={toolbarRef} aria-hidden />
      <div className="sticky top-0 z-20 -mx-(--page-padding) mt-5 border-b border-transparent bg-background/92 px-(--page-padding) py-2.5 backdrop-blur-md [&:has(+*)]:border-separator">
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            ref={searchRef}
            value={query}
            onValueChange={changeQuery}
            onBlur={flushUrl}
            placeholder={t('Search patterns — try “button follows mouse”')}
            aria-label={t('Search patterns')}
            containerClassName="min-w-[240px] flex-1 basis-[320px] md:max-w-[460px]"
            trailing={query ? null : <kbd className="kbd">/</kbd>}
            onKeyDown={(event) => {
              // Enter that confirms a composed character (´ + e) belongs to the text.
              if (event.nativeEvent.isComposing) return
              if (event.key === 'Enter') {
                // The list may still show the previous keystroke: open the best match for the text as it is now.
                const first = (query === deferredQuery ? results : resultsFor(query))[0]
                if (first) open(first.pattern.slug)
              }
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                document.querySelector<HTMLElement>('[data-pattern-card] a')?.focus()
              }
            }}
          />
          <FilterPopover filters={filters} onChange={changeFilters} activeCount={activeCount} />
          <SavedFiltersMenu filters={filters} query={query} onApply={(f, q) => setSearchParams(filtersToSearch(f, q, urlSort), { preventScrollReset: true })} />
          <span className="ml-auto hidden text-[13px] text-muted-foreground tabular-nums sm:inline" aria-live="polite">
            {t.n(results.length, '{count} pattern', '{count} patterns')}
          </span>
          <Select
            value={query && sort === 'default' ? 'relevance' : sort}
            onValueChange={(value) => setSort(value === 'relevance' ? 'default' : value)}
            options={[...(query ? [{ value: 'relevance', label: t('Best match') }] : []), ...SORT_OPTIONS.map((option) => ({ value: option.value, label: t(option.label) }))]}
            aria-label={t('Sort patterns')}
            triggerClassName="w-[168px]"
          />
          <SegmentedControl
            value={viewMode}
            onValueChange={(value) => update({ viewMode: value })}
            aria-label={t('View mode')}
            options={[
              { value: 'grid', label: <LayoutGridIcon className="size-4" />, title: t('Grid view (G)') },
              { value: 'list', label: <ListIcon className="size-4" />, title: t('List view (L)') },
            ]}
          />
        </div>
        {activeCount > 0 ? <ActiveFilterChips filters={filters} onChange={changeFilters} /> : null}
      </div>

      <div ref={resultsRef} className="mt-4">
        {results.length === 0 ? (
          isEmptyScope ? (
            <ScopeEmptyState scope={scope} />
          ) : (
            <EmptyState
              icon={<SearchXIcon />}
              title={t('No patterns found')}
              description={
                query
                  ? activeCount
                    ? t('Nothing matches “{query}” with the current filters. Try a different word, an alias, or a CSS property such as “clip-path”.', { query })
                    : t('Nothing matches “{query}”. Try a different word, an alias, or a CSS property such as “clip-path”.', { query })
                  : t('No pattern matches the current filters.')
              }
            >
              {query ? (
                <Button variant="outline" size="sm" onClick={() => changeQuery('')}>
                  {t('Clear search')}
                </Button>
              ) : null}
              {activeCount ? (
                <Button variant="outline" size="sm" onClick={() => changeFilters(() => EMPTY_FILTERS)}>
                  {t('Clear filters')}
                </Button>
              ) : null}
              {query ? (
                <Button asChild variant="outline" size="sm">
                  <Link to={askAssistant(t('I searched the library for “{query}” and found nothing. Do we have something like it under another name?', { query }))}>
                    <BotMessageSquareIcon />
                    {t('Ask the assistant')}
                  </Link>
                </Button>
              ) : null}
            </EmptyState>
          )
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,272px),1fr))] gap-4" role="list" aria-label={t('Patterns')}>
            {results.map((result) => (
              <div role="listitem" key={result.pattern.slug} className="flex">
                <div className="flex w-full flex-col [&>article]:flex-1">
                  <PatternCard result={result} query={deferredQuery} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div role="table" aria-label={t('Patterns')} className="overflow-hidden rounded-xl bg-card ring-card">
            <div role="row" className="hidden grid-cols-[112px_minmax(0,1fr)_170px_150px_110px_auto] gap-4 border-b px-3 py-2 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase md:grid">
              <span role="columnheader">{t('Preview')}</span>
              <span role="columnheader">{t('Pattern')}</span>
              <span role="columnheader">{t('Category')}</span>
              <span role="columnheader">{t('Interaction')}</span>
              <span role="columnheader">{t('Difficulty')}</span>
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
          {t.rich('Tip: select a card (Tab or arrow keys) and press <kbd>Q</kbd> for Quick Look · <kbd>S</kbd> opens a random pattern.', {
            kbd: (children) => <kbd className="kbd">{children}</kbd>,
          })}
        </p>
      ) : null}
      <SelectionKeyboard onOpen={(slug) => open(slug)} onClear={() => select(null)} navigate={navigate} />
    </Page>
  )
}

/**
 * Restores the library's scroll position after returning from the inspector (spec §29B). Not while the page
 * rewrites its own address: a search typed a second time must not jump to where an earlier visit had scrolled.
 */
function useScrollMemory(key: string) {
  const saveScroll = useUi((s) => s.saveScroll)
  const navigationType = useNavigationType()
  const opened = useRef(false)
  useLayoutEffect(() => {
    const main = document.getElementById('main')
    if (!main) return
    const saved = useUi.getState().scroll[key]
    if (saved && (!opened.current || navigationType !== NavigationType.Replace)) main.scrollTop = saved
    opened.current = true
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
    // The type describes the navigation that led to `key`; on its own it changes nothing here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, saveScroll])
}

/**
 * Keeps the toolbar where it is while the results below it change. A new search starts at its first result: if the
 * page is scrolled past the toolbar's own place, it scrolls back to exactly there. The results then stay tall
 * enough for that position, because a shorter page would scroll up and move the field under the reader's hands.
 */
function useSteadyToolbar() {
  const toolbarRef = useRef<HTMLDivElement>(null)
  const resultsRef = useRef<HTMLDivElement>(null)
  const startAtFirstResult = useCallback(() => {
    const main = document.getElementById('main')
    const marker = toolbarRef.current
    const list = resultsRef.current
    if (!main || !marker || !list) return
    const origin = main.getBoundingClientRect().top - main.scrollTop
    // The marker sits above the toolbar's margin; the toolbar sticks once the page is scrolled past that margin.
    const toolbar = marker.nextElementSibling as HTMLElement
    const sticksAt = marker.getBoundingClientRect().bottom - origin + Number.parseFloat(getComputedStyle(toolbar).marginTop)
    const target = Math.min(main.scrollTop, Math.ceil(sticksAt))
    list.style.minHeight = target > 0 ? `${Math.ceil(target + main.clientHeight - (list.getBoundingClientRect().top - origin))}px` : ''
    if (main.scrollTop !== target) main.scrollTop = target
  }, [])
  return { toolbarRef, resultsRef, startAtFirstResult }
}

/** A new order moves cards in the document, which resets every scroll position inside their previews. Put them back. */
function useKeepInnerScroll(container: React.RefObject<HTMLElement | null>, order: unknown) {
  const positions = useRef(new Map<Element, { top: number; left: number }>())
  useEffect(() => {
    const node = container.current
    if (!node) return
    const remember = ({ target }: Event) => {
      if (target instanceof Element) positions.current.set(target, { top: target.scrollTop, left: target.scrollLeft })
    }
    node.addEventListener('scroll', remember, { capture: true, passive: true })
    return () => node.removeEventListener('scroll', remember, { capture: true })
  }, [container])
  useLayoutEffect(() => {
    for (const [element, { top, left }] of positions.current) {
      if (!element.isConnected) positions.current.delete(element)
      else if ((top || left) && !element.scrollTop && !element.scrollLeft) element.scrollTo({ top, left, behavior: 'instant' })
    }
  }, [order])
}

function SelectionKeyboard({ onClear }: { onOpen: (slug: string) => void; onClear: () => void; navigate: ReturnType<typeof useNavigate> }) {
  useShortcuts({ escape: onClear })
  return null
}

function ScopeEmptyState({ scope }: { scope: LibraryScope }) {
  const t = useT()
  if (scope.kind === 'favorites')
    return (
      <EmptyState icon={<StarIcon />} title={t('No favorites yet')} description={t('Star a pattern from its card or inspector (shortcut F) to keep it here.')}>
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">{t('Browse all patterns')}</Link>
        </Button>
      </EmptyState>
    )
  if (scope.kind === 'recent')
    return (
      <EmptyState icon={<HistoryIcon />} title={t('Nothing viewed yet')} description={t('Patterns you open in the inspector appear here, newest first.')}>
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">{t('Browse all patterns')}</Link>
        </Button>
      </EmptyState>
    )
  if (scope.kind === 'collection')
    return (
      <EmptyState icon={<FolderIcon />} title={t('This collection is empty')} description={t('Add patterns from the inspector with “Add to Collection”, or from the command palette.')}>
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">{t('Browse all patterns')}</Link>
        </Button>
      </EmptyState>
    )
  return <EmptyState icon={<SearchXIcon />} title={t('No patterns in this view')} />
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
  const t = useT()
  if (!collection) return null
  // Held on the button, or confirmed in the dialog a click opens. It can be taken back right after.
  const remove = () => {
    const index = useLibrary.getState().collections.findIndex((c) => c.id === collection.id)
    const snapshot = collection
    deleteCollection(collection.id)
    navigate('/collections')
    toast(t('Deleted “{name}”', { name: snapshot.name }), { action: { label: t('Undo'), onClick: () => restoreCollection(snapshot, index) } })
  }
  return (
    <>
      <EditPatternsDialog
        collection={collection}
        trigger={
          <Button variant="ghost" size="sm">
            <PlusIcon /> {t('Edit Patterns')}
          </Button>
        }
      />
      <Button variant="ghost" size="sm" onClick={() => (setName(collection.name), setRenaming(true))}>
        <PencilIcon /> {t('Rename')}
      </Button>
      <HoldButton variant="ghost" size="sm" duration={HOLD.undoable} onAsk={() => setConfirming(true)} onConfirm={remove}>
        <Trash2Icon /> {t('Delete')}
      </HoldButton>
      <Dialog open={renaming} onOpenChange={setRenaming}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('Rename collection')}</DialogTitle>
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
              <Input autoFocus value={name} onChange={(event) => setName(event.target.value)} aria-label={t('Collection name')} maxLength={80} />
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" type="button" onClick={() => setRenaming(false)}>
                {t('Cancel')}
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                {t('Save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={t('Delete “{name}”?', { name: collection.name })}
        description={t('The collection is removed. The patterns themselves are not affected. You can undo this right after.')}
        confirmLabel={t('Delete collection')}
        onConfirm={remove}
      />
    </>
  )
}

/* ——— Filters ——— */

type ChangeFilters = (change: (current: LibraryFilters) => LibraryFilters) => void

function FilterPopover({ filters, onChange, activeCount }: { filters: LibraryFilters; onChange: ChangeFilters; activeCount: number }) {
  const collections = useLibrary((s) => s.collections)
  const t = useT()
  const toggle = (key: keyof LibraryFilters, value: string) =>
    onChange((current) => {
      const values = current[key] as string[]
      return { ...current, [key]: values.includes(value) ? values.filter((v) => v !== value) : [...values, value] }
    })
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn(activeCount && 'border-(--chip-on-border) bg-(--chip-on)')} aria-label={activeCount ? t('Filters ({count} active)', { count: activeCount }) : t('Filters')}>
          <SlidersHorizontalIcon /> {t('Filters')}
          {activeCount ? <span className="ml-0.5 rounded-full bg-foreground px-1.5 text-[10.5px] leading-4 font-semibold text-background tabular-nums">{activeCount}</span> : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-h-[min(70vh,620px)] w-[min(92vw,440px)] overflow-y-auto p-0" align="start">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-popover px-4 py-2.5">
          <span className="text-sm font-semibold">{t('Filters')}</span>
          <Button variant="ghost" size="xs" disabled={!activeCount} onClick={() => onChange(() => EMPTY_FILTERS)}>
            {t('Clear all')}
          </Button>
        </div>
        <div className="space-y-4 px-4 py-3">
          <label className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex items-center gap-2">
              <StarIcon className="size-3.5 text-muted-foreground" /> {t('Favorites only')}
            </span>
            <Switch size="sm" checked={filters.favoritesOnly} onCheckedChange={(checked) => onChange((current) => ({ ...current, favoritesOnly: checked }))} />
          </label>
          {FILTER_DIMENSIONS.map((dimension) => (
            <FilterGroup key={dimension.key} label={t(dimension.label)}>
              {dimension.options().map((option) => (
                <FilterChip key={option.value} active={(filters[dimension.key] as string[]).includes(option.value)} onClick={() => toggle(dimension.key, option.value)}>
                  {t(option.label)}
                </FilterChip>
              ))}
            </FilterGroup>
          ))}
          <FilterGroup label={t('Category')}>
            {PATTERNS.length
              ? [...new Set(PATTERNS.flatMap((p) => p.categories))].map((id) => (
                  <FilterChip key={id} active={filters.categories.includes(id)} onClick={() => toggle('categories', id)}>
                    {categoryLabel(id, t)}
                  </FilterChip>
                ))
              : null}
          </FilterGroup>
          {collections.length ? (
            <FilterGroup label={t('Collection')}>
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

function categoryLabel(id: string, t: Translator) {
  const category = getCategory(id)
  return category ? t(category.label) : id
}

/** Collection names are the user's own; every other label is translated. */
function labelFor(key: keyof LibraryFilters, value: string, collections: Array<{ id: string; name: string }>, t: Translator) {
  if (key === 'categories') return categoryLabel(value, t)
  if (key === 'collections') return collections.find((c) => c.id === value)?.name ?? t('Unknown collection')
  const dimension = FILTER_DIMENSIONS.find((d) => d.key === key)
  const option = dimension?.options().find((o) => o.value === value)
  return option ? t(option.label) : value
}

function ActiveFilterChips({ filters, onChange }: { filters: LibraryFilters; onChange: ChangeFilters }) {
  const collections = useLibrary((s) => s.collections)
  const t = useT()
  const chips: Array<{ key: keyof LibraryFilters; value: string; label: string; group: string }> = []
  if (filters.favoritesOnly) chips.push({ key: 'favoritesOnly', value: '1', label: t('Favorites only'), group: '' })
  for (const key of ['categories', ...FILTER_DIMENSIONS.map((d) => d.key), 'collections'] as Array<keyof LibraryFilters>) {
    const values = filters[key]
    if (!Array.isArray(values)) continue
    const dimension = FILTER_DIMENSIONS.find((d) => d.key === key)
    const group = key === 'categories' ? t('Category') : key === 'collections' ? t('Collection') : dimension ? t(dimension.label) : ''
    for (const value of values) chips.push({ key, value, label: labelFor(key, value, collections, t), group })
  }
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label={t('Active filters')}>
      {chips.map((chip) => (
        <span key={`${chip.key}-${chip.value}`} className="inline-flex h-7 items-center gap-1 rounded-full border border-(--chip-on-border) bg-(--chip-on) pr-1 pl-2.5 text-[12.5px]">
          {chip.group ? <span className="text-muted-foreground">{chip.group}:</span> : null}
          <span className="font-medium">{chip.label}</span>
          <button
            type="button"
            aria-label={t('Remove filter {label}', { label: chip.label })}
            className="flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-background/60 hover:text-foreground"
            onClick={() =>
              onChange((current) =>
                chip.key === 'favoritesOnly'
                  ? { ...current, favoritesOnly: false }
                  : { ...current, [chip.key]: (current[chip.key] as string[]).filter((v) => v !== chip.value) },
              )
            }
          >
            <XIcon className="size-3" />
          </button>
        </span>
      ))}
      <Button variant="ghost" size="xs" onClick={() => onChange(() => EMPTY_FILTERS)}>
        {t('Clear all')}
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
  const t = useT()
  const canSave = countActiveFilters(filters) > 0 || !!query.trim()
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" aria-label={t('Saved filters')}>
            <BookmarkIcon /> <span className="hidden lg:inline">{t('Saved')}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-64">
          <DropdownMenuLabel>{t('Saved filters')}</DropdownMenuLabel>
          {saved.length === 0 ? <div className="px-2 py-1.5 text-[13px] text-muted-foreground">{t('No saved filters yet.')}</div> : null}
          {saved.map((entry, index) => (
            // Two entries of the menu beside each other: both are reached with the arrow keys and with a finger.
            <div key={entry.id} role="none" className="flex items-center gap-0.5">
              <DropdownMenuItem onSelect={() => onApply(entry.filters, entry.query)} className="min-w-0 flex-1">
                <span className="truncate">{entry.name}</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="shrink-0 px-1.5 text-muted-foreground"
                aria-label={t('Delete saved filter {name}', { name: entry.name })}
                onSelect={(event) => {
                  // The menu stays open: there may be more to tidy up.
                  event.preventDefault()
                  deleteFilter(entry.id)
                  toast(t('Deleted “{name}”', { name: entry.name }), { action: { label: t('Undo'), onClick: () => useLibrary.setState((state) => ({ savedFilters: state.savedFilters.toSpliced(index, 0, entry) })) } })
                }}
              >
                <XIcon className="size-3.5" />
              </DropdownMenuItem>
            </div>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={!canSave} onSelect={() => (setName(''), setNaming(true))}>
            <BookmarkIcon /> {t('Save current filters…')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={naming} onOpenChange={setNaming}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('Save filters')}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (!name.trim()) return
              saveFilter(name.trim(), filters, query)
              setNaming(false)
              toast.success(t('Saved filter “{name}”', { name: name.trim() }))
            }}
          >
            <DialogBody>
              <Input autoFocus placeholder={t('e.g. Spring-based hover effects')} value={name} onChange={(event) => setName(event.target.value)} aria-label={t('Filter name')} maxLength={60} />
            </DialogBody>
            <DialogFooter>
              <Button variant="ghost" type="button" onClick={() => setNaming(false)}>
                {t('Cancel')}
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                {t('Save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
