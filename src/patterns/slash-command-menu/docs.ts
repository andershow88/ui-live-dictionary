import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SlashCommandMenuConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A slash command menu is an inline menu that opens when the user types “/” at the start of a block in an editor. It lists the block types or actions that can be inserted, filters as the user keeps typing, and converts the current block when one is chosen.',
    howItWorks:
      'Each block is an editable field. When the text of the focused block matches “/” followed by non-space characters, the menu opens under that block and the characters after the slash become the filter. Focus never leaves the text field: the highlighted command is exposed with aria-activedescendant on the field and aria-selected on the option. ArrowDown and ArrowUp move the highlight, Enter or Tab chooses it, Escape closes the menu and keeps the typed text. Choosing replaces the “/query” text and changes the block type, with a short transition so the change is noticeable.',
    trigger: 'Typing “/” at the start of a block, then filter text, arrow keys and Enter.',
    whyUseful:
      'Writers can change a block’s type without taking their hands off the keyboard or hunting through a toolbar. The menu also makes every block type discoverable at the exact moment it is needed.',
    userExperience:
      'Typing a slash opens a compact list right under the cursor line. “/hea” leaves the heading options, Enter turns the block into a heading, and writing continues without a pause.',
    commonlyUsed: ['Block editors and note-taking apps', 'Documentation and wiki tools', 'Chat and comment composers with commands', 'Code editors with snippet insertion'],
  },
  technical: {
    animationProperties: ['opacity and transform: translateY() for the converted block', 'opacity for the menu fade-in'],
    implementationTechniques: [
      'Detecting the trigger by matching the text of the focused block against /^\\/(\\S*)$/',
      'The menu as role="listbox" with role="option" rows; DOM focus stays in the text field',
      'aria-activedescendant, aria-expanded and aria-controls on the field, with role="combobox" while it hosts a popup',
      'Filtering by label and keywords with highlighted matches',
      'Anchoring the menu to the block with absolute positioning and flipping it above when there is no room',
      'Preventing mousedown on the menu so choosing with the pointer never blurs the field',
      'Block conversion with the Web Animations API for a short opacity and translate transition',
    ],
    suggestedTiming: 'The menu should appear immediately. A converted block can fade and settle over 150–250 ms.',
    suggestedEasing: 'ease-out (for example cubic-bezier(0.22, 1, 0.36, 1)) for the conversion; filtering itself is instant.',
    performance: [
      'Filtering a handful of commands is trivial; debounce only when commands come from a server.',
      'Position the menu from the block’s offsetTop and offsetHeight once per change instead of measuring on every keystroke.',
      'Animate opacity and transform only; avoid animating height of the surrounding blocks.',
    ],
    accessibility: [
      'Keep real focus in the text field and use aria-activedescendant; do not move focus into the menu.',
      'Escape must close the menu without deleting the typed text.',
      'Announce the number of available blocks and the result of a conversion in a polite live region.',
      'Provide a mouse alternative (a toolbar or a plus button) for people who do not know the slash shortcut.',
      'Make sure the highlighted option is visible and not conveyed by colour alone (background plus aria-selected).',
    ],
    compatibility: [
      'Rich text editors that use contenteditable need their own caret and selection handling; this demo uses plain inputs, which avoids those cross-browser differences.',
    ],
  },
  bestPractices: {
    whenToUse: ['Editors with several block types or commands', 'Keyboard-driven writing flows', 'Tools where discoverability of block types matters'],
    whenNotToUse: ['Simple comment boxes with no block types', 'Plain text fields where “/” is a normal character, such as paths or dates'],
    recommendedBehavior: [
      'Open only when “/” is typed at the start of a block (or after whitespace) to avoid interrupting ordinary text',
      'Highlight the first match by default so Enter works immediately',
      'Close on Escape, on a space with no match, and when the caret leaves the block',
      'Show short descriptions and the markdown shortcut as a hint',
      'Offer the same actions through a toolbar',
    ],
    commonMistakes: [
      'Stealing focus into the menu so typing stops',
      'Deleting the typed text on Escape',
      'Opening the menu on every “/” inside a sentence',
      'Missing empty state when nothing matches',
      'Converting the block without any visual cue',
    ],
    mobile: ['Provide a visible button that inserts “/” or opens the same menu, because many virtual keyboards hide the slash behind a layer.', 'Keep rows at least 44 px tall on touch devices.'],
    reducedMotion: 'The converted block changes with a short opacity change only (no movement), and the menu appears without a fade. The new block type is also visible in its styling and announced to assistive technology.',
  },
  useCases: [
    { context: 'Note-taking', example: 'Turning a line into a heading, to-do or quote while writing.' },
    { context: 'Documentation tools', example: 'Inserting callouts, tables and code blocks from the keyboard.' },
    { context: 'Project management', example: 'Inserting tasks and mentions from a comment field.' },
  ],
  interpretationNote:
    '“Slash command menu” (also “slash menu” or “block menu”) is a widely used product term rather than a standard. The demo uses a combobox-style keyboard model: the field keeps focus and the menu is a listbox controlled through aria-activedescendant.',
  references: [
    { title: 'Combobox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/', source: 'WAI-ARIA APG' },
    { title: 'Listbox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/listbox/', source: 'WAI-ARIA APG' },
    { title: 'aria-activedescendant', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

function implementation(config: SlashCommandMenuConfig): ImplementationExample[] {
  const { transition, showDescriptions, showHints } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A block field that opens a listbox menu when its text is a slash command in progress. Focus stays in the input.',
      code: `import { useId, useLayoutEffect, useRef, useState } from 'react'

type BlockType = 'paragraph' | 'h1' | 'h2' | 'todo' | 'quote' | 'code' | 'divider'
type Command = { type: BlockType; label: string; keywords: string${showDescriptions ? '; description: string' : ''}${showHints ? '; hint: string' : ''} }

const TRANSITION_MS = ${transition}

const slashQuery = (text: string) => /^\\/(\\S*)$/.exec(text)?.[1] ?? null
const filter = (commands: Command[], q: string) =>
  commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()) || c.keywords.includes(q.toLowerCase()))

export function Block({ text, onText, onConvert, commands }: {
  text: string
  onText: (value: string) => void
  onConvert: (type: BlockType) => void
  commands: Command[]
}) {
  const uid = useId()
  const [highlight, setHighlight] = useState(0)
  const [dismissedFor, setDismissedFor] = useState<string | null>(null)
  const wrapper = useRef<HTMLDivElement>(null)

  const query = slashQuery(text)
  const open = query !== null && dismissedFor !== text
  const items = open ? filter(commands, query!) : []
  const active = items[Math.min(highlight, items.length - 1)]

  function convert(type: BlockType) {
    onConvert(type)
    onText('')                                          // consume the "/query" text
    wrapper.current?.animate(
      [{ opacity: 0.35, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
      { duration: TRANSITION_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length)
    } else if ((e.key === 'Enter' || e.key === 'Tab') && active) {
      e.preventDefault()
      convert(active.type)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setDismissedFor(text)                              // close, keep the typed text
    }
  }

  return (
    <div ref={wrapper} style={{ position: 'relative' }}>
      <input
        role="combobox"
        aria-label="Text block"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? \`\${uid}-menu\` : undefined}
        aria-activedescendant={open && active ? \`\${uid}-\${active.type}\` : undefined}
        value={text}
        onChange={(e) => { onText(e.target.value); setHighlight(0); setDismissedFor(null) }}
        onKeyDown={onKeyDown}
      />
      {open && items.length > 0 && (
        <div id={\`\${uid}-menu\`} role="listbox" aria-label="Insert block"
             style={{ position: 'absolute', top: '100%', marginTop: 4 }}
             onMouseDown={(e) => e.preventDefault() /* keep focus in the input */}>
          {items.map((c) => (
            <div key={c.type} id={\`\${uid}-\${c.type}\`} role="option" aria-selected={c === active} onClick={() => convert(c.type)}>
              {c.label}${showDescriptions ? ' <small>{c.description}</small>' : ''}${showHints ? ' <kbd>{c.hint}</kbd>' : ''}
            </div>
          ))}
        </div>
      )}
      <div role="status" aria-live="polite" className="sr-only">{open ? \`\${items.length} blocks available\` : ''}</div>
    </div>
  )
}`,
      notes: ['The demo keeps one array of blocks in state; converting a block changes its type and clears the slash text. Divider conversion also inserts an empty paragraph after it.', 'In a contenteditable editor, read the text before the caret instead of the whole value.'],
    },
  ]
}

function prompt(config: SlashCommandMenuConfig): string {
  return `Build a slash command menu for a block editor in React and TypeScript.

The editor has a few blocks (heading, paragraphs, to-do items), each backed by a text input. When the focused block's text matches "/" followed by non-space characters, open an inline menu anchored under that block (absolutely positioned inside the editor, flipped above when it would not fit). The text after the slash filters the commands by label and keywords and highlights the matched characters.

Commands (with a lucide icon each${config.showDescriptions ? ', a short description' : ''}${config.showHints ? ' and the markdown shortcut as a hint' : ''}): Text, Heading 1, Heading 2, To-do list, Bulleted list, Quote, Code, Divider.

Keyboard: focus stays in the text input. ArrowDown and ArrowUp move the highlighted command (wrapping), Enter or Tab converts the block, Escape closes the menu and keeps the typed text. A space after the query ends the command. Show a "No results" state when nothing matches. Choosing with the pointer must not blur the input (prevent mousedown on the menu).

Accessibility: the input has role="combobox" with aria-autocomplete="list", aria-expanded, aria-controls and aria-activedescendant; the menu is role="listbox" with role="option" rows and aria-selected on the highlighted row. Generate ids with a unique-id helper. Announce the number of available blocks and the conversion result in a polite live region. Also provide a toolbar alternative for mouse users.

Conversion: replace the "/query" text, change the block type, and play a short transition on the block (${config.transition} ms, opacity from 0.35 and translateY(4px) to rest, ease-out; opacity only with prefers-reduced-motion). Choosing Divider turns the block into a horizontal rule and focuses a new empty paragraph after it.

Visuals: a calm, minimal editor on a card surface, large headings, subtle focused-block background, a popover with rounded corners and a soft shadow, 28–32 px icon tiles, and clear highlighted row. Use design tokens and keep contrast at 4.5:1 or better.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<SlashCommandMenuConfig>)
