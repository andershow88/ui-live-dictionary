import { definePattern } from '@/registry/types'

export type LiveRegionConfig = {
  debounceMs: number
  errorMode: 'alert' | 'status'
}

export const defaults: LiveRegionConfig = {
  debounceMs: 600,
  errorMode: 'alert',
}

export default definePattern<LiveRegionConfig>({
  id: 'live-region',
  slug: 'live-region',
  number: 93,
  name: 'Live Region Announcements',
  nameStatus: 'established',
  aliases: ['ARIA Live Region', 'aria-live Announcements', 'Screen Reader Status Messages'],
  shortDescription: 'Visual updates paired with aria-live regions so screen readers announce them without moving focus.',
  description:
    'A live region is an element whose text changes are announced by assistive technology. Polite regions (role="status") wait for a pause; assertive ones (role="alert") interrupt. Rapid updates such as filtering are debounced into one announcement, and every announcement has a visible equivalent.',
  categories: ['accessibility', 'feedback-status'],
  tags: ['aria-live', 'screen reader', 'status', 'alert', 'announcement', 'debounce', 'feedback', 'politeness'],
  searchKeywords: [
    'screen reader announces update',
    'announce added to cart',
    'announce number of results',
    'role alert vs role status',
    'aria live polite assertive',
    'status message without focus',
  ],
  classification: {
    types: ['accessibility-pattern', 'feedback-pattern'],
    triggers: ['data-update', 'input'],
    motion: [],
    platforms: ['cross-platform'],
    environments: ['react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'Each announcement is one text update in an existing element; debouncing keeps rapid updates from flooding the speech queue.',
  },
  interactionLabel: 'Data Update',
  trigger: 'A state change that happens without a focus change: add to cart, results updated, save failed',
  difficulty: 'advanced',
  techniques: ['aria-live regions', 'role="status" and role="alert"', 'Debounced announcements', 'Visually hidden regions', 'Persistent regions'],
  cssProperties: ['clip', 'position'],
  jsApis: ['ARIA live regions', 'Node.textContent'],
  parameters: [
    { key: 'debounceMs', label: 'Announcement Debounce', type: 'number', min: 0, max: 1500, step: 50, unit: 'ms', urlKey: 'debounce', description: 'How long typing must pause before the result count is announced.' },
    {
      key: 'errorMode',
      label: 'Error Region',
      type: 'segmented',
      urlKey: 'error',
      description: 'Whether the error is announced assertively (role="alert") or politely (role="status").',
      options: [
        { value: 'alert', label: 'role="alert"' },
        { value: 'status', label: 'role="status"' },
      ],
    },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'immediate', name: 'Immediate', description: 'No debounce: every new number of results is announced at once (usually too chatty).', values: { debounceMs: 0, errorMode: 'alert' } },
    { id: 'patient', name: 'Patient', description: 'Waits for a longer pause before announcing results.', values: { debounceMs: 1200, errorMode: 'alert' } },
    { id: 'polite-errors', name: 'Polite errors', values: { debounceMs: 600, errorMode: 'status' } },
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
    baselineLabel: 'Visual only',
    enhancedLabel: 'Live regions',
    description: 'Without live regions the page changes silently for screen reader users; with them each change is announced at the right urgency.',
  },
  instruction: 'Add a product, type in the filter, then press Save changes and watch the simulated log.',
  relatedPatterns: [
    { slug: 'toast-stack', reason: 'Toasts are visual messages that need a live region to reach screen reader users.' },
    { slug: 'skeleton-to-content', reason: 'Loading states should also announce when content has arrived.' },
    { slug: 'confirmation-pulse', reason: 'A visual confirmation that should be paired with an announcement.' },
    { slug: 'focus-visible', reason: 'Live regions complement focus management for non-visual feedback.' },
    { slug: 'autosave-status', reason: 'A status that changes in place (Saving…, Saved) and is announced politely without moving focus.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
