import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowLeftIcon, BotMessageSquareIcon, ChevronLeftIcon, ChevronRightIcon, Columns2Icon, CopyIcon, EllipsisIcon, Link2Icon, RotateCcwIcon, SearchXIcon, SlidersHorizontalIcon, SparklesIcon } from 'lucide-react'
import { toast } from 'sonner'
import type { AnyPattern, PatternConfig } from '@/registry/types'
import { PATTERNS } from '@/registry/patterns'
import { usePattern, usePatternLookup, usePatterns } from '@/registry/localize'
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
import { ignoreScriptedEscape, useShortcuts } from '@/lib/shortcuts'
import { useMediaQuery } from '@/hooks/use-media'
import { useExternalUrl, useUrlWriter } from '@/hooks/use-url-state'
import { withViewTransition } from '@/lib/view-transition'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import { PreviewArea, useFullscreen } from './PreviewArea'
import type { InspectorMode } from './PreviewArea'
import { ParameterPanel } from './ParameterPanel'
import { DOCS_TABS, type DocsTab } from './docs-tabs'
import { DocsPlaceholder } from './DocsPlaceholder'
import { NameStatusBadge } from './NameStatusBadge'
import { askAssistant } from '@/features/assistant/links'
import { AddToCollectionMenu } from './AddToCollectionMenu'

export function InspectorRoute() {
  const { slug } = useParams()
  const pattern = usePattern(slug)
  if (!pattern) return <PatternNotFound slug={slug ?? ''} />
  return <InspectorPage key={pattern.slug} pattern={pattern} />
}

function PatternNotFound({ slug }: { slug: string }) {
  const t = useT()
  const suggestions = searchPatterns(usePatterns(), slug.replace(/-/g, ' '), { limit: 4, language: t.language })
  return (
    <div className="mx-auto max-w-[1100px] px-(--page-padding) py-10">
      <EmptyState icon={<SearchXIcon />} title={t('Pattern not found')} description={t('There is no pattern at “/patterns/{slug}”. It may have been renamed.', { slug })}>
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">{t('Show all patterns')}</Link>
        </Button>
      </EmptyState>
      {suggestions.length ? (
        <div className="mx-auto max-w-md">
          <div className="mb-2 text-center text-xs text-muted-foreground">{t('Did you mean')}</div>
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
  const t = useT()
  const find = usePatternLookup()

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

  // Record the visit (Recently Viewed, view counts, learning state "viewed"); once per pattern, not per language.
  useEffect(() => {
    recordView(pattern.slug)
  }, [pattern.slug, recordView])
  // The window title follows the name in the application language.
  useEffect(() => {
    document.title = `${pattern.name} — UI Live Dictionary`
    return () => {
      document.title = 'UI Live Dictionary'
    }
  }, [pattern.name])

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

  // Back/Forward or a link: adopt the configuration of the URL.
  useExternalUrl(() => setConfigState(decodeConfigFromSearch(pattern.parameters, pattern.defaults, searchParams).config))
  // A slider changes the configuration many times per second; the URL follows when it pauses.
  const configSearch = encodeConfigToSearch(pattern.parameters, pattern.defaults, config).toString()
  const urlConfigSearch = useMemo(
    () => encodeConfigToSearch(pattern.parameters, pattern.defaults, decodeConfigFromSearch(pattern.parameters, pattern.defaults, searchParams).config).toString(),
    [pattern, searchParams],
  )
  const flushConfig = useUrlWriter(configSearch !== urlConfigSearch, configSearch, () => writeParams({ config }))

  const setMode = useCallback(
    (next: InspectorMode) => {
      if (next === 'manual' || next === 'automatic' || next === 'step') controller.setMode(next)
      else controller.reset()
      writeParams({ mode: next })
    },
    [controller, writeParams],
  )
  /** Plays the demonstration from its start. A run is automatic: the page leaves Manual and Step Through for it, and says so. */
  const replay = () => {
    if (mode === 'compare') return
    if (mode !== 'automatic') setMode('automatic')
    controller.replay()
  }
  // Keep the controller's mode aligned with the URL (back/forward, shared links).
  useEffect(() => {
    const target = mode === 'manual' ? 'manual' : mode === 'step' ? 'step' : 'automatic'
    if (controller.getSnapshot().mode !== target) controller.setMode(target)
  }, [mode, controller])

  const setTab = (next: DocsTab) => writeParams({ tab: next })

  // Previous / next pattern follows the library order the user came from.
  const order = visibleSlugs.includes(pattern.slug) && visibleSlugs.length > 1 ? visibleSlugs : PATTERNS.map((p) => p.slug)
  const index = order.indexOf(pattern.slug)
  const previous = index > 0 ? find(order[index - 1]) : undefined
  const next = index >= 0 && index < order.length - 1 ? find(order[index + 1]) : undefined
  const goTo = (target?: AnyPattern) => {
    if (!target) return
    flushConfig()
    withViewTransition(() => navigate(`/patterns/${target.slug}`))
  }

  const shareUrl = useMemo(() => {
    const params = encodeConfigToSearch(pattern.parameters, pattern.defaults, config)
    const query = params.toString()
    return `${window.location.origin}/patterns/${pattern.slug}${query ? `?${query}` : ''}`
  }, [pattern, config])

  const getPrompt = useCallback(async () => (await loadDocs(pattern)).prompt(config), [pattern, config])

  const back = () => {
    flushConfig()
    withViewTransition(() => navigate(lastLibrary || '/patterns'))
  }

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
    r: replay,
    'shift+r': () => controller.reset(),
    f: () => {
      const added = toggleFavorite(pattern.slug)
      toast(added ? t('Added {name} to Favorites', { name: pattern.name }) : t('Removed {name} from Favorites', { name: pattern.name }))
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
  const backLabel =
    lastLibrary.startsWith('/categories/') && category
      ? t(getCategory(lastLibrary.split('/')[2]?.split('?')[0] ?? '')?.label ?? 'All Patterns')
      : lastLibrary.startsWith('/favorites')
        ? t('Favorites')
        : lastLibrary.startsWith('/recent')
          ? t('Recently Viewed')
          : lastLibrary.startsWith('/collections')
            ? t('Collection')
            : t('All Patterns')

  const panel = (
    <ParameterPanel pattern={pattern} config={config} onChange={setConfigState} getPrompt={getPrompt} />
  )

  return (
    <div className="mx-auto w-full max-w-[1500px] px-(--page-padding) pt-4 pb-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-2">
        <Tip label={t('Back to the library')} shortcut="Esc">
          <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground" onClick={back}>
            <ArrowLeftIcon /> {backLabel}
          </Button>
        </Tip>
        <div className="flex-1" />
        <div className="flex items-center gap-0.5">
          <Tip label={previous ? t('Previous: {name}', { name: previous.name }) : t('No previous pattern')} shortcut="←">
            <Button variant="ghost" size="icon-sm" aria-label={t('Previous pattern')} disabled={!previous} onClick={() => goTo(previous)}>
              <ChevronLeftIcon />
            </Button>
          </Tip>
          <span className="w-14 text-center text-xs text-muted-foreground tabular-nums">
            <span aria-hidden>
              {index + 1} / {order.length}
            </span>
            <span className="sr-only">{t('Pattern {number} of {total}', { number: index + 1, total: order.length })}</span>
          </span>
          <Tip label={next ? t('Next: {name}', { name: next.name }) : t('No next pattern')} shortcut="→">
            <Button variant="ghost" size="icon-sm" aria-label={t('Next pattern')} disabled={!next} onClick={() => goTo(next)}>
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
            {pattern.aliases.length ? t('Also known as {aliases}', { aliases: pattern.aliases.slice(0, 4).join(', ') }) : null}
            {pattern.originalName && pattern.originalName.toLowerCase() !== pattern.name.toLowerCase() ? (
              <>
                {pattern.aliases.length ? ' · ' : ''}
                {t.rich('Original name: <name>“{original}”</name>', { name: (children) => <span className="text-foreground/80">{children}</span> }, { original: pattern.originalName })}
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
                  <cat.icon className="size-3" /> {t(cat.label)}
                </Link>
              ) : null
            })}
            <span className="ml-1">
              <DifficultyMeter difficulty={pattern.difficulty} />
            </span>
            <span className="ml-2 hidden min-w-0 truncate text-xs text-muted-foreground xl:inline" title={pattern.trigger}>
              {t('Trigger: {trigger}', { trigger: pattern.trigger })}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:pt-0.5">
          <FavoriteButton slug={pattern.slug} name={pattern.name} size="md" />
          <Tip label={t('Copy technical name')}>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t('Copy technical name')}
              onClick={async () => (await copyText(pattern.name)) && toast.success(t('Copied “{name}”', { name: pattern.name }))}
            >
              <CopyIcon />
            </Button>
          </Tip>
          <Tip label={t('Copy share link (includes configuration)')}>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t('Copy share link')}
              onClick={async () => (await copyText(shareUrl)) && toast.success(t('Link copied'), { description: changed ? t('It includes your current configuration.') : undefined })}
            >
              <Link2Icon />
            </Button>
          </Tip>
          <AddToCollectionMenu slug={pattern.slug} name={pattern.name} variant="icon" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={t('More actions')}>
                <EllipsisIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuItem
                onSelect={async () => {
                  if (await copyText(await getPrompt())) toast.success(t('AI prompt copied'), { description: t('It reflects the current configuration.') })
                }}
              >
                <SparklesIcon /> {t('Copy AI Prompt')}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate(`/compare?a=${pattern.slug}&b=${pattern.relatedPatterns[0]?.slug ?? ''}`)}>
                <Columns2Icon /> {t('Compare with Another Pattern')}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => navigate(askAssistant(t('About the pattern “{name}”: ', { name: pattern.name })))}>
                <BotMessageSquareIcon /> {t('Ask the Assistant About This Pattern')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={mode === 'compare'} onSelect={replay}>
                {t('Replay')} <DropdownMenuShortcut>R</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem disabled={mode === 'compare'} onSelect={() => controller.reset()}>
                {t('Reset Demonstration')} <DropdownMenuShortcut>⇧R</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => fullscreen.toggle()}>
                {t('Fullscreen Preview')} <DropdownMenuShortcut>⇧F</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={!changed} onSelect={() => setConfigState({ ...pattern.defaults })}>
                <RotateCcwIcon /> {t('Reset Configuration')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Preview + configuration */}
      <div className={cn('mt-5 grid gap-5', sidePanel ? 'grid-cols-[minmax(0,1fr)_var(--inspector-panel-width)]' : 'grid-cols-1')} style={{ ['--inspector-panel-width' as string]: `${settings.inspectorPanelWidth}px` }}>
        <PreviewArea pattern={pattern} controller={controller} config={config} mode={mode} onModeChange={setMode} fullscreen={fullscreen} />
        {sidePanel ? (
          <aside aria-label={t('Configuration')} className="no-scrollbar max-h-[calc(100svh-120px)] self-start overflow-y-auto rounded-xl bg-card p-4 ring-card lg:sticky lg:top-4">
            {panel}
          </aside>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setConfigOpen(true)}>
              <SlidersHorizontalIcon /> {t('Configure')}
              {changed ? (
                <>
                  <span className="ml-1 size-1.5 rounded-full bg-accent-blue" aria-hidden />
                  <span className="sr-only"> {t('(changed)')}</span>
                </>
              ) : null}
            </Button>
            <span className="text-xs text-muted-foreground">
              {t(DIFFICULTIES[pattern.difficulty])} · {t.n(pattern.parameters.length, '{count} parameter', '{count} parameters')}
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
              onEscapeKeyDown={ignoreScriptedEscape()}
              className="fixed inset-x-0 bottom-0 z-50 max-h-[78svh] overflow-y-auto rounded-t-2xl border-t bg-popover px-4 pt-2 pb-[max(16px,env(safe-area-inset-bottom))] shadow-dialog outline-none data-open:animate-in data-open:slide-in-from-bottom data-closed:animate-out data-closed:slide-out-to-bottom sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-[380px] sm:rounded-2xl sm:border"
            >
              <div className="mx-auto mb-2 h-1 w-9 rounded-full bg-border sm:hidden" aria-hidden />
              <DialogPrimitive.Title className="sr-only">{t('Configuration')}</DialogPrimitive.Title>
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
