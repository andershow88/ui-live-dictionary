import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { FloatingLabelConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A floating label is a text field label that starts inside the empty field, where a placeholder would be, and moves to the top edge when the field receives focus or holds a value. Unlike a placeholder used as the only label, it keeps the field named while the user types and after.',
    howItWorks:
      'A real <label> is positioned over the input with pointer-events: none, so a click on it reaches the field. While the field is empty and unfocused, the label rests in its middle. On focus, or as soon as the field holds a value, the label shrinks with scale() around its left edge and moves up with translateY(): onto the border of an outlined field, where the label background cuts a notch into the line, or to the top inside a filled field, whose value sits lower to make room. CSS alone can do this with :focus and :not(:placeholder-shown) on an input with a blank placeholder.',
    trigger: 'Focusing a text field, typing into it, the browser or a script filling it, and leaving it empty.',
    whyUseful:
      'It saves the height of a separate label line above each field while keeping every field named once it is filled, so people can check their entries before they send the form. A placeholder used as the only label disappears at the first keystroke.',
    userExperience:
      'The empty form reads as a list of named boxes. Clicking or tabbing into a field moves its label up out of the way; it stays there while the field holds a value and returns when the field is left empty.',
    commonlyUsed: ['Sign-up and sign-in forms', 'Checkout and address forms', 'Dense settings and profile forms', 'Text fields in Material Design'],
  },
  technical: {
    animationProperties: ['transform: translateY() + scale() of the label', 'color of the label (accent while the field has focus)', 'border-color and box-shadow of the field (focus state)'],
    implementationTechniques: [
      'A real <label for> placed after the input in the source and positioned over it; the floating is visual only, the accessible name never changes',
      'Float with input:focus + label and input:not(:placeholder-shown) + label; placeholder=" " makes :placeholder-shown mean "the field is empty"',
      'Float for :autofill as well, in a rule of its own',
      'transform-origin: left keeps the scaled label aligned with the start of the value',
      'Outlined fields: the label background matches the field background and covers the border where the label floats (the notch)',
      'Filled fields: extra top padding in the input keeps the value below the floated label',
      'pointer-events: none on the label, so a click anywhere in the field focuses the input',
      'Hints and errors below the field, connected with aria-describedby',
    ],
    suggestedTiming: 'Around 150–200 ms in both directions (180 ms in the demo). The label travels only a few pixels; a longer movement still runs while the user starts typing.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.2, 0, 0, 1), the same in both directions, so the label settles into place.',
    performance: [
      'Only the label moves, with transform, so nothing is laid out again while it travels; the input keeps its size.',
      'The CSS version needs no JavaScript at all: one transition per field.',
      'Avoid animating top or font-size instead: each frame would trigger layout.',
    ],
    accessibility: [
      'Use a real <label> connected with for and id. A floating label made from a <div> or <span> gives the field no accessible name, and clicking it does nothing.',
      'A placeholder is not a label: placeholder=" " is only a styling hook. Real placeholder text would also collide with a resting label.',
      'Keep the floated label readable: at 75 % of 16 px it is 12 px text, which needs a contrast of at least 4.5:1 against the field background (WCAG 1.4.3), including where it sits on the border of an outlined field.',
      'The field needs a visible focus indicator of its own (a thicker or coloured border), not only the moving label.',
      'Put hint and error text below the field and connect it with aria-describedby: a floated label leaves no room for them.',
      'Size the field and the float distance in rem or em, so label and value do not collide when text is enlarged.',
    ],
    compatibility: [
      ':placeholder-shown only matches an input that has a placeholder attribute, which is why the blank placeholder is needed.',
      'A browser that does not support a selector drops the whole selector list that contains it, so the :autofill rule is kept separate.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Forms with many short fields where a label line above each one would take too much height.',
      'Products whose design system already uses floating-label text fields, for consistency.',
      'Short labels of one to three words.',
    ],
    whenNotToUse: [
      'Fields that need hint text or a format example: a label above the field leaves room for both.',
      'Long labels, or interfaces translated into languages with long words: the floated label is cut off in a narrow field.',
      'Forms that must be as easy to read as possible: a static label above the field is larger and never moves (the trade-off Adam Silver describes).',
      'Checkboxes, radio buttons and other controls without a text value: they cannot use the same label position.',
    ],
    recommendedBehavior: [
      'Float on focus and whenever the field holds a value, including values filled by the browser.',
      'Return the label to rest only when the field is empty and has lost focus.',
      'Keep the floated label at about 75–85 % of its resting size and at full text contrast.',
      'Use the same short, decelerating movement in both directions.',
      'Show hints and errors as text below the field.',
      'Mark optional fields in the label itself, for example "Company (optional)".',
    ],
    commonMistakes: [
      'Placeholder text as the only label: it disappears as soon as typing starts, and filled fields no longer say what they are.',
      'A real placeholder or example shown while the label rests in the field: the two overlap.',
      'Forgetting autofill: the label stays down and covers the value the browser filled in.',
      'Removing the focus indicator because the label already moves.',
      'A floated label so small or so light that it fails the text contrast minimum.',
      'Animating top and font-size instead of transform.',
    ],
    mobile: [
      'Use the matching type and autocomplete token (type="email" autocomplete="email"), so the keyboard and autofill suit the field.',
      'Keep the whole field, including the resting label, one tap target of comfortable height.',
      'Check that the floated label is still readable at phone sizes.',
    ],
    reducedMotion:
      'The label does not travel: it changes position at once and fades in there over about 120 ms (opacity only), so the change is still noticed. The colour change of the focused field stays.',
  },
  useCases: [
    { context: 'Account sign-up', example: 'Name, email and password fields that stay labelled once filled, so people can review them before they create the account.' },
    { context: 'Checkout', example: 'A compact address form in which autofill completes most fields and every field still shows its name.' },
    { context: 'Settings panel', example: 'A dense profile form in a side panel, where a label line above every field would double its height.' },
  ],
  references: [
    { title: 'Float Label Pattern', url: 'https://bradfrost.com/blog/post/float-label-pattern/', source: 'Brad Frost' },
    { title: 'The problem with float labels and what to do instead', url: 'https://adamsilver.io/blog/the-problem-with-float-labels-and-what-to-do-instead/', source: 'Adam Silver' },
    { title: 'Placeholders in Form Fields Are Harmful', url: 'https://www.nngroup.com/articles/form-design-placeholders/', source: 'Nielsen Norman Group' },
    { title: 'Text input', url: 'https://design-system.service.gov.uk/components/text-input/', source: 'GOV.UK Design System' },
    { title: 'Floating Label (mdc-floating-label, archived)', url: 'https://github.com/material-components/material-components-web/tree/master/packages/mdc-floating-label', source: 'Material Components for the web' },
    { title: 'Labeling Controls', url: 'https://www.w3.org/WAI/tutorials/forms/labels/', source: 'W3C WAI' },
    { title: 'Understanding SC 3.3.2: Labels or Instructions', url: 'https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html', source: 'W3C' },
    { title: ':placeholder-shown', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/:placeholder-shown', source: 'MDN' },
    { title: ':autofill', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/:autofill', source: 'MDN' },
    { title: '<label>: The Label element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label', source: 'MDN' },
  ],
}

/** How far the label moves up: onto the border (half the field height) or to the top inside (a quarter). */
const lift = (config: FloatingLabelConfig) => (config.fieldStyle === 'outlined' ? 'var(--field-height) / 2' : 'var(--field-height) / 4')
const scale = (config: FloatingLabelConfig) => config.floatedScale / 100

const fieldRules = (config: FloatingLabelConfig) =>
  config.fieldStyle === 'outlined'
    ? `.field input {
  box-sizing: border-box;
  width: 100%;
  height: var(--field-height);
  padding: 0 0.75rem;
  font: inherit;
  color: var(--foreground);
  background: var(--card);
  border: 1px solid var(--muted-foreground);
  border-radius: 0.5rem;
}

.field input:focus {
  outline: none;
  border-color: var(--focus);
  box-shadow: 0 0 0 1px var(--focus); /* a 2 px focus border that does not move the text */
}`
    : `.field input {
  box-sizing: border-box;
  width: 100%;
  height: var(--field-height);
  /* The value sits lower, below the floated label. */
  padding: calc(var(--field-height) * 0.3) 0.75rem 0;
  font: inherit;
  color: var(--foreground);
  background: var(--muted);
  border: 0;
  border-radius: 0.5rem 0.5rem 0 0;
  box-shadow: inset 0 -1px 0 var(--muted-foreground);
}

.field input:focus {
  outline: none;
  box-shadow: inset 0 -2px 0 var(--focus);
}`

const labelBox = (config: FloatingLabelConfig) =>
  config.fieldStyle === 'outlined'
    ? `  left: 0.5rem;
  padding: 0 0.25rem;
  background: var(--card); /* covers the border where the label floats: the notch */`
    : `  left: 0.75rem;`

export function css(config: FloatingLabelConfig) {
  const timing = `${config.duration}ms ${config.easing}`
  return `/* Markup: the label follows the input; placeholder=" " lets CSS tell an empty field from a filled one.
<div class="field">
  <input id="email" name="email" type="email" autocomplete="email" placeholder=" ">
  <label for="email">Email</label>
</div> */

.field {
  --field-height: 3.5rem;
  --floated: translateY(calc(-50% - ${lift(config)})) scale(${scale(config)});
  position: relative;
}

${fieldRules(config)}

.field label {
  position: absolute;
  top: 50%;
${labelBox(config)}
  max-width: calc(100% - 1.5rem);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--muted-foreground);
  pointer-events: none; /* a click on the resting label reaches the input */
  transform: translateY(-50%);
  transform-origin: left center;
  transition: transform ${timing}, color ${timing};
}

/* Floating: while the field has focus, or whenever it holds a value. */
.field input:focus + label,
.field input:not(:placeholder-shown) + label {
  transform: var(--floated);
}

/* A rule of its own: a browser that does not know :autofill drops every selector in a list that contains it. */
.field input:autofill + label {
  transform: var(--floated);
}

.field input:focus + label {
  color: var(--accent-text); /* an accent colour with at least 4.5:1 contrast on the field */
}

@media (prefers-reduced-motion: reduce) {
  /* No travel: the label changes place at once and fades in there. Two keyframe names restart the fade on each change. */
  .field label {
    transition: color ${timing};
    animation: label-rest 120ms ease-out;
  }

  .field input:focus + label,
  .field input:not(:placeholder-shown) + label {
    animation-name: label-floated;
  }

  .field input:autofill + label {
    animation-name: label-floated;
  }
}

@keyframes label-rest {
  from { opacity: 0; }
}

@keyframes label-floated {
  from { opacity: 0; }
}`
}

export function implementation(config: FloatingLabelConfig): ImplementationExample[] {
  const where = config.fieldStyle === 'outlined' ? 'onto the border of an outlined field' : 'to the top inside a filled field'
  return [
    {
      id: 'css',
      label: 'HTML + CSS',
      language: 'css',
      explanation: `CSS-only floating labels: the label moves ${where} and shrinks to ${config.floatedScale} % over ${config.duration} ms. No JavaScript is needed; autofilled fields are handled with :autofill.`,
      code: css(config),
      notes: [
        'The label must come after the input in the source for the + selector; its for attribute still names the input for assistive technology.',
        'Keep placeholder=" " exactly one space: it is invisible, but it lets :placeholder-shown tell an empty field from a filled one.',
      ],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A reusable field component for the CSS above, with an optional hint and an error message below the field.',
      code: `import { useId } from 'react'
import type { ComponentProps } from 'react'
import './floating-field.css' // the CSS from the other tab

type FloatingFieldProps = Omit<ComponentProps<'input'>, 'placeholder' | 'id'> & {
  label: string
  hint?: string
  error?: string
}

export function FloatingField({ label, hint, error, ...input }: FloatingFieldProps) {
  const id = useId()
  const hintId = hint ? \`\${id}-hint\` : undefined
  const errorId = error ? \`\${id}-error\` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <div className="field">
        {/* placeholder=" " lets the CSS tell an empty field from a filled one. */}
        <input {...input} id={id} placeholder=" " aria-invalid={error ? true : undefined} aria-describedby={describedBy} />
        <label htmlFor={id}>{label}</label>
      </div>
      {/* Hints and errors go below the field: the floated label has no room for them. */}
      {hint ? <p id={hintId} className="field-hint">{hint}</p> : null}
      {error ? <p id={errorId} className="field-error">{error}</p> : null}
    </div>
  )
}

// Usage
// <FloatingField label="Email" type="email" name="email" autoComplete="email" required />`,
      notes: [
        'Floating depends only on CSS, so controlled and uncontrolled inputs, autofill and values set by scripts all behave the same.',
        'Style .field-hint and .field-error as small text below the field; give the error an icon or an "Error:" prefix, so colour is not its only signal.',
      ],
    },
  ]
}

export function prompt(config: FloatingLabelConfig): string {
  const style =
    config.fieldStyle === 'outlined'
      ? 'Outlined field: 1 px border, rounded corners. The floated label sits centred on the top border; give the label the field background and 0.25rem side padding, so it cuts a notch into the border.'
      : 'Filled field: tinted background, rounded top corners and a 1 px bottom line. The floated label sits in the top quarter inside the field; add top padding to the input (about 30 % of its height), so the value stays below the label.'
  return `Build accessible floating-label text fields in HTML and CSS (wrap them in a React component if the project uses React).

Structure: <div class="field"><input id="…" placeholder=" " …><label for="…">…</label></div>. Set --field-height: 3.5rem on .field and use it as the input height. The label comes after the input and is a real <label> connected with for/id. placeholder=" " (one space) is a styling hook only; never show real placeholder text.

${style}

Behaviour: the label is absolutely positioned over the input, vertically centred, with pointer-events: none and transform-origin: left center. It floats while the input has focus, while it holds a value (input:not(:placeholder-shown) + label) and when the browser autofills it (input:autofill + label, in a separate rule). Floating means transform: translateY(calc(-50% - ${lift(config)})) scale(${scale(config)}). Animate transform and color over ${config.duration} ms with ${config.easing}, the same in both directions. The label returns to rest only when the field is empty and loses focus.

Accessibility and details:
- Visible focus on the field itself (a 2 px accent border or bottom line), and the label in an accent colour with at least 4.5:1 contrast while focused.
- The floated label keeps at least 4.5:1 text contrast; long labels end with an ellipsis rather than overlapping.
- Hints and errors are text below the field, connected with aria-describedby; set aria-invalid on errors.
- Mark optional fields in the label text, for example "Company (optional)".
- Use the right type and autocomplete token for each field (email, name, organization …).
- Size the field and the float distance in rem, so it works when text is enlarged.
- With prefers-reduced-motion: reduce, do not move the label: switch its position at once and fade it in over about 120 ms (opacity only).`
}

export type { DocsModule }
