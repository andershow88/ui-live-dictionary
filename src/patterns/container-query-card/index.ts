import { definePattern } from '@/registry/types'

export type ContainerQueryConfig = {
  minWidth: number
  maxWidth: number
  showBreakpoints: boolean
}

export const defaults: ContainerQueryConfig = {
  minWidth: 220,
  maxWidth: 540,
  showBreakpoints: true,
}

export default definePattern<ContainerQueryConfig>({
  id: 'container-query-card',
  slug: 'container-query-card',
  number: 97,
  name: 'Container Query Card',
  nameStatus: 'descriptive',
  aliases: ['Container-Responsive Component', 'Container Queries Layout', 'Component-Level Responsive Design'],
  shortDescription: 'A card that switches between stacked, compact and horizontal layouts based on its container’s width.',
  description:
    'The card’s wrapper is a CSS query container, and @container rules choose the layout from the wrapper’s width rather than the viewport’s. The same component therefore lays itself out correctly in a narrow sidebar, a grid cell or a wide column.',
  categories: ['layout-components'],
  tags: ['container queries', 'responsive', 'card', 'layout', 'resize', 'component', 'breakpoint'],
  searchKeywords: ['card changes layout when container resizes', 'responsive component not viewport', 'container query example', 'card layout depends on parent width', 'css @container', 'resizable container demo'],
  classification: {
    types: ['component-pattern', 'implementation-technique'],
    triggers: ['drag', 'state-change'],
    motion: ['layout-animation'],
    platforms: ['cross-platform'],
    environments: ['native-css', 'react'],
    performance: 'lightweight',
    performanceNote: 'Container queries are evaluated by the browser during layout. Inline-size containment keeps the work local to the container; the cost grows with the number of nested containers, not with the card’s content.',
  },
  interactionLabel: 'Component',
  trigger: 'A change of the container’s width: dragging the resize handle or using the arrow keys',
  difficulty: 'intermediate',
  techniques: ['Container queries', 'Inline-size containment', 'Mobile-first component breakpoints', 'Resizable test frame'],
  cssProperties: ['container-type', 'container-name', '@container', 'flex-direction', 'line-clamp'],
  jsApis: ['ResizeObserver', 'Pointer Events', 'setPointerCapture()'],
  parameters: [
    { key: 'minWidth', label: 'Minimum Width', type: 'number', min: 160, max: 300, step: 10, unit: 'px', urlKey: 'min', description: 'Narrowest width the container can be dragged to.' },
    { key: 'maxWidth', label: 'Maximum Width', type: 'number', min: 400, max: 600, step: 10, unit: 'px', urlKey: 'max', description: 'Widest width the container can be dragged to.' },
    { key: 'showBreakpoints', label: 'Show Breakpoints', type: 'boolean', urlKey: 'bp', description: 'Marks the 320 px and 512 px container breakpoints under the card.' },
  ],
  defaults,
  presets: [
    { id: 'default', name: 'Default', values: { ...defaults } },
    { id: 'sidebar', name: 'Sidebar range', description: 'A narrow range, like a sidebar or a grid cell.', values: { minWidth: 200, maxWidth: 440 } },
    { id: 'clean', name: 'Clean', description: 'No breakpoint markers.', values: { showBreakpoints: false } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Viewport media queries',
    enhancedLabel: 'Container queries',
    description: 'With viewport queries the card keeps its wide layout inside a narrow container and gets cramped; with container queries it restructures itself.',
  },
  instruction: 'Drag the handle at the right edge of the card, or focus it and press the arrow keys.',
  relatedPatterns: [
    { slug: 'resizable-panels', reason: 'Resizable panels are a natural source of container width changes.' },
    { slug: 'master-detail', reason: 'Another layout that adapts to available space, there by switching between side-by-side and pushed views.' },
    { slug: 'snap-carousel', reason: 'Card rows often combine container queries with scroll snapping.' },
    { slug: 'shared-element-transition', reason: 'Cards that change layout can animate between states with shared elements.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
