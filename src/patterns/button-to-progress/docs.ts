import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ButtonToProgressConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A button-to-progress transition turns the button that started an asynchronous action into its own status display: it contracts, shows a loading or progress indicator, and finally resolves into a success or error state before returning to idle.',
    howItWorks:
      'The button is a small state machine with the states idle, loading, progress, success and error. Activating it moves to loading: the width animates from a pill to a circle, the label fades out and a spinner appears and the button is disabled. When progress can be measured, the spinner is replaced by a ring whose stroke-dashoffset follows the progress value. When the request ends, the button widens again into a confirmation or an error pill and, after a short hold, resets to idle. A live region with the same text (progress in steps of a quarter) lets assistive technology receive the same information.',
    trigger: 'Clicking, tapping or pressing Enter/Space on a button that starts an asynchronous action (submit, save, export, upload).',
    whyUseful:
      'The user gets immediate confirmation that the action was received, sees that work is under way, and learns the result at the place they are already looking. Disabling the button during the work prevents duplicate submissions.',
    userExperience:
      'The press is acknowledged at once. The button shrinks into a ring that fills, then opens into a green check mark (or a red cross) and finally returns to its original form.',
    commonlyUsed: ['Form submit and save buttons', 'File export and upload actions', 'Payment and checkout buttons', 'Install, deploy and sync actions'],
  },
  technical: {
    animationProperties: ['width (pill to circle)', 'opacity (cross-fading content layers)', 'stroke-dashoffset (determinate ring)', 'rotation (spinner)', 'background-color (state colour)', 'transform: translateX() for the error shake'],
    implementationTechniques: [
      'A finite state machine (idle, loading, progress, success, error) instead of independent booleans, so impossible combinations cannot occur.',
      'Content layers stacked in the button with opacity transitions, so labels never reflow during the width change.',
      'A determinate ring built from an SVG circle with stroke-dasharray and stroke-dashoffset; an indeterminate spinner from a rotating arc.',
      'aria-busy and a polite live region (role="status") for assistive technology; the button keeps its accessible name or announces progress.',
      'A fixed width per state: CSS cannot transition to auto widths.',
    ],
    suggestedTiming: 'Morph 200–400 ms; show a spinner only for the time before progress is known; keep success or error visible for roughly one to two seconds before resetting.',
    suggestedEasing: 'A strong ease-out for the morph, linear or ease-in-out for the progress ring; a short ease-in-out shake for errors.',
    performance: [
      'Animating width triggers layout, which is acceptable for a single button; for many buttons use transform on an inner element.',
      'Stroke-dashoffset and opacity changes are cheap. Stop the spinner animation when it is not shown.',
    ],
    accessibility: [
      'Set aria-busy while working and keep the button focusable, or use aria-disabled so focus is not lost when it becomes busy.',
      'Announce the status in a live region (role="status" / aria-live="polite"): “Exporting… 50%” (in steps of 25 %, not for every percent), “Saved to Downloads”, “Export failed. Try again.”',
      'Never rely on colour alone: success and error also change icon and text.',
      'Respect prefers-reduced-motion: change state without the width animation and shake.',
    ],
  },
  bestPractices: {
    whenToUse: ['Actions that take longer than about a second', 'Actions with a clear success or failure result', 'Places where a separate progress bar or modal would be disproportionate'],
    whenNotToUse: ['Actions that finish instantly; show the result directly', 'Long-running background tasks that continue after leaving the page; use a persistent notification or task list instead', 'Progress that is not measurable and lasts several minutes'],
    recommendedBehavior: ['Disable activation while busy', 'Use a spinner for unknown duration and a ring or bar only when progress is measurable', 'Show an explicit error with a way to retry', 'Return the button to its original state afterwards'],
    commonMistakes: ['Leaving the button clickable, which creates duplicate requests', 'Showing a fake progress value that has no relation to the real work', 'Hiding errors by resetting silently', 'Changing the button width without reserving space, causing layout shifts in the surrounding form'],
    mobile: ['Keep a touch target of at least 44 × 44 px in every state, including the contracted circle.'],
    reducedMotion: 'Swap states without the morph and shake; keep spinner or progress text so that status remains visible. This demonstration applies instant width changes when reduced motion is requested.',
  },
  useCases: [
    { context: 'Reporting', example: 'Exporting Monthly Report.pdf shows progress and confirms with “Saved to Downloads”.' },
    { context: 'Forms', example: 'A Save changes button shows a spinner and then a check mark.' },
    { context: 'Deployment tools', example: 'A Deploy button reports progress and a clear failure state.' },
  ],
  interpretationNote:
    'No standard name exists for this pattern. It is also called a loading button, a progress button or a morphing submit button. “Button-to-Progress Transition” describes the sequence this entry demonstrates: idle, pressed, loading, progress, success or error, and reset.',
  references: [
    { title: 'aria-busy', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy', source: 'MDN' },
    { title: 'ARIA: status role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role', source: 'MDN' },
    { title: 'stroke-dashoffset', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset', source: 'MDN' },
    { title: 'WCAG 2.2: Status Messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function implementation(config: ButtonToProgressConfig): ImplementationExample[] {
  const { morphDuration, easing, resetDelay } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A state-machine button. onAction returns a promise and may report progress; the visuals follow the state.',
      code: `import { useRef, useState } from 'react'

type Phase = 'idle' | 'loading' | 'progress' | 'success' | 'error'

const MORPH = ${morphDuration}   // ms
const HOLD = ${resetDelay}       // ms the result stays visible
const EASING = '${easing}'
const RING = 2 * Math.PI * 12
const WIDTH: Record<Phase, number> = { idle: 172, loading: 44, progress: 44, success: 148, error: 136 }

export function ProgressButton({
  label,
  onAction,
}: {
  label: string
  onAction: (report: (fraction: number) => void) => Promise<void>
}) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState(0)
  const busy = phase === 'loading' || phase === 'progress'
  const ref = useRef<HTMLButtonElement>(null)

  async function run() {
    if (phase !== 'idle') return // never start twice
    setProgress(0)
    setPhase('loading')
    try {
      await onAction((fraction) => {
        setPhase('progress')
        setProgress(fraction)
      })
      setPhase('success')
    } catch {
      setPhase('error')
      ref.current?.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }],
        { duration: 320 },
      )
    }
    setTimeout(() => setPhase('idle'), HOLD + MORPH)
  }

  // Spoken in steps of a quarter: a polite message for every percent would be about a hundred.
  const status =
    phase === 'progress' ? \`Working… \${Math.min(75, Math.floor(progress * 4) * 25)}%\` : phase === 'success' ? 'Done' : phase === 'error' ? 'Failed. Try again.' : ''

  return (
    <>
      <button
        ref={ref}
        type="button"
        onClick={run}
        aria-busy={busy}
        aria-disabled={phase !== 'idle'}
        aria-label={phase === 'idle' ? label : status} // the layers below change opacity only: without a name they would all be read
        data-phase={phase}
        style={{ width: WIDTH[phase], height: 44, transition: \`width \${MORPH}ms \${EASING}, background-color 220ms\` }}
        className="progress-button"
      >
        <span className="layer" style={{ opacity: phase === 'idle' ? 1 : 0 }}>{label}</span>
        <svg className="layer spin" style={{ opacity: phase === 'loading' ? 1 : 0 }} viewBox="0 0 32 32" aria-hidden>
          <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={\`\${RING * 0.28} \${RING}\`} />
        </svg>
        <svg className="layer" style={{ opacity: phase === 'progress' ? 1 : 0, transform: 'rotate(-90deg)' }} viewBox="0 0 32 32" aria-hidden>
          <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={RING} strokeDashoffset={RING * (1 - progress)} />
        </svg>
        <span className="layer" style={{ opacity: phase === 'success' ? 1 : 0 }}>✓ Done</span>
        <span className="layer" style={{ opacity: phase === 'error' ? 1 : 0 }}>✕ Failed</span>
      </button>
      <div role="status" aria-live="polite">{status}</div>
    </>
  )
}`,
      notes: ['Clear the timeout on unmount, and use useReducer or a state machine library if the flow grows.', 'Keep the minimum touch target at 44 × 44 px in the contracted state.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The states are expressed with a data-phase attribute; every state has a fixed width so the width can transition.',
      code: `.progress-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  overflow: hidden;
  border: 0;
  border-radius: 9999px;
  background: #171717;
  color: white;
  font: 500 14px system-ui, sans-serif;
  transition: width ${morphDuration}ms ${easing}, background-color 220ms ease-out, scale 100ms ease-out;
}

.progress-button .layer {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  transition: opacity 150ms ease-out;
}

.progress-button[data-phase='idle'] { width: 172px; }
.progress-button[data-phase='loading'],
.progress-button[data-phase='progress'] { width: 44px; }
.progress-button[data-phase='success'] { width: 148px; background: #1a8f4c; }
.progress-button[data-phase='error'] { width: 136px; background: #d12f2f; }
.progress-button[data-phase='idle']:active { scale: 0.97; }

.spin { animation: spin 800ms linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
  .progress-button { transition: background-color 150ms; }
  .spin { animation-duration: 2s; }
}`,
    },
  ]
}

function prompt(config: ButtonToProgressConfig) {
  return `Implement a button-to-progress transition for an asynchronous action such as "Export report".

States: idle, pressed, loading, progress, success, error, reset. Model them as a finite state machine.
- Idle: a pill-shaped button with an icon and a label. Hover darkens the surface and lifts the shadow; pressing scales it to 0.97.
- On activation: animate the width from the pill to a circle (the button height) over ${config.morphDuration} ms with the easing ${config.easing}; fade the label out; disable further activation and set aria-busy.
- Loading: show an indeterminate spinner for ${config.loadingDuration} ms (or until progress is measurable).
- Progress: replace the spinner with a determinate ring (SVG stroke-dashoffset) that fills over about ${config.progressDuration} ms; a caption below reports "Exporting… 42%" (a live region announces it in steps of 25 %, not for every percent).
- Result: the request ${config.outcome === 'success' ? 'succeeds: widen into a green pill with a check mark and "Done"' : 'fails at about two thirds: widen into a red pill with a cross and "Failed", shake it horizontally for about 380 ms'}, and a caption states the result.
- Reset: after ${config.resetDelay} ms return to the idle appearance with the same morph.

Requirements:
- Keep a fixed width per state so the width can transition, and stack content layers with opacity transitions so labels never reflow.
- Announce status through a polite live region (role="status"); never rely on colour alone.
- Ignore clicks while busy; the button must remain focusable and keyboard-operable.
- Respect prefers-reduced-motion: change state without the width animation and shake.
- Clean up timers and animations on unmount.

The result should feel responsive, tidy and trustworthy, and match the existing design system.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ButtonToProgressConfig>)
