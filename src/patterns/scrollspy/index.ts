import { definePattern } from '@/registry/types'

export type ScrollspyConfig = {
  activationLine: number
  scrollMs: number
  indicator: boolean
}

export const defaults: ScrollspyConfig = {
  activationLine: 20,
  scrollMs: 500,
  indicator: true,
}

export default definePattern<ScrollspyConfig>({
  id: 'scrollspy',
  slug: 'scrollspy',
  number: 62,
  name: 'Scrollspy',
  nameStatus: 'common',
  aliases: ['Table of Contents Highlighting', 'Active Section Navigation', 'Scroll-Linked Table of Contents'],
  shortDescription: 'A table of contents that highlights the section you are reading and scrolls to a section on click.',
  description:
    'Scrollspy marks the navigation entry of the section currently in view. An IntersectionObserver rooted at the scroll container watches a thin band near the top; the section inside it becomes active. Clicking an entry scrolls smoothly, keeps the highlight on the destination and moves focus to the section heading.',
  categories: ['navigation', 'scrolling'],
  tags: ['scrollspy', 'table of contents', 'intersection observer', 'aria-current', 'active link', 'sticky', 'documentation'],
  searchKeywords: [
    'highlight current section while scrolling',
    'table of contents follows scroll',
    'on this page navigation',
    'active heading in sidebar',
    'intersection observer navigation',
    'docs sidebar current section',
  ],
  classification: {
    types: ['navigation-pattern', 'interaction-pattern'],
    triggers: ['scroll', 'click'],
    motion: ['translation', 'color-transition'],
    platforms: ['desktop', 'cross-platform'],
    environments: ['css-js', 'react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'IntersectionObserver reports changes asynchronously, so no layout is read per scroll event. The indicator animates transform and height only.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Scroll position of the content, or activating a table-of-contents link',
  difficulty: 'intermediate',
  techniques: ['IntersectionObserver with a root margin band', 'position: sticky', 'aria-current', 'Highlight lock during programmatic scroll', 'Focus management'],
  cssProperties: ['position: sticky', 'transform', 'scroll-margin-top', 'transition'],
  jsApis: ['IntersectionObserver', 'Element.scrollTo()', 'HTMLElement.focus()'],
  parameters: [
    { key: 'activationLine', label: 'Activation Line', type: 'number', min: 5, max: 45, step: 1, unit: '%', urlKey: 'line', description: 'Distance of the observed band from the top of the container.' },
    { key: 'scrollMs', label: 'Jump Duration', type: 'number', min: 0, max: 1200, step: 50, unit: 'ms', urlKey: 'duration', description: 'How long the smooth scroll to a clicked section takes.' },
    { key: 'indicator', label: 'Sliding Indicator', type: 'boolean', urlKey: 'indicator', description: 'Shows a bar that slides to the active entry instead of only tinting it.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'early', name: 'Early activation', description: 'The next section becomes active as soon as it enters the top of the view.', values: { activationLine: 8, scrollMs: 500, indicator: true } },
    { id: 'tint', name: 'Tint only', values: { activationLine: 20, scrollMs: 400, indicator: false } },
    { id: 'instant', name: 'Instant jump', values: { activationLine: 20, scrollMs: 0, indicator: true } },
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
    baselineLabel: 'Static table of contents',
    enhancedLabel: 'Scrollspy',
    description: 'A static list gives no sense of position; scrollspy marks the current section and follows the reader.',
  },
  instruction: 'Scroll the page inside the preview, then click an entry in the table of contents.',
  relatedPatterns: [
    { slug: 'smooth-scrolling', reason: 'The animated jump that scrollspy links use, with the same focus handling.' },
    { slug: 'sliding-indicator', reason: 'The same sliding marker idea, applied to the active table-of-contents entry.' },
    { slug: 'sticky-navigation', reason: 'Both pin navigation inside a scrolling container.' },
    { slug: 'scroll-progress', reason: 'Another passive cue that shows where the reader is in long content.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
