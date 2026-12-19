import { definePattern } from '@/registry/types'

export type SideDrawerConfig = {
  side: 'right' | 'left'
  width: number
  duration: number
  scrim: number
}

export const defaults: SideDrawerConfig = { side: 'right', width: 320, duration: 280, scrim: 35 }

export default definePattern<SideDrawerConfig>({
  id: 'side-drawer',
  slug: 'side-drawer',
  number: 52,
  name: 'Side Drawer',
  nameStatus: 'common',
  aliases: ['Slide-over Panel', 'Off-canvas Panel', 'Slide-out Panel'],
  shortDescription: 'A panel that slides in from the screen edge over a scrim, holding filters, details or navigation.',
  description:
    'A side drawer is a panel anchored to the left or right edge that slides over the page to hold secondary content such as filters, record details or navigation. A scrim dims the page, focus moves into the panel, the panel scrolls independently, and Escape, the close button or the scrim dismisses it and returns focus to the opener.',
  categories: ['overlays-popovers', 'navigation'],
  tags: ['drawer', 'panel', 'slide-over', 'off-canvas', 'scrim', 'filters', 'edge'],
  searchKeywords: [
    'panel slides in from the right',
    'filters panel that slides over the page',
    'off canvas sidebar with overlay',
    'slide out details panel',
    'side panel with backdrop',
    'drawer closes on escape or backdrop click',
  ],
  classification: {
    types: ['component-pattern', 'navigation-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['translation', 'opacity'],
    platforms: ['cross-platform', 'keyboard'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'The panel is moved with transform and the scrim fades with opacity, so neither triggers layout. The page underneath does not reflow.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Activating a toolbar button such as “Filters”, or selecting a row to see its details',
  difficulty: 'beginner',
  techniques: ['Transform slide', 'Scrim', 'Focus management', 'Inert background', 'Independent scroll region'],
  cssProperties: ['transform', 'opacity', 'visibility', 'overscroll-behavior'],
  jsApis: ['HTMLElement.focus()', 'HTMLElement.inert', 'KeyboardEvent.key'],
  parameters: [
    {
      key: 'side',
      label: 'Edge',
      type: 'segmented',
      options: [
        { value: 'right', label: 'Right' },
        { value: 'left', label: 'Left' },
      ],
      urlKey: 'side',
      description: 'Which edge the panel slides in from; end-edge panels suit details, start-edge panels suit navigation.',
    },
    { key: 'width', label: 'Panel Width', type: 'number', min: 240, max: 420, step: 10, unit: 'px', urlKey: 'width', description: 'Width of the panel; it never exceeds 88% of the available space.' },
    { key: 'duration', label: 'Transition Duration', type: 'number', min: 0, max: 500, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the slide and the scrim fade.' },
    { key: 'scrim', label: 'Scrim Strength', type: 'number', min: 10, max: 60, step: 5, unit: '%', urlKey: 'scrim', description: 'How strongly the page behind the panel is dimmed.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'wide', name: 'Wide Panel', description: 'Roomier panel for forms and details.', values: { width: 400 } },
    { id: 'start-edge', name: 'Start Edge', description: 'Slides in from the left, as navigation drawers do.', values: { side: 'left', width: 300 } },
    { id: 'snappy', name: 'Snappy', values: { duration: 160, scrim: 30 } },
    { id: 'calm', name: 'Calm', values: { duration: 380, scrim: 45 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Pushes the layout',
    enhancedLabel: 'Side drawer',
    description: 'The baseline panel appears instantly, has no scrim, pushes the list aside, and can only be closed with its button.',
  },
  instruction: 'Open Filters, pick an option, then dismiss the panel with Escape or by clicking the scrim.',
  relatedPatterns: [
    { slug: 'modal-dialog', reason: 'Uses the same focus-in, inert-background and focus-return rules, centred instead of edge-anchored.' },
    { slug: 'bottom-sheet', reason: 'The same idea anchored to the bottom edge, with draggable detents for touch.' },
    { slug: 'sticky-navigation', reason: 'Navigation drawers are the small-screen counterpart of persistent navigation.' },
    { slug: 'popover', reason: 'A non-modal alternative when the filters are small and the page should stay usable.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
