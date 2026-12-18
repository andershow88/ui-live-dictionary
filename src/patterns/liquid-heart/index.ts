import { definePattern } from '@/registry/types'

export type LiquidHeartConfig = {
  fillDuration: number
  waveHeight: number
  particles: number
  squash: number
  color: string
}

export const defaults: LiquidHeartConfig = {
  fillDuration: 900,
  waveHeight: 1.3,
  particles: 8,
  squash: 0.14,
  color: '#f0426b',
}

export default definePattern<LiquidHeartConfig>({
  id: 'liquid-heart',
  slug: 'liquid-heart',
  number: 6,
  name: 'Liquid Heart Animation',
  nameStatus: 'descriptive',
  originalName: 'Liquid heart',
  aliases: ['Liquid Like Button', 'Fluid Heart', 'Heart Fill Animation', 'Like Animation', 'Favorite Animation'],
  shortDescription: 'A like button whose heart fills with a wavy liquid, squashes on press and bursts into particles.',
  description:
    'A like or favourite control in which the heart is filled from the bottom by a liquid surface with a travelling wave, clipped to the heart shape. The button squashes under the press and springs back, a small burst of particles radiates outward and the counter increments. Unliking drains the heart. It is a playful, high-reward confirmation for a frequent action.',
  categories: ['microinteractions', 'buttons-controls', 'feedback-status', 'visual-effects'],
  tags: ['like', 'heart', 'favorite', 'liquid', 'wave', 'svg', 'clip-path', 'particles', 'burst', 'social'],
  searchKeywords: [
    'like animation',
    'heart',
    'favorite animation',
    'heart fill animation',
    'liquid fill',
    'like button',
    'twitter heart',
    'wave fill svg',
  ],
  classification: {
    types: ['microinteraction', 'visual-effect', 'feedback-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['clipping', 'morphing', 'spring', 'scale', 'translation'],
    platforms: ['cross-platform'],
    environments: ['svg', 'css-js', 'waapi', 'react'],
    performance: 'lightweight',
    performanceNote:
      'A single small SVG is updated per frame for under a second, plus a few one-shot WAAPI animations for particles. Nothing runs while the heart is at rest.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Click, tap or Space / Enter on the like button',
  difficulty: 'advanced',
  techniques: ['SVG clipPath', 'Animated wave path', 'Spring squash and stretch', 'Particle burst', 'Counter roll'],
  cssProperties: ['clip-path', 'transform', 'opacity'],
  jsApis: ['SVG clipPath', 'Element.animate()', 'requestAnimationFrame()'],
  parameters: [
    { key: 'fillDuration', label: 'Fill Duration', type: 'number', min: 300, max: 2000, step: 50, unit: 'ms', urlKey: 'fill', description: 'How long the liquid takes to rise from the bottom to the top of the heart.' },
    { key: 'waveHeight', label: 'Wave Height', type: 'number', min: 0, max: 3, step: 0.1, unit: '', urlKey: 'wave', description: 'Amplitude of the liquid surface (in SVG units; the heart is 24 units wide).' },
    { key: 'particles', label: 'Particles', type: 'number', min: 0, max: 14, step: 1, unit: '', urlKey: 'particles', description: 'Number of small dots in the burst; 0 disables it.' },
    { key: 'squash', label: 'Press Squash', type: 'number', min: 0, max: 0.3, step: 0.01, unit: '', urlKey: 'squash', description: 'How much the button flattens while pressed and stretches when released.' },
    { key: 'color', label: 'Liquid Colour', type: 'color', urlKey: 'color', description: 'The colour of the liquid, outline and particles.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'Quick, calm fill with a small burst.', values: { fillDuration: 500, waveHeight: 0.7, particles: 5, squash: 0.08, color: '#f0426b' } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'expressive', name: 'Expressive', description: 'Slow, sloshing fill with a big burst.', values: { fillDuration: 1400, waveHeight: 2.2, particles: 12, squash: 0.22, color: '#f0426b' } },
    { id: 'ocean', name: 'Ocean', description: 'The same effect in blue.', values: { fillDuration: 1000, waveHeight: 1.6, particles: 8, squash: 0.12, color: '#2a78d6' } },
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
    baselineLabel: 'Instant toggle',
    enhancedLabel: 'Liquid fill',
    description: 'The baseline swaps an outline heart for a filled one instantly; the enhanced version fills, squashes and bursts.',
  },
  instruction: 'Click the heart to like the post, click again to unlike.',
  relatedPatterns: [
    { slug: 'confirmation-pulse', reason: 'A quieter way to acknowledge a favourite or save action.' },
    { slug: 'toggle-squash', reason: 'Uses the same spring-driven squash and stretch on a toggle control.' },
    { slug: 'checkmark-draw', reason: 'Another SVG-based success confirmation.' },
    { slug: 'icon-crossfade', reason: 'The simplest way to switch an icon between two states.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
