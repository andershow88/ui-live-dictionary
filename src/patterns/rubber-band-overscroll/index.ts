import { definePattern } from '@/registry/types'

export type RubberBandConfig = {
  resistance: number
  maxOverscroll: number
  stiffness: number
  damping: number
  friction: number
}

export const defaults: RubberBandConfig = {
  resistance: 0.55,
  maxOverscroll: 140,
  stiffness: 220,
  damping: 26,
  friction: 2.6,
}

export default definePattern<RubberBandConfig>({
  id: 'rubber-band-overscroll',
  slug: 'rubber-band-overscroll',
  number: 24,
  name: 'Rubber-Band Overscroll',
  nameStatus: 'common',
  originalName: 'Rubber band past the edge',
  aliases: ['Rubber Banding', 'Elastic Overscroll', 'Bounce Scroll', 'Elastic Scrolling', 'Overscroll Bounce', 'Pull Resistance'],
  shortDescription: 'Dragging past the end of content meets growing resistance, then springs back when released.',
  description:
    'When a scrolled list is dragged beyond its first or last item, the content keeps moving but with increasing resistance, so the distance it travels approaches a limit. On release a spring returns it to the boundary. Momentum that hits an edge turns into a small, damped bounce instead of a hard stop.',
  categories: ['scrolling', 'gestures-dragging'],
  tags: ['rubber band', 'overscroll', 'elastic', 'bounce', 'resistance', 'spring', 'momentum', 'scroll', 'boundary', 'drag'],
  searchKeywords: [
    'rubber band',
    'overscroll',
    'elastic scroll',
    'bounce scroll',
    'bounce at the end of a list',
    'elastic resistance when dragging',
    'pull past the edge',
    'ios scroll bounce',
    'overscroll effect',
  ],
  classification: {
    types: ['interaction-pattern', 'gesture', 'microinteraction'],
    triggers: ['drag', 'scroll', 'keyboard'],
    motion: ['translation', 'spring', 'inertia'],
    platforms: ['mobile', 'touch', 'desktop', 'pointer'],
    environments: ['css-js', 'react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote:
      'A single content element is translated with transform on pointer and frame updates; the frame loop only runs while momentum or the spring is active.',
  },
  interactionLabel: 'Scroll Interaction',
  trigger: 'Dragging or wheel-scrolling beyond the first or last item',
  difficulty: 'advanced',
  techniques: ['Resistance function', 'Spring-back', 'Momentum scrolling', 'Pointer capture', 'Wheel handling', 'Velocity tracking'],
  cssProperties: ['transform', 'overscroll-behavior', 'touch-action', 'will-change'],
  jsApis: ['Pointer Events', 'WheelEvent', 'requestAnimationFrame()', 'setPointerCapture()'],
  parameters: [
    { key: 'resistance', label: 'Resistance Coefficient', type: 'number', min: 0.15, max: 1.2, step: 0.05, unit: '', urlKey: 'c', description: 'The constant c in the resistance formula; higher values let the content follow the finger further.' },
    { key: 'maxOverscroll', label: 'Maximum Overscroll', type: 'number', min: 40, max: 260, step: 5, unit: 'px', urlKey: 'max', description: 'The distance d the content can never exceed, however far the finger moves.' },
    { key: 'stiffness', label: 'Spring Stiffness', type: 'number', min: 80, max: 600, step: 10, unit: '', group: 'Spring-back', urlKey: 'stiffness', description: 'How strongly the content is pulled back to the boundary.' },
    { key: 'damping', label: 'Spring Damping', type: 'number', min: 8, max: 60, step: 1, unit: '', group: 'Spring-back', urlKey: 'damping', description: 'Lower damping lets the content bounce before it settles.' },
    { key: 'friction', label: 'Momentum Friction', type: 'number', min: 1, max: 6, step: 0.1, unit: '', group: 'Spring-back', urlKey: 'friction', description: 'How quickly a flick slows down; lower values coast further and hit the edge harder.' },
  ],
  defaults,
  presets: [
    { id: 'ios-like', name: 'Balanced', description: 'Moderate resistance with a short, damped bounce.', values: { ...defaults } },
    { id: 'tight', name: 'Tight', description: 'Heavy resistance and a fast return.', values: { resistance: 0.3, maxOverscroll: 80, stiffness: 360, damping: 32, friction: 3.2 } },
    { id: 'loose', name: 'Loose', description: 'Content follows the finger further.', values: { resistance: 0.9, maxOverscroll: 200, stiffness: 160, damping: 22, friction: 2.2 } },
    { id: 'bouncy', name: 'Bouncy', values: { resistance: 0.6, maxOverscroll: 160, stiffness: 200, damping: 12, friction: 2.4 } },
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
    baselineLabel: 'Hard stop',
    enhancedLabel: 'Rubber band',
    description: 'A hard stop ends all movement at the boundary; the elastic version resists progressively and springs back.',
  },
  instruction: 'Drag the list past its top or bottom edge, or scroll with the mouse wheel.',
  relatedPatterns: [
    { slug: 'smooth-scrolling', reason: 'Another way of making scrolling feel physical and continuous.' },
    { slug: 'swipe-actions', reason: 'Uses the same resistance idea when a row is pulled past its reveal width.' },
    { slug: 'drag-lift', reason: 'Shares pointer capture and spring-based release behaviour.' },
    { slug: 'cover-flow', reason: 'A drag-driven carousel that also snaps with velocity.' },
    { slug: 'pull-to-refresh', reason: 'Overscroll put to work: pulling past the top edge triggers a refresh.' },
    { slug: 'bottom-sheet', reason: 'A sheet that stretches with resistance when dragged past its tallest detent.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
