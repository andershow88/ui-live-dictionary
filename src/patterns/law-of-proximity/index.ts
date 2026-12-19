import { definePattern } from '@/registry/types'

export type ProximityConfig = {
  grouping: number
  uniformGap: number
  highlight: boolean
}

export const defaults: ProximityConfig = {
  grouping: 100,
  uniformGap: 14,
  highlight: true,
}

export default definePattern<ProximityConfig>({
  id: 'law-of-proximity',
  slug: 'law-of-proximity',
  number: 104,
  name: 'Law of Proximity',
  nameStatus: 'scientific',
  aliases: ['Proximity Principle', 'Gestalt Proximity', 'Principle of Proximity'],
  shortDescription: 'Objects that are near each other tend to be perceived as a group: use spacing to show what belongs together.',
  description:
    'The law of proximity, one of the Gestalt laws of grouping, says objects that are near each other tend to be grouped together. In this experiment a slider moves a form from uniform spacing to grouped spacing, where labels sit closer to their inputs and related fields closer to each other than to unrelated ones. It illustrates the principle; it does not measure it.',
  categories: ['ux-principles', 'layout-components'],
  tags: ['proximity', 'gestalt', 'grouping', 'spacing', 'form layout', 'whitespace', 'ux law'],
  searchKeywords: [
    'group related form fields with spacing',
    'spacing between labels and inputs',
    'whitespace to show grouping',
    'gestalt grouping',
    'settings layout grouping',
    'which label belongs to which field',
  ],
  classification: {
    types: ['ux-principle'],
    triggers: ['drag', 'keyboard', 'input'],
    motion: ['layout-animation'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['react', 'native-css'],
    performance: 'lightweight',
    performanceNote: 'Only gaps in a small form change while the slider moves; no animation runs at rest.',
  },
  interactionLabel: 'Interactive Experiment',
  trigger: 'Drag the slider from uniform to grouped spacing',
  difficulty: 'beginner',
  techniques: ['Spacing scale', 'Visual grouping', 'Label-input proximity', 'Slider (APG)'],
  cssProperties: ['gap', 'margin', 'padding'],
  jsApis: ['Pointer Events', 'role="slider"'],
  parameters: [
    { key: 'grouping', label: 'Grouping', type: 'number', min: 0, max: 100, step: 5, unit: '%', urlKey: 'grouping', description: 'Starting position of the slider: 0 is uniform spacing, 100 is fully grouped.' },
    { key: 'uniformGap', label: 'Uniform Gap', type: 'number', min: 10, max: 24, step: 1, unit: 'px', urlKey: 'gap', description: 'The single gap used everywhere at 0 % grouping.' },
    { key: 'highlight', label: 'Highlight Groups', type: 'boolean', urlKey: 'highlight', description: 'Outlines the groups that the spacing creates.' },
  ],
  defaults,
  presets: [
    { id: 'grouped', name: 'Grouped', values: { ...defaults } },
    { id: 'uniform', name: 'Uniform', values: { grouping: 0 } },
    { id: 'halfway', name: 'Halfway', values: { grouping: 50 } },
    { id: 'airy', name: 'Airy uniform', values: { grouping: 0, uniformGap: 24 } },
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
    baselineLabel: 'Uniform spacing',
    enhancedLabel: 'Grouped by proximity',
    description: 'The left form uses one gap everywhere; the right form can be moved to grouped spacing with the slider.',
  },
  instruction: 'Drag the slider (or use the arrow keys) to move the form from uniform to grouped spacing.',
  relatedPatterns: [
    { slug: 'chunking', reason: 'Batch companion: grouping content into meaningful units.' },
    { slug: 'von-restorff-effect', reason: 'Batch companion: another principle about how visual differences guide attention.' },
    { slug: 'sliding-indicator', reason: 'Also moves a visual marker along a control; here the slider drives spacing.' },
    { slug: 'hick-hyman-law', reason: 'Grouping options is also a way of making many choices easier to scan.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
