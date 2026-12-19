import { definePattern } from '@/registry/types'

export type SlidingIndicatorConfig = {
  style: 'pill' | 'underline' | 'segmented'
  stiffness: number
  damping: number
  equalWidths: boolean
  showPanel: boolean
}

export const defaults: SlidingIndicatorConfig = {
  style: 'pill',
  stiffness: 420,
  damping: 32,
  equalWidths: false,
  showPanel: true,
}

export default definePattern<SlidingIndicatorConfig>({
  id: 'sliding-indicator',
  slug: 'sliding-indicator',
  number: 28,
  name: 'Sliding Selection Indicator',
  nameStatus: 'descriptive',
  originalName: 'Tap pill glide',
  aliases: ['Animated Tab Indicator', 'Sliding Pill', 'Segmented Control Indicator', 'Animated Underline Tabs', 'Magic Line', 'Shared Layout Indicator'],
  shortDescription: 'One selection indicator glides and resizes to the chosen tab instead of jumping between tabs.',
  description:
    'A single indicator element — a pill, an underline or a segmented-control thumb — is measured against the selected tab and animates its position and width with a spring. Because it measures real tabs, it handles labels of different widths naturally, and it keeps the selection readable as one continuous object.',
  categories: ['navigation', 'buttons-controls', 'microinteractions'],
  tags: ['tabs', 'indicator', 'pill', 'segmented control', 'underline', 'spring', 'roving tabindex', 'selection'],
  searchKeywords: [
    'tap pill glide',
    'tab indicator',
    'segmented control',
    'sliding pill',
    'underline animation',
    'animated tabs',
    'tab underline slides',
    'highlight moves between tabs',
    'active tab animation',
  ],
  classification: {
    types: ['microinteraction', 'component-pattern', 'navigation-pattern'],
    triggers: ['click', 'keyboard', 'selection'],
    motion: ['translation', 'spring', 'layout-animation'],
    platforms: ['cross-platform', 'pointer', 'keyboard', 'touch'],
    environments: ['css-js', 'react', 'motion-react', 'native-css'],
    performance: 'lightweight',
    performanceNote:
      'One absolutely positioned element is animated per tab list. Position uses transform; width changes by a few pixels on a single, isolated element, which does not reflow the tabs. Measurements happen once per selection change.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Selecting a tab by click, tap or arrow keys',
  difficulty: 'intermediate',
  techniques: ['Measuring the selected element', 'Spring animation of x and width', 'Roving tabindex', 'Shared indicator element'],
  cssProperties: ['transform', 'width', 'position', 'border-radius'],
  jsApis: ['offsetLeft', 'offsetWidth', 'ResizeObserver', 'KeyboardEvent'],
  parameters: [
    {
      key: 'style',
      label: 'Indicator Style',
      type: 'segmented',
      options: [
        { value: 'pill', label: 'Pill' },
        { value: 'underline', label: 'Underline' },
        { value: 'segmented', label: 'Segmented' },
      ],
      urlKey: 'style',
      description: 'Visual form of the indicator: filled pill, underline bar or raised segmented-control thumb.',
    },
    { key: 'stiffness', label: 'Spring Stiffness', type: 'number', min: 100, max: 900, step: 10, unit: '', group: 'Spring', urlKey: 'stiffness', description: 'Higher stiffness pulls the indicator to the selected tab faster.' },
    { key: 'damping', label: 'Spring Damping', type: 'number', min: 8, max: 60, step: 1, unit: '', group: 'Spring', urlKey: 'damping', description: 'Lower damping lets the indicator overshoot and settle; higher damping stops it cleanly.' },
    { key: 'equalWidths', label: 'Equal Tab Widths', type: 'boolean', urlKey: 'equal', description: 'Gives every tab the same width instead of sizing it to its label.' },
    { key: 'showPanel', label: 'Show Content Panel', type: 'boolean', urlKey: 'panel', description: 'Shows the tab panel that belongs to the selected tab.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: 'Quick glide with a hint of overshoot.', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { stiffness: 700, damping: 44 } },
    { id: 'smooth', name: 'Smooth', description: 'Slower, no overshoot.', values: { stiffness: 220, damping: 30 } },
    { id: 'bouncy', name: 'Bouncy', description: 'Visible overshoot before settling.', values: { stiffness: 340, damping: 15 } },
    { id: 'underline', name: 'Underline', values: { style: 'underline', stiffness: 420, damping: 32 } },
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
    baselineLabel: 'Selection jumps',
    enhancedLabel: 'Sliding indicator',
    description: 'Without a shared indicator the highlight disappears on one tab and appears on another; with it, the eye can follow a single object.',
  },
  instruction: 'Click a tab, or focus the tabs and use the arrow keys.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'Another core navigation control where selection state and keyboard behaviour matter.' },
    { slug: 'shared-element-transition', reason: 'The indicator is a small shared element that moves between two layout positions.' },
    { slug: 'sticky-navigation', reason: 'Tab bars are often placed in sticky navigation; the indicator shows the current section.' },
    { slug: 'toggle-squash', reason: 'Both give a two-state control a physical, spring-based response.' },
    { slug: 'bottom-tab-bar', reason: 'The sliding active indicator applied to a phone’s bottom navigation.' },
    { slug: 'scrollspy', reason: 'An indicator that moves to the table-of-contents entry of the section in view.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
