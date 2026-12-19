import { definePattern } from '@/registry/types'

export type OtpInputConfig = {
  length: number
  groupSplit: boolean
  autoSubmit: boolean
  maskDigits: boolean
  verifyDelay: number
}

export const defaults: OtpInputConfig = { length: 6, groupSplit: true, autoSubmit: true, maskDigits: false, verifyDelay: 900 }

export default definePattern<OtpInputConfig>({
  id: 'otp-input',
  slug: 'otp-input',
  number: 39,
  name: 'One-Time Code Input',
  nameStatus: 'common',
  aliases: ['OTP Input', 'Verification Code Input', 'PIN Code Input', 'Segmented Code Field', '2FA Code Input'],
  shortDescription: 'A segmented digit field for verification codes with paste, auto-advance, auto-submit and clear error recovery.',
  description:
    'One real input, drawn as a row of boxes, collects the short code sent by SMS or an authenticator. Digits only, the caret box is highlighted, a pasted code fills every box, and a complete code can verify itself. A wrong code is explained in text, the field clears and focus stays put.',
  categories: ['forms-input', 'microinteractions'],
  tags: ['otp', 'verification', 'two-factor', '2fa', 'code', 'paste', 'autofill', 'segmented input', 'pin'],
  searchKeywords: ['otp input boxes', 'six digit code field', 'verification code input', 'enter code from sms', 'two factor code entry', 'pin code boxes', 'paste code into boxes'],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'microinteraction'],
    triggers: ['keyboard', 'input', 'focus'],
    motion: ['translation', 'opacity', 'scale'],
    platforms: ['cross-platform', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'A handful of small elements update per keystroke; the error shake animates transform only.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Typing or pasting digits into the code field',
  difficulty: 'intermediate',
  techniques: ['Single real input drawn as segments', 'Digit filtering and paste handling', 'Auto-submit on completion', 'Error recovery with kept focus', 'Polite live region'],
  cssProperties: ['transform', 'box-shadow', 'opacity', 'caret-color'],
  jsApis: ['autocomplete="one-time-code"', 'inputmode', 'selectionStart', 'ClipboardEvent.clipboardData', 'Element.animate()', 'WebOTP API (OTPCredential)'],
  parameters: [
    { key: 'length', label: 'Code Length', type: 'number', min: 4, max: 8, step: 1, unit: 'items', urlKey: 'length', description: 'Number of digits in the code.' },
    { key: 'groupSplit', label: 'Group Split', type: 'boolean', urlKey: 'split', description: 'Adds a divider in the middle, such as 3 + 3.' },
    { key: 'autoSubmit', label: 'Auto-Submit', type: 'boolean', urlKey: 'auto', description: 'Verifies as soon as the last digit is entered; otherwise a Verify button appears.' },
    { key: 'maskDigits', label: 'Mask Digits', type: 'boolean', urlKey: 'mask', description: 'Shows bullets instead of digits in the boxes.' },
    { key: 'verifyDelay', label: 'Verify Delay', type: 'number', min: 300, max: 2000, step: 100, unit: 'ms', urlKey: 'delay', description: 'How long the simulated verification takes.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'four-digit', name: 'Four Digits', values: { length: 4, groupSplit: false } },
    { id: 'manual-submit', name: 'Manual Submit', values: { autoSubmit: false } },
    { id: 'masked', name: 'Masked', values: { maskDigits: true, length: 8 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Plain text field',
    enhancedLabel: 'Segmented input',
    description: 'The baseline is one unformatted text field with a Verify button: no digit filtering, no visible length, no auto-submit and the rejected text stays in the field.',
  },
  instruction: 'Type any digits, then try the correct code 482915 (paste works too).',
  relatedPatterns: [
    { slug: 'inline-validation', reason: 'Both turn invalid input into a clear, text-based message next to the field.' },
    { slug: 'button-to-progress', reason: 'The verifying state resembles a button turning into progress feedback.' },
    { slug: 'password-strength-meter', reason: 'Another credential-entry field with live feedback and paste/autofill considerations.' },
    { slug: 'toast-stack', reason: 'Results are also announced through a polite live region.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
