import { definePattern } from '@/registry/types'

export type MultiStepFormConfig = {
  duration: number
  distance: number
  validateOnBlur: boolean
}

export const defaults: MultiStepFormConfig = {
  duration: 280,
  distance: 28,
  validateOnBlur: true,
}

export default definePattern<MultiStepFormConfig>({
  id: 'multi-step-form',
  slug: 'multi-step-form',
  number: 63,
  name: 'Multi-Step Form',
  nameStatus: 'common',
  aliases: ['Form Wizard', 'Stepper Form', 'Multi-Page Form', 'Setup Wizard'],
  shortDescription: 'A form split into validated steps with a stepper, direction-aware slides and focus moved to each step heading.',
  description:
    'A multi-step form breaks a long task into focused steps. A stepper shows completed, current and upcoming steps; each step is validated before moving on, going back keeps the entered data, completed steps can be revisited, and the panel slides in the direction of travel while focus moves to a heading that reads “Step 2 of 4”.',
  categories: ['forms-input', 'navigation'],
  tags: ['wizard', 'stepper', 'multi-step', 'form validation', 'progress', 'onboarding', 'focus management', 'slide transition'],
  searchKeywords: [
    'step by step form',
    'form wizard with progress',
    'break long form into steps',
    'stepper with validation',
    'onboarding steps',
    'go back without losing data',
    'form with review step',
    'step slides left and right',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'transition'],
    triggers: ['click', 'input', 'state-change', 'keyboard'],
    motion: ['translation', 'opacity', 'color-transition'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['react', 'waapi', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'Only the current step is rendered and animated with transform and opacity through the Web Animations API; validation is a few string checks.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Next and Back buttons, or a click on a completed step',
  difficulty: 'intermediate',
  techniques: ['Per-step validation', 'Direction-aware slide', 'Focus management', 'Stepper with aria-current="step"', 'Persistent form state', 'Review step'],
  cssProperties: ['transform', 'opacity', 'transition'],
  jsApis: ['Element.animate()', 'aria-current', 'aria-invalid', 'aria-describedby', 'Element.focus()'],
  parameters: [
    { key: 'duration', label: 'Slide Duration', type: 'number', min: 0, max: 600, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the step slide.' },
    { key: 'distance', label: 'Slide Distance', type: 'number', min: 0, max: 80, step: 2, unit: 'px', urlKey: 'distance', description: 'How far the new step travels horizontally before settling.' },
    { key: 'validateOnBlur', label: 'Validate on Blur', type: 'boolean', urlKey: 'blur', description: 'Checks a field when it loses focus, not only when Next is pressed.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'subtle', name: 'Subtle', values: { duration: 200, distance: 14 } },
    { id: 'expressive', name: 'Expressive', values: { duration: 420, distance: 48 } },
    { id: 'fade', name: 'Fade Only', values: { distance: 0, duration: 180 } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: true,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'One long form',
    enhancedLabel: 'Multi-step',
    description: 'The same questions on one scrolling page with validation only on submit, compared with four short, validated steps and a stepper.',
  },
  instruction: 'Fill in the fields, press Next, go Back, or click a completed step in the stepper.',
  relatedPatterns: [
    { slug: 'staged-focus', reason: 'Also guides attention through a sequence, one stage at a time.' },
    { slug: 'checkmark-draw', reason: 'The completed-step checkmark is a natural place for this microinteraction.' },
    { slug: 'breadcrumbs', reason: 'Another way to show position in a path, for hierarchies instead of sequences.' },
    { slug: 'bottom-tab-bar', reason: 'Another state-preserving navigation pattern: each tab keeps its own state.' },
    { slug: 'inline-validation', reason: 'Checking each step’s fields before moving on, with the message next to the field.' },
    { slug: 'goal-gradient-effect', reason: 'The principle behind showing progress through the steps: the tendency to approach a goal increases as it gets closer.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
