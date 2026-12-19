import { definePattern } from '@/registry/types'

export type SmoothScrollingConfig = {
  duration: number
  easing: string
  offset: number
  moveFocus: boolean
}

export const defaults: SmoothScrollingConfig = {
  duration: 800,
  easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
  offset: 16,
  moveFocus: true,
}

export default definePattern<SmoothScrollingConfig>({
  id: 'smooth-scrolling',
  slug: 'smooth-scrolling',
  number: 34,
  name: 'Smooth Scrolling',
  nameStatus: 'established',
  originalName: 'Smooth scrolling',
  aliases: ['Smooth Scroll', 'Anchor Scrolling', 'Scroll to Section', 'Animated Anchor Links', 'scroll-behavior: smooth', 'Smooth Anchor Navigation'],
  shortDescription: 'Anchor links glide to their section inside a scroll area instead of jumping, without taking over the scroll wheel.',
  description:
    'Clicking an entry in a table of contents animates the scroll position to the target section instead of jumping to it, so the reader can see where they are going. The animation is brief, can be interrupted by the user, respects reduced motion, and the active section is highlighted as the content moves. It does not override ordinary wheel or touch scrolling.',
  categories: ['scrolling', 'navigation'],
  tags: ['scroll', 'anchor', 'smooth', 'table-of-contents', 'scroll-spy', 'scroll-behavior', 'section', 'navigation'],
  searchKeywords: [
    'smooth scroll',
    'anchor scroll',
    'scroll to section',
    'animated anchor links',
    'scroll-behavior smooth',
    'table of contents scroll',
    'jump link animation',
    'scrollIntoView smooth',
  ],
  classification: {
    types: ['interaction-pattern', 'navigation-pattern'],
    triggers: ['click'],
    motion: ['translation', 'inertia'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['native-css', 'css-js', 'browser-apis', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Scrolling by script moves the compositor-driven scroll offset only; there is no layout work. The native scroll-behavior: smooth lets the browser animate it. A custom tween (as in this demo) updates scrollTop once per frame.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Activating an in-page link that targets a section of a scrolling container',
  difficulty: 'beginner',
  techniques: ['scroll-behavior: smooth', 'Element.scrollIntoView()', 'Scroll tween', 'Scroll spy', 'scroll-margin / scroll-padding offset', 'Interruptible animation'],
  cssProperties: ['scroll-behavior', 'scroll-margin-top', 'scroll-padding-top', 'overscroll-behavior'],
  jsApis: ['Element.scrollTo()', 'Element.scrollIntoView()', 'scroll event', 'Element.focus({ preventScroll })', 'matchMedia()'],
  parameters: [
    { key: 'duration', label: 'Duration', type: 'number', min: 0, max: 1600, step: 10, unit: 'ms', urlKey: 'duration', description: 'How long the scroll animation takes. Native smooth scrolling does not expose this; a script tween does.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'The easing curve of the scroll animation.' },
    { key: 'offset', label: 'Top Offset', type: 'number', min: 0, max: 64, step: 2, unit: 'px', urlKey: 'offset', description: 'Space left above the target section, like scroll-margin-top.' },
    { key: 'moveFocus', label: 'Move Focus to Section', type: 'boolean', urlKey: 'focus', description: 'Moves keyboard focus to the target heading after the scroll, so the next Tab continues from there.' },
  ],
  defaults,
  presets: [
    { id: 'smooth', name: 'Smooth', values: { ...defaults } },
    { id: 'quick', name: 'Quick', description: 'Short and brisk, for dense documentation.', values: { duration: 380, easing: 'cubic-bezier(0.2, 0, 0, 1)', offset: 16, moveFocus: true } },
    { id: 'cinematic', name: 'Cinematic', description: 'Slow and dramatic; use sparingly.', values: { duration: 1400, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', offset: 24, moveFocus: true } },
    { id: 'instant', name: 'Instant', description: 'No animation, equivalent to the default browser jump.', values: { duration: 0, easing: 'linear', offset: 16, moveFocus: true } },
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
    baselineLabel: 'Instant jump',
    enhancedLabel: 'Smooth scroll',
    description: 'An instant jump gives no sense of where the target sits in the document; a short animation preserves spatial context.',
  },
  instruction: 'Click entries in the table of contents. Scrolling with the wheel interrupts the animation.',
  relatedPatterns: [
    { slug: 'sticky-navigation', reason: 'A sticky header covers anchor targets, so both need a matching scroll offset.' },
    { slug: 'back-to-top', reason: 'A single-target version of the same idea: a smooth return to the top.' },
    { slug: 'rubber-band-overscroll', reason: 'Another pattern that shapes how scrolling feels, through physics at the edges.' },
    { slug: 'sliding-indicator', reason: 'A sliding indicator can mark the active section in the table of contents.' },
    { slug: 'scrollspy', reason: 'Navigation that highlights the section in view and scrolls smoothly to the one chosen.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
