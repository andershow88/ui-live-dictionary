import { definePattern } from '@/registry/types'

export type TiltCardConfig = {
  perspective: number
  maxTilt: number
  hoverScale: number
  glare: number
  depth: boolean
  returnMode: string
  stiffness: number
  damping: number
}

export const defaults: TiltCardConfig = {
  perspective: 900,
  maxTilt: 14,
  hoverScale: 1.04,
  glare: 0.35,
  depth: true,
  returnMode: 'spring',
  stiffness: 220,
  damping: 18,
}

export default definePattern<TiltCardConfig>({
  id: 'tilt-card',
  slug: 'tilt-card',
  number: 9,
  name: '3D Tilt Card',
  nameStatus: 'common',
  originalName: 'Tilt card',
  aliases: ['Tilt Card', 'Parallax Card', 'Perspective Hover Card', '3D Card Hover', 'Card Tilt Effect', 'Pointer Tilt'],
  shortDescription: 'A card that rotates in perspective toward the pointer, with a moving light reflection.',
  description:
    'The pointer position over a card is mapped to rotateX and rotateY inside a perspective transform. A spring animates the tilt and the return to rest, a glare layer follows the pointer, and inner layers can float at different depths.',
  categories: ['hover-pointer', 'visual-effects'],
  tags: ['tilt', '3d', 'perspective', 'card', 'parallax', 'glare', 'hover', 'rotation', 'spring'],
  searchKeywords: [
    'tilt',
    '3d card',
    'parallax card',
    'perspective hover',
    'card follows mouse rotate',
    'vanilla tilt',
    'card rotates on hover',
    'holographic card',
  ],
  classification: {
    types: ['visual-effect', 'microinteraction'],
    triggers: ['pointer-movement', 'hover'],
    motion: ['rotation', 'perspective', 'spring', 'scale'],
    platforms: ['desktop', 'pointer'],
    environments: ['css-js', 'react', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'Rotation and scale are compositor-friendly transforms. The shifting shadow and glare repaint a single element; keep the card moderate in size and the loop active only while it moves.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer movement over the card',
  difficulty: 'intermediate',
  techniques: ['Pointer-to-angle mapping', 'CSS perspective', 'Spring return', 'Glare gradient', 'Depth layers with translateZ'],
  cssProperties: ['transform', 'perspective()', 'transform-style', 'rotateX()', 'rotateY()', 'box-shadow', 'radial-gradient()'],
  jsApis: ['Pointer Events', 'getBoundingClientRect()', 'requestAnimationFrame()'],
  parameters: [
    { key: 'perspective', label: 'Perspective', type: 'number', min: 300, max: 2000, step: 50, unit: 'px', urlKey: 'perspective', description: 'Distance of the viewer; lower values exaggerate depth.' },
    { key: 'maxTilt', label: 'Tilt Intensity', type: 'number', min: 2, max: 35, step: 1, unit: 'deg', urlKey: 'tilt', description: 'Maximum rotation at the card’s edges.' },
    { key: 'hoverScale', label: 'Hover Scale', type: 'number', min: 1, max: 1.15, step: 0.01, unit: '×', urlKey: 'scale', description: 'How much the card grows while hovered.' },
    { key: 'glare', label: 'Glare', type: 'number', min: 0, max: 0.8, step: 0.05, unit: '', urlKey: 'glare', description: 'Strength of the light reflection that follows the pointer (0 turns it off).' },
    { key: 'depth', label: 'Depth Layers', type: 'boolean', urlKey: 'depth', description: 'Lets the logo, chip and text float at different distances from the card.' },
    {
      key: 'returnMode',
      label: 'Return Behaviour',
      type: 'segmented',
      options: [
        { value: 'spring', label: 'Spring' },
        { value: 'smooth', label: 'Smooth' },
        { value: 'instant', label: 'Instant' },
      ],
      group: 'Return',
      urlKey: 'return',
      description: 'How the card returns to rest when the pointer leaves.',
    },
    { key: 'stiffness', label: 'Spring Stiffness', type: 'number', min: 60, max: 600, step: 10, unit: '', group: 'Return', urlKey: 'stiffness', description: 'Higher stiffness follows the pointer more tightly and returns faster.' },
    { key: 'damping', label: 'Spring Damping', type: 'number', min: 6, max: 50, step: 1, unit: '', group: 'Return', urlKey: 'damping', description: 'Lower damping lets the card overshoot when returning (used by the Spring mode).' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'A gentle lean.', values: { perspective: 1200, maxTilt: 7, hoverScale: 1.02, glare: 0.2, returnMode: 'smooth' } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'dramatic', name: 'Dramatic', description: 'Strong perspective and glare.', values: { perspective: 600, maxTilt: 24, hoverScale: 1.07, glare: 0.55, depth: true, returnMode: 'spring', stiffness: 180, damping: 14 } },
    { id: 'snappy', name: 'Snappy', values: { maxTilt: 12, stiffness: 420, damping: 30, returnMode: 'spring' } },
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
    baselineLabel: 'Flat card',
    enhancedLabel: '3D tilt',
    description: 'A flat card ignores the pointer; the tilt card responds to where the pointer is and returns to rest when it leaves.',
  },
  instruction: 'Move your pointer across the card, then move it away.',
  relatedPatterns: [
    { slug: 'velocity-tilt', reason: 'Tilts with movement speed instead of pointer position.' },
    { slug: 'pointer-spotlight', reason: 'Position-based light on a surface; combines well with the glare.' },
    { slug: 'magnetic-button', reason: 'Another pointer-position effect with a spring return.' },
    { slug: 'hover-feedback', reason: 'The simpler, conventional hover treatments for cards.' },
    { slug: 'custom-cursor', reason: 'Often used together on expressive showcase pages.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
