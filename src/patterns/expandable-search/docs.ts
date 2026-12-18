import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ExpandableSearchConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An expandable search field is a compact icon button that grows into a complete search input. It keeps toolbars uncluttered while search is still one click away, and it collapses again once the user is done.',
    howItWorks:
      'The icon button sits in a fixed-size slot. Activating it sets an expanded state: an absolutely positioned field grows from the icon (here by animating its width, leftward), its input fades in, and focus moves into the input. Typing filters a dataset on every change and lists the matches with the matching text highlighted. A clear button resets the query without losing focus. Escape clears a non-empty query, or collapses the field when it is already empty; blur on an empty field collapses it too. Choosing a result collapses the field and returns focus to the icon.',
    trigger: 'Activating the search icon (click, tap, Enter or Space); typing in the field.',
    whyUseful:
      'Search is a frequent but not constant task. A collapsed field saves space for navigation and titles, and the growing motion explains where the input came from.',
    userExperience:
      'The icon opens into a field with the cursor already inside; results update as you type and the field tucks itself away when you are finished.',
    commonlyUsed: ['App toolbars and header bars', 'Table and list headers', 'Mobile top bars', 'Documentation sites'],
  },
  technical: {
    animationProperties: ['width on one absolutely positioned element (no sibling reflow)', 'opacity for the input and results', 'translateY on the results panel'],
    implementationTechniques: [
      'A fixed-size slot reserves the collapsed footprint so toolbar siblings never move',
      'Programmatic focus after the expanded state has rendered (layout effect)',
      'Live filtering on the input event, with every query token matched as a case-insensitive substring',
      'Match highlighting by splitting the name at merged match ranges and wrapping them in <mark>',
      'Combobox semantics: role="combobox" on the input, role="listbox" and role="option" results, aria-activedescendant for the highlighted option',
      'Blur handling that ignores focus moving between controls inside the component; mousedown on the clear button and options is cancelled so the input keeps focus',
      'Alternatives for the expansion itself include clip-path on a full-width field, or a FLIP transform; a width transition is simplest and acceptable when the animated element is small and isolated',
    ],
    suggestedTiming: 'Expand 250–400 ms; collapse the same or slightly faster. Results appear after about 100–150 ms.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1) for the expansion.',
    performance: [
      'Only one small element animates width; the results panel animates opacity and transform.',
      'Filtering a few dozen items per keystroke is trivial. Debounce requests to a server and consider virtualised lists for large result sets.',
      'Avoid re-measuring layout on every keystroke.',
    ],
    accessibility: [
      'The collapsed trigger is a real button with an accessible name and aria-expanded.',
      'When expanded, move focus into the input; when collapsed by Escape or after selecting a result, return focus to the button.',
      'Use the combobox/listbox pattern for results, keep the highlighted option in aria-activedescendant, and announce the number of results with a polite live region.',
      'Highlighting must not be the only information: the text of each result is still complete.',
      'Collapsing on blur must not discard a non-empty query unexpectedly; this demo only collapses empty fields.',
    ],
  },
  bestPractices: {
    whenToUse: ['Toolbars with limited space where search is secondary', 'Mobile or compact headers', 'Pages where search is used occasionally'],
    whenNotToUse: ['Applications where search is the primary task — keep a persistent field', 'Sites with many first-time visitors who might not recognise an icon-only control', 'Contexts requiring advanced filters that need more room'],
    recommendedBehavior: ['Focus the input immediately on expand', 'Show recent or suggested items for an empty query', 'Make the empty state and no-result state explicit', 'Allow Escape to step back: first clear, then collapse', 'Keep the icon in the same position when expanded'],
    commonMistakes: ['Expanding without moving focus, so the user has to click again', 'Collapsing while the user is typing or while a result is being clicked (mousedown blur)', 'Reflowing neighbouring toolbar items during the animation', 'Hiding the label from assistive technology', 'Doing an unthrottled network request on every keystroke'],
    mobile: ['Give the icon a touch target of at least about 44 × 44 px (hit area, not necessarily the visual size). On narrow screens consider expanding to the full toolbar width and show results in a full-screen view.'],
    reducedMotion: 'With reduced motion, swap the icon for the field without the width animation; all behaviour stays identical.',
  },
  useCases: [
    { context: 'File and document apps', example: 'A toolbar search that finds files by name, as in this demonstration.' },
    { context: 'Admin dashboards', example: 'A table header that expands a search field over its title area.' },
    { context: 'Mobile apps and PWAs', example: 'A top bar whose search icon expands to fill the bar.' },
  ],
  interpretationNote:
    '“Search expand” is an informal name. It is interpreted here as an icon button that expands into a fully functional search field, because the specification asks for focus management, typing, clearing, results and collapse behaviour. Related terms are “expanding search bar” and “collapsible search”.',
  references: [
    { title: 'Combobox Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/', source: 'WAI-ARIA APG' },
    { title: 'aria-activedescendant', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant', source: 'MDN' },
    { title: 'HTMLElement.focus()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus', source: 'MDN' },
    { title: 'The <mark> element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/mark', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function implementation(config: ExpandableSearchConfig): ImplementationExample[] {
  const { duration, easing, expandedWidth, highlightMatches, collapseOnBlur, maxResults } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'Icon button in a fixed slot, an absolutely positioned field that grows from it, focus management, live filtering and a results list. Styling lives in the CSS tab.',
      code: `import { useEffect, useMemo, useRef, useState } from 'react'

type FileEntry = { name: string; kind: string }
const MAX_RESULTS = ${maxResults}

function search(files: FileEntry[], query: string) {
  const tokens = query.toLowerCase().split(/\\s+/).filter(Boolean)
  if (!tokens.length) return []
  return files.filter((file) => tokens.every((token) => file.name.toLowerCase().includes(token))).slice(0, MAX_RESULTS)
}
${highlightMatches ? `
function Highlight({ text, query }: { text: string; query: string }) {
  const tokens = query.toLowerCase().split(/\\s+/).filter(Boolean)
  if (!tokens.length) return <>{text}</>
  const pattern = new RegExp(\`(\${tokens.map((t) => t.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&')).join('|')})\`, 'ig')
  return <>{text.split(pattern).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>
}
` : ''}
export function ExpandableSearch({ files, onOpen }: { files: FileEntry[]; onOpen: (file: FileEntry) => void }) {
  const [expanded, setExpanded] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const results = useMemo(() => search(files, query), [files, query])

  useEffect(() => {
    if (expanded) inputRef.current?.focus()
  }, [expanded])

  function collapse(returnFocus: boolean) {
    setExpanded(false)
    setQuery('')
    setActive(-1)
    if (returnFocus) buttonRef.current?.focus()
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (results.length ? (i + delta + results.length) % results.length : -1))
    } else if (event.key === 'Enter' && results.length) {
      onOpen(results[Math.max(active, 0)])
      collapse(true)
    } else if (event.key === 'Escape') {
      query ? (setQuery(''), setActive(-1)) : collapse(true)
    }
  }

  return (
    <div className="search-slot">
      <div
        ref={fieldRef}
        className="search-field"
        data-state={expanded ? 'expanded' : 'collapsed'}
        onBlur={(event) => {
          if (fieldRef.current?.contains(event.relatedTarget as Node)) return
          ${collapseOnBlur ? "if (!query) collapse(false)" : '/* keep expanded */'}
        }}
      >
        <input
          ref={inputRef}
          role="combobox"
          aria-label="Search files"
          aria-expanded={expanded && results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={active >= 0 ? \`result-\${active}\` : undefined}
          tabIndex={expanded ? 0 : -1}
          value={query}
          placeholder="Search files"
          onChange={(event) => { setQuery(event.target.value); setActive(-1) }}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button type="button" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQuery(''); inputRef.current?.focus() }}>
            ×
          </button>
        )}
        <button ref={buttonRef} type="button" aria-label="Search" aria-expanded={expanded} onClick={() => (expanded ? inputRef.current?.focus() : setExpanded(true))}>
          🔍
        </button>
      </div>
      {expanded && query && (
        <ul id="search-results" role="listbox" className="search-results">
          {results.length === 0 && <li role="presentation">No results</li>}
          {results.map((file, index) => (
            <li
              key={file.name}
              id={\`result-\${index}\`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { onOpen(file); collapse(true) }}
            >
              ${highlightMatches ? '<Highlight text={file.name} query={query} />' : '{file.name}'}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}`,
      notes: ['Replace the emoji with an icon component and add a polite live region that announces the result count.', 'For server-side search, debounce the query and cancel outdated requests.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The slot keeps the collapsed footprint; the field is anchored to its right edge and grows leftward.',
      code: `.search-slot {
  position: relative;
  width: 36px;
  height: 36px;
}
.search-field {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  align-items: center;
  height: 36px;
  width: 36px;
  overflow: hidden;
  border-radius: 999px;
  background: transparent;
  transition:
    width ${duration}ms ${easing},
    background-color ${Math.round(duration * 0.6)}ms linear,
    box-shadow ${Math.round(duration * 0.6)}ms linear;
}
.search-field[data-state='expanded'] {
  width: ${expandedWidth}px;
  background: var(--muted);
  box-shadow: inset 0 0 0 1px var(--border);
}
.search-field input {
  flex: 1;
  min-width: 0;
  padding-left: 14px;
  border: 0;
  outline: 0;
  background: transparent;
  opacity: 0;
  pointer-events: none;
  transition: opacity ${Math.round(duration * 0.5)}ms linear;
}
.search-field[data-state='expanded'] input {
  opacity: 1;
  pointer-events: auto;
  transition-delay: ${Math.round(duration * 0.35)}ms;
}
.search-field:focus-within { box-shadow: inset 0 0 0 1.5px var(--focus); }
.search-results {
  position: absolute;
  right: 0;
  top: 42px;
  width: ${expandedWidth + 40}px;
  padding: 4px;
  border-radius: 12px;
  background: var(--popover);
  box-shadow: var(--shadow-popover);
}
.search-results [role='option'][aria-selected='true'] { background: var(--muted); }
.search-results mark { background: color-mix(in oklch, var(--accent-blue) 20%, transparent); color: inherit; border-radius: 3px; }

@media (prefers-reduced-motion: reduce) {
  .search-field, .search-field input { transition: none; }
}`,
    },
  ]
}

function prompt(config: ExpandableSearchConfig) {
  return `Implement an expandable search field for a toolbar.

Collapsed: a ${36}px search icon button (aria-label "Open search", aria-expanded="false") inside a fixed-size slot, so neighbouring toolbar items never move. Expanded: an absolutely positioned, pill-shaped field anchored to the slot's right edge grows leftward to ${config.expandedWidth}px over ${config.duration} ms with ${config.easing}; the background and border fade in at the same time and the input fades in slightly later. Only that one element animates width.

Focus and behaviour: expanding moves focus into the input immediately. Typing filters a list of files on every input event (case-insensitive; every word of the query must be contained in the file name; at most ${config.maxResults} results)${config.highlightMatches ? ' and highlights the matching text with <mark>' : ''}. An empty query shows recent files. A clear button appears when the query is not empty; it empties the query and keeps focus in the input (cancel mousedown so the input does not blur). Results use the combobox pattern: role="combobox" input with aria-controls and aria-activedescendant, role="listbox" and role="option" results, a polite live region with the result count, and ArrowUp/ArrowDown to move through results, Enter to open the active (or first) result. Escape clears a non-empty query, and collapses the field and returns focus to the icon when the query is empty. ${config.collapseOnBlur ? 'When focus leaves the field while the query is empty, the field collapses.' : 'The field stays expanded when focus leaves it.'} Choosing a result opens it, collapses the field and returns focus to the icon.

Accessibility and motion: real buttons and input with accessible names; visible focus rings; never remove focus unexpectedly. With prefers-reduced-motion, swap without the width animation.

Result: a compact icon that opens into a polished, fully keyboard-accessible search with live, highlighted results, matching the application's design tokens.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ExpandableSearchConfig>)
