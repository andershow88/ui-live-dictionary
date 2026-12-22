import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { InlineValidationConfig } from './index'

const WHEN: Record<string, string> = {
  blur: 'when the field loses focus',
  input: 'while typing (after the first character)',
  submit: 'only when the form is submitted',
}

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Inline validation checks a field and reports the result right next to it, instead of waiting for a submit and listing everything at the top. Errors are written in plain language, tied to the field they belong to, and cleared as soon as the value is fixed.',
    howItWorks:
      'A field is validated for the first time at a moment you choose (usually on blur, so people are not told they are wrong while they are still typing). From then on it is validated on every input, so the message disappears the moment the value becomes valid. Checks that need a server, such as username availability, are debounced and show a small spinner while they run.',
    trigger: 'A field losing focus (blur), then every change to a field that already shows an error; submitting the form.',
    whyUseful:
      'People learn about a problem while the field is still in front of them, know exactly where it is and see immediately when it is solved. This avoids the submit, scroll, find, fix, resubmit loop.',
    userExperience:
      'Leaving a field with an incomplete value shows an icon and a short sentence with a suggested fix. Correcting it removes the message at once and, optionally, shows a check. A username check pauses briefly, shows a spinner, then says whether the name is available.',
    commonlyUsed: ['Sign-up and sign-in forms', 'Checkout and address forms', 'Profile and settings pages', 'Username or domain availability checks'],
  },
  technical: {
    animationProperties: ['opacity (message fade-in)', 'transform: scale (success check)', 'box-shadow (field ring)'],
    implementationTechniques: [
      'Per-field state: value, touched, result (idle, checking, valid, invalid) and error text',
      'First validation on blur; once a field is touched, validate on every input',
      'Debounce asynchronous checks and cancel the previous one when the value changes',
      'noValidate on the form so the app controls messages; reuse the browser Constraint Validation API (validity, setCustomValidity) where it fits',
      'Reserve space for the message line so the layout does not jump',
      'On submit, focus the first invalid field and announce the number of problems',
    ],
    suggestedTiming: 'Debounce asynchronous checks by about 300–600 ms; message fade 150–200 ms.',
    suggestedEasing: 'ease-out for the message and the check mark.',
    performance: ['Validation functions are cheap; the only costly part is the network lookup, which is debounced and cancelable.'],
    accessibility: [
      'Mark the field with aria-invalid and connect the message with aria-describedby so it is read with the field.',
      'Use an icon plus text for errors; colour alone is not enough.',
      'Announce results that appear while focus is elsewhere (an availability check, an error after blur) through a polite live region; do not announce every keystroke.',
      'Write messages that say what to do, and suggest a fix when one is known.',
      'Keep a visible label; placeholders are not labels.',
      'Do not move focus on blur validation; move it to the first invalid field only after a submit attempt.',
    ],
  },
  bestPractices: {
    whenToUse: ['Fields with clear rules (format, length, availability).', 'Forms where people would otherwise discover errors only after submitting.', 'Anywhere a server-side check can be answered quickly.'],
    whenNotToUse: [
      'Do not validate empty optional fields or flag a field the person has not finished yet.',
      'Do not show errors for rules the user cannot know in advance without a hint next to the field.',
    ],
    recommendedBehavior: [
      'Validate on blur first, then live while an error is shown ("reward early, punish late").',
      'Say what is wrong and how to fix it, in plain words.',
      'Show success only where it carries information, for example availability.',
      'Always re-validate on submit, and again on the server.',
    ],
    commonMistakes: [
      'Showing an error while the person types the first characters of a valid value.',
      'Red borders with no message.',
      'Messages that appear far from the field or shift the layout.',
      'Clearing the error only on the next blur.',
      'Announcing every keystroke to screen readers.',
    ],
    mobile: ['Use the right input type and inputmode for each field so the keyboard matches.', 'Keep messages short; they share the screen with the keyboard.'],
    reducedMotion:
      'Messages and the success check appear instantly instead of fading or scaling in. The spinner only runs while a check is pending, and every state is also communicated by text.',
  },
  useCases: [
    { context: 'Account sign-up', example: 'Work email format and username availability with suggestions.' },
    { context: 'Checkout', example: 'Postal code or card number format checked when the field is left.' },
    { context: 'Workspace setup', example: 'A domain or workspace name checked for availability while typing.' },
  ],
  references: [
    { title: 'Error-message guidelines for forms', url: 'https://www.nngroup.com/articles/errors-forms-design-guidelines/', source: 'Nielsen Norman Group' },
    { title: 'Client-side form validation (Constraint validation)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation', source: 'MDN' },
    { title: 'Sign-up form best practices', url: 'https://web.dev/articles/sign-up-form-best-practices', source: 'web.dev' },
    { title: 'Understanding Success Criterion 3.3.3: Error Suggestion', url: 'https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html', source: 'W3C' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

export function implementation(config: InlineValidationConfig): ImplementationExample[] {
  const react = `import { useId, useRef, useState } from 'react'

const VALIDATE_ON: 'blur' | 'input' | 'submit' = '${config.validateOn}'   // ${WHEN[config.validateOn]}
const DEBOUNCE_MS = ${config.debounce}
const SHOW_SUCCESS = ${config.showSuccess}

type Result = 'idle' | 'checking' | 'valid' | 'invalid'

function checkEmail(value: string) {
  if (!value.trim()) return 'Enter your work email.'
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(value)) return 'Use an address like name@company.com.'
  return ''
}

export function EmailField() {
  const id = useId()
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState('')
  const result: Result = !touched ? 'idle' : error ? 'invalid' : 'valid'

  const validate = (next: string) => {
    setTouched(true)
    setError(checkEmail(next))
  }

  return (
    <div>
      <label htmlFor={id}>Work email</label>
      <input
        id={id}
        type="email"
        value={value}
        aria-invalid={result === 'invalid'}
        aria-describedby={result === 'invalid' ? \`\${id}-error\` : undefined}
        onChange={(e) => {
          setValue(e.target.value)
          // Re-validate on every change once an error is showing, so it clears as soon as it is fixed.
          if (VALIDATE_ON === 'input' || touched) validate(e.target.value)
        }}
        onBlur={() => VALIDATE_ON !== 'submit' && value && validate(value)}
      />
      {result === 'invalid' ? <p id={\`\${id}-error\`}>⚠ {error}</p> : null}
      {SHOW_SUCCESS && result === 'valid' ? <span aria-hidden>✓</span> : null}
    </div>
  )
}`
  const asyncCode = `// Debounced availability check with cancellation.
import { useEffect, useState } from 'react'

export function useUsernameAvailability(name: string, enabled: boolean) {
  const [state, setState] = useState<'idle' | 'checking' | 'available' | 'taken' | 'error'>('idle')

  useEffect(() => {
    if (!enabled || name.length < 3) return setState('idle')
    setState('checking')
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(\`/api/username-available?name=\${encodeURIComponent(name)}\`, { signal: controller.signal })
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`) // a 5xx answer is not "taken"
        const body: { available?: unknown } = await res.json()
        if (typeof body.available !== 'boolean') throw new Error('Unexpected answer')
        setState(body.available ? 'available' : 'taken')
      } catch {
        if (controller.signal.aborted) return // a newer check replaced this one
        setState('error') // offline or a failed answer: leave "checking", keep the field usable and re-check on submit
      }
    }, ${config.debounce})
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [name, enabled])

  return state
}
// Announce the result through <div role="status" aria-live="polite"> rather than on every keystroke.`
  return [
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'A field that validates ' + WHEN[config.validateOn] + ' and then live while an error is showing.', notes: ['Add noValidate to the form so your messages replace the browser bubbles.', 'Always validate again on the server.'] },
    { id: 'async', label: 'Async availability hook', language: 'tsx', code: asyncCode, explanation: `Debounces the lookup by ${config.debounce} ms and cancels stale requests.`, notes: ['The demo simulates the request locally; a real product calls its own API.', 'If the person submits while a check is pending, do not ignore the submit: show that you are waiting and send the form when the check ends (or let the server decide).'] },
  ]
}

export function prompt(config: InlineValidationConfig): string {
  return `Build an inline form validation experience for a sign-up card (work email and username; no password field) in React + TypeScript.

Validation timing: first validate each field ${WHEN[config.validateOn]}. Once a field shows an error, re-validate on every input so the error disappears as soon as the value is valid. ${config.showSuccess ? 'Show a check mark inside a field once it is valid.' : 'Do not show success indicators.'} Always re-validate everything on submit, focus the first invalid field and announce how many fields need attention.

Username availability is checked asynchronously: debounce ${config.debounce} ms, cancel the previous request, show a small spinner and the text "Checking availability…" while pending, then report "<name> is available." or "<name> is taken. Try <name>.k or <name>2027." through a polite live region (role="status").

Errors are an icon plus a short sentence that says how to fix the problem, placed directly under the field in a reserved line so the layout never jumps. Use aria-invalid and aria-describedby, visible labels (not placeholders), and visible focus rings. Put noValidate on the form. Fade the message in over ~150 ms and scale the check in; under prefers-reduced-motion show them instantly.

For comparison, the traditional version validates only on submit and lists all errors in a summary at the top of the form.`
}
