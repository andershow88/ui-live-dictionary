import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { CommandPaletteConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A command palette is a searchable list of everything an application can do. A keyboard shortcut (commonly Cmd/Ctrl+K) opens a small overlay with a text field; typing filters commands with forgiving, fuzzy matching, and Enter runs the highlighted one.',
    howItWorks:
      'The shortcut is handled by the app, which shows an overlay and moves focus to the input. Each keystroke re-filters the command list with a fuzzy matcher (a subsequence match that rewards contiguous characters and word starts) and highlights the matched characters. Results are grouped (Recent, Actions, Navigation). Arrow keys change the active option while focus stays in the field (aria-activedescendant); Enter runs it. Commands that need another choice open a nested page, and Backspace on an empty field goes back.',
    trigger: 'A keyboard shortcut (Cmd/Ctrl+K here) or a search button in the header.',
    whyUseful:
      'It replaces hunting through menus with recall: the user types a few letters of what they want. It scales to hundreds of commands, and the shortcut hints shown next to each result teach faster ways to repeat the action.',
    userExperience:
      'Pressing the shortcut opens a focused search box at the top of the window. Typing “inb” immediately shows “Go to Inbox” with the matching letters emphasised; Enter runs it and the palette closes.',
    commonlyUsed: ['Code editors and developer tools', 'Project, issue and document tools', 'Design tools and admin consoles', 'Any app with more commands than fit in menus'],
  },
  technical: {
    animationProperties: ['transform: scale() and opacity for the entrance', 'opacity for the scrim'],
    implementationTechniques: [
      'Shortcut handled on a focused element inside the app (keydown with metaKey or ctrlKey) and preventDefault()',
      'Fuzzy subsequence matching with a score and match indices for highlighting',
      'Combobox pattern: the input keeps focus, the active option is exposed with aria-activedescendant',
      'Grouped listbox (role="group" with aria-labelledby) and a polite live region for the result count',
      'Page stack for nested commands; Backspace on an empty input pops it',
    ],
    suggestedTiming: 'Appear in about 120–160 ms. Filtering must feel instantaneous: re-rank on every keystroke without debouncing for a local command list.',
    suggestedEasing: 'Ease-out for the entrance; keep the scrim fade short and linear.',
    performance: [
      'Filtering a few hundred commands per keystroke is cheap; for thousands, precompute lowercase titles and limit the rendered rows.',
      'Only the open palette is mounted; the closed state costs nothing.',
      'Scroll the result list container itself to keep the active option visible.',
    ],
    accessibility: [
      'Use the combobox pattern: role="combobox" on the input with aria-controls, aria-expanded and aria-activedescendant, and role="listbox"/"option" for the results. Focus stays in the input.',
      'Announce the number of results (or “No matching commands”) in a polite live region.',
      'Keep focus inside the palette while it is open and return it to the previously focused element on close.',
      'Do not rely on color alone for highlighted characters; the demonstration also uses weight and an underline.',
      'The palette is an addition, not a replacement: every command must stay reachable through normal menus and controls.',
    ],
    compatibility: [
      'Browsers and operating systems reserve some shortcuts (for example Cmd/Ctrl+K focuses the location bar in some browsers). Handle the key only inside your app and let users rebind it.',
      'The native dialog element or the Popover API can host the palette in the top layer in real products; this demonstration keeps it inside its own window.',
    ],
  },
  bestPractices: {
    whenToUse: ['Applications with many commands or destinations', 'Power users who live on the keyboard', 'Complementing, not replacing, visible navigation'],
    whenNotToUse: ['Simple sites with a handful of pages', 'As the only route to a command', 'Audiences that rarely use keyboard shortcuts and need visible, labelled controls'],
    recommendedBehavior: [
      'Rank by match quality and put recent commands first when the field is empty.',
      'Show the shortcut for a command next to it, and make nested pages obvious with a chip in the field.',
      'Close on Escape and on an outside click; run the command and close on Enter.',
      'Give every command a clear verb-first title and add keywords for synonyms (for example “dark”, “appearance” for the theme command).',
    ],
    commonMistakes: [
      'Opening the palette with a shortcut that breaks an important browser or system key',
      'Strict prefix matching that hides obvious results',
      'Moving focus out of the field when arrow keys are used',
      'No empty state, or a stale list while the query changes',
      'Commands that act on something other than what the user expects (always show the object a command applies to)',
    ],
    mobile: [
      'There is usually no keyboard shortcut; offer a visible search button and size the field and rows for touch. Consider a full-screen sheet on small screens.',
    ],
    reducedMotion:
      'With reduced motion the palette fades in over about 120 ms without scaling, and the view change behind it is a short cross-fade. Highlighting, grouping and selection state carry the meaning.',
  },
  useCases: [
    { context: 'Project management', example: 'Jump to a view, create an item or change the status of the open project without leaving the keyboard.' },
    { context: 'Code editors', example: 'Run any command by name, open files and symbols from one field.' },
    { context: 'Admin consoles', example: 'Switch organization, search customers and run maintenance actions.' },
  ],
  interpretationNote:
    'The demonstration is a small project tool. The commands run inside that app only: they switch its view, toggle its own light/dark class, create a project in the list or change the project status. Shortcut hints next to commands are implemented in the demo (Alt+1 to 4, Alt+N, Alt+S, Alt+T) when focus is inside the app. The Baseline reaches the same commands through nested menus.',
  references: [
    { title: 'User Interface (Visual Studio Code documentation)', url: 'https://code.visualstudio.com/docs/editing/getting-started/userinterface', source: 'VS Code Docs' },
    { title: 'Combobox Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/', source: 'WAI-ARIA APG' },
    { title: 'aria-activedescendant', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant', source: 'MDN' },
    { title: 'Listbox Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/listbox/', source: 'WAI-ARIA APG' },
    { title: 'Keyboard Interface practices', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
  ],
}

function implementation(config: CommandPaletteConfig): ImplementationExample[] {
  const { duration } = config
  return [
    {
      id: 'fuzzy',
      label: 'Fuzzy matcher (TypeScript)',
      language: 'ts',
      explanation: 'A small, dependency-free matcher that returns a score and the matched indices used for highlighting.',
      code: `export type Match = { score: number; indices: number[] }

const WORD_START = /[\\s\\-_/.()]/

export function fuzzyMatch(query: string, text: string): Match | null {
  const q = query.toLowerCase().replace(/\\s+/g, '')
  if (!q) return { score: 0, indices: [] }
  const t = text.toLowerCase()

  // An exact substring beats a scattered match.
  const at = t.indexOf(q)
  if (at !== -1) {
    const boundary = at === 0 || WORD_START.test(t[at - 1])
    return {
      score: 100 + q.length * 6 + (boundary ? 20 : 0) - at * 0.5,
      indices: Array.from({ length: q.length }, (_, i) => at + i),
    }
  }

  // Prefer a word start, but only when the rest of the query still matches after it.
  const dead = new Set<number>()
  const pick = (index: number, from: number): number[] | null => {
    if (index === q.length) return []
    const key = index * (t.length + 1) + from
    if (dead.has(key)) return null
    const candidates: number[] = []
    for (let i = from; i < t.length; i++) if (t[i] === q[index]) candidates.push(i)
    const wordStart = candidates.find((i) => i === 0 || WORD_START.test(t[i - 1]))
    const order = [wordStart, candidates[0], ...candidates].filter((value, at, all): value is number => value !== undefined && all.indexOf(value) === at)
    for (const i of order) {
      const rest = pick(index + 1, i + 1)
      if (rest) return [i, ...rest]
    }
    dead.add(key)
    return null
  }
  const indices = pick(0, 0)
  if (!indices) return null
  let score = 0
  let previous = -2
  for (const found of indices) {
    score += 1 + (found === previous + 1 ? 5 : 0) + (found === 0 || WORD_START.test(t[found - 1]) ? 4 : 0)
    previous = found
  }
  return { score, indices }
}`,
      notes: ['Rank by score, then keep the original order for ties. For very large lists, precompute lowercase titles.'],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'The palette: Cmd/Ctrl+K opens it, focus stays in the input, aria-activedescendant tracks the active option, and Backspace on an empty field pops a nested page.',
      code: `import { useEffect, useId, useRef, useState } from 'react'
import { fuzzyMatch } from './fuzzy'

type Command = { id: string; title: string; run?: () => void; page?: Command[] }

export function CommandPalette({ commands }: { commands: Command[] }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const [open, setOpen] = useState(false)
  const [stack, setStack] = useState<Command[][]>([commands])
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const level = stack[stack.length - 1]
  const results = level
    .map((command) => ({ command, match: fuzzyMatch(query, command.title) }))
    .filter((entry) => entry.match)
    .sort((a, b) => b.match!.score - a.match!.score)

  useEffect(() => {
    // Handle the shortcut on a container the app owns; avoid document-wide listeners where you can.
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        returnTo.current = document.activeElement as HTMLElement | null
        setStack([commands])
        setQuery('')
        setActive(0)
        setOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [commands])

  useEffect(() => { if (open) input.current?.focus() }, [open])

  const close = () => {
    setOpen(false)
    returnTo.current?.focus()
  }

  const run = (command: Command | undefined) => {
    if (!command) return
    if (command.page) {
      setStack((pages) => [...pages, command.page!])
      setQuery('')
      setActive(0)
    } else {
      command.run?.()
      close()
    }
  }

  if (!open) return null
  return (
    <div role="dialog" aria-label="Command palette" className="palette">
      <input
        ref={input}
        role="combobox"
        aria-expanded
        aria-controls={\`\${id}-list\`}
        aria-activedescendant={results[active] ? \`\${id}-\${results[active].command.id}\` : undefined}
        value={query}
        onChange={(event) => { setQuery(event.target.value); setActive(0) }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') { event.preventDefault(); setActive((i) => (i + 1) % Math.max(results.length, 1)) }
          else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((i) => (i - 1 + results.length) % Math.max(results.length, 1)) }
          else if (event.key === 'Enter') { event.preventDefault(); run(results[active]?.command) }
          else if (event.key === 'Escape') close()
          else if (event.key === 'Backspace' && query === '' && stack.length > 1) setStack((pages) => pages.slice(0, -1))
        }}
      />
      <div id={\`\${id}-list\`} role="listbox" aria-label="Commands">
        {results.map(({ command }, index) => (
          <div key={command.id} id={\`\${id}-\${command.id}\`} role="option" aria-selected={index === active} onClick={() => run(command)}>
            {command.title}
          </div>
        ))}
      </div>
      <div aria-live="polite" className="sr-only">{results.length ? \`\${results.length} results\` : 'No matching commands'}</div>
    </div>
  )
}`,
      dependencies: ['react'],
      notes: [
        'The demonstration handles the shortcut on a focused element inside its own window instead of the document. In a product, a document-level listener (or a native dialog) is usual; ignore events from editable fields that need Cmd/Ctrl+K.',
        'Add grouping (role="group" with aria-labelledby), highlighted characters and an empty state as shown in the demonstration.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Entrance animation and the active-option style.',
      code: `.palette {
  position: absolute;
  top: 52px;
  left: 50%;
  width: min(480px, 92%);
  translate: -50% 0;
  border-radius: 16px;
  background: var(--popover);
  box-shadow: var(--shadow-dialog);
  animation: palette-in ${duration}ms cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes palette-in {
  from { opacity: 0; transform: scale(0.97); }
}
@keyframes palette-fade {
  from { opacity: 0; }
}
[role='option'][aria-selected='true'] { background: var(--chip-on); }
mark { background: transparent; font-weight: 600; text-decoration: underline; }

@media (prefers-reduced-motion: reduce) {
  .palette { animation: palette-fade 120ms linear; }
}`,
    },
  ]
}

function prompt(config: CommandPaletteConfig) {
  return `Implement a command palette (Cmd/Ctrl+K) for an application.

Opening: a keyboard shortcut (Cmd+K on macOS, Ctrl+K elsewhere) and a visible "Search or run a command" button open an overlay with a text field. Handle the shortcut, call preventDefault, remember the previously focused element and return focus to it on close. The overlay has a dim scrim, appears with a ${config.duration} ms scale (0.97 to 1) and fade, and closes on Escape or a click on the scrim.

Semantics: the field is role="combobox" with aria-expanded, aria-controls and aria-activedescendant; results are role="listbox" with role="group" sections (labelled by their heading) and role="option" rows with aria-selected. Keep DOM focus in the input. Announce the number of results, or "No matching commands", in a polite live region. Show a clear empty state.

Search: fuzzy subsequence matching over command titles (and hidden keywords such as "dark" or "appearance"), ranking exact substrings and word-start matches first, and highlight the matched characters (weight and underline, not only colour). With an empty query show Recent (last used commands), then Actions, then Navigation. Each result has an icon and, where one exists, its keyboard shortcut as key caps.

Keyboard: ArrowDown/ArrowUp change the active option with wrap-around, Enter runs it, Escape closes, Tab does not leave the field. Commands like "Change status…" open a nested page (a chip with the page name appears in the field and the list shows the sub-options); Backspace on an empty field goes back one page.

Effects: running a command must change something visible in the application behind the palette, for example switching the view, toggling the application's own light/dark class (never the page theme) or updating a status pill, and report it in a status line.

Motion: transform and opacity only; under prefers-reduced-motion use a short fade without scaling. Scroll the result list itself to keep the active option visible. Use the design tokens of the application.

Result: a fast, keyboard-first palette that always has a visible, labelled alternative path to every command.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<CommandPaletteConfig>)
