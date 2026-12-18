import { createContext, useContext } from 'react'
import type { DemoClock } from '../clock'
import type { DemoController } from '../playback/controller'
import type { DemoApi, DemoTimeline } from '../script/types'

export interface DemoRuntime {
  clock: DemoClock
  controller: DemoController
  /** Show the reduced-motion alternative of the demonstration. */
  reducedMotion: boolean
  /** True while the automatic demonstration is running (the shield blocks the real pointer). */
  automatic: boolean
  registerApi: (api: DemoApi) => () => void
  registerTimeline: (timeline: DemoTimeline) => () => void
}

export const DemoRuntimeContext = createContext<DemoRuntime | null>(null)

export function useDemoRuntime(): DemoRuntime {
  const runtime = useContext(DemoRuntimeContext)
  if (!runtime) throw new Error('Demo hooks must be used inside a DemoStage.')
  return runtime
}
