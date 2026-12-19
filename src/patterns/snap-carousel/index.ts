import { definePattern } from '@/registry/types'

export type SnapCarouselConfig = {
  perPage: number
  peek: number
  gap: number
  strictness: 'mandatory' | 'proximity'
}

export const defaults: SnapCarouselConfig = {
  perPage: 2,
  peek: 56,
  gap: 16,
  strictness: 'mandatory',
}

export default definePattern<SnapCarouselConfig>({
  id: 'snap-carousel',
  slug: 'snap-carousel',
  number: 96,
  name: 'Scroll-Snap Carousel',
  nameStatus: 'descriptive',
  aliases: ['CSS Scroll Snap Carousel', 'Horizontal Card Carousel', 'Snap Scrolling Row'],
  shortDescription: 'A horizontal row of cards that settles on a snap point, with previous/next buttons and page dots.',
  description:
    'The cards sit in their own scroll container with CSS scroll snapping, so any swipe, drag or key press ends with a card aligned to the edge. A partly visible next card hints at more content, buttons and dots move by one page, and nothing advances on its own.',
  categories: ['layout-components', 'scrolling', 'gestures-dragging'],
  tags: ['carousel', 'scroll snap', 'horizontal scroll', 'cards', 'pagination dots', 'peek', 'slider', 'swipe'],
  searchKeywords: ['horizontal scrolling cards', 'css scroll snap example', 'carousel without javascript library', 'swipe row of cards', 'next card peeks out', 'snap to card when scrolling'],
  classification: {
    types: ['component-pattern', 'interaction-pattern'],
    triggers: ['scroll', 'swipe', 'drag', 'keyboard', 'click'],
    motion: ['translation', 'inertia'],
    platforms: ['cross-platform', 'touch', 'keyboard'],
    environments: ['native-css', 'react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'Snapping and momentum are handled by the browser’s scrolling machinery. The only script is a scroll listener that updates state when the current page changes.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Swiping, dragging or arrow keys on the row, or the previous/next buttons and dots',
  difficulty: 'intermediate',
  techniques: ['CSS scroll snapping', 'Peek affordance', 'Programmatic smooth scrolling', 'Scroll-derived pagination', 'Pointer drag with snap-back'],
  cssProperties: ['scroll-snap-type', 'scroll-snap-align', 'scroll-behavior', 'overscroll-behavior-x', 'scroll-padding'],
  jsApis: ['Element.scrollTo()', 'scroll event', 'Pointer Events', 'KeyboardEvent'],
  parameters: [
    { key: 'perPage', label: 'Cards per Page', type: 'number', min: 1, max: 3, step: 1, unit: 'items', urlKey: 'per', description: 'How many cards fit fully in the visible row; the buttons move by this many.' },
    { key: 'peek', label: 'Peek of Next Card', type: 'number', min: 16, max: 120, step: 4, unit: 'px', urlKey: 'peek', description: 'How much of the next card stays visible as a hint.' },
    { key: 'gap', label: 'Gap', type: 'number', min: 8, max: 28, step: 2, unit: 'px', urlKey: 'gap', description: 'Space between cards.' },
    {
      key: 'strictness',
      label: 'Snap Strictness',
      type: 'segmented',
      options: [
        { value: 'mandatory', label: 'Mandatory' },
        { value: 'proximity', label: 'Proximity' },
      ],
      urlKey: 'snap',
      description: 'Mandatory always settles on a snap point; proximity only when the scroll ends close to one.',
    },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'single', name: 'Single card', description: 'One card per page with a generous peek.', values: { perPage: 1, peek: 72, gap: 16, strictness: 'mandatory' } },
    { id: 'dense', name: 'Dense shelf', description: 'Three small cards, loose snapping.', values: { perPage: 3, peek: 40, gap: 12, strictness: 'proximity' } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'No snapping',
    enhancedLabel: 'Scroll snap',
    description: 'Without snapping the row stops wherever a gesture ends, cutting cards in half; with snapping it always settles on a card.',
  },
  instruction: 'Drag the row, use the arrow buttons, or focus the row and press Left and Right Arrow.',
  relatedPatterns: [
    { slug: 'cover-flow', reason: 'Another horizontal item browser that snaps to the nearest item, with a 3D presentation.' },
    { slug: 'smooth-scrolling', reason: 'The programmatic smooth scrolling used by the buttons and dots.' },
    { slug: 'rubber-band-overscroll', reason: 'What happens at the ends of a scroller on some platforms.' },
    { slug: 'container-query-card', reason: 'Cards in a carousel often restyle themselves with container queries.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
