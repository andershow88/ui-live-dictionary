import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { MultiStepFormConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A multi-step form (wizard) splits a long task into a short sequence of focused steps. A stepper shows which steps are done, which one is current and which are still ahead; each step is validated before the user moves on, and going back never loses what was entered.',
    howItWorks:
      'The form keeps all entered data in one place, so steps can be left and revisited freely. “Next” validates only the fields of the current step and shows errors next to their fields; when the step is valid, the new step slides in from the side the user is travelling toward, and keyboard focus moves to the new step’s heading, which reads “Step 2 of 4: Workspace”. Completed steps in the stepper are buttons that jump back, and the last step summarises everything with “Edit” links.',
    trigger: 'Next and Back buttons, or a click on a completed step in the stepper.',
    whyUseful:
      'Short steps lower the effort of each decision, show progress, and make errors easier to find and fix because they are local to one small group of fields. Review before submitting prevents mistakes.',
    userExperience:
      'The user always knows where they are (“Step 2 of 4”), what is left, and can go back at any time. The content slides in the direction of travel, so forward and back feel like moving along a line.',
    commonlyUsed: ['Account and workspace onboarding', 'Checkout and booking flows', 'Applications and registrations', 'Configuration and import wizards'],
  },
  technical: {
    animationProperties: ['transform: translateX() with opacity for the step panel', 'background and border colour for the stepper'],
    implementationTechniques: [
      'One state object for all fields; the step index is separate state',
      'A pure validation function per step, run on Next and when a field with an error changes',
      'Direction-aware slide: translateX(±distance) to 0 with opacity, using the Web Animations API',
      'Focus moved to the step heading after every step change',
      'Stepper as an ordered list; current step with aria-current="step", completed steps as buttons',
      'A polite live region that announces the step and the number of fields that need attention',
    ],
    suggestedTiming: '220–320 ms for the slide, with a travel of about 24–32 px; the stepper’s colour change takes about 200 ms.',
    suggestedEasing: 'Ease-out such as cubic-bezier(0.22, 1, 0.36, 1) so the panel settles gently.',
    performance: [
      'Animate transform and opacity of a single panel; do not animate height.',
      'Render only the current step; the data lives in state, not in the DOM, so unmounted steps lose nothing.',
      'Validate synchronously for local rules; debounce or defer server checks.',
    ],
    accessibility: [
      'Put the step number and total in the heading text (“Step 2 of 4: Workspace”) and move focus to that heading, which has tabindex="-1", after each change so screen reader users land at the start of the new step.',
      'Mark the current step with aria-current="step" in the stepper and expose “completed” as text, not only as a colour or a check icon.',
      'Associate each error with its field with aria-invalid and aria-describedby, move focus to the first invalid field, and summarise the problem in a polite live region.',
      'Use labelled controls: visible label elements, a radiogroup with arrow-key navigation, and an optional marker in the label text.',
      'Do not rely on the slide to show progress; with reduced motion use a short fade.',
    ],
    compatibility: [
      'The Web Animations API (Element.animate) is widely available in current browsers; without it, apply a CSS class that runs a keyframe animation or skip the animation.',
    ],
  },
  bestPractices: {
    whenToUse: ['Long forms with groups of related questions', 'Tasks with dependencies between groups, where later steps need earlier answers', 'Flows where a review step before submitting prevents mistakes'],
    whenNotToUse: ['Short forms of a few fields', 'Forms where users need to compare or edit many fields at once', 'Experts who repeat the task often and want one dense page'],
    recommendedBehavior: [
      'Keep the number of steps low (four here) and name each one.',
      'Preserve every value when moving back or jumping between steps.',
      'Validate the current step before moving forward, but let users go back without validation.',
      'End with a review step that links back to each section, and show a clear confirmation.',
    ],
    commonMistakes: [
      'Clearing data when going back',
      'Letting users jump to steps they have not reached yet without validation',
      'Moving to the next step while errors are still unfixed',
      'Not moving focus on step change, leaving keyboard and screen reader users at the old position',
      'Hiding progress so users cannot tell how much is left',
    ],
    mobile: [
      'Keep the stepper compact (numbers only, current label) and make the Next button reachable with the thumb. Use input types and autocomplete values that bring up the right keyboard and autofill.',
    ],
    reducedMotion:
      'With reduced motion the panel changes with a short fade (about 120 ms) and no sideways travel; the heading text, stepper states and focus still make the change clear.',
  },
  useCases: [
    { context: 'SaaS onboarding', example: 'Account, Workspace, Invite teammates and Review before creating a workspace.' },
    { context: 'Checkout', example: 'Shipping, Delivery, Payment and Review for an order.' },
    { context: 'Applications', example: 'Personal details, Experience, Documents and Submit for a job or grant application.' },
  ],
  interpretationNote:
    'The demonstration is a four-step setup for a new workspace. The Baseline is the same questions on one long page with validation only on submit. No data leaves the demo; the final button only shows a confirmation.',
  references: [
    { title: 'Wizards: Definition and Design Recommendations', url: 'https://www.nngroup.com/articles/wizards/', source: 'Nielsen Norman Group' },
    { title: 'Multi-page Forms', url: 'https://www.w3.org/WAI/tutorials/forms/multi-page/', source: 'W3C WAI' },
    { title: 'Constraint validation', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'Error messages in forms', url: 'https://www.nngroup.com/articles/errors-forms-design-guidelines/', source: 'Nielsen Norman Group' },
  ],
}

function implementation(config: MultiStepFormConfig): ImplementationExample[] {
  const { duration, distance, validateOnBlur } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A wizard with per-step validation, direction-aware slide, focus management and a clickable stepper. Replace the field markup with your own components.',
      code: `import { useLayoutEffect, useRef, useState } from 'react'

const STEPS = ['Account', 'Workspace', 'Invite', 'Review'] as const
type Data = { name: string; email: string; workspace: string }
type Errors = Partial<Record<keyof Data, string>>

function validate(step: number, data: Data): Errors {
  const errors: Errors = {}
  if (step === 0) {
    if (data.name.trim().length < 2) errors.name = 'Enter your full name.'
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(data.email)) errors.email = 'Enter a valid email address.'
  }
  if (step === 1 && data.workspace.trim().length < 3) errors.workspace = 'Use at least 3 characters.'
  return errors
}

export function SetupWizard() {
  const [step, setStep] = useState(0)
  const [furthest, setFurthest] = useState(0)
  const [data, setData] = useState<Data>({ name: '', email: '', workspace: '' }) // survives going back
  const [errors, setErrors] = useState<Errors>({})
  const panel = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(0) // the step this effect saw last: no change, no animation and no focus move (also on mount)

  const goTo = (target: number) => {
    if (target > step) {
      const found = validate(step, data)
      setErrors(found)
      if (Object.keys(found).length) return // stay, show errors next to their fields
    }
    setErrors({})
    setStep(target)
    setFurthest((value) => Math.max(value, target))
  }

  // Slide in from the side the user is travelling toward, then move focus to the heading.
  useLayoutEffect(() => {
    if (previous.current === step) return
    const direction = step >= previous.current ? 1 : -1
    previous.current = step
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    panel.current?.animate(
      [{ opacity: 0, transform: \`translateX(\${reduce ? 0 : ${distance} * direction}px)\` }, { opacity: 1, transform: 'translateX(0)' }],
      { duration: reduce ? 120 : ${duration}, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
    heading.current?.focus({ preventScroll: true })
  }, [step])

  return (
    <div>
      <ol aria-label="Progress">
        {STEPS.map((label, index) => (
          <li key={label}>
            {index <= furthest && index !== step ? (
              <button type="button" onClick={() => goTo(index)}>{label}<span className="sr-only"> (completed)</span></button>
            ) : (
              <span aria-current={index === step ? 'step' : undefined}>{label}</span>
            )}
          </li>
        ))}
      </ol>

      <div ref={panel}>
        <h2 ref={heading} tabIndex={-1}>Step {step + 1} of {STEPS.length}: {STEPS[step]}</h2>
        {step === 0 ? (
          <>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              value={data.name}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? 'name-error' : undefined}
              onChange={(event) => setData({ ...data, name: event.target.value })}${validateOnBlur ? `
              onBlur={() => data.name && setErrors({ ...errors, name: validate(0, data).name })} // a field left empty is not flagged by tabbing through it` : ''}
            />
            {errors.name ? <p id="name-error">{errors.name}</p> : null}
            {/* email, workspace… follow the same pattern */}
          </>
        ) : null}
      </div>

      <button type="button" onClick={() => goTo(step - 1)} disabled={step === 0}>Back</button>
      <button type="button" onClick={() => goTo(step + 1)}>Next</button>
    </div>
  )
}`,
      dependencies: ['react'],
      notes: [
        'Announce the step and the number of invalid fields in a polite live region and move focus to the first invalid field when Next is blocked.',
        'In a real product, persist the data (for example in session storage) so a reload does not lose it.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The slide as a CSS keyframe animation, with a reduced-motion override. Set --direction to 1 (forward) or -1 (back) on the panel.',
      code: `.step-panel {
  animation: step-in ${duration}ms cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes step-in {
  from { opacity: 0; transform: translateX(calc(${distance}px * var(--direction, 1))); }
  to   { opacity: 1; transform: none; }
}

.stepper [aria-current='step'] { font-weight: 600; }

@media (prefers-reduced-motion: reduce) {
  .step-panel { animation: fade 120ms linear; }
  @keyframes fade { from { opacity: 0; } }
}`,
    },
  ]
}

function prompt(config: MultiStepFormConfig) {
  return `Build a four-step setup wizard (Account, Workspace, Invite, Review) for creating a workspace.

Stepper: an ordered list with aria-label="Progress" showing completed (check icon), current (aria-current="step") and upcoming steps. Completed steps are buttons that jump back; upcoming steps are not interactive. Each item exposes its status as text for screen readers.

Steps and validation: Account (full name, work email), Workspace (workspace name of at least 3 characters, team size as a radiogroup with arrow-key support), Invite (optional teammate emails separated by commas, each validated if present), Review (a summary with an "Edit" button for each section and a "Create workspace" button). "Next" validates only the current step${config.validateOnBlur ? '; fields are also checked when they lose focus' : ''}. Errors appear next to their field (aria-invalid, aria-describedby), focus moves to the first invalid field, and a polite live region announces how many fields need attention. Typing into a field with an error re-checks it so the message disappears when fixed. Going back never validates and never loses data: keep all values in one state object.

Transition: the step panel slides in from the direction of travel: translateX(${config.distance}px) to 0 going forward and translateX(-${config.distance}px) to 0 going back, with opacity, over ${config.duration} ms (cubic-bezier(0.22, 1, 0.36, 1)), using the Web Animations API. After every change move focus to the step heading, whose text is "Step N of 4: <name>" (tabindex="-1"). Use only a 120 ms fade when reduced motion is preferred.

Finish: submitting shows a confirmation panel ("Workspace created"), marks every step complete and moves focus to its heading. Nothing is sent anywhere.

Baseline for comparison: the same fields on one long scrolling form with a single submit button and validation only on submit.

Use design tokens, visible focus rings, 24 px minimum targets and a compact stepper (numbers only) in narrow containers.

Result: a short, orientated flow where users always know where they are and can move back without losing work.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<MultiStepFormConfig>)
