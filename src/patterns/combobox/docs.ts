import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ComboboxConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A combobox is a text input paired with a popup list of suggestions. The user can type to narrow a long list, or open the list and pick from it. The WAI-ARIA Authoring Practices describe several variants; this demo follows the “list autocomplete” variant, where typing filters the popup and the user chooses an option explicitly.',
    howItWorks:
      'The input carries role="combobox" with aria-expanded, aria-controls (the listbox) and aria-autocomplete="list". Browser focus never leaves the input: the “active” option is tracked in state and exposed through aria-activedescendant, so screen readers announce it while typing continues to work. Typing filters the options and highlights the matched characters. ArrowDown and ArrowUp move the active option, Enter commits it, Escape closes the popup and a second Escape clears the field. When nothing matches, an explicit empty state replaces the list.',
    trigger: 'Focusing or clicking the field, typing, or pressing ArrowDown or ArrowUp.',
    whyUseful:
      'A native select with dozens of entries forces scanning and scrolling. A combobox lets people who know the answer type three letters, while the open list still supports browsing for those who do not.',
    userExperience:
      'The list narrows with every keystroke, the matching letters are emphasised, and the keyboard never has to leave the field. The chosen value is shown with a check mark when the list is reopened.',
    commonlyUsed: ['Time zone, country and language pickers', 'Assignee and owner fields', 'Address and city fields with suggestions', 'Command and tag inputs'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translateY() on the popup (optional)', 'transform: rotate() on the chevron (optional)'],
    implementationTechniques: [
      'role="combobox" on the input, role="listbox" on the popup, role="option" on each row',
      'aria-activedescendant to expose the active option while DOM focus stays in the input',
      'Filtering by substring (or prefix) with a highlighted match range',
      'role="group" with a label for grouped options',
      'A polite live region that announces the result count and the committed value',
      'Preventing mousedown on the popup so clicking an option never blurs the input',
    ],
    suggestedTiming: 'The popup should appear instantly or within roughly 150 ms; filtering must keep up with typing, so filter synchronously for lists of this size.',
    suggestedEasing: 'A short ease-out for the popup fade and slide; no easing at all is also fine.',
    performance: [
      'Filtering a few hundred strings per keystroke is cheap. For thousands of options, debounce or move filtering to a worker and virtualise the list.',
      'Scroll the list container yourself to keep the active option visible instead of scrolling the page.',
      'Animate only opacity and transform on the popup.',
    ],
    accessibility: [
      'Follow the APG combobox keyboard model: ArrowDown and ArrowUp move the active option, Enter selects, Escape closes, and a second Escape clears.',
      'Keep real focus in the input and use aria-activedescendant; do not move focus into the options.',
      'Provide a visible label; do not rely on the placeholder as the only label.',
      'Announce the number of results and the empty state in a polite live region.',
      'Do not rely on colour alone: the selected option carries a check mark and hidden text, the active option a background and aria-selected.',
    ],
    compatibility: [
      'aria-activedescendant is supported in current browsers and assistive technologies, but behaviour differs slightly between screen readers; test with the ones your users rely on.',
      'The HTML <datalist> element offers a native, simpler form of autocomplete, with far less control over styling, grouping and empty states.',
    ],
  },
  bestPractices: {
    whenToUse: ['The list is long (roughly more than 15 options) and users often know what they want', 'Options have meaningful names that people can type', 'The value must come from a fixed set'],
    whenNotToUse: ['Five or fewer options — a native select or radio group is simpler', 'Free-text entry where suggestions are optional (use plain autocomplete suggestions instead)', 'When options cannot be typed or recognised by name'],
    recommendedBehavior: [
      'Highlight the matched characters so users see why an option appears',
      'Group related options and hide groups with no matches',
      'Show an explicit “No matches” state with a hint',
      'Revert the text to the last committed value when the field loses focus without a choice',
      'Show the current value inside the list again with a check mark',
    ],
    commonMistakes: [
      'Moving DOM focus into the list so typing stops working',
      'Using aria-selected for the committed value instead of the active option (APG uses it for the active option)',
      'Closing the popup on input blur caused by a mouse press on an option',
      'Forgetting the empty state, so the popup simply disappears',
      'Announcing every keystroke instead of the result count',
    ],
    mobile: ['Make rows at least 44 px tall on touch devices and keep the popup above the on-screen keyboard.', 'On small screens a full-screen search list or a native select can be a better fit.'],
    reducedMotion: 'The popup appears with a short opacity change and no slide, and the chevron does not rotate. Every state is also conveyed through text, colour and the check mark, never through motion alone.',
  },
  useCases: [
    { context: 'Meeting scheduling', example: 'Choosing a time zone from a grouped list of cities.' },
    { context: 'Project management', example: 'Assigning an issue to a teammate by typing a few letters of their name.' },
    { context: 'Checkout and onboarding forms', example: 'Selecting a country or a language.' },
  ],
  interpretationNote:
    '“Combobox” is the ARIA role name. In everyday speech the same control is called autocomplete, typeahead or searchable select. This demo shows the editable combobox with list autocomplete; a select-only combobox (no typing) is a related but different variant.',
  references: [
    { title: 'Combobox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/', source: 'WAI-ARIA APG' },
    { title: 'Listbox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/listbox/', source: 'WAI-ARIA APG' },
    { title: 'aria-activedescendant', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

function implementation(config: ComboboxConfig): ImplementationExample[] {
  const { maxVisible, highlightMatches, matchMode, wrap, openOnFocus } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A list-autocomplete combobox. Real focus stays in the input; the active option is exposed through aria-activedescendant.',
      code: `import { useId, useMemo, useState } from 'react'

type Option = { id: string; label: string }

const MAX_VISIBLE = ${maxVisible}      // rows before the list scrolls
const WRAP = ${wrap}             // ArrowDown on the last option goes to the first
const OPEN_ON_FOCUS = ${openOnFocus}
const MATCH = '${matchMode}'  // 'contains' | 'starts-with'

export function Combobox({ options, label }: { options: Option[]; label: string }) {
  const uid = useId()
  const [text, setText] = useState('')
  const [dirty, setDirty] = useState(false)       // true once the user edited the text
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<number>(-1)
  const [value, setValue] = useState<Option | null>(null)

  const results = useMemo(() => {
    const q = text.trim().toLowerCase()
    if (!dirty || !q) return options
    return options.filter((o) => {
      const i = o.label.toLowerCase().indexOf(q)
      return MATCH === 'starts-with' ? i === 0 : i !== -1
    })
  }, [options, text, dirty])

  const commit = (option: Option) => {
    setValue(option); setText(option.label); setDirty(false); setOpen(false); setActive(-1)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!results.length) return
      const delta = e.key === 'ArrowDown' ? 1 : -1
      setOpen(true)
      setActive((i) => {
        if (i === -1) return delta === 1 ? 0 : results.length - 1
        const next = i + delta
        return WRAP ? (next + results.length) % results.length : Math.min(results.length - 1, Math.max(0, next))
      })
    } else if (e.key === 'Enter' && open && active >= 0) {
      e.preventDefault()
      commit(results[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      if (open) { setOpen(false); setActive(-1) }
      else { setText(''); setDirty(false); setValue(null) }   // second Escape clears
    }
  }

  const listId = \`\${uid}-list\`
  return (
    <div className="combobox">
      <label htmlFor={\`\${uid}-input\`}>{label}</label>
      <input
        id={\`\${uid}-input\`}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? \`\${uid}-opt-\${results[active].id}\` : undefined}
        autoComplete="off"
        value={text}
        onChange={(e) => { setText(e.target.value); setDirty(true); setActive(-1); setOpen(true) }}
        onFocus={() => OPEN_ON_FOCUS && setOpen(true)}
        onBlur={() => { setOpen(false); setActive(-1); setDirty(false); setText(value?.label ?? '') }}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label={label} hidden={!open || results.length === 0}
          style={{ maxHeight: MAX_VISIBLE * 36, overflowY: 'auto' }}
          onMouseDown={(e) => e.preventDefault() /* keep focus in the input */}>
        {results.map((o, i) => (
          <li key={o.id} id={\`\${uid}-opt-\${o.id}\`} role="option" aria-selected={i === active}
              onClick={() => commit(o)}>
            ${highlightMatches ? '{/* wrap the matched characters in <mark> */}' : ''}{o.label}
            {value?.id === o.id && <span className="sr-only"> (current selection)</span>}
          </li>
        ))}
      </ul>
      {open && results.length === 0 && <p>No matches</p>}
      <div className="sr-only" role="status" aria-live="polite">
        {open ? (results.length ? \`\${results.length} options available\` : 'No matches') : ''}
      </div>
    </div>
  )
}`,
      notes: ['For large lists, virtualise the options and keep the active option visible by adjusting the list container’s scrollTop.', 'Group options with role="group" and aria-labelledby when the data has categories.'],
    },
    {
      id: 'html',
      label: 'HTML structure',
      language: 'html',
      explanation: 'The ARIA structure of the expanded state, for reference when building the control in any framework.',
      code: `<label for="tz">Time zone</label>
<input id="tz" type="text" role="combobox" autocomplete="off"
       aria-expanded="true" aria-controls="tz-list"
       aria-autocomplete="list" aria-activedescendant="tz-tokyo" />

<ul id="tz-list" role="listbox" aria-label="Time zones">
  <li role="group" aria-labelledby="tz-asia">
    <span id="tz-asia" role="presentation">Asia &amp; Pacific</span>
    <ul role="none">
      <li id="tz-tokyo" role="option" aria-selected="true">Tokyo</li>
    </ul>
  </li>
</ul>

<div role="status" aria-live="polite" class="sr-only">2 time zones available</div>`,
    },
  ]
}

function prompt(config: ComboboxConfig): string {
  return `Implement an editable combobox with list autocomplete (WAI-ARIA Authoring Practices combobox pattern) for choosing a time zone from about twenty grouped options.

Structure: a visible <label>, an <input role="combobox" aria-autocomplete="list" aria-expanded aria-controls aria-activedescendant> and a popup <div role="listbox"> with role="group" sections and role="option" rows. Generate every id with a unique-id helper. DOM focus always stays in the input.

Behaviour:
- Typing filters the options by ${config.matchMode === 'starts-with' ? 'label prefix' : 'a case-insensitive substring of the label or its keywords'} and highlights the matched characters${config.highlightMatches ? '' : ' (highlighting is turned off in this configuration)'}. Groups with no matches are hidden.
- ArrowDown and ArrowUp open the popup and move the active option${config.wrap ? ', wrapping at both ends' : ', stopping at both ends'}. The active option is exposed with aria-activedescendant and aria-selected, scrolled into view inside the list container (never the page).
- Enter commits the active option: the text becomes its label, the popup closes, and the chosen option shows a check mark and visually hidden “current selection” text when the list reopens.
- Escape closes the popup; pressing Escape again clears the field and the value.
- Blur without a choice restores the last committed label. Mouse presses on the popup must not blur the input.
- The popup shows at most ${config.maxVisible} rows and then scrolls. ${config.openOnFocus ? 'It opens when the field receives focus.' : 'It opens on click, typing or ArrowDown, not on focus alone.'}
- When nothing matches, show an explicit “No matches” state instead of an empty popup.
- Announce the result count (“3 time zones available”, “No matches”) and the committed value in a polite live region.

Visual design: a 40 px field with a thin border and a visible focus ring, a popup with a soft shadow and rounded corners, 36 px rows, muted group headings in small uppercase, and the UTC offset right-aligned in muted text. Fade the popup in over 140 ms; with prefers-reduced-motion use opacity only.

Use design tokens for colours, ensure text contrast of at least 4.5:1, and give every interactive element a visible focus indicator.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ComboboxConfig>)
