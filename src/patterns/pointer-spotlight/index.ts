import { definePattern } from '@/registry/types'

export type PointerSpotlightConfig = {
  radius: number
  intensity: number
  brightness: number
  falloff: string
  color: string
  borderGlow: boolean
}

export const defaults: PointerSpotlightConfig = {
  radius: 220,
  intensity: 0.24,
  brightness: 20,
  falloff: 'soft',
  color: '#2a78d6',
  borderGlow: true,
}

export default definePattern<PointerSpotlightConfig>({
  id: 'pointer-spotlight',
  slug: 'pointer-spotlight',
  number: 7,
  name: 'Pointer Spotlight Effect',
  nameStatus: 'common',
  originalName: 'Cursor spotlight',
  aliases: ['Cursor Spotlight', 'Mouse Glow', 'Cursor Light', 'Hover Glow', 'Radial Gradient Follows Mouse', 'Spotlight Hover'],
  shortDescription: 'A soft radial highlight that follows the pointer across a card or grid of cards.',
  description:
    'A radial gradient is centred on the pointer position inside a surface, written to CSS custom properties on every pointer move. Radius, intensity, brightness and falloff control the light; an optional masked layer makes the card border glow.',
  categories: ['hover-pointer', 'visual-effects'],
  tags: ['spotlight', 'glow', 'radial gradient', 'cursor', 'hover', 'card', 'light', 'custom properties'],
  searchKeywords: [
    'cursor light',
    'cursor spotlight',
    'mouse glow',
    'radial gradient follows mouse',
    'light follows cursor',
    'hover glow card',
    'linear style card hover',
    'flashlight effect',
  ],
  classification: {
    types: ['visual-effect', 'microinteraction'],
    triggers: ['pointer-movement', 'hover'],
    motion: ['opacity'],
    platforms: ['desktop', 'pointer'],
    environments: ['css-js', 'native-css', 'react'],
    performance: 'moderate',
    performanceNote:
      'A radial gradient is repainted on every pointer move for every lit card. It is inexpensive for a handful of cards but should be updated once per frame and never combined with blur filters.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer movement over a card or grid of cards',
  difficulty: 'intermediate',
  techniques: ['Radial gradient', 'CSS custom properties', 'Masked border glow', 'Pointer-relative coordinates'],
  cssProperties: ['radial-gradient()', '--x / --y custom properties', 'mask-composite', 'color-mix()', 'opacity'],
  jsApis: ['Pointer Events', 'getBoundingClientRect()', 'Element.style.setProperty()'],
  parameters: [
    { key: 'radius', label: 'Radius', type: 'number', min: 60, max: 480, step: 10, unit: 'px', urlKey: 'radius', description: 'Size of the light circle around the pointer.' },
    { key: 'intensity', label: 'Intensity', type: 'number', min: 0.05, max: 0.6, step: 0.01, unit: '', urlKey: 'intensity', description: 'Peak opacity of the light at the pointer position.' },
    { key: 'brightness', label: 'Brightness', type: 'number', min: 0, max: 100, step: 5, unit: '%', urlKey: 'brightness', description: 'How much white is mixed into the light colour; higher values look brighter and less saturated.' },
    {
      key: 'falloff',
      label: 'Falloff',
      type: 'segmented',
      options: [
        { value: 'soft', label: 'Soft' },
        { value: 'linear', label: 'Linear' },
        { value: 'sharp', label: 'Sharp' },
      ],
      urlKey: 'falloff',
      description: 'How quickly the light fades towards its edge.',
    },
    { key: 'color', label: 'Light Colour', type: 'color', urlKey: 'color', description: 'The base colour of the light.' },
    { key: 'borderGlow', label: 'Border Glow', type: 'boolean', urlKey: 'border', description: 'Lights the 1 px card border using a masked layer.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'A quiet glow that is felt more than seen.', values: { radius: 180, intensity: 0.12, brightness: 20, falloff: 'soft', borderGlow: true } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'spotlight', name: 'Spotlight', description: 'A larger, brighter light.', values: { radius: 320, intensity: 0.34, brightness: 45, falloff: 'soft', borderGlow: true } },
    { id: 'torch', name: 'Torch', description: 'A defined edge, like a flashlight.', values: { radius: 150, intensity: 0.3, brightness: 35, falloff: 'sharp', borderGlow: false } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: false,
  },
  comparison: {
    baselineLabel: 'Static cards',
    enhancedLabel: 'Pointer spotlight',
    description: 'Without the spotlight the grid does not respond to the pointer; with it, light follows the cursor across card edges.',
  },
  instruction: 'Move your pointer across the cards.',
  relatedPatterns: [
    { slug: 'hover-feedback', reason: 'The conventional hover treatments this effect refines.' },
    { slug: 'tilt-card', reason: 'Another pointer-position effect on cards; often combined with a light reflection.' },
    { slug: 'magnetic-button', reason: 'Maps pointer position to movement instead of light.' },
    { slug: 'custom-cursor', reason: 'Replaces the cursor itself instead of lighting the surface.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
