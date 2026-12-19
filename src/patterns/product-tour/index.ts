import { definePattern } from '@/registry/types'

export type ProductTourConfig = {
  padding: number
  dim: number
  moveMs: number
  escapeSkips: boolean
}

export const defaults: ProductTourConfig = {
  padding: 6,
  dim: 0.5,
  moveMs: 380,
  escapeSkips: true,
}

export default definePattern<ProductTourConfig>({
  id: 'product-tour',
  slug: 'product-tour',
  number: 87,
  name: 'Product Tour',
  nameStatus: 'common',
  aliases: ['Guided Tour', 'Coach Marks', 'Feature Walkthrough', 'Spotlight Tour'],
  shortDescription: 'A spotlight and a step popover guide new users through real parts of the interface, one at a time.',
  description:
    'A dimmed layer with a cut-out highlights one element at a time while a popover explains it with “2 of 4”, Back, Next and Skip. The spotlight and the popover glide between targets, focus moves into the popover and returns to the starting button at the end, and Escape skips the tour.',
  categories: ['onboarding-guidance', 'overlays-popovers'],
  tags: ['onboarding', 'tour', 'spotlight', 'coach marks', 'walkthrough', 'popover', 'focus management', 'inert'],
  searchKeywords: [
    'guided tour for new users',
    'highlight element with spotlight',
    'step by step onboarding popover',
    'coach marks',
    'app walkthrough',
    'dim page except one element',
    'next back skip tour',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['translation', 'scale', 'opacity'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'react'],
    performance: 'lightweight',
    performanceNote:
      'The spotlight and the popover move with transform; only the small cut-out element changes width and height. Targets are measured once per step and on resize, never per frame.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Starting the tour, then Next, Back, Skip or Escape',
  difficulty: 'intermediate',
  techniques: ['Box-shadow spread cut-out', 'Popover placement with flipping and clamping', 'Inert background', 'Focus moved into the popover and restored at the end', 'ResizeObserver re-measurement'],
  cssProperties: ['box-shadow', 'transform', 'transition', 'border-radius', 'overflow'],
  jsApis: ['getBoundingClientRect()', 'ResizeObserver', 'HTMLElement.inert', 'HTMLElement.focus()', 'KeyboardEvent'],
  parameters: [
    { key: 'padding', label: 'Spotlight Padding', type: 'number', min: 0, max: 16, step: 1, unit: 'px', urlKey: 'padding', group: 'Spotlight', description: 'Space between the highlighted element and the edge of the cut-out.' },
    { key: 'dim', label: 'Dimming', type: 'number', min: 0.2, max: 0.8, step: 0.05, unit: '', urlKey: 'dim', group: 'Spotlight', description: 'Opacity of the dimmed layer around the cut-out.' },
    { key: 'moveMs', label: 'Move Duration', type: 'number', min: 100, max: 800, step: 20, unit: 'ms', urlKey: 'move', group: 'Motion', description: 'How long the spotlight and the popover take to move to the next target.' },
    { key: 'escapeSkips', label: 'Escape Skips', type: 'boolean', urlKey: 'escape', group: 'Behaviour', description: 'Pressing Escape ends the tour and returns focus to the start button.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'Light dimming, quick glide.', values: { padding: 4, dim: 0.3, moveMs: 260 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'focused', name: 'Focused', description: 'Strong dimming and generous padding.', values: { padding: 10, dim: 0.65, moveMs: 450 } },
    { id: 'snappy', name: 'Snappy', description: 'Almost instant between targets.', values: { moveMs: 140 } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: true,
    seek: false,
    responsivePreview: true,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Static modal',
    enhancedLabel: 'Guided tour',
    description: 'A modal lists every feature at once and loses the connection to the interface; the tour shows each feature where it lives.',
  },
  instruction: 'Press “Take the tour”, then use Next, Back and Skip (or press Escape).',
  relatedPatterns: [
    { slug: 'staged-focus', reason: 'Also dims everything except one focused region to direct attention.' },
    { slug: 'dropdown-menu', reason: 'Another anchored popup whose placement must stay inside its container.' },
    { slug: 'sliding-indicator', reason: 'The spotlight gliding between targets is a moving indicator.' },
    { slug: 'onboarding-checklist', reason: 'A complementary onboarding aid: the checklist tracks progress while the tour explains the interface.' },
    { slug: 'feature-hotspot', reason: 'A lighter way to introduce a single feature with a beacon instead of a full tour.' },
    { slug: 'popover', reason: 'The general pattern each step of the tour is built from: content anchored to the element it explains.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
