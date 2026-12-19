import { definePattern } from '@/registry/types'

export type SkeletonConfig = {
  loadTime: number
  duration: number
  stagger: number
  shimmer: boolean
  blurIn: boolean
}

export const defaults: SkeletonConfig = {
  loadTime: 1600,
  duration: 420,
  stagger: 60,
  shimmer: true,
  blurIn: true,
}

export default definePattern<SkeletonConfig>({
  id: 'skeleton-to-content',
  slug: 'skeleton-to-content',
  number: 19,
  name: 'Skeleton-to-Content Transition',
  nameStatus: 'descriptive',
  originalName: 'Skeleton handoff',
  aliases: ['Skeleton Handoff', 'Skeleton Screen', 'Skeleton Loader', 'Placeholder Loading', 'Loading Skeleton', 'Content Placeholder'],
  shortDescription: 'A loading skeleton that mirrors the final layout, then crossfades into real content without a layout shift.',
  description:
    'While data loads, grey placeholders occupy exactly the space the real content will take. When the data arrives, each placeholder crossfades into its content, optionally staggered, so the page neither jumps nor flashes. The skeleton is a promise about the final layout.',
  categories: ['loading-states', 'animations-transitions'],
  tags: ['skeleton', 'loading', 'placeholder', 'shimmer', 'crossfade', 'layout shift', 'CLS', 'perceived performance', 'stagger'],
  searchKeywords: [
    'loading skeleton',
    'skeleton screen',
    'placeholder loading',
    'shimmer',
    'prevent layout shift',
    'spinner vs skeleton',
    'content loads in smoothly',
    'skeleton fade into content',
    'cumulative layout shift loading',
  ],
  classification: {
    types: ['loading-pattern', 'transition'],
    triggers: ['page-load', 'data-update'],
    motion: ['opacity', 'blur', 'stagger'],
    platforms: ['cross-platform'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Placeholders and content share one layout, and only opacity (and optionally a small blur) changes. The shimmer animates a gradient position on small elements; for large areas prefer a transform-animated overlay.',
  },
  interactionLabel: 'Data Update',
  trigger: 'Data arriving after an initial or repeated load',
  difficulty: 'beginner',
  techniques: ['Layout-matched placeholders', 'Per-element crossfade', 'Staggered reveal', 'Shimmer gradient', 'Reserved space (no layout shift)'],
  cssProperties: ['opacity', 'filter: blur()', 'background-position', 'transition-delay', 'aspect-ratio', 'min-height'],
  jsApis: ['Element.animate()', 'IntersectionObserver', 'React Suspense'],
  parameters: [
    { key: 'loadTime', label: 'Simulated Load Time', type: 'number', min: 500, max: 4000, step: 100, unit: 'ms', urlKey: 'load', description: 'How long the skeleton is shown before the data arrives.' },
    { key: 'duration', label: 'Crossfade Duration', type: 'number', min: 100, max: 900, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of each placeholder-to-content crossfade.' },
    { key: 'stagger', label: 'Stagger', type: 'number', min: 0, max: 150, step: 5, unit: 'ms', urlKey: 'stagger', description: 'Delay between the crossfades of consecutive blocks.' },
    { key: 'shimmer', label: 'Shimmer', type: 'boolean', urlKey: 'shimmer', description: 'Sweeps a light gradient across the placeholders while loading.' },
    { key: 'blurIn', label: 'Soft Focus Reveal', type: 'boolean', urlKey: 'blur', description: 'Content arrives from a slight blur for a smoother handoff.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'subtle', name: 'Subtle', description: 'Short, simultaneous crossfade.', values: { duration: 220, stagger: 0, blurIn: false, shimmer: true } },
    { id: 'choreographed', name: 'Choreographed', description: 'A clearly visible top-to-bottom handoff.', values: { duration: 520, stagger: 110, blurIn: true, shimmer: true } },
    { id: 'slow-network', name: 'Slow Network', values: { loadTime: 3200, duration: 420, stagger: 60, shimmer: true, blurIn: true } },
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
    baselineLabel: 'Spinner, then abrupt content',
    enhancedLabel: 'Skeleton handoff',
    description: 'The baseline shows a spinner in a small box, then replaces it with the content, so the layout jumps. The skeleton reserves the final layout and fades into it.',
  },
  instruction: 'Press Reload to load the content again.',
  relatedPatterns: [
    { slug: 'shared-element-transition', reason: 'Detail content often loads in after a shared element has already arrived.' },
    { slug: 'button-to-progress', reason: 'Another transition that communicates a running load.' },
    { slug: 'doherty-threshold', reason: 'Why perceived waiting time matters: feedback should come quickly.' },
    { slug: 'scroll-reveal', reason: 'Uses a similar staggered entrance for content that is already available.' },
    { slug: 'odometer', reason: 'Numbers can count up into place once the data has arrived.' },
    { slug: 'delayed-spinner', reason: 'Waiting briefly before showing any indicator, so fast responses never flash a loader.' },
    { slug: 'progressive-image', reason: 'Placeholders for images: a blurred preview that sharpens into the full image without layout shift.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
