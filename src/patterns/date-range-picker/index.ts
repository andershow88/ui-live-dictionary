import { definePattern } from '@/registry/types'

export type DateRangePickerConfig = {
  weekStart: string
  visibleMonths: number
  previewHover: boolean
  showPresets: boolean
}

export const defaults: DateRangePickerConfig = {
  weekStart: 'monday',
  visibleMonths: 2,
  previewHover: true,
  showPresets: true,
}

export default definePattern<DateRangePickerConfig>({
  id: 'date-range-picker',
  slug: 'date-range-picker',
  number: 48,
  name: 'Date Range Picker',
  nameStatus: 'common',
  aliases: ['Date Range Selector', 'Calendar Range Picker', 'Check-in Check-out Picker', 'Start and End Date Picker'],
  shortDescription: 'A calendar that selects a start and end date with hover preview, presets and grid keyboard navigation.',
  description:
    'The first click sets the start date, hovering previews the range, and the second click sets the end date. Quick presets set common periods, and the calendar grid follows the APG date picker keyboard model with a single tab stop. The selected range is shown as text and announced as “Selected range: 4 – 11 January 2027”.',
  categories: ['forms-input', 'overlays-popovers'],
  tags: ['date picker', 'date range', 'calendar', 'booking', 'presets', 'grid', 'roving tabindex', 'analytics', 'popover'],
  searchKeywords: [
    'select start and end date',
    'check in check out calendar',
    'date range selector with presets',
    'calendar with range highlight',
    'pick a period',
    'two month calendar',
    'last 7 days picker',
    'booking date picker',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['click', 'hover', 'keyboard', 'selection'],
    motion: ['opacity', 'translation', 'color-transition'],
    platforms: ['desktop', 'pointer', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'Two months are about eighty cells. Hover preview is derived from one number, so a pointer move re-renders a small grid; the panel animates opacity and transform only.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Clicking days in the calendar, choosing a preset, or navigating the grid with the keyboard',
  difficulty: 'advanced',
  techniques: ['Range state machine', 'Hover preview', 'Roving tabindex grid', 'Integer UTC day arithmetic', 'Range band per cell', 'Quick presets'],
  cssProperties: ['opacity', 'transform', 'background-color', 'table-layout', 'border-spacing'],
  jsApis: ['role="grid"', 'role="gridcell"', 'aria-selected', 'Date.UTC()', 'Intl.DateTimeFormat'],
  parameters: [
    { key: 'weekStart', label: 'Week starts on', type: 'segmented', options: [{ value: 'monday', label: 'Monday' }, { value: 'sunday', label: 'Sunday' }], urlKey: 'week', description: 'The first weekday column of the calendar.' },
    { key: 'visibleMonths', label: 'Visible months', type: 'number', min: 1, max: 2, step: 1, unit: '', urlKey: 'months', description: 'How many months are shown side by side in the stage.' },
    { key: 'previewHover', label: 'Hover preview', type: 'boolean', urlKey: 'preview', description: 'Previews the range between the start and the hovered or focused day.' },
    { key: 'showPresets', label: 'Quick presets', type: 'boolean', urlKey: 'presets', description: 'Shows preset buttons such as “Last 7 days” above the calendar.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: 'Two months with presets and preview.', values: { ...defaults } },
    { id: 'booking', name: 'Booking', description: 'Sunday-first weeks, no presets.', values: { weekStart: 'sunday', showPresets: false } },
    { id: 'compact', name: 'Compact', description: 'One month with presets.', values: { visibleMonths: 1 } },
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
    baselineLabel: 'Two date inputs',
    enhancedLabel: 'Range picker',
    description: 'Two separate native date inputs give no preview of the period and allow an end before the start; the range picker shows the whole range at once.',
  },
  instruction: 'Open the picker, click a start and an end date, or focus a day and use the arrow keys.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'Another anchored panel that opens from a button and closes with Escape.' },
    { slug: 'range-slider', reason: 'Another control for choosing a lower and an upper bound.' },
    { slug: 'combobox', reason: 'A form control with popup selection and an APG keyboard model.' },
    { slug: 'origin-aware-menu', reason: 'Popup placement inside a container without the top layer.' },
    { slug: 'popover', reason: 'The general pattern behind the calendar panel: non-modal content anchored to the field that opened it.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
