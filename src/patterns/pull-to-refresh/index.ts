import { definePattern } from '@/registry/types'

export type PullToRefreshConfig = {
  threshold: number
  resistance: number
  loadMs: number
}

export const defaults: PullToRefreshConfig = {
  threshold: 64,
  resistance: 0.8,
  loadMs: 1400,
}

export default definePattern<PullToRefreshConfig>({
  id: 'pull-to-refresh',
  slug: 'pull-to-refresh',
  number: 101,
  name: 'Pull to Refresh',
  nameStatus: 'established',
  aliases: ['Pull Down to Refresh', 'Swipe Down to Refresh', 'Drag to Refresh'],
  shortDescription: 'Drag a list down past its top edge to reload it: the indicator follows, flips at the threshold, then loads.',
  description:
    'When a list is already at the top, a downward drag pulls the content with increasing resistance and reveals an indicator. Crossing a threshold changes the indicator; releasing past it triggers loading and inserts new items at the top, while an early release springs back. A visible Refresh button is the alternative for non-gesture users, and overscroll-behavior keeps the browser from competing.',
  categories: ['gestures-dragging', 'scrolling', 'loading-states'],
  tags: ['pull to refresh', 'gesture', 'touch', 'overscroll', 'feed', 'refresh', 'indicator', 'threshold'],
  searchKeywords: [
    'drag down to reload list',
    'refresh feed by pulling',
    'release to refresh',
    'overscroll behavior contain',
    'swipe down to refresh',
    'mobile feed reload gesture',
  ],
  classification: {
    types: ['gesture', 'interaction-pattern', 'loading-pattern'],
    triggers: ['drag', 'swipe', 'scroll'],
    motion: ['translation', 'rotation', 'layout-animation'],
    platforms: ['mobile', 'touch', 'tablet'],
    environments: ['react', 'css-js', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'Only a transform on the list while dragging and one small indicator; no layout reads during the gesture.',
  },
  interactionLabel: 'Gesture',
  trigger: 'A downward touch drag that starts at the top of the list',
  difficulty: 'intermediate',
  techniques: ['Damped drag mapping', 'Threshold commit', 'Spring-back', 'Pointer capture', 'Scroll containment'],
  cssProperties: ['overscroll-behavior', 'touch-action', 'transform', 'overflow'],
  jsApis: ['Pointer Events', 'setPointerCapture()', 'touchmove (non-passive)', 'Element.scrollTop'],
  parameters: [
    { key: 'threshold', label: 'Threshold', type: 'number', min: 40, max: 96, step: 2, unit: 'px', urlKey: 'threshold', description: 'Content offset at which releasing starts a refresh.' },
    { key: 'resistance', label: 'Resistance', type: 'number', min: 0.4, max: 1.2, step: 0.05, unit: '', urlKey: 'resistance', description: 'Higher values make the content follow the finger more closely.' },
    { key: 'loadMs', label: 'Loading Time', type: 'number', min: 600, max: 3000, step: 100, unit: 'ms', urlKey: 'load', description: 'How long the simulated request takes.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'light', name: 'Light pull', description: 'Short threshold, less resistance.', values: { threshold: 48, resistance: 1 } },
    { id: 'deliberate', name: 'Deliberate', description: 'A longer pull is needed.', values: { threshold: 84, resistance: 0.6 } },
    { id: 'slow', name: 'Slow network', values: { loadMs: 2400 } },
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
    baselineLabel: 'Refresh button only',
    enhancedLabel: 'Pull to refresh',
    description: 'The baseline offers only a header button; the gesture version adds the pull with feedback and keeps the same button.',
  },
  instruction: 'Drag the feed down from the top, past the threshold, and release. Or press the Refresh button.',
  relatedPatterns: [
    { slug: 'rubber-band-overscroll', reason: 'The same resistance curve is used to make overscroll feel elastic.' },
    { slug: 'swipe-actions', reason: 'Another touch drag gesture on list content.' },
    { slug: 'skeleton-to-content', reason: 'A loading treatment that can follow the refresh.' },
    { slug: 'button-to-progress', reason: 'Button-triggered loading feedback, as in the Refresh button.' },
    { slug: 'infinite-scroll', reason: 'Loading older items as the reader reaches the end of the same feed, with a Load more fallback.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
