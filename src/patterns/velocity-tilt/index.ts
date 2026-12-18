import { definePattern } from '@/registry/types'

export type VelocityTiltConfig = {
  sensitivity: number
  maxTilt: number
  stiffness: number
  damping: number
  inertia: boolean
  friction: number
}

export const defaults: VelocityTiltConfig = {
  sensitivity: 9,
  maxTilt: 22,
  stiffness: 190,
  damping: 17,
  inertia: true,
  friction: 3.5,
}

export default definePattern<VelocityTiltConfig>({
  id: 'velocity-tilt',
  slug: 'velocity-tilt',
  number: 10,
  name: 'Velocity-Based Tilt',
  nameStatus: 'descriptive',
  originalName: 'Velocity tilt',
  aliases: ['Momentum Tilt', 'Lean While Dragging', 'Velocity Rotation', 'Drag Tilt', 'Motion-Based Tilt', 'Swing on Drag'],
  shortDescription: 'A draggable element that leans in proportion to how fast it moves, then straightens when it stops.',
  description:
    'Instead of mapping position to an angle, the element’s smoothed velocity is scaled to a rotation and animated with a spring. Fast moves lean strongly, slow moves barely tilt, and stopping straightens the element — unlike position-based tilt, which stays rotated. Optional inertia lets it glide after release.',
  categories: ['hover-pointer', 'gestures-dragging', 'animations-transitions'],
  tags: ['velocity', 'tilt', 'drag', 'momentum', 'lean', 'spring', 'inertia', 'rotation', 'physics'],
  searchKeywords: [
    'velocity',
    'lean while dragging',
    'momentum tilt',
    'card rotates when dragged',
    'tilt based on speed',
    'drag with rotation',
    'swing while moving',
    'inertia drag',
  ],
  classification: {
    types: ['microinteraction', 'animation-technique', 'gesture'],
    triggers: ['drag', 'pointer-movement'],
    motion: ['rotation', 'spring', 'inertia', 'translation'],
    platforms: ['desktop', 'touch', 'pointer', 'cross-platform'],
    environments: ['css-js', 'react', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'Only transform and box-shadow change. The frame loop runs only while dragging, coasting or settling; velocity is computed from frame time, not from event timestamps.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Dragging an element; the tilt depends on its speed',
  difficulty: 'advanced',
  techniques: ['Velocity estimation with smoothing', 'Spring-driven rotation', 'Inertia with friction', 'Pointer capture'],
  cssProperties: ['transform', 'rotate()', 'perspective()', 'touch-action', 'box-shadow', 'will-change'],
  jsApis: ['Pointer Events', 'Element.setPointerCapture()', 'requestAnimationFrame()'],
  parameters: [
    { key: 'sensitivity', label: 'Sensitivity', type: 'number', min: 1, max: 20, step: 0.5, unit: 'deg', urlKey: 'sensitivity', description: 'Degrees of tilt per 1000 px/s of velocity.' },
    { key: 'maxTilt', label: 'Maximum Tilt', type: 'number', min: 5, max: 45, step: 1, unit: 'deg', urlKey: 'max', description: 'The largest angle the card can reach.' },
    { key: 'stiffness', label: 'Spring Stiffness', type: 'number', min: 60, max: 500, step: 10, unit: '', group: 'Spring', urlKey: 'stiffness', description: 'Higher stiffness makes the lean react faster to speed changes.' },
    { key: 'damping', label: 'Spring Damping', type: 'number', min: 5, max: 40, step: 1, unit: '', group: 'Spring', urlKey: 'damping', description: 'Lower damping lets the card swing past upright when it straightens.' },
    { key: 'inertia', label: 'Inertia', type: 'boolean', group: 'Release', urlKey: 'inertia', description: 'After release the card keeps gliding with its last velocity.' },
    { key: 'friction', label: 'Glide Friction', type: 'number', min: 1, max: 10, step: 0.5, unit: '', group: 'Release', urlKey: 'friction', description: 'How quickly the gliding slows down (per second).' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'A slight lean for careful interfaces.', values: { sensitivity: 5, maxTilt: 12, stiffness: 240, damping: 22, friction: 5 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'playful', name: 'Playful', description: 'Strong lean with a bouncy recovery.', values: { sensitivity: 14, maxTilt: 34, stiffness: 150, damping: 11, friction: 2.5 } },
    { id: 'no-inertia', name: 'No Inertia', values: { inertia: false } },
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
    baselineLabel: 'Position-based tilt',
    enhancedLabel: 'Velocity-based tilt',
    description: 'Position-based tilt stays rotated wherever the card is parked; velocity-based tilt reacts to speed and straightens when movement stops.',
  },
  instruction: 'Drag the card quickly, slowly, and then let go while moving.',
  relatedPatterns: [
    { slug: 'tilt-card', reason: 'The position-based counterpart: rotation follows where the pointer is on the card.' },
    { slug: 'magnetic-button', reason: 'Another spring-driven response to pointer movement.' },
    { slug: 'custom-cursor', reason: 'A cursor follower can also stretch or lean with pointer velocity.' },
    { slug: 'hover-feedback', reason: 'The simpler hover and press treatments for the same cards.' },
    { slug: 'pointer-spotlight', reason: 'Responds to pointer position with light instead of motion.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
