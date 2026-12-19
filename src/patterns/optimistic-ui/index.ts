import { definePattern } from '@/registry/types'

export type OptimisticUiConfig = {
  latency: number
  failOn: number
  showLog: boolean
}

export const defaults: OptimisticUiConfig = {
  latency: 900,
  failOn: 3,
  showLog: true,
}

export default definePattern<OptimisticUiConfig>({
  id: 'optimistic-ui',
  slug: 'optimistic-ui',
  number: 73,
  name: 'Optimistic UI',
  nameStatus: 'common',
  aliases: ['Optimistic Update', 'Optimistic Updates', 'Optimistic Rendering'],
  shortDescription: 'Apply the expected result at once, then confirm or roll back when the server answers.',
  description:
    'The interface applies the result of an action immediately and shows it as provisional while the request is in flight. When the server confirms, the pending style disappears; when it rejects, the change is rolled back with a clear inline error and a way to retry.',
  categories: ['feedback-status', 'data-display'],
  tags: ['optimistic', 'rollback', 'pending', 'latency', 'retry', 'reconciliation', 'perceived performance', 'useOptimistic'],
  searchKeywords: ['update ui before server responds', 'instant feedback before save', 'rollback failed change', 'show change immediately', 'pessimistic vs optimistic', 'retry failed request'],
  classification: {
    types: ['feedback-pattern', 'interaction-pattern'],
    triggers: ['click', 'data-update'],
    motion: ['opacity'],
    platforms: ['cross-platform'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Only local state changes before the response; a single item is re-rendered and only its opacity transitions.',
  },
  interactionLabel: 'Data Update',
  trigger: 'A user action whose result is applied before the server responds',
  difficulty: 'expert',
  techniques: ['Local state with rollback', 'Pending markers', 'Idempotent retries', 'Reconciliation with server data', 'Per-item request ordering'],
  cssProperties: ['opacity', 'transition'],
  jsApis: ['useOptimistic', 'useTransition', 'fetch()'],
  parameters: [
    { key: 'latency', label: 'Server Latency', type: 'number', min: 200, max: 2500, step: 100, unit: 'ms', urlKey: 'latency', description: 'How long the simulated server takes to answer each request.' },
    { key: 'failOn', label: 'Failing Request', type: 'number', min: 0, max: 6, step: 1, unit: '', urlKey: 'fail', description: 'The request number the simulated server rejects (0 means none).' },
    { key: 'showLog', label: 'Request Log', type: 'boolean', urlKey: 'log', description: 'Shows each request moving from pending to confirmed or failed.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'fast', name: 'Fast Network', values: { latency: 350, failOn: 3, showLog: true } },
    { id: 'slow', name: 'Slow Network', values: { latency: 1800, failOn: 3, showLog: true } },
    { id: 'all-good', name: 'No Failures', values: { latency: 900, failOn: 0, showLog: true } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Pessimistic UI',
    enhancedLabel: 'Optimistic UI',
    description: 'The pessimistic version shows a spinner and changes nothing until the server answers; the optimistic version applies the change at once and rolls it back if the request fails.',
  },
  instruction: 'Add a task or tick a checkbox. The third request fails: use Retry.',
  relatedPatterns: [
    { slug: 'doherty-threshold', reason: 'Why immediate feedback matters: responses within roughly 400 ms keep users in flow.' },
    { slug: 'list-item-removal', reason: 'Removing an item is often applied optimistically with an undo.' },
    { slug: 'toast-stack', reason: 'Failures can also be reported with a toast; here they stay at the affected row.' },
    { slug: 'confirmation-pulse', reason: 'A subtle confirmation when the pending change is confirmed.' },
    { slug: 'connection-status', reason: 'Queued optimistic changes are the reason offline banners promise to sync later.' },
    { slug: 'autosave-status', reason: 'Telling the user whether their changes are saved, still saving, or kept offline.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
