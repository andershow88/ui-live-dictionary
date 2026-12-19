import { definePattern } from '@/registry/types'

export type AiDiffReviewConfig = {
  thinkTime: number
}

export const defaults: AiDiffReviewConfig = {
  thinkTime: 800,
}

export default definePattern<AiDiffReviewConfig>({
  id: 'ai-diff-review',
  slug: 'ai-diff-review',
  number: 81,
  name: 'AI Edit Review',
  nameStatus: 'descriptive',
  aliases: ['Suggested Edits', 'Inline Diff Review', 'Accept or Reject Changes', 'Tracked Changes Review'],
  shortDescription: 'AI edits appear as an inline diff; accept or reject each change, then the text settles into clean prose.',
  description:
    'Instead of silently replacing a paragraph, the assistant proposes edits that are shown inline as removed and inserted text. The writer steps through the changes with buttons or the keyboard, accepts or rejects each one or all at once, and can undo the result. Marks never rely on colour alone.',
  categories: ['ai-interfaces', 'data-display'],
  tags: ['diff', 'ai', 'review', 'accept', 'reject', 'suggestions', 'undo', 'ins', 'del', 'writing assistant'],
  searchKeywords: [
    'accept or reject ai suggestions',
    'improve writing diff',
    'show what ai changed',
    'strikethrough and inserted text',
    'review changes one by one',
    'inline redline',
    'undo ai rewrite',
  ],
  classification: {
    types: ['interaction-pattern', 'component-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['color-transition', 'opacity'],
    platforms: ['cross-platform', 'keyboard'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Only a paragraph of spans changes per decision. Diff long documents per paragraph or in a worker.',
  },
  interactionLabel: 'State Transition',
  trigger: 'An assistant proposes edits to existing text',
  difficulty: 'advanced',
  techniques: ['Segment model with per-change decisions', 'Word-level diff', 'del/ins markup with sr-only labels', 'Roving active change', 'Reversible apply with undo'],
  cssProperties: ['text-decoration', 'background-color', 'box-shadow', 'transition'],
  jsApis: ['KeyboardEvent.key', 'aria-live', 'HTMLElement.focus()', 'color-mix()'],
  parameters: [
    { key: 'thinkTime', label: 'Assistant Latency', type: 'number', min: 300, max: 2500, step: 100, unit: 'ms', urlKey: 'think', description: 'How long the “Improving…” state is shown before the edits arrive.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', description: 'A fast assistant.', values: { thinkTime: 400 } },
    { id: 'slow', name: 'Slow', description: 'A slow assistant, with a longer wait.', values: { thinkTime: 1800 } },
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
    baselineLabel: 'Silent replacement',
    enhancedLabel: 'Inline review',
    description: 'In the baseline the paragraph is replaced as a whole: nothing shows what changed and nothing can be undone. Inline review shows every edit and leaves the decision to the writer.',
  },
  instruction: 'Press Improve writing, then step through the changes with the buttons or the arrow keys, Enter and Delete.',
  relatedPatterns: [
    { slug: 'ghost-text', reason: 'Inline suggestion at the caret; AI edit review is the next step for changes to existing text.' },
    { slug: 'streaming-response', reason: 'Another way generated text reaches the user, as a stream instead of a reviewable change set.' },
    { slug: 'list-item-removal', reason: 'Removed content leaves gracefully and the surrounding layout settles.' },
    { slug: 'toast-stack', reason: 'Undo is often offered through a toast; here it stays inline next to the result.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
