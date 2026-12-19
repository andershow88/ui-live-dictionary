import { definePattern } from '@/registry/types'

export type InlineValidationConfig = {
  validateOn: string
  debounce: number
  showSuccess: boolean
}

export const defaults: InlineValidationConfig = { validateOn: 'blur', debounce: 400, showSuccess: true }

export default definePattern<InlineValidationConfig>({
  id: 'inline-validation',
  slug: 'inline-validation',
  number: 40,
  name: 'Inline Form Validation',
  nameStatus: 'common',
  aliases: ['Inline Validation', 'Real-Time Form Validation', 'Field-Level Validation', 'Inline Error Messages', 'Live Form Validation'],
  shortDescription: 'Fields are checked when you leave them, and the error clears the moment the value is fixed.',
  description:
    'Each field is validated at a chosen first moment (usually on blur) and then live while an error is showing, so messages appear beside the field and disappear as soon as they are resolved. Asynchronous checks such as username availability are debounced and show a spinner. Errors combine an icon with text and are tied to the field with ARIA.',
  categories: ['forms-input', 'feedback-status'],
  tags: ['validation', 'form', 'error message', 'blur', 'debounce', 'async validation', 'availability', 'aria-invalid', 'sign-up'],
  searchKeywords: ['validate on blur', 'form error messages next to field', 'real time form validation', 'username availability check', 'clear error as you type', 'inline errors vs summary'],
  classification: {
    types: ['feedback-pattern', 'component-pattern', 'interaction-pattern'],
    triggers: ['focus', 'input', 'keyboard'],
    motion: ['opacity', 'scale'],
    platforms: ['cross-platform', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Validation runs on small strings; the only expensive step is the network lookup, which is debounced and cancelable.',
  },
  interactionLabel: 'Feedback',
  trigger: 'A field losing focus, then any change to a field that shows an error',
  difficulty: 'beginner',
  techniques: ['Validate on blur then on input', 'Debounced asynchronous validation', 'aria-invalid and aria-describedby', 'Polite live region', 'Reserved message space'],
  cssProperties: ['opacity', 'transform', 'box-shadow'],
  jsApis: ['blur event', 'input event', 'Constraint Validation API', 'AbortController', 'aria-live'],
  parameters: [
    {
      key: 'validateOn',
      label: 'First Validation',
      type: 'segmented',
      options: [
        { value: 'blur', label: 'On blur' },
        { value: 'input', label: 'On input' },
        { value: 'submit', label: 'On submit' },
      ],
      urlKey: 'on',
      description: 'When a field is validated for the first time; afterwards it re-validates on every input.',
    },
    { key: 'debounce', label: 'Debounce', type: 'number', min: 100, max: 1200, step: 50, unit: 'ms', urlKey: 'debounce', description: 'Pause after typing before the availability check starts.' },
    { key: 'showSuccess', label: 'Show Success State', type: 'boolean', urlKey: 'success', description: 'Shows a check mark when a field is valid.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'eager', name: 'Eager', values: { validateOn: 'input', debounce: 250 } },
    { id: 'patient', name: 'Patient', values: { debounce: 800 } },
    { id: 'minimal', name: 'Minimal', values: { showSuccess: false } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Summary on submit',
    enhancedLabel: 'Inline validation',
    description: 'The baseline reports nothing until the form is submitted and then lists all problems in a summary at the top; the inline version tells you at the field.',
  },
  instruction: 'Type an email without a domain and tab away; try the username “maya”, which is taken.',
  relatedPatterns: [
    { slug: 'password-strength-meter', reason: 'Live feedback on a single field, usually in the same sign-up form.' },
    { slug: 'otp-input', reason: 'Another form control that turns a wrong entry into a clear message and recovery.' },
    { slug: 'tag-input', reason: 'Also validates entries as they are made (for example rejecting duplicates).' },
    { slug: 'inline-editing', reason: 'Edited values are validated in place before they are saved.' },
    { slug: 'toast-stack', reason: 'Another status channel, used for results that are not tied to a field.' },
    { slug: 'error-shake', reason: 'A brief shake that marks a rejected submission, always paired with a text message.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
