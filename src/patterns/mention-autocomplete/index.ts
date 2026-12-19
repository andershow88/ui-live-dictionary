import { definePattern } from '@/registry/types'

export type MentionAutocompleteConfig = {
  maxResults: number
  trailingSpace: boolean
  highlightMatches: boolean
}

export const defaults: MentionAutocompleteConfig = {
  maxResults: 6,
  trailingSpace: true,
  highlightMatches: true,
}

export default definePattern<MentionAutocompleteConfig>({
  id: 'mention-autocomplete',
  slug: 'mention-autocomplete',
  number: 50,
  name: 'Mention Autocomplete',
  nameStatus: 'common',
  aliases: ['@Mentions', 'At Mention Suggestions', 'User Mention Picker', 'Tag a Teammate'],
  shortDescription: 'Type “@” in a composer to get a list of teammates and insert an atomic mention token.',
  description:
    'Typing “@” and a few letters lists matching teammates under the line being typed, with initials avatars and roles. Arrow keys and Enter or Tab insert a mention that behaves as one unit: Backspace removes the whole token. The list closes on Escape or a space with no match, and the result count is announced politely.',
  categories: ['forms-input', 'collaboration'],
  tags: ['mention', 'autocomplete', 'at sign', 'comment composer', 'token', 'listbox', 'teammates', 'keyboard', 'caret'],
  searchKeywords: [
    'at mention autocomplete',
    'tag a user in a comment',
    'type @ to mention someone',
    'mention people in text',
    'user suggestions while typing',
    'atomic token in text input',
    'comment box mentions',
    'chat mention picker',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['keyboard', 'input', 'selection'],
    motion: ['opacity'],
    platforms: ['desktop', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'Matching a short list per keystroke is trivial. The caret anchor is measured once per change from a mirror element, and the list animates opacity only.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Typing “@” at the start of a word, then letters, arrow keys and Enter or Tab',
  difficulty: 'advanced',
  techniques: ['Trigger detection from the caret', 'Word-prefix matching', 'Mention ranges mapped through edits', 'Atomic delete and caret skipping', 'Mirror element for caret anchoring', 'Active-descendant listbox'],
  cssProperties: ['opacity', 'box-shadow', 'white-space', 'overflow'],
  jsApis: ['selectionStart / setSelectionRange()', 'aria-activedescendant', 'KeyboardEvent.key', 'input event', 'role="listbox"'],
  parameters: [
    { key: 'maxResults', label: 'Max suggestions', type: 'number', min: 3, max: 8, step: 1, unit: 'items', urlKey: 'max', description: 'How many teammates the list shows at most.' },
    { key: 'trailingSpace', label: 'Trailing space', type: 'boolean', urlKey: 'space', description: 'Adds a space after an inserted mention so typing can continue immediately.' },
    { key: 'highlightMatches', label: 'Highlight matches', type: 'boolean', urlKey: 'mark', description: 'Emphasises the matched prefix of each name in the list.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'short', name: 'Short list', description: 'Three suggestions at most.', values: { maxResults: 3 } },
    { id: 'plain', name: 'Plain', description: 'No highlight and no trailing space.', values: { highlightMatches: false, trailingSpace: false } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: true,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Plain @name text',
    enhancedLabel: 'Mention autocomplete',
    description: 'In plain text nothing confirms the person exists or will be notified; the autocomplete inserts a verified token.',
  },
  instruction: 'Click the comment box and type “@” followed by a few letters of a name.',
  relatedPatterns: [
    { slug: 'slash-command-menu', reason: 'The same typed-trigger and listbox technique, triggered by “/”.' },
    { slug: 'combobox', reason: 'The underlying keyboard and ARIA model of a filtered popup list.' },
    { slug: 'avatar-stack', reason: 'Another way people are represented compactly in collaboration UIs.' },
    { slug: 'expandable-search', reason: 'Live-filtered results with highlighted matches and a polite result count.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
