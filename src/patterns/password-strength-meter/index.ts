import { definePattern } from '@/registry/types'

export type PasswordStrengthConfig = {
  minLength: number
  showHints: boolean
  checkCommon: boolean
  revealed: boolean
}

export const defaults: PasswordStrengthConfig = { minLength: 8, showHints: true, checkCommon: true, revealed: false }

export default definePattern<PasswordStrengthConfig>({
  id: 'password-strength-meter',
  slug: 'password-strength-meter',
  number: 41,
  name: 'Password Strength Meter',
  nameStatus: 'common',
  aliases: ['Password Strength Indicator', 'Password Strength Bar', 'Password Meter', 'Password Complexity Indicator', 'Show Hide Password Toggle'],
  shortDescription: 'A password field with a segmented strength meter, a text label and hints that update as you type.',
  description:
    'While a new password is typed, a segmented meter, a text label and a short actionable hint update live, and a toggle reveals the text. The demo uses a transparent, length-weighted heuristic and a tiny common-password list; real products should check against large lists of known or breached passwords.',
  categories: ['forms-input', 'feedback-status'],
  tags: ['password', 'strength', 'meter', 'show password', 'hint', 'sign-up', 'passphrase', 'aria-pressed', 'live feedback'],
  searchKeywords: ['password strength bar', 'show hide password button', 'weak strong password indicator', 'password rules feedback', 'passphrase hint', 'create password field'],
  classification: {
    types: ['feedback-pattern', 'component-pattern', 'microinteraction'],
    triggers: ['input', 'keyboard'],
    motion: ['color-transition'],
    platforms: ['cross-platform', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'The heuristic is a few string operations per keystroke; the meter only transitions background colour on five small elements.',
  },
  interactionLabel: 'Feedback',
  trigger: 'Typing in the password field; pressing the show/hide toggle',
  difficulty: 'beginner',
  techniques: ['Live heuristic scoring', 'Segmented meter with text label', 'Show/hide toggle with aria-pressed', 'Debounced polite announcement', 'Actionable hint text'],
  cssProperties: ['background-color', 'transition'],
  jsApis: ['input event', 'aria-pressed', 'aria-describedby', 'autocomplete="new-password"'],
  parameters: [
    { key: 'minLength', label: 'Minimum Length', type: 'number', min: 8, max: 16, step: 1, unit: '', urlKey: 'min', description: 'Shortest password the meter accepts, counted in characters; also shifts every level.' },
    { key: 'showHints', label: 'Show Hints', type: 'boolean', urlKey: 'hints', description: 'Shows the actionable sentence under the meter.' },
    { key: 'checkCommon', label: 'Check Common Passwords', type: 'boolean', urlKey: 'common', description: 'Flags passwords that appear in the demo list of well-known passwords.' },
    { key: 'revealed', label: 'Start Revealed', type: 'boolean', urlKey: 'show', description: 'Starts with the password visible instead of hidden.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'strict', name: 'Strict', values: { minLength: 12 } },
    { id: 'quiet', name: 'Quiet', values: { showHints: false } },
    { id: 'revealed', name: 'Revealed', values: { revealed: true } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Static rules',
    enhancedLabel: 'Live meter',
    description: 'The baseline lists composition rules and gives no feedback until the form is submitted; the meter reacts to every keystroke and says what to improve.',
  },
  instruction: 'Type a password such as “summer2024”, then a longer phrase of unrelated words.',
  relatedPatterns: [
    { slug: 'inline-validation', reason: 'Live, field-level feedback that explains how to fix the value.' },
    { slug: 'otp-input', reason: 'Another credential field where autofill, paste and clear messaging matter.' },
    { slug: 'autosave-status', reason: 'Also communicates progress with text plus a polite announcement.' },
    { slug: 'icon-crossfade', reason: 'The show/hide toggle swaps two icons for one control state.' },
    { slug: 'floating-label', reason: 'A field label that stays visible while typing, often in the same sign-up form.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
