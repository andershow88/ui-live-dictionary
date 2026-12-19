import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { InlineEditingConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Inline editing lets people change a value exactly where it is displayed. The value is a button; activating it swaps in an input of the same size, and committing or cancelling swaps the value back.',
    howItWorks:
      'At rest every value is a button with a pencil affordance that appears on pointer hover and on keyboard focus. Activating it renders a text input with the same box, selects its content and moves focus to it. Enter commits (after validation), Escape restores the previous value, and leaving the field commits or cancels depending on your policy. After Enter or Escape focus returns to the value button.',
    trigger: 'Activating a value (click, tap, Enter or Space); Enter, Escape or blur while editing.',
    whyUseful:
      'It removes the detour into a separate edit screen or a whole-form edit mode. People fix one value at a time in context, and the rest of the layout stays still.',
    userExperience:
      'A hover pencil hints that the value is editable. Clicking turns it into a field without anything moving; Enter saves with a short "Saved" confirmation, Escape puts the old value back, and an invalid value stays open with a message.',
    commonlyUsed: ['Project and document titles', 'Profile and account details', 'Table cells', 'Settings values', 'Task names and due dates'],
  },
  technical: {
    animationProperties: ['opacity (pencil, confirmation)'],
    implementationTechniques: [
      'Render a button and an input with identical height, padding, font and negative margin so swapping them causes no layout shift',
      'Track hover with pointer events and focus with focus events; never rely on CSS :hover to show the affordance',
      'On entering edit mode focus the input and select its text; on Enter or Escape return focus to the value button',
      'Validate on Enter; keep the field open with an inline error if invalid',
      'On blur either save a valid value or cancel, consistently',
      'Announce saved, cancelled and error results through a polite live region',
    ],
    suggestedTiming: 'Pencil fade 150 ms; confirmation visible for about 1.5–2 s.',
    suggestedEasing: 'ease-out for opacity changes.',
    performance: ['Only one input exists at a time. Nothing around it re-lays out because the box size is identical.'],
    accessibility: [
      'The value is a real <button> whose name includes the value and states that it edits (for example "Q1 Roadmap Review, edit title"); the pencil is decorative.',
      'The input has an accessible name matching the visible row label.',
      'Do not hide the affordance for keyboard users: show it on focus as well as on hover. On touch devices there is no hover, so consider showing it permanently.',
      'Return focus to the value after Enter or Escape so keyboard users do not lose their place.',
      'Errors are text with an icon, connected with aria-describedby and aria-invalid; results go through a polite live region.',
      'Avoid saving on blur silently when a value is invalid; restore it and say so.',
    ],
  },
  bestPractices: {
    whenToUse: ['Short, single-value fields that are edited occasionally.', 'Detail cards and tables where a full form would be heavy.'],
    whenNotToUse: [
      'Long or multi-field edits that belong in a form with an explicit Save.',
      'Values whose change has serious consequences and needs a confirmation step.',
    ],
    recommendedBehavior: [
      'Make editability discoverable: a pencil on hover and focus, or permanently on touch.',
      'Keep the input exactly the size of the displayed value.',
      'Enter saves, Escape cancels, and say so in a hint.',
      'Show a short confirmation after a successful save.',
      'Keep invalid input open with a specific message.',
    ],
    commonMistakes: [
      'Layout jumping when the input replaces the text.',
      'Editability that only appears on hover.',
      'Losing focus after save or cancel.',
      'Saving invalid values on blur.',
      'No way to cancel.',
    ],
    mobile: ['Tap the value to edit; a visible pencil helps discoverability since there is no hover.', 'Use inputmode for numeric fields.'],
    reducedMotion:
      'The pencil and the confirmation appear with a short opacity change or instantly; nothing moves, so the interaction is otherwise unchanged.',
  },
  useCases: [
    { context: 'Project management', example: 'Renaming a project or changing its owner from the details card.' },
    { context: 'Data tables', example: 'Editing a cell value in place.' },
    { context: 'Account settings', example: 'Changing a display name without opening a form.' },
  ],
  references: [
    { title: 'HTMLElement.focus()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus', source: 'MDN' },
    { title: 'KeyboardEvent.key', url: 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key', source: 'MDN' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Understanding Status Messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'Understanding Focus Visible', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html', source: 'W3C' },
  ],
}

export function implementation(config: InlineEditingConfig): ImplementationExample[] {
  const code = `import { useLayoutEffect, useRef, useState } from 'react'

const SAVE_ON_BLUR = ${config.saveOnBlur}
const SAVED_MS = ${config.savedDuration}

export function EditableValue({ label, value, onSave, validate }: {
  label: string
  value: string
  onSave: (next: string) => void
  validate: (draft: string) => string   // '' when valid
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)

  useLayoutEffect(() => {
    if (editing) { input.current?.focus(); input.current?.select() }
    else if (refocus.current) { button.current?.focus(); refocus.current = false }
  }, [editing])

  function finish(mode: 'save' | 'cancel', returnFocus: boolean) {
    if (mode === 'save') {
      const problem = validate(draft)
      if (problem && returnFocus) return setError(problem)        // Enter: stay open and explain
      if (!problem) {
        onSave(draft.trim())
        setSaved(true)
        setTimeout(() => setSaved(false), SAVED_MS)
      }
    }
    refocus.current = returnFocus
    setEditing(false)
    setError('')
  }

  // Button and input share the same box so swapping them never moves the layout.
  const box = 'h-8 w-full -mx-2 px-2 rounded-md font-medium'

  return editing ? (
    <input
      ref={input}
      className={box}
      aria-label={label}
      aria-invalid={!!error}
      value={draft}
      onChange={(e) => { setDraft(e.target.value); setError('') }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); finish('save', true) }
        if (e.key === 'Escape') { e.preventDefault(); finish('cancel', true) }
      }}
      onBlur={() => finish(SAVE_ON_BLUR ? 'save' : 'cancel', false)}
    />
  ) : (
    <>
      <button ref={button} className={box} onClick={() => { setDraft(value); setEditing(true) }}>
        {value} <span aria-hidden>✎</span>
        <span className="sr-only">, edit {label.toLowerCase()}</span>
      </button>
      {saved ? <span>Saved</span> : null}
    </>
  )
}`
  return [{ id: 'react', label: 'React + TypeScript', language: 'tsx', code, explanation: 'A button and an input of identical size swap places; Enter, Escape and blur follow one consistent policy.', notes: ['Show the pencil on :hover and :focus-visible in real products.', 'Announce save results through a role="status" live region.'] }]
}

export function prompt(config: InlineEditingConfig): string {
  return `Build an inline editing pattern (click to edit) for a "Project details" card in React + TypeScript with rows for Title, Owner and Team size.

At rest each value is a real <button> (accessible name includes the value and ", edit <field>") with a pencil icon that appears on pointer hover and on keyboard focus${config.pencilAlways ? ' and is also always visible' : ''}. Track hover with pointer events, not CSS :hover alone.

Activating it swaps in an <input> with exactly the same height, padding, font and width (negative horizontal margin) so nothing shifts; focus it and select its text. Enter validates and saves (Title required, up to 40 characters; Owner required; Team size a whole number from 1 to 50). Escape restores the previous value. ${config.saveOnBlur ? 'Clicking away saves a valid value and restores the old value when it is invalid.' : 'Clicking away cancels the edit.'} An invalid value on Enter keeps the field open with an icon and text error (aria-invalid, aria-describedby). After Enter or Escape return focus to the value button.

After a change show "Saved" with a check for about ${config.savedDuration} ms and announce it through a polite live region. Respect prefers-reduced-motion by using instant or opacity-only changes (150 ms at most).`
}
