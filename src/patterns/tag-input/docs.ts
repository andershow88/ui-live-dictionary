import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { TagInputConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A tag input (also called a token field or chips input) lets people enter several short values in one field. Each confirmed value becomes a chip that can be removed individually, so labels, recipients or keywords are always shown as discrete items.',
    howItWorks:
      'The chips and one real text input sit together in a wrapping container that looks like a single field. Enter or comma turns the typed text into a chip. Backspace in an empty input selects the last chip first and removes it on the second press. Duplicates are not added; the existing chip is highlighted. Pasting text with commas or line breaks creates one chip per value.',
    trigger: 'Enter or comma while typing; Backspace in an empty field; pasting a list; activating a chip remove button.',
    whyUseful:
      'Values stay structured while entry stays fast and keyboard friendly. People can see everything that is already selected and fix a single value without retyping the rest.',
    userExperience:
      'Chips animate in as they are created, the field wraps onto a second line when needed, and every change is confirmed in text for assistive technology. Mistakes such as duplicates are explained instead of silently ignored.',
    commonlyUsed: ['Issue labels and categories', 'E-mail recipients', 'Keywords and topics', 'Filter values', 'Skills in a profile'],
  },
  technical: {
    animationProperties: ['transform: scale (chip enter, duplicate highlight)', 'opacity', 'box-shadow (selected chip)'],
    implementationTechniques: [
      'A flex-wrap container with chips followed by a single flexible input',
      'Commit on Enter and on comma (also handled in the input event so mobile keyboards work)',
      'Two-step Backspace: arm the last chip, then remove it',
      'Normalise and compare values case-insensitively to detect duplicates',
      'Split pasted text on commas and line breaks',
      'One polite live region for added, removed and rejected values',
    ],
    suggestedTiming: 'Chip enter 150–200 ms; duplicate highlight about 900 ms.',
    suggestedEasing: 'ease-out for the chip scale-in.',
    performance: ['Chips are small, keyed list items; the input value is the only per-keystroke state.'],
    accessibility: [
      'Each remove button needs an accessible name that includes the value ("Remove design") and a target of at least 24 by 24 px.',
      'Keep a real, labelled <input> as the single text entry point; the container click only forwards focus to it.',
      'Announce additions, removals, rejected duplicates and reached limits through a polite live region.',
      'Show the keyboard hints in visible text (Enter or comma adds, Backspace removes).',
      'The highlighted chip must be distinguishable without colour alone (ring and thickness).',
      'Consider a full listbox or combobox pattern if suggestions are offered; see the ARIA Authoring Practices.',
    ],
  },
  bestPractices: {
    whenToUse: ['People enter a handful of short values.', 'The values are free text or come from a large set.', 'Values should be individually removable.'],
    whenNotToUse: [
      'A small fixed set of options (checkboxes or a multi-select are clearer).',
      'Long text per value, which wraps badly inside chips.',
      'Values that must be picked from a list only; use a combobox with suggestions.',
    ],
    recommendedBehavior: [
      'Create chips on Enter and comma, and on blur when the text is complete.',
      'Make the two-step Backspace behaviour visible: highlight before deleting.',
      'Reject duplicates and explain why; highlight the existing chip.',
      'Support paste of a separated list.',
      'Show the count and the limit when there is one.',
    ],
    commonMistakes: [
      'Chips without keyboard access to remove them.',
      'Deleting a chip on the first Backspace with no visible warning.',
      'Tiny remove icons that are hard to hit.',
      'Silently dropping duplicates or items over the limit.',
      'Announcing the whole list on every change.',
    ],
    mobile: ['Commit on the input event as well as keydown, since some mobile keyboards report Unidentified keys.', 'Keep the remove buttons large enough to tap.'],
    reducedMotion:
      'Chips fade in (150 ms) instead of scaling, and the duplicate highlight is a colour and ring change without scaling. Every change is also announced and visible as text.',
  },
  useCases: [
    { context: 'Issue tracker', example: 'Adding labels such as design, frontend or accessibility to an issue.' },
    { context: 'Mail composer', example: 'Entering several recipients and removing one.' },
    { context: 'Content management', example: 'Adding topic keywords to an article.' },
  ],
  references: [
    { title: 'KeyboardEvent.key', url: 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key', source: 'MDN' },
    { title: 'Clipboard API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API', source: 'MDN' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Understanding Target Size (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', source: 'W3C' },
    { title: 'Understanding Status Messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
  ],
}

export function implementation(config: TagInputConfig): ImplementationExample[] {
  const code = `import { useEffect, useRef, useState } from 'react'

const MAX_TAGS = ${config.maxTags}
const ADD_ON_BLUR = ${config.addOnBlur}
const CONFIRM_BACKSPACE = ${config.confirmBackspace}

export function TagInput({ initial = [] as string[] }) {
  const input = useRef<HTMLInputElement>(null)
  const [tags, setTags] = useState(initial)
  const [text, setText] = useState('')
  const [armed, setArmed] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(flashTimer.current), [])

  function highlight(tag: string) {
    setFlash(tag)
    clearTimeout(flashTimer.current)
    flashTimer.current = setTimeout(() => setFlash(null), 900)   // the duplicate's highlight is short
  }

  function add(values: string[]) {
    let next = tags
    for (const raw of values.map((v) => v.trim()).filter(Boolean)) {
      const dupe = next.find((t) => t.toLowerCase() === raw.toLowerCase())
      if (dupe) { highlight(dupe); setStatus(\`\${dupe} is already added.\`); continue }
      if (next.length >= MAX_TAGS) { setStatus('Limit reached.'); break }
      next = [...next, raw]
      setStatus(\`\${raw} added. \${next.length} labels.\`)
    }
    setTags(next)
    setArmed(null)
  }

  function remove(tag: string) {
    setTags((t) => t.filter((x) => x !== tag))
    setArmed(null)
    setStatus(\`\${tag} removed.\`)
    input.current?.focus()
  }

  return (
    <div className="field" onPointerDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); input.current?.focus() } }}>
      <ul aria-label="Current labels" style={{ display: 'contents' }}>
        {tags.map((tag) => (
          <li key={tag} data-armed={armed === tag} data-flash={flash === tag}>
            {tag}
            <button type="button" aria-label={\`Remove \${tag}\`} onClick={() => remove(tag)}>×</button>
          </li>
        ))}
      </ul>
      <input
        ref={input}
        value={text}
        aria-label="Labels"
        onChange={(e) => {
          const v = e.target.value
          if (v.includes(',')) { const parts = v.split(','); setText(parts.pop() ?? ''); add(parts) }
          else { setText(v); setArmed(null) }
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing || e.keyCode === 229) return   // an input method that is composing owns Enter and Backspace
          if (e.key === 'Enter' && text.trim()) { e.preventDefault(); add([text]); setText('') }
          if (e.key === 'Backspace' && !text && tags.length) {
            const last = tags[tags.length - 1]
            if (!CONFIRM_BACKSPACE || armed === last) remove(last)
            else setArmed(last)
          }
        }}
        onPaste={(e) => {
          const raw = e.clipboardData.getData('text')
          if (/[,\\n]/.test(raw)) { e.preventDefault(); add((text + raw).split(/[,\\n]/)) ; setText('') }
        }}
        onBlur={() => { if (ADD_ON_BLUR && text.trim()) { add([text]); setText('') } }}
      />
      <div role="status" aria-live="polite" className="sr-only">{status}</div>
    </div>
  )
}`
  return [{ id: 'react', label: 'React + TypeScript', language: 'tsx', code, explanation: 'Chips and one real input share a wrapping container; keyboard, paste and duplicate rules are plain state logic.', notes: ['Style [data-armed] and [data-flash] with a ring and a short scale.', 'The visible hint under the field should state the keyboard behaviour.'] }]
}

export function prompt(config: TagInputConfig): string {
  return `Build a tag input (token field / chips input) for adding issue labels in React + TypeScript.

Structure: a wrapping, field-looking container with chips followed by ONE real text input (visible label "Labels"); clicking the container focuses the input. Chips are list items with the text and a remove button (aria-label "Remove <label>", at least 24x24 px, visible focus ring).

Behaviour: Enter or comma turns the text into a chip (also handle comma in the input event for mobile keyboards). ${config.confirmBackspace ? 'Backspace in an empty input first highlights the last chip with a ring, a second Backspace removes it.' : 'Backspace in an empty input removes the last chip.'} Duplicates (case-insensitive) are not added; the existing chip is highlighted for about 900 ms and a message says so. Pasting text with commas or line breaks creates one chip per value. Limit: ${config.maxTags} labels, with a message and a count ("3 of ${config.maxTags}") when reached. ${config.addOnBlur ? 'Pending text becomes a chip when the field loses focus.' : 'Pending text stays in the field on blur.'}

Motion: chips scale in over about 180 ms (ease-out); with prefers-reduced-motion use a 150 ms fade only and no scale for the duplicate highlight.

Accessibility: announce additions, removals, duplicates and the limit through a polite live region (role="status"); show the keyboard hint as visible text; never rely on colour alone for the highlighted chip.`
}
