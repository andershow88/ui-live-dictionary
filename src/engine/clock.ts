/**
 * Frame loop + demo clocks.
 *
 * One global requestAnimationFrame loop serves every subscriber and stops entirely when nobody is
 * subscribed, so idle demonstrations cost nothing (spec §24: no unnecessary continuous loops).
 *
 * Each demonstration stage owns a DemoClock. Its time advances by real frame time × speed and
 * stands still while paused. Scripts, timers, tweens and springs inside a demo all read this
 * clock, which is what makes Pause, Resume and Playback Speed apply uniformly.
 */

type FrameSubscriber = (realDt: number, timestamp: number) => void

const subscribers = new Set<FrameSubscriber>()
let rafId = 0
let lastTimestamp = 0

function tick(timestamp: number) {
  const realDt = lastTimestamp === 0 ? 16.67 : Math.min(64, timestamp - lastTimestamp)
  lastTimestamp = timestamp
  for (const subscriber of Array.from(subscribers)) {
    try {
      subscriber(realDt, timestamp)
    } catch (error) {
      console.error('[frame-loop] subscriber failed', error)
      subscribers.delete(subscriber)
    }
  }
  if (subscribers.size > 0) {
    rafId = requestAnimationFrame(tick)
  } else {
    rafId = 0
    lastTimestamp = 0
  }
}

export function subscribeFrame(subscriber: FrameSubscriber): () => void {
  subscribers.add(subscriber)
  if (rafId === 0 && typeof requestAnimationFrame === 'function') {
    lastTimestamp = 0
    rafId = requestAnimationFrame(tick)
  }
  return () => {
    subscribers.delete(subscriber)
  }
}

/** Number of active frame subscribers (used by tests to assert that idle demos stop their loops). */
export function activeFrameSubscribers(): number {
  return subscribers.size
}

export type ClockSubscriber = (dt: number, time: number) => void

export class DemoClock {
  /** Engine time in milliseconds (scaled by speed, frozen while paused). */
  time = 0
  private _speed = 1
  private _paused = false
  private listeners = new Set<ClockSubscriber>()
  private unsubscribeFrame: (() => void) | null = null
  private stateListeners = new Set<() => void>()

  get speed() {
    return this._speed
  }

  get paused() {
    return this._paused
  }

  setSpeed(speed: number) {
    const next = Math.min(4, Math.max(0.1, speed))
    if (next === this._speed) return
    this._speed = next
    this.emitState()
  }

  setPaused(paused: boolean) {
    if (paused === this._paused) return
    this._paused = paused
    this.emitState()
  }

  /** Converts a design duration to the real duration at the current speed (for CSS durations). */
  scale(ms: number) {
    return ms / this._speed
  }

  subscribe(listener: ClockSubscriber): () => void {
    this.listeners.add(listener)
    this.ensureRunning()
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0) this.stop()
    }
  }

  /** Listen for speed/pause changes. */
  onStateChange(listener: () => void): () => void {
    this.stateListeners.add(listener)
    return () => {
      this.stateListeners.delete(listener)
    }
  }

  /** Resolves after `ms` of engine time; rejects with AbortError if the signal aborts. */
  sleep(ms: number, signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(abortError())
        return
      }
      if (ms <= 0) {
        resolve()
        return
      }
      const due = this.time + ms
      let unsubscribe = () => {}
      const onAbort = () => {
        unsubscribe()
        reject(abortError())
      }
      unsubscribe = this.subscribe(() => {
        if (this.time >= due) {
          unsubscribe()
          signal?.removeEventListener('abort', onAbort)
          resolve()
        }
      })
      signal?.addEventListener('abort', onAbort, { once: true })
    })
  }

  dispose() {
    this.listeners.clear()
    this.stateListeners.clear()
    this.stop()
  }

  private emitState() {
    for (const listener of Array.from(this.stateListeners)) listener()
  }

  private ensureRunning() {
    if (this.unsubscribeFrame) return
    this.unsubscribeFrame = subscribeFrame((realDt) => {
      if (this._paused) return
      const dt = realDt * this._speed
      this.time += dt
      for (const listener of Array.from(this.listeners)) listener(dt, this.time)
    })
  }

  private stop() {
    this.unsubscribeFrame?.()
    this.unsubscribeFrame = null
  }
}

export function abortError() {
  return new DOMException('The demonstration was cancelled.', 'AbortError')
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
