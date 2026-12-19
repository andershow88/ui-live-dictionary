import { definePattern } from '@/registry/types'

export type ComboboxConfig = {
  matchMode: string
  highlightMatches: boolean
  wrap: boolean
  openOnFocus: boolean
  maxVisible: number
}

export const defaults: ComboboxConfig = {
  matchMode: 'contains',
  highlightMatches: true,
  wrap: true,
  openOnFocus: false,
  maxVisible: 6,
}

export default definePattern<ComboboxConfig>({
  id: 'combobox',
  slug: 'combobox',
  number: 42,
  name: 'Combobox',
  nameStatus: 'established',
  aliases: ['Autocomplete Input', 'Searchable Select', 'Typeahead Select', 'Filterable Dropdown'],
  shortDescription: 'A text field with a filterable popup list: type to narrow, arrow keys to move, Enter to choose.',
  description:
    'An input with role="combobox" controls a popup listbox. Typing filters the options and highlights the matching characters, arrow keys move an active option while focus stays in the input, Enter commits it, and Escape closes the list (a second Escape clears the field). Groups, a “No matches” state and a check mark on the current value complete the pattern.',
  categories: ['forms-input', 'buttons-controls'],
  tags: ['combobox', 'autocomplete', 'typeahead', 'listbox', 'filter', 'select', 'aria-activedescendant', 'keyboard', 'search'],
  searchKeywords: [
    'autocomplete input',
    'searchable dropdown',
    'type to filter select',
    'dropdown with search',
    'select with typing',
    'typeahead field',
    'filter options while typing',
    'autosuggest',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['input', 'keyboard', 'selection', 'focus'],
    motion: ['opacity', 'translation'],
    platforms: ['desktop', 'keyboard', 'pointer', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'Filtering a few dozen strings per keystroke is trivial and the popup animates opacity and transform only. Lists with thousands of entries need debounced or off-thread filtering and a virtualised list.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Typing in the field, or ArrowDown / ArrowUp to open and move through the options',
  difficulty: 'advanced',
  techniques: ['Active-descendant focus management', 'Live filtering with match highlighting', 'Grouped listbox', 'Polite live region', 'Empty state'],
  cssProperties: ['opacity', 'transform', 'max-height', 'overflow-y'],
  jsApis: ['aria-activedescendant', 'aria-expanded', 'aria-controls', 'aria-autocomplete', 'KeyboardEvent.key'],
  parameters: [
    {
      key: 'matchMode',
      label: 'Match mode',
      type: 'segmented',
      options: [
        { value: 'contains', label: 'Contains' },
        { value: 'starts-with', label: 'Starts with' },
      ],
      urlKey: 'match',
      description: 'Whether the query may match anywhere in the name or only at its start.',
    },
    { key: 'highlightMatches', label: 'Highlight matches', type: 'boolean', urlKey: 'mark', description: 'Emphasises the characters that matched the query.' },
    { key: 'wrap', label: 'Wrap navigation', type: 'boolean', urlKey: 'wrap', description: 'ArrowDown on the last option moves to the first, and the reverse.' },
    { key: 'openOnFocus', label: 'Open on focus', type: 'boolean', urlKey: 'focus', description: 'Opens the list as soon as the field receives focus instead of on click or typing.' },
    { key: 'maxVisible', label: 'Visible rows', type: 'number', min: 3, max: 8, step: 1, unit: 'items', urlKey: 'rows', description: 'How many rows the list shows before it scrolls.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: 'Substring matching with highlighting.', values: { ...defaults } },
    { id: 'strict', name: 'Strict prefix', description: 'Only names that start with the query match.', values: { matchMode: 'starts-with', wrap: false, maxVisible: 5 } },
    { id: 'compact', name: 'Compact', description: 'A short list that opens as soon as the field is focused.', values: { openOnFocus: true, maxVisible: 4 } },
    { id: 'plain', name: 'Plain', description: 'No highlight, no wrapping.', values: { highlightMatches: false, wrap: false } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: true,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Native select',
    enhancedLabel: 'Combobox',
    description: 'A native select lists every time zone unfiltered, so users scroll and scan; the combobox narrows the list as they type.',
  },
  instruction: 'Click the field and type a city, then use the arrow keys and Enter.',
  relatedPatterns: [
    { slug: 'expandable-search', reason: 'Uses the same combobox semantics (aria-activedescendant, live results) for a search field.' },
    { slug: 'dropdown-menu', reason: 'Another popup that keeps an active item and follows APG keyboard handling.' },
    { slug: 'mention-autocomplete', reason: 'Suggestion list triggered by typing inside a text composer.' },
    { slug: 'slash-command-menu', reason: 'A filterable listbox opened by a typed trigger character.' },
    { slug: 'command-palette', reason: 'The same filtering list with arrow-key navigation, opened from anywhere by a shortcut inside a dialog.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
