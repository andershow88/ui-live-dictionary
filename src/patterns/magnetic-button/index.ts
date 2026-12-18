import { definePattern } from '@/registry/types'

export type MagneticButtonConfig = {
  strength: number
  radius: number
  distance: number
  stiffness: number
  damping: number
  labelParallax: boolean
}

export const defaults: MagneticButtonConfig = {
  strength: 0.35,
  radius: 120,
  distance: 12,
  stiffness: 300,
  damping: 24,
  labelParallax: true,
}

export default definePattern<MagneticButtonConfig>({
  id: 'magnetic-button',
  slug: 'magnetic-button',
  number: 1,
  name: 'Magnetic Button',
  nameStatus: 'common',
  originalName: 'Magnetic button',
  aliases: ['Magnetic Hover Effect', 'Magnetic Pointer Attraction', 'Magnetic Cursor Effect', 'Sticky Button'],
  shortDescription: 'A button that subtly moves toward the pointer when it comes close, then springs back.',
  description:
    'Within an activation radius around the button, the button’s visual layer is displaced toward the pointer by a fraction of the distance, limited to a maximum offset. When the pointer leaves, a spring animation returns it to rest. The clickable hit area itself does not move.',
  categories: ['microinteractions', 'buttons-controls', 'hover-pointer'],
  tags: ['magnetic', 'hover', 'pointer', 'spring', 'proximity', 'attraction', 'cursor', 'button'],
  searchKeywords: [
    'button follows mouse',
    'button follows cursor',
    'button moves toward pointer',
    'button attracted to cursor',
    'sticky hover',
    'button pulls to mouse',
  ],
  classification: {
    types: ['microinteraction', 'visual-effect'],
    triggers: ['pointer-movement', 'hover'],
    motion: ['translation', 'spring'],
    platforms: ['desktop', 'pointer'],
    environments: ['css-js', 'react', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'Only transform changes on the button’s inner layer, which the compositor can animate without layout or paint. Pointer handling is a few arithmetic operations per event.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer movement within an activation radius around the button',
  difficulty: 'intermediate',
  techniques: ['Distance-based attraction', 'Spring animation', 'CSS transform', 'Pointer Events'],
  cssProperties: ['transform', 'translate', 'will-change'],
  jsApis: ['Pointer Events', 'getBoundingClientRect()', 'requestAnimationFrame()'],
  parameters: [
    { key: 'strength', label: 'Attraction Strength', type: 'number', min: 0.05, max: 1, step: 0.01, unit: '', urlKey: 'strength', description: 'Fraction of the pointer offset the button follows.' },
    { key: 'radius', label: 'Activation Radius', type: 'number', min: 40, max: 240, step: 5, unit: 'px', urlKey: 'radius', description: 'Distance from the button’s centre at which attraction starts.' },
    { key: 'distance', label: 'Maximum Displacement', type: 'number', min: 2, max: 30, step: 1, unit: 'px', urlKey: 'distance', description: 'Upper limit for how far the button can move.' },
    { key: 'stiffness', label: 'Spring Stiffness', type: 'number', min: 50, max: 800, step: 10, unit: '', group: 'Spring', urlKey: 'stiffness', description: 'Higher stiffness pulls the button toward its target more strongly.' },
    { key: 'damping', label: 'Spring Damping', type: 'number', min: 5, max: 60, step: 1, unit: '', group: 'Spring', urlKey: 'damping', description: 'Higher damping removes energy faster and reduces oscillation.' },
    { key: 'labelParallax', label: 'Label Parallax', type: 'boolean', urlKey: 'parallax', description: 'Moves the label slightly further than the button for a sense of depth.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'Barely noticeable, for dense interfaces.', values: { strength: 0.22, radius: 120, distance: 8, stiffness: 340, damping: 28, labelParallax: false } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'expressive', name: 'Expressive', description: 'Large travel with a soft, bouncy return.', values: { strength: 0.6, radius: 180, distance: 24, stiffness: 180, damping: 12, labelParallax: true } },
    { id: 'snappy', name: 'Snappy', values: { strength: 0.4, radius: 110, distance: 12, stiffness: 600, damping: 32 } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: true,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Standard hover',
    enhancedLabel: 'Magnetic',
    description: 'A conventional hover state changes colour only; the magnetic version also responds to pointer proximity and position.',
  },
  instruction: 'Move your pointer around the button.',
  relatedPatterns: [
    { slug: 'pointer-spotlight', reason: 'Also maps pointer position to a visual response, but through light instead of movement.' },
    { slug: 'tilt-card', reason: 'Position-based pointer response using rotation instead of translation.' },
    { slug: 'velocity-tilt', reason: 'Responds to pointer movement speed rather than position.' },
    { slug: 'hover-feedback', reason: 'The conventional hover treatment a magnetic button builds upon.' },
    { slug: 'custom-cursor', reason: 'Often combined: a custom cursor that snaps to magnetic targets.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
