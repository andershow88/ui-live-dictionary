import { definePattern } from '@/registry/types'

export type TagInputConfig = {
  maxTags: number
  addOnBlur: boolean
  confirmBackspace: boolean
}

export const defaults: TagInputConfig = { maxTags: 8, addOnBlur: true, confirmBackspace: true }

export default definePattern<TagInputConfig>({
  id: 'tag-input',
  slug: 'tag-input',
  number: 43,
  name: 'Tag Input',
  nameStatus: 'common',
  aliases: ['Token Field', 'Chips Input', 'Multi-Value Input', 'Tags Field', 'Label Input'],
  shortDescription: 'A text field that turns typed values into removable chips with keyboard and paste support.',
  description:
    'Typing a value and pressing Enter or comma turns it into a chip. Backspace on an empty field first highlights the last chip and a second press removes it; duplicates are rejected by highlighting the existing chip, and pasting a list creates several chips at once. Every chip has a labelled remove button and changes are announced politely.',
  categories: ['forms-input', 'microinteractions'],
  tags: ['tags', 'chips', 'token', 'labels', 'recipients', 'multi-value', 'backspace', 'paste', 'duplicates'],
  searchKeywords: ['chips input field', 'enter creates tag', 'comma separated tags', 'add labels to issue', 'email recipients chips', 'remove tag with backspace'],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'microinteraction'],
    triggers: ['keyboard', 'input', 'focus'],
    motion: ['scale', 'opacity'],
    platforms: ['cross-platform', 'keyboard', 'pointer'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'A few small elements change per action; chips animate transform and opacity once when they appear.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Enter or comma after typing; Backspace in an empty field; pasting a list',
  difficulty: 'intermediate',
  techniques: ['Chips rendered next to a single real input', 'Two-step Backspace removal', 'Duplicate detection with highlight', 'Paste splitting', 'Polite live region'],
  cssProperties: ['transform', 'opacity', 'box-shadow', 'flex-wrap'],
  jsApis: ['keydown event', 'ClipboardEvent.clipboardData', 'aria-live', 'HTMLElement.focus()'],
  parameters: [
    { key: 'maxTags', label: 'Maximum Labels', type: 'number', min: 3, max: 12, step: 1, unit: 'items', urlKey: 'max', description: 'How many chips can be added before the field refuses more.' },
    { key: 'addOnBlur', label: 'Add on Blur', type: 'boolean', urlKey: 'blur', description: 'Turns pending text into a chip when the field loses focus.' },
    { key: 'confirmBackspace', label: 'Confirm Backspace', type: 'boolean', urlKey: 'confirm', description: 'The first Backspace only highlights the last chip; the second removes it.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'direct', name: 'Direct Delete', values: { confirmBackspace: false } },
    { id: 'tight', name: 'Tight Limit', values: { maxTags: 5 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Comma-separated text',
    enhancedLabel: 'Chips',
    description: 'The baseline is a plain text field where labels are typed with commas. Nothing is validated, duplicates slip in, and individual labels cannot be removed with a control.',
  },
  instruction: 'Type a label and press Enter or comma; press Backspace twice in the empty field to remove the last chip.',
  relatedPatterns: [
    { slug: 'inline-validation', reason: 'Rejecting duplicates is a small form of inline validation with a clear message.' },
    { slug: 'list-item-removal', reason: 'Removing a chip is the same kind of item removal, at chip scale.' },
    { slug: 'expandable-search', reason: 'Another text-entry control that owns its keyboard behaviour and focus.' },
    { slug: 'inline-editing', reason: 'Both let people change values in place without leaving the screen.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
