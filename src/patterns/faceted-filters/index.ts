import { definePattern } from '@/registry/types'

export type FacetedFiltersConfig = {
  duration: number
  easing: string
  emptyOptions: 'disable' | 'hide'
}

export const defaults: FacetedFiltersConfig = {
  duration: 320,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  emptyOptions: 'disable',
}

export default definePattern<FacetedFiltersConfig>({
  id: 'faceted-filters',
  slug: 'faceted-filters',
  number: 72,
  name: 'Faceted Filters',
  nameStatus: 'established',
  aliases: ['Faceted Search', 'Faceted Navigation', 'Filter Sidebar with Counts', 'Product Filters'],
  shortDescription: 'Facet groups with live result counts, removable filter chips and results that update as you choose.',
  description:
    'Checkbox facets show how many results each option would give. Choosing options updates the list at once: results that drop out fade away while the rest glide into place (FLIP) and new ones fade in. Applied filters appear as removable chips with Clear all, options that would return nothing are disabled with their count shown, and the result count is announced politely.',
  categories: ['data-display', 'forms-input'],
  tags: ['facets', 'filters', 'faceted search', 'counts', 'chips', 'checkbox group', 'e-commerce', 'live results', 'flip', 'reflow'],
  searchKeywords: [
    'filter sidebar with counts',
    'filter products by brand and price',
    'applied filters chips',
    'clear all filters',
    'disable options with no results',
    'filters update results instantly',
    'filter reflow',
    'results reflow when filtering',
    'animated filter results',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'feedback-pattern'],
    triggers: ['click', 'selection', 'data-update'],
    motion: ['layout-animation', 'opacity', 'scale'],
    platforms: ['desktop', 'cross-platform'],
    environments: ['react', 'css-js', 'waapi'],
    performance: 'lightweight',
    performanceNote: 'Counts are computed in one pass over the data and the results animate transform and opacity only. Large data sets should compute facet counts on the server.',
  },
  interactionLabel: 'Data Update',
  trigger: 'Toggling a facet option, removing a chip or clearing all filters',
  difficulty: 'intermediate',
  techniques: ['Facet counting', 'AND/OR filter logic', 'Disabled empty options', 'Filter chips', 'FLIP', 'Exit fade for removed results', 'Live region announcement'],
  cssProperties: ['transform', 'opacity', 'grid-template-columns'],
  jsApis: ['Element.animate()', 'getBoundingClientRect()', 'aria-live', 'fieldset'],
  parameters: [
    { key: 'duration', label: 'Result Transition', type: 'number', min: 100, max: 700, step: 20, unit: 'ms', urlKey: 'duration', description: 'How long results take to move and appear; results that drop out fade in 60 % of this time.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'Timing function of results that move and appear; results that drop out speed up as they fade.' },
    {
      key: 'emptyOptions',
      label: 'Empty Options',
      type: 'segmented',
      options: [
        { value: 'disable', label: 'Disable' },
        { value: 'hide', label: 'Hide' },
      ],
      urlKey: 'empty',
      description: 'Whether options with no results are disabled (with their count) or hidden.',
    },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)', emptyOptions: 'disable' } },
    { id: 'smooth', name: 'Smooth', description: 'A slower, softer result transition.', values: { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', emptyOptions: 'disable' } },
    { id: 'compact', name: 'Compact Facets', description: 'Empty options are hidden to shorten the list.', values: { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', emptyOptions: 'hide' } },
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
    baselineLabel: 'Form with Apply',
    enhancedLabel: 'Faceted filters',
    description: 'The baseline collects choices and applies them on demand, without counts or a summary; the faceted version shows counts, chips and updates the results immediately.',
  },
  instruction: 'Tick brands, types and price ranges, then remove filters with the chips.',
  relatedPatterns: [
    { slug: 'sortable-table', reason: 'Sorting and filtering are the two usual ways to narrow a data set.' },
    { slug: 'list-item-removal', reason: 'Uses the same FLIP idea so remaining items glide instead of jumping.' },
    { slug: 'bulk-selection', reason: 'Large lists combine filters with batch actions.' },
    { slug: 'expandable-search', reason: 'Search and facets work together to find items.' },
    { slug: 'skeleton-to-content', reason: 'When filters trigger network requests, skeletons keep the layout stable.' },
    { slug: 'empty-state', reason: 'What to show when a search or a combination of filters matches nothing.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
