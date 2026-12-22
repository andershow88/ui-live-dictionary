import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { stepSpring } from '../animation/spring'
import type { SpringConfig, SpringState } from '../animation/spring'
import { releaseSimulatedCapture, setSimulatedCapture, SIMULATED_POINTER_IDS } from '../pointer-simulation/simulator'
import type { DemoApi, DemoTimeline } from '../script/types'
import { useDemoRuntime } from './context'

/**
 * Hooks for demonstration components. Rules for demo authors:
 *  - Never call setTimeout/setInterval/requestAnimationFrame directly: use these hooks so that
 *    Pause, Playback Speed, Reset and unmounting work automatically.
 *  - CSS transitions and Web Animations inside the demo are synchronised with speed and pause by
 *    the stage — write durations at their real (1×) values.
 */

/** Keeps the latest callback in a ref so effects do not resubscribe on every render. */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useLayoutEffect(() => {
    ref.current = value
  })
  return ref
}

export function useDemoClock() {
  return useDemoRuntime().clock
}

/** True when the stage asks for the reduced-motion alternative. */
export function useReducedMotionAlternative() {
  return useDemoRuntime().reducedMotion
}

/** True while the automatic demonstration is playing. */
export function useIsAutomatic() {
  return useDemoRuntime().automatic
}

export interface DemoTimers {
  /** Runs `fn` after `ms` of demo time. Returns a cancel function. */
  after: (ms: number, fn: () => void) => () => void
  /** Runs `fn` every `ms` of demo time. Returns a cancel function. */
  every: (ms: number, fn: () => void) => () => void
  /** Cancels every pending timer created by this hook. */
  clearAll: () => void
}

/** Clock-aware replacement for setTimeout/setInterval. All timers are cancelled on unmount. */
export function useDemoTimers(): DemoTimers {
  const clock = useDemoClock()
  const cancels = useRef(new Set<() => void>())

  useEffect(() => {
    const set = cancels.current
    return () => {
      for (const cancel of Array.from(set)) cancel()
      set.clear()
    }
  }, [])

  return useMemo<DemoTimers>(() => {
    const after = (ms: number, fn: () => void) => {
      const due = clock.time + ms
      let unsubscribe = () => {}
      const cancel = () => {
        unsubscribe()
        cancels.current.delete(cancel)
      }
      unsubscribe = clock.subscribe(() => {
        if (clock.time >= due) {
          cancel()
          fn()
        }
      })
      cancels.current.add(cancel)
      return cancel
    }
    const every = (interval: number, fn: () => void) => {
      // Without a length of time between two calls the loop below would never end.
      const ms = Math.max(1, interval)
      let next = clock.time + ms
      let unsubscribe = () => {}
      const cancel = () => {
        unsubscribe()
        cancels.current.delete(cancel)
      }
      unsubscribe = clock.subscribe(() => {
        while (clock.time >= next) {
          next += ms
          fn()
        }
      })
      cancels.current.add(cancel)
      return cancel
    }
    const clearAll = () => {
      for (const cancel of Array.from(cancels.current)) cancel()
      cancels.current.clear()
    }
    return { after, every, clearAll }
  }, [clock])
}

/**
 * Runs `callback(dt, time)` every frame while `active` is true (dt and time in demo ms).
 * Inactive frames cost nothing — the global loop stops when no one is subscribed.
 */
export function useDemoFrame(callback: (dt: number, time: number) => void, active = true) {
  const clock = useDemoClock()
  const latest = useLatest(callback)
  useEffect(() => {
    if (!active) return
    return clock.subscribe((dt, time) => latest.current(dt, time))
  }, [active, clock, latest])
}

/**
 * Animates a value from `from` to `to` over `duration` ms of demo time.
 * Returns a promise and a cancel function; cancelled automatically on unmount.
 */
export function useTween() {
  const clock = useDemoClock()
  const active = useRef(new Set<() => void>())
  useEffect(() => {
    const set = active.current
    return () => {
      for (const cancel of Array.from(set)) cancel()
      set.clear()
    }
  }, [])
  return useCallback(
    (options: { from: number; to: number; duration: number; easing?: (t: number) => number; onUpdate: (value: number) => void }) => {
      const { from, to, duration, easing = (t) => t, onUpdate } = options
      let cancel = () => {}
      const promise = new Promise<boolean>((resolve) => {
        const start = clock.time
        onUpdate(from)
        let unsubscribe = () => {}
        cancel = () => {
          unsubscribe()
          active.current.delete(cancel)
          resolve(false)
        }
        active.current.add(cancel)
        unsubscribe = clock.subscribe(() => {
          const t = duration <= 0 ? 1 : Math.min(1, (clock.time - start) / duration)
          onUpdate(from + (to - from) * easing(t))
          if (t >= 1) {
            unsubscribe()
            active.current.delete(cancel)
            resolve(true)
          }
        })
      })
      return { promise, cancel: () => cancel() }
    },
    [clock],
  )
}

export interface SpringControls<K extends string> {
  /** Animates towards new targets (optionally with a one-off velocity). */
  set: (targets: Partial<Record<K, number>>, velocity?: Partial<Record<K, number>>) => void
  /** Jumps immediately to values without animation. */
  jump: (values: Partial<Record<K, number>>) => void
  /** Current values. */
  get: () => Record<K, number>
  /** Current velocities (units per second). */
  velocity: () => Record<K, number>
  isAnimating: () => boolean
}

/**
 * Spring-driven values (one spring per key) that write to the DOM through `apply` without
 * re-rendering React. The frame subscription exists only while a spring is moving.
 *
 *   const spring = useSprings({ x: 0, y: 0 }, { stiffness, damping, mass }, ({ x, y }) => {
 *     ref.current!.style.transform = `translate(${x}px, ${y}px)`
 *   })
 *   spring.set({ x: 12, y: -4 })
 */
export function useSprings<K extends string>(
  initial: Record<K, number>,
  config: SpringConfig,
  apply: (values: Record<K, number>) => void,
): SpringControls<K> {
  const clock = useDemoClock()
  const configRef = useLatest(config)
  const applyRef = useLatest(apply)
  const state = useRef<{ springs: Record<string, SpringState>; targets: Record<string, number> } | null>(null)
  if (state.current === null) {
    const springs: Record<string, SpringState> = {}
    const targets: Record<string, number> = {}
    for (const key of Object.keys(initial)) {
      springs[key] = { x: initial[key as K], v: 0 }
      targets[key] = initial[key as K]
    }
    state.current = { springs, targets }
  }
  const unsubscribe = useRef<(() => void) | null>(null)

  const snapshot = useCallback(() => {
    const out = {} as Record<K, number>
    for (const key of Object.keys(state.current!.springs)) out[key as K] = state.current!.springs[key].x
    return out
  }, [])

  const ensureRunning = useCallback(() => {
    if (unsubscribe.current) return
    unsubscribe.current = clock.subscribe((dt) => {
      const s = state.current!
      let allAtRest = true
      for (const key of Object.keys(s.springs)) {
        const atRest = stepSpring(s.springs[key], s.targets[key], configRef.current, dt)
        if (!atRest) allAtRest = false
      }
      applyRef.current(snapshot())
      if (allAtRest) {
        unsubscribe.current?.()
        unsubscribe.current = null
      }
    })
  }, [applyRef, clock, configRef, snapshot])

  useEffect(
    () => () => {
      unsubscribe.current?.()
      unsubscribe.current = null
    },
    [],
  )

  return useMemo<SpringControls<K>>(
    () => ({
      set: (targets, velocity) => {
        const s = state.current!
        for (const key of Object.keys(targets)) {
          const value = targets[key as K]
          if (value === undefined || !(key in s.springs)) continue
          s.targets[key] = value
          const v = velocity?.[key as K]
          if (v !== undefined) s.springs[key].v = v
        }
        ensureRunning()
      },
      jump: (values) => {
        const s = state.current!
        for (const key of Object.keys(values)) {
          const value = values[key as K]
          if (value === undefined || !(key in s.springs)) continue
          s.springs[key] = { x: value, v: 0 }
          s.targets[key] = value
        }
        applyRef.current(snapshot())
      },
      get: snapshot,
      velocity: () => {
        const out = {} as Record<K, number>
        for (const key of Object.keys(state.current!.springs)) out[key as K] = state.current!.springs[key].v
        return out
      },
      isAnimating: () => unsubscribe.current !== null,
    }),
    [applyRef, ensureRunning, snapshot],
  )
}

/** Exposes imperative functions to the automatic script (`b.call(({ api }) => api.next())`). */
export function useDemoApi(api: DemoApi) {
  const runtime = useDemoRuntime()
  const latest = useLatest(api)
  useLayoutEffect(() => {
    const proxy: DemoApi = new Proxy({} as DemoApi, {
      get: (_target, property: string) => latest.current[property],
      has: (_target, property: string) => property in latest.current,
      ownKeys: () => Reflect.ownKeys(latest.current),
      getOwnPropertyDescriptor: (_target, property) => ({ enumerable: true, configurable: true, value: latest.current[property as string] }),
    })
    return runtime.registerApi(proxy)
  }, [latest, runtime])
}

/**
 * Registers a time-based rendering function. Demonstrations that are a pure function of time
 * (stroke drawing, scramble, reveals…) become scrubbable when their pattern sets supports.seek.
 */
export function useDemoTimeline(duration: number, render: (progress: number) => void) {
  const runtime = useDemoRuntime()
  const latest = useLatest(render)
  useLayoutEffect(() => {
    const timeline: DemoTimeline = { duration, render: (p) => latest.current(p) }
    return runtime.registerTimeline(timeline)
  }, [duration, latest, runtime])
}

/**
 * Pointer capture that also works for the simulated pointer. Use in onPointerDown handlers
 * instead of calling element.setPointerCapture directly.
 */
export function capturePointer(event: ReactPointerEvent<Element> | PointerEvent) {
  const element = event.currentTarget as Element | null
  if (!element) return
  if (isSimulatedPointer(event)) {
    setSimulatedCapture(element, event.pointerId)
    return
  }
  try {
    element.setPointerCapture(event.pointerId)
  } catch {
    /* The pointer is no longer active — nothing to capture. */
  }
}

export function releasePointer(event: ReactPointerEvent<Element> | PointerEvent) {
  const element = event.currentTarget as Element | null
  if (isSimulatedPointer(event)) {
    if (element) releaseSimulatedCapture(element, event.pointerId)
    return
  }
  try {
    if (element?.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
  } catch {
    /* ignore */
  }
}

export function isSimulatedPointer(event: { pointerId: number }) {
  return event.pointerId === SIMULATED_POINTER_IDS.mouse || event.pointerId === SIMULATED_POINTER_IDS.touch
}
