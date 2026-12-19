import { definePattern } from '@/registry/types'

export type CheckmarkDrawConfig = {
  drawDuration: number
  strokeWidth: number
  easing: string
  pop: boolean
  tint: boolean
}

export const defaults: CheckmarkDrawConfig = {
  drawDuration: 600,
  strokeWidth: 3,
  easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
  pop: true,
  tint: true,
}

export default definePattern<CheckmarkDrawConfig>({
  id: 'checkmark-draw',
  slug: 'checkmark-draw',
  number: 14,
  name: 'Animated Checkmark Stroke',
  nameStatus: 'descriptive',
  originalName: 'Checkmark draw',
  aliases: ['Checkmark Draw', 'Success Checkmark Animation', 'SVG Stroke Checkmark', 'Line Drawing Checkmark', 'Animated Tick'],
  shortDescription: 'A circle and a checkmark drawn stroke by stroke with SVG dash animation to confirm success.',
  description:
    'The outline of a circle is drawn first, then the tick inside it, by animating stroke-dashoffset on paths whose dash length equals the full path length. Context (title, amount, receipt) fades in once the mark is complete. The sequence is a pure function of time, so it can be scrubbed.',
  categories: ['animations-transitions', 'feedback-status', 'microinteractions'],
  tags: ['checkmark', 'success', 'svg', 'stroke', 'line drawing', 'dashoffset', 'confirmation', 'payment'],
  searchKeywords: [
    'checkmark',
    'success animation',
    'svg stroke',
    'line drawing',
    'draw tick',
    'stroke-dashoffset animation',
    'payment complete animation',
    'animated check',
  ],
  classification: {
    types: ['animation-technique', 'feedback-pattern', 'microinteraction'],
    triggers: ['state-change', 'click', 'programmatic'],
    motion: ['stroke-animation', 'scale', 'opacity'],
    platforms: ['cross-platform'],
    environments: ['svg', 'native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote: 'Two small SVG paths are animated once. stroke-dashoffset repaints only the icon, which is negligible for a single, short, one-shot animation.',
  },
  interactionLabel: 'State Transition',
  trigger: 'A process completes successfully (for example a payment or an export)',
  difficulty: 'beginner',
  techniques: ['stroke-dasharray / stroke-dashoffset', 'pathLength normalisation', 'Sequenced animation', 'Pure-function timeline'],
  cssProperties: ['stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'transform'],
  jsApis: ['SVGGeometryElement.getTotalLength()', 'Element.animate()'],
  parameters: [
    { key: 'drawDuration', label: 'Draw Duration', type: 'number', min: 200, max: 1500, step: 50, unit: 'ms', urlKey: 'duration', description: 'Time the circle takes to be drawn; the check follows proportionally.' },
    { key: 'strokeWidth', label: 'Stroke Width', type: 'number', min: 1.5, max: 6, step: 0.5, unit: 'px', urlKey: 'stroke', description: 'Line thickness of the circle and the check.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'The easing curve applied to each stroke.' },
    { key: 'pop', label: 'Completion Pop', type: 'boolean', urlKey: 'pop', description: 'Adds a brief scale bump when the check finishes.' },
    { key: 'tint', label: 'Tinted Disc', type: 'boolean', urlKey: 'tint', description: 'Fills the circle with a soft success tint as it completes.' },
  ],
  defaults,
  presets: [
    { id: 'quick', name: 'Quick', description: 'Brisk, for frequent confirmations.', values: { drawDuration: 350, strokeWidth: 3, easing: 'cubic-bezier(0.2, 0, 0, 1)', pop: false, tint: true } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'expressive', name: 'Expressive', description: 'Slower with a springy end.', values: { drawDuration: 1000, strokeWidth: 3.5, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', pop: true, tint: true } },
    { id: 'line', name: 'Line only', values: { drawDuration: 600, strokeWidth: 2, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pop: false, tint: false } },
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
    baselineLabel: 'Static icon',
    enhancedLabel: 'Drawn stroke',
    description: 'The baseline swaps in a finished checkmark with the message; the enhanced version draws it progressively before revealing the details.',
  },
  instruction: 'Click “Pay $48.00” to complete the payment, or drag the playback bar to scrub the animation.',
  relatedPatterns: [
    { slug: 'confirmation-pulse', reason: 'A lighter-weight acknowledgement for small actions.' },
    { slug: 'button-to-progress', reason: 'Often the step before a success checkmark: a button turns into a progress indicator.' },
    { slug: 'press-and-hold', reason: 'Ends in a success state that can use a drawn checkmark.' },
    { slug: 'icon-crossfade', reason: 'An alternative way to change an icon into a check.' },
    { slug: 'liquid-heart', reason: 'Another SVG-based success confirmation, with a fill instead of a stroke.' },
    { slug: 'onboarding-checklist', reason: 'Checking off setup tasks one by one, each with a completion mark.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
