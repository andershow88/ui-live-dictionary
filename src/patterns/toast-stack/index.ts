import { definePattern } from '@/registry/types'

export type ToastStackConfig = {
  maxVisible: number
  lifetime: number
  offset: number
  scaleStep: number
  expandOnHover: boolean
}

export const defaults: ToastStackConfig = {
  maxVisible: 4,
  lifetime: 5000,
  offset: 14,
  scaleStep: 0.05,
  expandOnHover: true,
}

export default definePattern<ToastStackConfig>({
  id: 'toast-stack',
  slug: 'toast-stack',
  number: 27,
  name: 'Stacked Toast Notifications',
  nameStatus: 'common',
  originalName: 'Toast stack',
  aliases: ['Toast Stack', 'Toast Notifications', 'Snackbar Stack', 'Notification Stack', 'Stacked Toasts', 'Sonner-style Toasts'],
  shortDescription: 'Notifications that stack with depth, expand on hover, can be dismissed, and expire on their own.',
  description:
    'New toasts appear in front while older ones recede behind with a small offset and scale. Hovering the stack spreads the toasts out and pauses their timers; each toast can be dismissed with a button or a swipe, and expires automatically otherwise.',
  categories: ['feedback-status', 'layout-components'],
  tags: ['toast', 'notification', 'snackbar', 'stack', 'depth', 'dismiss', 'swipe', 'auto-expire', 'status', 'alert'],
  searchKeywords: [
    'toast',
    'notifications stack',
    'snackbar',
    'toast notifications',
    'sonner',
    'stacked notifications hover expand',
    'swipe to dismiss notification',
    'auto dismiss notification pause on hover',
    'success error warning info toast',
  ],
  classification: {
    types: ['feedback-pattern', 'component-pattern'],
    triggers: ['state-change', 'hover', 'swipe', 'click'],
    motion: ['translation', 'scale', 'opacity', 'layout-animation'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Toasts move with transform and opacity only. The countdown bar is a scaled element updated without re-rendering, and the frame loop runs only while at least one toast is visible.',
  },
  interactionLabel: 'State Transition',
  trigger: 'An action completing or failing (save, export, update, connection change)',
  difficulty: 'intermediate',
  techniques: ['Depth stacking (offset and scale)', 'Hover expansion', 'Pause on hover', 'Swipe to dismiss', 'Auto-expiry with progress', 'Live region announcements'],
  cssProperties: ['transform', 'opacity', 'transform-origin', 'z-index', 'transition'],
  jsApis: ['Pointer Events', 'ARIA live regions (role="status", role="alert")', 'Element.animate()'],
  parameters: [
    { key: 'maxVisible', label: 'Visible Toasts', type: 'number', min: 2, max: 6, step: 1, unit: 'items', urlKey: 'visible', description: 'How many toasts the stack keeps; older ones are dismissed first.' },
    { key: 'lifetime', label: 'Lifetime', type: 'number', min: 1500, max: 10000, step: 100, unit: 'ms', urlKey: 'lifetime', description: 'How long a toast stays before it expires (paused while the stack is hovered).' },
    { key: 'offset', label: 'Stack Offset', type: 'number', min: 6, max: 24, step: 1, unit: 'px', urlKey: 'offset', description: 'How much of each older toast peeks out behind the newer one.' },
    { key: 'scaleStep', label: 'Depth Scale', type: 'number', min: 0, max: 0.1, step: 0.01, unit: '', urlKey: 'scale', description: 'How much smaller each older toast becomes.' },
    { key: 'expandOnHover', label: 'Expand on Hover', type: 'boolean', urlKey: 'expand', description: 'Spreads the stack out and pauses the timers while hovered or focused.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'compact', name: 'Compact', description: 'Tight stack that shows little of older toasts.', values: { maxVisible: 3, lifetime: 4000, offset: 8, scaleStep: 0.04, expandOnHover: true } },
    { id: 'deep', name: 'Deep', description: 'More depth and more toasts visible.', values: { maxVisible: 5, lifetime: 6000, offset: 18, scaleStep: 0.07, expandOnHover: true } },
    { id: 'persistent', name: 'Persistent', values: { maxVisible: 4, lifetime: 9000, offset: 14, scaleStep: 0.05, expandOnHover: true } },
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
    baselineLabel: 'Replace in place',
    enhancedLabel: 'Toast stack',
    description: 'In the baseline each new notification replaces the previous one, so earlier messages disappear before they can be read. The stack keeps them, ordered by recency.',
  },
  instruction: 'Trigger notifications with the buttons. Hover the stack to expand it; close or swipe a toast to dismiss it.',
  relatedPatterns: [
    { slug: 'avatar-stack', reason: 'Another stacked layout that expands on hover to reveal individual items.' },
    { slug: 'swipe-actions', reason: 'Uses the same horizontal swipe gesture to dismiss an item.' },
    { slug: 'list-item-removal', reason: 'Dismissed items leave and the remaining ones reflow.' },
    { slug: 'confirmation-pulse', reason: 'A lighter way to confirm an action without a message.' },
    { slug: 'doherty-threshold', reason: 'Feedback should arrive quickly after an action; toasts provide it.' },
    { slug: 'notification-center', reason: 'A persistent inbox for messages that should outlast a transient toast.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
