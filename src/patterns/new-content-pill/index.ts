import { definePattern } from '@/registry/types'

export type NewContentPillConfig = {
  showCount: boolean
  scrollDuration: number
  highlightMs: number
}

export const defaults: NewContentPillConfig = {
  showCount: true,
  scrollDuration: 450,
  highlightMs: 2200,
}

export default definePattern<NewContentPillConfig>({
  id: 'new-content-pill',
  slug: 'new-content-pill',
  number: 86,
  name: 'New Content Pill',
  nameStatus: 'descriptive',
  aliases: ['New Posts Button', 'New Messages Pill', 'See New Posts Pill'],
  shortDescription: 'A “↑ 3 new posts” pill collects incoming items so the content being read never shifts.',
  description:
    'While the reader is further down a feed or thread, new items are held back instead of being inserted above them. A pill with a count appears; activating it scrolls to the top and highlights what is new. When the reader is already at the top, new items insert directly with a short animation.',
  categories: ['collaboration', 'scrolling', 'feedback-status'],
  tags: ['feed', 'pill', 'new posts', 'scroll', 'live updates', 'scroll position', 'layout shift', 'counter'],
  searchKeywords: [
    'new posts button',
    'new items while scrolling',
    'feed jumps when new content arrives',
    'twitter style show new posts',
    'unread messages jump pill',
    'prevent content shifting while reading',
  ],
  classification: {
    types: ['component-pattern', 'feedback-pattern'],
    triggers: ['data-update', 'scroll', 'click'],
    motion: ['translation', 'opacity', 'layout-animation'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'react', 'waapi'],
    performance: 'lightweight',
    performanceNote:
      'The pill and the entering items animate transform and opacity; the list uses FLIP. Layout is read once before and once after each insertion, and the pending items stay out of the DOM until revealed.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'New data arriving while the reader is scrolled away from the top, and activation of the pill',
  difficulty: 'intermediate',
  techniques: ['Pending item buffer', 'Scroll position compensation', 'overflow-anchor: none', 'FLIP for direct insertion', 'Interruptible scroll animation', 'Focus moved to the first new item'],
  cssProperties: ['overflow-anchor', 'overflow-y', 'overscroll-behavior', 'transform', 'opacity', 'visibility'],
  jsApis: ['Element.scrollTo()', 'scrollTop', 'scrollHeight', 'Element.animate()', 'ARIA live regions'],
  parameters: [
    { key: 'showCount', label: 'Show Count', type: 'boolean', urlKey: 'count', description: 'Includes the number of new items in the pill label.' },
    { key: 'scrollDuration', label: 'Scroll Duration', type: 'number', min: 0, max: 1200, step: 50, unit: 'ms', urlKey: 'scroll', description: 'How long the scroll to the top takes; 0 jumps instantly.' },
    { key: 'highlightMs', label: 'Highlight Time', type: 'number', min: 500, max: 4000, step: 100, unit: 'ms', urlKey: 'highlight', description: 'How long newly revealed items keep their highlight.' },
  ],
  defaults,
  presets: [
    { id: 'quick', name: 'Quick', description: 'Fast scroll, short highlight.', values: { scrollDuration: 250, highlightMs: 1200 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'gentle', name: 'Gentle', description: 'Slower scroll with a long highlight.', values: { scrollDuration: 800, highlightMs: 3200 } },
    { id: 'no-count', name: 'Without count', description: 'A generic “New posts” label.', values: { showCount: false } },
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
    baselineLabel: 'Insert at top',
    enhancedLabel: 'New content pill',
    description: 'Inserting at the top pushes the content the reader is looking at; the pill keeps it in place until the reader asks.',
  },
  instruction: 'Scroll down the feed, press “Simulate new post” a few times, then activate the pill.',
  relatedPatterns: [
    { slug: 'back-to-top', reason: 'Another contextual control that appears while scrolled and returns to the top.' },
    { slug: 'smooth-scrolling', reason: 'The animated scroll to the top follows the same interruptible scrolling idea.' },
    { slug: 'list-item-removal', reason: 'Also keeps a list stable with FLIP when its items change.' },
    { slug: 'typing-indicator', reason: 'Another way to bring live activity into a thread without moving the content.' },
    { slug: 'toast-stack', reason: 'Both announce asynchronous updates politely without interrupting the reader.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
