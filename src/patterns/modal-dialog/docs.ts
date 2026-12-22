import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ModalDialogConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A modal dialog is a window layered over the page that must be dealt with before the user can continue. While it is open the content behind it is dimmed and unreachable by pointer, keyboard and assistive technology. It is the right container for one short, focused task: confirming a destructive action, collecting a few fields, or asking for a decision.',
    howItWorks:
      'Opening the dialog does four things at once: a scrim dims the page, the page is made inert so it cannot take focus or clicks, keyboard focus moves into the dialog (to the first field, or to the least destructive button when the dialog confirms something irreversible), and the dialog is exposed with role="dialog", aria-modal="true" and an accessible name and description. Tab and Shift+Tab wrap around inside the dialog. Escape, the close button and, when it is safe, a click on the scrim close it, and focus returns to the control that opened it.',
    trigger: 'Activating a button or link; the same dialog opens from the keyboard with Enter or Space.',
    whyUseful:
      'A modal removes every competing choice, so the user finishes or cancels one decision before moving on. Managing focus is what makes this safe: without it, a keyboard or screen-reader user keeps interacting with a page they cannot see.',
    userExperience:
      'The dialog scales and fades in over a dimmed page with the cursor already in its first field. The keyboard cannot escape it by accident, and when it closes the user is exactly where they were.',
    commonlyUsed: ['Confirming destructive actions (delete project, remove member)', 'Short creation forms such as “Invite teammates” or “New folder”', 'Unsaved-changes prompts', 'Permission and consent requests'],
  },
  technical: {
    animationProperties: ['opacity (dialog and scrim)', 'transform: scale() and a few pixels of translateY on the dialog', 'visibility (switched after the closing transition so the closed dialog leaves the tab order)'],
    implementationTechniques: [
      'Prefer the native <dialog> element opened with showModal(): it provides the top layer, a ::backdrop, an inert rest of the document, Escape handling and focus restoration without extra code.',
      'Where the native element cannot be used, set role="dialog", aria-modal="true", aria-labelledby and aria-describedby, and make the page behind the dialog inert with the inert attribute.',
      'Move focus on open (first field, or the least destructive action for irreversible confirmations) and return it to the opener on close, after the page is no longer inert.',
      'Wrap Tab and Shift+Tab between the first and last focusable controls if you cannot rely on inert or showModal().',
      'Close on Escape and on the close button; close on scrim click only when nothing would be lost.',
    ],
    suggestedTiming: 'Open 150–250 ms, close slightly faster. Focus moves immediately; never wait for the animation to finish.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1) for the scale, linear for the fade.',
    performance: [
      'Only opacity and transform are animated, so the work stays on the compositor.',
      'backdrop-filter: blur() forces extra painting of everything behind the scrim; use it sparingly and only over small areas.',
      'Keep the dialog mounted but hidden (visibility) only if its content is cheap; otherwise mount it on open.',
    ],
    accessibility: [
      'The dialog needs an accessible name (aria-labelledby pointing at its heading) and, for short explanatory text, a description (aria-describedby).',
      'Focus must start inside the dialog, stay inside while it is open, and return to the opener on close.',
      'Everything behind the dialog must be unreachable: the inert attribute removes it from the tab order and the accessibility tree; aria-modal alone is a hint, not a guarantee, for all assistive technology.',
      'Escape closes the dialog. Provide a visible close or cancel button; do not rely on the scrim as the only way out.',
      'Close buttons and actions need targets of at least 24 × 24 px and a visible focus indicator.',
      'Announce results of the dialog’s action (for example “Invitation sent”) through a polite live region outside the inert area.',
    ],
    compatibility: [
      'The <dialog> element, showModal() and the inert attribute are part of the HTML standard. Feature-detect (typeof HTMLDialogElement.prototype.showModal === "function", "inert" in HTMLElement.prototype) and fall back to the manual focus handling shown in the React example.',
    ],
  },
  bestPractices: {
    whenToUse: ['A task or decision that must be finished or cancelled before the user continues', 'Confirmations for destructive or irreversible actions', 'Short forms that do not deserve their own page'],
    whenNotToUse: [
      'Content the user may want to compare with the page behind it (use a non-modal panel or popover)',
      'Long or multi-step flows (use a page or a stepper)',
      'Passive messages that need no decision (use a toast or inline message)',
      'Stacking one modal on top of another',
    ],
    recommendedBehavior: [
      'Give the dialog one clear purpose, a specific title (“Delete project?”) and buttons labelled with verbs',
      'Focus the least destructive action when the dialog confirms something irreversible',
      'Return focus to the control that opened the dialog',
      'Keep the dialog short enough to fit without scrolling; scroll the body, not the whole dialog, when it cannot',
    ],
    commonMistakes: [
      'Leaving focus on the opener so keyboard users keep typing into the page behind the dialog',
      'A scrim that dims the page but does not block keyboard access to it',
      'Closing on scrim click while the user has unsaved input',
      'No Escape handling, or Escape closing without returning focus',
      'Unnamed dialogs: role="dialog" without a label',
      'Hiding the close button on small screens',
    ],
    mobile: ['On narrow screens consider a bottom sheet or a full-screen dialog, keep targets at least 44 px, and keep the primary action within thumb reach.'],
    reducedMotion: 'With reduced motion the scale and translate are removed and the dialog only fades for 120 ms. Focus handling, the scrim and the inert page are identical.',
  },
  useCases: [
    { context: 'Team administration', example: 'Inviting teammates by email, as in this demonstration.' },
    { context: 'Project management', example: '“Delete project?” with Cancel focused first and a clearly labelled destructive button.' },
    { context: 'Editors and forms', example: 'Unsaved-changes prompt with Save, Discard and Cancel.' },
  ],
  interpretationNote:
    'This demonstration builds the modal from ordinary elements and keeps everything inside its preview: no top layer and no <dialog>.showModal(), because those would escape the demonstration area. In a real product prefer <dialog> with showModal(), which provides the same behaviour natively.',
  references: [
    { title: 'Dialog (Modal) Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/', source: 'WAI-ARIA APG' },
    { title: '<dialog>: The Dialog element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog', source: 'MDN' },
    { title: 'inert global attribute', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert', source: 'MDN' },
    { title: 'Sheets', url: 'https://developer.apple.com/design/human-interface-guidelines/sheets', source: 'Apple HIG' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function implementation(config: ModalDialogConfig): ImplementationExample[] {
  const { duration, scrim, closeOnScrim, blur, initialFocus } = config
  const focusLine = initialFocus === 'safe' ? "dialog.querySelector<HTMLElement>('[data-cancel]')?.focus()   // mark your Cancel button with data-cancel" : "dialog.querySelector<HTMLElement>('input')?.focus()"
  return [
    {
      id: 'native',
      label: 'Native <dialog>',
      language: 'html',
      explanation:
        'The recommended approach for real products. showModal() puts the dialog in the top layer, makes the rest of the document inert, closes on Escape and restores focus to the opener. Pick the initial focus with the autofocus attribute.',
      code: `<button id="open" type="button">Invite teammates</button>

<dialog id="invite" aria-labelledby="invite-title" aria-describedby="invite-desc">
  <h2 id="invite-title">Invite teammates</h2>
  <p id="invite-desc">They get an email with a link to join Northwind.</p>
  <form method="dialog">
    <label>Email address <input type="email" name="email" ${initialFocus === 'field' ? 'autofocus ' : ''}/></label>
    <button value="cancel" ${initialFocus === 'safe' ? 'autofocus ' : ''}>Cancel</button>
    <button value="send">Send invite</button>
  </form>
</dialog>

<style>
  dialog { opacity: 0; transform: scale(0.95); transition: opacity ${duration}ms linear, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), overlay ${duration}ms allow-discrete, display ${duration}ms allow-discrete; }
  dialog[open] { opacity: 1; transform: none; }
  @starting-style { dialog[open] { opacity: 0; transform: scale(0.95); } }
  dialog::backdrop { background: rgb(0 0 0 / ${scrim}%);${blur ? ' backdrop-filter: blur(2px);' : ''} }
  @media (prefers-reduced-motion: reduce) { dialog { transform: none; transition-duration: 120ms; } }
</style>

<script type="module">
  const dialog = document.getElementById('invite')
  document.getElementById('open').addEventListener('click', () => dialog.showModal())${closeOnScrim ? `
  // Light dismiss: a click on the backdrop lands on the dialog element itself.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close() })` : ''}
</script>`,
      notes: [
        'The overlay and display transitions use newer CSS features; feature-detect them or accept an instant open in browsers without them.',
        'A click on ::backdrop is reported with the dialog element as target, so a dialog with padding needs an inner wrapper element to tell the two apart.',
      ],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A hand-built modal for cases where showModal() cannot be used (for example, the dialog must stay inside a container). It does by hand what the native element does: inert page, focus in, focus trap, Escape, focus return.',
      code: `import { useEffect, useId, useRef } from 'react'

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [href], select, textarea, [tabindex]:not([tabindex="-1"])'

export function ModalDialog({ open, onClose, title, description, children }: {
  open: boolean; onClose: () => void; title: string; description: string; children: React.ReactNode
}) {
  const titleId = useId()
  const descId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    opener.current = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current!
    ${focusLine}
    return () => opener.current?.focus()   // runs after the commit that removed inert from the page
  }, [open])

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') { event.preventDefault(); onClose(); return }
    if (event.key !== 'Tab') return
    const items = Array.from(dialogRef.current!.querySelectorAll<HTMLElement>(FOCUSABLE))
    if (!items.length) { event.preventDefault(); return }
    const first = items[0], last = items[items.length - 1]
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === dialogRef.current)) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus() }
  }

  return (
    <>
      <div className="scrim" data-open={open} aria-hidden="true"${closeOnScrim ? ' onClick={onClose}' : ''} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        className="dialog"
        data-open={open}
        onKeyDown={onKeyDown}
      >
        <h2 id={titleId}>{title}</h2>
        <p id={descId}>{description}</p>
        {children}
      </div>
    </>
  )
}

// In the page: <main inert={dialogOpen}>…</main> — a sibling of the dialog, not its parent.`,
      notes: ['Render the dialog as a sibling of the content you make inert; inert on an ancestor would also disable the dialog.', 'Return focus only after inert has been removed, otherwise focus() has no effect.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Scrim and dialog states for the hand-built version.',
      code: `.scrim {
  position: absolute; inset: 0;
  background: rgb(0 0 0 / ${scrim}%);${blur ? '\n  backdrop-filter: blur(2px);' : ''}
  opacity: 0; pointer-events: none;
  transition: opacity ${duration}ms linear;
}
.scrim[data-open='true'] { opacity: 1; pointer-events: auto; }

.dialog {
  position: absolute; inset: 0; margin: auto; width: min(400px, calc(100% - 24px)); height: fit-content;
  opacity: 0; transform: scale(0.95) translateY(6px); visibility: hidden;
  transition:
    opacity ${duration}ms linear,
    transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1),
    visibility 0s linear ${duration}ms;
}
.dialog[data-open='true'] { opacity: 1; transform: none; visibility: visible; transition-delay: 0s; }

@media (prefers-reduced-motion: reduce) {
  .dialog { transform: none; transition-duration: 120ms; }
}`,
    },
  ]
}

function prompt(config: ModalDialogConfig) {
  return `Implement an accessible modal dialog ("Invite teammates": an email field, a "Send a welcome message" checkbox, Cancel and Send invite buttons, and a close icon button).

Behaviour: opening it (click, Enter or Space on the trigger) fades and scales the dialog in over ${config.duration} ms (scale from 0.95, transform and opacity only) above a scrim at ${config.scrim}% black opacity${config.blur ? ' with a 2 px backdrop blur' : ''}. The page behind the dialog becomes inert (inert attribute, or use <dialog>.showModal()). Focus moves into the dialog immediately: ${config.initialFocus === 'safe' ? 'to the Cancel button, the least destructive action' : 'to the first field, the email input'}. Tab and Shift+Tab wrap between the first and last focusable control. Escape closes the dialog; ${config.closeOnScrim ? 'clicking the scrim closes it too' : 'clicking the scrim does not close it'}. On close focus returns to the trigger, and a polite live region announces the result.

Semantics: role="dialog", aria-modal="true", aria-labelledby the heading, aria-describedby the explanatory text; a close button with an aria-label; every control at least 24 x 24 px with a visible focus indicator.

Prefer the native <dialog> element with showModal() when the dialog may use the top layer; otherwise implement the focus handling by hand. Respect prefers-reduced-motion by removing the scale and fading for about 120 ms.

Expected result: a keyboard user can never reach the page behind the dialog, always knows where focus is, and lands back on the trigger afterwards.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ModalDialogConfig>)
