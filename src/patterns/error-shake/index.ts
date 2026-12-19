import { definePattern } from '@/registry/types'

export type ErrorShakeConfig = {
  amplitude: number
  cycles: number
  duration: number
}

export const defaults: ErrorShakeConfig = {
  amplitude: 10,
  cycles: 4,
  duration: 480,
}

export default definePattern<ErrorShakeConfig>({
  id: 'error-shake',
  slug: 'error-shake',
  number: 76,
  name: 'Error Shake',
  nameStatus: 'common',
  aliases: ['Shake on Error', 'Invalid Input Shake', 'Wrong Password Shake', 'Form Shake Animation'],
  shortDescription: 'A field shakes briefly on a rejected submission, backed by outline, icon and message.',
  description:
    'After a failed submission the field wrapper oscillates horizontally with a decaying sine wave, like a head shake. The motion is always paired with a red outline, an error icon and a specific message, and focus returns to the field with its text selected. With reduced motion only the static cues remain.',
  categories: ['microinteractions', 'feedback-status', 'forms-input'],
  tags: ['shake', 'error', 'validation', 'wiggle', 'damped oscillation', 'form', 'password', 'feedback'],
  searchKeywords: ['input shakes when wrong', 'wrong password animation', 'shake animation on invalid form', 'form field wiggle', 'invalid input feedback', 'shake effect login'],
  classification: {
    types: ['microinteraction', 'feedback-pattern'],
    triggers: ['click', 'input'],
    motion: ['translation'],
    platforms: ['cross-platform'],
    environments: ['react', 'waapi', 'native-css'],
    performance: 'lightweight',
    performanceNote: 'Only transform on one small element changes, so the animation runs on the compositor without layout.',
  },
  interactionLabel: 'Feedback',
  trigger: 'A rejected form submission or failed validation',
  difficulty: 'beginner',
  techniques: ['Damped sine keyframes', 'Web Animations API', 'aria-invalid and alert message', 'Focus and select on error'],
  cssProperties: ['transform', 'border-color', 'outline'],
  jsApis: ['Element.animate()', 'HTMLInputElement.select()', 'matchMedia()'],
  parameters: [
    { key: 'amplitude', label: 'Amplitude', type: 'number', min: 4, max: 24, step: 1, unit: 'px', urlKey: 'amp', description: 'Largest horizontal displacement at the start of the shake.' },
    { key: 'cycles', label: 'Oscillations', type: 'number', min: 2, max: 8, step: 1, unit: '', urlKey: 'cycles', description: 'Number of back-and-forth swings.' },
    { key: 'duration', label: 'Duration', type: 'number', min: 200, max: 1000, step: 20, unit: 'ms', urlKey: 'duration', description: 'Total length of the shake.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'subtle', name: 'Subtle', description: 'Small and brief, for dense forms.', values: { amplitude: 6, cycles: 3, duration: 360 } },
    { id: 'emphatic', name: 'Emphatic', values: { amplitude: 16, cycles: 5, duration: 640 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Text only',
    enhancedLabel: 'Shake with cues',
    description: 'The baseline only inserts an error line; the enhanced version adds a shake, outline, icon and focus return.',
  },
  instruction: 'Enter any password except “correct-horse” and press Sign in.',
  relatedPatterns: [
    { slug: 'confirmation-pulse', reason: 'The positive counterpart: a brief signal that something succeeded.' },
    { slug: 'toggle-squash', reason: 'Another small physical-feeling microinteraction on a control.' },
    { slug: 'checkmark-draw', reason: 'Success feedback to pair with the failure feedback.' },
    { slug: 'button-to-progress', reason: 'The submit button can show progress and error states too.' },
    { slug: 'inline-validation', reason: 'Field-level messages that explain what is wrong and how to fix it.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
