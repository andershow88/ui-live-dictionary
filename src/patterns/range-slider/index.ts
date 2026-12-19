import { definePattern } from '@/registry/types'

export type RangeSliderConfig = {
  step: number
  minGap: number
  histogram: boolean
  labels: string
}

export const defaults: RangeSliderConfig = {
  step: 5,
  minGap: 10,
  histogram: true,
  labels: 'active',
}

export default definePattern<RangeSliderConfig>({
  id: 'range-slider',
  slug: 'range-slider',
  number: 47,
  name: 'Range Slider',
  nameStatus: 'common',
  aliases: ['Dual-Thumb Slider', 'Price Range Slider', 'Min Max Slider', 'Multi-Thumb Slider'],
  shortDescription: 'A two-thumb slider that selects a range over a histogram, with linked inputs and full keyboard support.',
  description:
    'Two role="slider" thumbs share one track and can never cross. A press on a thumb or the track drags with pointer capture, value labels appear while dragging, and the histogram bars inside the range are tinted. Each thumb follows the APG keyboard model and linked number inputs allow exact entry.',
  categories: ['forms-input', 'buttons-controls'],
  tags: ['slider', 'range', 'dual thumb', 'price filter', 'histogram', 'pointer capture', 'filter', 'min max', 'aria slider'],
  searchKeywords: [
    'dual thumb slider',
    'price range filter',
    'min max slider',
    'slider with two handles',
    'range selector with histogram',
    'two handle range input',
    'filter by price slider',
    'draggable range',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['drag', 'keyboard', 'input', 'selection'],
    motion: ['translation', 'scale', 'opacity', 'color-transition'],
    platforms: ['desktop', 'touch', 'pointer', 'keyboard'],
    environments: ['react', 'css-js', 'browser-apis'],
    performance: 'lightweight',
    performanceNote:
      'Position changes touch a few elements per pointer event. The track rectangle is measured once at pointer down, and tinting about thirty histogram bars is inexpensive.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Dragging a thumb or the track, arrow keys on a focused thumb, or typing in the linked fields',
  difficulty: 'intermediate',
  techniques: ['Pointer capture', 'Value-to-position mapping with snapping', 'Constrained thumbs', 'APG multi-thumb keyboard model', 'Histogram tinting'],
  cssProperties: ['left', 'transform', 'opacity', 'touch-action', 'background-color'],
  jsApis: ['Pointer Events', 'setPointerCapture()', 'getBoundingClientRect()', 'role="slider"', 'aria-valuetext'],
  parameters: [
    { key: 'step', label: 'Step', type: 'number', min: 1, max: 25, step: 1, unit: '', urlKey: 'step', description: 'The smallest change a thumb can make, in dollars.' },
    { key: 'minGap', label: 'Minimum gap', type: 'number', min: 0, max: 50, step: 5, unit: '', urlKey: 'gap', description: 'How close the two thumbs may get, in dollars.' },
    { key: 'histogram', label: 'Show histogram', type: 'boolean', urlKey: 'hist', description: 'Shows the price distribution above the track and tints the selected range.' },
    { key: 'labels', label: 'Value labels', type: 'segmented', options: [{ value: 'active', label: 'While active' }, { value: 'always', label: 'Always' }], urlKey: 'labels', description: 'Whether the value labels are shown only while dragging or focused, or all the time.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'precise', name: 'Precise', description: 'Single-dollar steps and thumbs that may touch.', values: { step: 1, minGap: 0 } },
    { id: 'coarse', name: 'Coarse', description: 'Large steps for quick filtering.', values: { step: 25, minGap: 25 } },
    { id: 'labelled', name: 'Always labelled', values: { labels: 'always' } },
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
    baselineLabel: 'Two number inputs',
    enhancedLabel: 'Range slider',
    description: 'Two plain number inputs allow nonsense ranges and show no distribution; the range slider keeps the bounds valid and shows the data.',
  },
  instruction: 'Drag a thumb, press a thumb and use the arrow keys, or type a price in the fields.',
  relatedPatterns: [
    { slug: 'drag-lift', reason: 'Another pointer-capture drag with live feedback while holding.' },
    { slug: 'date-range-picker', reason: 'Another way to choose a lower and upper bound.' },
    { slug: 'fitts-law', reason: 'Thumb and hit-area size follow target-size principles.' },
    { slug: 'sliding-indicator', reason: 'A positioned indicator that follows a value along a track.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
