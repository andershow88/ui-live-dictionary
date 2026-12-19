import { definePattern } from '@/registry/types'

export type BottomSheetConfig = {
  peek: number
  half: number
  full: number
  flick: number
  stiffness: number
  damping: number
  scrim: number
}

export const defaults: BottomSheetConfig = { peek: 25, half: 50, full: 92, flick: 180, stiffness: 320, damping: 30, scrim: 40 }

export default definePattern<BottomSheetConfig>({
  id: 'bottom-sheet',
  slug: 'bottom-sheet',
  number: 53,
  name: 'Bottom Sheet',
  nameStatus: 'established',
  aliases: ['Draggable Bottom Sheet', 'Bottom Drawer', 'Sheet Detents', 'Snap Point Drawer'],
  shortDescription: 'A surface anchored to the bottom edge that is dragged between peek, half and full detents.',
  description:
    'A bottom sheet holds supplementary content at the bottom of a screen. It follows the finger one to one, releases into the nearest detent (peek, half or full) using the release velocity to decide, stretches with resistance beyond its limits, and darkens the content behind it as it rises. Inner content scrolls only when the sheet is fully open, and a labelled handle button offers the same detents to keyboard and assistive-technology users.',
  categories: ['overlays-popovers', 'gestures-dragging'],
  tags: ['bottom sheet', 'detents', 'snap points', 'drag', 'spring', 'rubber band', 'scrim', 'mobile'],
  searchKeywords: [
    'sheet that snaps to half and full height',
    'draggable panel at the bottom of a map',
    'drag handle with snap points',
    'swipe up to expand a sheet',
    'flick a sheet to open it fully',
    'sheet that stretches when pulled past the top',
  ],
  classification: {
    types: ['component-pattern', 'gesture'],
    triggers: ['drag', 'swipe', 'keyboard', 'click'],
    motion: ['translation', 'spring', 'inertia', 'opacity'],
    platforms: ['mobile', 'touch', 'cross-platform'],
    environments: ['react', 'css-js', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'The sheet is moved with a single transform and the scrim with opacity, written directly to the DOM during the drag and the spring. React state changes only when the detent changes.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Dragging or flicking the handle and header, or pressing the handle button and arrow keys',
  difficulty: 'expert',
  techniques: ['Detents (snap points)', 'Velocity projection', 'Rubber banding', 'Spring settling', 'Pointer capture', 'Scroll hand-off'],
  cssProperties: ['transform', 'touch-action', 'overscroll-behavior', 'overflow'],
  jsApis: ['Pointer Events', 'setPointerCapture()', 'ResizeObserver', 'KeyboardEvent.key'],
  parameters: [
    { key: 'peek', label: 'Peek Height', type: 'number', min: 15, max: 35, step: 1, unit: '%', group: 'Detents', urlKey: 'peek', description: 'Height of the lowest detent as a share of the frame.' },
    { key: 'half', label: 'Half Height', type: 'number', min: 40, max: 65, step: 1, unit: '%', group: 'Detents', urlKey: 'half', description: 'Height of the middle detent.' },
    { key: 'full', label: 'Full Height', type: 'number', min: 80, max: 96, step: 1, unit: '%', group: 'Detents', urlKey: 'full', description: 'Height of the top detent; it leaves a strip of the map visible.' },
    { key: 'flick', label: 'Flick Projection', type: 'number', min: 0, max: 400, step: 10, unit: 'ms', group: 'Gesture', urlKey: 'flick', description: 'How far ahead the release velocity is projected when choosing a detent; 0 snaps to the nearest one only.' },
    { key: 'stiffness', label: 'Spring Stiffness', type: 'number', min: 120, max: 600, step: 10, unit: '', group: 'Spring', urlKey: 'stiffness', description: 'Higher values settle faster and feel tighter.' },
    { key: 'damping', label: 'Spring Damping', type: 'number', min: 12, max: 50, step: 1, unit: '', group: 'Spring', urlKey: 'damping', description: 'Lower values overshoot the detent before settling.' },
    { key: 'scrim', label: 'Scrim Strength', type: 'number', min: 10, max: 70, step: 5, unit: '%', urlKey: 'scrim', description: 'Maximum dimming of the map when the sheet is fully open.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', description: 'Tight spring, no visible overshoot.', values: { stiffness: 500, damping: 40 } },
    { id: 'bouncy', name: 'Bouncy', description: 'Soft spring that overshoots slightly.', values: { stiffness: 240, damping: 16 } },
    { id: 'no-projection', name: 'Nearest Only', description: 'Ignores release velocity: only position decides.', values: { flick: 0 } },
    { id: 'compact', name: 'Compact', description: 'Lower detents that leave more of the map visible.', values: { peek: 18, half: 42, full: 84 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: true, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Open or closed',
    enhancedLabel: 'Detents + drag',
    description: 'The baseline is a modal sheet with one fixed height that is either open or closed: it cannot be previewed, dragged or resized.',
  },
  instruction: 'Drag the handle up and release, flick it, or focus the handle and press the arrow keys.',
  relatedPatterns: [
    { slug: 'rubber-band-overscroll', reason: 'The same resistance curve is used when the sheet is pulled past its top and bottom detents.' },
    { slug: 'swipe-actions', reason: 'Another one-to-one touch drag that snaps to resting positions on release.' },
    { slug: 'modal-dialog', reason: 'The baseline here is a modal sheet; this pattern shares its focus and inert rules at the full detent.' },
    { slug: 'side-drawer', reason: 'The same overlay anchored to the side edge instead of the bottom.' },
    { slug: 'drag-lift', reason: 'Direct manipulation feedback while an element follows the pointer.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
