import { definePattern } from '@/registry/types'

export type GhostTextConfig = {
  pauseDelay: number
  wordAccept: boolean
  showHint: boolean
}

export const defaults: GhostTextConfig = {
  pauseDelay: 500,
  wordAccept: true,
  showHint: true,
}

export default definePattern<GhostTextConfig>({
  id: 'ghost-text',
  slug: 'ghost-text',
  number: 80,
  name: 'Inline Completion',
  nameStatus: 'common',
  aliases: ['Ghost Text', 'Inline Suggestion', 'Inline Autocomplete', 'Tab to Accept Suggestion', 'AI Autocomplete'],
  shortDescription: 'A muted suggestion follows the caret; Tab accepts it, Ctrl/⌘+→ takes a word and Escape dismisses it.',
  description:
    'After a short pause in typing, a faint continuation of the text appears directly after the caret. Tab accepts all of it, a modified arrow key accepts the next word, Escape dismisses it, and typing consumes or discards it. Tab only accepts while a suggestion is visible, so it never traps keyboard focus.',
  categories: ['ai-interfaces', 'forms-input'],
  tags: ['ghost text', 'autocomplete', 'suggestion', 'keyboard', 'editor', 'tab', 'completion', 'debounce'],
  searchKeywords: [
    'grey text after cursor',
    'press tab to accept suggestion',
    'copilot style suggestion',
    'autocomplete while typing',
    'suggestion appears after caret',
    'accept next word shortcut',
    'predictive text in textarea',
  ],
  classification: {
    types: ['interaction-pattern', 'component-pattern'],
    triggers: ['keyboard', 'input'],
    motion: ['opacity'],
    platforms: ['desktop', 'keyboard'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Only a small mirror element re-renders. Debounce and cancel completion requests so they are not sent for every keystroke.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'A pause in typing; accepted with Tab or Ctrl/⌘ + →',
  difficulty: 'advanced',
  techniques: ['Textarea with mirror layer', 'Debounced requests', 'Key handling with conditional preventDefault', 'Prefix matching of typed input', 'Hint referenced by aria-describedby'],
  cssProperties: ['white-space: pre-wrap', 'overflow-wrap', 'color', 'caret-color'],
  jsApis: ['KeyboardEvent.key', 'aria-describedby', 'aria-autocomplete', 'AbortController', 'HTMLTextAreaElement.setSelectionRange()'],
  parameters: [
    { key: 'pauseDelay', label: 'Pause Before Suggesting', type: 'number', min: 200, max: 1500, step: 50, unit: 'ms', urlKey: 'pause', description: 'How long typing must pause before a suggestion appears.' },
    { key: 'wordAccept', label: 'Word-by-Word Accept', type: 'boolean', urlKey: 'word', description: 'Lets Ctrl or ⌘ + → accept only the next word.' },
    { key: 'showHint', label: 'Visible Hint', type: 'boolean', urlKey: 'hint', description: 'Shows the accept keys while a suggestion is visible (it stays available to screen readers either way).' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'eager', name: 'Eager', description: 'Suggests after a very short pause.', values: { pauseDelay: 250, wordAccept: true, showHint: true } },
    { id: 'calm', name: 'Calm', description: 'Waits for a longer pause and keeps the hint quiet.', values: { pauseDelay: 1000, wordAccept: false, showHint: false } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Separate panel',
    enhancedLabel: 'Inline completion',
    description: 'In the baseline the suggestion sits in a panel and has to be clicked. Inline completion keeps it at the caret and accepts it with one key.',
  },
  instruction: 'Click the message, type, and pause. Press Tab to accept, Ctrl or ⌘ + → for the next word, Escape to dismiss.',
  relatedPatterns: [
    { slug: 'expandable-search', reason: 'Another text-entry component where suggestions help, shown as a list instead of inline.' },
    { slug: 'staged-focus', reason: 'Both depend on predictable keyboard focus; Tab must keep working when no suggestion is visible.' },
    { slug: 'streaming-response', reason: 'Generated text arriving over time, here as a full answer rather than a suggestion at the caret.' },
    { slug: 'ai-diff-review', reason: 'The next step after a suggestion: reviewing and accepting generated edits.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
