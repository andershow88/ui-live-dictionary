import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon, Columns2Icon, CopyIcon, EllipsisIcon, Link2Icon, RotateCcwIcon, SearchXIcon, SlidersHorizontalIcon, SparklesIcon } from 'lucide-react'
import { toast } from 'sonner'
import type { AnyPattern, PatternConfig } from '@/registry/types'
import { PATTERNS, getPattern } from '@/registry/patterns'
import { getCategory } from '@/registry/categories'
import { DIFFICULTIES } from '@/registry/taxonomy'
import { decodeConfigFromSearch, encodeConfigToSearch, isDefaultConfig } from '@/engine/configuration/schema'
import { useController } from '@/components/preview/DemoStage'
import { loadDocs } from '@/components/preview/demo-module'
import { useSettings } from '@/stores/settings'
import { useLibrary } from '@/stores/library'
import { useUi } from '@/stores/ui'
import { searchPatterns } from '@/features/search/search'
import { FavoriteButton, DifficultyMeter } from '@/features/library/PatternCard'
import { Button } from '@/components/ui/button'
import { Badge, EmptyState } from '@/components/ui/misc'
import { Tip } from '@/components/ui/tooltip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '@/components/ui/menu'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { copyText } from '@/lib/clipboard'
import { useShortcuts } from '@/lib/shortcuts'
import { useMediaQuery } from '@/hooks/use-media'
import { withViewTransition } from '@/lib/view-transition'
import { cn } from '@/lib/utils'
import { PreviewArea, useFullscreen } from './PreviewArea'
import type { InspectorMode } from './PreviewArea'
import { ParameterPanel } from './ParameterPanel'
import { DOCS_TABS, type DocsTab } from './docs-tabs'
import { DocsPlaceholder } from './DocsPlaceholder'
import { NameStatusBadge } from './NameStatusBadge'
import { AddToCollectionMenu } from './AddToCollectionMenu'

export function InspectorRoute() {
  const { slug } = useParams()
  const pattern = getPattern(slug)
  if (!pattern) return <PatternNotFound slug={slug ?? ''} />
  return <InspectorPage key={pattern.slug} pattern={pattern} />
}

function PatternNotFound({ slug }: { slug: string }) {
  const suggestions = searchPatterns(PATTERNS, slug.replace(/-/g, ' '), { limit: 4 })
  return (
    <div className="mx-auto max-w-[1100px] px-(--page-padding) py-10">
      <EmptyState icon={<SearchXIcon />} title="Pattern not found" description={<>There is no pattern at “/patterns/{slug}”. It may have been renamed.</>}>
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">Show all patterns</Link>
        </Button>
      </EmptyState>
      {suggestions.length ? (
        <div className="mx-auto max-w-md">
          <div className="mb-2 text-center text-xs text-muted-foreground">Did you mean</div>
          <div className="flex flex-wrap justify-center gap-2">
            {suggestions.map((match) => (
              <Button key={match.id} asChild variant="secondary" size="sm">
                <Link to={`/patterns/${match.id}`}>{match.item.name}</Link>
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

const MODE_VALUES: InspectorMode[] = ['automatic', 'manual', 'step', 'compare']
/* The documentation below the preview is its own chunk (with the glossary it links to); the
   preview above it — and the card → inspector View Transition — never wait for it. */
const DocsTabs = lazy(() => import('./DocsTabs').then((m) => ({ default: m.DocsTabs })))

const TAB_VALUES = DOCS_TABS.map((t) => t.value)

function InspectorPage({ pattern }: { pattern: AnyPattern }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const settings = useSettings()
  const recordView = useLibrary((s) => s.recordView)
  const toggleFavorite = useLibrary((s) => s.toggleFavorite)
  const lastLibrary = useUi((s) => s.lastLibrary)
  const visibleSlugs = useUi((s) => s.visibleSlugs)
  const isWide = useMediaQuery('(min-width: 1180px)')
  const [configOpen, setConfigOpen] = useState(false)

  const [config, setConfigState] = useState<PatternConfig>(() => decodeConfigFromSearch(pattern.parameters, pattern.defaults, searchParams).config)
  const modeParam = searchParams.get('mode') as InspectorMode | null
  const mode: InspectorMode = modeParam && MODE_VALUES.includes(modeParam) && isModeSupported(pattern, modeParam) ? modeParam : 'automatic'
  // Configuration sits beside the preview on wide screens, except in Compare: two demonstrations side by side need
  // the full width (each needs ≥ 480 px), so there it opens from the Configure button as on narrow screens.
  const sidePanel = isWide && mode !== 'compare'
  const tabParam = searchParams.get('tab') as DocsTab | null
  const tab: DocsTab = tabParam && TAB_VALUES.includes(tabParam) ? tabParam : 'overview'

  const controller = useController({ mode: mode === 'manual' ? 'manual' : mode === 'step' ? 'step' : 'automatic', speed: settings.defaultSpeed, loop: settings.loopDemos, supportsSeek: pattern.supports.seek })
  const fullscreen = useFullscreen()

  // Record the visit (Recently Viewed, view counts, learning state "viewed").
  useEffect(() => {
    recordView(pattern.slug)
    document.title = `${pattern.name} — UI Live Dictionary`
    return () => {
      document.title = 'UI Live Dictionary'
    }
  }, [pattern.slug, pattern.name, recordView])

  // Warm the docs chunk so tabs render instantly.
  useEffect(() => {
    void loadDocs(pattern).catch(() => undefined)
  }, [pattern])

  // URL ⇄ state. Configuration values live in the query string so links reproduce the preview.
  const writeParams = useCallback(
    (next: { config?: PatternConfig; mode?: InspectorMode; tab?: DocsTab }) => {
      setSearchParams(
        (current) => {
          const params = encodeConfigToSearch(pattern.parameters, pattern.defaults, next.config ?? config)
          const nextMode = next.mode ?? (current.get('mode') as InspectorMode | null)
          const nextTab = next.tab ?? (current.get('tab') as DocsTab | null)
          if (nextMode && nextMode !== 'automatic') params.set('mode', nextMode)
          if (nextTab && nextTab !== 'overview') params.set('tab', nextTab)
          return params
        },
        { replace: true, preventScrollReset: true },
      )
    },
    [config, pattern, setSearchParams],
  )

  const setConfig = useCallback(
    (next: PatternConfig) => {
      setConfigState(next)
      writeParams({ config: next })
    },
    [writeParams],
  )

  // Back/forward: adopt configuration changes made through the URL.
  const lastSearch = useRef(searchParams.toString())
  useEffect(() => {
    const serialized = searchParams.toString()
    if (serialized === lastSearch.current) return
    lastSearch.current = serialized
    const decoded = decodeConfigFromSearch(pattern.parameters, pattern.defaults, searchParams).config
    setConfigState((current) => (JSON.stringify(current) === JSON.stringify(decoded) ? current : decoded))
  }, [searchParams, pattern])

  const setMode = useCallback(
    (next: InspectorMode) => {
      if (next === 'manual' || next === 'automatic' || next === 'step') controller.setMode(next)
      else controller.reset()
      writeParams({ mode: next })
    },
    [controller, writeParams],
  )
  // Keep the controller's mode aligned with the URL (back/forward, shared links).
  useEffect(() => {
    const target = mode === 'manual' ? 'manual' : mode === 'step' ? 'step' : 'automatic'
    if (controller.getSnapshot().mode !== target) controller.setMode(target)
  }, [mode, controller])

  const setTab = (next: DocsTab) => writeParams({ tab: next })

  // Previous / next pattern follows the library order the user came from.
  const order = visibleSlugs.includes(pattern.slug) && visibleSlugs.length > 1 ? visibleSlugs : PATTERNS.map((p) => p.slug)
  const index = order.indexOf(pattern.slug)
  const previous = index > 0 ? getPattern(order[index - 1]) : undefined
  const next = index >= 0 && index < order.length - 1 ? getPattern(order[index + 1]) : undefined
  const goTo = (target?: AnyPattern) => target && withViewTransition(() => navigate(`/patterns/${target.slug}`))

  const shareUrl = useMemo(() => {
    const params = encodeConfigToSearch(pattern.parameters, pattern.defaults, config)
    const query = params.toString()
    return `${window.location.origin}/patterns/${pattern.slug}${query ? `?${query}` : ''}`
  }, [pattern, config])

  const getPrompt = useCallback(async () => (await loadDocs(pattern)).prompt(config), [pattern, config])

  const back = () => withViewTransition(() => navigate(lastLibrary || '/patterns'))

  // Expose this inspector to the command palette ("Play current demonstration", "Copy prompt"…).
  const setInspector = useUi((s) => s.setInspector)
  const toggleFullscreen = fullscreen.toggle
  useEffect(() => {
    setInspector({ slug: pattern.slug, controller, getPrompt, setMode, toggleFullscreen })
    return () => setInspector(null)
  }, [pattern.slug, controller, getPrompt, setMode, toggleFullscreen, setInspector])

  useShortcuts({
    space: () => {
      if (mode === 'manual' || mode === 'compare') return
      controller.togglePlay()
    },
    r: () => mode !== 'compare' && controller.replay(),
    'shift+r': () => controller.reset(),
    f: () => {
      const added = toggleFavorite(pattern.slug)
      toast(added ? `Added ${pattern.name} to Favorites` : `Removed ${pattern.name} from Favorites`)
    },
    'shift+f': () => fullscreen.toggle(),
    escape: () => {
      if (fullscreen.active) fullscreen.toggle()
      else back()
    },
    arrowleft: () => (mode === 'step' ? controller.previousStep() : goTo(previous)),
    arrowright: () => (mode === 'step' ? controller.nextStep() : goTo(next)),
  })

  const category = getCategory(pattern.categories[0])
  const changed = !isDefaultConfig(pattern.parameters, pattern.defaults, config)

  const panel = (
    <ParameterPanel pattern={pattern} config={config} onChange={setConfig} getPrompt={getPrompt} />
  )

  return (
    <div className="mx-auto w-full max-w-[1500px] px-(--page-padding) pt-4 pb-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2">
        <Tip label="Back to the library" shortcut="Esc">
          <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground" onClick={back}>
            <ArrowLeftIcon /> {lastLibrary.startsWith('/categories/') && category ? getCategory(lastLibrary.split('/')[2]?.split('?')[0] ?? '')?.label ?? 'All Patterns' : lastLibrary.startsWith('/favorites') ? 'Favorites' : lastLibrary.startsWith('/recent') ? 'Recently Viewed' : lastLibrary.startsWith('/collections') ? 'Collection' : 'All Patterns'}
          </Button>
        </Tip>
        <div className="flex-1" />
        <div className="flex items-center gap-0.5">
          <Tip label={previous ? `Previous: ${previous.name}` : 'No previous pattern'} shortcut="←">
            <Button variant="ghost" size="icon-sm" aria-label="Previous pattern" disabled={!previous} onClick={() => goTo(previous)}>
              <ChevronLeftIcon />
            </Button>
          </Tip>
          <span className="w-14 text-center text-xs text-muted-foreground tabular-nums">
            <span aria-hidden>
              {index + 1} / {order.length}
            </span>
            <span className="sr-only">
              Pattern {index + 1} of {order.length}
            </span>
          </span>
          <Tip label={next ? `Next: ${next.name}` : 'No next pattern'} shortcut="→">
            <Button variant="ghost" size="icon-sm" aria-label="Next pattern" disabled={!next} onClick={() => goTo(next)}>
              <ChevronRightIcon />
            </Button>
          </Tip>
        </div>
      </div>

      <header className="mt-1 flex items-start gap-6 max-sm:flex-col max-sm:gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-[22px] leading-tight font-semibold tracking-[-0.02em]" data-testid="pattern-title">
              {pattern.name}
            </h1>
            <NameStatusBadge pattern={pattern} />
          </div>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {pattern.aliases.length ? <>Also known as {pattern.aliases.slice(0, 4).join(', ')}</> : null}
            {pattern.originalName && pattern.originalName.toLowerCase() !== pattern.name.toLowerCase() ? (
              <>
                {pattern.aliases.length ? ' · ' : ''}Original name: <span className="text-foreground/80">“{pattern.originalName}”</span>
              </>
            ) : null}
          </p>
          <p className="mt-2 max-w-[82ch] text-[14px] leading-relaxed text-pretty">{pattern.description}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">{pattern.interactionLabel}</Badge>
            {pattern.categories.map((id) => {
              const cat = getCategory(id)
              return cat ? (
                <Link key={id} to={`/categories/${id}`} className="inline-flex h-[22px] items-center gap-1 rounded-md border px-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground">
                  <cat.icon className="size-3" /> {cat.label}
                </Link>
              ) : null
            })}
            <span className="ml-1">
              <DifficultyMeter difficulty={pattern.difficulty} />
            </span>
            <span className="ml-2 hidden min-w-0 truncate text-xs text-muted-foreground xl:inline" title={pattern.trigger}>
              Trigger: {pattern.trigger}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:pt-0.5">
          <FavoriteButton slug={pattern.slug} name={pattern.name} size="md" />
          <Tip label="Copy technical name">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Copy technical name"
              onClick={async () => (await copyText(pattern.name)) && toast.success(`Copied “${pattern.name}”`)}
            >
              <CopyIcon />
            </Button>
          </Tip>
          <Tip label="Copy share link (includes configuration)">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Copy share link"
              onClick={async () => (await copyText(shareUrl)) && toast.success('Link copied', { description: changed ? 'It includes your current configuration.' : undefined })}
            >
              <Link2Icon />
            </Button>
          </Tip>
          <AddToCollectionMenu slug={pattern.slug} name={pattern.name} variant="icon" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="More actions">
                <EllipsisIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuItem
                onSelect={async () => {
                  if (await copyText(await getPrompt())) toast.success('AI prompt copied', { description: 'It reflects the current configuration.' })
                }}
              >
                <SparklesIcon /> Copy AI Prompt
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate(`/compare?a=${pattern.slug}&b=${pattern.relatedPatterns[0]?.slug ?? ''}`)}>
                <Columns2Icon /> Compare with Another Pattern
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => controller.replay()}>
                Replay <DropdownMenuShortcut>R</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => controller.reset()}>
                Reset Demonstration <DropdownMenuShortcut>⇧R</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => fullscreen.toggle()}>
                Fullscreen Preview <DropdownMenuShortcut>⇧F</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={!changed} onSelect={() => setConfig({ ...pattern.defaults })}>
                <RotateCcwIcon /> Reset Configuration
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Preview + configuration */}
      <div className={cn('mt-5 grid gap-5', sidePanel ? 'grid-cols-[minmax(0,1fr)_var(--inspector-panel-width)]' : 'grid-cols-1')} style={{ ['--inspector-panel-width' as string]: `${settings.inspectorPanelWidth}px` }}>
        <PreviewArea pattern={pattern} controller={controller} config={config} mode={mode} onModeChange={setMode} fullscreen={fullscreen} />
        {sidePanel ? (
          <aside aria-label="Configuration" className="no-scrollbar max-h-[calc(100svh-120px)] self-start overflow-y-auto rounded-xl bg-card p-4 ring-card lg:sticky lg:top-4">
            {panel}
          </aside>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setConfigOpen(true)}>
              <SlidersHorizontalIcon /> Configure
              {changed ? (
                <>
                  <span className="ml-1 size-1.5 rounded-full bg-accent-blue" aria-hidden />
                  <span className="sr-only"> (changed)</span>
                </>
              ) : null}
            </Button>
            <span className="text-xs text-muted-foreground">
              {DIFFICULTIES[pattern.difficulty]} · {pattern.parameters.length} parameters
            </span>
          </div>
        )}
      </div>

      {!sidePanel ? (
        <DialogPrimitive.Root open={configOpen} onOpenChange={setConfigOpen}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/20 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
            <DialogPrimitive.Content
              aria-describedby={undefined}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[78svh] overflow-y-auto rounded-t-2xl border-t bg-popover px-4 pt-2 pb-[max(16px,env(safe-area-inset-bottom))] shadow-dialog outline-none data-open:animate-in data-open:slide-in-from-bottom data-closed:animate-out data-closed:slide-out-to-bottom sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[380px] sm:rounded-2xl sm:border"
            >
              <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-border sm:hidden" aria-hidden />
              <DialogPrimitive.Title className="sr-only">Configuration</DialogPrimitive.Title>
              {panel}
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      ) : null}

      {/* Documentation */}
      <div className="mt-8">
        <Suspense fallback={<DocsPlaceholder tab={tab} />}>
          <DocsTabs pattern={pattern} config={config} tab={tab} onTabChange={setTab} shareUrl={shareUrl} />
        </Suspense>
      </div>
    </div>
  )
}

function isModeSupported(pattern: AnyPattern, mode: InspectorMode) {
  if (mode === 'manual') return pattern.supports.manual
  if (mode === 'step') return pattern.supports.stepThrough
  if (mode === 'compare') return pattern.supports.comparison
  return true
}
