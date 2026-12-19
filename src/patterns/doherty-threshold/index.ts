import { definePattern } from '@/registry/types'

export type DohertyConfig = {
  responseTime: string
  feedback: string
}

export const defaults: DohertyConfig = {
  responseTime: '400',
  feedback: 'skeleton',
}

export default definePattern<DohertyConfig>({
  id: 'doherty-threshold',
  slug: 'doherty-threshold',
  number: 38,
  name: 'Doherty Threshold',
  nameStatus: 'scientific',
  originalName: 'Doherty threshold',
  aliases: ['Doherty threshold', 'Doherty Threshold', 'Doherty Thadani', '400 ms rule', 'Response time threshold', 'Economic value of rapid response time'],
  shortDescription: 'Feel the same action at 50 ms to 3 s, with and without feedback while you wait.',
  description:
    'Doherty and Thadani (1982) reported that productivity in interactive computing rose markedly as system response times fell, with the often-quoted figure of about 400 ms. This experiment lets you run the same action with simulated response times from 50 ms to 3 s and six feedback strategies. The 400 ms figure is a historical reference point, not a universal guarantee or a hard boundary.',
  categories: ['ux-principles', 'loading-states', 'feedback-status'],
  tags: ['doherty', 'response time', 'latency', 'feedback', 'loading', 'skeleton', 'optimistic ui', 'spinner', 'progress', 'perceived performance'],
  searchKeywords: [
    'Doherty',
    'doherty threshold',
    'response time',
    '400ms',
    '400 ms',
    'latency perception',
    'perceived performance',
    'how fast should an interface respond',
    'loading feedback',
    'spinner vs skeleton',
    'optimistic update',
  ],
  classification: {
    types: ['ux-principle', 'feedback-pattern', 'loading-pattern'],
    triggers: ['click', 'state-change'],
    motion: ['opacity'],
    platforms: ['cross-platform'],
    environments: ['react', 'native-css'],
    performance: 'lightweight',
    performanceNote: 'Timers via the demo clock and CSS-only spinner, shimmer and progress animations; nothing runs while idle.',
  },
  interactionLabel: 'Interactive Experiment',
  trigger: 'Click an action and observe how the interface responds over time',
  difficulty: 'intermediate',
  techniques: ['Simulated latency', 'Skeleton screen', 'Optimistic UI', 'Determinate progress', 'Immediate acknowledgement'],
  cssProperties: ['animation', 'transition', '@keyframes', 'opacity'],
  jsApis: ['setTimeout()', 'performance.now()', 'AbortController'],
  parameters: [
    {
      key: 'responseTime',
      label: 'Response Time',
      type: 'select',
      options: [
        { value: '50', label: '50 ms' },
        { value: '100', label: '100 ms' },
        { value: '200', label: '200 ms' },
        { value: '400', label: '400 ms' },
        { value: '800', label: '800 ms' },
        { value: '1500', label: '1.5 s' },
        { value: '3000', label: '3 s' },
      ],
      urlKey: 'rt',
      description: 'Simulated time until the result is ready. Scaled by the playback speed.',
    },
    {
      key: 'feedback',
      label: 'Feedback Strategy',
      type: 'select',
      options: [
        { value: 'none', label: 'No feedback' },
        { value: 'immediate', label: 'Immediate visual feedback' },
        { value: 'spinner', label: 'Loading spinner' },
        { value: 'skeleton', label: 'Skeleton loading' },
        { value: 'optimistic', label: 'Optimistic UI' },
        { value: 'progress', label: 'Progress indication' },
      ],
      urlKey: 'feedback',
      description: 'What the interface shows while the result is pending.',
    },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'instant', name: 'Instant', description: 'Fast enough that feedback is almost unnecessary.', values: { responseTime: '100', feedback: 'none' } },
    { id: 'slow-silent', name: 'Slow and silent', description: 'A long delay with no feedback at all.', values: { responseTime: '1500', feedback: 'none' } },
    { id: 'slow-progress', name: 'Slow with progress', description: 'The same delay, made bearable by determinate progress.', values: { responseTime: '3000', feedback: 'progress' } },
    { id: 'optimistic', name: 'Optimistic', description: 'Shows the expected result immediately.', values: { responseTime: '1500', feedback: 'optimistic' } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: true,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'No feedback',
    enhancedLabel: 'With feedback',
    description: 'Both sides use the same simulated response time. The left side shows nothing until the result arrives; the right side uses the selected feedback strategy.',
  },
  instruction: 'Choose a response time and feedback strategy, then click “Add task” and watch how the wait feels.',
  relatedPatterns: [
    { slug: 'skeleton-to-content', reason: 'The skeleton strategy compared here, including how the placeholder hands off to real content.' },
    { slug: 'button-to-progress', reason: 'Turning the pressed button itself into a progress indicator.' },
    { slug: 'confirmation-pulse', reason: 'Immediate acknowledgement of an action before its result is known.' },
    { slug: 'toast-stack', reason: 'Confirmations after an asynchronous action completes.' },
    { slug: 'fitts-law', reason: 'A companion law on how long people take to reach a target; Doherty concerns how fast the system answers.' },
    { slug: 'optimistic-ui', reason: 'Responding instantly by showing the expected result before the server confirms it.' },
    { slug: 'delayed-spinner', reason: 'Deciding when a wait is long enough to deserve a loading indicator.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
