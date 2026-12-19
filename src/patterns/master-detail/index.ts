import { definePattern } from '@/registry/types'

export type MasterDetailConfig = {
  breakpoint: number
  duration: number
  selectFirst: boolean
}

export const defaults: MasterDetailConfig = {
  breakpoint: 520,
  duration: 300,
  selectFirst: true,
}

export default definePattern<MasterDetailConfig>({
  id: 'master-detail',
  slug: 'master-detail',
  number: 70,
  name: 'List–Detail Layout',
  nameStatus: 'common',
  aliases: ['Master–Detail', 'Master Detail Layout', 'List Detail View', 'Split View Navigation'],
  shortDescription: 'A list beside its selected item on wide layouts; a pushed detail view with Back on narrow ones.',
  description:
    'A list and a detail pane share one selection. On a wide container they sit side by side and selecting an item updates the detail in place. On a narrow container the detail is pushed in as its own view with a Back button, and Back returns to the list with the previous item still highlighted.',
  categories: ['layout-components', 'navigation'],
  tags: ['master detail', 'list detail', 'split view', 'inbox', 'responsive', 'push navigation', 'back button', 'selection'],
  searchKeywords: ['email list with preview pane', 'list on left detail on right', 'push detail view on mobile', 'back button returns to list', 'split view collapses on small screens', 'inbox layout'],
  classification: {
    types: ['component-pattern', 'navigation-pattern'],
    triggers: ['selection', 'click', 'keyboard', 'state-change'],
    motion: ['translation', 'layout-animation'],
    platforms: ['cross-platform', 'keyboard'],
    environments: ['css-js', 'react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'The push is a transform on one strip containing both panes, so the compositor animates it. Selection changes re-render only the rows that change state and the detail.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Selecting a list item; pressing Back in the narrow layout; changing the container width',
  difficulty: 'intermediate',
  techniques: ['Shared selection state', 'Container-width layout switch', 'Push navigation strip', 'Inert hidden pane', 'Focus management'],
  cssProperties: ['transform', 'transition', 'container-type', 'overflow'],
  jsApis: ['ResizeObserver', 'inert', 'aria-activedescendant', 'KeyboardEvent'],
  parameters: [
    { key: 'breakpoint', label: 'Split Breakpoint', type: 'number', min: 360, max: 720, step: 10, unit: 'px', urlKey: 'bp', description: 'Container width at which the layout changes between side by side and pushed views.' },
    { key: 'duration', label: 'Push Duration', type: 'number', min: 0, max: 500, step: 10, unit: 'ms', urlKey: 'dur', description: 'Length of the slide when the detail is pushed in or popped out.' },
    { key: 'selectFirst', label: 'Select First Item', type: 'boolean', urlKey: 'first', description: 'Selects the first message in the wide layout so the detail is never empty.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', description: 'A quick push.', values: { duration: 180 } },
    { id: 'relaxed', name: 'Relaxed', description: 'A slower, softer push.', values: { duration: 420 } },
    { id: 'empty', name: 'Empty start', description: 'Nothing selected until the user chooses.', values: { selectFirst: false } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: true, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Separate pages',
    enhancedLabel: 'List–detail',
    description: 'The baseline opens every message as a separate page at all sizes and forgets the selection on return; the list–detail layout adapts to the space and keeps your place.',
  },
  instruction: 'Click a message, press Up and Down in the list, then switch the demo to Narrow.',
  relatedPatterns: [
    { slug: 'shared-element-transition', reason: 'A different way to connect a list item to its detail, by animating one element between them.' },
    { slug: 'sliding-indicator', reason: 'Another navigation pattern where a moving highlight shows where you are.' },
    { slug: 'resizable-panels', reason: 'The split layout can be made user-resizable with a window splitter.' },
    { slug: 'container-query-card', reason: 'Uses the same idea of adapting to the container width rather than the viewport.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
