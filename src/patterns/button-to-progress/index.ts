import { definePattern } from '@/registry/types'

export type ButtonToProgressConfig = {
  outcome: 'success' | 'error'
  morphDuration: number
  loadingDuration: number
  progressDuration: number
  resetDelay: number
  easing: string
}

export const defaults: ButtonToProgressConfig = {
  outcome: 'success',
  morphDuration: 320,
  loadingDuration: 500,
  progressDuration: 1800,
  resetDelay: 1200,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
}

export default definePattern<ButtonToProgressConfig>({
  id: 'button-to-progress',
  slug: 'button-to-progress',
  number: 20,
  name: 'Button-to-Progress Transition',
  nameStatus: 'descriptive',
  originalName: 'Button to progress',
  aliases: ['Loading Button', 'Submit Button with Progress', 'Morphing Progress Button', 'Button Spinner', 'Progress Button'],
  shortDescription: 'A button contracts into a loading and progress indicator, then resolves into success or error.',
  description:
    'When activated, a button morphs into a compact loading indicator, shows determinate progress as soon as it can be measured, and then resolves into a success or error state before returning to idle. The feedback happens in the control the user just pressed, so attention does not have to move elsewhere.',
  categories: ['buttons-controls', 'loading-states', 'feedback-status'],
  tags: ['button', 'loading', 'progress', 'spinner', 'submit', 'success', 'error', 'morph', 'state machine'],
  searchKeywords: [
    'loading button',
    'submit button progress',
    'button spinner',
    'button turns into spinner',
    'button success state',
    'button shows progress',
    'async button feedback',
  ],
  classification: {
    types: ['microinteraction', 'loading-pattern', 'feedback-pattern', 'component-pattern'],
    triggers: ['click', 'press', 'state-change'],
    motion: ['morphing', 'scale', 'color-transition', 'opacity'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'react', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'Only the width of one element (and opacity/stroke of its children) animates. If many such buttons are on a page, animate transform on an inner layer instead of width.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Activating a button that starts an asynchronous action',
  difficulty: 'intermediate',
  techniques: ['State machine', 'Width morph', 'Indeterminate and determinate indicator', 'SVG stroke progress', 'Disabled-while-busy'],
  cssProperties: ['width', 'transition', 'stroke-dashoffset', 'stroke-dasharray', 'opacity', 'transform'],
  jsApis: ['Pointer Events', 'Element.animate()', 'aria-busy', 'aria-live'],
  parameters: [
    {
      key: 'outcome',
      label: 'Outcome',
      type: 'segmented',
      options: [
        { value: 'success', label: 'Success' },
        { value: 'error', label: 'Error' },
      ],
      urlKey: 'outcome',
      description: 'Whether the simulated request succeeds or fails.',
    },
    { key: 'morphDuration', label: 'Morph Duration', type: 'number', min: 100, max: 800, step: 20, unit: 'ms', urlKey: 'morph', description: 'How long the button needs to change its width.' },
    { key: 'loadingDuration', label: 'Spinner Phase', type: 'number', min: 0, max: 1500, step: 50, unit: 'ms', urlKey: 'spin', description: 'How long the indeterminate spinner shows before progress can be measured.' },
    { key: 'progressDuration', label: 'Progress Duration', type: 'number', min: 400, max: 4000, step: 100, unit: 'ms', urlKey: 'progress', description: 'How long the determinate progress takes to reach 100%.' },
    { key: 'resetDelay', label: 'Result Hold', type: 'number', min: 300, max: 3000, step: 100, unit: 'ms', urlKey: 'hold', description: 'How long the success or error state stays before the button resets.' },
    { key: 'easing', label: 'Morph Easing', type: 'easing', urlKey: 'ease', description: 'Easing of the width change.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', description: 'Short morphs and a short spinner phase.', values: { outcome: 'success', morphDuration: 200, loadingDuration: 250, progressDuration: 1200, resetDelay: 900, easing: 'cubic-bezier(0.2, 0, 0, 1)' } },
    { id: 'deliberate', name: 'Deliberate', description: 'A slow upload with a long confirmation.', values: { outcome: 'success', morphDuration: 450, loadingDuration: 800, progressDuration: 3000, resetDelay: 1800, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' } },
    { id: 'failure', name: 'Failure Path', description: 'The request fails at about two thirds.', values: { outcome: 'error', morphDuration: 320, loadingDuration: 500, progressDuration: 1800, resetDelay: 1400, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: true,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'No feedback',
    enhancedLabel: 'Button to progress',
    description: 'The plain button gives no sign that anything is happening until the result suddenly appears, inviting double clicks.',
  },
  instruction: 'Click the button to start the export. Use Outcome to try the error path.',
  relatedPatterns: [
    { slug: 'checkmark-draw', reason: 'The check mark in the success state can be drawn as a stroke animation.' },
    { slug: 'skeleton-to-content', reason: 'Another loading-state pattern, for content areas instead of controls.' },
    { slug: 'press-and-hold', reason: 'Also turns a press into progress, but progress is driven by holding.' },
    { slug: 'doherty-threshold', reason: 'Immediate feedback after a click supports the perception of a responsive system.' },
    { slug: 'toast-stack', reason: 'Results can also be confirmed with a toast when the button is not visible any more.' },
    { slug: 'optimistic-ui', reason: 'Skipping the visible wait: showing the result immediately and reconciling with the server later.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
