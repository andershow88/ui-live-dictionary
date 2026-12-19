import { definePattern } from '@/registry/types'

export type PressAndHoldConfig = {
  holdDuration: number
  rewindDuration: number
  indicator: 'fill' | 'ring'
  pressScale: boolean
}

export const defaults: PressAndHoldConfig = {
  holdDuration: 1500,
  rewindDuration: 450,
  indicator: 'fill',
  pressScale: true,
}

export default definePattern<PressAndHoldConfig>({
  id: 'press-and-hold',
  slug: 'press-and-hold',
  number: 4,
  name: 'Press and Hold to Confirm',
  nameStatus: 'common',
  originalName: 'Hold to confirm',
  aliases: ['Hold to Confirm', 'Hold to Delete', 'Long Press Confirmation', 'Press and Hold Button', 'Hold Button'],
  shortDescription: 'A button that only fires after it has been held down, with live progress and a rewind on early release.',
  description:
    'A deliberate-action control: the user must keep pressing for a set time before the action runs. A progress indicator fills while the press continues, releasing early cancels and rewinds it, and completion switches to a success state before the control resets. It guards destructive actions without an extra confirmation dialog.',
  categories: ['microinteractions', 'buttons-controls', 'feedback-status'],
  tags: ['hold', 'long press', 'confirmation', 'destructive', 'progress', 'cancel', 'button', 'safeguard'],
  searchKeywords: [
    'hold to confirm',
    'long press',
    'press and hold',
    'hold to delete',
    'hold button to confirm',
    'prevent accidental delete',
    'confirm without dialog',
    'press and hold progress',
  ],
  classification: {
    types: ['microinteraction', 'interaction-pattern', 'feedback-pattern'],
    triggers: ['long-press', 'press', 'keyboard'],
    motion: ['clipping', 'stroke-animation', 'scale', 'color-transition'],
    platforms: ['cross-platform', 'pointer', 'touch', 'keyboard'],
    environments: ['css-js', 'react', 'svg'],
    performance: 'lightweight',
    performanceNote: 'One clip-path (or stroke offset) value is written per frame while the button is held or rewinding; nothing runs at rest.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Press and hold the button (pointer, touch, Space or Enter) for the full duration',
  difficulty: 'intermediate',
  techniques: ['Progress accumulated over press time', 'Rewind on cancel', 'Clip-path fill reveal', 'Pointer and keyboard hold handling'],
  cssProperties: ['clip-path', 'stroke-dashoffset', 'transform', 'background-color'],
  jsApis: ['Pointer Events', 'KeyboardEvent', 'requestAnimationFrame()'],
  parameters: [
    { key: 'holdDuration', label: 'Hold Duration', type: 'number', min: 600, max: 3000, step: 100, unit: 'ms', urlKey: 'hold', description: 'How long the button must be held before the action is confirmed.' },
    { key: 'rewindDuration', label: 'Rewind Duration', type: 'number', min: 0, max: 1200, step: 50, unit: 'ms', urlKey: 'rewind', description: 'How long a full progress bar takes to drain after an early release (0 resets immediately).' },
    { key: 'indicator', label: 'Progress Indicator', type: 'segmented', urlKey: 'indicator', options: [{ value: 'fill', label: 'Fill' }, { value: 'ring', label: 'Ring' }], description: 'Fill sweeps across the button; Ring draws a circular progress around the icon.' },
    { key: 'pressScale', label: 'Press Scale', type: 'boolean', urlKey: 'scale', description: 'Slightly shrinks the button while it is held.' },
  ],
  defaults,
  presets: [
    { id: 'quick', name: 'Quick', description: 'For low-risk actions.', values: { holdDuration: 800, rewindDuration: 250, indicator: 'fill', pressScale: true } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'deliberate', name: 'Deliberate', description: 'For irreversible actions.', values: { holdDuration: 2500, rewindDuration: 700, indicator: 'fill', pressScale: true } },
    { id: 'ring', name: 'Ring', values: { holdDuration: 1500, rewindDuration: 450, indicator: 'ring', pressScale: false } },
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
    baselineLabel: 'Single click',
    enhancedLabel: 'Press and hold',
    description: 'The baseline deletes on the first click, so an accidental press is destructive; the enhanced button requires a sustained, cancellable press.',
  },
  instruction: 'Press and hold the button until it fills. Release early to cancel.',
  relatedPatterns: [
    { slug: 'button-to-progress', reason: 'Also turns a button into a progress indicator, but driven by a process rather than by the user’s press.' },
    { slug: 'confirmation-pulse', reason: 'A subtle way to acknowledge the completed action afterwards.' },
    { slug: 'checkmark-draw', reason: 'A natural success state for the moment the hold completes.' },
    { slug: 'magnetic-button', reason: 'Another microinteraction that makes a button respond physically to the pointer.' },
    { slug: 'context-menu', reason: 'On touch screens, holding a finger down is also how a context menu opens.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
