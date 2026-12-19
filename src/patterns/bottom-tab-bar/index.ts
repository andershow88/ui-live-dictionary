import { definePattern } from '@/registry/types'

export type BottomTabBarConfig = {
  duration: number
  labels: 'always' | 'active'
  resetOnReselect: boolean
}

export const defaults: BottomTabBarConfig = {
  duration: 280,
  labels: 'always',
  resetOnReselect: true,
}

export default definePattern<BottomTabBarConfig>({
  id: 'bottom-tab-bar',
  slug: 'bottom-tab-bar',
  number: 61,
  name: 'Bottom Tab Bar',
  nameStatus: 'established',
  aliases: ['Tab Bar', 'Bottom Navigation Bar', 'Bottom Navigation', 'Mobile Tab Bar'],
  shortDescription: 'A bar of primary destinations at the bottom of a mobile screen with a sliding indicator and per-tab state.',
  description:
    'A bottom tab bar keeps three to five top-level destinations within thumb reach. Selecting a tab slides an indicator pill, fills the active icon and cross-fades the content; each tab keeps its own scroll position, and selecting the active tab again scrolls its list to the top. The documentation explains when to use nav with aria-current and when the tabs pattern fits.',
  categories: ['navigation'],
  tags: ['tab bar', 'bottom navigation', 'mobile', 'indicator', 'badge', 'scroll position', 'aria-current', 'thumb zone', 'navigation bar'],
  searchKeywords: [
    'bottom navigation on mobile',
    'mobile tab bar with badge',
    'sliding tab indicator',
    'keep scroll position per tab',
    'tap active tab scroll to top',
    'app navigation at bottom',
    'thumb friendly navigation',
  ],
  classification: {
    types: ['component-pattern', 'navigation-pattern', 'transition'],
    triggers: ['click', 'state-change', 'selection'],
    motion: ['translation', 'opacity', 'scale'],
    platforms: ['mobile', 'touch', 'tablet'],
    environments: ['react', 'native-css', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'The indicator moves with one transform and the content cross-fades with opacity; no layout work happens during the transition.',
  },
  interactionLabel: 'State Transition',
  trigger: 'A tap on a tab; selecting the active tab again scrolls it to the top',
  difficulty: 'beginner',
  techniques: ['Single sliding indicator', 'Filled active icon', 'Cross-fading mounted screens', 'Per-tab scroll containers', 'Re-select to scroll to top', 'Badge with text alternative'],
  cssProperties: ['transform', 'opacity', 'visibility', 'overscroll-behavior', 'env(safe-area-inset-bottom)'],
  jsApis: ['aria-current', 'inert', 'Element.scrollTo()', 'scrollTop'],
  parameters: [
    { key: 'duration', label: 'Animation Duration', type: 'number', min: 0, max: 500, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the indicator slide; the content cross-fade follows it.' },
    { key: 'labels', label: 'Labels', type: 'segmented', options: [{ value: 'always', label: 'Always' }, { value: 'active', label: 'Active only' }], urlKey: 'labels', description: 'Show every label, or only the label of the active tab.' },
    { key: 'resetOnReselect', label: 'Scroll Top on Re-select', type: 'boolean', urlKey: 'reselect', description: 'Selecting the active tab again scrolls its list back to the top.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { duration: 180 } },
    { id: 'relaxed', name: 'Relaxed', values: { duration: 400 } },
    { id: 'minimal', name: 'Active Label Only', values: { labels: 'active' } },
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
    baselineLabel: 'Hamburger menu',
    enhancedLabel: 'Tab bar',
    description: 'A hamburger hides the destinations behind a tap and resets each screen when it is reopened; the tab bar keeps them visible and keeps each tab’s scroll position.',
  },
  instruction: 'Tap the tabs, scroll a list, switch away and back, then tap the active tab again.',
  relatedPatterns: [
    { slug: 'sliding-indicator', reason: 'The same single-indicator technique, here in a bottom bar.' },
    { slug: 'collapsible-sidebar', reason: 'The desktop counterpart for primary navigation.' },
    { slug: 'icon-crossfade', reason: 'The icon change from outline to filled can use the same crossfade idea.' },
    { slug: 'back-to-top', reason: 'Re-selecting the active tab is another way to return to the top.' },
    { slug: 'swipe-actions', reason: 'Another touch-first interaction in mobile app interfaces.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
