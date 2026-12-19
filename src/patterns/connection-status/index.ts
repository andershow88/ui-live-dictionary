import { definePattern } from '@/registry/types'

export type ConnectionStatusConfig = {
  retryBase: number
  failedAttempts: number
  syncedDuration: number
}

export const defaults: ConnectionStatusConfig = {
  retryBase: 700,
  failedAttempts: 1,
  syncedDuration: 2800,
}

export default definePattern<ConnectionStatusConfig>({
  id: 'connection-status',
  slug: 'connection-status',
  number: 75,
  name: 'Connection Status Banner',
  nameStatus: 'descriptive',
  aliases: ['Offline Indicator', 'Offline Banner', 'Network Status Banner', 'Reconnecting Banner'],
  shortDescription: 'A banner that explains offline state, queues changes and confirms when everything has synced.',
  description:
    'When connectivity is lost, a banner explains what that means, edits continue and are queued, and network-dependent actions are disabled with a reason. On recovery the app retries with growing delays and confirms how many changes were synced before the banner hides. Connectivity in the demo is simulated.',
  categories: ['feedback-status'],
  tags: ['offline', 'online', 'connectivity', 'banner', 'retry', 'back-off', 'sync', 'queue', 'status'],
  searchKeywords: ['you are offline message', 'no internet banner', 'changes will sync when you reconnect', 'retry with backoff', 'offline mode indicator', 'back online notification'],
  classification: {
    types: ['feedback-pattern', 'component-pattern'],
    triggers: ['state-change'],
    motion: ['layout-animation', 'opacity'],
    platforms: ['cross-platform'],
    environments: ['react', 'browser-apis', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'One container animates its grid row and opacity; the queue counter is plain text and retries run on timers with growing delays.',
  },
  interactionLabel: 'State Transition',
  trigger: 'A change in connectivity or a request failing because the network is unavailable',
  difficulty: 'intermediate',
  techniques: ['Status banner with live region', 'Local change queue', 'Exponential back-off', 'Disabled actions with an explanation', 'Auto-hiding confirmation'],
  cssProperties: ['grid-template-rows', 'opacity', 'transition'],
  jsApis: ['navigator.onLine', 'online / offline events', 'fetch()', 'aria-live'],
  parameters: [
    { key: 'retryBase', label: 'Retry Base Delay', type: 'number', min: 300, max: 2000, step: 100, unit: 'ms', urlKey: 'base', description: 'Length of the first reconnect attempt; later waits double.' },
    { key: 'failedAttempts', label: 'Failed Attempts', type: 'number', min: 0, max: 3, step: 1, unit: '', urlKey: 'fails', description: 'How many reconnect attempts fail before one succeeds.' },
    { key: 'syncedDuration', label: 'Confirmation Time', type: 'number', min: 1000, max: 6000, step: 200, unit: 'ms', urlKey: 'hide', description: 'How long “Back online” stays visible before the banner hides.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'flaky', name: 'Flaky Network', values: { retryBase: 700, failedAttempts: 3, syncedDuration: 3200 } },
    { id: 'quick', name: 'Quick Recovery', values: { retryBase: 400, failedAttempts: 0, syncedDuration: 2000 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Silent failures',
    enhancedLabel: 'Status banner',
    description: 'Without a status the app looks unchanged while edits are lost and actions fail; the banner explains the state, queues changes and confirms recovery.',
  },
  instruction: 'Switch on “Simulate offline”, star a note or two, then switch it off again.',
  relatedPatterns: [
    { slug: 'optimistic-ui', reason: 'Queued changes are optimistic updates waiting for the server.' },
    { slug: 'toast-stack', reason: 'Toasts can report one-off events; a banner holds a persistent state.' },
    { slug: 'notification-center', reason: 'Another persistent system-status surface.' },
    { slug: 'button-to-progress', reason: 'Progress and retry feedback for a single action.' },
    { slug: 'delayed-spinner', reason: 'Do not flash status UI for blips that recover immediately.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
