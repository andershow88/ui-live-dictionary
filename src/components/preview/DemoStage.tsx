import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { AlertTriangleIcon, HandIcon, RotateCcwIcon } from 'lucide-react'
import { DemoController } from '@/engine/playback/controller'
import { DemoRuntimeContext } from '@/engine/react/context'
import type { DemoRuntime } from '@/engine/react/context'
import type { DemoApi, DemoTimeline, StageSettings } from '@/engine/script/types'
import type { AnyPattern, DemoMode, DemoVariant, PatternConfig } from '@/registry/types'
import { useSettings } from '@/stores/settings'
import type { CanvasBackground } from '@/stores/settings'
import { useLibrary } from '@/stores/library'
import { cn } from '@/lib/utils'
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
  { id: 'mobile-portrait', label: 'Mobile Portrait', width: 390, height: 844 },
  { id: 'mobile-landscape', label: 'Mobile Landscape', width: 844, height: 390 },
  { id: 'tablet', label: 'Tablet', width: 820, height: 1180 },
  { id: 'small-desktop', label: 'Small Desktop', width: 1280, height: 800 },
  { id: 'large-desktop', label: 'Large Desktop', width: 1728, height: 1117 },
]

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
   * For the second of two stages that play at the same time (Compare). A page has one focused element, so two
   * scripts that focus fields would take focus from each other (and fire blur handlers). During automatic
   * playback this stage's demo is inert like a card preview: scripted focus is emulated and the demo's own
   * focus() calls cannot move the page's focus. At rest and in manual mode it is an ordinary stage.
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
  const showShield = isThumbnail || automatic
  const bg = background ?? settings.previewBackground
  const cursorVisible = showCursor ?? settings.showCursor
  const step = module?.steps?.[snapshot.step]

  const Demo = module?.default

  return (
    <div
      ref={stageRef}
      className={cn('relative isolate overflow-hidden', canvasClasses(bg), className)}
      style={viewTransitionName ? { viewTransitionName } : undefined}
      data-stage-size={size}
      data-status={snapshot.status}
      data-mode={snapshot.mode}
      data-progress={Math.round(snapshot.progress * 100)}
      aria-label={label}
      role={label ? 'region' : undefined}
    >
      {/* Its own stacking context: z-indices inside a demo stay below the shield and the overlay (cursor, captions, notices). */}
      <div className="absolute inset-0 isolate flex items-center justify-center" style={{ transform: scale !== 1 ? `scale(${scale})` : undefined, transformOrigin: 'center' }}>
        {error ? (
          <DemoFailure message={error.message} onRetry={retry} compact={isThumbnail} />
        ) : !Demo ? (
          <div className="flex size-full items-center justify-center" aria-busy="true">
            <span className="size-5 animate-spin rounded-full border-2 border-border border-t-muted-foreground" />
            <span className="sr-only">Loading demonstration…</span>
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
            inert={isThumbnail || (isolateFocus && automatic) ? true : undefined}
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
          title={isThumbnail ? undefined : 'Click to take control'}
        >
          {!isThumbnail && onTakeOver ? (
            <div className="pointer-events-none absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[color-mix(in_oklch,var(--foreground)_80%,transparent)] px-2.5 py-1 text-[11px] font-medium text-background opacity-0 shadow-md transition-opacity duration-150 group-hover/shield:opacity-100">
              <HandIcon className="size-3" />
              Click to take control
            </div>
          ) : null}
        </div>
      ) : null}

      <DemoOverlay
        store={controller.overlay}
        showCursor={cursorVisible}
        compact={isThumbnail}
        demoRoot={root}
        highlight={snapshot.mode === 'step' ? step?.highlight : undefined}
        highlightLabel={snapshot.mode === 'step' ? step?.property : undefined}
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
 * While the automatic demonstration drives the demo, real keystrokes must not reach it (a script may
 * have focused a demo input). Playback shortcuts handle them in the capture phase on window first
 * (see useShortcuts); this listener then stops them before they reach the demo.
 */
function useKeyboardIsolation(stageRef: React.RefObject<HTMLDivElement | null>, root: HTMLElement | null, driven: boolean) {
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !root || !driven) return
    const block = (event: KeyboardEvent) => {
      if (!event.isTrusted || !(event.target instanceof Node) || !root.contains(event.target)) return
      if (event.metaKey || event.ctrlKey) return
      event.stopPropagation()
      event.preventDefault()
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
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center" role="alert">
      <AlertTriangleIcon className="size-5 text-warning" />
      <div className="text-sm font-medium">This demonstration could not be loaded.</div>
      {!compact ? (
        <>
          <div className="max-w-sm text-xs text-muted-foreground">The rest of the application is unaffected. You can retry or reset the demonstration.</div>
          <Button size="sm" variant="outline" onClick={onRetry}>
            <RotateCcwIcon />
            Retry
          </Button>
          <details className="max-w-md text-left text-xs text-muted-foreground">
            <summary className="cursor-default">Technical details</summary>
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
