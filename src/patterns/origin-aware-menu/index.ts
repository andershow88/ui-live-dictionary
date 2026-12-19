import { definePattern } from '@/registry/types'

export type OriginAwareMenuConfig = {
  duration: number
  easing: string
  startScale: number
  originMode: 'trigger' | 'corner'
  showOrigin: boolean
}

export const defaults: OriginAwareMenuConfig = {
  duration: 200,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  startScale: 0.82,
  originMode: 'trigger',
  showOrigin: true,
}

export default definePattern<OriginAwareMenuConfig>({
  id: 'origin-aware-menu',
  slug: 'origin-aware-menu',
  number: 29,
  name: 'Origin-Aware Menu Transition',
  nameStatus: 'descriptive',
  originalName: 'Origin aware menu',
  aliases: ['Transform-Origin Menu', 'Popover Origin Animation', 'Menu Grows From Trigger', 'Anchored Popover Animation', 'Context Menu Animation'],
  shortDescription: 'A menu scales and fades in from the point of its trigger, and the origin follows the placement.',
  description:
    'The menu opens from the element that triggered it: transform-origin is set to the trigger’s side of the menu, so the surface appears to grow out of the button. When there is not enough room, the menu flips to the other side or alignment and the origin flips with it.',
  categories: ['navigation', 'animations-transitions'],
  tags: ['menu', 'popover', 'transform-origin', 'scale', 'placement', 'flip', 'anchor', 'dropdown'],
  searchKeywords: [
    'menu origin',
    'transform-origin',
    'popover animation',
    'context menu animation',
    'menu grows from button',
    'menu scales from trigger',
    'popover flips',
    'dropdown animation origin',
  ],
  classification: {
    types: ['transition', 'component-pattern', 'navigation-pattern'],
    triggers: ['click', 'state-change'],
    motion: ['scale', 'opacity', 'translation'],
    platforms: ['cross-platform', 'pointer', 'touch'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Only transform and opacity animate, both compositor-friendly. Placement is computed once when the menu opens, from the trigger and container rectangles.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Opening a menu from a trigger button',
  difficulty: 'intermediate',
  techniques: ['transform-origin from trigger geometry', 'Collision-aware placement (flip)', 'Scale and fade entrance'],
  cssProperties: ['transform-origin', 'transform', 'opacity', 'transition'],
  jsApis: ['getBoundingClientRect()', 'offsetWidth', 'offsetHeight'],
  parameters: [
    { key: 'duration', label: 'Duration', type: 'number', min: 80, max: 600, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the open animation.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'Timing curve of the scale and fade.' },
    { key: 'startScale', label: 'Start Scale', type: 'number', min: 0.4, max: 0.98, step: 0.01, unit: '', urlKey: 'scale', description: 'Scale the menu grows from; lower values make the origin more visible.' },
    {
      key: 'originMode',
      label: 'Origin Mode',
      type: 'segmented',
      options: [
        { value: 'trigger', label: 'Trigger' },
        { value: 'corner', label: 'Corner' },
      ],
      urlKey: 'origin',
      description: 'Trigger: the origin is the point of the menu closest to the trigger’s centre. Corner: the menu corner that faces the trigger.',
    },
    { key: 'showOrigin', label: 'Show Origin Marker', type: 'boolean', urlKey: 'marker', description: 'Draws a small marker at the transform-origin while the menu is open.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'subtle', name: 'Subtle', description: 'Small scale change, easy to overlook.', values: { duration: 150, startScale: 0.95 } },
    { id: 'expressive', name: 'Expressive', description: 'Large, obvious growth from the trigger.', values: { duration: 340, startScale: 0.5, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' } },
    { id: 'snappy', name: 'Snappy', values: { duration: 120, startScale: 0.9 } },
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
    baselineLabel: 'Scales from centre',
    enhancedLabel: 'Origin-aware',
    description: 'Both menus scale and fade and flip to stay inside the area; only the origin differs. The centre-origin menu appears to float in place rather than unfold from its button.',
  },
  instruction: 'Open the menus from each corner of the window.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'The full, accessible menu behaviour that this transition decorates.' },
    { slug: 'shared-element-transition', reason: 'Also ties a surface visually to the element it came from.' },
    { slug: 'staged-focus', reason: 'Also directs attention to a surface using staged motion.' },
    { slug: 'toast-stack', reason: 'Another transient surface whose entrance direction communicates its source.' },
    { slug: 'popover', reason: 'Content anchored to its trigger that flips or shifts to stay inside the visible area.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
