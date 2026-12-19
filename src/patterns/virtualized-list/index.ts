import { definePattern } from '@/registry/types'

export type VirtualizedListConfig = {
  itemCount: number
  rowHeight: number
  overscan: number
}

export const defaults: VirtualizedListConfig = {
  itemCount: 10000,
  rowHeight: 44,
  overscan: 4,
}

export default definePattern<VirtualizedListConfig>({
  id: 'virtualized-list',
  slug: 'virtualized-list',
  number: 66,
  name: 'Virtualized List',
  nameStatus: 'established',
  aliases: ['List Virtualization', 'Windowing', 'Virtual Scrolling', 'Windowed List', 'Virtual List'],
  shortDescription: 'A very long list renders only the rows near the viewport, inside a spacer that keeps the full scroll height.',
  description:
    'A scroll container holds a spacer with the height of the whole list and mounts only the visible rows plus an overscan, positioned absolutely with stable keys. A side panel shows the mounted range so the technique is visible; arrow keys move the active row and scroll it into view. The baseline renders every row, capped for the demo.',
  categories: ['data-display', 'scrolling'],
  tags: ['virtualization', 'windowing', 'virtual scroll', 'overscan', 'large list', 'performance', 'react-window', 'spacer', 'dom size'],
  searchKeywords: [
    'render only visible rows',
    'long list performance',
    '10000 rows scroll smoothly',
    'list too slow with many items',
    'only render what is on screen',
    'virtual scrolling list',
  ],
  classification: {
    types: ['implementation-technique', 'component-pattern'],
    triggers: ['scroll', 'keyboard'],
    motion: ['translation'],
    platforms: ['cross-platform', 'desktop', 'touch'],
    environments: ['react', 'css-js', 'browser-apis'],
    performance: 'moderate',
    performanceNote:
      'Rendering, layout and memory cost depend on the number of mounted rows, not on the size of the data set. The scroll handler does constant work, but variable row heights need measurement and caching.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Scrolling the container or moving the active row with the keyboard',
  difficulty: 'expert',
  techniques: ['Window calculation', 'Spacer element', 'Absolute positioning', 'Overscan', 'Stable keys', 'ResizeObserver', 'Active row pinning'],
  cssProperties: ['overflow-y', 'position: absolute', 'transform', 'content-visibility', 'contain-intrinsic-size'],
  jsApis: ['ResizeObserver', 'scrollTop', 'aria-activedescendant', 'aria-setsize', 'aria-posinset'],
  parameters: [
    { key: 'itemCount', label: 'Item Count', type: 'number', min: 1000, max: 100000, step: 1000, unit: 'items', urlKey: 'items', description: 'Size of the data set. The baseline caps what it renders.' },
    { key: 'rowHeight', label: 'Row Height', type: 'number', min: 28, max: 64, step: 2, unit: 'px', urlKey: 'row', description: 'Fixed height of every row.' },
    { key: 'overscan', label: 'Overscan', type: 'number', min: 0, max: 20, step: 1, unit: 'items', urlKey: 'overscan', description: 'Extra rows mounted above and below the visible range.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'dense', name: 'Dense', description: 'Compact rows mean more rows mounted.', values: { itemCount: 50000, rowHeight: 32, overscan: 6 } },
    { id: 'tight', name: 'Tight Window', description: 'No overscan: rows may appear late on fast scrolling.', values: { itemCount: 10000, rowHeight: 44, overscan: 0 } },
    { id: 'huge', name: 'Huge', values: { itemCount: 100000, rowHeight: 44, overscan: 4 } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: false,
  },
  comparison: {
    baselineLabel: 'Render every row',
    enhancedLabel: 'Virtualized',
    description: 'The baseline mounts every row (capped at 1,000 here so the app stays fast); the virtualized list mounts only the visible window regardless of size.',
  },
  instruction: 'Scroll the list, or focus it and use the arrow keys, Page Up/Down, Home and End.',
  relatedPatterns: [
    { slug: 'infinite-scroll', reason: 'Another answer to long lists: load more data as the user scrolls.' },
    { slug: 'sortable-table', reason: 'Large tables combine sorting with virtualization.' },
    { slug: 'smooth-scrolling', reason: 'Both are about scrolling inside a container.' },
    { slug: 'tree-view', reason: 'Large trees are often virtualized as a flat list of visible nodes.' },
    { slug: 'back-to-top', reason: 'A quick way back to the start of a long list.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
