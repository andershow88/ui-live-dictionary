import { definePattern } from '@/registry/types'

export type FocusVisibleConfig = {
  ringWidth: number
  ringOffset: number
  transitionMs: number
  scrollPadding: boolean
}

export const defaults: FocusVisibleConfig = {
  ringWidth: 2,
  ringOffset: 2,
  transitionMs: 140,
  scrollPadding: true,
}

export default definePattern<FocusVisibleConfig>({
  id: 'focus-visible',
  slug: 'focus-visible',
  number: 94,
  name: 'Visible Focus Indicator',
  nameStatus: 'descriptive',
  aliases: ['Focus Ring', ':focus-visible', 'Keyboard Focus Outline'],
  shortDescription: 'A high-contrast focus ring that appears for keyboard navigation but not for mouse clicks.',
  description:
    'The focus indicator shows keyboard users where they are. Using :focus-visible (or the same input-modality heuristic in script) the ring is drawn for keyboard focus and text fields, but not when a button is clicked with a mouse. The ring is a thick outline with an offset, and sticky headers must not hide the focused element.',
  categories: ['accessibility', 'microinteractions'],
  tags: ['focus', 'focus-visible', 'keyboard', 'outline', 'ring', 'sticky header', 'scroll padding', 'input modality'],
  searchKeywords: [
    'focus ring keyboard only',
    'remove outline on click',
    'outline none accessibility',
    'show focus when tabbing',
    'sticky header covers focused element',
    'highlight focused button',
  ],
  classification: {
    types: ['accessibility-pattern', 'microinteraction'],
    triggers: ['focus', 'keyboard'],
    motion: ['translation', 'opacity'],
    platforms: ['desktop', 'keyboard'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote: 'A ring is an outline; the travelling ring in the demo animates one element with transform and size, and reads layout once per focus change.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Keyboard focus movement; not shown for mouse clicks on buttons',
  difficulty: 'beginner',
  techniques: [':focus-visible', 'Input modality tracking', 'Outline with offset', 'scroll-padding', 'Focus token'],
  cssProperties: ['outline', 'outline-offset', 'scroll-padding-top', 'scroll-padding-bottom', 'box-shadow'],
  jsApis: ['Element.matches(":focus-visible")', 'focusin event', 'getBoundingClientRect()'],
  parameters: [
    { key: 'ringWidth', label: 'Ring Width', type: 'number', min: 1, max: 4, step: 1, unit: 'px', urlKey: 'width', description: 'Thickness of the focus ring.' },
    { key: 'ringOffset', label: 'Ring Offset', type: 'number', min: 0, max: 6, step: 1, unit: 'px', urlKey: 'offset', description: 'Gap between the control and the ring.' },
    { key: 'transitionMs', label: 'Ring Transition', type: 'number', min: 0, max: 400, step: 10, unit: 'ms', urlKey: 'transition', description: 'How long the ring takes to move to the next control.' },
    { key: 'scrollPadding', label: 'Scroll Padding', type: 'boolean', urlKey: 'padding', description: 'Reserves space for the sticky header so focused controls are not obscured.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'bold', name: 'Bold', description: 'A thicker ring with a wider gap, easy to see.', values: { ringWidth: 3, ringOffset: 3, transitionMs: 160, scrollPadding: true } },
    { id: 'instant', name: 'Instant', description: 'No travel animation.', values: { ringWidth: 2, ringOffset: 2, transitionMs: 0, scrollPadding: true } },
    { id: 'obscured', name: 'Obscured by header', description: 'Without scroll padding the sticky header can hide the focused control.', values: { ringWidth: 2, ringOffset: 2, transitionMs: 140, scrollPadding: false } },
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
    baselineLabel: 'outline: none',
    enhancedLabel: ':focus-visible ring',
    description: 'Removing the outline makes keyboard focus invisible; a :focus-visible ring appears for keyboard users only.',
  },
  instruction: 'Click a button, then press Tab and compare. Tab to the bottom to see the sticky header.',
  relatedPatterns: [
    { slug: 'skip-link', reason: 'A skip link must be clearly visible when it receives focus.' },
    { slug: 'roving-tabindex', reason: 'Items that receive focus from arrow keys need the same visible indicator.' },
    { slug: 'sticky-navigation', reason: 'A sticky header can obscure focused content; scroll padding compensates.' },
    { slug: 'hover-feedback', reason: 'Focus styles complete the hover and press states of interactive controls.' },
    { slug: 'toggle-squash', reason: 'A switch-style control that needs a visible focus state.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
