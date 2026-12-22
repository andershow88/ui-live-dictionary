import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ErrorShakeConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An error shake is a brief, damped horizontal oscillation of a form field (or a whole card) after a rejected submission, like a person shaking their head. It is paired with persistent cues: a red outline, an icon and an explanatory message.',
    howItWorks:
      'When the server or validator rejects the input, the field wrapper is animated with a decaying sine wave: x(t) = A · e^(−k·t) · sin(2π · cycles · t). At the same time the field is marked invalid (outline, icon, aria-invalid), a specific message appears in an alert region, and focus returns to the field with its text selected so the user can retype immediately.',
    trigger: 'A failed submission or validation, such as a wrong password.',
    whyUseful:
      'Motion is picked up in peripheral vision and says “no” faster than text. Because it is short and decays, it does not feel harsh. The persistent cues guarantee that the error is still understood once the motion has ended, or if motion is not perceived at all.',
    userExperience: 'A short, human “nope”, followed by a clear message and a field that is ready for another attempt.',
    commonlyUsed: ['Sign-in and PIN entry', 'Verification codes and promo codes', 'Inline form validation on submit', 'Confirmation dialogs that require typing a name'],
  },
  technical: {
    animationProperties: ['transform: translateX()'],
    implementationTechniques: [
      'Sample the damped sine into keyframes and run them with Element.animate() using linear easing; the keyframe density provides the smoothness. Around 8 samples per cycle is enough.',
      'Alternatively write a small @keyframes rule with a fixed set of offsets (for example ±A, ∓0.8A, ±0.6A…) and toggle a class.',
      'Re-trigger safely: cancel the previous animation before starting a new one so repeated failures always shake from the start.',
      'Mark the input with aria-invalid="true" and link the message with aria-describedby; render the message in a role="alert" element that is already in the DOM so it is announced.',
      'Move focus back to the field and select its content (input.focus({ preventScroll: true }); input.select()).',
    ],
    suggestedTiming: '350–600 ms in total with 3–5 oscillations; the amplitude should stay modest (about 6–12 px) so the layout around the field does not feel broken.',
    suggestedEasing: 'linear between densely sampled keyframes; the decay comes from the sampled values, not from an easing curve.',
    performance: ['Only transform changes, which the compositor can animate.', 'The animated element is small; no layout or paint-heavy properties are involved.'],
    accessibility: [
      'Motion is never the only cue: the field has a red outline, an error icon and a specific text message. Colour is also not the only cue because the icon and text are present.',
      'WCAG 2.3.3 (Animation from Interactions, level AAA) asks that motion animation triggered by interaction can be disabled unless it is essential; honour prefers-reduced-motion by skipping the shake.',
      'Announce the message through an alert region and keep aria-invalid in sync with the visible state.',
      'Move focus back to the invalid field and select its text, so keyboard and screen-reader users land where they must act.',
      'Messages should be specific and tell people how to recover (Nielsen Norman Group’s form error guidance).',
    ],
  },
  bestPractices: {
    whenToUse: ['A rejected submit where one field is at fault', 'Short, low-stakes inputs like passwords or codes', 'Interfaces with a friendly, playful tone'],
    whenNotToUse: ['Validation while the user is still typing (it is distracting)', 'Large forms with many errors (use an error summary instead)', 'When the user prefers reduced motion (use static cues only)'],
    recommendedBehavior: [
      'Combine the shake with outline, icon and message; keep the message next to the field.',
      'Keep the oscillation short and decaying; do not loop.',
      'Do not clear what the user typed unless security requires it; select it instead.',
      'Do not shake the whole page or shift surrounding layout.',
    ],
    commonMistakes: [
      'Relying on the shake alone to communicate the error',
      'A shake that is too large, too long or does not decay',
      'Re-triggering while the previous shake is still running, so it stutters',
      'Vague messages such as “Error” instead of what went wrong',
    ],
    mobile: ['Keep the amplitude small on narrow screens so the field does not leave the viewport; keep the field and the message visible above the on-screen keyboard.'],
    reducedMotion: 'No shake is played. The red outline, the error icon and the message still appear and focus still returns to the field with its text selected, so the error is fully communicated without any movement.',
  },
  useCases: [
    { context: 'Authentication', example: 'A wrong password or PIN shakes the field and explains how to recover.' },
    { context: 'Checkout', example: 'An invalid promo code shakes its field next to a message.' },
    { context: 'Verification', example: 'A wrong one-time code shakes the code input and clears the selection for a retry.' },
  ],
  references: [
    { title: 'Understanding SC 2.3.3: Animation from Interactions', url: 'https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html', source: 'W3C' },
    { title: 'Error-Message Guidelines for Forms', url: 'https://www.nngroup.com/articles/errors-forms-design-guidelines/', source: 'Nielsen Norman Group' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

export function implementation(config: ErrorShakeConfig): ImplementationExample[] {
  const { amplitude, cycles, duration } = config
  return [
    {
      id: 'ts',
      label: 'React + Web Animations API',
      language: 'tsx',
      explanation: 'A damped sine sampled into keyframes and played on the field wrapper, with the persistent error cues and focus handling.',
      code: `import { useId, useRef, useState } from 'react'

const AMPLITUDE = ${amplitude} // px
const CYCLES = ${cycles}
const DURATION = ${duration} // ms

function shakeKeyframes(): Keyframe[] {
  const samples = Math.max(12, Math.round(CYCLES * 8))
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = i / samples
    const x = AMPLITUDE * Math.exp(-3 * t) * Math.sin(2 * Math.PI * CYCLES * t)
    return { transform: \`translateX(\${x.toFixed(2)}px)\`, offset: t }
  })
}

export function PasswordField({ verify }: { verify: (value: string) => Promise<boolean> }) {
  const id = useId()
  const wrapper = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const animation = useRef<Animation | null>(null)
  const [error, setError] = useState(false)

  async function submit() {
    if (await verify(input.current!.value)) return
    setError(true)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    animation.current?.cancel()
    if (!reduce) animation.current = wrapper.current!.animate(shakeKeyframes(), { duration: DURATION, easing: 'linear' })
    input.current!.focus({ preventScroll: true })
    input.current!.select()
  }

  return (
    <div>
      <label htmlFor={id}>Password</label>
      <div ref={wrapper}>
        <input ref={input} id={id} type="password" aria-invalid={error} aria-describedby={error ? \`\${id}-error\` : undefined} onChange={() => setError(false)} />
        {error && <span aria-hidden="true">⚠</span>}
      </div>
      <p id={\`\${id}-error\`} role="alert">{error ? 'Incorrect password. Check Caps Lock or reset your password.' : null}</p>
      <button type="button" onClick={submit}>Sign in</button>
    </div>
  )
}`,
      notes: ['Style [aria-invalid="true"] with a red border and outline; the shake is only an addition.'],
    },
    {
      id: 'css',
      label: 'CSS keyframes',
      language: 'css',
      explanation: 'A fixed keyframe version without JavaScript for the motion; toggle the class on failure and remove it on animationend.',
      code: `.field-shake { animation: shake ${duration}ms linear; }

@keyframes shake {
  0%   { transform: translateX(0); }
  12%  { transform: translateX(${(amplitude * 0.9).toFixed(1)}px); }
  25%  { transform: translateX(${(-amplitude * 0.7).toFixed(1)}px); }
  38%  { transform: translateX(${(amplitude * 0.5).toFixed(1)}px); }
  52%  { transform: translateX(${(-amplitude * 0.35).toFixed(1)}px); }
  66%  { transform: translateX(${(amplitude * 0.2).toFixed(1)}px); }
  80%  { transform: translateX(${(-amplitude * 0.1).toFixed(1)}px); }
  100% { transform: translateX(0); }
}

input[aria-invalid="true"] {
  border-color: var(--destructive);
  outline: 2px solid color-mix(in oklab, var(--destructive) 30%, transparent);
}

@media (prefers-reduced-motion: reduce) {
  .field-shake { animation: none; }
}`,
      notes: ['This fixed keyframe set is a simplification of the ' + cycles + '-cycle damped sine used in the React example.'],
    },
  ]
}

export function prompt(config: ErrorShakeConfig): string {
  const { amplitude, cycles, duration } = config
  return `Implement an error shake for a sign-in form (email and password) with a rejected password.

Behaviour
- When submission is rejected, animate the password field wrapper horizontally with a damped sine wave: x(t) = ${amplitude}px · e^(−3t) · sin(2π · ${cycles} · t) over ${duration} ms, using linear easing between densely sampled keyframes (Web Animations API). Cancel any running shake before starting a new one.
- At the same time show persistent cues: a red border and soft red outline, an error icon inside the field, and a specific message below ("Incorrect password. Check Caps Lock or reset your password.") in a role="alert" element. Set aria-invalid="true" and aria-describedby on the input. The shake must never be the only cue.
- Return focus to the field and select its text, so the next keystroke replaces it. Clear the error state when the user edits the field.

Accessibility and performance
- With prefers-reduced-motion: reduce, play no shake; keep the outline, icon, message and focus handling.
- Animate only transform on the wrapper; do not shift surrounding layout.
- Keep the message text specific and actionable; targets at least 24 × 24 px.

Final result: a short, human "no" that is always backed by clear, persistent feedback.`
}
