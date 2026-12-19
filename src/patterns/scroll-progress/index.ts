import { definePattern } from '@/registry/types'

export type ScrollProgressConfig = {
  technique: 'auto' | 'css' | 'js'
  minutes: number
  height: number
}

export const defaults: ScrollProgressConfig = {
  technique: 'auto',
  minutes: 4,
  height: 3,
}

export default definePattern<ScrollProgressConfig>({
  id: 'scroll-progress',
  slug: 'scroll-progress',
  number: 99,
  name: 'Reading Progress Indicator',
  nameStatus: 'common',
  aliases: ['Scroll Progress Bar', 'Reading Progress Bar', 'Article Progress Bar'],
  shortDescription: 'A thin bar that fills as you scroll an article, with an estimate of the reading time left.',
  description:
    'A reading progress indicator shows how far through an article the reader is. The bar is driven by a CSS scroll-driven animation (animation-timeline) where supported and by a scroll listener that sets transform: scaleX() elsewhere; both paths behave identically. A label estimates the remaining reading time.',
  categories: ['scrolling', 'feedback-status'],
  tags: ['progress', 'scroll', 'reading', 'article', 'scroll-driven animation', 'scaleX', 'time left'],
  searchKeywords: [
    'bar at top that fills while scrolling',
    'how much of the article is left',
    'minutes left to read',
    'animation-timeline scroll',
    'progress bar follows scroll',
    'reading time remaining',
  ],
  classification: {
    types: ['feedback-pattern', 'implementation-technique'],
    triggers: ['scroll'],
    motion: ['translation'],
    platforms: ['cross-platform'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote: 'The bar animates transform only. With scroll-driven animations it needs no scroll handler; the fallback reads scrollTop and writes one transform per scroll event.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Scroll position of the article container',
  difficulty: 'beginner',
  techniques: ['CSS scroll-driven animation', 'animation-timeline: scroll()', 'Feature detection with CSS.supports', 'JavaScript scroll fallback', 'transform: scaleX()'],
  cssProperties: ['animation-timeline', 'scroll-timeline', 'timeline-scope', 'transform', 'transform-origin'],
  jsApis: ['CSS.supports()', 'Element.scrollTop', 'scroll event'],
  parameters: [
    {
      key: 'technique',
      label: 'Technique',
      type: 'segmented',
      urlKey: 'technique',
      description: 'Which path drives the bar. Auto uses CSS scroll-driven animations when the browser supports them.',
      options: [
        { value: 'auto', label: 'Auto' },
        { value: 'css', label: 'CSS' },
        { value: 'js', label: 'JavaScript' },
      ],
    },
    { key: 'minutes', label: 'Reading Time', type: 'number', min: 2, max: 12, step: 1, unit: '', urlKey: 'minutes', description: 'Total estimated reading time in minutes.' },
    { key: 'height', label: 'Bar Height', type: 'number', min: 2, max: 8, step: 1, unit: 'px', urlKey: 'height', description: 'Thickness of the progress bar.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'css-only', name: 'CSS only', description: 'Forces the scroll-driven animation path where available.', values: { technique: 'css', minutes: 4, height: 3 } },
    { id: 'js-fallback', name: 'JavaScript fallback', description: 'Forces the script path used where scroll-driven animations are missing.', values: { technique: 'js', minutes: 4, height: 3 } },
    { id: 'bold', name: 'Bold', values: { technique: 'auto', minutes: 8, height: 5 } },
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
    baselineLabel: 'No indicator',
    enhancedLabel: 'Progress bar',
    description: 'Without an indicator readers cannot judge how long an article is; the bar and time-left label answer that at a glance.',
  },
  instruction: 'Scroll the article inside the preview and watch the bar and the time-left label.',
  relatedPatterns: [
    { slug: 'back-to-top', reason: 'Often shown together: a progress cue and a way back to the start of a long page.' },
    { slug: 'sticky-navigation', reason: 'Both are scroll-driven chrome pinned to the top of the same container.' },
    { slug: 'scroll-reveal', reason: 'Another pattern driven by scroll position within a container.' },
    { slug: 'button-to-progress', reason: 'Shows progress of an action rather than of reading.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
