import { definePattern } from '@/registry/types'

export type TreeViewConfig = {
  duration: number
  indent: number
  guides: boolean
  typeAheadDelay: number
}

export const defaults: TreeViewConfig = {
  duration: 240,
  indent: 18,
  guides: true,
  typeAheadDelay: 700,
}

export default definePattern<TreeViewConfig>({
  id: 'tree-view',
  slug: 'tree-view',
  number: 68,
  name: 'Tree View',
  nameStatus: 'established',
  aliases: ['Treeview', 'File Tree', 'Nested Tree', 'Hierarchical List', 'Folder Tree'],
  shortDescription: 'Expandable hierarchy with height animation, indentation guides and the full APG keyboard model.',
  description:
    'A project explorer where folders expand and collapse with a height animation and a rotating chevron. It implements the WAI-ARIA tree view keyboard model (arrows, Home/End, type-ahead, Enter) with roving tabindex and exposes aria-expanded, aria-level, aria-setsize, aria-posinset and aria-selected.',
  categories: ['data-display', 'navigation'],
  tags: ['tree', 'treeview', 'file explorer', 'hierarchy', 'expand collapse', 'roving tabindex', 'aria-expanded', 'type-ahead', 'nested'],
  searchKeywords: ['file explorer sidebar', 'expand collapse folders', 'nested folders', 'tree keyboard navigation', 'arrow keys in tree', 'collapsible hierarchy', 'project file tree'],
  classification: {
    types: ['component-pattern', 'navigation-pattern', 'accessibility-pattern'],
    triggers: ['click', 'keyboard', 'focus'],
    motion: ['layout-animation', 'rotation'],
    platforms: ['desktop', 'keyboard', 'cross-platform'],
    environments: ['react', 'css-js', 'native-css'],
    performance: 'lightweight',
    performanceNote: 'Expanding animates a grid track, which causes layout for the animated group only; the chevron animates transform. Very large trees should render only visible nodes.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Clicking a node or using the arrow, Home, End, type-ahead and Enter keys',
  difficulty: 'advanced',
  techniques: ['Roving tabindex', 'ARIA tree roles', 'Visible-node flattening', 'Type-ahead', 'Grid-row height transition', 'State-driven focus ring'],
  cssProperties: ['grid-template-rows', 'transform', 'visibility', 'transition'],
  jsApis: ['aria-expanded', 'aria-level', 'aria-setsize', 'aria-posinset', 'aria-selected', 'HTMLElement.focus()'],
  parameters: [
    { key: 'duration', label: 'Expand Duration', type: 'number', min: 0, max: 500, step: 20, unit: 'ms', urlKey: 'duration', description: 'How long a folder takes to expand or collapse.' },
    { key: 'indent', label: 'Indentation', type: 'number', min: 12, max: 28, step: 2, unit: 'px', urlKey: 'indent', description: 'Horizontal offset added per nesting level.' },
    { key: 'guides', label: 'Indentation Guides', type: 'boolean', urlKey: 'guides', description: 'Draws a vertical line for each expanded group.' },
    { key: 'typeAheadDelay', label: 'Type-ahead Reset', type: 'number', min: 300, max: 1500, step: 100, unit: 'ms', urlKey: 'typeahead', description: 'Pause after which typed characters start a new search.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { duration: 140, indent: 16, guides: true, typeAheadDelay: 600 } },
    { id: 'relaxed', name: 'Relaxed', description: 'Slower animation and wider indentation.', values: { duration: 360, indent: 24, guides: true, typeAheadDelay: 900 } },
    { id: 'plain', name: 'Plain', description: 'No guides.', values: { duration: 200, indent: 18, guides: false, typeAheadDelay: 700 } },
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
    baselineLabel: 'Nested lists, no keyboard model',
    enhancedLabel: 'Tree view',
    description: 'The baseline shows every folder expanded with unfocusable rows; the tree collapses branches and supports the full keyboard model.',
  },
  instruction: 'Click folders, or Tab into the tree and use the arrow keys, Home, End and typed letters.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'Another composite widget with a roving focus keyboard model.' },
    { slug: 'sliding-indicator', reason: 'Also shows the current position in a navigation structure.' },
    { slug: 'sticky-navigation', reason: 'Trees are a common building block of sidebar navigation.' },
    { slug: 'virtualized-list', reason: 'Large trees are virtualized as a flat list of visible nodes.' },
    { slug: 'sortable-table', reason: 'The other data-display pattern with a defined keyboard model in this collection.' },
    { slug: 'roving-tabindex', reason: 'The keyboard technique the tree uses: a single tab stop, with arrow keys moving focus between items.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
