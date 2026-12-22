import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { OtpInputConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A one-time code input collects the short numeric code a service sends by SMS, e-mail or an authenticator app. It is drawn as a row of segmented boxes, one per digit, so people can see how many digits are expected and where they are.',
    howItWorks:
      'The most robust build is one real text input that carries the value, with the boxes drawn behind it from that value. The input keeps native behaviour (typing, Backspace, selection, paste, autofill, screen reader support); the boxes are decoration. Input is filtered to digits, the caret box is highlighted, and when the last digit arrives the form can submit by itself.',
    trigger: 'Typing or pasting digits into the field, or a code suggestion from the keyboard or password manager.',
    whyUseful:
      'A segmented row shows the expected length at a glance and gives each digit a clear place. Because it is a single field, the browser and operating system can recognise it, suggest a code received by SMS and fill it in one step.',
    userExperience:
      'Focus lands in the field, digits appear one box at a time, a pasted code fills every box, and a complete code is verified without another click. A wrong code is explained in text, the field clears and the cursor stays where the next attempt starts.',
    commonlyUsed: ['Two-factor sign-in', 'Phone number verification', 'E-mail confirmation', 'Payment confirmation', 'Account recovery'],
  },
  technical: {
    animationProperties: ['transform (error shake)', 'opacity', 'box-shadow (box state ring)'],
    implementationTechniques: [
      'One real <input> with autocomplete="one-time-code" and inputmode="numeric"; the boxes are aria-hidden and derived from its value',
      'Sanitise on input and on paste: keep digits only, cut to the code length',
      'Derive the highlighted caret box from selectionStart so arrow keys and clicks behave natively',
      'Auto-submit when the value reaches the code length, with a visible "Verifying…" state',
      'On failure: message, short shake, clear the value and keep focus in the field',
      'Optional digit masking drawn in the boxes, not by changing the input type',
    ],
    suggestedTiming: 'Shake 300–400 ms; box state change 150 ms; show a verifying state as soon as submission starts; clear the rejected digits after about 700 ms so they can be read.',
    suggestedEasing: 'ease-in-out for the shake; ease-out for the digit pop-in.',
    performance: ['Six to eight small elements re-rendered per keystroke; no layout reads. The shake animates transform only.'],
    accessibility: [
      'Give the single input an accessible name that contains the visible instruction text (aria-labelledby to the heading or paragraph).',
      'Do not split the code into separate inputs with automatic focus jumps: screen readers announce them as unrelated fields and autofill cannot fill them.',
      'Errors are text with an icon, linked with aria-describedby and aria-invalid; verifying and result messages go through a polite live region.',
      'Never rely on colour alone for the error state; the boxes only reinforce the message.',
      'Keep the focus indication visible: the caret box ring plus the native focus behaviour of the real input.',
      'Allow paste and do not block autofill.',
    ],
    compatibility: [
      'autocomplete="one-time-code" is a standard autofill token; keyboards and password managers decide whether to offer a code.',
      'The WebOTP API can read a code from an SMS in supporting browsers. Feature-detect it (check for OTPCredential) and keep the manual field as the fallback.',
    ],
  },
  bestPractices: {
    whenToUse: ['The code has a fixed, short length (4–8 digits).', 'People type the code from another device or message.', 'You want to verify as soon as the code is complete.'],
    whenNotToUse: [
      'Long or alphanumeric codes, where a normal text field with a clear format hint is easier.',
      'Cases where a link or push approval removes the need to type anything.',
    ],
    recommendedBehavior: [
      'Accept paste of the full code, including surrounding spaces or a dash, and strip everything that is not a digit.',
      'Keep focus in the field after an error and clear the rejected code.',
      'Say what went wrong and what to do next ("That code is incorrect"), and offer a way to request a new code.',
      'Provide a visible button when auto-submit is off or fails.',
      'Show a verifying state instead of freezing the field.',
    ],
    commonMistakes: [
      'One input per digit with focus jumping between them (breaks autofill, paste and screen readers).',
      'Blocking paste.',
      'Only turning the boxes red with no message.',
      'Clearing the field without telling the user why.',
      'Using type="number", which adds spinners and drops leading zeros.',
    ],
    mobile: ['inputmode="numeric" shows the numeric keypad.', 'Make every box and the whole row comfortably tappable; the real input covers the row.', 'Let the platform suggest the received code above the keyboard.'],
    reducedMotion:
      'Under reduced motion the error shake and the digit pop-in are removed. The error is still communicated by the message with its icon and by the box colour, and the field clears the same way.',
  },
  useCases: [
    { context: 'Two-factor sign-in', example: 'Enter the 6-digit code from your authenticator app to finish signing in.' },
    { context: 'Phone verification', example: 'Confirm a mobile number with a code sent by SMS.' },
    { context: 'E-mail confirmation', example: 'Verify a new address with a short code instead of a link.' },
  ],
  references: [
    { title: 'SMS OTP form best practices', url: 'https://web.dev/articles/sms-otp-form', source: 'web.dev' },
    { title: 'The HTML autocomplete attribute', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete', source: 'MDN' },
    { title: 'WebOTP API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebOTP_API', source: 'MDN' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

export function implementation(config: OtpInputConfig): ImplementationExample[] {
  const split = config.groupSplit && config.length > 3 ? Math.ceil(config.length / 2) : -1
  const react = `import { useId, useRef, useState } from 'react'

const LENGTH = ${config.length}
const SPLIT_AFTER = ${split}   // -1 = no divider
const AUTO_SUBMIT = ${config.autoSubmit}
const MASK = ${config.maskDigits}

export function OtpInput({ onComplete }: { onComplete: (code: string) => Promise<boolean> }) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [cursor, setCursor] = useState(0)
  const [focused, setFocused] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(code: string) {
    setBusy(true)
    const ok = await onComplete(code)
    setBusy(false)
    if (!ok) {
      setError('That code is incorrect. Try again.')
      setValue('')
      setCursor(0)
      inputRef.current?.focus()
    }
  }

  function apply(raw: string, caret?: number | null) {
    const next = raw.replace(/\\D/g, '').slice(0, LENGTH)
    setValue(next)
    setCursor(Math.min(caret ?? next.length, next.length))
    setError('')
    if (AUTO_SUBMIT && next.length === LENGTH) void submit(next)
  }

  return (
    <div>
      <p id={\`\${id}-label\`}>Enter the {LENGTH}-digit code we sent to •••• 4821</p>
      <div style={{ position: 'relative', display: 'flex', gap: 8 }}>
        {Array.from({ length: LENGTH }, (_, i) => (
          <span key={i} aria-hidden data-active={focused && i === Math.min(cursor, LENGTH - 1)} className="box">
            {value[i] ? (MASK ? '•' : value[i]) : ''}
          </span>
        ))}
        <input
          ref={inputRef}
          value={value}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={LENGTH}
          aria-labelledby={\`\${id}-label\`}
          aria-describedby={error ? \`\${id}-error\` : undefined}
          aria-invalid={!!error}
          readOnly={busy}
          onChange={(e) => apply(e.target.value, e.target.selectionStart)}
          onPaste={(e) => { e.preventDefault(); apply(e.clipboardData.getData('text')) }}
          onSelect={(e) => setCursor(e.currentTarget.selectionStart ?? 0)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ position: 'absolute', inset: 0, opacity: 0 }}
        />
      </div>
      {!AUTO_SUBMIT && (
        <button type="button" disabled={value.length < LENGTH || busy} onClick={() => void submit(value)}>Verify</button>
      )}
      {error ? <p id={\`\${id}-error\`}>{error}</p> : null}
      <div role="status" aria-live="polite" className="sr-only">{busy ? 'Verifying code' : error}</div>
    </div>
  )
}`
  const html = `<!-- One real input; the boxes are drawn from its value -->
<input
  type="text"
  inputmode="numeric"
  autocomplete="one-time-code"
  pattern="[0-9]*"
  maxlength="${config.length}"
  aria-labelledby="otp-label"
/>
<script>
  // Optional: read the code from an SMS where the WebOTP API exists (feature-detect first).
  if ('OTPCredential' in window) {
    const controller = new AbortController()
    navigator.credentials
      .get({ otp: { transport: ['sms'] }, signal: controller.signal })
      .then((otp) => { if (otp) document.querySelector('input').value = otp.code })
      .catch(() => {})
  }
</script>`
  return [
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'A single input holds the value; aria-hidden boxes mirror it and the caret box follows selectionStart.', notes: ['Style the .box elements with your design tokens; the input is transparent but stays focusable.'] },
    { id: 'html', label: 'HTML + WebOTP', language: 'html', code: html, explanation: 'The attributes that enable autofill and the numeric keypad, plus an optional feature-detected WebOTP request.' },
  ]
}

export function prompt(config: OtpInputConfig): string {
  return `Build a one-time code input (verification code field) for a React + TypeScript app.

Structure: ONE real <input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength=${config.length}> that holds the value, rendered visually as ${config.length} segmented boxes${config.groupSplit ? ' with a divider in the middle' : ''}. The boxes are aria-hidden and derived from the value; the input is transparent and covers them. Do not create one input per digit.

Behaviour: digits only (strip everything else, also on paste); the box at the caret is highlighted from selectionStart; Backspace and arrow keys work natively; pasting a full code fills all boxes. ${config.autoSubmit ? 'Submit automatically as soon as all digits are present' : 'Show a Verify button that enables when all digits are present, and submit on Enter'}. ${config.maskDigits ? 'Show digits as bullets in the boxes.' : 'Show the digits.'} While verifying, show "Verifying…" and make the field read-only (~${config.verifyDelay} ms in the demo). On success show a check and "Code verified". On a wrong code show an icon + text error ("That code is incorrect"), a short shake of the row (about 380 ms, translateX only), clear the field after ~700 ms and keep focus in it.

Accessibility: the input's accessible name contains the visible instruction text (aria-labelledby); error text is linked with aria-describedby and aria-invalid; announce verifying and results through a polite live region; never use colour alone; visible focus; respect prefers-reduced-motion by removing the shake and pop-in animations while keeping the message.

Enhancements: feature-detect the WebOTP API (OTPCredential) and fall back to the manual field. Do not block paste or autofill.`
}

export type { DocsModule }
