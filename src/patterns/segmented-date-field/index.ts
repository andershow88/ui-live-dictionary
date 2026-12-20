import { definePattern } from '@/registry/types'

export type SegmentedDateFieldConfig = {
  order: string
  monthFormat: string
  autoAdvance: boolean
  wrap: boolean
}

export const defaults: SegmentedDateFieldConfig = {
  order: 'dmy',
  monthFormat: 'numeric',
  autoAdvance: true,
  wrap: true,
}

export default definePattern<SegmentedDateFieldConfig>({
  id: 'segmented-date-field',
  slug: 'segmented-date-field',
  number: 109,
  name: 'Segmented Date Field',
  nameStatus: 'descriptive',
  aliases: ['Segmented Date Input', 'Date Segment Field', 'Spinbutton Date Field', 'Day Month Year Segments'],
  shortDescription: 'A date field split into day, month and year segments that you type into or step with the arrow keys.',
  description:
    'Each part of the date is its own spinbutton: digits fill the focused segment and move on once it is complete, arrow keys step it, and Backspace clears it. The field can never hold a date that does not exist: when the month or year changes, a day such as 31 is clamped to the last day of that month and the change is announced. A readout spells out the complete date in words.',
  categories: ['forms-input'],
  tags: ['date input', 'date field', 'spinbutton', 'segments', 'auto-advance', 'keyboard', 'validation', 'forms', 'date format'],
  searchKeywords: [
    'type a date into segments',
    'date input with day month and year',
    'arrow keys change the date',
    'date field like the native date input',
    'auto advance date field',
    'prevent invalid dates like 31 april',
    'date of birth field without calendar',
    'mm dd yyyy input',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['keyboard', 'input', 'focus', 'click'],
    motion: ['translation', 'opacity', 'color-transition'],
    platforms: ['desktop', 'keyboard', 'pointer'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'Three small elements and a few integers of state. A key press re-renders one field; the value roll and the correction highlight animate transform and opacity only, once per change.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Typing digits into a focused segment, or pressing the arrow keys, Backspace or a separator key',
  difficulty: 'advanced',
  techniques: ['One spinbutton per date part', 'Digit buffer with auto-advance', 'Day clamped to the month length', 'Locale-dependent segment order', 'Polite announcement of corrections', 'Readout in words'],
  cssProperties: ['transform', 'opacity', 'font-variant-numeric', 'background-color'],
  jsApis: ['role="spinbutton"', 'aria-valuenow', 'aria-valuetext', 'aria-live', 'Intl.DateTimeFormat', 'formatToParts()'],
  parameters: [
    {
      key: 'order',
      label: 'Segment order',
      type: 'select',
      options: [
        { value: 'dmy', label: 'Day-month-year' },
        { value: 'mdy', label: 'Month-day-year' },
        { value: 'ymd', label: 'Year-month-day' },
      ],
      urlKey: 'order',
      description: 'The order of the segments, with the separators that go with it: 31/03/2027, 03/31/2027 or 2027-03-31.',
    },
    {
      key: 'monthFormat',
      label: 'Month shown as',
      type: 'segmented',
      options: [
        { value: 'numeric', label: 'Number' },
        { value: 'short', label: 'Short name' },
      ],
      urlKey: 'month',
      description: 'A short month name cannot be mistaken for a day; it also accepts the first letters of the month.',
    },
    { key: 'autoAdvance', label: 'Auto-advance', type: 'boolean', urlKey: 'advance', description: 'Moves to the next segment as soon as the typed value cannot grow any further.' },
    { key: 'wrap', label: 'Wrap around', type: 'boolean', urlKey: 'wrap', description: 'Arrow keys go from the last day or month to the first and back; when off, they stop at the limits.' },
  ],
  defaults,
  presets: [
    { id: 'day-first', name: 'Day first', description: 'Day, month, year, as in most of Europe.', values: { ...defaults } },
    { id: 'us', name: 'US order', description: 'Month, day, year with slashes.', values: { order: 'mdy' } },
    { id: 'iso', name: 'ISO 8601', description: 'Year, month, day with hyphens.', values: { order: 'ymd' } },
    { id: 'named-month', name: 'Named month', description: 'The month as a short name, so 03/04 cannot be misread.', values: { order: 'dmy', monthFormat: 'short' } },
    { id: 'explicit', name: 'Explicit', description: 'No auto-advance and no wrap-around: every move is deliberate.', values: { autoAdvance: false, wrap: false } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: true,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Free text field',
    enhancedLabel: 'Segmented field',
    description: 'A single text field takes any characters and reports an impossible date such as 31 April only after submitting; the segmented field only ever holds real dates.',
  },
  instruction: 'Click a segment and type the date, or use the arrow keys to step it; Backspace clears a segment.',
  relatedPatterns: [
    { slug: 'date-picker', reason: 'The calendar alternative for dates people have to look up; many fields offer both.' },
    { slug: 'otp-input', reason: 'Another segmented entry where each finished segment moves focus on by itself.' },
    { slug: 'natural-language-date-input', reason: 'Also typed, but as free words such as “next friday” instead of fixed segments.' },
    { slug: 'inline-validation', reason: 'The other way to deal with impossible input: report it near the field instead of preventing it.' },
    { slug: 'live-region', reason: 'The technique that announces the corrected day to screen reader users.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
