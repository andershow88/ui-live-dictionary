import { definePattern } from '@/registry/types'

export type PopoverConfig = {
  placement: 'bottom' | 'top' | 'right' | 'left'
  gap: number
  margin: number
  arrow: boolean
  flip: boolean
  shift: boolean
}

export const defaults: PopoverConfig = { placement: 'bottom', gap: 10, margin: 12, arrow: true, flip: true, shift: true }

export default definePattern<PopoverConfig>({
  id: 'popover',
  slug: 'popover',
  number: 54,
  name: 'Popover',
  nameStatus: 'established',
  aliases: ['Anchored Popover', 'Popup Panel', 'Floating Panel'],
  shortDescription: 'A non-modal panel anchored to its trigger that flips and shifts to stay in view and closes on light dismiss.',
  description:
    'A popover is a small, non-modal surface that opens next to the control that triggered it. It is positioned relative to the trigger with an arrow, flips to the opposite side or shifts along the edge when it would be clipped, closes with Escape or a click outside (light dismiss), moves focus inside when it opens and returns it to the trigger when it closes.',
  categories: ['overlays-popovers', 'buttons-controls'],
  tags: ['popover', 'anchor', 'arrow', 'flip', 'shift', 'light dismiss', 'non-modal', 'aria-expanded'],
  searchKeywords: [
    'panel that opens next to a button',
    'popup anchored to a trigger with an arrow',
    'popover flips when there is no room',
    'close popup when clicking outside',
    'popover keeps inside the window',
    'share menu that opens below a button',
  ],
  classification: {
    types: ['component-pattern'],
    triggers: ['click', 'keyboard', 'focus'],
    motion: ['scale', 'opacity', 'translation'],
    platforms: ['cross-platform', 'keyboard', 'pointer'],
    environments: ['react', 'css-js', 'browser-apis', 'native-css'],
    performance: 'lightweight',
    performanceNote: 'Placement is measured once on open from the trigger and container rectangles; the entrance animates only opacity and transform.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Activating a button with aria-expanded, such as “Share” or “Comment”',
  difficulty: 'intermediate',
  techniques: ['Anchored positioning', 'Flip and shift collision handling', 'Light dismiss', 'Focus return', 'aria-expanded / aria-controls'],
  cssProperties: ['position-anchor', 'anchor()', 'position-try-fallbacks', 'transform-origin', 'transform', 'opacity'],
  jsApis: ['Popover API', 'getBoundingClientRect()', 'HTMLElement.focus()', 'KeyboardEvent.key'],
  parameters: [
    {
      key: 'placement',
      label: 'Preferred Side',
      type: 'select',
      options: [
        { value: 'bottom', label: 'Bottom' },
        { value: 'top', label: 'Top' },
        { value: 'right', label: 'Right' },
        { value: 'left', label: 'Left' },
      ],
      urlKey: 'side',
      description: 'The side of the trigger the popover tries first.',
    },
    { key: 'gap', label: 'Trigger Gap', type: 'number', min: 4, max: 20, step: 1, unit: 'px', urlKey: 'gap', description: 'Distance between the trigger and the popover (the arrow sits in this gap).' },
    { key: 'margin', label: 'Edge Margin', type: 'number', min: 4, max: 28, step: 1, unit: 'px', urlKey: 'margin', description: 'Minimum distance the popover keeps from the window edge.' },
    { key: 'arrow', label: 'Arrow', type: 'boolean', urlKey: 'arrow', description: 'Shows an arrow that keeps pointing at the trigger after the popover shifts.' },
    { key: 'flip', label: 'Flip', type: 'boolean', urlKey: 'flip', description: 'Opens on the opposite side when the preferred side has too little room.' },
    { key: 'shift', label: 'Shift', type: 'boolean', urlKey: 'shift', description: 'Slides the popover along the edge so it stays inside the window.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'top', name: 'Prefer Top', description: 'Tries above the trigger first.', values: { placement: 'top' } },
    { id: 'side', name: 'Side Popover', description: 'Opens beside the trigger and flips horizontally.', values: { placement: 'left' } },
    { id: 'tight', name: 'Tight', description: 'Smaller gap and margin.', values: { gap: 6, margin: 6 } },
    { id: 'no-collision', name: 'No Collision Handling', description: 'Flip and shift off: the popover can be clipped.', values: { flip: false, shift: false } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Ignores the edge',
    enhancedLabel: 'Flip + shift',
    description: 'The baseline always opens below the trigger, aligned to its left edge, so near the window edge it is clipped. It also has no arrow, Escape or outside-click dismissal.',
  },
  instruction: 'Open Share and Comment, then close them with Escape or by clicking outside.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'A menu is a popover with menu semantics and roving focus.' },
    { slug: 'origin-aware-menu', reason: 'Uses the same trigger-relative placement, with a transform origin that follows the trigger.' },
    { slug: 'tooltip', reason: 'The hover/focus variant: non-interactive, anchored and dismissed with Escape.' },
    { slug: 'hover-card', reason: 'A richer preview that opens on hover or focus rather than click.' },
    { slug: 'modal-dialog', reason: 'The modal alternative when the page behind must not be usable.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
