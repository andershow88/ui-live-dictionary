import { definePattern } from '@/registry/types'

export type SwipeActionsConfig = {
  actionWidth: number
  commitThreshold: number
  resistance: number
  stiffness: number
  damping: number
}

export const defaults: SwipeActionsConfig = {
  actionWidth: 72,
  commitThreshold: 55,
  resistance: 0.6,
  stiffness: 420,
  damping: 36,
}

export default definePattern<SwipeActionsConfig>({
  id: 'swipe-actions',
  slug: 'swipe-actions',
  number: 22,
  name: 'Swipe Actions',
  nameStatus: 'established',
  originalName: 'Swipe actions',
  aliases: ['Swipe to Reveal', 'Swipe to Delete', 'Slide to Reveal Actions', 'Swipeable List Row', 'Leading and Trailing Swipe Actions'],
  shortDescription: 'Swiping a list row sideways reveals contextual actions; a long swipe commits the first one.',
  description:
    'A list row follows a horizontal pointer or touch drag and uncovers action buttons behind it: leading actions on a swipe to the right, trailing actions on a swipe to the left. Releasing past the reveal width snaps the actions open, a long swipe past a threshold commits the primary action, and pulling beyond the limit meets rubber-band resistance.',
  categories: ['gestures-dragging', 'layout-components'],
  tags: ['swipe', 'row', 'list', 'archive', 'delete', 'pin', 'mark as read', 'touch', 'gesture', 'reveal', 'leading', 'trailing'],
  searchKeywords: [
    'swipe',
    'swipe to delete',
    'swipe actions',
    'slide to reveal',
    'swipe to archive',
    'swipe list item',
    'swipeable row',
    'mail swipe',
    'reveal buttons behind row',
  ],
  classification: {
    types: ['gesture', 'component-pattern', 'interaction-pattern'],
    triggers: ['swipe', 'drag', 'keyboard'],
    motion: ['translation', 'spring', 'inertia', 'layout-animation'],
    platforms: ['mobile', 'touch', 'pointer', 'desktop', 'keyboard'],
    environments: ['css-js', 'react', 'waapi', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'Only the front layer is translated with transform while dragging; the action layers are clipped, and the row collapse after a commit animates one element’s height.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Horizontal swipe or drag on a row; arrow keys on a focused row',
  difficulty: 'advanced',
  techniques: ['Direction locking', 'Rubber-band resistance', 'Velocity-based snapping', 'Full-swipe commit threshold', 'Height-collapse exit', 'Undo'],
  cssProperties: ['transform', 'touch-action', 'overflow', 'height', 'visibility'],
  jsApis: ['Pointer Events', 'setPointerCapture()', 'Element.animate()', 'KeyboardEvent'],
  parameters: [
    { key: 'actionWidth', label: 'Action Width', type: 'number', min: 56, max: 96, step: 2, unit: 'px', urlKey: 'aw', description: 'Width of each revealed action button.' },
    { key: 'commitThreshold', label: 'Full-Swipe Threshold', type: 'number', min: 35, max: 85, step: 1, unit: '%', urlKey: 'commit', description: 'Share of the row width that must be crossed to commit the first action on release.' },
    { key: 'resistance', label: 'Overshoot Resistance', type: 'number', min: 0.2, max: 1, step: 0.05, unit: '', urlKey: 'resist', description: 'How closely the row follows the finger past the revealed actions; lower values feel heavier.' },
    { key: 'stiffness', label: 'Snap Stiffness', type: 'number', min: 100, max: 900, step: 10, unit: '', group: 'Spring', urlKey: 'stiffness', description: 'How fast the row snaps open, closed or off screen.' },
    { key: 'damping', label: 'Snap Damping', type: 'number', min: 10, max: 60, step: 1, unit: '', group: 'Spring', urlKey: 'damping', description: 'Lower damping lets the row overshoot slightly when it snaps.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'firm', name: 'Firm', description: 'Heavier resistance and a higher commit threshold prevent accidental actions.', values: { actionWidth: 80, commitThreshold: 70, resistance: 0.4, stiffness: 520, damping: 40 } },
    { id: 'light', name: 'Light', description: 'Follows the finger closely and commits early.', values: { actionWidth: 68, commitThreshold: 45, resistance: 0.9, stiffness: 380, damping: 32 } },
    { id: 'bouncy', name: 'Bouncy', values: { actionWidth: 72, commitThreshold: 55, resistance: 0.6, stiffness: 300, damping: 18 } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: false,
    stepThrough: false,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  instruction: 'Drag a row left or right, or focus a row and press the arrow keys.',
  relatedPatterns: [
    { slug: 'list-item-removal', reason: 'The exit and collapse that follows a committed Archive or Delete action.' },
    { slug: 'drag-lift', reason: 'Another direct-manipulation gesture on list rows.' },
    { slug: 'rubber-band-overscroll', reason: 'The same elastic resistance applied to a scroll boundary.' },
    { slug: 'toast-stack', reason: 'Often used to confirm an action and offer Undo.' },
    { slug: 'bulk-selection', reason: 'Acting on many rows at once, instead of one row at a time by swiping.' },
    { slug: 'pull-to-refresh', reason: 'Another touch gesture on a list: pulling down past the top to load newer items.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
