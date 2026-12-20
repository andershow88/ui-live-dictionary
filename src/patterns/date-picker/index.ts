import { definePattern } from '@/registry/types'

export type DatePickerConfig = {
  weekStart: string
  format: string
  closeOnSelect: boolean
  disablePast: boolean
  showWeekNumbers: boolean
  showOutsideDays: boolean
}

export const defaults: DatePickerConfig = {
  weekStart: 'monday',
  format: 'dmy',
  closeOnSelect: true,
  disablePast: true,
  showWeekNumbers: false,
  showOutsideDays: true,
}

export default definePattern<DatePickerConfig>({
  id: 'date-picker',
  slug: 'date-picker',
  number: 108,
  name: 'Date Picker',
  nameStatus: 'established',
  aliases: ['Datepicker', 'Single Date Picker', 'Calendar Picker', 'Date Selector', 'Pop-up Calendar'],
  shortDescription: 'A date field you can type into or fill from a pop-up month calendar, for choosing one single day.',
  description:
    'A labelled text field holds one date and a calendar button opens a month grid next to it. The grid follows the APG date picker keyboard model with a single tab stop, marks today and the chosen day, and disables days that are not allowed with a reason for assistive technology. A typed date is checked on Enter or when the field loses focus, and the calendar follows it.',
  categories: ['forms-input', 'overlays-popovers'],
  tags: ['date picker', 'single date', 'calendar', 'date input', 'combobox', 'dialog', 'grid', 'roving tabindex', 'validation'],
  searchKeywords: [
    'pick a single date',
    'choose one day from a calendar',
    'date field with calendar button',
    'calendar popup for a date input',
    'type or pick a date',
    'delivery date picker',
    'disable past dates and sundays',
    'appointment date field',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['click', 'keyboard', 'input', 'selection'],
    motion: ['opacity', 'translation', 'scale'],
    platforms: ['desktop', 'pointer', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'One month is 42 cells derived from a few integers. Moving the focus re-renders a small table, and the panel and the month change animate opacity and transform only.',
  },
  interactionLabel: 'Component',
  trigger: 'Clicking the calendar button, pressing Down Arrow in the field, or typing a date and pressing Enter',
  difficulty: 'advanced',
  techniques: ['Combobox with a dialog popup', 'Roving tabindex grid', 'Lenient date parsing', 'Unavailable days with reasons', 'Integer UTC day arithmetic', 'Validation on commit'],
  cssProperties: ['opacity', 'transform', 'visibility', 'text-decoration-line', 'table-layout'],
  jsApis: ['role="combobox"', 'aria-haspopup="dialog"', 'role="grid"', 'aria-selected', 'aria-disabled', 'aria-current="date"', 'Intl.DateTimeFormat', 'Element.animate()'],
  parameters: [
    { key: 'weekStart', label: 'Week starts on', type: 'segmented', options: [{ value: 'monday', label: 'Monday' }, { value: 'sunday', label: 'Sunday' }], urlKey: 'week', description: 'The first weekday column of the calendar.' },
    {
      key: 'format',
      label: 'Field format',
      type: 'select',
      options: [
        { value: 'dmy', label: 'DD/MM/YYYY' },
        { value: 'mdy', label: 'MM/DD/YYYY' },
        { value: 'ymd', label: 'YYYY-MM-DD' },
      ],
      urlKey: 'format',
      description: 'The order of day, month and year in the field; typed dates are read in the same order.',
    },
    { key: 'closeOnSelect', label: 'Close on select', type: 'boolean', urlKey: 'close', description: 'Choosing a day closes the calendar and returns focus to the field; otherwise it stays open until Done or Escape.' },
    { key: 'disablePast', label: 'Disable past days', type: 'boolean', urlKey: 'past', description: 'Days before today are unavailable and say so to assistive technology.' },
    { key: 'showWeekNumbers', label: 'Week numbers', type: 'boolean', urlKey: 'weeks', description: 'Shows the ISO week number at the start of each row.' },
    { key: 'showOutsideDays', label: 'Days of adjacent months', type: 'boolean', urlKey: 'outside', description: 'Fills the first and last rows with muted days of the previous and next month.' },
  ],
  defaults,
  presets: [
    { id: 'delivery', name: 'Delivery', description: 'Monday-first weeks, day-first format, closes on select.', values: { ...defaults } },
    { id: 'us', name: 'US Conventions', description: 'Sunday-first weeks and a month-first format.', values: { weekStart: 'sunday', format: 'mdy' } },
    { id: 'planner', name: 'Planner', description: 'ISO dates and week numbers; stays open after a choice.', values: { format: 'ymd', showWeekNumbers: true, closeOnSelect: false } },
    { id: 'minimal', name: 'Minimal', description: 'Only the days of the shown month.', values: { showOutsideDays: false } },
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
    baselineLabel: 'Text field',
    enhancedLabel: 'Date picker',
    description:
      'A plain text field with a format hint reports an impossible or unavailable date only after submitting; the date picker shows unavailable days up front and checks a typed date as soon as it is entered.',
  },
  instruction: 'Open the calendar with the button or Down Arrow and choose a day, or type a date and press Enter.',
  relatedPatterns: [
    { slug: 'date-range-picker', reason: 'The same calendar grid and keyboard model, for a start and an end date instead of one day.' },
    { slug: 'segmented-date-field', reason: 'Types a date segment by segment instead of as free text that is parsed afterwards.' },
    { slug: 'month-year-picker', reason: 'Reaches a distant month or year in a few steps, where Page Up and Page Down would take many presses.' },
    { slug: 'roving-tabindex', reason: 'The technique that makes the whole month grid a single tab stop.' },
    { slug: 'inline-validation', reason: 'How the typed date is checked and explained right at the field.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
