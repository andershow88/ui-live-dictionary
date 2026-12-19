import { definePattern } from '@/registry/types'

export type NotificationCenterConfig = {
  badgeMax: number
  highlight: number
  animateBadge: boolean
}

export const defaults: NotificationCenterConfig = {
  badgeMax: 9,
  highlight: 1800,
  animateBadge: true,
}

export default definePattern<NotificationCenterConfig>({
  id: 'notification-center',
  slug: 'notification-center',
  number: 74,
  name: 'Notification Center',
  nameStatus: 'common',
  aliases: ['Notification Inbox', 'Notification Panel', 'Notification Bell', 'Unread Badge'],
  shortDescription: 'A bell with an unread badge opens a persistent, grouped inbox so missed messages are never lost.',
  description:
    'A bell button shows a capped unread count; its panel keeps notifications grouped by time, marks them as read on interaction, filters by type, and inserts new arrivals at the top with a highlight and a polite announcement. It replaces transient toasts as the place where messages live.',
  categories: ['feedback-status', 'overlays-popovers'],
  tags: ['notifications', 'badge', 'unread', 'bell', 'inbox', 'mentions', 'mark as read', 'live region'],
  searchKeywords: ['bell icon with unread count', 'notification dropdown', 'mark all as read', 'unread badge 9+', 'notifications panel', 'inbox of missed messages'],
  classification: {
    types: ['component-pattern', 'feedback-pattern'],
    triggers: ['click', 'data-update'],
    motion: ['scale', 'translation', 'color-transition', 'layout-animation'],
    platforms: ['cross-platform'],
    environments: ['react', 'css-js', 'waapi'],
    performance: 'lightweight',
    performanceNote: 'Only the changed rows animate, with transform, opacity and a background-colour fade; the reflow uses transform-only FLIP.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Opening the bell or a new notification arriving',
  difficulty: 'intermediate',
  techniques: ['Capped unread badge', 'Time-grouped list', 'FLIP reflow', 'Highlight on insert', 'Polite live-region announcement'],
  cssProperties: ['transform', 'opacity', 'background-color'],
  jsApis: ['Element.animate()', 'aria-live', 'Popover API'],
  parameters: [
    { key: 'badgeMax', label: 'Badge Cap', type: 'number', min: 1, max: 99, step: 1, unit: '', urlKey: 'cap', description: 'The count above which the badge shows “N+”.' },
    { key: 'highlight', label: 'Arrival Highlight', type: 'number', min: 600, max: 3000, step: 100, unit: 'ms', urlKey: 'highlight', description: 'How long a newly arrived notification stays highlighted.' },
    { key: 'animateBadge', label: 'Animate Badge', type: 'boolean', urlKey: 'pop', description: 'Pops the badge when its count changes.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'quiet', name: 'Quiet', values: { badgeMax: 9, highlight: 1000, animateBadge: false } },
    { id: 'noticeable', name: 'Noticeable', values: { badgeMax: 99, highlight: 2600, animateBadge: true } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Transient toasts only',
    enhancedLabel: 'Notification center',
    description: 'With toasts only, a message that arrives while the user is away is gone; the center keeps every notification with its unread state.',
  },
  instruction: 'Open the bell, click a notification, then use “Simulate new notification”.',
  relatedPatterns: [
    { slug: 'toast-stack', reason: 'Transient notifications that a center complements by keeping what was missed.' },
    { slug: 'avatar-stack', reason: 'Another compact people-and-count indicator used in collaborative products.' },
    { slug: 'dropdown-menu', reason: 'The panel opens from a button like a menu and shares dismissal behaviour.' },
    { slug: 'connection-status', reason: 'Another persistent system-status surface, for connectivity rather than messages.' },
    { slug: 'odometer', reason: 'Counts can roll between values instead of popping.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
