import { definePattern } from '@/registry/types'

export type TooltipConfig = {
  openDelay: number
  skipDelay: number
  closeDelay: number
  side: 'bottom' | 'top'
}

export const defaults: TooltipConfig = { openDelay: 500, skipDelay: 300, closeDelay: 120, side: 'bottom' }

export default definePattern<TooltipConfig>({
  id: 'tooltip',
  slug: 'tooltip',
  number: 55,
  name: 'Tooltip',
  nameStatus: 'established',
  aliases: ['Hover Tooltip', 'Tooltip Delay', 'Icon Button Tooltip', 'Screentip'],
  shortDescription: 'A small label that appears after a short delay on hover or on keyboard focus and is announced as a description.',
  description:
    'A tooltip is a brief, non-interactive label for a control, usually an icon button. It appears after an open delay when the pointer rests on the control, or immediately on keyboard focus; once one is open, neighbouring controls show theirs without delay. It stays open while the pointer is on it, closes with Escape, and its text is exposed to assistive technology instead of living only in a visual bubble.',
  categories: ['overlays-popovers', 'hover-pointer', 'accessibility'],
  tags: ['tooltip', 'hover', 'focus', 'delay', 'skip delay', 'escape', 'toolbar', 'label'],
  searchKeywords: [
    'label that appears when hovering an icon',
    'tooltip shows after a delay',
    'tooltip on keyboard focus',
    'hover hint for icon buttons',
    'tooltip appears immediately on the next button',
    'tooltip that does not disappear when moving the mouse onto it',
  ],
  classification: {
    types: ['component-pattern', 'accessibility-pattern'],
    triggers: ['hover', 'focus', 'keyboard'],
    motion: ['opacity', 'translation'],
    platforms: ['desktop', 'pointer', 'keyboard'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'One tooltip element is reused for every control and moved with a transform; timers run only while a pointer is on a control.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer resting on a control, or keyboard focus arriving on it',
  difficulty: 'intermediate',
  techniques: ['Open delay', 'Skip-delay window', 'Hoverable content', 'Escape to dismiss', 'aria-describedby', 'Roving tabindex toolbar'],
  cssProperties: ['transform', 'opacity', 'visibility'],
  jsApis: ['Pointer Events', 'focus / blur events', 'KeyboardEvent.key', 'getBoundingClientRect()'],
  parameters: [
    { key: 'openDelay', label: 'Open Delay', type: 'number', min: 0, max: 1500, step: 50, unit: 'ms', urlKey: 'delay', description: 'How long the pointer must rest on a control before its tooltip appears.' },
    { key: 'skipDelay', label: 'Skip-delay Window', type: 'number', min: 0, max: 1000, step: 50, unit: 'ms', urlKey: 'skip', description: 'After a tooltip closes, the next control shows its tooltip immediately for this long.' },
    { key: 'closeDelay', label: 'Close Delay', type: 'number', min: 0, max: 500, step: 10, unit: 'ms', urlKey: 'close', description: 'Grace period that lets the pointer travel from the control onto the tooltip.' },
    {
      key: 'side',
      label: 'Side',
      type: 'segmented',
      options: [
        { value: 'bottom', label: 'Below' },
        { value: 'top', label: 'Above' },
      ],
      urlKey: 'side',
      description: 'Preferred side of the control; the tooltip flips if there is no room.',
    },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'quick', name: 'Quick', description: 'Short delays for dense toolbars.', values: { openDelay: 250, skipDelay: 200, closeDelay: 80 } },
    { id: 'patient', name: 'Patient', description: 'Longer delay, longer skip window.', values: { openDelay: 900, skipDelay: 500, closeDelay: 160 } },
    { id: 'above', name: 'Above', values: { side: 'top' } },
    { id: 'instant', name: 'Instant', description: 'No delay: shows on the first touch of the control.', values: { openDelay: 0, skipDelay: 0 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'title attribute (simulated)',
    enhancedLabel: 'Accessible tooltip',
    description: 'The baseline imitates the native title attribute: a long wait, a plain box near the pointer, a new wait for every control and nothing on keyboard focus. Browsers draw real title tooltips themselves, so the exact delay and look in the demo are illustrative.',
  },
  instruction: 'Rest the pointer on a toolbar button, move to its neighbour, then Tab into the toolbar and press Escape.',
  relatedPatterns: [
    { slug: 'hover-card', reason: 'The richer, longer-lived sibling: a preview card with its own open and close delays.' },
    { slug: 'popover', reason: 'The click-triggered, interactive counterpart to a hover or focus tooltip.' },
    { slug: 'hover-feedback', reason: 'Another response to the pointer resting on a control, at the level of the control itself.' },
    { slug: 'sliding-indicator', reason: 'Another toolbar-like control that uses roving focus and arrow-key navigation.' },
    { slug: 'chart-tooltip', reason: 'A tooltip that follows the pointer across a chart and snaps to the nearest data point.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
