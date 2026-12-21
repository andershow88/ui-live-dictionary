import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, ErrorInfo, ReactNode } from 'react'
import { AlertTriangleIcon, HandIcon, RotateCcwIcon } from 'lucide-react'
import { DemoController } from '@/engine/playback/controller'
import { focusInUse, watchFocusInUse } from '@/engine/pointer-simulation/simulator'
import { DemoRuntimeContext } from '@/engine/react/context'
import type { DemoRuntime } from '@/engine/react/context'
import type { DemoApi, DemoTimeline, StageSettings } from '@/engine/script/types'
import type { AnyPattern, DemoMode, DemoVariant, PatternConfig } from '@/registry/types'
import { useSettings } from '@/stores/settings'
import type { CanvasBackground } from '@/stores/settings'
import { useLibrary } from '@/stores/library'
import { cn } from '@/lib/utils'
import { msg, useT } from '@/i18n'
import { Button } from '@/components/ui/button'
import { useDemoModule } from './demo-module'
import { DemoOverlay } from './DemoOverlay'

export interface ViewportPreset {
  id: string
  label: string
  width: number
  height: number
}

export const VIEWPORT_PRESETS: ViewportPreset[] = [
  { id: 'mobile-portrait', label: msg('Mobile Portrait'), width: 390, height: 844 },
  { id: 'mobile-landscape', label: msg('Mobile Landscape'), width: 844, height: 390 },
  { id: 'tablet', label: msg('Tablet'), width: 820, height: 1180 },
  { id: 'small-desktop', label: msg('Small Desktop'), width: 1280, height: 800 },
  { id: 'large-desktop', label: msg('Large Desktop'), width: 1728, height: 1117 },
]

/**
 * The room every demonstration can count on as a card preview (the narrowest card at comfortable density). A smaller
 * preview — a compact card, the thumbnail of a list row — shows this same layout scaled down as a whole, instead of
 * squeezing it until its parts overlap.
 */
export const CARD_LAYOUT = { width: 300, height: 187 }

/**
 * The room every demonstration can count on as a stage: stage layouts are written for 480 × 400 px and up
 * (docs/PATTERN_AUTHORING.md), the size of one side of a comparison. A smaller stage — a phone, a tablet held
 * upright, Quick Look in a short window — shows this same layout scaled down as a whole, so no control is cut off
 * and a script presses what it names. The responsive preview is a different thing: there the demonstration is
 * laid out at the chosen size and responds to it.
 */
export const STAGE_LAYOUT = { width: 480, height: 400 }

/** A stage that is short of its layout by less than this share stays as it is: scaling by a few percent only blurs text. */
const STAGE_SLACK = 0.03

/**
 * Scale at which a demonstration is shown so that it gets the room of `layout`: measured before the demonstration
 * mounts (null until then), 1 where the stage is large enough or no layout is asked for.
 */
function useLayoutScale(stageRef: React.RefObject<HTMLDivElement | null>, layout: { width: number; height: number } | null, slack = 0) {
  const [scale, setScale] = useState<number | null>(layout ? null : 1)
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage || !layout) {
      setScale(1)
      return
    }
    const update = () => {
      const { clientWidth: width, clientHeight: height } = stage
      // Without a layout (a hidden ancestor, unit tests) there is nothing to fit into.
      const fit = width && height ? Math.min(1, width / layout.width, height / layout.height) : 1
      setScale(fit >= 1 - slack ? 1 : fit)
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [stageRef, layout, slack])
  return scale
}

export function canvasClasses(background: CanvasBackground) {
  switch (background) {
    case 'light':
      return 'light canvas-surface'
    case 'dark':
      return 'dark canvas-surface'
    case 'neutral':
      return 'canvas-neutral canvas-surface'
    case 'dots':
      return 'canvas-surface canvas-bg-dots'
    case 'grid':
      return 'canvas-surface canvas-bg-grid'
    case 'checker':
      return 'canvas-surface canvas-bg-checker'
    default:
      return 'canvas-surface'
  }
}

interface DemoStageProps {
  pattern: AnyPattern
  controller: DemoController
  config: PatternConfig
  variant?: DemoVariant
  size: 'card' | 'stage'
  background?: CanvasBackground
  /** Zoom factor, or 'fit' to fit a fixed viewport into the canvas. */
  zoom?: number | 'fit'
  /** Responsive preview: the demo is laid out at exactly this size. */
  viewport?: { width: number; height: number } | null
  /** Reduced-motion alternative requested by the user. */
  reducedMotion?: boolean
  /** Overrides for presentation settings (e.g. the canvas toolbar's cursor toggle). */
  showCursor?: boolean
  showNotices?: boolean
  /** Called when the user clicks the canvas during automatic playback to take over. */
  onTakeOver?: () => void
  /**
   * For a stage that never takes the page's focus while it is driven: the second of two stages that play at
   * the same time (Compare: a page has one focused element, so two scripts that focus fields would take focus
   * from each other and fire blur handlers), and the stage of Quick Look (the keys of that dialog work while
   * the focus is on the dialog, not in the demo). During automatic playback the demo is inert like a card
   * preview: scripted focus is emulated and the demo's own focus() calls cannot move the page's focus. At rest
   * and in manual mode it is an ordinary stage.
   */
  isolateFocus?: boolean
  className?: string
  viewTransitionName?: string
  /** Rendered above the canvas content (e.g. a card's play badge). */
  children?: ReactNode
  label?: string
}

export function DemoStage({
  pattern,
  controller,
  config,
  variant = 'enhanced',
  size,
  background,
  zoom = 1,
  viewport = null,
  reducedMotion = false,
  showCursor,
  showNotices,
  onTakeOver,
  isolateFocus = false,
  className,
  viewTransitionName,
  children,
  label,
}: DemoStageProps) {
  const { module, error, retry } = useDemoModule(pattern)
  const t = useT()
  const snapshot = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
  const settings = useSettings()
  const noticeOverride = useLibrary((state) => state.noticeOverrides[pattern.slug])
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const apiRef = useRef<DemoApi>({})
  const timelineRef = useRef<DemoTimeline | null>(null)

  const stageSettings: StageSettings = {
    showCaptions: settings.showCaptions,
    showClickIndicators: settings.showClickIndicators,
    showNotices: showNotices ?? noticeOverride ?? settings.showAnnotations,
  }
  const settingsRef = useRef(stageSettings)
  settingsRef.current = stageSettings

  const automatic = snapshot.mode !== 'manual' && snapshot.mode !== 'step' && (snapshot.status === 'playing' || snapshot.status === 'paused')
  // A card preview and the second stage of a comparison emulate their focus anyway.
  const leaveFocus = useFocusInUse(root, automatic && size !== 'card' && !isolateFocus)

  const runtime = useMemo<DemoRuntime>(
    () => ({
      clock: controller.clock,
      controller,
      reducedMotion,
      automatic,
      registerApi: (api) => {
        apiRef.current = api
        return () => {
          if (apiRef.current === api) apiRef.current = {}
        }
      },
      registerTimeline: (timeline) => {
        timelineRef.current = timeline
        controller.timelineChanged()
        return () => {
          if (timelineRef.current === timeline) {
            timelineRef.current = null
            controller.timelineChanged()
          }
        }
      },
    }),
    [controller, reducedMotion, automatic],
  )

  const scriptContext = useMemo(() => ({ config, variant, size }), [config, variant, size])

  // Bind the mounted demonstration to the controller (re-runs after every reset).
  useLayoutEffect(() => {
    if (!module || !root) return
    controller.attach({
      root,
      script: module.script,
      context: scriptContext,
      translate: module.t,
      stepCount: module.steps?.length ?? 0,
      getSettings: () => settingsRef.current,
      getApi: () => apiRef.current,
      getTimeline: () => timelineRef.current,
    })
    return () => controller.detach(root)
    // scriptContext changes are pushed through refreshScript below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module, root, controller])

  useEffect(() => {
    controller.refreshScript(scriptContext)
  }, [controller, scriptContext])

  // A demonstration reads its texts when it renders and builds its script: a new language starts it afresh.
  const language = t.language
  const shownLanguage = useRef(language)
  useEffect(() => {
    if (shownLanguage.current === language) return
    shownLanguage.current = language
    controller.reset()
  }, [controller, language])

  useAnimationSync(stageRef, root, controller)
  useKeyboardIsolation(stageRef, root, automatic)

  // Fit a fixed responsive viewport into the available canvas.
  const [fitScale, setFitScale] = useState(1)
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage || !viewport || typeof ResizeObserver === 'undefined') return
    const update = () => {
      const pad = 32
      const scale = Math.min(1, (stage.clientWidth - pad) / viewport.width, (stage.clientHeight - pad) / viewport.height)
      setFitScale(Math.max(0.1, scale))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [viewport])

  const scale = viewport ? (zoom === 'fit' ? fitScale : Math.min(fitScale, 1) * (typeof zoom === 'number' ? zoom : 1)) : zoom === 'fit' ? 1 : zoom
  const isThumbnail = size === 'card'
  // The responsive preview lays the demonstration out at its own fixed size (fitted above).
  const layoutScale = useLayoutScale(stageRef, isThumbnail ? CARD_LAYOUT : viewport ? null : STAGE_LAYOUT, isThumbnail ? 0 : STAGE_SLACK)
  const showShield = isThumbnail || automatic
  const bg = background ?? settings.previewBackground
  const cursorVisible = showCursor ?? settings.showCursor
  const step = module?.steps?.[snapshot.step]

  // A demonstration mounts once its size is known: demos may measure themselves while mounting.
  const Demo = layoutScale === null ? undefined : module?.default
  const fit = layoutScale ?? 1
  // A stage that is too small holds the larger layout, scaled from its corner to fill the stage exactly; a zoom on top
  // of that stays centred (the shift is a share of the layout's own size).
  const zoomShift = 50 * fit * (1 - scale)
  const layout: CSSProperties =
    fit === 1
      ? { width: '100%', height: '100%', transform: scale !== 1 ? `scale(${scale})` : undefined, transformOrigin: 'center' }
      : { width: `${100 / fit}%`, height: `${100 / fit}%`, transform: `${scale !== 1 ? `translate(${zoomShift}%, ${zoomShift}%) ` : ''}scale(${fit * scale})`, transformOrigin: '0 0' }

  return (
    <div
      ref={stageRef}
      className={cn('relative isolate overflow-hidden', canvasClasses(bg), className)}
      style={viewTransitionName ? { viewTransitionName } : undefined}
      data-stage-size={size}
      data-status={snapshot.status}
      data-mode={snapshot.mode}
      data-progress={Math.round(snapshot.progress * 100)}
      data-layout-scale={fit === 1 ? undefined : fit.toFixed(3)}
      aria-label={label}
      role={label ? 'region' : undefined}
    >
      {/* Its own stacking context: z-indices inside a demo stay below the shield and the overlay (cursor, captions, notices). */}
      <div className="absolute top-0 left-0 isolate flex items-center justify-center" style={layout}>
        {error ? (
          <DemoFailure message={error.message} onRetry={retry} compact={isThumbnail} />
        ) : !Demo ? (
          <div className="flex size-full items-center justify-center" aria-busy="true">
            <span className="size-5 animate-spin rounded-full border-2 border-border border-t-muted-foreground" />
            <span className="sr-only">{t('Loading demonstration…')}</span>
          </div>
        ) : (
          <div
            key={snapshot.resetKey}
            ref={setRoot}
            data-demo-root
            data-demo-mode={snapshot.mode}
            data-demo-driven={automatic ? '' : undefined}
            className={cn('relative shrink-0 [container-name:demo] [container-type:size]', viewport ? 'overflow-hidden rounded-xl bg-[var(--canvas)] ring-1 ring-canvas-border' : 'size-full')}
            style={viewport ? { width: viewport.width, height: viewport.height } : undefined}
            inert={isThumbnail || ((isolateFocus || leaveFocus) && automatic) ? true : undefined}
          >
            <DemoRuntimeContext.Provider value={runtime}>
              <DemoErrorBoundary resetKey={snapshot.resetKey} onError={(message) => controller.setError(message)} onRetry={() => controller.reset()} compact={isThumbnail}>
                <Demo config={config} mode={snapshot.mode} variant={variant} step={snapshot.step} size={size} />
              </DemoErrorBoundary>
            </DemoRuntimeContext.Provider>
          </div>
        )}
      </div>

      {showShield ? (
        <div
          data-sim-ignore
          className={cn('group/shield absolute inset-0 z-10', !isThumbnail && 'cursor-pointer')}
          onPointerDown={(event) => {
            if (isThumbnail || !onTakeOver) return
            event.preventDefault()
            onTakeOver()
          }}
          title={isThumbnail ? undefined : t('Click to take control')}
        >
          {!isThumbnail && onTakeOver ? (
            <div className="pointer-events-none absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[color-mix(in_oklch,var(--foreground)_80%,transparent)] px-2.5 py-1 text-[11px] font-medium text-background opacity-0 shadow-md transition-opacity duration-150 group-hover/shield:opacity-100">
              <HandIcon className="size-3" />
              {t('Click to take control')}
            </div>
          ) : null}
        </div>
      ) : null}

      <DemoOverlay
        store={controller.overlay}
        showCursor={cursorVisible}
        compact={isThumbnail}
        scale={isThumbnail ? fit : 1}
        demoRoot={root}
        highlight={snapshot.mode === 'step' ? step?.highlight : undefined}
        highlightLabel={snapshot.mode === 'step' && step?.property ? (module?.t?.(step.property) ?? step.property) : undefined}
      />
      {children}
    </div>
  )
}

/**
 * Keeps CSS transitions, CSS animations and Web Animations inside the demo — and in the overlay that
 * visualises the demonstration (pointer, ripples, keys, captions) — in sync with the stage clock:
 * playbackRate follows Playback Speed and Pause freezes them (scroll-driven animations excepted: they follow
 * the scroll position). Other stage UI (the take-over hint,
 * the loading indicator) keeps real time.
 *
 * Nothing runs while the stage is idle. New CSS transitions and animations are caught by their
 * `transitionrun` / `animationstart` events. Web Animations (`element.animate()`) announce nothing, so
 * the hook polls once per frame only while it matters at a non-default speed: while a script plays,
 * and for a short window after real input in manual mode (demo timers may start animations a moment
 * after the input that caused them).
 */
function useAnimationSync(stageRef: React.RefObject<HTMLDivElement | null>, root: HTMLElement | null, controller: DemoController) {
  const clock = controller.clock
  useEffect(() => {
    if (!root || typeof root.getAnimations !== 'function') return
    const overlay = stageRef.current?.querySelector<HTMLElement>(':scope > [data-demo-overlay]')
    const scopes = overlay ? [root, overlay] : [root]
    let frame = 0
    let activeUntil = 0
    let lastClockState = ''
    const pausedByUs = new Set<Animation>()
    const sync = () => {
      let animations: Animation[] = []
      try {
        animations = scopes.flatMap((scope) => scope.getAnimations({ subtree: true }))
      } catch {
        return
      }
      for (const animation of animations) {
        // Scroll-driven animations follow a scroll position, not time (scripted scrolls are already timed by
        // the clock): playback speed and pause do not apply to them.
        if (animation.timeline !== document.timeline) continue
        if (clock.paused) {
          if (animation.playState === 'running') {
            animation.pause()
            pausedByUs.add(animation)
          }
          continue
        }
        if (pausedByUs.has(animation)) {
          pausedByUs.delete(animation)
          if (animation.playState === 'paused') animation.play()
        }
        const sign = animation.playbackRate < 0 ? -1 : 1
        if (Math.abs(animation.playbackRate) !== clock.speed) animation.playbackRate = sign * clock.speed
      }
    }
    const adjusted = () => clock.paused || clock.speed !== 1
    const polling = () =>
      clock.speed !== 1 && !clock.paused && (controller.getSnapshot().status === 'playing' || performance.now() < activeUntil)
    const loop = () => {
      frame = 0
      sync()
      if (polling()) frame = requestAnimationFrame(loop)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(loop)
    }
    // The controller notifies on every progress update; animations are only re-synced when the speed or
    // the paused state changed (including back to 1×, which must restore running animations).
    const onChange = () => {
      const clockState = `${clock.speed}|${clock.paused}`
      if (clockState !== lastClockState) {
        lastClockState = clockState
        sync()
      }
      if (polling()) schedule()
    }
    const onAnimationStart = () => {
      if (adjusted()) sync()
    }
    const onInput = (event: Event) => {
      if (!adjusted()) return
      if (event.isTrusted) activeUntil = performance.now() + 2500
      schedule()
    }
    const offClock = clock.onStateChange(onChange)
    const offController = controller.subscribe(onChange)
    const animationEvents = ['transitionrun', 'animationstart'] as const
    const inputEvents = ['pointerdown', 'pointerup', 'pointermove', 'click', 'keydown', 'input', 'wheel'] as const
    for (const scope of scopes) for (const type of animationEvents) scope.addEventListener(type, onAnimationStart, true)
    for (const type of inputEvents) root.addEventListener(type, onInput, { capture: true, passive: true })
    onChange()
    return () => {
      offClock()
      offController()
      for (const scope of scopes) for (const type of animationEvents) scope.removeEventListener(type, onAnimationStart, true)
      for (const type of inputEvents) root.removeEventListener(type, onInput, true)
      cancelAnimationFrame(frame)
      for (const animation of pausedByUs) if (animation.playState === 'paused') animation.play()
    }
  }, [stageRef, root, clock, controller])
}

/**
 * True while the automatic demonstration drives the demo and the keyboard focus is the person's (`focusInUse`:
 * they work with the keyboard or have not used the pointer yet, the focus is in a field or on a value control,
 * or a menu, select, popover or dialog is open). The demo is inert for that time, like a card preview: the script
 * emulates its focus, and the demo's own `focus()` calls cannot take the person's focus either (which would close
 * the popover they have open, lose what they type next, and take their place in the page). Read again whenever
 * the focus moves, which opening and closing a layer does, and with every key and press of the person.
 */
function useFocusInUse(root: HTMLElement | null, driven: boolean) {
  const subscribe = useCallback((changed: () => void) => (driven ? watchFocusInUse(changed) : () => undefined), [driven])
  return useSyncExternalStore(subscribe, () => driven && !!root && focusInUse(root))
}

/**
 * While the automatic demonstration drives the demo, real keystrokes must not reach it (a script may
 * have focused a demo input). Playback shortcuts handle them in the capture phase on window first
 * (see useShortcuts); this listener then stops them before they reach the demo. Tab keeps its effect:
 * with it the person asks for the focus, the demo has just become inert (`focusInUse`), and the browser
 * moves the focus to the next control outside it.
 */
function useKeyboardIsolation(stageRef: React.RefObject<HTMLDivElement | null>, root: HTMLElement | null, driven: boolean) {
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !root || !driven) return
    const block = (event: KeyboardEvent) => {
      if (!event.isTrusted || !(event.target instanceof Node) || !root.contains(event.target)) return
      if (event.metaKey || event.ctrlKey) return
      event.stopPropagation()
      if (event.key !== 'Tab') event.preventDefault()
    }
    stage.addEventListener('keydown', block, true)
    stage.addEventListener('keyup', block, true)
    stage.addEventListener('keypress', block, true)
    return () => {
      stage.removeEventListener('keydown', block, true)
      stage.removeEventListener('keyup', block, true)
      stage.removeEventListener('keypress', block, true)
    }
  }, [stageRef, root, driven])
}

function DemoFailure({ message, onRetry, compact, details }: { message: string; onRetry: () => void; compact?: boolean; details?: string }) {
  const t = useT()
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center" role="alert">
      <AlertTriangleIcon className="size-5 text-warning-text" />
      <div className="text-sm font-medium">{t('This demonstration could not be loaded.')}</div>
      {!compact ? (
        <>
          <div className="max-w-sm text-xs text-muted-foreground">{t('The rest of the application is unaffected. You can retry or reset the demonstration.')}</div>
          <Button size="sm" variant="outline" onClick={onRetry}>
            <RotateCcwIcon />
            {t('Retry')}
          </Button>
          <details className="max-w-md text-left text-xs text-muted-foreground">
            <summary className="cursor-default">{t('Technical details')}</summary>
            <pre className="mt-1 font-mono whitespace-pre-wrap">{details ?? message}</pre>
          </details>
        </>
      ) : null}
    </div>
  )
}

/** Isolates a demonstration failure so other patterns remain usable (spec §38). */
class DemoErrorBoundary extends Component<
  { children: ReactNode; resetKey: number; onError: (message: string) => void; onRetry: () => void; compact?: boolean },
  { error: Error | null; resetKey: number }
> {
  state = { error: null as Error | null, resetKey: this.props.resetKey }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  static getDerivedStateFromProps(props: { resetKey: number }, state: { resetKey: number; error: Error | null }) {
    if (props.resetKey !== state.resetKey) return { error: null, resetKey: props.resetKey }
    return null
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[demo] render failed', error, info.componentStack)
    this.props.onError(error.message)
  }

  render() {
    if (this.state.error) {
      return (
        <DemoFailure
          message={this.state.error.message}
          details={`${this.state.error.name}: ${this.state.error.message}`}
          onRetry={this.props.onRetry}
          compact={this.props.compact}
        />
      )
    }
    return this.props.children
  }
}

/** Creates a controller for the lifetime of a component (remount with a `key` to start fresh). */
export function useController(options: { mode?: DemoMode; speed?: number; loop?: boolean; supportsSeek?: boolean }) {
  const [controller] = useState(() => new DemoController(options))
  useEffect(() => () => controller.dispose(), [controller])
  return controller
}

export function useControllerSnapshot(controller: DemoController) {
  return useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot)
}

export const useStableCallback = <T extends (...args: never[]) => unknown>(fn: T) => {
  const ref = useRef(fn)
  ref.current = fn
  return useCallback((...args: Parameters<T>) => ref.current(...args), []) as T
}
