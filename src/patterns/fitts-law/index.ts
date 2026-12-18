import { definePattern } from '@/registry/types'

export type FittsConfig = {
  targetWidth: number
  distance: number
  trials: number
  protocol: string
  showMarks: boolean
}

export const defaults: FittsConfig = {
  targetWidth: 56,
  distance: 200,
  trials: 8,
  protocol: 'single',
  showMarks: true,
}

export default definePattern<FittsConfig>({
  id: 'fitts-law',
  slug: 'fitts-law',
  number: 36,
  name: 'Fitts’s Law',
  nameStatus: 'scientific',
  originalName: 'Fitts law',
  aliases: ['Fitts law', 'Fitts’ Law', 'Fitts\'s Law', 'Fitts Law', 'Fitts-Gesetz', 'Shannon formulation of Fitts’s law'],
  shortDescription: 'Pointing time grows with distance and shrinks with target size — measure it yourself.',
  description:
    'Fitts’s law models the time to move a pointer to a target as a linear function of the index of difficulty, log₂(1 + D/W), where D is the distance and W the target width. This interactive experiment lets you tap targets of adjustable size and distance and compare your own results; it is illustrative, not a validated measurement.',
  categories: ['ux-principles'],
  tags: ['fitts', 'pointing', 'target size', 'hci', 'movement time', 'index of difficulty', 'throughput', 'ux law'],
  searchKeywords: [
    'Fitts',
    'fitts law',
    'target size',
    'click target size',
    'how big should a button be',
    'distance to target',
    'time to click',
    'pointing speed',
    'small click targets',
    'index of difficulty',
  ],
  classification: {
    types: ['ux-principle'],
    triggers: ['click', 'pointer-movement'],
    motion: [],
    platforms: ['desktop', 'pointer', 'touch'],
    environments: ['react', 'svg', 'browser-apis'],
    performance: 'lightweight',
    performanceNote:
      'Only a handful of pointer events per trial and a small SVG plot; no continuous animation loop while idle.',
  },
  interactionLabel: 'Interactive Experiment',
  trigger: 'Click alternating targets as quickly and accurately as you can',
  difficulty: 'intermediate',
  techniques: ['Reciprocal tapping task', 'Index of difficulty', 'Linear regression', 'Throughput', 'Side-by-side comparison'],
  cssProperties: ['width', 'padding', 'min-width', 'min-height'],
  jsApis: ['Pointer Events', 'performance.now()', 'getBoundingClientRect()', 'ResizeObserver'],
  parameters: [
    { key: 'targetWidth', label: 'Target Width (W)', type: 'number', min: 8, max: 120, step: 2, unit: 'px', urlKey: 'w', description: 'Width of each target bar along the direction of movement.' },
    { key: 'distance', label: 'Distance (D)', type: 'number', min: 60, max: 400, step: 10, unit: 'px', urlKey: 'd', description: 'Centre-to-centre distance between the two targets (reduced automatically if the stage is too narrow).' },
    { key: 'trials', label: 'Trials per Run', type: 'number', min: 4, max: 20, step: 1, unit: '', urlKey: 'trials', description: 'Number of target clicks recorded in one run.' },
    {
      key: 'protocol',
      label: 'Protocol',
      type: 'segmented',
      options: [
        { value: 'single', label: 'Single' },
        { value: 'matrix', label: '2 × 2 matrix' },
      ],
      urlKey: 'protocol',
      description: 'Single: use the width and distance above. 2 × 2 matrix: run large/small targets at near/far distances in sequence.',
    },
    { key: 'showMarks', label: 'Show Click Marks', type: 'boolean', urlKey: 'marks', description: 'Draws a dot where each click landed (blue = hit, red = miss).' },
  ],
  defaults,
  presets: [
    { id: 'large-near', name: 'Large and near', description: 'Big targets close together: low difficulty.', values: { targetWidth: 96, distance: 120, trials: 8, protocol: 'single', showMarks: true } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'small-far', name: 'Small and far', description: 'Small, distant targets: high difficulty.', values: { targetWidth: 14, distance: 340, trials: 8, protocol: 'single', showMarks: true } },
    { id: 'matrix', name: '2 × 2 matrix', description: 'Large/small × near/far, run one after another.', values: { targetWidth: 56, distance: 200, trials: 6, protocol: 'matrix', showMarks: true } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: true,
    reducedMotionAlternative: false,
  },
  comparison: {
    baselineLabel: 'Small, distant target',
    enhancedLabel: 'Large, near target',
    description:
      'The left side shrinks the target to a third of its width and moves it 1.5× further away; the right side uses the configured width and distance. The same scripted pointer runs on both.',
  },
  instruction: 'Click the highlighted bar to start, then click the two bars alternately as fast and as accurately as you can.',
  relatedPatterns: [
    { slug: 'magnetic-button', reason: 'Magnetic attraction effectively enlarges a target’s pull range, which is one way to lower the index of difficulty.' },
    { slug: 'hick-hyman-law', reason: 'The companion law for decision time: Fitts models how long pointing takes, Hick–Hyman how long choosing takes.' },
    { slug: 'hover-feedback', reason: 'Hover and focus states confirm the pointer is on the target before the click.' },
    { slug: 'swipe-actions', reason: 'Gesture shortcuts that avoid precise pointing at small controls.' },
    { slug: 'sticky-navigation', reason: 'Controls kept at a screen edge or always in reach reduce movement distance.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
