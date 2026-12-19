import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { PasswordStrengthConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A password strength meter gives live feedback while someone creates a password: a segmented bar, a word such as "Fair" or "Strong", and a short hint that says what would improve it. A show/hide toggle lets them check what they typed.',
    howItWorks:
      'On every input the password is scored by a heuristic. The result drives the filled segments, the text label and the hint. The demo heuristic is deliberately simple and visible: it measures length (counting repeated characters only partly), checks a tiny list of well-known passwords and imposes no rules about character types. The text result is announced to assistive technology only after typing pauses.',
    trigger: 'Typing in the password field; pressing the show/hide toggle.',
    whyUseful:
      'People get immediate, specific guidance instead of a rejection after submit, and the guidance steers them toward longer passphrases rather than symbol puzzles.',
    userExperience:
      'The meter starts empty with a neutral hint. As the password grows, segments fill, the label changes and the hint becomes concrete ("Add another word or two"). The eye button reveals or hides the text without losing the value.',
    commonlyUsed: ['Sign-up forms', 'Password change screens', 'Password reset flows', 'Account recovery'],
  },
  technical: {
    animationProperties: ['background-color (segments)'],
    implementationTechniques: [
      'Pure scoring function: value in, { level, label, hint } out',
      'Meter segments are decorative (aria-hidden); the text label and hint carry the meaning',
      'Show/hide toggle: a button with a constant accessible name and aria-pressed, switching the input type between password and text',
      'Debounce the live-region announcement so it is not read on every keystroke',
      'autocomplete="new-password" so password managers can offer to generate and save a password',
    ],
    suggestedTiming: 'Segment colour change about 300 ms; announce after roughly 700–1000 ms of no typing.',
    suggestedEasing: 'ease for colour transitions.',
    performance: ['A heuristic costs a few string operations per keystroke. Heavy estimators or breached-password lookups should run debounced, and a breach check should be done by a server or a privacy-preserving lookup.'],
    accessibility: [
      'Never show strength by colour alone: the label and the hint are text.',
      'Keep the toggle name constant ("Show password") and expose the state with aria-pressed; it needs a visible focus ring and a target of at least 24 by 24 px.',
      'Connect the hint to the input with aria-describedby.',
      'Announce the result politely and only after typing pauses.',
      'Allow paste and password managers.',
    ],
  },
  bestPractices: {
    whenToUse: ['When people choose a new password.', 'When you can give a meaningful, honest assessment (length and a check against common passwords).'],
    whenNotToUse: [
      'When signing in: a meter on an existing password is noise.',
      'As the only gate: a green meter does not make a password safe, and the server must apply its own policy.',
    ],
    recommendedBehavior: [
      'Prefer length over composition rules. NIST SP 800-63B (Digital Identity Guidelines) says verifiers shall not impose composition rules such as requiring mixtures of character types, and that single-factor passwords have a minimum length of 15 characters (8 where the password is only part of multi-factor authentication).',
      'The same guideline says verifiers should permit a maximum length of at least 64 characters, shall compare a new password against a blocklist of commonly used, expected or compromised passwords (and tell the person why it was rejected), shall allow password managers and autofill, should permit paste, and should offer an option to display the password while it is entered. Read the current text of section 3.1.1 before you set your policy.',
      'Give hints that say what to do next, not what is wrong in the abstract.',
      'Be honest that the demo heuristic is illustrative; a production check should use a large list of known-breached or common passwords.',
    ],
    commonMistakes: [
      'Requiring an uppercase letter, a digit and a symbol, which pushes people to predictable substitutions.',
      'Colour-only meters.',
      'Blocking paste or autofill.',
      'Silently capping the length at a low number.',
      'Announcing the meter on every keystroke.',
    ],
    mobile: ['Keep the toggle a comfortable touch target.', 'Do not let the hint text push the field out of view when the keyboard is open.'],
    reducedMotion:
      'Segment colours change within 100 ms instead of fading over 300 ms. The meter never relies on motion: the label and hint carry the same information.',
  },
  useCases: [
    { context: 'Sign-up', example: 'Choosing a password for a new workspace account.' },
    { context: 'Password change', example: 'Replacing a password in account settings.' },
    { context: 'Recovery', example: 'Setting a new password after a reset link.' },
  ],
  references: [
    { title: 'NIST SP 800-63B: Authentication and Authenticator Management', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html', source: 'NIST' },
    { title: 'Sign-up form best practices', url: 'https://web.dev/articles/sign-up-form-best-practices', source: 'web.dev' },
    { title: 'aria-pressed', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed', source: 'MDN' },
    { title: 'The HTML autocomplete attribute', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete', source: 'MDN' },
  ],
}

export function implementation(config: PasswordStrengthConfig): ImplementationExample[] {
  const code = `import { useId, useState } from 'react'

const MIN_LENGTH = ${config.minLength}
const COMMON = ['password', '123456', 'qwerty', 'letmein', 'welcome']   // use a large real list in production
const LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'] as const

export function score(value: string) {
  if (!value) return { level: -1, label: '', hint: \`Use at least \${MIN_LENGTH} characters. Longer is better.\` }
  ${config.checkCommon ? "if (COMMON.includes(value.toLowerCase())) return { level: 0, label: 'Too common', hint: 'Try three or four unrelated words.' }" : '// common-password check disabled'}
  // Length-weighted: repeated characters count only partly. No rules about character types.
  const effective = Math.min(value.length, new Set(value.toLowerCase()).size * 2)
  if (value.length < MIN_LENGTH) return { level: 0, label: 'Too short', hint: \`Add \${MIN_LENGTH - value.length} more characters.\` }
  const level = effective < MIN_LENGTH + 3 ? 1 : effective < MIN_LENGTH + 6 ? 2 : effective < MIN_LENGTH + 10 ? 3 : 4
  return { level, label: LABELS[level], hint: level < 3 ? 'Add another word or two.' : 'Strong enough to remember and hard to guess.' }
}

export function PasswordField() {
  const id = useId()
  const [value, setValue] = useState('')
  const [shown, setShown] = useState(${config.revealed})
  const result = score(value)

  return (
    <div>
      <label htmlFor={id}>Password</label>
      <div style={{ position: 'relative' }}>
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          autoComplete="new-password"
          value={value}
          aria-describedby={\`\${id}-hint\`}
          onChange={(e) => setValue(e.target.value)}
        />
        <button type="button" aria-label="Show password" aria-pressed={shown} onClick={() => setShown((s) => !s)}>
          {shown ? 'Hide' : 'Show'}
        </button>
      </div>
      <div aria-hidden style={{ display: 'flex', gap: 4 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} data-filled={result.level >= i} className="segment" />
        ))}
      </div>
      <span>{result.label}</span>
      ${config.showHints ? '<p id={`${id}-hint`}>{result.hint}</p>' : '<p id={`${id}-hint`} className="sr-only">{result.hint}</p>'}
    </div>
  )
}`
  return [
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code, explanation: 'A pure scoring function drives a decorative meter, a text label and a described-by hint.', notes: ['Replace the tiny COMMON list with a large list of known or breached passwords, checked on the server.', 'Debounce a live-region announcement; see the demo for the approach.'] },
  ]
}

export function prompt(config: PasswordStrengthConfig): string {
  return `Build a "Create a password" field with a live strength meter in React + TypeScript.

Field: <input autoComplete="new-password"> with a visible label, and a show/hide toggle button inside it (constant aria-label "Show password", aria-pressed reflects the state, at least 24x24 px target, visible focus ring). ${config.revealed ? 'Start with the password visible.' : 'Start with the password hidden.'}

Meter: five decorative segments (aria-hidden) that fill with the level, plus a visible text label (Too weak, Weak, Fair, Good, Strong) so strength is never communicated by colour alone. ${config.showHints ? 'Under it show one short, actionable hint that updates as you type, for example "Add another word or two."' : 'Keep the hint text for screen readers only (visually hidden).'}

Scoring: a transparent, length-weighted heuristic with a minimum length of ${config.minLength}; repeated characters count only partly; no composition rules (no required symbols or digits). ${config.checkCommon ? 'Flag passwords found in a small list of well-known passwords as "Too common".' : 'Do not check against a common-password list.'} Mention in comments that production code should check against a large list of known or breached passwords and that the server enforces policy.

Announce the result through a polite live region only after typing pauses (about 800 ms), not on every keystroke. Segment colours transition over ~300 ms; with prefers-reduced-motion use ~100 ms. Allow paste and password managers.`
}
