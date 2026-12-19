import { definePattern } from '@/registry/types'

export type DelayedSpinnerConfig = {
  delay: number
  minDisplay: number
}

export const defaults: DelayedSpinnerConfig = {
  delay: 400,
  minDisplay: 600,
}

export default definePattern<DelayedSpinnerConfig>({
  id: 'delayed-spinner',
  slug: 'delayed-spinner',
  number: 77,
  name: 'Delayed Loading Indicator',
  nameStatus: 'descriptive',
  aliases: ['Delayed Spinner', 'Spinner Delay', 'Minimum Spinner Duration', 'Debounced Loading Indicator'],
  shortDescription: 'Show a spinner only after a delay and keep it for a minimum time, so fast responses never flicker.',
  description:
    'The indicator appears only if a request is still pending after a threshold, and once visible it stays for a minimum duration. Fast responses show no indicator at all; slow ones get a steady one. A timeline visualises request duration, threshold and minimum display window.',
  categories: ['loading-states', 'feedback-status'],
  tags: ['spinner', 'loading', 'delay', 'flicker', 'threshold', 'minimum duration', 'perceived performance', 'useTransition'],
  searchKeywords: ['spinner flashes for fast requests', 'avoid loading flicker', 'show spinner after delay', 'minimum loading time', 'prevent spinner blink', 'loading indicator threshold'],
  classification: {
    types: ['loading-pattern', 'feedback-pattern'],
    triggers: ['data-update', 'click'],
    motion: ['opacity', 'rotation'],
    platforms: ['cross-platform'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Two timers and one boolean per request; the spinner rotates only while it is visible.',
  },
  interactionLabel: 'State Transition',
  trigger: 'An asynchronous request whose duration is unknown',
  difficulty: 'intermediate',
  techniques: ['Delay timer', 'Minimum display time', 'Timer cancellation', 'Reserved space', 'useTransition integration'],
  cssProperties: ['opacity', 'animation-delay'],
  jsApis: ['setTimeout()', 'useTransition', 'performance.now()'],
  parameters: [
    { key: 'delay', label: 'Delay Threshold', type: 'number', min: 0, max: 1000, step: 50, unit: 'ms', urlKey: 'delay', description: 'How long a request may run before the indicator appears.' },
    { key: 'minDisplay', label: 'Minimum Display', type: 'number', min: 0, max: 1500, step: 50, unit: 'ms', urlKey: 'min', description: 'How long the indicator stays once it has appeared.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'eager', name: 'Eager', description: 'Feedback sooner, shorter hold.', values: { delay: 150, minDisplay: 400 } },
    { id: 'patient', name: 'Patient', description: 'Only clearly slow requests show it.', values: { delay: 800, minDisplay: 800 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: true, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Immediate spinner',
    enhancedLabel: 'Delayed with minimum',
    description: 'The baseline shows a spinner as soon as a request starts and flashes for fast responses; the enhanced version waits for the threshold and then avoids flicker.',
  },
  instruction: 'Run the fast, medium and slow requests and watch the timeline.',
  relatedPatterns: [
    { slug: 'doherty-threshold', reason: 'Explains why feedback within a few hundred milliseconds matters.' },
    { slug: 'skeleton-to-content', reason: 'A skeleton is the usual alternative for slower, structured loads.' },
    { slug: 'button-to-progress', reason: 'Another way to show that a request is running.' },
    { slug: 'optimistic-ui', reason: 'Removes the wait entirely for likely-to-succeed actions.' },
    { slug: 'progressive-image', reason: 'Loading feedback for images that arrive at different speeds.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
