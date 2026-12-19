import { definePattern } from '@/registry/types'

export type InlineEditingConfig = {
  saveOnBlur: boolean
  pencilAlways: boolean
  savedDuration: number
}

export const defaults: InlineEditingConfig = { saveOnBlur: true, pencilAlways: false, savedDuration: 1800 }

export default definePattern<InlineEditingConfig>({
  id: 'inline-editing',
  slug: 'inline-editing',
  number: 44,
  name: 'Inline Editing',
  nameStatus: 'common',
  aliases: ['Click to Edit', 'Edit in Place', 'In-Place Editing', 'Inline Edit Field', 'Editable Text Field'],
  shortDescription: 'A value turns into an input in place; Enter saves, Escape cancels and focus returns to the value.',
  description:
    'A displayed value is a button that swaps into an input of the same size, with a pencil affordance on hover and focus. Enter or blur saves with a brief confirmation, Escape restores the previous value, invalid input is explained inline, and focus returns to the value button afterwards.',
  categories: ['forms-input', 'data-display'],
  tags: ['edit in place', 'click to edit', 'inline edit', 'input', 'save', 'cancel', 'validation', 'focus return', 'details card'],
  searchKeywords: ['click text to edit', 'edit in place field', 'rename inline', 'pencil icon on hover edit', 'enter to save escape to cancel', 'editable details card'],
  classification: {
    types: ['interaction-pattern', 'component-pattern', 'microinteraction'],
    triggers: ['click', 'hover', 'focus', 'keyboard'],
    motion: ['opacity'],
    platforms: ['cross-platform', 'keyboard', 'pointer', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'One value at a time swaps between a button and an input of identical dimensions, so no layout is recalculated for neighbours.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Activating a value; Enter, Escape or blur while editing',
  difficulty: 'intermediate',
  techniques: ['Button-to-input swap with identical box size', 'Focus management on enter and exit', 'Enter / Escape / blur semantics', 'Inline validation', 'State-driven hover affordance'],
  cssProperties: ['opacity', 'box-shadow', 'width', 'margin'],
  jsApis: ['HTMLElement.focus()', 'HTMLInputElement.select()', 'keydown event', 'blur event', 'aria-live'],
  parameters: [
    { key: 'saveOnBlur', label: 'Save on Blur', type: 'boolean', urlKey: 'blur', description: 'Clicking away saves a valid value; turned off, clicking away cancels the edit.' },
    { key: 'pencilAlways', label: 'Pencil Always Visible', type: 'boolean', urlKey: 'pencil', description: 'Shows the edit affordance at rest instead of only on hover and focus.' },
    { key: 'savedDuration', label: 'Saved Confirmation', type: 'number', min: 800, max: 3000, step: 100, unit: 'ms', urlKey: 'saved', description: 'How long the “Saved” confirmation stays visible.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'discoverable', name: 'Discoverable', values: { pencilAlways: true } },
    { id: 'explicit', name: 'Explicit Save', values: { saveOnBlur: false, savedDuration: 2400 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Edit mode',
    enhancedLabel: 'Inline editing',
    description: 'The baseline switches the whole card into an edit mode with Save and Cancel, so every field changes at once and the layout shifts. Inline editing changes only the value you select.',
  },
  instruction: 'Click the title, clear it and press Enter to see the error; then type a new title and press Enter.',
  relatedPatterns: [
    { slug: 'inline-validation', reason: 'Edits are validated in place and errors explained next to the value.' },
    { slug: 'autosave-status', reason: 'Saved values often feed an autosave status that reports success or failure.' },
    { slug: 'tag-input', reason: 'Another way of editing values in place with keyboard-first behaviour.' },
    { slug: 'icon-crossfade', reason: 'The pencil affordance fades in and out with state, like a crossfaded icon.' },
    { slug: 'confirmation-pulse', reason: 'A brief confirmation after saving works like a short pulse of feedback.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
