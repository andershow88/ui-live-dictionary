import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { InlineCitationsConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Inline citations attach numbered markers to the individual claims of a generated answer and map each marker to a source. Hovering or focusing a marker highlights the sentence it supports and previews the source; activating it jumps to the full entry in a sources list.',
    howItWorks:
      'The answer is stored as sentences (or spans), each with the ids of the sources that support it. Every sentence renders a chip with the source number. On hover or focus the chip opens a preview with the source title, the document it comes from and the relevant snippet, and the sentence gets a highlight. Activating the chip scrolls the sources panel to the matching entry, highlights it and moves focus to it. The sources list uses the same numbers as the chips.',
    trigger: 'Pointer hover, keyboard focus or activation of a citation chip.',
    whyUseful:
      'People can check a claim where they read it instead of hunting through a list at the end. A visible mapping from claim to source makes it easier to judge how far an answer can be trusted, and it makes unsupported sentences easy to spot.',
    userExperience: 'Small numbered chips sit after each sentence. Pointing at one explains it in place; clicking takes the reader to the exact source.',
    commonlyUsed: ['AI answer engines and chat assistants', 'Knowledge-base and policy assistants', 'Research and summarisation tools', 'Wikis and documentation with footnotes'],
  },
  technical: {
    animationProperties: ['background-color (sentence and source highlight)', 'opacity (preview fade)', 'scrollTop (jump to source)'],
    implementationTechniques: [
      'Model the answer as segments with source ids, not as a flat string with markers, so the highlight can wrap exactly the supported text.',
      'Render the chip as a <button> with an accessible name that includes the number and the source, for example “Source 2: Northwind Travel Policy · Section 5.1”. The visible number stays part of the name.',
      'Show the preview on pointer enter and on focus; keep it open while the pointer is over it (short hide delay), and close it with Escape.',
      'Position the preview from the chip’s offsetLeft/offsetTop inside a positioned wrapper and clamp it to the wrapper’s width.',
      'To jump, scroll the sources container itself (scrollTo or an animated scrollTop), never the page, then call focus({ preventScroll: true }) on the entry (tabindex="-1").',
      'Use the same ids/numbers for chips and entries and keep one source of truth for both.',
    ],
    suggestedTiming: 'Preview fade 100–150 ms; hide delay about 150–200 ms so the pointer can travel to the preview; scroll to source about 300–400 ms.',
    suggestedEasing: 'ease-out for the preview fade and the scroll.',
    performance: [
      'The pattern is a handful of buttons and one overlay; no performance concerns.',
      'Measure the chip position only when the preview opens, not on every pointer move.',
    ],
    accessibility: [
      'Chips are real buttons with names such as “Source 2: …”; hover-only behaviour is never the only way to reach the information because focus and activation work too.',
      'Content that appears on hover or focus should be dismissible (Escape), hoverable and persistent until the user moves away (WCAG 1.4.13).',
      'Link the open preview to its chip with aria-describedby and use role="tooltip" for a non-interactive preview; put interactive content in a popover or dialog instead.',
      'Do not rely on colour alone: the highlighted sentence and the active chip also change shape or weight, and the sources list repeats the numbers as text.',
      'Chips need a target size of at least 24 × 24 px (WCAG 2.2 target size minimum) and visible focus.',
      'Keep the sources panel keyboard reachable (it is scrollable) and announce the jump politely.',
    ],
  },
  bestPractices: {
    whenToUse: ['Answers that rely on documents the reader can open', 'Policy, legal, medical or research assistants where claims must be checked', 'Summaries of several sources'],
    whenNotToUse: ['Answers with no external sources, where chips would be empty decoration', 'Very short answers where a single source line is enough'],
    recommendedBehavior: [
      'Cite per claim, not per paragraph, so the mapping is meaningful.',
      'Show title, origin and the relevant snippet in the preview.',
      'Use identical numbering in the text and in the sources list.',
      'Make it obvious when a sentence has no source.',
      'Open the original document from the sources list, not from the chip.',
    ],
    commonMistakes: [
      'A list of links at the end with no connection to individual claims',
      'Chips that are too small to hit or too close together',
      'Previews that vanish when the pointer moves toward them',
      'Citations that point to a source that does not support the sentence',
      'Scrolling the whole page when jumping to a source',
    ],
    mobile: ['There is no hover on touch: tapping a chip opens the preview (or goes straight to the source) and a second tap or the sources list goes deeper.'],
    reducedMotion: 'The preview appears without a fade, the sources panel jumps to the entry instead of scrolling smoothly, and highlights change instantly. Hover, focus and activation behave the same.',
  },
  useCases: [
    { context: 'Policy assistant', example: 'An answer about travel rules citing the sections of an internal policy.' },
    { context: 'Research summary', example: 'A paragraph where each finding points to the document it came from.' },
    { context: 'Customer support', example: 'Suggested replies that cite the knowledge-base articles they are based on.' },
  ],
  interpretationNote:
    '“Inline citations” is the common product term for numbered source markers in generated answers. The sources used in this demo are fictional internal documents written for the demonstration.',
  references: [
    { title: 'Tooltip pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/', source: 'WAI-ARIA APG' },
    { title: 'Understanding Content on Hover or Focus (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html', source: 'W3C' },
    { title: 'Understanding Target Size Minimum (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', source: 'W3C' },
    { title: 'Element.scrollTo()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTo', source: 'MDN' },
    { title: 'HTMLElement.focus()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus', source: 'MDN' },
  ],
}

export function implementation(config: InlineCitationsConfig): ImplementationExample[] {
  const { hideDelay, highlightSentence } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'Sentences with source ids, accessible chips, a hoverable preview, and a jump that scrolls only the sources panel.',
      code: `import { useId, useRef, useState } from 'react'

type Source = { n: number; title: string; doc: string; snippet: string }
type Sentence = { text: string; source: number }

const HIDE_MS = ${hideDelay}

export function CitedAnswer({ sentences, sources }: { sentences: Sentence[]; sources: Source[] }) {
  const popId = useId()
  const [open, setOpen] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const timer = useRef<number>(0)

  const show = (n: number) => { window.clearTimeout(timer.current); setOpen(n) }
  const hide = () => { timer.current = window.setTimeout(() => setOpen(null), HIDE_MS) }

  const jump = (n: number) => {
    const item = list.current?.querySelector<HTMLElement>(\`[data-source="\${n}"]\`)
    if (!list.current || !item) return
    setOpen(null)
    setSelected(n)
    list.current.scrollTo({ top: item.offsetTop - 6, behavior: 'smooth' }) // scrolls the panel, not the page
    item.focus({ preventScroll: true })
  }

  return (
    <div>
      <p>
        {sentences.map((s, i) => (
          <span key={i}>
            <span className={${highlightSentence ? "open === s.source || selected === s.source ? 'sentence-active' : ''" : "''"}}>{s.text}</span>
            <button
              type="button"
              aria-label={\`Source \${s.source}: \${sources[s.source - 1].doc}\`}
              aria-describedby={open === s.source ? popId : undefined}
              onPointerEnter={() => show(s.source)}
              onPointerLeave={hide}
              onFocus={() => show(s.source)}
              onBlur={hide}
              onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}
              onClick={() => jump(s.source)}
              className="chip"
            >
              {s.source}
            </button>{' '}
          </span>
        ))}
      </p>
      {open && (
        <div id={popId} role="tooltip" onPointerEnter={() => show(open)} onPointerLeave={hide}>
          <strong>{sources[open - 1].title}</strong>
          <div>{sources[open - 1].doc}</div>
          <p>{sources[open - 1].snippet}</p>
        </div>
      )}
      <div ref={list} tabIndex={0} role="region" aria-label="Sources" className="relative max-h-32 overflow-y-auto">   {/* positioned: offsetTop of the items is measured from here */}
        <ol>
          {sources.map((s) => (
            <li key={s.n} data-source={s.n} tabIndex={-1} className={selected === s.n ? 'selected' : ''}>
              <span>{s.n}</span> {s.doc}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}`,
      notes: ['Position the preview from the chip’s offsetLeft/offsetTop inside a position: relative wrapper.', 'Use a role="status" region to announce the jump if it is not otherwise obvious.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'A chip that meets the 24 × 24 px target size and the highlights.',
      code: `.chip {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 24px; height: 24px; margin: 0 2px;
  border: 1px solid transparent; border-radius: 6px;
  background: color-mix(in oklch, var(--accent) 15%, transparent);
  color: var(--accent-text); font: 600 12px/1 system-ui; font-variant-numeric: tabular-nums;
}
.chip:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.sentence-active { background: var(--highlight); border-radius: 5px; transition: background-color 200ms ease-out; }

@media (prefers-reduced-motion: reduce) {
  .sentence-active { transition: none; }
}`,
    },
  ]
}

export function prompt(config: InlineCitationsConfig): string {
  const { hideDelay, highlightSentence } = config
  return `Implement inline citations for an AI answer in React + TypeScript.

Content
- The answer has four sentences. Each sentence has one numbered citation chip placed after it. A sources list below uses the same numbers and shows document name (for example "Northwind Travel Policy · Section 4.2"), title and snippet. Use fictional internal documents.

Behaviour
- Hovering or focusing a chip opens a preview (title, document, snippet) below the chip${highlightSentence ? ' and highlights the supported sentence' : ''}. The preview stays open while the pointer is on it (hide after ${hideDelay} ms), and Escape closes it.
- Activating a chip (click, Enter or Space) scrolls the sources panel to the matching entry (not the page), highlights it and moves focus to it with focus({ preventScroll: true }).

Accessibility
- Chips are <button> elements with names like "Source 2: Northwind Travel Policy · Section 5.1", at least 24 × 24 px, with visible focus.
- Link the open preview to its chip with aria-describedby (role="tooltip"). Highlights are not the only cue: the active chip changes fill and the sources repeat the numbers.
- The scrollable sources panel is keyboard focusable. Announce the jump with a polite status message.
- With prefers-reduced-motion: reduce, skip fades and jump to the source instantly.

Baseline to avoid: a plain list of links at the end of the answer with no mapping from claims to sources.`
}
