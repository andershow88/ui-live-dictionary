import { definePattern } from '@/registry/types'

export type AutosaveStatusConfig = {
  debounce: number
  saveDuration: number
  retryDelay: number
}

export const defaults: AutosaveStatusConfig = { debounce: 800, saveDuration: 700, retryDelay: 3000 }

export default definePattern<AutosaveStatusConfig>({
  id: 'autosave-status',
  slug: 'autosave-status',
  number: 45,
  name: 'Autosave Status Indicator',
  nameStatus: 'descriptive',
  aliases: ['Autosave Indicator', 'Save Status Indicator', 'Document Saved Status', 'Saving Indicator', 'Offline Changes Indicator'],
  shortDescription: 'A header status that shows saving, saved, failed and offline states for automatically saved edits.',
  description:
    'While someone edits a document, changes are saved automatically after a short pause and a status in the header says what is happening: Saving…, Saved, Couldn’t save with Retry and back-off, or Offline with changes kept on the device. Results are announced politely, but not on every keystroke. The demo simulates connectivity and server errors locally; it never uses the network.',
  categories: ['feedback-status', 'forms-input'],
  tags: ['autosave', 'save status', 'offline', 'retry', 'back-off', 'debounce', 'document editor', 'sync', 'live region'],
  searchKeywords: ['saving indicator document', 'saved just now', 'autosave status text', 'offline changes saved on device', 'retry failed save', 'debounced autosave'],
  classification: {
    types: ['feedback-pattern', 'component-pattern'],
    triggers: ['input', 'state-change', 'automatic'],
    motion: ['opacity'],
    platforms: ['cross-platform', 'keyboard', 'touch'],
    environments: ['react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'Saves are debounced so typing never triggers a request per keystroke; the status text is a single small element and the spinner runs only while saving.',
  },
  interactionLabel: 'Feedback',
  trigger: 'Editing content; connectivity or server state changing',
  difficulty: 'intermediate',
  techniques: ['Debounced saving', 'Status state machine', 'Exponential back-off with manual retry', 'Offline queueing of edits', 'Selective polite announcements'],
  cssProperties: ['opacity'],
  jsApis: ['aria-live', 'navigator.onLine', 'online / offline events', 'AbortController'],
  parameters: [
    { key: 'debounce', label: 'Save Debounce', type: 'number', min: 400, max: 2000, step: 100, unit: 'ms', urlKey: 'debounce', description: 'Pause after the last keystroke before a save starts.' },
    { key: 'saveDuration', label: 'Save Duration', type: 'number', min: 300, max: 1500, step: 100, unit: 'ms', urlKey: 'save', description: 'How long the simulated save takes.' },
    { key: 'retryDelay', label: 'First Retry Delay', type: 'number', min: 1000, max: 5000, step: 500, unit: 'ms', urlKey: 'retry', description: 'Delay before the first automatic retry; it doubles after every failure.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'responsive', name: 'Responsive', values: { debounce: 400, saveDuration: 400 } },
    { id: 'patient', name: 'Patient', values: { debounce: 1500, retryDelay: 5000 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Manual Save button',
    enhancedLabel: 'Autosave status',
    description: 'The baseline has a Save button and no status: people cannot tell whether anything was saved, or why it failed. The enhanced version saves automatically and always states the current save state.',
  },
  instruction: 'Edit the text, then switch on Offline or Server error and keep typing.',
  relatedPatterns: [
    { slug: 'inline-editing', reason: 'Saved values from inline edits are commonly confirmed by a status like this.' },
    { slug: 'toast-stack', reason: 'Another feedback channel for results, announced through a polite live region.' },
    { slug: 'button-to-progress', reason: 'A save action can also show progress and success on the button itself.' },
    { slug: 'confirmation-pulse', reason: 'A short pulse can confirm that a save completed without interrupting the user.' },
    { slug: 'doherty-threshold', reason: 'Saving feedback relates to response-time expectations: acknowledge quickly.' },
    { slug: 'optimistic-ui', reason: 'Showing a change at once, before the server confirms it, and recovering when saving fails.' },
    { slug: 'live-region', reason: 'How a changing status reaches screen reader users without moving their focus.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
