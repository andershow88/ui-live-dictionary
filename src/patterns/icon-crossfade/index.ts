import { definePattern } from '@/registry/types'

export type IconCrossfadeConfig = {
  blur: number
  scale: number
  rotation: number
  duration: number
  easing: string
}

export const defaults: IconCrossfadeConfig = {
  blur: 4,
  scale: 0.5,
  rotation: 0,
  duration: 260,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
}

export default definePattern<IconCrossfadeConfig>({
  id: 'icon-crossfade',
  slug: 'icon-crossfade',
  number: 15,
  name: 'Icon Crossfade with Blur',
  nameStatus: 'descriptive',
  originalName: 'Crossfade icons w blur',
  aliases: ['Crossfade Icons with Blur', 'Icon Swap Animation', 'Icon Morph', 'Icon Transition', 'Blur Crossfade'],
  shortDescription: 'Two stacked icons trade places using opacity, blur, scale and optional rotation.',
  description:
    'When a control changes state, its icon is replaced by another one with a short crossfade in which the outgoing icon fades, blurs, shrinks and optionally rotates away while the incoming icon does the reverse. The blur hides the fact that two unrelated shapes are being swapped, so the change reads as one continuous motion. It is shown on four familiar pairs: Play and Pause, Copy and Check, Sun and Moon, Menu and Close.',
  categories: ['animations-transitions', 'microinteractions', 'buttons-controls'],
  tags: ['icon', 'crossfade', 'blur', 'swap', 'morph', 'toggle', 'opacity', 'scale', 'rotation'],
  searchKeywords: [
    'icon swap',
    'icon transition',
    'crossfade',
    'blur transition',
    'play pause animation',
    'copy to check animation',
    'sun moon toggle',
    'hamburger to close',
    'animate icon change',
  ],
  classification: {
    types: ['animation-technique', 'microinteraction'],
    triggers: ['click', 'state-change'],
    motion: ['opacity', 'blur', 'scale', 'rotation'],
    platforms: ['cross-platform'],
    environments: ['native-css', 'css-js', 'react', 'motion-react'],
    performance: 'lightweight',
    performanceNote: 'Opacity and transform are compositor-friendly; the small blur filter on a 20 px icon is cheap, but avoid large blur radii on many elements at once.',
  },
  interactionLabel: 'State Transition',
  trigger: 'A control changes state (click, tap, keyboard activation)',
  difficulty: 'beginner',
  techniques: ['Stacked absolutely positioned icons', 'CSS transitions on opacity, filter and transform', 'Symmetrical enter/exit poses'],
  cssProperties: ['opacity', 'filter: blur()', 'transform: scale()', 'transform: rotate()', 'transition'],
  jsApis: [],
  parameters: [
    { key: 'blur', label: 'Blur', type: 'number', min: 0, max: 12, step: 0.5, unit: 'px', urlKey: 'blur', description: 'Blur radius applied to the icon that is hidden.' },
    { key: 'scale', label: 'Hidden Scale', type: 'number', min: 0.2, max: 1, step: 0.05, unit: '×', urlKey: 'scale', description: 'Scale of the icon while it is hidden; lower values make a stronger zoom.' },
    { key: 'rotation', label: 'Rotation', type: 'number', min: -180, max: 180, step: 5, unit: 'deg', urlKey: 'rotation', description: 'Rotation of the hidden icon. Set to 0 for no rotation.' },
    { key: 'duration', label: 'Duration', type: 'number', min: 80, max: 800, step: 20, unit: 'ms', urlKey: 'duration', description: 'Length of the transition.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'Easing curve of the transition.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'Quick fade with a hint of blur.', values: { blur: 2, scale: 0.8, rotation: 0, duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'expressive', name: 'Expressive', description: 'Strong blur, zoom and a quarter turn.', values: { blur: 8, scale: 0.25, rotation: 90, duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
    { id: 'spin', name: 'Spin', description: 'Half-turn swap.', values: { blur: 3, scale: 0.4, rotation: 180, duration: 380, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' } },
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
    baselineLabel: 'Instant swap',
    enhancedLabel: 'Crossfade with blur',
    description: 'The baseline replaces the icon in a single frame; the enhanced version transitions between them.',
  },
  instruction: 'Click any of the four buttons.',
  relatedPatterns: [
    { slug: 'confirmation-pulse', reason: 'Uses the same copy-to-check icon swap as part of a confirmation.' },
    { slug: 'toggle-squash', reason: 'Another control that animates between two states.' },
    { slug: 'checkmark-draw', reason: 'A drawn alternative for turning an action icon into a success mark.' },
    { slug: 'button-to-progress', reason: 'Also changes the content of a button as its state changes.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
