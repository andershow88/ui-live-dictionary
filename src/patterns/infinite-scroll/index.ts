import { definePattern } from '@/registry/types'

export type InfiniteScrollConfig = {
  pageSize: number
  pages: number
  latency: number
  prefetch: number
  autoLoads: number
}

export const defaults: InfiniteScrollConfig = {
  pageSize: 5,
  pages: 5,
  latency: 900,
  prefetch: 80,
  autoLoads: 2,
}

export default definePattern<InfiniteScrollConfig>({
  id: 'infinite-scroll',
  slug: 'infinite-scroll',
  number: 64,
  name: 'Infinite Scroll',
  nameStatus: 'established',
  aliases: ['Endless Scroll', 'Endless Scrolling', 'Continuous Scroll', 'Lazy Loading List', 'Load More on Scroll'],
  shortDescription: 'The next page of a list loads automatically as the end comes into view, with a Load more button as fallback.',
  description:
    'A sentinel after the last item is observed with an IntersectionObserver whose root is the scroll container. When it approaches the visible area the next page is requested, skeleton rows hold the space and the new items fade in. A Load more button, an end-of-list message and a polite announcement keep the pattern usable for keyboard and screen reader users.',
  categories: ['scrolling', 'data-display', 'loading-states'],
  tags: ['infinite scroll', 'lazy loading', 'pagination', 'feed', 'sentinel', 'intersection observer', 'skeleton', 'load more'],
  searchKeywords: [
    'load more items when scrolling',
    'endless feed',
    'load next page on scroll',
    'automatic pagination',
    'scroll to load more',
    'infinite feed',
    'load more button',
  ],
  classification: {
    types: ['interaction-pattern', 'loading-pattern', 'component-pattern'],
    triggers: ['scroll', 'viewport-entry', 'click'],
    motion: ['opacity', 'translation', 'stagger'],
    platforms: ['cross-platform', 'touch', 'desktop'],
    environments: ['react', 'css-js', 'browser-apis'],
    performance: 'moderate',
    performanceNote:
      'IntersectionObserver avoids scroll listeners, and only opacity and transform are animated. The DOM grows with every page, so very long feeds need virtualization or removal of distant pages.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Scrolling until the sentinel at the end of the list approaches the scroll container',
  difficulty: 'intermediate',
  techniques: ['Sentinel observation', 'Skeleton placeholders', 'Request de-duplication', 'Load more fallback', 'Live region announcement', 'Staggered fade-in'],
  cssProperties: ['overflow-y', 'overscroll-behavior', 'opacity', 'transform'],
  jsApis: ['IntersectionObserver', 'Element.animate()', 'aria-busy', 'aria-live'],
  parameters: [
    { key: 'pageSize', label: 'Page Size', type: 'number', min: 3, max: 8, step: 1, unit: 'items', urlKey: 'page', description: 'How many items each request adds.' },
    { key: 'pages', label: 'Total Pages', type: 'number', min: 3, max: 8, step: 1, unit: '', urlKey: 'pages', description: 'How many pages exist in total; the first two are shown initially.' },
    { key: 'latency', label: 'Loading Latency', type: 'number', min: 200, max: 1800, step: 50, unit: 'ms', urlKey: 'latency', description: 'Simulated time a page takes to arrive.' },
    { key: 'prefetch', label: 'Prefetch Distance', type: 'number', min: 0, max: 240, step: 10, unit: 'px', urlKey: 'prefetch', description: 'How far before the end of the list the next page is requested.' },
    { key: 'autoLoads', label: 'Automatic Loads', type: 'number', min: 1, max: 4, step: 1, unit: '', urlKey: 'auto', description: 'Automatic loads before the Load more button takes over.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'eager', name: 'Eager', description: 'Prefetches early so pages are usually ready on arrival.', values: { pageSize: 6, pages: 5, latency: 500, prefetch: 200, autoLoads: 4 } },
    { id: 'slow-network', name: 'Slow Network', description: 'Long latency makes the skeleton state visible.', values: { pageSize: 4, pages: 6, latency: 1600, prefetch: 40, autoLoads: 2 } },
    { id: 'button-first', name: 'Button First', description: 'One automatic load, then an explicit button.', values: { pageSize: 5, pages: 5, latency: 700, prefetch: 80, autoLoads: 1 } },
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
    baselineLabel: 'Numbered pagination',
    enhancedLabel: 'Infinite scroll',
    description: 'Pagination replaces the list on every click and resets the position; infinite scroll appends below the content already read.',
  },
  instruction: 'Scroll the feed to its end, or use the Load more button.',
  relatedPatterns: [
    { slug: 'skeleton-to-content', reason: 'The loading rows use skeleton placeholders that match the final geometry.' },
    { slug: 'scroll-reveal', reason: 'Also uses IntersectionObserver with the scroll container as root.' },
    { slug: 'virtualized-list', reason: 'The next step for very long feeds: render only the visible rows.' },
    { slug: 'back-to-top', reason: 'Long feeds usually need a quick way back to the start.' },
    { slug: 'smooth-scrolling', reason: 'Scrolling inside a container is the shared foundation.' },
    { slug: 'pull-to-refresh', reason: 'The other end of a feed: fetching newer items at the top instead of older ones at the bottom.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
