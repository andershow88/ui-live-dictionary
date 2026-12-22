import { screenScale } from '../animation/flip'
import { DemoClock, isAbortError } from '../clock'
import { OverlayStore } from '../pointer-simulation/overlay-store'
import { PointerSimulator, releaseSimulatedCapture, returnFocus } from '../pointer-simulation/simulator'
import { scriptOutline, ScriptBuilder, flattenScript } from '../script/builder'
import type {
  DemoApi,
  DemoTimeline,
  Point,
  ScriptContext,
  ScriptFactory,
  ScriptRuntime,
  ScriptStep,
  StageSettings,
  Target,
} from '../script/types'
import type { DemoMode, PatternConfig } from '@/registry/types'

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'finished'

export interface Marker {
  /** Position 0–1 on the progress bar. */
  at: number
  label: string
}

export interface ControllerSnapshot {
  status: PlaybackStatus
  mode: DemoMode
  progress: number
  speed: number
  loop: boolean
  /** Step Through index. */
  step: number
  stepCount: number
  /** Step Through "Play All" is running. */
  stepPlaying: boolean
  /** Incremented on every reset; the stage remounts the demo with this key. */
  resetKey: number
  markers: Marker[]
  totalDuration: number
  /** A timeline is registered and the pattern allows scrubbing. */
  seekable: boolean
  /** The demo module is mounted and the script can run. */
  ready: boolean
  error: string | null
}

export interface StageBinding<C extends PatternConfig = PatternConfig> {
  root: HTMLElement
  script: ScriptFactory<C>
  context: ScriptContext<C>
  /** The demo's texts in the application language, for captions, notices and chapter marks. */
  translate?: (text: string) => string
  stepCount: number
  getSettings: () => StageSettings
  getApi: () => DemoApi
  getTimeline: () => DemoTimeline | null
}

const builder = new ScriptBuilder()

/** How long a configuration has to rest before a run that no longer fits it starts afresh. */
const RESTART_DELAY = 350

/**
 * The DemoController (spec §23). One instance per demonstration stage. It owns the stage clock
 * (speed, pause) and the overlay, runs automatic scripts with cancellation, and exposes a
 * subscribable snapshot for the playback controls.
 *
 * Robustness rules:
 *  - Every run gets its own AbortController; starting, resetting, switching mode or unmounting
 *    aborts the previous run before anything else happens.
 *  - Reset remounts the demonstration (new resetKey), guaranteeing a clean state.
 *  - A play request issued before the demonstration is mounted is deferred until attach().
 */
export class DemoController {
  readonly clock = new DemoClock()
  readonly overlay = new OverlayStore()
  readonly supportsSeek: boolean
  private snapshot: ControllerSnapshot
  private listeners = new Set<() => void>()
  private binding: StageBinding | null = null
  private pointer: PointerSimulator | null = null
  private run: AbortController | null = null
  private pendingPlay = false
  private seekPosition: number | null = null
  /** The script that is running, as text; null while none runs (or a timeline, which follows its configuration anyway). */
  private outline: string | null = null
  /** The configuration has changed so that it asks for another script than the running one. */
  private outdated = false
  private restart: ReturnType<typeof setTimeout> | undefined

  constructor(options: { mode?: DemoMode; speed?: number; loop?: boolean; supportsSeek?: boolean } = {}) {
    this.supportsSeek = options.supportsSeek ?? false
    this.clock.setSpeed(options.speed ?? 1)
    this.snapshot = {
      status: 'idle',
      mode: options.mode ?? 'automatic',
      progress: 0,
      speed: this.clock.speed,
      loop: options.loop ?? false,
      step: 0,
      stepCount: 0,
      stepPlaying: false,
      resetKey: 0,
      markers: [],
      totalDuration: 0,
      seekable: false,
      ready: false,
      error: null,
    }
  }

  /* ——— external store ——— */

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getSnapshot = () => this.snapshot

  private set(patch: Partial<ControllerSnapshot>) {
    let changed = false
    for (const key of Object.keys(patch) as Array<keyof ControllerSnapshot>) {
      if (this.snapshot[key] !== patch[key]) {
        changed = true
        break
      }
    }
    if (!changed) return
    this.snapshot = { ...this.snapshot, ...patch }
    for (const listener of Array.from(this.listeners)) listener()
  }

  /* ——— stage binding ——— */

  attach(binding: StageBinding) {
    this.binding = binding
    this.pointer = new PointerSimulator(binding.root, this.overlay)
    const markers = this.computeMarkers(binding)
    this.set({
      ready: true,
      stepCount: binding.stepCount,
      markers: markers.markers,
      totalDuration: markers.total,
      seekable: this.supportsSeek && !!binding.getTimeline(),
      error: null,
    })
    if (this.pendingPlay) {
      this.pendingPlay = false
      void this.start()
    }
  }

  detach(root: HTMLElement) {
    if (this.binding?.root !== root) return
    this.abortRun()
    this.pointer?.cancel()
    this.overlay.clear()
    this.binding = null
    this.pointer = null
    // The controller can outlive its stage (Compare shows another pattern in the same place): what was playing is
    // over, and the next stage starts at rest.
    this.seekPosition = null
    this.clock.setPaused(false)
    this.set({ ready: false, status: 'idle', stepPlaying: false, progress: 0 })
  }

  /**
   * Follows a change of the configuration. What the script does not depend on is seen live. A run keeps the script
   * it started with, though: when the new configuration asks for another one, it would press what is no longer
   * there and say what is no longer true. It then starts afresh, once the change has come to rest (a slider changes
   * many times a second); a paused one does so when it is resumed.
   */
  refreshScript(context: ScriptContext) {
    if (!this.binding) return
    this.binding = { ...this.binding, context }
    const { markers, total, outline } = this.computeMarkers(this.binding)
    this.set({ markers, totalDuration: total })
    clearTimeout(this.restart)
    this.outdated = this.outline !== null && this.outline !== outline
    if (!this.outdated) return
    this.restart = setTimeout(() => {
      if (this.outdated && this.snapshot.status === 'playing') this.replay()
    }, RESTART_DELAY)
  }

  /** Called by the stage when a timeline registers after attach. */
  timelineChanged() {
    this.set({ seekable: this.supportsSeek && !!this.binding?.getTimeline() })
  }

  setError(error: string | null) {
    this.abortRun()
    this.set({ error, status: 'idle' })
  }

  /* ——— public controls ——— */

  play() {
    const { status, mode } = this.snapshot
    if (mode === 'step') {
      void this.playSteps()
      return
    }
    if (mode === 'manual') {
      // Taking back control from the user: start from a clean state.
      this.replay()
      return
    }
    if (status === 'paused' && this.run) {
      this.resume()
      return
    }
    if (status === 'paused' && this.seekPosition !== null) {
      void this.start(this.seekPosition)
      return
    }
    if (status === 'finished' || status === 'playing' || this.snapshot.progress > 0) {
      this.replay()
      return
    }
    if (!this.binding) {
      this.pendingPlay = true
      return
    }
    void this.start()
  }

  pause() {
    if (this.snapshot.status !== 'playing' && !this.snapshot.stepPlaying) return
    this.clock.setPaused(true)
    this.set({ status: 'paused' })
  }

  resume() {
    if (this.snapshot.status !== 'paused') return
    if (this.seekPosition !== null && !this.run) {
      void this.start(this.seekPosition)
      return
    }
    if (this.outdated) {
      this.replay()
      return
    }
    this.clock.setPaused(false)
    this.set({ status: this.snapshot.stepPlaying ? 'idle' : 'playing' })
  }

  togglePlay() {
    const { status, stepPlaying } = this.snapshot
    if (status === 'paused') this.resume()
    else if (status === 'playing' || stepPlaying) this.pause()
    else this.play()
  }

  replay() {
    this.reset()
    if (this.snapshot.mode === 'manual' || this.snapshot.mode === 'step') this.set({ mode: 'automatic' })
    this.pendingPlay = true
  }

  /** Stops playback and restores the demonstration's initial state. */
  reset() {
    this.abortRun()
    this.pendingPlay = false
    this.seekPosition = null
    this.pointer?.cancel()
    this.overlay.clear()
    // Only this demo's captures: another stage may be playing at the same time.
    if (this.binding) releaseSimulatedCapture(this.binding.root)
    this.clock.setPaused(false)
    this.binding = null
    this.pointer = null
    this.set({
      status: 'idle',
      progress: 0,
      stepPlaying: false,
      error: null,
      ready: false,
      resetKey: this.snapshot.resetKey + 1,
    })
  }

  /** Stops playback but keeps the current visual state. */
  stop() {
    this.abortRun()
    this.pendingPlay = false
    this.pointer?.cancel()
    this.pointer?.hide()
    this.overlay.clear()
    this.clock.setPaused(false)
    this.set({ status: 'idle', stepPlaying: false })
  }

  setSpeed(speed: number) {
    this.clock.setSpeed(speed)
    this.set({ speed: this.clock.speed })
  }

  setLoop(loop: boolean) {
    this.set({ loop })
  }

  setMode(mode: DemoMode) {
    if (mode === this.snapshot.mode) return
    this.reset()
    this.set({ mode, step: 0 })
  }

  /** Shows a step. Whoever chooses one has taken over: steps that follow each other by themselves stop there. */
  setStep(step: number) {
    const count = this.snapshot.stepCount
    if (count === 0) return
    const next = Math.max(0, Math.min(count - 1, step))
    if (this.snapshot.mode !== 'step') this.setMode('step')
    this.abortRun()
    this.clock.setPaused(false)
    this.set({ step: next, stepPlaying: false, status: 'idle' })
  }

  nextStep() {
    this.setStep(this.snapshot.step + 1)
  }

  previousStep() {
    this.setStep(this.snapshot.step - 1)
  }

  restartSteps() {
    this.abortRun()
    this.clock.setPaused(false)
    this.set({ stepPlaying: false, status: 'idle', step: 0 })
  }

  /** Scrubs a time-based demonstration (only when a timeline is registered). */
  seek(progress: number) {
    const timeline = this.binding?.getTimeline()
    if (!this.supportsSeek || !timeline) return
    const p = Math.max(0, Math.min(1, progress))
    this.abortRun()
    this.pointer?.hide()
    this.overlay.clear()
    this.clock.setPaused(false)
    this.seekPosition = p
    timeline.render(p)
    this.set({ progress: p, status: p >= 1 ? 'finished' : 'paused', mode: 'automatic' })
  }

  /**
   * Stops all activity (owner unmounted). Deliberately reversible: React StrictMode remounts
   * components, and a re-attached stage must keep working.
   */
  dispose() {
    this.abortRun()
    this.pendingPlay = false
    this.pointer?.cancel()
    this.overlay.clear()
    this.clock.dispose()
  }

  /* ——— internals ——— */

  private abortRun() {
    clearTimeout(this.restart)
    this.outdated = false
    this.outline = null
    if (this.run) {
      this.run.abort()
      this.run = null
    }
  }

  private computeMarkers(binding: StageBinding) {
    let steps: ScriptStep[] = []
    try {
      steps = flattenScript(binding.script(binding.translate ? new ScriptBuilder(binding.translate) : builder, binding.context))
    } catch {
      steps = []
    }
    const total = steps.reduce((sum, s) => sum + s.duration, 0)
    const markers: Marker[] = []
    let elapsed = 0
    for (const s of steps) {
      if (s.label && total > 0) markers.push({ at: elapsed / total, label: s.label })
      elapsed += s.duration
    }
    return { total, markers, outline: scriptOutline(steps) }
  }

  private createRuntime(binding: StageBinding, signal: AbortSignal): ScriptRuntime {
    const clock = this.clock
    const root = binding.root
    const pointer = this.pointer ?? new PointerSimulator(root, this.overlay)
    this.pointer = pointer
    const resolveElement = (target: Target): Element | null => resolveTargetElement(root, target)
    return {
      root,
      clock,
      signal,
      pointer,
      overlay: this.overlay,
      // Asked each time: captions, notices and click indicators can be switched in the middle of a run.
      get settings() {
        return binding.getSettings()
      },
      api: binding.getApi(),
      timeline: binding.getTimeline(),
      sleep: (ms) => clock.sleep(ms, signal),
      animate: (duration, onFrame, easing = (t) => t) =>
        new Promise<void>((resolve, reject) => {
          if (signal.aborted) {
            reject(new DOMException('Cancelled', 'AbortError'))
            return
          }
          const start = clock.time
          onFrame(easing(0))
          if (duration <= 0) {
            onFrame(easing(1))
            resolve()
            return
          }
          let unsubscribe = () => {}
          const onAbort = () => {
            unsubscribe()
            reject(new DOMException('Cancelled', 'AbortError'))
          }
          unsubscribe = clock.subscribe(() => {
            const t = Math.min(1, (clock.time - start) / duration)
            onFrame(easing(t))
            if (t >= 1) {
              unsubscribe()
              signal.removeEventListener('abort', onAbort)
              resolve()
            }
          })
          signal.addEventListener('abort', onAbort, { once: true })
        }),
      resolve: (target) => resolveTargetPoint(root, target),
      resolveElement,
      throwIfAborted: () => {
        if (signal.aborted) throw new DOMException('Cancelled', 'AbortError')
      },
    }
  }

  private async start(fromSeek?: number) {
    const binding = this.binding
    if (!binding) {
      this.pendingPlay = true
      return
    }
    this.abortRun()
    const run = new AbortController()
    this.run = run
    const signal = run.signal
    this.clock.setPaused(false)
    this.seekPosition = null
    // Scripts may focus inputs inside the demo; give focus back when the run ends so keyboard
    // shortcuts (Space, R…) keep working afterwards.
    const focusBefore = typeof document !== 'undefined' ? document.activeElement : null
    const focusOrigin = focusBefore instanceof HTMLElement && !binding.root.contains(focusBefore) ? focusBefore : null

    let steps: ScriptStep[]
    const timeline = binding.getTimeline()
    if (fromSeek !== undefined && timeline) {
      steps = [builder.timeline({ duration: timeline.duration * (1 - fromSeek), from: fromSeek, to: 1 })]
    } else {
      try {
        steps = flattenScript(binding.script(binding.translate ? new ScriptBuilder(binding.translate) : builder, binding.context))
        this.outline = scriptOutline(steps)
      } catch (error) {
        this.set({ error: error instanceof Error ? error.message : String(error), status: 'idle' })
        return
      }
    }
    const total = steps.reduce((sum, s) => sum + s.duration, 0) || 1
    const offset = fromSeek ?? 0
    const runtime = this.createRuntime(binding, signal)
    let completed = 0
    let stepStart = this.clock.time
    let currentDuration = 0
    const unsubscribeProgress = this.clock.subscribe(() => {
      if (signal.aborted) return
      const within = Math.min(currentDuration, this.clock.time - stepStart)
      const p = offset + (1 - offset) * ((completed + within) / total)
      if (Math.abs(p - this.snapshot.progress) > 0.002) this.set({ progress: Math.min(1, p) })
    })
    this.set({ status: 'playing', progress: offset, error: null })

    try {
      for (const s of steps) {
        if (signal.aborted) return
        stepStart = this.clock.time
        currentDuration = s.duration
        await s.run(runtime)
        completed += s.duration
      }
      if (signal.aborted) return
      this.set({ progress: 1 })
      await this.clock.sleep(450, signal)
      this.pointer?.hide()
      this.overlay.clear()
      this.set({ status: 'finished' })
      if (this.snapshot.loop) {
        await this.clock.sleep(700, signal)
        if (signal.aborted) return
        this.replay()
      }
    } catch (error) {
      // A run that was ended can still stumble over what is gone by then: that says nothing about the run that followed.
      if (isAbortError(error) || signal.aborted) return
      console.error('[demo] script failed', error)
      // Steps that ran beside the failed one end with it, and nothing of the simulated input stays on the stage.
      run.abort()
      this.pointer?.cancel()
      this.pointer?.hide()
      this.overlay.clear()
      this.set({ status: 'idle', progress: 0, error: error instanceof Error ? error.message : String(error) })
    } finally {
      unsubscribeProgress()
      if (this.run === run) {
        this.run = null
        this.outline = null
        this.outdated = false
      }
      returnFocus(binding.root, focusOrigin)
    }
  }

  private async playSteps() {
    const count = this.snapshot.stepCount
    if (count === 0) return
    this.abortRun()
    const run = new AbortController()
    this.run = run
    this.clock.setPaused(false)
    const startAt = this.snapshot.step >= count - 1 ? 0 : this.snapshot.step
    this.set({ stepPlaying: true, status: 'idle', step: startAt })
    try {
      for (let i = startAt; i < count; i++) {
        this.set({ step: i })
        await this.clock.sleep(1900, run.signal)
      }
    } catch (error) {
      if (!isAbortError(error)) console.error(error)
    } finally {
      if (this.run === run) {
        this.run = null
        this.set({ stepPlaying: false, status: 'idle' })
      }
    }
  }
}

/* ——— target resolution ——— */

export function resolveTargetElement(root: HTMLElement, target: Target): Element | null {
  if (typeof target === 'string') return root.querySelector(target)
  if (typeof target === 'function') {
    const result = target(root)
    return result instanceof Element ? result : null
  }
  if ('selector' in target) {
    if (target.index !== undefined) return root.querySelectorAll(target.selector)[target.index] ?? null
    return root.querySelector(target.selector)
  }
  return null
}

/**
 * Where a target lies, relative to the top-left corner of the demo root (screen pixels). Positions are kept in the
 * demo's own space: a place measured before the page scrolls is still the same place afterwards.
 *
 * Pixel values written in a script (`offset`, `point`) are layout pixels, the unit the demo itself is written in:
 * on a stage that is shown scaled they are converted, so a script means the same place at every scale.
 */
export function resolveTargetPoint(root: HTMLElement, target: Target): Point | null {
  const rootRect = root.getBoundingClientRect()
  const scale = screenScale(root)
  const within = (element: Element | null, ax = 0.5, ay = 0.5): Point | null => {
    if (!element) return null
    const rect = element.getBoundingClientRect()
    return { x: rect.left - rootRect.left + rect.width * ax, y: rect.top - rootRect.top + rect.height * ay }
  }
  if (typeof target === 'string') return within(root.querySelector(target))
  if (typeof target === 'function') {
    const result = target(root)
    if (!result) return null
    return result instanceof Element ? within(result) : { x: result.x, y: result.y }
  }
  if ('point' in target) return { x: target.point.x * scale, y: target.point.y * scale }
  if ('at' in target) {
    const [fx, fy] = target.at
    const [ox, oy] = target.offset ?? [0, 0]
    return { x: rootRect.width * fx + ox * scale, y: rootRect.height * fy + oy * scale }
  }
  const [ax, ay] = target.anchor ?? [0.5, 0.5]
  const [ox, oy] = target.offset ?? [0, 0]
  const point = within(resolveTargetElement(root, target), ax, ay)
  return point && { x: point.x + ox * scale, y: point.y + oy * scale }
}
