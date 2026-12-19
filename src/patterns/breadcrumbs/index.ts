import { definePattern } from '@/registry/types'

export type BreadcrumbsConfig = {
  tailItems: number
  separator: 'chevron' | 'slash'
  baselineStyle: 'wrap' | 'clip'
}

export const defaults: BreadcrumbsConfig = {
  tailItems: 2,
  separator: 'chevron',
  baselineStyle: 'wrap',
}

export default definePattern<BreadcrumbsConfig>({
  id: 'breadcrumbs',
  slug: 'breadcrumbs',
  number: 59,
  name: 'Breadcrumbs',
  nameStatus: 'established',
  aliases: ['Breadcrumb Trail', 'Breadcrumb Navigation', 'Collapsing Breadcrumbs', 'Path Navigation'],
  shortDescription: 'A trail of links showing the current location, with middle levels collapsing into “…” when space runs out.',
  description:
    'Breadcrumbs show where the current page sits in a hierarchy and let users jump to any ancestor. The trail is a nav landmark with an ordered list, marks the current page with aria-current, hides decorative separators, and collapses middle levels into a disclosure menu when its container becomes too narrow.',
  categories: ['navigation'],
  tags: ['breadcrumb', 'navigation', 'path', 'hierarchy', 'aria-current', 'collapse', 'responsive', 'overflow'],
  searchKeywords: [
    'breadcrumb trail',
    'show current location in hierarchy',
    'collapse breadcrumbs when narrow',
    'breadcrumb ellipsis menu',
    'long breadcrumb path',
    'file path navigation',
    'aria-current page',
  ],
  classification: {
    types: ['component-pattern', 'navigation-pattern', 'accessibility-pattern'],
    triggers: ['click', 'state-change'],
    motion: ['opacity', 'scale'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['react', 'browser-apis', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Item widths are measured once and cached; a ResizeObserver recomputes a small sum when the container changes. No per-frame work.',
  },
  interactionLabel: 'Component',
  trigger: 'Clicking an ancestor or the “…” button; the container width decides what collapses',
  difficulty: 'beginner',
  techniques: ['nav landmark with ordered list', 'aria-current="page"', 'Width measurement and collapse logic', 'Disclosure menu', 'ResizeObserver'],
  cssProperties: ['flex', 'min-width', 'text-overflow', 'overflow'],
  jsApis: ['ResizeObserver', 'Element.offsetWidth', 'aria-current', 'aria-expanded'],
  parameters: [
    { key: 'tailItems', label: 'Items Kept at the End', type: 'number', min: 1, max: 3, step: 1, unit: 'items', urlKey: 'tail', description: 'How many of the last items always stay visible before the middle collapses.' },
    { key: 'separator', label: 'Separator', type: 'segmented', options: [{ value: 'chevron', label: 'Chevron' }, { value: 'slash', label: 'Slash' }], urlKey: 'sep', description: 'The decorative character between items.' },
    { key: 'baselineStyle', label: 'Baseline Overflow', type: 'segmented', options: [{ value: 'wrap', label: 'Wrap' }, { value: 'clip', label: 'Clip' }], urlKey: 'base', description: 'How the comparison baseline copes with too little space.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'tail-one', name: 'Current Page Only', description: 'Only the root and the current page stay visible.', values: { tailItems: 1 } },
    { id: 'tail-three', name: 'More Context', values: { tailItems: 3 } },
    { id: 'slash', name: 'Slash Separators', values: { separator: 'slash' } },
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
    baselineLabel: 'Wraps or clips',
    enhancedLabel: 'Collapsing',
    description: 'When the container narrows, the plain trail wraps onto several lines or is cut off; the collapsing trail keeps the root and the current page and moves the middle into a menu.',
  },
  instruction: 'Drag the handle on the right edge to change the width, then open “…”. The handle also works with the arrow keys.',
  relatedPatterns: [
    { slug: 'sticky-navigation', reason: 'Another navigation element whose layout adapts to available space.' },
    { slug: 'dropdown-menu', reason: 'The “…” disclosure is a small menu of links.' },
    { slug: 'collapsible-sidebar', reason: 'The primary navigation that breadcrumbs complement.' },
    { slug: 'sliding-indicator', reason: 'Another navigation control with a current-item state.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
