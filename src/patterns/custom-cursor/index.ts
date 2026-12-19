import { definePattern } from '@/registry/types'

export type CustomCursorConfig = {
  cursorSize: number
  stiffness: number
  damping: number
  hoverScale: number
  magneticStrength: number
  showLabels: boolean
}

export const defaults: CustomCursorConfig = {
  cursorSize: 30,
  stiffness: 260,
  damping: 26,
  hoverScale: 1.8,
  magneticStrength: 0.45,
  showLabels: true,
}

export default definePattern<CustomCursorConfig>({
  id: 'custom-cursor',
  slug: 'custom-cursor',
  number: 8,
  name: 'Custom Cursor',
  nameStatus: 'established',
  originalName: 'Custom cursor',
  aliases: ['Cursor Follower', 'Mouse Follower', 'Cursor Morphing', 'Context-Aware Cursor', 'Magnetic Cursor', 'Animated Cursor'],
  shortDescription: 'A cursor that follows the pointer and morphs, labels and snaps depending on what it is over.',
  description:
    'Inside a defined area, the native cursor is hidden and replaced by an element that follows the pointer with spring lag. It grows over links, shows a label over media, snaps magnetically to icon buttons and shrinks while pressed. The effect is restricted to the preview area.',
  categories: ['hover-pointer', 'visual-effects'],
  tags: ['cursor', 'follower', 'magnetic', 'hover', 'pointer', 'spring', 'morph', 'label'],
  searchKeywords: [
    'custom cursor',
    'cursor follower',
    'mouse follower',
    'cursor that changes on hover',
    'cursor shows play label',
    'cursor sticks to buttons',
    'replace mouse cursor',
    'animated cursor',
  ],
  classification: {
    types: ['visual-effect', 'interaction-pattern'],
    triggers: ['pointer-movement', 'hover', 'press'],
    motion: ['translation', 'scale', 'spring'],
    platforms: ['desktop', 'pointer'],
    environments: ['css-js', 'react', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'The follower only changes transform, size and opacity; the loop runs only while it is moving. Reading target rectangles only when the context changes keeps layout cost low.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer movement, entering interactive elements, and pressing',
  difficulty: 'advanced',
  techniques: ['Spring follower', 'Context detection with data attributes', 'Magnetic snapping', 'Scoped cursor: none'],
  cssProperties: ['cursor', 'pointer-events', 'transform', 'border-radius', 'will-change'],
  jsApis: ['Pointer Events', 'Element.closest()', 'getBoundingClientRect()', 'requestAnimationFrame()'],
  parameters: [
    { key: 'cursorSize', label: 'Cursor Size', type: 'number', min: 16, max: 56, step: 1, unit: 'px', urlKey: 'size', description: 'Diameter of the follower at rest.' },
    { key: 'hoverScale', label: 'Link Scale', type: 'number', min: 1, max: 3, step: 0.1, unit: '×', urlKey: 'scale', description: 'How much the cursor grows over links.' },
    { key: 'magneticStrength', label: 'Magnetic Pull', type: 'number', min: 0, max: 1, step: 0.05, unit: '', urlKey: 'magnet', description: 'How far the cursor is pulled to the centre of a magnetic element (0 = not at all, 1 = fully centred).' },
    { key: 'stiffness', label: 'Follow Stiffness', type: 'number', min: 80, max: 800, step: 10, unit: '', group: 'Spring', urlKey: 'stiffness', description: 'Higher stiffness makes the follower track the pointer more tightly.' },
    { key: 'damping', label: 'Follow Damping', type: 'number', min: 8, max: 60, step: 1, unit: '', group: 'Spring', urlKey: 'damping', description: 'Higher damping reduces overshoot and wobble.' },
    { key: 'showLabels', label: 'Show Labels', type: 'boolean', urlKey: 'labels', description: 'Shows a text label such as “Play” or “View” over media.' },
  ],
  defaults,
  presets: [
    { id: 'tight', name: 'Tight', description: 'Barely any lag.', values: { stiffness: 600, damping: 40, hoverScale: 1.6, magneticStrength: 0.3 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'floaty', name: 'Floaty', description: 'Soft, lagging follow.', values: { stiffness: 120, damping: 18, hoverScale: 2, magneticStrength: 0.5 } },
    { id: 'magnetic', name: 'Magnetic', description: 'Strong snapping to controls.', values: { stiffness: 300, damping: 28, magneticStrength: 0.85 } },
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
    baselineLabel: 'System cursor',
    enhancedLabel: 'Custom cursor',
    description: 'The native cursor gives no context; the custom cursor changes with what the pointer is over.',
  },
  instruction: 'Move your pointer over the links, the images and the round buttons, and press down.',
  relatedPatterns: [
    { slug: 'magnetic-button', reason: 'The magnetic snapping here is the cursor-side counterpart of a button that moves toward the pointer.' },
    { slug: 'hover-feedback', reason: 'The conventional alternative: changing the element instead of the cursor.' },
    { slug: 'pointer-spotlight', reason: 'Another pointer-following visual that lights the surface instead of replacing the cursor.' },
    { slug: 'tilt-card', reason: 'Also maps pointer position to a visual response.' },
    { slug: 'velocity-tilt', reason: 'Responds to pointer speed rather than position.' },
    { slug: 'live-cursors', reason: 'Other people’s cursors drawn on a shared canvas, labelled with their names.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
