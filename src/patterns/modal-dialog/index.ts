import { definePattern } from '@/registry/types'

export type ModalDialogConfig = {
  duration: number
  scrim: number
  closeOnScrim: boolean
  blur: boolean
  initialFocus: 'field' | 'safe'
}

export const defaults: ModalDialogConfig = { duration: 200, scrim: 40, closeOnScrim: true, blur: false, initialFocus: 'field' }

export default definePattern<ModalDialogConfig>({
  id: 'modal-dialog',
  slug: 'modal-dialog',
  number: 51,
  name: 'Modal Dialog',
  nameStatus: 'established',
  aliases: ['Modal Window', 'Dialog Box', 'Modal Popup', 'Focus Trap Dialog'],
  shortDescription: 'A dialog that blocks the page behind it: focus moves in, Tab stays inside, Escape closes, focus returns.',
  description:
    'A modal dialog interrupts the page to ask for one focused decision or piece of input. A scrim dims the content behind it, the rest of the page is made inert, keyboard focus moves into the dialog and is kept there, and closing it returns focus to the control that opened it.',
  categories: ['overlays-popovers', 'accessibility'],
  tags: ['dialog', 'modal', 'scrim', 'focus trap', 'inert', 'escape', 'focus return', 'aria-modal'],
  searchKeywords: [
    'popup that blocks the page',
    'trap focus inside a dialog',
    'dim the background behind a popup',
    'close dialog with escape',
    'return focus after closing a dialog',
    'make the rest of the page inert',
  ],
  classification: {
    types: ['component-pattern', 'accessibility-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['scale', 'opacity'],
    platforms: ['cross-platform', 'keyboard'],
    environments: ['react', 'css-js', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'The dialog and the scrim only animate opacity and transform. The focus trap is a keydown handler on the dialog; no layout work is done while it is open.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Activating a button or link that needs an immediate decision or input',
  difficulty: 'intermediate',
  techniques: ['Focus trap', 'Focus return', 'Inert background', 'Scrim', 'aria-modal'],
  cssProperties: ['opacity', 'transform', 'visibility', 'backdrop-filter'],
  jsApis: ['HTMLElement.focus()', 'HTMLElement.inert', 'KeyboardEvent.key', '<dialog>.showModal()'],
  parameters: [
    { key: 'duration', label: 'Transition Duration', type: 'number', min: 0, max: 400, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the scale and fade when the dialog opens and closes.' },
    { key: 'scrim', label: 'Scrim Strength', type: 'number', min: 10, max: 70, step: 5, unit: '%', urlKey: 'scrim', description: 'How strongly the page behind the dialog is dimmed.' },
    { key: 'blur', label: 'Blur Background', type: 'boolean', urlKey: 'blur', description: 'Adds a slight blur to the dimmed page; it costs more to paint than a plain scrim.' },
    { key: 'closeOnScrim', label: 'Close on Scrim Click', type: 'boolean', urlKey: 'scrimclose', description: 'Clicking the dimmed area dismisses the dialog; turn off for destructive or unsaved-data dialogs.' },
    {
      key: 'initialFocus',
      label: 'Initial Focus',
      type: 'segmented',
      options: [
        { value: 'field', label: 'First field' },
        { value: 'safe', label: 'Cancel' },
      ],
      urlKey: 'focus',
      description: 'Which control receives focus on open: the first input, or the least destructive action.',
    },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'subtle', name: 'Subtle', description: 'Light scrim, quick transition.', values: { duration: 140, scrim: 25 } },
    { id: 'focused', name: 'Focused', description: 'Strong scrim with a blurred page.', values: { duration: 240, scrim: 55, blur: true } },
    { id: 'safe', name: 'Cautious', description: 'Focus starts on Cancel and the scrim does not dismiss.', values: { initialFocus: 'safe', closeOnScrim: false } },
    { id: 'instant', name: 'Instant', values: { duration: 0 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'No focus management',
    enhancedLabel: 'Modal dialog',
    description: 'The baseline looks like a dialog but leaves focus on the button behind it, keeps the page reachable by keyboard and ignores Escape.',
  },
  instruction: 'Open the dialog, press Tab repeatedly to see focus wrap, then press Escape.',
  relatedPatterns: [
    { slug: 'staged-focus', reason: 'Also dims the surroundings to hold attention on one layer; this pattern adds the focus and inert behaviour.' },
    { slug: 'dropdown-menu', reason: 'Shares the focus-in, Escape-to-close and focus-return behaviour, but is non-modal.' },
    { slug: 'side-drawer', reason: 'A modal panel that slides from the edge, built on the same focus rules.' },
    { slug: 'bottom-sheet', reason: 'The mobile counterpart: a modal or non-modal surface anchored to the bottom edge.' },
    { slug: 'popover', reason: 'The non-modal alternative when the page behind should stay usable.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
