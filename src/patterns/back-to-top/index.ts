import { definePattern } from '@/registry/types'

export type BackToTopConfig = {
  threshold: number
  showProgress: boolean
  duration: number
  easing: string
  position: string
  moveFocus: boolean
}

export const defaults: BackToTopConfig = {
  threshold: 240,
  showProgress: true,
  duration: 700,
  easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
  position: 'right',
  moveFocus: true,
}

export default definePattern<BackToTopConfig>({
  id: 'back-to-top',
  slug: 'back-to-top',
  number: 35,
  name: 'Back-to-Top Control',
  nameStatus: 'common',
  originalName: 'Back to top',
  aliases: ['Back to Top Button', 'Scroll to Top', 'Return to Top', 'Scroll Progress Button', 'Go to Top'],
  shortDescription: 'A contextual button that appears after scrolling past a threshold and returns smoothly to the top.',
  description:
    'A compact button stays hidden near the top of a long scrolling area and fades and scales in once the reader has scrolled beyond a threshold. An optional circular ring around it shows how far through the content they are. Activating it animates back to the top and moves keyboard focus to the start of the content.',
  categories: ['scrolling', 'navigation', 'buttons-controls'],
  tags: ['scroll', 'back-to-top', 'progress', 'ring', 'floating', 'button', 'threshold', 'navigation'],
  searchKeywords: [
    'back to top',
    'scroll to top',
    'scroll progress',
    'return to top button',
    'circular scroll progress indicator',
    'floating button appears when scrolling',
    'go to top button',
  ],
  classification: {
    types: ['component-pattern', 'navigation-pattern', 'feedback-pattern'],
    triggers: ['scroll', 'click'],
    motion: ['opacity', 'scale', 'translation', 'stroke-animation'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['css-js', 'svg', 'react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote:
      'The scroll handler only reads scrollTop and updates one SVG stroke offset and a boolean. Appearance uses opacity and transform. Scroll-driven animation (animation-timeline: scroll()) could move the ring entirely off the main thread, with browser support to be checked.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Scroll position passing a threshold',
  difficulty: 'beginner',
  techniques: ['Scroll threshold', 'SVG stroke-dashoffset progress ring', 'Interruptible scroll tween', 'Focus management', 'Fade and scale entrance'],
  cssProperties: ['opacity', 'transform', 'stroke-dasharray', 'stroke-dashoffset', 'visibility', 'transition'],
  jsApis: ['scroll event', 'Element.scrollTop', 'Element.scrollTo()', 'Element.focus({ preventScroll })', 'matchMedia()'],
  parameters: [
    { key: 'threshold', label: 'Appearance Threshold', type: 'number', min: 60, max: 800, step: 10, unit: 'px', urlKey: 'threshold', description: 'How far the content must be scrolled before the button appears.' },
    { key: 'showProgress', label: 'Progress Ring', type: 'boolean', urlKey: 'ring', description: 'Shows a circular indicator of how far through the content the reader is.' },
    { key: 'duration', label: 'Return Duration', type: 'number', min: 0, max: 1600, step: 10, unit: 'ms', group: 'Return animation', urlKey: 'duration', description: 'How long the animated return takes. 0 jumps instantly.' },
    { key: 'easing', label: 'Return Easing', type: 'easing', group: 'Return animation', urlKey: 'easing', description: 'Easing curve of the animated return.' },
    {
      key: 'position',
      label: 'Position',
      type: 'segmented',
      urlKey: 'position',
      description: 'Where the button sits inside the scrolling area.',
      options: [
        { value: 'right', label: 'Right' },
        { value: 'center', label: 'Center' },
      ],
    },
    { key: 'moveFocus', label: 'Move Focus to Top', type: 'boolean', urlKey: 'focus', description: 'After returning, moves keyboard focus to the start of the content so Tab continues from there.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'minimal', name: 'Minimal', description: 'No progress ring and a short return.', values: { threshold: 320, showProgress: false, duration: 450, easing: 'cubic-bezier(0.2, 0, 0, 1)', position: 'right', moveFocus: true } },
    { id: 'eager', name: 'Eager', description: 'Appears almost immediately.', values: { threshold: 100, showProgress: true, duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', position: 'right', moveFocus: true } },
    { id: 'relaxed', name: 'Relaxed', description: 'Appears late and returns slowly.', values: { threshold: 520, showProgress: true, duration: 1100, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', position: 'center', moveFocus: true } },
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
    baselineLabel: 'Abrupt',
    enhancedLabel: 'Back-to-top control',
    description: 'The baseline pops in without transition, shows no progress and jumps instantly; the enhanced control fades in, reports progress and returns smoothly.',
  },
  instruction: 'Scroll down inside the preview, then press the button that appears.',
  relatedPatterns: [
    { slug: 'smooth-scrolling', reason: 'Back to top is the single-target case of animated anchor scrolling.' },
    { slug: 'sticky-navigation', reason: 'The alternative way to keep navigation reachable in long content.' },
    { slug: 'scroll-reveal', reason: 'Another response to scroll position, applied to content instead of controls.' },
    { slug: 'hover-feedback', reason: 'The button should provide clear hover, focus and pressed feedback.' },
    { slug: 'scroll-progress', reason: 'Another way to orient the reader of a long page: how much is read and how much remains.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
