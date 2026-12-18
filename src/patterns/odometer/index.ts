import { definePattern } from '@/registry/types'

export type OdometerConfig = {
  duration: number
  stagger: number
  staggerFrom: 'last' | 'first'
  easing: string
  direction: 'by-change' | 'always-up' | 'always-down'
  fadeEdges: boolean
}

export const defaults: OdometerConfig = {
  duration: 900,
  stagger: 70,
  staggerFrom: 'last',
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  direction: 'by-change',
  fadeEdges: true,
}

export default definePattern<OdometerConfig>({
  id: 'odometer',
  slug: 'odometer',
  number: 12,
  name: 'Odometer Number Animation',
  nameStatus: 'common',
  originalName: 'Number odometer',
  aliases: ['Rolling Digits', 'Rolling Number Counter', 'Slot Machine Numbers', 'Animated Counter', 'Number Ticker'],
  shortDescription: 'Digits roll vertically to their new values when a number changes.',
  description:
    'Each digit of a number sits in its own column. When the value changes, only the digits that differ roll vertically to their new position, usually starting with the least significant digit. The effect makes changes in counters, balances and usage metrics easy to notice and to read as an increase or a decrease.',
  categories: ['animations-transitions', 'feedback-status'],
  tags: ['odometer', 'counter', 'number', 'digits', 'rolling', 'ticker', 'statistics', 'metric', 'tabular-nums'],
  searchKeywords: [
    'numbers rolling',
    'number counter',
    'rolling digits',
    'counter animation',
    'slot machine numbers',
    'animated number change',
    'digits scroll up',
    'usage counter animation',
  ],
  classification: {
    types: ['animation-technique', 'feedback-pattern', 'microinteraction'],
    triggers: ['data-update', 'state-change'],
    motion: ['translation', 'stagger'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'waapi', 'react', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'Every digit column moves with a transform animation on the compositor. The cost scales with the number of digits that change, which is small. Avoid animating many large counters at once.',
  },
  interactionLabel: 'Data Update',
  trigger: 'A numerical value changes',
  difficulty: 'intermediate',
  techniques: ['Digit columns', 'Vertical strip translation', 'Staggered animation', 'Keyed digit positions'],
  cssProperties: ['transform', 'translateY()', 'font-variant-numeric: tabular-nums', 'overflow', 'mask-image'],
  jsApis: ['Element.animate()', 'Intl.NumberFormat', 'getComputedStyle()'],
  parameters: [
    { key: 'duration', label: 'Rolling Duration', type: 'number', min: 200, max: 2000, step: 50, unit: 'ms', urlKey: 'dur', description: 'How long each digit needs to roll to its new value.' },
    { key: 'stagger', label: 'Digit Stagger', type: 'number', min: 0, max: 200, step: 5, unit: 'ms', urlKey: 'stagger', description: 'Delay between neighbouring digits; 0 rolls all digits together.' },
    {
      key: 'staggerFrom',
      label: 'Stagger Order',
      type: 'segmented',
      options: [
        { value: 'last', label: 'Right to left' },
        { value: 'first', label: 'Left to right' },
      ],
      urlKey: 'from',
      description: 'Which digit starts first; the least significant digit (right) is the conventional start.',
    },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'ease', description: 'Acceleration curve of every rolling digit.' },
    {
      key: 'direction',
      label: 'Direction',
      type: 'select',
      options: [
        { value: 'by-change', label: 'Follow the change' },
        { value: 'always-up', label: 'Always up' },
        { value: 'always-down', label: 'Always down' },
      ],
      urlKey: 'dir',
      description: 'Digits roll up for increases and down for decreases, or in one fixed direction.',
    },
    { key: 'fadeEdges', label: 'Fade Edges', type: 'boolean', urlKey: 'fade', description: 'Softly fades digits at the top and bottom edge of each column.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', description: 'Short, nearly simultaneous roll for live counters.', values: { duration: 450, stagger: 20, staggerFrom: 'last', easing: 'cubic-bezier(0.2, 0, 0, 1)', direction: 'by-change', fadeEdges: true } },
    { id: 'cascade', name: 'Cascade', description: 'A visible wave from the last digit to the first.', values: { duration: 1100, stagger: 140, staggerFrom: 'last', easing: 'cubic-bezier(0.22, 1, 0.36, 1)', direction: 'by-change', fadeEdges: true } },
    { id: 'slot', name: 'Slot Machine', description: 'Left to right with a slight overshoot.', values: { duration: 1300, stagger: 110, staggerFrom: 'first', easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', direction: 'always-up', fadeEdges: false } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Instant update',
    enhancedLabel: 'Odometer',
    description: 'The plain version replaces the text in one frame, so a change is easy to miss and its direction is not visible.',
  },
  instruction: 'Use the buttons to add or remove a batch of requests and watch the digits roll.',
  relatedPatterns: [
    { slug: 'icon-crossfade', reason: 'Another small value-change transition, between two icons instead of digits.' },
    { slug: 'text-scramble', reason: 'Text-based transition that also reveals characters one position at a time.' },
    { slug: 'confirmation-pulse', reason: 'Often paired with a counter to confirm that a value was updated.' },
    { slug: 'doherty-threshold', reason: 'Immediate visual feedback on data changes supports the perception of a responsive system.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
