import { definePattern } from '@/registry/types'

export type SortableTableConfig = {
  rowCount: number
  duration: number
  easing: string
  highlightColumn: boolean
}

export const defaults: SortableTableConfig = {
  rowCount: 12,
  duration: 380,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  highlightColumn: true,
}

export default definePattern<SortableTableConfig>({
  id: 'sortable-table',
  slug: 'sortable-table',
  number: 65,
  name: 'Sortable Table',
  nameStatus: 'established',
  aliases: ['Sortable Table Columns', 'Table Column Sorting', 'Sort Table by Column', 'Sortable Data Table'],
  shortDescription: 'Column header buttons sort the rows, show the direction and reorder rows with a FLIP animation.',
  description:
    'Each header contains a button. Activating it sorts the column ascending, then descending; the sorted th carries aria-sort and a direction icon, the rows glide to their new positions with a FLIP animation, numeric columns are right-aligned with tabular figures and the result is announced politely. The header stays sticky inside the scrolling body.',
  categories: ['data-display'],
  tags: ['table', 'sort', 'aria-sort', 'column header', 'flip', 'sticky header', 'tabular numbers', 'data grid'],
  searchKeywords: ['sort table by column', 'click column header to sort', 'ascending descending arrow', 'reorder table rows animation', 'sticky table header', 'sort icon in header'],
  classification: {
    types: ['component-pattern', 'interaction-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['layout-animation', 'translation', 'color-transition'],
    platforms: ['desktop', 'keyboard', 'cross-platform'],
    environments: ['react', 'css-js', 'waapi'],
    performance: 'lightweight',
    performanceNote: 'Only transform is animated, measured once before and once after the reorder. Very large tables should sort on the server or be virtualized.',
  },
  interactionLabel: 'Data Update',
  trigger: 'Activating a column header button',
  difficulty: 'intermediate',
  techniques: ['Header buttons', 'aria-sort', 'Stable sorting', 'FLIP', 'Sticky header', 'Tabular numbers', 'Live region announcement'],
  cssProperties: ['position: sticky', 'border-collapse', 'font-variant-numeric', 'transform', 'text-align'],
  jsApis: ['Element.animate()', 'getBoundingClientRect()', 'Intl.NumberFormat', 'Intl.DateTimeFormat'],
  parameters: [
    { key: 'rowCount', label: 'Rows', type: 'number', min: 6, max: 14, step: 1, unit: 'items', urlKey: 'rows', description: 'How many invoices the table contains.' },
    { key: 'duration', label: 'Row Movement Duration', type: 'number', min: 100, max: 800, step: 20, unit: 'ms', urlKey: 'duration', description: 'How long rows take to glide to their new positions.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'Timing function of the row movement.' },
    { key: 'highlightColumn', label: 'Highlight Sorted Column', type: 'boolean', urlKey: 'highlight', description: 'Tints the cells of the sorted column.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { rowCount: 12, duration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)', highlightColumn: true } },
    { id: 'smooth', name: 'Smooth', description: 'A slower, softer settle.', values: { rowCount: 12, duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', highlightColumn: true } },
    { id: 'minimal', name: 'Minimal', description: 'No column tint, short movement.', values: { rowCount: 10, duration: 160, easing: 'cubic-bezier(0.2, 0, 0, 1)', highlightColumn: false } },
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
    baselineLabel: 'Rows jump, no indicator',
    enhancedLabel: 'Indicator and FLIP',
    description: 'The baseline reorders instantly with no indicator or announcement; the enhanced table shows direction, sets aria-sort and animates the rows.',
  },
  instruction: 'Click a column header to sort, then click it again to reverse the order.',
  relatedPatterns: [
    { slug: 'list-item-removal', reason: 'Uses the same FLIP technique so neighbouring rows move instead of jumping.' },
    { slug: 'sticky-navigation', reason: 'Shares the sticky positioning used for the table header.' },
    { slug: 'faceted-filters', reason: 'Filtering and sorting are often combined to narrow a data set.' },
    { slug: 'virtualized-list', reason: 'For very long tables, render only the visible rows.' },
    { slug: 'sliding-indicator', reason: 'Another way to show which option is currently active.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
