import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { GhostTextConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Inline completion (ghost text) shows a suggested continuation in a muted style directly after the caret, inside the text the user is writing. The suggestion is not part of the text until it is accepted.',
    howItWorks:
      'After a short pause in typing, the editor asks for a completion for the text before the caret and renders it behind or after the caret in a muted colour. Tab accepts all of it; a modified arrow key (Ctrl or ⌘ + →) accepts the next word; Escape dismisses it. Typing a character that matches the suggestion consumes it character by character, and any other character discards it. Tab only accepts while a suggestion is visible, so it keeps its normal focus behaviour the rest of the time.',
    trigger: 'A pause in typing with the caret at the end of the text; accepted with the keyboard.',
    whyUseful:
      'The suggestion appears where the eyes already are, so accepting or ignoring it costs almost no attention. Compared with a separate suggestions panel there is no context switch and no pointer movement: the writer keeps typing or presses one key.',
    userExperience: 'The writer sees a faint continuation of the sentence. They can keep typing as if it were not there, take a word at a time, take all of it, or wave it away.',
    commonlyUsed: ['Code editors and IDEs', 'Email and document composers', 'Chat and comment boxes', 'Command lines and query editors'],
  },
  technical: {
    animationProperties: ['opacity (optional short fade-in of the suggestion)', 'color'],
    implementationTechniques: [
      'Textarea overlay: render a mirror element with identical font, padding, width and wrapping behind a transparent textarea. The mirror contains the current text in an invisible span followed by the suggestion in a muted span, so the suggestion wraps exactly like real text.',
      'Alternatively use a rich-text editor and render the suggestion as a decoration (for example a widget decoration in ProseMirror or an inline decoration in CodeMirror) that is not part of the document.',
      'Debounce requests: start the timer on each input and request a completion only when the pause elapses and the caret is at the end of the text. Cancel pending requests on every input.',
      'Handle keys in onKeyDown: Tab accepts only if a suggestion is visible (call preventDefault only then); Ctrl/⌘ + ArrowRight accepts the next word; Escape dismisses without changing the text.',
      'On input, compare the inserted text with the start of the suggestion: a match shortens the suggestion, a mismatch discards it and schedules a new request.',
      'Remember the text at which a suggestion was dismissed so the same suggestion is not requested again until the text changes.',
    ],
    suggestedTiming: 'Request after a 300–800 ms pause in typing. Show the suggestion immediately when it arrives; a fade of 100–150 ms is optional.',
    suggestedEasing: 'ease-out for an optional fade-in; no movement.',
    performance: [
      'Debounce and cancel requests; never send one per keystroke.',
      'Keep the mirror element small: it only holds the current text and the suggestion.',
      'Re-render only the suggestion span when the suggestion changes.',
    ],
    accessibility: [
      'The suggestion is not real text. Reference a visible hint (“Tab to accept”) from the field with aria-describedby so keyboard and screen reader users can discover it, and announce new suggestions politely and briefly through a live region instead of reading them on every keystroke.',
      'Hide the mirror from assistive technology (aria-hidden) so the text is not read twice.',
      'Never trap keyboard focus: Tab must keep moving focus whenever no suggestion is visible, and offering Escape gives an equivalent way to decline.',
      'Muted ghost text still needs sufficient contrast against the background; do not rely on colour alone, for example also show the hint.',
      'Offer a setting to turn inline suggestions off.',
    ],
  },
  bestPractices: {
    whenToUse: ['Free-form writing where completions are predictable', 'Code, commands and templates', 'Fields where accepting with one key saves real effort'],
    whenNotToUse: ['Fields where suggestions could expose private data to other people', 'Short structured inputs better served by a select or a combobox with a list of options', 'Contexts where Tab is already essential for navigation and cannot be reclaimed'],
    recommendedBehavior: [
      'Show only one suggestion, and only when the caret is at the end of the text.',
      'Make the suggestion visually distinct but readable.',
      'Support partial acceptance (word by word) for long suggestions.',
      'Hide the suggestion immediately when the user types something that contradicts it.',
      'Show the accept key in a hint while a suggestion is visible.',
    ],
    commonMistakes: [
      'Capturing Tab permanently, which creates a keyboard trap',
      'Suggestions that appear while the user is still typing and shift under the caret',
      'Making the suggestion look like real text, so people do not know what will be sent',
      'Sending every keystroke to the server instead of debouncing',
      'Re-suggesting the same text right after the user dismissed it',
    ],
    mobile: ['Without a hardware keyboard Tab is unavailable; offer a tap target on the suggestion or a visible accept button, and keep it clear of the on-screen keyboard.'],
    reducedMotion: 'The suggestion appears and disappears instantly, with no fade, movement or animated caret. Nothing in this pattern depends on motion.',
  },
  useCases: [
    { context: 'Email composer', example: 'A reply draft that suggests the next sentence after a pause.' },
    { context: 'Code editor', example: 'A function body suggested after the signature, accepted with Tab.' },
    { context: 'Support console', example: 'Canned answers that complete as an agent types the first words.' },
  ],
  interpretationNote:
    '“Ghost text” is the informal name used by many editors for the muted preview of a suggestion; “inline completion” is the descriptive term. Neither is a standardised term, and the pattern is related to, but different from, an autocomplete listbox.',
  references: [
    { title: 'Combobox pattern (aria-autocomplete)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/', source: 'WAI-ARIA APG' },
    { title: 'Developing a keyboard interface', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'Understanding Keyboard (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html', source: 'W3C' },
    { title: 'Understanding Status Messages (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'KeyboardEvent.key', url: 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key', source: 'MDN' },
  ],
}

export function implementation(config: GhostTextConfig): ImplementationExample[] {
  const { pauseDelay, wordAccept, showHint } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A textarea with a mirror layer for the suggestion. Requests are debounced, Tab accepts only while a suggestion is visible, and typing consumes or discards it.',
      code: `import { useEffect, useId, useRef, useState } from 'react'

const PAUSE_MS = ${pauseDelay}

export function GhostTextArea({ complete }: { complete: (text: string, signal: AbortSignal) => Promise<string | null> }) {
  const hintId = useId()
  const [value, setValue] = useState('')
  const [suggestion, setSuggestion] = useState<string | null>(null)
  const dismissedAt = useRef<string | null>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const mirror = useRef<HTMLDivElement>(null)

  // Ask for a completion after a pause in typing.
  useEffect(() => {
    if (suggestion || !value || dismissedAt.current === value) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      // A suggestion belongs to the end of the text: with the caret elsewhere, ask for nothing.
      if (field.current?.selectionStart !== value.length) return
      const next = await complete(value, controller.signal).catch(() => null)
      if (next && !controller.signal.aborted) setSuggestion(next)
    }, PAUSE_MS)
    return () => { window.clearTimeout(timer); controller.abort() }
  }, [value, suggestion, complete])

  const accept = (text: string) => {
    setValue((v) => v + text)
    setSuggestion(suggestion && suggestion.length > text.length ? suggestion.slice(text.length) : null)
  }

  return (
    <div className="relative">
      <div ref={mirror} aria-hidden className="field pointer-events-none absolute inset-0 overflow-hidden">
        <span className="invisible">{value}</span>
        {suggestion && <span className="ghost">{suggestion}</span>}
      </div>
      <textarea
        ref={field}
        className="field relative bg-transparent"
        value={value}
        onScroll={(e) => { mirror.current!.scrollTop = e.currentTarget.scrollTop }}   // the textarea scrolls inside itself; the mirror follows
        onClick={(e) => { if (e.currentTarget.selectionStart !== value.length) setSuggestion(null) }}
        aria-autocomplete="inline"
        aria-describedby={hintId}
        onChange={(e) => {
          const next = e.target.value
          const typed = next.slice(value.length)
          // A matching character consumes the suggestion, anything else discards it.
          setSuggestion(suggestion && next.startsWith(value) && suggestion.startsWith(typed) && suggestion.length > typed.length ? suggestion.slice(typed.length) : null)
          setValue(next)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Tab' && !e.shiftKey && suggestion) { e.preventDefault(); accept(suggestion) }${
            wordAccept
              ? `
          else if (e.key === 'ArrowRight' && (e.ctrlKey || e.metaKey) && suggestion) { e.preventDefault(); accept(suggestion.match(/^\\s*\\S+\\s*/)?.[0] ?? suggestion) }`
              : ''
          }
          else if (e.key === 'Escape' && suggestion) { e.preventDefault(); dismissedAt.current = value; setSuggestion(null) }
          else if (['ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) setSuggestion(null) // moving the caret ends it
        }}
      />
      <p id={hintId} className="${showHint ? 'hint' : 'sr-only'}">Tab to accept${wordAccept ? ' · Ctrl/⌘ + → next word' : ''} · Esc to dismiss</p>
    </div>
  )
}`,
      notes: ['.field must share font, padding, width and white-space: pre-wrap between the mirror and the textarea so the suggestion wraps like real text.', 'Add a role="status" region that says “Suggestion available. Press Tab to accept.” once when a suggestion appears.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Shared typography for the mirror and the textarea, and the muted suggestion style.',
      code: `.field {
  box-sizing: border-box;
  width: 100%;
  padding: 12px 14px;
  font: 14px/1.65 system-ui, sans-serif;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  border: 0;
}
.field + .field, textarea.field { resize: none; }
.ghost { color: var(--muted-foreground); }
.hint { font-size: 12px; color: var(--muted-foreground); }
.hint kbd { border: 1px solid var(--border); border-radius: 5px; padding: 0 6px; font: 11px ui-monospace, monospace; }`,
    },
  ]
}

export function prompt(config: GhostTextConfig): string {
  const { pauseDelay, wordAccept, showHint } = config
  return `Implement inline completion ("ghost text") for an email composer body in React + TypeScript.

Behaviour
- After a ${pauseDelay} ms pause in typing, with the caret at the end of the text, request one completion and show it in a muted colour directly after the caret. Cancel pending requests on every input.
- Tab accepts the whole suggestion, but only while one is visible; otherwise Tab must keep moving focus (no keyboard trap).
- ${wordAccept ? 'Ctrl or ⌘ + Right Arrow accepts the next word of the suggestion.' : 'Partial (word by word) acceptance is not offered.'}
- Escape dismisses the suggestion without changing the text, and the same suggestion is not requested again until the text changes.
- Typing a character that matches the start of the suggestion consumes it; any other character discards it and restarts the pause timer. Moving the caret away from the end discards it.

Implementation
- Textarea over a mirror element (aria-hidden) with identical typography and wrapping; the mirror shows the typed text invisibly followed by the suggestion in a muted span.
- ${showHint ? 'Show a visible hint ("Tab to accept") while a suggestion is visible and reference it from the textarea with aria-describedby.' : 'Keep the hint as screen-reader-only text referenced from the textarea with aria-describedby.'}
- Announce "Suggestion available. Press Tab to accept." once, politely, when a suggestion appears.
- Muted text keeps at least 4.5:1 contrast. No animation is required; any fade must be ≤ 150 ms and disabled for prefers-reduced-motion.

Baseline to avoid: suggestions in a separate panel that must be clicked, away from the caret.`
}
