import { definePattern } from '@/registry/types'

export type MaskRevealConfig = {
  type: 'horizontal' | 'vertical' | 'circular' | 'diagonal' | 'text'
  direction: 'forward' | 'reverse'
  edge: 'hard' | 'soft'
  duration: number
  lineStagger: number
  easing: string
}

export const defaults: MaskRevealConfig = {
  type: 'horizontal',
  direction: 'forward',
  edge: 'hard',
  duration: 900,
  lineStagger: 120,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
}

export default definePattern<MaskRevealConfig>({
  id: 'mask-reveal',
  slug: 'mask-reveal',
  number: 16,
  name: 'Mask Reveal Animation',
  nameStatus: 'common',
  originalName: 'Reveal with masks',
  aliases: ['Clip-Path Reveal', 'Wipe Reveal', 'Mask Wipe', 'Clipping Reveal', 'Text Line Reveal'],
  shortDescription: 'Content appears through an animated clipping region or mask, such as a wipe, circle or diagonal.',
  description:
    'Content is laid out at its final size and uncovered by a moving clip-path or gradient mask. Horizontal, vertical, circular and diagonal shapes direct attention in a specific direction; the text variant reveals a headline line by line from behind masks.',
  categories: ['animations-transitions', 'visual-effects'],
  tags: ['mask', 'clip-path', 'reveal', 'wipe', 'clipping', 'text reveal', 'circle', 'diagonal', 'mask-image'],
  searchKeywords: [
    'clip-path',
    'mask',
    'wipe reveal',
    'reveal animation',
    'curtain reveal',
    'text line reveal',
    'image reveal on scroll',
    'diagonal wipe',
    'circle reveal',
  ],
  classification: {
    types: ['animation-technique', 'visual-effect', 'transition'],
    triggers: ['viewport-entry', 'click', 'page-load'],
    motion: ['clipping', 'masking', 'stagger'],
    platforms: ['cross-platform'],
    environments: ['native-css', 'css-js', 'waapi', 'react'],
    performance: 'moderate',
    performanceNote:
      'clip-path animation avoids layout but repaints the clipped content; mask-image gradients repaint more expensively, especially on large elements. Keep reveals short and limited to few elements at once.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Content enters or changes (viewport entry, click, page load)',
  difficulty: 'intermediate',
  techniques: ['clip-path inset()', 'clip-path circle()', 'clip-path polygon()', 'mask-image gradients', 'Per-line text masks'],
  cssProperties: ['clip-path', 'mask-image', '-webkit-mask-image', 'overflow', 'transform'],
  jsApis: ['Element.animate()', 'IntersectionObserver'],
  parameters: [
    {
      key: 'type',
      label: 'Reveal Type',
      type: 'select',
      options: [
        { value: 'horizontal', label: 'Horizontal' },
        { value: 'vertical', label: 'Vertical' },
        { value: 'circular', label: 'Circular' },
        { value: 'diagonal', label: 'Diagonal' },
        { value: 'text', label: 'Text (line by line)' },
      ],
      urlKey: 'type',
      description: 'The shape of the clipping region, or a per-line reveal of the headline.',
    },
    {
      key: 'direction',
      label: 'Direction',
      type: 'segmented',
      options: [
        { value: 'forward', label: 'Forward' },
        { value: 'reverse', label: 'Reverse' },
      ],
      urlKey: 'dir',
      description: 'Reverse starts from the opposite side; for the circle it starts in the top-left corner.',
    },
    {
      key: 'edge',
      label: 'Edge',
      type: 'segmented',
      options: [
        { value: 'hard', label: 'Hard (clip-path)' },
        { value: 'soft', label: 'Soft (mask-image)' },
      ],
      urlKey: 'edge',
      description: 'A hard clip-path edge or a feathered gradient mask. Does not apply to the text reveal.',
    },
    { key: 'duration', label: 'Duration', type: 'number', min: 200, max: 2000, step: 50, unit: 'ms', urlKey: 'dur', description: 'How long the reveal (or each text line) takes.' },
    { key: 'lineStagger', label: 'Line Stagger', type: 'number', min: 0, max: 300, step: 10, unit: 'ms', urlKey: 'stagger', description: 'Delay between lines in the text reveal.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'ease', description: 'Acceleration curve of the reveal.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'soft-wipe', name: 'Soft Wipe', description: 'A feathered diagonal sweep.', values: { type: 'diagonal', direction: 'forward', edge: 'soft', duration: 1100, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' } },
    { id: 'spotlight', name: 'Spotlight', description: 'A circle growing from the centre.', values: { type: 'circular', direction: 'forward', edge: 'hard', duration: 1000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
    { id: 'headline', name: 'Headline', description: 'Lines rising out of their masks.', values: { type: 'text', duration: 800, lineStagger: 120, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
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
    baselineLabel: 'Appears at once',
    enhancedLabel: 'Mask reveal',
    description: 'Without a mask the content is simply there; the reveal gives it a direction and a moment of arrival.',
  },
  instruction: 'Choose a reveal type below the banner, or press Replay.',
  relatedPatterns: [
    { slug: 'circular-theme-reveal', reason: 'Uses the same circular clip-path to reveal a new theme instead of content.' },
    { slug: 'scroll-reveal', reason: 'Mask reveals are commonly triggered when content scrolls into view.' },
    { slug: 'text-scramble', reason: 'Another text arrival effect, per character instead of per line.' },
    { slug: 'skeleton-to-content', reason: 'A different way of handing over from a placeholder to loaded content.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
