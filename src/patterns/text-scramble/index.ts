import { definePattern } from '@/registry/types'

export type TextScrambleConfig = {
  charset: 'letters' | 'symbols' | 'binary' | 'hex' | 'blocks'
  duration: number
  stagger: number
  cycle: number
  direction: 'left-to-right' | 'right-to-left' | 'center-out' | 'random'
  seed: number
}

export const defaults: TextScrambleConfig = {
  charset: 'symbols',
  duration: 700,
  stagger: 45,
  cycle: 45,
  direction: 'left-to-right',
  seed: 7,
}

export default definePattern<TextScrambleConfig>({
  id: 'text-scramble',
  slug: 'text-scramble',
  number: 13,
  name: 'Text Scramble Effect',
  nameStatus: 'common',
  originalName: 'Text decode',
  aliases: ['Text Decode Effect', 'Scrambled Text Reveal', 'Decrypt Text Animation', 'Hacker Text Effect', 'Text Shuffle'],
  shortDescription: 'Text resolves from random characters into readable content, one character at a time.',
  description:
    'Every character first cycles through random glyphs from a chosen character set and then settles on its final letter. The characters settle with a delay between them, in a chosen order. The effect draws attention to a message and suggests decoding or processing. It should be deterministic and must not hide the real text from assistive technology.',
  categories: ['animations-transitions', 'visual-effects'],
  tags: ['scramble', 'decode', 'decrypt', 'glitch', 'text', 'typography', 'reveal', 'cipher', 'characters'],
  searchKeywords: [
    'text decode',
    'scramble',
    'decrypt text',
    'hacker text',
    'matrix text effect',
    'random characters turn into text',
    'text shuffle animation',
    'cipher reveal',
  ],
  classification: {
    types: ['animation-technique', 'visual-effect'],
    triggers: ['click', 'page-load', 'state-change'],
    motion: ['stagger', 'opacity'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Only text content of a few elements changes. Use a monospace font or fixed-width cells, otherwise changing glyph widths cause layout shifts on every frame.',
  },
  interactionLabel: 'State Transition',
  trigger: 'A message appears or changes',
  difficulty: 'intermediate',
  techniques: ['Seeded pseudo-random glyphs', 'Per-character stagger', 'Time-based rendering', 'Monospace layout'],
  cssProperties: ['font-family: monospace', 'font-variant-numeric', 'color', 'white-space'],
  jsApis: ['requestAnimationFrame()', 'aria-label', 'Math.imul()'],
  parameters: [
    {
      key: 'charset',
      label: 'Character Set',
      type: 'select',
      options: [
        { value: 'symbols', label: 'Symbols' },
        { value: 'letters', label: 'Letters' },
        { value: 'binary', label: 'Binary' },
        { value: 'hex', label: 'Hexadecimal' },
        { value: 'blocks', label: 'Blocks' },
      ],
      urlKey: 'set',
      description: 'The glyphs shown while a character is still unresolved.',
    },
    { key: 'duration', label: 'Scramble Duration', type: 'number', min: 200, max: 2500, step: 50, unit: 'ms', urlKey: 'dur', description: 'How long each character scrambles before it settles.' },
    { key: 'stagger', label: 'Stagger', type: 'number', min: 0, max: 120, step: 5, unit: 'ms', urlKey: 'stagger', description: 'Delay between the settling of neighbouring characters.' },
    { key: 'cycle', label: 'Glyph Change Interval', type: 'number', min: 20, max: 150, step: 5, unit: 'ms', urlKey: 'cycle', description: 'How often an unresolved character picks a new random glyph.' },
    {
      key: 'direction',
      label: 'Reveal Direction',
      type: 'select',
      options: [
        { value: 'left-to-right', label: 'Left to right' },
        { value: 'right-to-left', label: 'Right to left' },
        { value: 'center-out', label: 'Centre outward' },
        { value: 'random', label: 'Random order' },
      ],
      urlKey: 'dir',
      description: 'The order in which characters settle.',
    },
    { key: 'seed', label: 'Random Seed', type: 'number', min: 1, max: 99, step: 1, unit: '', urlKey: 'seed', description: 'The same seed always produces exactly the same sequence of glyphs.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'terminal', name: 'Terminal', description: 'Binary digits, slow and steady.', values: { charset: 'binary', duration: 900, stagger: 60, cycle: 35, direction: 'left-to-right', seed: 3 } },
    { id: 'cipher', name: 'Cipher', description: 'Hexadecimal characters settling in random order.', values: { charset: 'hex', duration: 800, stagger: 40, cycle: 50, direction: 'random', seed: 21 } },
    { id: 'glitch', name: 'Glitch', description: 'Blocks settling from the centre outward.', values: { charset: 'blocks', duration: 600, stagger: 30, cycle: 70, direction: 'center-out', seed: 12 } },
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
    baselineLabel: 'Instant text',
    enhancedLabel: 'Scramble',
    description: 'Without the effect the new message simply replaces the old one; the scramble gives it a moment of arrival.',
  },
  instruction: 'Select a message, or press Decode to replay the effect.',
  relatedPatterns: [
    { slug: 'odometer', reason: 'Another per-character value transition, with digits rolling instead of scrambling.' },
    { slug: 'mask-reveal', reason: 'Text can also be revealed with masks line by line instead of character by character.' },
    { slug: 'scroll-reveal', reason: 'The scramble is often triggered when a heading scrolls into view.' },
    { slug: 'icon-crossfade', reason: 'A quieter way to swap content when a strong effect would distract.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
