import { definePattern } from '@/registry/types'

export type BulkSelectionConfig = {
  selectAllBanner: boolean
}

export const defaults: BulkSelectionConfig = {
  selectAllBanner: true,
}

export default definePattern<BulkSelectionConfig>({
  id: 'bulk-selection',
  slug: 'bulk-selection',
  number: 67,
  name: 'Bulk Selection',
  nameStatus: 'common',
  aliases: ['Multi-Select List', 'Batch Actions', 'Bulk Actions', 'Select All Checkbox', 'Range Selection'],
  shortDescription: 'Row checkboxes, a tri-state header checkbox, Shift ranges and a contextual action bar for batch actions.',
  description:
    'People select rows with checkboxes, Shift+click for ranges or Shift+Arrow from the keyboard. A header checkbox shows the indeterminate state, a contextual action bar slides in with the count and actions, and a banner offers to extend the selection beyond the visible page. Escape clears the selection.',
  categories: ['data-display', 'forms-input'],
  tags: ['selection', 'checkbox', 'indeterminate', 'shift click', 'range select', 'action bar', 'batch', 'inbox', 'select all'],
  searchKeywords: [
    'select multiple rows',
    'select all checkbox',
    'shift click to select range',
    'action bar appears when selected',
    'archive multiple emails',
    'select all 248 conversations',
    'indeterminate checkbox',
  ],
  classification: {
    types: ['interaction-pattern', 'component-pattern'],
    triggers: ['click', 'selection', 'keyboard'],
    motion: ['translation', 'opacity', 'layout-animation'],
    platforms: ['desktop', 'keyboard', 'cross-platform'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Selection is a Set lookup, the toolbar slides with transform and opacity, and removed rows reflow with a transform-only FLIP animation.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Toggling row checkboxes, Shift+click or Shift+Arrow ranges, or the header checkbox',
  difficulty: 'advanced',
  techniques: ['Tri-state checkbox', 'Range selection', 'Contextual action bar', 'Select-all banner', 'Roving tabindex', 'FLIP', 'Live region'],
  cssProperties: ['transform', 'opacity', 'height', 'transition'],
  jsApis: ['HTMLInputElement.indeterminate', 'MouseEvent.shiftKey', 'inert', 'aria-live'],
  parameters: [
    { key: 'selectAllBanner', label: 'Select-All Banner', type: 'boolean', urlKey: 'banner', description: 'Offers to extend the selection to every conversation once the whole page is selected.' },
  ],
  defaults,
  presets: [
    { id: 'full', name: 'With Banner', values: { ...defaults } },
    { id: 'page-only', name: 'Page Only', description: 'Selection stays limited to the loaded page.', values: { selectAllBanner: false } },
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
    baselineLabel: 'Per-row buttons only',
    enhancedLabel: 'Bulk selection',
    description: 'The baseline offers Archive and Delete buttons on each row, so many items mean many clicks; the enhanced list applies one action to everything selected.',
  },
  instruction: 'Tick a few conversations, Shift+click to select a range, or use Space and Shift+Arrow.',
  relatedPatterns: [
    { slug: 'list-item-removal', reason: 'Archiving or deleting selected rows ends with the exit and collapse animation.' },
    { slug: 'swipe-actions', reason: 'The per-item alternative on touch devices.' },
    { slug: 'toast-stack', reason: 'Destructive batch actions usually confirm with an Undo toast.' },
    { slug: 'faceted-filters', reason: 'Filtering and bulk actions are often used together on large lists.' },
    { slug: 'sortable-table', reason: 'Data tables commonly combine sorting with row selection.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
