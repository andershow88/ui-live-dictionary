import { definePattern } from '@/registry/types'

export type ProgressiveImageConfig = {
  loadTime: number
  blur: number
  fade: number
  lazy: boolean
}

export const defaults: ProgressiveImageConfig = {
  loadTime: 1200,
  blur: 24,
  fade: 500,
  lazy: true,
}

export default definePattern<ProgressiveImageConfig>({
  id: 'progressive-image',
  slug: 'progressive-image',
  number: 78,
  name: 'Progressive Image Loading',
  nameStatus: 'common',
  aliases: ['Blur-Up Image', 'LQIP', 'Low-Quality Image Placeholder', 'Blur-Up Image Loading'],
  shortDescription: 'A reserved box with a blurred placeholder that crossfades into the full image, with no layout shift.',
  description:
    'Each image sits in a box with its final aspect ratio and shows a blurred, low-detail placeholder first. When the full image has loaded it crossfades in place, so nothing around it moves. Images below the fold are loaded lazily, only when the reader approaches them. All images in the demo are generated locally.',
  categories: ['loading-states', 'visual-effects'],
  tags: ['image', 'lazy loading', 'placeholder', 'blur', 'LQIP', 'aspect ratio', 'CLS', 'layout shift', 'crossfade'],
  searchKeywords: ['blurred image placeholder', 'blur up image loading', 'image loads without layout shift', 'lazy load images', 'low quality image placeholder', 'reserve space for images'],
  classification: {
    types: ['loading-pattern', 'visual-effect'],
    triggers: ['page-load', 'viewport-entry'],
    motion: ['opacity', 'blur'],
    platforms: ['cross-platform'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote: 'The box is reserved, so nothing reflows; only opacity animates and the blur is a static filter on a small placeholder.',
  },
  interactionLabel: 'State Transition',
  trigger: 'An image finishing loading, or approaching the viewport',
  difficulty: 'intermediate',
  techniques: ['Aspect-ratio reservation', 'Blurred low-quality placeholder', 'Opacity crossfade', 'Lazy loading', 'IntersectionObserver'],
  cssProperties: ['aspect-ratio', 'filter: blur()', 'opacity', 'object-fit'],
  jsApis: ['IntersectionObserver', 'HTMLImageElement.decode()', 'loading="lazy"'],
  parameters: [
    { key: 'loadTime', label: 'Simulated Load Time', type: 'number', min: 400, max: 3000, step: 100, unit: 'ms', urlKey: 'load', description: 'How long each image takes to load (varies slightly per image).' },
    { key: 'blur', label: 'Placeholder Blur', type: 'number', min: 0, max: 40, step: 1, unit: 'px', urlKey: 'blur', description: 'Blur radius of the low-detail placeholder.' },
    { key: 'fade', label: 'Crossfade', type: 'number', min: 100, max: 1200, step: 20, unit: 'ms', urlKey: 'fade', description: 'Length of the placeholder-to-image crossfade.' },
    { key: 'lazy', label: 'Lazy Loading', type: 'boolean', urlKey: 'lazy', description: 'Load images below the fold only when they approach the viewport.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'slow', name: 'Slow Connection', values: { loadTime: 2400, blur: 28, fade: 700, lazy: true } },
    { id: 'quick', name: 'Quick', values: { loadTime: 600, blur: 16, fade: 300, lazy: true } },
    { id: 'eager', name: 'Eager Loading', values: { loadTime: 1200, blur: 24, fade: 500, lazy: false } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: true, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Pop-in, layout shift',
    enhancedLabel: 'Blur-up, reserved box',
    description: 'The baseline reserves no space, so each image that arrives pushes the text down; the enhanced version reserves the box and crossfades from a blurred placeholder.',
  },
  instruction: 'Scroll the article and watch the placeholders resolve into images.',
  relatedPatterns: [
    { slug: 'skeleton-to-content', reason: 'The same principle for text and data: reserve the final layout, then crossfade into content.' },
    { slug: 'scroll-reveal', reason: 'Another viewport-driven reveal that responds to scrolling.' },
    { slug: 'delayed-spinner', reason: 'Loading feedback for requests that vary widely in duration.' },
    { slug: 'mask-reveal', reason: 'Another way to reveal an image, through a mask instead of a crossfade.' },
    { slug: 'doherty-threshold', reason: 'Why quick perceived response matters while content loads.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
