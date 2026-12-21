import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon,
  EyeOffIcon,
  FootprintsIcon,
  HandIcon,
  ListOrderedIcon,
  MonitorSmartphoneIcon,
  MousePointer2Icon,
  PaletteIcon,
  PlayIcon,
  RotateCcwIcon,
  SplitIcon,
  ZoomInIcon,
  CheckIcon,
  ActivityIcon,
  LinkIcon,
  UnlinkIcon,
} from 'lucide-react'
import type { AnyPattern, DemoMode, PatternConfig } from '@/registry/types'
import type { DemoController } from '@/engine/playback/controller'
import { DemoStage, VIEWPORT_PRESETS, useController, useControllerSnapshot } from '@/components/preview/DemoStage'
import type { ViewportPreset } from '@/components/preview/DemoStage'
import { useDemoModule } from '@/components/preview/demo-module'
import { useSettings } from '@/stores/settings'
import type { CanvasBackground } from '@/stores/settings'
import { useLibrary } from '@/stores/library'
import { Button } from '@/components/ui/button'
import { SegmentedControl } from '@/components/ui/segmented'
import { Tip } from '@/components/ui/tooltip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/menu'
import { PlaybackBar } from './PlaybackBar'
import { previewTransitionName } from '@/lib/view-transition'
import { cn } from '@/lib/utils'
import { formatNumber, formatPercent, msg, useT } from '@/i18n'

export type InspectorMode = 'automatic' | 'manual' | 'step' | 'compare'

const BACKGROUNDS: Array<{ value: CanvasBackground; label: string }> = [
  { value: 'match', label: msg('Match App') },
  { value: 'light', label: msg('Light') },
  { value: 'dark', label: msg('Dark') },
  { value: 'neutral', label: msg('Neutral') },
  { value: 'dots', label: msg('Dotted Grid') },
  { value: 'grid', label: msg('Square Grid') },
  { value: 'checker', label: msg('Checkerboard') },
]
/** Zoom factors; 'fit' fits a fixed viewport into the canvas. Shown as percentages of the application language. */
const ZOOMS: Array<number | 'fit'> = ['fit', 0.5, 0.75, 1, 1.25, 1.5]

/**
 * Height of a canvas outside of full screen. Never below 400 px, the height every stage layout is written for
 * (docs/PATTERN_AUTHORING.md): in a short window the page scrolls, instead of a demonstration losing its lower
 * controls and the script pressing where nothing is.
 */
const STAGE_HEIGHT = 'h-[clamp(400px,56vh,560px)]'
const COMPARE_STAGE_HEIGHT = 'h-[clamp(400px,52vh,520px)]'

export function useFullscreen() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    const onChange = () => setActive(document.fullscreenElement === ref.current && !!ref.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  const toggle = useCallback(() => {
    const element = ref.current
    if (!element) return
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    if (fallback) {
      setFallback(false)
      return
    }
    if (typeof element.requestFullscreen === 'function') {
      element.requestFullscreen().catch(() => setFallback(true))
    } else {
      setFallback(true)
    }
  }, [fallback])
  // The CSS fallback (e.g. iOS Safari without element fullscreen) closes with Escape.
  useEffect(() => {
    if (!fallback) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setFallback(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fallback])
  return { ref, active: active || fallback, fallback, toggle }
}

export function PreviewArea({
  pattern,
  controller,
  config,
  mode,
  onModeChange,
  fullscreen,
}: {
  pattern: AnyPattern
  controller: DemoController
  config: PatternConfig
  mode: InspectorMode
  onModeChange: (mode: InspectorMode) => void
  fullscreen: ReturnType<typeof useFullscreen>
}) {
  const snapshot = useControllerSnapshot(controller)
  const settings = useSettings()
  const noticeOverride = useLibrary((s) => s.noticeOverrides[pattern.slug])
  const setNoticeOverride = useLibrary((s) => s.setNoticeOverride)
  const [background, setBackground] = useState<CanvasBackground>(settings.previewBackground)
  const [zoom, setZoom] = useState<number | 'fit'>('fit')
  const [viewport, setViewport] = useState<ViewportPreset | null>(null)
  const [cursorVisible, setCursorVisible] = useState(settings.showCursor)
  const [reducedAlt, setReducedAlt] = useState(false)
  const notices = noticeOverride ?? settings.showAnnotations
  const t = useT()

  useEffect(() => setBackground(settings.previewBackground), [settings.previewBackground])

  const modes: Array<{ value: InspectorMode; label: React.ReactNode; title?: string }> = [
    { value: 'automatic', label: <ModeLabel icon={<PlayIcon />} text={t('Automatic Demo')} short={t('Auto')} /> },
    ...(pattern.supports.manual ? [{ value: 'manual' as const, label: <ModeLabel icon={<HandIcon />} text={t('Manual Interaction')} short={t('Manual')} /> }] : []),
    ...(pattern.supports.stepThrough ? [{ value: 'step' as const, label: <ModeLabel icon={<ListOrderedIcon />} text={t('Step Through')} short={t('Steps')} /> }] : []),
    ...(pattern.supports.comparison ? [{ value: 'compare' as const, label: <ModeLabel icon={<SplitIcon />} text={t('Compare')} short={t('Compare')} /> }] : []),
  ]
  // English continues the sentence in lower case; German puts a whole sentence after a colon.
  const instruction = t.language === 'en' ? pattern.instruction.replace(/^\w/, (c) => c.toLowerCase()) : pattern.instruction

  const toolbar = (
    <CanvasToolbar
      pattern={pattern}
      background={background}
      onBackground={setBackground}
      zoom={zoom}
      onZoom={setZoom}
      viewport={viewport}
      onViewport={setViewport}
      notices={notices}
      onNotices={(value) => setNoticeOverride(pattern.slug, value === settings.showAnnotations ? null : value)}
      cursor={cursorVisible}
      onCursor={setCursorVisible}
      reducedAlt={reducedAlt}
      onReducedAlt={setReducedAlt}
      onReset={() => controller.reset()}
    />
  )

  return (
    <div
      ref={fullscreen.ref}
      className={cn(
        '@container flex min-w-0 flex-col',
        fullscreen.active && 'bg-background p-4',
        // In the window of the desktop application the window buttons lie over the top left corner.
        fullscreen.fallback && 'fixed inset-0 z-[70] desktop:pt-[max(1rem,var(--window-bar))]',
      )}
    >
      {mode === 'compare' ? (
        <ComparisonView pattern={pattern} config={config} background={background} notices={notices} cursor={cursorVisible} fullscreen={fullscreen.active} />
      ) : (
        <>
          <div className={cn('relative overflow-hidden rounded-xl ring-1 ring-canvas-border', fullscreen.active ? 'min-h-0 flex-1' : STAGE_HEIGHT)}>
            <DemoStage
              pattern={pattern}
              controller={controller}
              config={config}
              size="stage"
              background={background}
              zoom={zoom}
              viewport={viewport ? { width: viewport.width, height: viewport.height } : null}
              reducedMotion={reducedAlt}
              showCursor={cursorVisible}
              showNotices={notices}
              onTakeOver={pattern.supports.manual ? () => onModeChange('manual') : undefined}
              className="size-full"
              viewTransitionName={previewTransitionName(pattern.slug)}
              label={t('{name} live preview', { name: pattern.name })}
            />
            {mode === 'manual' ? <ManualHint instruction={pattern.instruction} /> : null}
          </div>
          {mode === 'step' ? (
            <StepPanel pattern={pattern} controller={controller} />
          ) : mode === 'manual' ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="flex min-w-0 flex-1 items-center gap-2 text-[13px] text-muted-foreground">
                <HandIcon className="size-4 shrink-0 text-accent-blue-text" />
                <span className="truncate">{t('You are in control — {instruction}', { instruction })}</span>
              </span>
              <Button variant="ghost" size="sm" onClick={() => controller.reset()}>
                <RotateCcwIcon /> {t('Reset')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => onModeChange('automatic')}>
                <PlayIcon /> {t('Play Automatic Demo')}
              </Button>
            </div>
          ) : (
            <PlaybackBar controller={controller} snapshot={snapshot} onFullscreen={fullscreen.toggle} fullscreen={fullscreen.active} className="mt-3" />
          )}
        </>
      )}
      {/* The canvas options live below the canvas, never on top of it: an overlay would cover the demo's own controls. */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <SegmentedControl value={mode} onValueChange={onModeChange} options={modes} aria-label={t('Demonstration mode')} size="sm" />
        {mode === 'compare' && pattern.comparison ? <span className="hidden min-w-0 flex-1 truncate text-xs text-muted-foreground xl:inline">{pattern.comparison.description}</span> : null}
        <div className="ml-auto">{toolbar}</div>
      </div>
    </div>
  )
}

function ModeLabel({ icon, text, short }: { icon: React.ReactNode; text: string; short: string }) {
  return (
    <span className="flex items-center gap-1.5 [&_svg]:size-3.5">
      <span className="hidden @xs:contents">{icon}</span>
      <span className="hidden @2xl:inline">{text}</span>
      <span className="@2xl:hidden">{short}</span>
    </span>
  )
}

function ManualHint({ instruction }: { instruction: string }) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 4200)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <div
      className={cn(
        'pointer-events-none absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[color-mix(in_oklch,var(--foreground)_86%,transparent)] px-3 py-1.5 text-xs font-medium text-background shadow-md backdrop-blur-sm transition-[opacity,transform] duration-300',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0',
      )}
      role="status"
      data-testid="manual-hint"
    >
      <HandIcon className="size-3.5" /> {instruction}
    </div>
  )
}

function ToolbarButton({ label, active, children, ...props }: React.ComponentProps<'button'> & { label: string; active?: boolean }) {
  return (
    <Tip label={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={active}
        className={cn(
          'flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-(--duration-hover) hover:bg-muted hover:text-foreground [&_svg]:size-3.5',
          active && 'text-foreground',
        )}
        {...props}
      >
        {children}
      </button>
    </Tip>
  )
}

function CanvasToolbar(props: {
  pattern: AnyPattern
  background: CanvasBackground
  onBackground: (value: CanvasBackground) => void
  zoom: number | 'fit'
  onZoom: (value: number | 'fit') => void
  viewport: ViewportPreset | null
  onViewport: (value: ViewportPreset | null) => void
  notices: boolean
  onNotices: (value: boolean) => void
  cursor: boolean
  onCursor: (value: boolean) => void
  reducedAlt: boolean
  onReducedAlt: (value: boolean) => void
  onReset: () => void
}) {
  const { pattern } = props
  const t = useT()
  return (
    <div className="flex items-center gap-0.5 rounded-lg border bg-card p-0.5" role="toolbar" aria-label={t('Canvas options')}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <ToolbarButton label={t('Canvas background')}>
            <PaletteIcon />
          </ToolbarButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel>{t('Background')}</DropdownMenuLabel>
          {BACKGROUNDS.map((option) => (
            <DropdownMenuItem key={option.value} onSelect={() => props.onBackground(option.value)}>
              <CheckIcon className={cn(option.value === props.background ? 'opacity-100' : 'opacity-0')} />
              {t(option.label)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <ToolbarButton label={t('Zoom')}>
            <ZoomInIcon />
          </ToolbarButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-36">
          <DropdownMenuLabel>{t('Zoom')}</DropdownMenuLabel>
          {ZOOMS.map((value) => (
            <DropdownMenuItem key={String(value)} onSelect={() => props.onZoom(value)}>
              <CheckIcon className={cn(value === props.zoom ? 'opacity-100' : 'opacity-0')} />
              {value === 'fit' ? t('Fit') : formatPercent(value)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {pattern.supports.responsivePreview ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <ToolbarButton label={t('Preview size')} active={!!props.viewport}>
              <MonitorSmartphoneIcon />
            </ToolbarButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel>{t('Responsive preview')}</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => props.onViewport(null)}>
              <CheckIcon className={cn(!props.viewport ? 'opacity-100' : 'opacity-0')} /> {t('Fill canvas')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {VIEWPORT_PRESETS.map((preset) => (
              <DropdownMenuItem key={preset.id} onSelect={() => props.onViewport(preset)}>
                <CheckIcon className={cn(props.viewport?.id === preset.id ? 'opacity-100' : 'opacity-0')} />
                <span className="flex-1">{t(preset.label)}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {preset.width}×{preset.height}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />
      <ToolbarButton label={props.notices ? t('Hide “What to Notice” annotations') : t('Show “What to Notice” annotations')} active={props.notices} onClick={() => props.onNotices(!props.notices)}>
        {props.notices ? <EyeIcon /> : <EyeOffIcon />}
      </ToolbarButton>
      <ToolbarButton label={props.cursor ? t('Hide simulated pointer') : t('Show simulated pointer')} active={props.cursor} onClick={() => props.onCursor(!props.cursor)}>
        <MousePointer2Icon className={cn(!props.cursor && 'opacity-50')} />
      </ToolbarButton>
      {pattern.supports.reducedMotionAlternative ? (
        <ToolbarButton
          label={props.reducedAlt ? t('Showing reduced-motion alternative') : t('Preview reduced-motion alternative')}
          active={props.reducedAlt}
          onClick={() => props.onReducedAlt(!props.reducedAlt)}
        >
          <FootprintsIcon className={cn(props.reducedAlt && 'text-accent-blue-text')} />
        </ToolbarButton>
      ) : null}
      <ToolbarButton label={t('Reset demonstration (⇧R)')} onClick={props.onReset}>
        <RotateCcwIcon />
      </ToolbarButton>
    </div>
  )
}

/* ——— Step Through (spec §29E) ——— */

function StepPanel({ pattern, controller }: { pattern: AnyPattern; controller: DemoController }) {
  const { module } = useDemoModule(pattern)
  const snapshot = useControllerSnapshot(controller)
  const steps = module?.steps ?? []
  const step = steps[snapshot.step]
  const t = useT()
  // Step Through texts are English in the demo; its own catalogue translates them.
  const shown = (text: string) => module?.t?.(text) ?? text
  if (!steps.length) return null
  return (
    <div className="mt-3 rounded-xl bg-card p-3 ring-card">
      <div className="flex items-start gap-3">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background tabular-nums">{snapshot.step + 1}</div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h3 className="text-[13.5px] font-semibold">{step ? shown(step.title) : null}</h3>
            <span className="text-xs text-muted-foreground tabular-nums">
              {t('Step {current} of {total}', { current: snapshot.step + 1, total: steps.length })}
            </span>
          </div>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{step ? shown(step.description) : null}</p>
          {step?.property ? <code className="mt-1.5 inline-block rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11.5px]">{shown(step.property)}</code> : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Tip label={t('Previous step')} shortcut="←">
            <Button variant="outline" size="icon-sm" aria-label={t('Previous step')} disabled={snapshot.step === 0} onClick={() => controller.previousStep()}>
              <ChevronLeftIcon />
            </Button>
          </Tip>
          <Tip label={t('Next step')} shortcut="→">
            <Button variant="outline" size="icon-sm" aria-label={t('Next step')} disabled={snapshot.step >= steps.length - 1} onClick={() => controller.nextStep()}>
              <ChevronRightIcon />
            </Button>
          </Tip>
          <Button variant="ghost" size="sm" onClick={() => (snapshot.stepPlaying ? controller.pause() : controller.play())}>
            {snapshot.stepPlaying ? t('Pause') : t('Play All')}
          </Button>
          <Tip label={t('Restart from step 1')}>
            <Button variant="ghost" size="icon-sm" aria-label={t('Restart steps')} onClick={() => controller.restartSteps()}>
              <RotateCcwIcon />
            </Button>
          </Tip>
        </div>
      </div>
      <div className="mt-3 flex gap-1" role="tablist" aria-label={t('Steps')}>
        {steps.map((entry, index) => (
          <button
            key={entry.title}
            type="button"
            role="tab"
            aria-selected={index === snapshot.step}
            aria-label={t('Step {number}: {title}', { number: index + 1, title: shown(entry.title) })}
            title={shown(entry.title)}
            onClick={() => controller.setStep(index)}
            className={cn('h-1.5 flex-1 rounded-full transition-colors duration-(--duration-small)', index <= snapshot.step ? 'bg-foreground/75' : 'bg-muted hover:bg-muted-foreground/30')}
          />
        ))}
      </div>
    </div>
  )
}

/* ——— Before & After comparison (spec §17) ——— */

function ComparisonView({
  pattern,
  config,
  background,
  notices,
  cursor,
  fullscreen,
}: {
  pattern: AnyPattern
  config: PatternConfig
  background: CanvasBackground
  notices: boolean
  cursor: boolean
  fullscreen: boolean
}) {
  const defaultSpeed = useSettings((s) => s.defaultSpeed)
  const left = useController({ mode: 'automatic', speed: defaultSpeed })
  const right = useController({ mode: 'automatic', speed: defaultSpeed })
  const leftSnap = useControllerSnapshot(left)
  const rightSnap = useControllerSnapshot(right)
  const [synced, setSynced] = useState(true)
  const [manual, setManual] = useState(false)
  const both = [left, right]
  const playing = leftSnap.status === 'playing' || rightSnap.status === 'playing'
  const t = useT()

  const setMode = (next: DemoMode) => both.forEach((c) => c.setMode(next))

  return (
    <div className={cn('@container/compare flex min-h-0 flex-col', fullscreen && 'flex-1')}>
      {/* Side by side only while each demonstration gets ≥ 480 px; below that they stack at full width. */}
      <div className={cn('grid gap-3 @min-[972px]/compare:grid-cols-2', fullscreen && 'min-h-0 flex-1 auto-rows-fr')}>
        {[
          { controller: left, snapshot: leftSnap, variant: 'baseline' as const, label: pattern.comparison?.baselineLabel ?? t('Without') },
          { controller: right, snapshot: rightSnap, variant: 'enhanced' as const, label: pattern.comparison?.enhancedLabel ?? t('With') },
        ].map((side) => (
          // The label sits above the canvas, never on top of the demonstration.
          <div key={side.variant} className={cn('flex min-w-0 flex-col gap-1.5', fullscreen && 'min-h-0')}>
            <div className="flex h-6 items-center gap-1.5 px-1 text-[12px] font-semibold">
              <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', side.variant === 'baseline' ? 'bg-muted-foreground' : 'bg-accent-blue')} />
              <span className="truncate">{side.label}</span>
              {!synced ? (
                <Button
                  variant="outline"
                  size="xs"
                  className="ml-auto"
                  aria-label={side.snapshot.status === 'playing' ? t('Pause {name}', { name: side.label }) : t('Play {name}', { name: side.label })}
                  onClick={() => side.controller.togglePlay()}
                >
                  {side.snapshot.status === 'playing' ? t('Pause') : t('Play')}
                </Button>
              ) : null}
            </div>
            <div className={cn('relative min-h-[240px] overflow-hidden rounded-xl ring-1 ring-canvas-border', fullscreen ? 'min-h-0 flex-1' : COMPARE_STAGE_HEIGHT)}>
              <DemoStage
                pattern={pattern}
                controller={side.controller}
                config={config}
                variant={side.variant}
                size="stage"
                background={background}
                showCursor={cursor}
                showNotices={notices}
                onTakeOver={pattern.supports.manual ? () => (setManual(true), setMode('manual')) : undefined}
                isolateFocus={side.variant === 'baseline'}
                className="size-full"
                label={`${side.label} — ${pattern.name}`}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          className="min-w-[112px] rounded-full"
          onClick={() => {
            setManual(false)
            if (playing) both.forEach((c) => c.pause())
            else if (leftSnap.status === 'paused' || rightSnap.status === 'paused') both.forEach((c) => c.resume())
            else both.forEach((c) => c.replay())
          }}
        >
          <PlayIcon className="fill-current" /> {playing ? t('Pause Both') : leftSnap.status === 'paused' ? t('Resume Both') : t('Play Both')}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => both.forEach((c) => c.replay())}>
          <RotateCcwIcon /> {t('Replay')}
        </Button>
        <Tip label={synced ? t('Playback is synchronized') : t('Each side plays independently')}>
          <Button variant="ghost" size="sm" aria-pressed={synced} onClick={() => setSynced(!synced)}>
            {synced ? <LinkIcon /> : <UnlinkIcon />} {synced ? t('Synchronized') : t('Independent')}
          </Button>
        </Tip>
        {pattern.supports.manual ? (
          <Button variant="ghost" size="sm" aria-pressed={manual} onClick={() => (setManual(!manual), setMode(manual ? 'automatic' : 'manual'))}>
            <HandIcon /> {manual ? t('Manual (both)') : t('Try both manually')}
          </Button>
        ) : null}
        <div className="flex-1" />
        <SegmentedControl
          value={String(leftSnap.speed)}
          onValueChange={(value) => both.forEach((c) => c.setSpeed(Number(value)))}
          options={['0.25', '0.5', '1', '2'].map((s) => ({ value: s, label: `${formatNumber(Number(s))}×` }))}
          aria-label={t('Shared playback speed')}
          size="sm"
        />
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <ActivityIcon className="size-3.5" /> {t('Shared speed')}
        </span>
      </div>
    </div>
  )
}
