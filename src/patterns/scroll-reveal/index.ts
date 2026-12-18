import { definePattern } from '@/registry/types'

export type ScrollRevealConfig = {
  effect: string
  threshold: number
  duration: number
  distance: number
  stagger: number
  once: boolean
  easing: string
}

export const defaults: ScrollRevealConfig = {
  effect: 'slide',
  threshold: 0.25,
  duration: 600,
  distance: 28,
  stagger: 90,
  once: true,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
}

export default definePattern<ScrollRevealConfig>({
  id: 'scroll-reveal',
  slug: 'scroll-reveal',
  number: 32,
  name: 'Scroll-Triggered Reveal',
  nameStatus: 'common',
  originalName: 'Scroll reveal',
  aliases: ['Scroll Reveal', 'Reveal on Scroll', 'Animate on Scroll', 'Fade In on Scroll', 'Viewport Entry Animation', 'Scroll Animation'],
  shortDescription: 'Elements fade, slide, scale or unblur into place as they enter the visible area of a scroll container.',
  description:
    'Elements start in a hidden state and transition to their final state when an IntersectionObserver reports that enough of them is visible inside the scrolling viewport. The visibility threshold, duration, travel distance and a stagger delay between elements that appear together can be tuned, and the reveal can run once or every time an element re-enters.',
  categories: ['scrolling', 'animations-transitions'],
  tags: ['scroll', 'reveal', 'viewport', 'intersection', 'fade', 'slide', 'scale', 'blur', 'stagger', 'entrance'],
  searchKeywords: [
    'scroll reveal',
    'animate on scroll',
    'fade in on scroll',
    'intersection observer',
    'elements appear when scrolling',
    'reveal when visible',
    'staggered entrance on scroll',
    'lazy animation on scroll',
  ],
  classification: {
    types: ['animation-technique', 'visual-effect'],
    triggers: ['scroll', 'viewport-entry'],
    motion: ['opacity', 'translation', 'scale', 'blur', 'stagger'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['css-js', 'browser-apis', 'react', 'native-css'],
    performance: 'lightweight',
    performanceNote:
      'IntersectionObserver reports visibility off the main scroll path, so no scroll listener or layout reads are needed. Opacity and transform are compositor-friendly; filter: blur() is more expensive and should be limited to a few elements at a time.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'An element crossing the visibility threshold of the scrolling viewport',
  difficulty: 'beginner',
  techniques: ['IntersectionObserver', 'Hidden/visible state classes', 'Stagger delay', 'CSS transitions', 'Scroll-driven animations (alternative)'],
  cssProperties: ['opacity', 'transform', 'filter', 'transition', 'animation-timeline', 'animation-range'],
  jsApis: ['IntersectionObserver', 'IntersectionObserverEntry.intersectionRatio', 'matchMedia()'],
  parameters: [
    {
      key: 'effect',
      label: 'Effect',
      type: 'select',
      urlKey: 'effect',
      description: 'The visual treatment applied to hidden elements.',
      options: [
        { value: 'fade', label: 'Fade' },
        { value: 'slide', label: 'Slide up' },
        { value: 'scale', label: 'Scale' },
        { value: 'blur', label: 'Blur' },
        { value: 'blur-slide', label: 'Blur + slide' },
      ],
    },
    { key: 'threshold', label: 'Visibility Threshold', type: 'number', min: 0, max: 1, step: 0.05, unit: '', urlKey: 'threshold', description: 'Fraction of the element that must be visible before it is revealed (IntersectionObserver threshold).' },
    { key: 'duration', label: 'Duration', type: 'number', min: 150, max: 1400, step: 10, unit: 'ms', group: 'Timing', urlKey: 'duration', description: 'How long each element takes to reach its final state.' },
    { key: 'easing', label: 'Easing', type: 'easing', group: 'Timing', urlKey: 'easing', description: 'The easing curve of the reveal transition.' },
    { key: 'stagger', label: 'Stagger', type: 'number', min: 0, max: 300, step: 10, unit: 'ms', group: 'Timing', urlKey: 'stagger', description: 'Delay between elements that become visible at the same time. 0 reveals them together.' },
    { key: 'distance', label: 'Slide Distance', type: 'number', min: 0, max: 80, step: 2, unit: 'px', urlKey: 'distance', description: 'How far elements travel for the slide effects.' },
    { key: 'once', label: 'Reveal Once', type: 'boolean', urlKey: 'once', description: 'On: an element stays revealed. Off: it hides again when it leaves and animates again on re-entry.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'A quiet fade for dense, content-heavy pages.', values: { effect: 'fade', threshold: 0.15, duration: 400, distance: 12, stagger: 40, once: true, easing: 'cubic-bezier(0.2, 0, 0, 1)' } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'expressive', name: 'Expressive', description: 'Blur, travel and a pronounced stagger that repeats.', values: { effect: 'blur-slide', threshold: 0.3, duration: 900, distance: 48, stagger: 140, once: false, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
    { id: 'snappy', name: 'Snappy', values: { effect: 'scale', threshold: 0.2, duration: 320, distance: 16, stagger: 50, once: true, easing: 'cubic-bezier(0.5, 1, 0.89, 1)' } },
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
    baselineLabel: 'Everything static',
    enhancedLabel: 'Revealed on scroll',
    description: 'Without a reveal, all content is simply present and new content arrives with no sense of progression; with it, each element announces itself as it enters the viewport.',
  },
  instruction: 'Scroll the page inside the preview with your mouse wheel or trackpad.',
  relatedPatterns: [
    { slug: 'mask-reveal', reason: 'Another reveal technique, using clipping masks instead of opacity.' },
    { slug: 'skeleton-to-content', reason: 'Also staggers content into place, but triggered by data arriving rather than scrolling.' },
    { slug: 'sticky-navigation', reason: 'Another scroll-dependent pattern that reacts to scroll position and direction.' },
    { slug: 'back-to-top', reason: 'Often appears alongside long, scroll-revealed pages.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})

