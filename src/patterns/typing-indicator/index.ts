import { definePattern } from '@/registry/types'

export type TypingIndicatorConfig = {
  timeout: number
  dotCycle: number
  collapseAt: number
}

export const defaults: TypingIndicatorConfig = {
  timeout: 2500,
  dotCycle: 1200,
  collapseAt: 3,
}

export default definePattern<TypingIndicatorConfig>({
  id: 'typing-indicator',
  slug: 'typing-indicator',
  number: 85,
  name: 'Typing Indicator',
  nameStatus: 'common',
  aliases: ['Is Typing Indicator', 'Typing Dots', 'Chat Typing Bubble'],
  shortDescription: 'Shows who is typing with animated dots, then hands over to the message without moving the thread.',
  description:
    'While someone writes a reply, a short line such as “Maya is typing…” with three bouncing dots appears below the thread. Several people share one line, the indicator hides after a period of inactivity, and the arriving message replaces it without a layout jump. The dots animate only while the indicator is active.',
  categories: ['collaboration', 'feedback-status'],
  tags: ['typing', 'chat', 'presence', 'dots', 'indicator', 'live region', 'messaging', 'status'],
  searchKeywords: [
    'someone is typing',
    'chat typing dots',
    'three bouncing dots',
    'user is typing message',
    'typing status in chat',
    'announce typing screen reader',
  ],
  classification: {
    types: ['feedback-pattern', 'microinteraction'],
    triggers: ['data-update', 'state-change'],
    motion: ['translation', 'opacity', 'layout-animation'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'react', 'waapi'],
    performance: 'lightweight',
    performanceNote:
      'Three dots animate transform and opacity, and the animation exists only while someone is typing. The indicator row has a fixed height, so showing it never causes layout shifts.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Typing events from other people, their message arriving, or a period of inactivity',
  difficulty: 'beginner',
  techniques: ['Per-person inactivity timers', 'Reserved space to avoid layout shift', 'Animation only while active', 'FLIP for arriving messages', 'Polite status region announced once per burst'],
  cssProperties: ['transform', 'opacity', 'animation-delay', 'transition', 'height'],
  jsApis: ['Element.animate()', 'ARIA live regions', 'matchMedia()', 'setTimeout()'],
  parameters: [
    { key: 'timeout', label: 'Inactivity Timeout', type: 'number', min: 1000, max: 6000, step: 250, unit: 'ms', urlKey: 'timeout', description: 'How long the indicator stays after the last typing event before it hides.' },
    { key: 'dotCycle', label: 'Dot Cycle', type: 'number', min: 700, max: 2000, step: 50, unit: 'ms', urlKey: 'cycle', description: 'Duration of one bounce cycle of the dots.' },
    { key: 'collapseAt', label: 'Collapse At', type: 'number', min: 2, max: 4, step: 1, unit: '', urlKey: 'collapse', description: 'How many people must be typing before the line reads “Several people are typing”.' },
  ],
  defaults,
  presets: [
    { id: 'snappy', name: 'Snappy', description: 'Short timeout, quick dots.', values: { timeout: 1500, dotCycle: 900, collapseAt: 3 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'relaxed', name: 'Relaxed', description: 'Lingers longer with slow dots.', values: { timeout: 4000, dotCycle: 1600, collapseAt: 3 } },
    { id: 'terse', name: 'Terse labels', description: 'Collapses two typers into one summary.', values: { collapseAt: 2 } },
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
    baselineLabel: 'No indicator',
    enhancedLabel: 'Typing indicator',
    description: 'Without an indicator the reply appears suddenly; with it, people know a message is on its way.',
  },
  instruction: 'Press “Maya replies”, “Jonas replies” or “Aiko hesitates” to simulate people typing, or write a message yourself.',
  relatedPatterns: [
    { slug: 'live-cursors', reason: 'Another lightweight presence cue for collaborative products.' },
    { slug: 'toast-stack', reason: 'Both use polite live regions for asynchronous status; toasts announce results while the indicator stays silent between changes.' },
    { slug: 'skeleton-to-content', reason: 'Another placeholder that hands over to real content without a layout jump.' },
    { slug: 'confirmation-pulse', reason: 'Also a small status animation that runs only while it is relevant.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
