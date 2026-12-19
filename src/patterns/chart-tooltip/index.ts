import { definePattern } from '@/registry/types'

export type ChartTooltipConfig = {
  tooltipOffset: number
  snapDuration: number
  showTableToggle: boolean
}

export const defaults: ChartTooltipConfig = {
  tooltipOffset: 14,
  snapDuration: 90,
  showTableToggle: true,
}

export default definePattern<ChartTooltipConfig>({
  id: 'chart-tooltip',
  slug: 'chart-tooltip',
  number: 71,
  name: 'Chart Tooltip',
  nameStatus: 'descriptive',
  aliases: ['Crosshair Tooltip', 'Chart Hover Tooltip', 'Chart Crosshair'],
  shortDescription: 'A crosshair snaps to the nearest data point and a tooltip reports its value and change.',
  description:
    'Moving the pointer over a chart snaps a vertical guide and an active dot to the nearest data point. A tooltip follows the pointer, shows the value and the change against the previous period, and flips near the edges. The chart is keyboard focusable and its data is available as a table.',
  categories: ['data-display', 'hover-pointer'],
  tags: ['chart', 'tooltip', 'crosshair', 'svg', 'data visualization', 'hover', 'nearest point', 'area chart'],
  searchKeywords: ['show value when hovering chart', 'line chart hover tooltip', 'vertical line follows mouse chart', 'snap to nearest data point', 'chart table alternative', 'tooltip flips at edge'],
  classification: {
    types: ['interaction-pattern', 'component-pattern', 'accessibility-pattern'],
    triggers: ['pointer-movement', 'hover', 'keyboard'],
    motion: ['translation', 'opacity'],
    platforms: ['desktop', 'pointer', 'keyboard'],
    environments: ['svg', 'react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Nearest-point lookup is arithmetic on the pointer position. The crosshair, dot and tooltip move with transforms, and state changes only when the active point changes.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer movement over the chart, or arrow keys when it has focus',
  difficulty: 'intermediate',
  techniques: ['Nearest-point snapping', 'viewBox coordinate mapping', 'Edge-aware tooltip flipping', 'Keyboard scrubbing', 'Table alternative'],
  cssProperties: ['transform', 'opacity', 'transition', 'pointer-events', 'aspect-ratio'],
  jsApis: ['Pointer Events', 'getBoundingClientRect()', 'SVG viewBox', 'aria-live'],
  parameters: [
    { key: 'tooltipOffset', label: 'Tooltip Offset', type: 'number', min: 6, max: 32, step: 1, unit: 'px', urlKey: 'offset', description: 'Distance between the pointer and the tooltip.' },
    { key: 'snapDuration', label: 'Snap Duration', type: 'number', min: 0, max: 300, step: 10, unit: 'ms', urlKey: 'snap', description: 'How long the crosshair and dot take to glide to a new data point.' },
    { key: 'showTableToggle', label: 'Table Toggle', type: 'boolean', urlKey: 'table', description: 'Shows the “View as table” button that exposes the data as a real table.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'instant', name: 'Instant', description: 'The crosshair jumps with no gliding.', values: { snapDuration: 0, tooltipOffset: 12 } },
    { id: 'smooth', name: 'Smooth', description: 'A longer glide between points.', values: { snapDuration: 180, tooltipOffset: 18 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Static chart',
    enhancedLabel: 'Crosshair tooltip',
    description: 'Without a tooltip, exact values can only be estimated from the axes; the interactive chart reveals them and the change from the previous month.',
  },
  instruction: 'Move the pointer over the chart, or focus it and press the arrow keys.',
  relatedPatterns: [
    { slug: 'pointer-spotlight', reason: 'Another visual response that tracks the pointer position over a surface.' },
    { slug: 'odometer', reason: 'Often used to animate the headline number of a chart when the data updates.' },
    { slug: 'hover-feedback', reason: 'The baseline hover treatment that tooltips build upon.' },
    { slug: 'resizable-panels', reason: 'Charts frequently live in resizable panels and must rescale with them.' },
    { slug: 'tooltip', reason: 'The general pattern: a short, non-interactive label shown on hover or keyboard focus after a delay.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
