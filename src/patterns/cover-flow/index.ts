import { definePattern } from '@/registry/types'

export type CoverFlowConfig = {
  rotation: number
  depth: number
  spacing: number
  perspective: number
  stiffness: number
  damping: number
}

export const defaults: CoverFlowConfig = {
  rotation: 55,
  depth: 140,
  spacing: 54,
  perspective: 900,
  stiffness: 170,
  damping: 24,
}

export default definePattern<CoverFlowConfig>({
  id: 'cover-flow',
  slug: 'cover-flow',
  number: 25,
  name: '3D Carousel / Cover Flow',
  nameStatus: 'common',
  originalName: 'Carousel depth',
  aliases: ['3D Carousel', 'Cover Flow', 'Coverflow', 'Perspective Carousel', 'Depth Carousel', 'Layered Carousel'],
  shortDescription: 'A carousel where the centre item faces you and the others recede with rotation, depth and fade.',
  description:
    'Items are laid out along a line in a shared 3D space. The centred item faces the viewer; neighbours are pushed back in depth, rotated towards the centre, scaled down and dimmed. Dragging moves a continuous position, so every item’s transform is a function of its distance from the centre, and releasing snaps to the nearest item using the drag velocity.',
  categories: ['layout-components', 'gestures-dragging', 'visual-effects'],
  tags: ['carousel', '3d', 'perspective', 'depth', 'rotation', 'cover flow', 'coverflow', 'snap', 'drag', 'album', 'gallery'],
  searchKeywords: [
    'carousel',
    'cover flow',
    '3d carousel',
    'coverflow',
    'album cover carousel',
    'perspective carousel',
    'carousel with depth',
    'rotating gallery',
    'swipe through covers',
  ],
  classification: {
    types: ['component-pattern', 'visual-effect', 'interaction-pattern'],
    triggers: ['drag', 'click', 'keyboard', 'swipe'],
    motion: ['perspective', 'rotation', 'translation', 'scale', 'opacity', 'spring'],
    platforms: ['cross-platform', 'desktop', 'touch', 'pointer', 'keyboard'],
    environments: ['css-js', 'react', 'motion-react'],
    performance: 'moderate',
    performanceNote:
      'Every visible item gets a 3D transform and an opacity per frame while moving. Transforms stay on the compositor, but many large layers with 3D contexts cost GPU memory; limit the number of rendered items.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Dragging or swiping the carousel, clicking a side item, or arrow keys',
  difficulty: 'advanced',
  techniques: ['CSS perspective', 'preserve-3d', 'Distance-driven transforms', 'Velocity-based snapping', 'Spring settle', 'Keyboard navigation'],
  cssProperties: ['perspective', 'transform-style', 'transform', 'rotateY()', 'translate3d()', 'opacity', 'z-index'],
  jsApis: ['Pointer Events', 'setPointerCapture()', 'KeyboardEvent', 'requestAnimationFrame()'],
  parameters: [
    { key: 'rotation', label: 'Side Rotation', type: 'number', min: 0, max: 80, step: 1, unit: 'deg', urlKey: 'rot', description: 'Y rotation of items next to the centre.' },
    { key: 'depth', label: 'Depth', type: 'number', min: 0, max: 320, step: 5, unit: 'px', urlKey: 'depth', description: 'How far items next to the centre are pushed back along the z axis.' },
    { key: 'spacing', label: 'Side Spacing', type: 'number', min: 20, max: 120, step: 2, unit: 'px', urlKey: 'gap', description: 'Distance between the stacked items on each side.' },
    { key: 'perspective', label: 'Perspective', type: 'number', min: 300, max: 2000, step: 50, unit: 'px', urlKey: 'persp', description: 'Distance of the viewer from the scene; lower values exaggerate depth.' },
    { key: 'stiffness', label: 'Snap Stiffness', type: 'number', min: 60, max: 500, step: 10, unit: '', group: 'Snap spring', urlKey: 'stiffness', description: 'How strongly the carousel is pulled to the selected item.' },
    { key: 'damping', label: 'Snap Damping', type: 'number', min: 8, max: 50, step: 1, unit: '', group: 'Snap spring', urlKey: 'damping', description: 'Lower damping lets the carousel overshoot slightly before settling.' },
  ],
  defaults,
  presets: [
    { id: 'classic', name: 'Classic', description: 'Strong rotation and depth.', values: { ...defaults } },
    { id: 'subtle', name: 'Subtle', description: 'Gentle depth for product galleries.', values: { rotation: 30, depth: 80, spacing: 70, perspective: 1200, stiffness: 200, damping: 28 } },
    { id: 'dramatic', name: 'Dramatic', values: { rotation: 70, depth: 240, spacing: 44, perspective: 700, stiffness: 150, damping: 20 } },
    { id: 'snappy', name: 'Snappy', values: { rotation: 50, depth: 120, spacing: 56, perspective: 900, stiffness: 320, damping: 30 } },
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
    baselineLabel: 'Flat carousel',
    enhancedLabel: '3D carousel',
    description: 'The flat version slides equally sized items in a row; the 3D version adds perspective, rotation, depth, scale and opacity based on each item’s distance from the centre.',
  },
  instruction: 'Drag the covers, click a side cover, or use the arrow keys.',
  relatedPatterns: [
    { slug: 'tilt-card', reason: 'Also uses CSS perspective and rotation for depth.' },
    { slug: 'rubber-band-overscroll', reason: 'The same elastic resistance applies when the carousel is dragged past its ends.' },
    { slug: 'drag-lift', reason: 'Another drag interaction with velocity-aware release and spring settling.' },
    { slug: 'sliding-indicator', reason: 'Shares the idea of an element moving between discrete positions with a spring.' },
    { slug: 'snap-carousel', reason: 'A flat carousel built on native scrolling and CSS scroll snap.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
