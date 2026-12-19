import { definePattern } from '@/registry/types'

export type DragLiftConfig = {
  liftScale: number
  rotation: number
  elevation: number
  stiffness: number
  damping: number
  reorderDuration: number
}

export const defaults: DragLiftConfig = {
  liftScale: 1.03,
  rotation: 2,
  elevation: 28,
  stiffness: 420,
  damping: 30,
  reorderDuration: 260,
}

export default definePattern<DragLiftConfig>({
  id: 'drag-lift',
  slug: 'drag-lift',
  number: 21,
  name: 'Drag Lift Feedback',
  nameStatus: 'descriptive',
  originalName: 'Drag lift',
  aliases: ['Lift on Drag', 'Drag and Drop Reorder Feedback', 'Draggable Card Elevation', 'Sortable List Drag', 'Pick-up and Drop Animation'],
  shortDescription: 'A grabbed item lifts off its surface, other items make room, and it settles into the drop slot.',
  description:
    'When an item is grabbed it scales up slightly, gains a larger shadow and a small rotation so it appears to hover above the list. It follows the pointer while the remaining items slide apart to make room. On release it springs into its new slot and the shadow, scale and rotation return to rest.',
  categories: ['gestures-dragging', 'microinteractions'],
  tags: ['drag', 'lift', 'elevation', 'shadow', 'reorder', 'sortable', 'drop', 'flip', 'spring', 'kanban'],
  searchKeywords: [
    'drag',
    'drag and drop',
    'lift on drag',
    'reorder',
    'reorder list by dragging',
    'card lifts when dragged',
    'sortable list animation',
    'drag handle feedback',
    'kanban card drag',
  ],
  classification: {
    types: ['gesture', 'microinteraction', 'interaction-pattern'],
    triggers: ['drag', 'press', 'keyboard'],
    motion: ['translation', 'scale', 'rotation', 'spring', 'layout-animation'],
    platforms: ['desktop', 'mobile', 'touch', 'pointer', 'keyboard'],
    environments: ['css-js', 'react', 'waapi', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'The lifted item and the displaced siblings are moved with transform only, so the compositor can animate them. Hit testing during the drag reads layout offsets of a handful of rows.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Pressing and dragging an item, or Space and arrow keys on a focused item',
  difficulty: 'advanced',
  techniques: ['Pointer capture', 'FLIP layout animation', 'Spring settle', 'Elevation shadow', 'Midpoint hit testing'],
  cssProperties: ['transform', 'box-shadow', 'touch-action', 'cursor', 'z-index'],
  jsApis: ['Pointer Events', 'setPointerCapture()', 'Element.animate()', 'getBoundingClientRect()', 'KeyboardEvent'],
  parameters: [
    { key: 'liftScale', label: 'Lift Scale', type: 'number', min: 1, max: 1.12, step: 0.005, unit: '×', precision: 3, urlKey: 'scale', description: 'How much the grabbed item grows while it is lifted.' },
    { key: 'rotation', label: 'Lift Rotation', type: 'number', min: 0, max: 8, step: 0.5, unit: 'deg', urlKey: 'rot', description: 'Tilt applied to the lifted item to suggest it is held in the hand.' },
    { key: 'elevation', label: 'Shadow Elevation', type: 'number', min: 0, max: 60, step: 1, unit: 'px', urlKey: 'elev', description: 'Blur radius of the shadow under the lifted item; larger values read as higher.' },
    { key: 'stiffness', label: 'Settle Stiffness', type: 'number', min: 100, max: 900, step: 10, unit: '', group: 'Drop spring', urlKey: 'stiffness', description: 'Higher stiffness pulls the dropped item into its slot faster.' },
    { key: 'damping', label: 'Settle Damping', type: 'number', min: 8, max: 60, step: 1, unit: '', group: 'Drop spring', urlKey: 'damping', description: 'Lower damping lets the item overshoot its slot slightly before settling.' },
    { key: 'reorderDuration', label: 'Make-Room Duration', type: 'number', min: 0, max: 600, step: 10, unit: 'ms', urlKey: 'room', description: 'Duration of the FLIP animation that slides the other items out of the way.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'Quiet feedback for dense lists.', values: { liftScale: 1.015, rotation: 0, elevation: 16, stiffness: 520, damping: 38, reorderDuration: 200 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'playful', name: 'Playful', description: 'Larger lift, visible tilt and a bouncy drop.', values: { liftScale: 1.07, rotation: 4, elevation: 44, stiffness: 300, damping: 16, reorderDuration: 320 } },
    { id: 'snappy', name: 'Snappy', values: { liftScale: 1.03, rotation: 1.5, elevation: 24, stiffness: 700, damping: 40, reorderDuration: 160 } },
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
    baselineLabel: 'No lift feedback',
    enhancedLabel: 'Lift and settle',
    description: 'Without feedback the item slides flat under the pointer, the list jumps when the order changes and the item snaps into place on release.',
  },
  instruction: 'Press and drag a task to reorder the list, or focus one and press Space, then use the arrow keys.',
  relatedPatterns: [
    { slug: 'list-item-removal', reason: 'Uses the same FLIP technique to let remaining items fill a gap.' },
    { slug: 'swipe-actions', reason: 'Another direct-manipulation gesture on list rows.' },
    { slug: 'rubber-band-overscroll', reason: 'Shares drag handling and spring-based release behaviour.' },
    { slug: 'tilt-card', reason: 'Also uses rotation and depth to make a card feel physical.' },
    { slug: 'shared-element-transition', reason: 'Related layout-aware motion that preserves identity between states.' },
    { slug: 'file-dropzone', reason: 'A drop target for files dragged in from outside the page, with feedback for valid and invalid files.' },
    { slug: 'resizable-panels', reason: 'Another drag interaction: moving a separator to resize the panes on either side.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
