import { definePattern } from '@/registry/types'

export type CircularThemeRevealConfig = {
  origin: 'button' | 'pointer' | 'center' | 'corner'
  direction: 'expand' | 'contract'
  duration: number
  easing: string
}

export const defaults: CircularThemeRevealConfig = {
  origin: 'button',
  direction: 'expand',
  duration: 900,
  easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
}

export default definePattern<CircularThemeRevealConfig>({
  id: 'circular-theme-reveal',
  slug: 'circular-theme-reveal',
  number: 11,
  name: 'Circular Theme Reveal',
  nameStatus: 'descriptive',
  originalName: 'Dark mode wipe',
  aliases: ['Dark Mode Wipe', 'Circular Clip-Path Transition', 'Radial Theme Transition', 'Theme Reveal Animation'],
  shortDescription: 'A theme change that spreads outward from the toggle as an expanding circle.',
  description:
    'The new theme is revealed through a circular clipping region that grows from the point where the user triggered the change, until it covers the whole interface. Because the transition has a visible origin, the switch feels caused by the user’s action rather than like a sudden flash of colour.',
  categories: ['animations-transitions', 'visual-effects'],
  tags: ['theme', 'dark mode', 'clip-path', 'circle', 'reveal', 'view transitions', 'toggle', 'wipe'],
  searchKeywords: [
    'dark mode circle',
    'dark mode wipe',
    'theme toggle animation',
    'circular reveal',
    'theme switch spreads from button',
    'animated dark mode toggle',
    'ripple theme change',
  ],
  classification: {
    types: ['transition', 'visual-effect'],
    triggers: ['click', 'state-change'],
    motion: ['clipping', 'masking'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'browser-apis', 'waapi', 'react'],
    performance: 'moderate',
    performanceNote:
      'The clip-path animation itself is cheap, but the browser has to paint two complete versions of the page during the transition. Large, complex pages can drop frames; keep the duration short and test on lower-end devices.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Clicking a theme toggle',
  difficulty: 'advanced',
  techniques: ['View Transitions API', 'CSS clip-path', 'Circular mask animation', 'Two stacked theme layers'],
  cssProperties: ['clip-path', 'circle()', '::view-transition-new()', '::view-transition-old()', 'color-scheme'],
  jsApis: ['document.startViewTransition()', 'Element.animate()', 'getBoundingClientRect()', 'matchMedia()'],
  parameters: [
    {
      key: 'origin',
      label: 'Origin',
      type: 'segmented',
      options: [
        { value: 'button', label: 'Button' },
        { value: 'pointer', label: 'Pointer' },
        { value: 'center', label: 'Center' },
        { value: 'corner', label: 'Corner' },
      ],
      urlKey: 'origin',
      description: 'Where the circle starts: the toggle button, the exact click position, the centre or a corner.',
    },
    {
      key: 'direction',
      label: 'Direction',
      type: 'segmented',
      options: [
        { value: 'expand', label: 'Expand' },
        { value: 'contract', label: 'Contract' },
      ],
      urlKey: 'dir',
      description: 'Expand grows the new theme outward; contract shrinks the old theme toward the origin.',
    },
    { key: 'duration', label: 'Duration', type: 'number', min: 200, max: 2000, step: 50, unit: 'ms', urlKey: 'dur', description: 'How long the circle needs to cover the interface.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'ease', description: 'Acceleration curve of the circle radius.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'quick', name: 'Quick', description: 'Short and responsive, for frequent toggling.', values: { origin: 'button', direction: 'expand', duration: 500, easing: 'cubic-bezier(0.2, 0, 0, 1)' } },
    { id: 'bloom', name: 'Center Bloom', description: 'A slow circle from the middle of the screen.', values: { origin: 'center', direction: 'expand', duration: 1200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
    { id: 'collapse', name: 'Corner Collapse', description: 'The old theme shrinks into a corner.', values: { origin: 'corner', direction: 'contract', duration: 1000, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: true,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Instant switch',
    enhancedLabel: 'Circular reveal',
    description: 'Without a transition, every colour changes in a single frame; the reveal makes the change spatial and traceable to its cause.',
  },
  instruction: 'Click the theme toggle in the top-right corner of the mini app.',
  relatedPatterns: [
    { slug: 'mask-reveal', reason: 'The same clipping technique, applied to content instead of a theme.' },
    { slug: 'shared-element-transition', reason: 'Also built on the View Transitions API for same-document transitions.' },
    { slug: 'icon-crossfade', reason: 'The sun and moon icon in the toggle usually crossfades while the theme changes.' },
    { slug: 'staged-focus', reason: 'Another way of directing attention through staged, origin-based motion.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
