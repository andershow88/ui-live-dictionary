import { definePattern } from '@/registry/types'

export type StagedFocusConfig = {
  scene: 'palette' | 'modal'
  dimming: number
  blur: number
  duration: number
  stagger: number
  elevation: boolean
}

export const defaults: StagedFocusConfig = {
  scene: 'palette',
  dimming: 0.4,
  blur: 6,
  duration: 360,
  stagger: 45,
  elevation: true,
}

export default definePattern<StagedFocusConfig>({
  id: 'staged-focus',
  slug: 'staged-focus',
  number: 18,
  name: 'Staged Focus Transition',
  nameStatus: 'descriptive',
  originalName: 'Stage the focus',
  aliases: ['Focus Modal', 'Spotlight Modal', 'Background Dimming', 'Choreographed Modal', 'Command Palette Animation', 'Focus Mode'],
  shortDescription: 'Attention moves to a modal or palette in deliberate stages: dim, blur, elevate, then reveal content.',
  description:
    'Instead of letting a modal or command palette appear all at once, the interface directs attention through a short sequence. The background dims and blurs to recede, the focused surface rises with elevation, and its contents appear one after another.',
  categories: ['animations-transitions', 'layout-components', 'visual-effects'],
  tags: ['focus', 'modal', 'dialog', 'command palette', 'dimming', 'scrim', 'blur', 'elevation', 'stagger', 'sequencing'],
  searchKeywords: [
    'focus modal',
    'dim background',
    'spotlight modal',
    'command palette animation',
    'blur background behind modal',
    'modal overlay animation',
    'staggered modal content',
    'cmd k palette',
    'draw attention to dialog',
  ],
  classification: {
    types: ['transition', 'visual-effect', 'component-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['opacity', 'blur', 'scale', 'translation', 'stagger'],
    platforms: ['desktop', 'keyboard', 'cross-platform'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'moderate',
    performanceNote:
      'Dimming, scaling and opacity are compositor-friendly. Blurring the background re-rasterises a potentially large area, so keep the radius modest and apply it to a single layer.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Opening a modal or command palette (button, keyboard shortcut)',
  difficulty: 'intermediate',
  techniques: ['Sequenced transitions', 'Scrim (background dimming)', 'Backdrop blur', 'Elevation with shadow and scale', 'Staggered reveal', 'Focus management'],
  cssProperties: ['opacity', 'filter: blur()', 'backdrop-filter', 'transform', 'box-shadow', 'transition-delay', 'inert'],
  jsApis: ['HTMLDialogElement.showModal()', 'inert attribute', 'KeyboardEvent', 'focus()'],
  parameters: [
    {
      key: 'scene',
      label: 'Scene',
      type: 'segmented',
      options: [
        { value: 'palette', label: 'Command palette' },
        { value: 'modal', label: 'Share dialog' },
      ],
      urlKey: 'scene',
      description: 'The focused surface that is staged.',
    },
    { key: 'dimming', label: 'Background Dimming', type: 'number', min: 0, max: 0.8, step: 0.05, unit: '', urlKey: 'dim', description: 'Opacity of the scrim behind the focused surface.' },
    { key: 'blur', label: 'Background Blur', type: 'number', min: 0, max: 14, step: 1, unit: 'px', urlKey: 'blur', description: 'Blur radius applied to the interface behind.' },
    { key: 'duration', label: 'Duration', type: 'number', min: 120, max: 900, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the dimming and elevation stages.' },
    { key: 'stagger', label: 'Content Stagger', type: 'number', min: 0, max: 140, step: 5, unit: 'ms', urlKey: 'stagger', description: 'Delay between each item of the focused surface appearing.' },
    { key: 'elevation', label: 'Elevation', type: 'boolean', urlKey: 'elevation', description: 'Lifts the surface with shadow and scale and lets the background recede.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'subtle', name: 'Subtle', description: 'Light dimming, no heavy blur.', values: { dimming: 0.2, blur: 2, duration: 240, stagger: 25, elevation: true } },
    { id: 'cinematic', name: 'Cinematic', description: 'Deep dimming and a slow, clearly separated sequence.', values: { dimming: 0.6, blur: 10, duration: 620, stagger: 90, elevation: true } },
    { id: 'snappy', name: 'Snappy', values: { dimming: 0.35, blur: 4, duration: 200, stagger: 0, elevation: false } },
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
    baselineLabel: 'Instant popup',
    enhancedLabel: 'Staged focus',
    description: 'The baseline pops the surface into place over an unchanged interface. The staged version dims, blurs and elevates before revealing the content.',
  },
  instruction: 'Open the surface with the button, then press Escape to close it.',
  relatedPatterns: [
    { slug: 'shared-element-transition', reason: 'An expanded detail view often uses the same dimming and focus handling.' },
    { slug: 'origin-aware-menu', reason: 'Another surface that appears relative to its trigger.' },
    { slug: 'dropdown-menu', reason: 'The lighter, non-modal sibling of a focused surface.' },
    { slug: 'mask-reveal', reason: 'An alternative way to reveal content during the sequence.' },
    { slug: 'hick-hyman-law', reason: 'Removing competing choices behind the modal reduces decision effort.' },
    { slug: 'modal-dialog', reason: 'The dialog the stages lead into: focus moves inside, stays there and returns to the trigger when it closes.' },
    { slug: 'product-tour', reason: 'Guiding attention to one element at a time across a sequence of steps.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
