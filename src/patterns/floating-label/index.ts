import { definePattern } from '@/registry/types'

export type FloatingLabelConfig = {
  fieldStyle: 'outlined' | 'filled'
  duration: number
  easing: string
  floatedScale: number
}

export const defaults: FloatingLabelConfig = {
  fieldStyle: 'outlined',
  duration: 180,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
  floatedScale: 75,
}

export default definePattern<FloatingLabelConfig>({
  id: 'floating-label',
  slug: 'floating-label',
  number: 106,
  name: 'Floating Label',
  nameStatus: 'common',
  aliases: ['Float Label', 'Floating Placeholder', 'Animated Input Label'],
  shortDescription: 'A field label that rests inside the empty input and moves above the value on focus, so it never disappears.',
  description:
    'The label sits inside an empty text field, where a placeholder would be. When the field receives focus or holds a value, the label shrinks and moves to the top edge, where it stays visible. A placeholder used as the only label, by contrast, disappears as soon as the user types.',
  categories: ['forms-input', 'microinteractions'],
  tags: ['floating label', 'float label', 'label', 'text field', 'input', 'placeholder', 'form', 'outlined field', 'filled field'],
  searchKeywords: [
    'label moves up when typing',
    'label inside input moves to the top',
    'placeholder that turns into a label',
    'material style text field label',
    'animated input label on focus',
    'label above value after typing',
  ],
  classification: {
    types: ['component-pattern', 'microinteraction'],
    triggers: ['focus', 'input'],
    motion: ['translation', 'scale', 'color-transition'],
    platforms: ['cross-platform', 'keyboard', 'touch'],
    environments: ['native-css', 'react'],
    performance: 'lightweight',
    performanceNote: 'Only the label moves, with transform; the input and the fields around it keep their size and position.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Focusing a text field, typing into it, or leaving it empty',
  difficulty: 'beginner',
  techniques: ['Label positioned over the input', 'Float on focus or value', ':placeholder-shown with a blank placeholder', 'Outlined border notch', 'Autofill handling with :autofill'],
  cssProperties: ['transform', 'transform-origin', 'color', 'border-color', 'box-shadow'],
  jsApis: ['<label for>', 'focus and blur events', 'input event', 'autocomplete'],
  parameters: [
    {
      key: 'fieldStyle',
      label: 'Field Style',
      type: 'segmented',
      options: [
        { value: 'outlined', label: 'Outlined' },
        { value: 'filled', label: 'Filled' },
      ],
      urlKey: 'style',
      description: 'Outlined fields float the label onto their border; filled fields move it to the top inside the field.',
    },
    { key: 'duration', label: 'Duration', type: 'number', min: 80, max: 400, step: 10, unit: 'ms', group: 'Timing', urlKey: 'duration', description: 'How long the label takes to move between its resting and floating positions.' },
    { key: 'easing', label: 'Easing', type: 'easing', group: 'Timing', urlKey: 'easing', description: 'The timing curve of the label movement, the same in both directions.' },
    { key: 'floatedScale', label: 'Floated Size', type: 'number', min: 70, max: 90, step: 5, unit: '%', urlKey: 'size', description: 'Size of the floated label relative to its resting size. Smaller labels are harder to read.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'filled', name: 'Filled', description: 'The label moves to the top inside a tinted field.', values: { ...defaults, fieldStyle: 'filled' } },
    { id: 'snappy', name: 'Snappy', values: { duration: 120, easing: 'cubic-bezier(0.2, 0, 0, 1)' } },
    { id: 'smooth', name: 'Smooth', description: 'A slower, softer movement.', values: { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
    { id: 'readable', name: 'Readable', description: 'A larger floated label that stays easy to read.', values: { floatedScale: 85 } },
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
    baselineLabel: 'Placeholder as label',
    enhancedLabel: 'Floating label',
    description:
      'The baseline names each field only with placeholder text, which disappears as soon as the user types, so filled fields no longer say what they hold. The floating label moves out of the way and stays visible.',
  },
  instruction: 'Click a field and type. Leave a field empty and move on to see its label return.',
  relatedPatterns: [
    { slug: 'inline-validation', reason: 'Errors and hints belong below a field, which keeps the floating label free for the field name.' },
    { slug: 'password-strength-meter', reason: 'Another text field whose feedback updates while the user types.' },
    { slug: 'focus-visible', reason: 'The focused field needs a clear indicator in addition to the moving label.' },
    { slug: 'otp-input', reason: 'A text field that shows its state inside the input area.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
