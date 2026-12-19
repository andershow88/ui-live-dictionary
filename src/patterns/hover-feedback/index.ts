import { definePattern } from '@/registry/types'

export type HoverFeedbackConfig = {
  treatment: string
  intensity: number
  duration: number
  easing: string
  pressFeedback: boolean
}

export const defaults: HoverFeedbackConfig = {
  treatment: 'background',
  intensity: 1,
  duration: 150,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
  pressFeedback: true,
}

export default definePattern<HoverFeedbackConfig>({
  id: 'hover-feedback',
  slug: 'hover-feedback',
  number: 2,
  name: 'Hover Feedback',
  nameStatus: 'descriptive',
  originalName: 'Hover feedback',
  aliases: ['Hover State', 'Hover Effect', 'Hover Treatment', 'Mouse Over Effect', 'Interactive Feedback', 'Underline Sweep', 'Animated Link Underline'],
  shortDescription: 'Subtle background, elevation, scale, border, colour or underline changes that show an element is interactive.',
  description:
    'When the pointer rests on an interactive element, a small and quick visual change confirms that the element is a target and that it can be activated. This pattern compares the common treatments — background, elevation, scale, border and colour — on realistic controls, with adjustable timing and easing. For text links, an underline sweep draws an underline in from the left on hover and keyboard focus and lets it leave to the right.',
  categories: ['microinteractions', 'buttons-controls', 'hover-pointer'],
  tags: ['hover', 'feedback', 'affordance', 'transition', 'state', 'button', 'list row', 'card', 'elevation', 'underline', 'link'],
  searchKeywords: [
    'hover',
    'hover state',
    'hover effect',
    'mouse over',
    'button hover',
    'card hover lift',
    'list row highlight',
    'subtle hover animation',
    'underline sweep',
    'animated link underline',
    'link underline on hover',
  ],
  classification: {
    types: ['microinteraction', 'feedback-pattern'],
    triggers: ['hover', 'press', 'focus'],
    motion: ['color-transition', 'scale', 'translation'],
    platforms: ['desktop', 'pointer'],
    environments: ['native-css', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Background, border and colour changes repaint a single element; transform changes can be composited. Keep transitions on a short list of properties instead of “all”.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer entering and leaving an interactive element',
  difficulty: 'beginner',
  techniques: ['CSS transitions', 'State-based styling', 'Elevation through shadow', 'Transform feedback', 'Underline sweep with transform-origin'],
  cssProperties: ['transition', 'background-color', 'box-shadow', 'transform', 'transform-origin', 'border-color', 'color'],
  jsApis: ['Pointer Events'],
  parameters: [
    {
      key: 'treatment',
      label: 'Hover Treatment',
      type: 'select',
      options: [
        { value: 'background', label: 'Background' },
        { value: 'elevation', label: 'Elevation' },
        { value: 'scale', label: 'Scale' },
        { value: 'border', label: 'Border' },
        { value: 'color', label: 'Colour' },
        { value: 'underline', label: 'Underline sweep' },
        { value: 'combined', label: 'Combined' },
      ],
      urlKey: 'treatment',
      description: 'Which visual property changes while the pointer is over an element. Underline sweep applies to text links.',
    },
    { key: 'intensity', label: 'Intensity', type: 'number', min: 0.5, max: 2, step: 0.1, unit: '×', urlKey: 'intensity', description: 'Scales how strong every change is (tint strength, shadow depth, scale and lift, underline thickness).' },
    { key: 'duration', label: 'Duration', type: 'number', min: 0, max: 600, step: 10, unit: 'ms', group: 'Timing', urlKey: 'duration', description: 'How long the transition between rest and hover takes.' },
    { key: 'easing', label: 'Easing', type: 'easing', group: 'Timing', urlKey: 'easing', description: 'The timing curve of the transition.' },
    { key: 'pressFeedback', label: 'Press Feedback', type: 'boolean', urlKey: 'press', description: 'Adds a slight scale-down while a row, card or button is pressed.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'Quiet tint for dense lists and tables.', values: { treatment: 'background', intensity: 0.8, duration: 120, easing: 'ease-out' } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'lifted', name: 'Lifted', description: 'Elevation and a small lift for cards.', values: { treatment: 'elevation', intensity: 1.2, duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
    { id: 'playful', name: 'Playful', description: 'Scale with a slight overshoot.', values: { treatment: 'scale', intensity: 1.4, duration: 260, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' } },
    { id: 'combined', name: 'Combined', values: { treatment: 'combined', intensity: 1, duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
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
    baselineLabel: 'No hover feedback',
    enhancedLabel: 'With hover feedback',
    description: 'Without feedback, nothing indicates which elements are interactive until they are clicked.',
  },
  instruction: 'Move your pointer over the rows, the card and the buttons. Change the treatment in the inspector; Underline sweep switches to text links.',
  relatedPatterns: [
    { slug: 'magnetic-button', reason: 'Extends hover feedback with proximity-based movement.' },
    { slug: 'pointer-spotlight', reason: 'A hover treatment that follows the pointer position within a surface.' },
    { slug: 'tilt-card', reason: 'A richer card hover that rotates in perspective.' },
    { slug: 'custom-cursor', reason: 'Moves hover feedback into a cursor that changes over interactive elements.' },
    { slug: 'tooltip', reason: 'A short label that appears when the pointer rests on a control or it receives keyboard focus.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
