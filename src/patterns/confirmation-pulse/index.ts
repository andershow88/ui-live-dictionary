import { definePattern } from '@/registry/types'

export type ConfirmationPulseConfig = {
  duration: number
  spread: number
  rings: number
  bump: number
  tone: 'success' | 'accent' | 'neutral'
}

export const defaults: ConfirmationPulseConfig = {
  duration: 700,
  spread: 18,
  rings: 2,
  bump: 0.08,
  tone: 'success',
}

export default definePattern<ConfirmationPulseConfig>({
  id: 'confirmation-pulse',
  slug: 'confirmation-pulse',
  number: 5,
  name: 'Confirmation Pulse',
  nameStatus: 'descriptive',
  originalName: 'Pulse to confirm',
  aliases: ['Pulse to Confirm', 'Success Pulse', 'Ripple Confirmation', 'Ring Pulse', 'Acknowledgement Pulse'],
  shortDescription: 'A brief ring pulse and scale bump that acknowledges a successful action without extra text.',
  description:
    'After an action succeeds, the control emits one or more expanding rings that fade out and gives itself a small scale bump, while its icon briefly swaps to a check. The confirmation is communicated through motion at the point of interaction, so no toast or message is needed for low-stakes actions such as saving, copying or bookmarking.',
  categories: ['microinteractions', 'feedback-status'],
  tags: ['pulse', 'confirmation', 'ripple', 'ring', 'success', 'feedback', 'acknowledgement', 'motion'],
  searchKeywords: [
    'pulse',
    'success pulse',
    'ripple confirm',
    'button pulse after click',
    'confirm with animation',
    'copy feedback',
    'save feedback animation',
    'ring animation on click',
  ],
  classification: {
    types: ['microinteraction', 'feedback-pattern'],
    triggers: ['click', 'state-change'],
    motion: ['scale', 'opacity'],
    platforms: ['cross-platform'],
    environments: ['native-css', 'css-js', 'waapi', 'react'],
    performance: 'lightweight',
    performanceNote:
      'A handful of short, one-shot animations on a single control. Using transform and opacity keeps them on the compositor; the box-shadow ring in this demo is small and short-lived.',
  },
  interactionLabel: 'Feedback',
  trigger: 'Successful completion of an action such as save, copy or bookmark',
  difficulty: 'beginner',
  techniques: ['Expanding ring', 'Scale bump', 'Staggered rings', 'Icon swap to a check', 'Web Animations API'],
  cssProperties: ['box-shadow', 'transform', 'opacity', 'animation', '@keyframes'],
  jsApis: ['Element.animate()', 'Web Animations API'],
  parameters: [
    { key: 'duration', label: 'Duration', type: 'number', min: 250, max: 1500, step: 50, unit: 'ms', urlKey: 'duration', description: 'How long each ring takes to expand and fade.' },
    { key: 'spread', label: 'Ring Spread', type: 'number', min: 6, max: 40, step: 1, unit: 'px', urlKey: 'spread', description: 'How far the ring expands beyond the edge of the button.' },
    { key: 'rings', label: 'Rings', type: 'number', min: 1, max: 3, step: 1, unit: '', urlKey: 'rings', description: 'Number of staggered rings emitted per confirmation.' },
    { key: 'bump', label: 'Scale Bump', type: 'number', min: 0, max: 0.2, step: 0.01, unit: '', urlKey: 'bump', description: 'Extra scale the button reaches at the peak of the confirmation.' },
    { key: 'tone', label: 'Colour', type: 'segmented', urlKey: 'tone', options: [{ value: 'success', label: 'Success' }, { value: 'accent', label: 'Accent' }, { value: 'neutral', label: 'Neutral' }], description: 'The colour of the ring and the check icon.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'One faint ring, almost no bump.', values: { duration: 600, spread: 12, rings: 1, bump: 0.04, tone: 'neutral' } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'expressive', name: 'Expressive', description: 'Three rings with a visible bump.', values: { duration: 950, spread: 30, rings: 3, bump: 0.14, tone: 'success' } },
    { id: 'snappy', name: 'Snappy', values: { duration: 420, spread: 16, rings: 1, bump: 0.1, tone: 'accent' } },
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
    baselineLabel: 'No confirmation',
    enhancedLabel: 'Pulse',
    description: 'The baseline performs the action silently, so the user cannot tell whether it worked; the enhanced version acknowledges it at the point of interaction.',
  },
  instruction: 'Click Save, Copy link or Bookmark.',
  relatedPatterns: [
    { slug: 'checkmark-draw', reason: 'A stronger, drawn success mark for more significant completions.' },
    { slug: 'icon-crossfade', reason: 'The icon swap to a check uses the same crossfade technique.' },
    { slug: 'liquid-heart', reason: 'Another microinteraction that confirms a like with expressive motion.' },
    { slug: 'press-and-hold', reason: 'Can be followed by a pulse once the hold completes.' },
    { slug: 'toast-stack', reason: 'The heavier alternative when the confirmation needs text.' },
    { slug: 'error-shake', reason: 'The failure counterpart: a brief shake when an action is rejected.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
