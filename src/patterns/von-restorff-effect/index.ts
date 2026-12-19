import { definePattern } from '@/registry/types'

export type VonRestorffConfig = {
  highlighted: string
  cue: string
  greyscale: boolean
}

export const defaults: VonRestorffConfig = {
  highlighted: 'pro',
  cue: 'both',
  greyscale: false,
}

export default definePattern<VonRestorffConfig>({
  id: 'von-restorff-effect',
  slug: 'von-restorff-effect',
  number: 102,
  name: 'Von Restorff Effect',
  nameStatus: 'scientific',
  aliases: ['Isolation Effect', 'Von Restorff Isolation Effect'],
  shortDescription: 'Among similar items, the one that differs is the one most likely to be remembered: use it with restraint.',
  description:
    'The Von Restorff effect, also called the Isolation Effect, predicts that the item that differs from the rest of a group of similar items is most likely to be remembered. This experiment lets you choose which plan stands out, turn the emphasis off, overuse it and check it in greyscale. It illustrates the principle; it does not measure it.',
  categories: ['ux-principles'],
  tags: ['von restorff', 'isolation effect', 'emphasis', 'visual distinction', 'attention', 'pricing table', 'ux law'],
  searchKeywords: [
    'make one item stand out',
    'highlight recommended plan',
    'emphasis in pricing table',
    'isolation effect ux',
    'distinctive item memory',
    'do not rely on colour alone',
  ],
  classification: {
    types: ['ux-principle'],
    triggers: ['click', 'selection', 'state-change'],
    motion: ['color-transition'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['react', 'native-css'],
    performance: 'lightweight',
    performanceNote: 'Three cards change colours and shadows with a short transition; nothing animates at rest.',
  },
  interactionLabel: 'Interactive Experiment',
  trigger: 'Choose which plan stands out, toggle the emphasis and compare cue styles',
  difficulty: 'beginner',
  techniques: ['Visual distinction', 'Two independent cues', 'Greyscale check', 'Restraint'],
  cssProperties: ['background-color', 'border-color', 'box-shadow', 'filter: grayscale()'],
  jsApis: [],
  parameters: [
    {
      key: 'highlighted',
      label: 'Distinct Plan',
      type: 'select',
      options: [
        { value: 'starter', label: 'Starter' },
        { value: 'pro', label: 'Pro' },
        { value: 'team', label: 'Team' },
      ],
      urlKey: 'plan',
      description: 'Which plan is made visually distinct.',
    },
    {
      key: 'cue',
      label: 'Cue Style',
      type: 'select',
      options: [
        { value: 'both', label: 'Colour + badge' },
        { value: 'colour', label: 'Colour only' },
        { value: 'all', label: 'Everything emphasised' },
      ],
      urlKey: 'cue',
      description: 'Which cues mark the distinct item, or emphasise every item to show overuse.',
    },
    { key: 'greyscale', label: 'Greyscale Preview', type: 'boolean', urlKey: 'grey', description: 'Removes colour to check that the emphasis does not depend on it.' },
  ],
  defaults,
  presets: [
    { id: 'recommended', name: 'Recommended plan', values: { ...defaults } },
    { id: 'colour-only', name: 'Colour only', description: 'Only tint and border: weaker without colour.', values: { cue: 'colour' } },
    { id: 'overused', name: 'Overused', description: 'Every plan is emphasised.', values: { cue: 'all' } },
    { id: 'greyscale', name: 'Greyscale check', values: { greyscale: true } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: true,
    reducedMotionAlternative: false,
  },
  comparison: {
    baselineLabel: 'All items alike',
    enhancedLabel: 'One item distinct',
    description: 'On the left all three plans look the same; on the right one differs through colour plus a badge.',
  },
  instruction: 'Choose which plan stands out, switch the emphasis off and on, and try the greyscale preview.',
  relatedPatterns: [
    { slug: 'hick-hyman-law', reason: 'Another principle about choosing between options: how the number of choices shapes decisions.' },
    { slug: 'staged-focus', reason: 'Also directs attention to one element by changing how the others look.' },
    { slug: 'goal-gradient-effect', reason: 'Batch companion: another UX principle presented as an illustration.' },
    { slug: 'law-of-proximity', reason: 'Batch companion: another Gestalt-style visual principle.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
