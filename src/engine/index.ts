/**
 * Public API of the demonstration engine for pattern authors.
 * Import from '@/engine' inside src/patterns/<slug>/demo.tsx.
 */
export {
  useDemoClock,
  useDemoTimers,
  useDemoFrame,
  useTween,
  useSprings,
  useDemoApi,
  useDemoTimeline,
  useReducedMotionAlternative,
  useIsAutomatic,
  useLatest,
  capturePointer,
  releasePointer,
  isSimulatedPointer,
} from './react/hooks'
export type { SpringControls, DemoTimers } from './react/hooks'
export { captureLayout, layoutBox, layoutPoint, screenScale } from './animation/flip'
export type { FlipOptions, LayoutBox } from './animation/flip'
export { stepSpring, solveSpring, settlingTime, overshoot, dampingRatio, scaleSpring, DEFAULT_SPRING } from './animation/spring'
export { rubberBand, rubberBandInverse } from './animation/rubber-band'
export type { SpringConfig, SpringState } from './animation/spring'
export { cubicBezier, parseCssEasing, steps, PENNER, EASING_PRESETS, CSS_EASING_OPTIONS, toLinearCss } from './animation/easing'
export type { EasingFn, EasingPreset } from './animation/easing'
export type { ScriptFactory, ScriptItem, Target, DemoApi, ScriptContext } from './script/types'
export { ScriptBuilder } from './script/builder'
export { focusWithin, showsFocus } from './pointer-simulation/simulator'
