import { definePattern } from '@/registry/types'

export type OnboardingChecklistConfig = {
  checkMs: number
  ringMs: number
  successDelay: number
}

export const defaults: OnboardingChecklistConfig = {
  checkMs: 340,
  ringMs: 520,
  successDelay: 700,
}

export default definePattern<OnboardingChecklistConfig>({
  id: 'onboarding-checklist',
  slug: 'onboarding-checklist',
  number: 88,
  name: 'Onboarding Checklist',
  nameStatus: 'common',
  aliases: ['Setup Checklist', 'Getting Started Checklist', 'Onboarding Progress Card'],
  shortDescription: 'A “Get started” card with a progress ring, drawn check marks and a clearly emphasised next task.',
  description:
    'A compact card lists four or five setup tasks with a progress ring and “2 of 5 done”. Completing a task draws its check mark and advances the progress, the next suggested task is emphasised, and when everything is done the list collapses into a calm success state that can be dismissed.',
  categories: ['onboarding-guidance', 'feedback-status'],
  tags: ['onboarding', 'checklist', 'progress', 'ring', 'tasks', 'getting started', 'goal gradient', 'completion'],
  searchKeywords: [
    'getting started checklist',
    'setup progress card',
    'onboarding tasks with progress',
    'check mark draw animation',
    'progress ring tasks done',
    'dismissible success card',
  ],
  classification: {
    types: ['component-pattern', 'feedback-pattern'],
    triggers: ['click', 'state-change'],
    motion: ['stroke-animation', 'layout-animation', 'color-transition'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'svg', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Only stroke-dashoffset, colour and grid track sizes change on a list of about five rows. No frame loop runs; the transitions are CSS.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Completing a task, completing the last task, and Dismiss',
  difficulty: 'beginner',
  techniques: ['SVG stroke-dashoffset check mark', 'Progress ring from done / total', 'Next suggested task emphasis', 'Collapse with grid-template-rows', 'Polite status announcement'],
  cssProperties: ['stroke-dashoffset', 'stroke-dasharray', 'grid-template-rows', 'transition', 'background-color'],
  jsApis: ['pathLength', 'ARIA checkbox role', 'ARIA live regions', 'HTMLElement.inert'],
  parameters: [
    { key: 'checkMs', label: 'Check Draw', type: 'number', min: 100, max: 800, step: 20, unit: 'ms', urlKey: 'check', description: 'Duration of the stroke animation that draws the check mark.' },
    { key: 'ringMs', label: 'Ring Advance', type: 'number', min: 100, max: 1000, step: 20, unit: 'ms', urlKey: 'ring', description: 'Duration of the progress ring’s change when a task is completed.' },
    { key: 'successDelay', label: 'Success Delay', type: 'number', min: 200, max: 2000, step: 100, unit: 'ms', urlKey: 'delay', description: 'Pause after the last task before the card collapses into the success state.' },
  ],
  defaults,
  presets: [
    { id: 'snappy', name: 'Snappy', values: { checkMs: 220, ringMs: 320, successDelay: 400 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'calm', name: 'Calm', description: 'Slower strokes and a longer pause before the finish.', values: { checkMs: 520, ringMs: 800, successDelay: 1200 } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: true,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Plain to-do list',
    enhancedLabel: 'Onboarding checklist',
    description: 'A bulleted list gives no sense of progress or order; the checklist shows how far along the user is and what to do next.',
  },
  instruction: 'Click the open tasks to complete them. Click a completed task to undo it.',
  relatedPatterns: [
    { slug: 'checkmark-draw', reason: 'The check marks use the same stroke-drawing technique.' },
    { slug: 'confirmation-pulse', reason: 'Another small confirmation that a step was completed.' },
    { slug: 'button-to-progress', reason: 'Also turns progress into a visible, animated indicator.' },
    { slug: 'product-tour', reason: 'A complementary onboarding aid: the tour explains the interface while the checklist tracks setup.' },
    { slug: 'feature-hotspot', reason: 'A lighter way to point at one feature during onboarding.' },
    { slug: 'goal-gradient-effect', reason: 'The principle behind the progress ring: the tendency to approach a goal increases as it gets closer.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
