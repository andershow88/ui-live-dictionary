import { definePattern } from '@/registry/types'

export type StickyNavigationConfig = {
  behavior: string
  threshold: number
  condenseAt: number
  duration: number
}

export const defaults: StickyNavigationConfig = {
  behavior: 'reveal-up',
  threshold: 8,
  condenseAt: 48,
  duration: 280,
}

export default definePattern<StickyNavigationConfig>({
  id: 'sticky-navigation',
  slug: 'sticky-navigation',
  number: 33,
  name: 'Sticky Navigation',
  nameStatus: 'established',
  originalName: 'Sticky nav',
  aliases: ['Sticky Header', 'Fixed Header', 'Sticky Navbar', 'Headroom', 'Auto-Hiding Header', 'Collapsing Header', 'Shrinking Header'],
  shortDescription: 'A navigation bar that stays reachable while the content scrolls, with optional hide, reveal and condense behaviours.',
  description:
    'The navigation bar is pinned to the top of the scrolling area with position: sticky so it remains reachable in long content. Variations adapt it to scroll: always visible, hidden when scrolling down, revealed again on scrolling up, condensed to a slimmer bar, or translucent so content shows through. Direction is detected with a small threshold so tiny jitters do not toggle the bar.',
  categories: ['navigation', 'scrolling'],
  tags: ['sticky', 'header', 'navbar', 'scroll', 'direction', 'headroom', 'condensed', 'translucent', 'blur'],
  searchKeywords: [
    'sticky nav',
    'sticky header',
    'hide header on scroll',
    'shrinking header',
    'header disappears when scrolling down',
    'navbar reappears when scrolling up',
    'translucent navbar blur',
    'fixed navigation bar',
  ],
  classification: {
    types: ['navigation-pattern', 'component-pattern'],
    triggers: ['scroll'],
    motion: ['translation', 'opacity', 'blur'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote:
      'position: sticky is handled by the browser. Hiding is a transform on the bar. A translucent bar uses backdrop-filter, which has to re-blur whatever scrolls beneath it and is the most expensive part of this pattern.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Scroll position and scroll direction of the content area',
  difficulty: 'beginner',
  techniques: ['position: sticky', 'Scroll direction detection', 'Threshold hysteresis', 'Transform-based hiding', 'backdrop-filter'],
  cssProperties: ['position', 'top', 'transform', 'backdrop-filter', 'height', 'transition', 'z-index'],
  jsApis: ['scroll event', 'Element.scrollTop', 'matchMedia()'],
  parameters: [
    {
      key: 'behavior',
      label: 'Behavior',
      type: 'select',
      urlKey: 'behavior',
      description: 'How the navigation bar responds to scrolling.',
      options: [
        { value: 'always', label: 'Always sticky' },
        { value: 'hide-down', label: 'Hide on scroll down' },
        { value: 'reveal-up', label: 'Reveal on scroll up' },
        { value: 'condensed', label: 'Condensed header' },
        { value: 'translucent', label: 'Translucent header' },
      ],
    },
    { key: 'threshold', label: 'Direction Threshold', type: 'number', min: 0, max: 40, step: 1, unit: 'px', urlKey: 'threshold', description: 'Scroll distance in one direction required before the bar reacts. Larger values ignore small jitters.' },
    { key: 'condenseAt', label: 'Condense After', type: 'number', min: 8, max: 160, step: 4, unit: 'px', urlKey: 'condense', description: 'Scroll offset after which the condensed and translucent bars change appearance.' },
    { key: 'duration', label: 'Duration', type: 'number', min: 80, max: 700, step: 10, unit: 'ms', urlKey: 'duration', description: 'Duration of the hide, reveal and condense transitions.' },
  ],
  defaults,
  presets: [
    { id: 'always', name: 'Always sticky', description: 'The simplest and most predictable behaviour.', values: { behavior: 'always', threshold: 8, condenseAt: 48, duration: 280 } },
    { id: 'headroom', name: 'Headroom', description: 'Hides while reading down, returns on the first upward scroll.', values: { ...defaults } },
    { id: 'condensed', name: 'Condensed', values: { behavior: 'condensed', threshold: 8, condenseAt: 40, duration: 240 } },
    { id: 'translucent', name: 'Translucent', values: { behavior: 'translucent', threshold: 8, condenseAt: 24, duration: 280 } },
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
    baselineLabel: 'Scrolls away',
    enhancedLabel: 'Sticky',
    description: 'A header that scrolls out of view forces the reader back to the top to navigate; the sticky header remains reachable.',
  },
  instruction: 'Scroll the page inside the preview, then scroll back up a little.',
  relatedPatterns: [
    { slug: 'back-to-top', reason: 'The alternative when a persistent header is too costly: a control that appears only after scrolling.' },
    { slug: 'smooth-scrolling', reason: 'Sticky headers cover content that anchor navigation scrolls to; both need a matching offset.' },
    { slug: 'sliding-indicator', reason: 'A common companion inside the bar: an indicator that glides between navigation items.' },
    { slug: 'scroll-reveal', reason: 'Another pattern driven by scroll position within the same container.' },
    { slug: 'scroll-shadows', reason: 'Shadows that appear only when content scrolls under an edge, such as a sticky header.' },
    { slug: 'scroll-progress', reason: 'A bar along the top edge that shows how far the reader has scrolled.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
