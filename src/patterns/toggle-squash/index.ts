import { definePattern } from '@/registry/types'

export type ToggleSquashConfig = {
  stiffness: number
  damping: number
  stretch: number
  squash: number
}

export const defaults: ToggleSquashConfig = {
  stiffness: 420,
  damping: 20,
  stretch: 0.35,
  squash: 0.22,
}

export default definePattern<ToggleSquashConfig>({
  id: 'toggle-squash',
  slug: 'toggle-squash',
  number: 3,
  name: 'Squash-and-Stretch Toggle',
  nameStatus: 'descriptive',
  originalName: 'Toggle squash',
  aliases: ['Toggle Squash', 'Bouncy Switch', 'Elastic Toggle Switch', 'Jelly Switch', 'Spring Toggle'],
  shortDescription: 'A switch whose thumb stretches while it travels and squashes when it lands, driven by a spring.',
  description:
    'A real switch control whose thumb is animated by spring physics. While the thumb moves it stretches along the direction of travel in proportion to its speed; when it reaches the end of the track a second, quicker spring squashes it briefly and releases. The deformation is small and area-preserving, so the control feels tactile without looking cartoonish.',
  categories: ['microinteractions', 'buttons-controls', 'animations-transitions'],
  tags: ['toggle', 'switch', 'squash', 'stretch', 'spring', 'thumb', 'settings', 'animation principle'],
  searchKeywords: [
    'toggle',
    'switch animation',
    'bouncy switch',
    'squash and stretch',
    'elastic toggle',
    'on off switch animation',
    'settings switch',
    'toggle with spring',
  ],
  classification: {
    types: ['microinteraction', 'component-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['spring', 'scale', 'translation', 'color-transition'],
    platforms: ['cross-platform', 'keyboard'],
    environments: ['css-js', 'react', 'motion-react'],
    performance: 'lightweight',
    performanceNote:
      'Only transform (translate and scale) of a single small element changes per frame, and the spring loop runs only while the thumb is moving.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Click, tap or Space / Enter on the switch',
  difficulty: 'intermediate',
  techniques: ['Spring physics', 'Velocity-based stretch', 'Impact squash', 'Area-preserving scale', 'role="switch"'],
  cssProperties: ['transform', 'translate', 'scale', 'transform-origin', 'background-color'],
  jsApis: ['requestAnimationFrame()', 'Pointer Events', 'KeyboardEvent'],
  parameters: [
    { key: 'stiffness', label: 'Spring Stiffness', type: 'number', min: 100, max: 900, step: 10, unit: '', group: 'Spring', urlKey: 'stiffness', description: 'Higher stiffness moves the thumb faster and shortens the animation.' },
    { key: 'damping', label: 'Spring Damping', type: 'number', min: 8, max: 50, step: 1, unit: '', group: 'Spring', urlKey: 'damping', description: 'Lower damping lets the thumb overshoot the end of the track and wobble.' },
    { key: 'stretch', label: 'Stretch', type: 'number', min: 0, max: 0.8, step: 0.01, unit: '', group: 'Deformation', urlKey: 'stretch', description: 'How much the thumb elongates along the travel direction at peak speed.' },
    { key: 'squash', label: 'Squash on Arrival', type: 'number', min: 0, max: 0.5, step: 0.01, unit: '', group: 'Deformation', urlKey: 'squash', description: 'How much the thumb flattens against the end of the track when it lands.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'Barely visible deformation, a crisp settle.', values: { stiffness: 520, damping: 34, stretch: 0.14, squash: 0.08 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'bouncy', name: 'Bouncy', description: 'Overshoots the end and wobbles back.', values: { stiffness: 340, damping: 13, stretch: 0.45, squash: 0.3 } },
    { id: 'jelly', name: 'Jelly', description: 'Exaggerated, for playful interfaces.', values: { stiffness: 260, damping: 9, stretch: 0.7, squash: 0.45 } },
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
    baselineLabel: 'Linear toggle',
    enhancedLabel: 'Squash and stretch',
    description: 'The baseline thumb slides at constant speed with no deformation; the enhanced thumb is spring-driven and deforms with its speed.',
  },
  instruction: 'Click a switch, or focus it and press Space.',
  relatedPatterns: [
    { slug: 'press-and-hold', reason: 'Another control whose state change is communicated through physical-feeling motion.' },
    { slug: 'confirmation-pulse', reason: 'Acknowledges a completed interaction with a small amount of motion.' },
    { slug: 'sliding-indicator', reason: 'A spring-driven moving element that glides between states.' },
    { slug: 'magnetic-button', reason: 'Also uses spring physics to make a control feel physical.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
