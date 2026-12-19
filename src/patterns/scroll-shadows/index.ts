import { definePattern } from '@/registry/types'

export type ScrollShadowsConfig = {
  technique: 'css' | 'js'
  strength: number
  horizontal: boolean
}

export const defaults: ScrollShadowsConfig = {
  technique: 'css',
  strength: 0.18,
  horizontal: true,
}

export default definePattern<ScrollShadowsConfig>({
  id: 'scroll-shadows',
  slug: 'scroll-shadows',
  number: 100,
  name: 'Scroll Shadows',
  nameStatus: 'common',
  aliases: ['Scroll Edge Shadows', 'Scrollable Area Shadows', 'Scroll Affordance Shadows'],
  shortDescription: 'Soft edge shadows that appear only on the sides of a scroll area where more content exists.',
  description:
    'Scroll shadows are gradients along the edges of a scrollable container. They appear only in the directions where content continues and vanish at the ends. The demo shows the CSS-only technique (background-attachment: local) and a script variant that derives edge state from the scroll position.',
  categories: ['scrolling', 'visual-effects'],
  tags: ['scroll', 'shadow', 'gradient', 'affordance', 'overflow', 'table', 'background-attachment', 'edges'],
  searchKeywords: [
    'shadow at edge of scrollable list',
    'show there is more content to scroll',
    'background-attachment local shadows',
    'fade at the edge of a scroll area',
    'table scroll indicator',
    'scrollable container hint',
  ],
  classification: {
    types: ['visual-effect', 'implementation-technique'],
    triggers: ['scroll'],
    motion: ['opacity'],
    platforms: ['cross-platform'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote: 'Layered gradients are repainted while scrolling; the overlay variant fades four elements with opacity and reads scroll metrics only.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Scroll position of an overflowing container',
  difficulty: 'intermediate',
  techniques: ['background-attachment: local', 'Layered gradients', 'Scroll state overlays', 'ResizeObserver', 'Edge detection'],
  cssProperties: ['background-attachment', 'background', 'radial-gradient()', 'linear-gradient()', 'overflow', 'opacity'],
  jsApis: ['Element.scrollTop', 'Element.scrollLeft', 'ResizeObserver', 'scroll event'],
  parameters: [
    {
      key: 'technique',
      label: 'Technique',
      type: 'segmented',
      urlKey: 'technique',
      description: 'CSS-only layered gradients, or overlays driven by scroll state.',
      options: [
        { value: 'css', label: 'CSS only' },
        { value: 'js', label: 'Scroll state' },
      ],
    },
    { key: 'strength', label: 'Shadow Strength', type: 'number', min: 0.08, max: 0.4, step: 0.02, unit: '', urlKey: 'strength', description: 'Opacity of the shadow at the edge.' },
    { key: 'horizontal', label: 'Wide Table', type: 'boolean', urlKey: 'wide', description: 'Adds columns so the table also scrolls sideways, with left and right shadows.' },
  ],
  defaults,
  presets: [
    { id: 'css', name: 'CSS only', values: { ...defaults } },
    { id: 'state', name: 'Scroll state', description: 'Overlays faded by a script that reads the scroll position.', values: { technique: 'js', strength: 0.18, horizontal: true } },
    { id: 'vertical', name: 'Vertical only', values: { technique: 'css', strength: 0.18, horizontal: false } },
    { id: 'strong', name: 'Pronounced', values: { technique: 'css', strength: 0.32, horizontal: true } },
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
    baselineLabel: 'Hard clipping',
    enhancedLabel: 'Scroll shadows',
    description: 'A clipped table gives no hint that more rows or columns exist; edge shadows show where content continues.',
  },
  instruction: 'Scroll the table up, down and sideways inside the preview.',
  relatedPatterns: [
    { slug: 'scroll-progress', reason: 'Another passive cue tied to scroll position within a container.' },
    { slug: 'sticky-navigation', reason: 'Sticky bars add their own shadow once content scrolls beneath them.' },
    { slug: 'rubber-band-overscroll', reason: 'A different way to signal the edge of scrollable content.' },
    { slug: 'back-to-top', reason: 'Both help people orient themselves in long scrolling content.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
