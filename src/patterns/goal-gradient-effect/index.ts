import { definePattern } from '@/registry/types'

export type GoalGradientConfig = {
  steps: number
  priorDone: number
  nearGoal: boolean
}

export const defaults: GoalGradientConfig = {
  steps: 5,
  priorDone: 2,
  nearGoal: true,
}

export default definePattern<GoalGradientConfig>({
  id: 'goal-gradient-effect',
  slug: 'goal-gradient-effect',
  number: 103,
  name: 'Goal-Gradient Effect',
  nameStatus: 'scientific',
  aliases: ['Goal Gradient Hypothesis', 'Goal-Gradient Hypothesis'],
  shortDescription: 'The tendency to approach a goal increases with proximity to it: show honest, visible progress.',
  description:
    'The goal-gradient effect says that the tendency to approach a goal increases with proximity to the goal, which is why a clear indication of progress is recommended. This experiment compares a profile-completion display that starts at zero with one that honestly includes steps already done, and highlights the final stretch. It illustrates the principle; it does not measure its effect.',
  categories: ['ux-principles', 'onboarding-guidance'],
  tags: ['goal gradient', 'progress', 'completion', 'onboarding', 'motivation', 'checklist', 'ux law'],
  searchKeywords: [
    'profile completion progress',
    'show progress to motivate users',
    'progress bar near the end',
    'onboarding checklist progress',
    'loyalty card progress',
    'steps already completed',
  ],
  classification: {
    types: ['ux-principle'],
    triggers: ['click', 'state-change'],
    motion: ['layout-animation', 'color-transition'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['react', 'native-css'],
    performance: 'lightweight',
    performanceNote: 'Two small progress bars with width transitions; nothing animates at rest.',
  },
  interactionLabel: 'Interactive Experiment',
  trigger: 'Complete the steps one by one and compare the two progress displays',
  difficulty: 'beginner',
  techniques: ['Progress indicator', 'Honest prior progress', 'Emphasis near the goal', 'progressbar semantics'],
  cssProperties: ['width', 'height', 'background-color', 'transition'],
  jsApis: ['role="progressbar"', 'aria-valuenow', 'aria-valuetext'],
  parameters: [
    { key: 'steps', label: 'Steps Ahead', type: 'number', min: 3, max: 8, step: 1, unit: 'items', urlKey: 'steps', description: 'How many steps the person still has to complete.' },
    { key: 'priorDone', label: 'Prior Steps Done', type: 'number', min: 0, max: 3, step: 1, unit: 'items', urlKey: 'prior', description: 'Steps that were really completed earlier (account, email…) and are counted in the second display.' },
    { key: 'nearGoal', label: 'Emphasise Final Stretch', type: 'boolean', urlKey: 'near', description: 'Makes the bar thicker and coloured when two or fewer steps remain.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'short', name: 'Short checklist', values: { steps: 3, priorDone: 2 } },
    { id: 'long', name: 'Long checklist', values: { steps: 8, priorDone: 3 } },
    { id: 'no-prior', name: 'No prior steps', description: 'Both displays are identical.', values: { priorDone: 0 } },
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
    baselineLabel: 'No progress indication',
    enhancedLabel: 'Visible progress',
    description: 'The baseline is a plain checklist; the experiment side shows two honest progress displays that differ only in whether completed prior steps are counted.',
  },
  instruction: 'Press “Complete next step” and compare how the two displays show progress.',
  relatedPatterns: [
    { slug: 'button-to-progress', reason: 'A button that turns into a progress indicator for a single action.' },
    { slug: 'checkmark-draw', reason: 'Completion feedback for individual steps.' },
    { slug: 'von-restorff-effect', reason: 'Batch companion: another principle presented as an illustration.' },
    { slug: 'skeleton-to-content', reason: 'Another way of showing that something is under way.' },
    { slug: 'multi-step-form', reason: 'A stepper that shows how many steps remain, making the approaching goal visible.' },
    { slug: 'onboarding-checklist', reason: 'A checklist whose progress ring shows how close setup is to done.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
