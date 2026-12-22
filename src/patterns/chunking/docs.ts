import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ChunkingConfig } from './index'

const GROUPS: Record<string, string> = { licence: '4-4-4-4-4', phone: '3-3-4', reference: '4-4-4' }

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Chunking is a process by which individual pieces of an information set are broken down and then grouped together in a meaningful whole (the definition given by Laws of UX). In interfaces it means structuring content into visually distinct groups with a clear hierarchy so people can scan it.',
    howItWorks:
      'Three illustrations. First, long strings (a licence key, a phone number, an account reference; all values are made up) shown unbroken and grouped. Second, an input that reformats into groups while you type: it counts how many significant characters are before the caret, reformats, and puts the caret after the same number of characters, so editing in the middle does not jump to the end. Copying a selection puts only the significant characters on the clipboard. Third, the same facts as one paragraph and as headed, bulleted chunks. The demo illustrates the principle; it measures nothing.',
    trigger: 'Typing or pasting into the field, copying a selection, and switching the content view.',
    whyUseful:
      'Grouping turns one long run of characters or text into pieces that are easier to read, compare, say aloud and scan. Laws of UX names scanning content and understanding relationships as the benefits.',
    userExperience:
      'A key shown as four groups of four is simple to read back and check, and a heading with short lists lets people jump to what they came for.',
    commonlyUsed: ['Licence keys and codes', 'Phone and card-like numbers', 'Account and reference numbers', 'Long-form help content', 'Settings and dashboards'],
  },
  technical: {
    animationProperties: ['None: the structure is static'],
    implementationTechniques: [
      'Format as a pure function: clean the input to significant characters, then split into groups with a separator',
      'Caret preservation: count significant characters before the caret in the changed value, reformat, then call setSelectionRange() after the render',
      'Backspace over a separator: detect inputType "deleteContentBackward" with an unchanged significant value and remove the character before the separator',
      'Copy and cut handlers: clipboardData.setData("text/plain", unformatted selection) with preventDefault()',
      'Use real headings and lists for content chunks, not styled paragraphs',
      'Monospaced or tabular figures keep groups aligned',
    ],
    suggestedTiming: 'Not applicable: formatting happens synchronously per input event.',
    suggestedEasing: 'Not applicable.',
    performance: ['Reformatting a short string per keystroke is negligible. Restore the caret once per change, after render.'],
    accessibility: [
      'Keep the label and a hint that describes the grouping; do not make users type the separators.',
      'Separators are display only: accept pasted values with or without them.',
      'A formatted input can confuse screen readers if it announces each separator; test with assistive technology and keep the visible and real value predictable.',
      'Use real headings and lists so the structure is available to assistive technology, not only visible.',
      'The demo makes no conformance guarantee.',
    ],
    compatibility: ['setSelectionRange() works on text inputs; it does not apply to type="number" or type="email" inputs, so use type="text" with inputmode for formatted values. clipboardData in copy events is supported for text/plain; feature-detect the async Clipboard API for button-driven copying.'],
  },
  bestPractices: {
    whenToUse: ['Identifiers and codes people have to read, compare or dictate', 'Long text that mixes several topics', 'Dense interfaces that need visible structure'],
    whenNotToUse: ['Values whose grouping differs by country or issuer and cannot be reliably detected', 'Content that is truly continuous prose', 'Where a rigid mask would block valid input'],
    recommendedBehavior: [
      'Group by how people already read the value (for example four characters)',
      'Preserve the caret and allow editing anywhere',
      'Accept pasted values with or without separators',
      'Copy and submit the unformatted value unless the format is meaningful',
      'Add headings and hierarchy to content chunks',
    ],
    commonMistakes: [
      'Moving the caret to the end on every keystroke',
      'Forcing users to type the separator',
      'Submitting formatted values that the back end does not expect',
      'Using the “magical number seven” to justify arbitrary limits; Laws of UX points out that memory capacity varies between people and contexts',
    ],
    mobile: ['Use inputmode="numeric" for digit-only values so the right keyboard appears, and check that the formatter cooperates with autofill and paste.'],
    reducedMotion: 'There is no motion in this demonstration, so no reduced-motion alternative is needed.',
  },
  useCases: [
    { context: 'Software licensing', example: 'A licence key entered as five groups of four characters.' },
    { context: 'Contact forms', example: 'A phone number formatted in groups while typing.' },
    { context: 'Help centres', example: 'Policies split into headed sections with short lists.' },
  ],
  interpretationNote:
    'Chunking and Miller’s law are related on Laws of UX: the term “chunking” comes from George A. Miller’s 1956 paper, and the Miller’s law page describes working memory as holding about seven (plus or minus two) items while warning against using that number to justify design limits. This page does not rely on a specific number; all values shown are illustrative and invented.',
  references: [
    { title: 'Chunking — Laws of UX', url: 'https://lawsofux.com/chunking/', source: 'Laws of UX' },
    { title: 'Miller’s Law — Laws of UX', url: 'https://lawsofux.com/millers-law/', source: 'Laws of UX' },
    { title: 'Clipboard API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API', source: 'MDN' },
    { title: 'autocomplete attribute', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete', source: 'MDN' },
  ],
}

export function implementation(config: ChunkingConfig): ImplementationExample[] {
  const sep = config.separator === 'space' ? ' ' : '-'
  const groups = GROUPS[config.format] ?? GROUPS.licence
  const alnum = (GROUPS[config.format] ? config.format : 'licence') === 'licence'
  return [
    {
      id: 'ts',
      label: 'TypeScript',
      language: 'ts',
      explanation: `Pure formatting and caret helpers for groups ${groups} joined by "${sep}".`,
      code: `const GROUPS = [${groups.split('-').join(', ')}]
const SEP = ${JSON.stringify(sep)}

${alnum ? "export const clean = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, '')" : "export const clean = (value: string) => value.replace(/\\D/g, '')"}

export function format(raw: string) {
  const parts: string[] = []
  let at = 0
  for (const size of GROUPS) {
    if (at >= raw.length) break
    parts.push(raw.slice(at, at + size))
    at += size
  }
  return parts.join(SEP)
}

/** Index in the formatted string after \`count\` significant characters. */
export function caretAfter(formatted: string, count: number) {
  if (count <= 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) {
    if (clean(formatted[i])) seen++
    if (seen === count) return i + 1
  }
  return formatted.length
}`,
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'Input that reformats while keeping the caret, and leaves the separators out when copying or cutting.',
      code: `import { useLayoutEffect, useRef, useState } from 'react'
import { caretAfter, clean, format } from './chunking'

export function GroupedInput() {
  const ref = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)
  const [value, setValue] = useState('')
  const [, redraw] = useState(0)

  // Runs after every render, so a rejected character (the value stays the same) also gets its caret back.
  useLayoutEffect(() => {
    if (caret.current !== null) ref.current?.setSelectionRange(caret.current, caret.current)
    caret.current = null
  })

  function update(raw: string, significantBefore: number) {
    const next = format(raw)
    caret.current = caretAfter(next, Math.min(significantBefore, raw.length))
    setValue(next)
    redraw((n) => n + 1)
  }

  return (
    <input
      ref={ref}
      value={value}
      inputMode="${alnum ? 'text' : 'numeric'}"
      autoComplete="off"
      onChange={(e) => {
        const at = e.target.selectionStart ?? e.target.value.length
        const before = clean(e.target.value.slice(0, at)).length
        const raw = clean(e.target.value)
        const type = (e.nativeEvent as InputEvent).inputType
        // Backspace or Delete next to a separator changes nothing significant: remove the neighbouring character instead.
        if (raw === clean(value) && type === 'deleteContentBackward' && before > 0) return update(raw.slice(0, before - 1) + raw.slice(before), before - 1)
        if (raw === clean(value) && type === 'deleteContentForward') return update(raw.slice(0, before) + raw.slice(before + 1), before)
        update(raw, before)
      }}
      onCopy={(e) => {
        const el = e.currentTarget
        const selected = el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0)
        if (!selected) return
        e.preventDefault()
        e.clipboardData.setData('text/plain', clean(selected))
      }}
      onCut={(e) => {
        const el = e.currentTarget
        const from = el.selectionStart ?? 0
        const to = el.selectionEnd ?? 0
        if (from === to) return
        e.preventDefault()
        e.clipboardData.setData('text/plain', clean(el.value.slice(from, to)))
        update(clean(el.value.slice(0, from) + el.value.slice(to)), clean(el.value.slice(0, from)).length)
      }}
    />
  )
}`,
      notes: ['Submit clean(value), not the formatted string, unless the format is part of the data.'],
    },
  ]
}

export function prompt(config: ChunkingConfig): string {
  const sep = config.separator === 'space' ? 'a space' : 'a dash'
  return `Build an illustration of chunking in React and TypeScript, as Laws of UX describes it: breaking information into pieces and grouping them into a meaningful whole.

Part 1: a long illustrative value (${config.format}, grouped ${GROUPS[config.format] ?? GROUPS.licence}, separated by ${sep}; use obviously made-up values, never real account numbers) shown unbroken and grouped in monospace, with a format picker (Licence key, Phone, Reference).

Part 2: a text input with a visible label and hint that formats into groups as you type. Keep the caret: count significant characters before the caret, reformat, restore with setSelectionRange() after render, so editing in the middle does not jump the caret. Backspace over a separator removes the previous character. Pasted values are accepted with or without separators. Copying a selection puts only the unformatted value on the clipboard (copy handler with clipboardData.setData), and a "Copy value" button shows what was copied.

Part 3: a shipping-and-returns policy as one block of text and as headed chunks with short bullet lists (same facts), switchable, initially ${config.content === 'wall' ? 'one block' : 'chunked'}.

Do not claim percentages or study results; mention that the term comes from George A. Miller's 1956 paper as Laws of UX does, and label the page an illustration, not a measurement. Use real headings and lists, visible focus, design tokens, no animation.`
}

void ({ documentation, implementation, prompt } satisfies DocsModule<ChunkingConfig>)
