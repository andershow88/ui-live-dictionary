import { definePattern } from '@/registry/types'

export type MonthYearPickerConfig = {
  granularity: string
  yearsPerPage: number
  limitPast: boolean
  zoom: boolean
  duration: number
}

export const defaults: MonthYearPickerConfig = {
  granularity: 'day',
  yearsPerPage: 12,
  limitPast: true,
  zoom: true,
  duration: 260,
}

export default definePattern<MonthYearPickerConfig>({
  id: 'month-year-picker',
  slug: 'month-year-picker',
  number: 111,
  name: 'Month and Year Picker',
  nameStatus: 'common',
  aliases: ['Month Picker', 'Year Picker', 'Month-Year Picker', 'Calendar Decade View'],
  shortDescription: 'A calendar that zooms out from days to months to years, so a distant date takes a few clicks.',
  description:
    'The heading of the day view opens a grid of the twelve months, and the heading of that grid opens a page of years. Choosing a year zooms back in to its months, choosing a month to its days, so a date of birth decades ago takes a handful of clicks instead of hundreds of month steps. As a month picker it stops at the month level: choosing a month completes the selection.',
  categories: ['forms-input'],
  tags: ['month picker', 'year picker', 'calendar', 'date of birth', 'zoom', 'grid', 'roving tabindex', 'live region', 'keyboard'],
  searchKeywords: [
    'pick a year quickly in a calendar',
    'calendar zoom out to months and years',
    'choose month and year',
    'date of birth calendar',
    'jump to a distant year',
    'select a report month',
    'calendar heading opens year list',
    'decade view calendar',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['click', 'keyboard', 'selection'],
    motion: ['scale', 'opacity'],
    platforms: ['desktop', 'pointer', 'keyboard', 'touch'],
    environments: ['react', 'css-js', 'waapi'],
    performance: 'lightweight',
    performanceNote:
      'A level has at most 42 cells. The zoom animates only transform and opacity of two layers with Element.animate(), which the compositor can run without layout; nothing animates while the calendar is idle.',
  },
  interactionLabel: 'Component',
  trigger: 'Clicking the calendar heading to zoom out, choosing a year or month to zoom in, or using the keyboard in the grid',
  difficulty: 'advanced',
  techniques: ['Calendar levels: days, months, years', 'Zoom transition anchored at the chosen cell', 'Roving tabindex grid', 'Integer UTC day arithmetic', 'Polite live region', 'Limit to the past'],
  cssProperties: ['transform', 'transform-origin', 'opacity', 'grid-template-columns'],
  jsApis: ['Element.animate()', 'role="grid"', 'aria-current="date"', 'aria-selected', 'Intl.DateTimeFormat', 'Date.UTC()'],
  parameters: [
    {
      key: 'granularity',
      label: 'Selects',
      type: 'segmented',
      options: [
        { value: 'day', label: 'Day' },
        { value: 'month', label: 'Month' },
      ],
      urlKey: 'unit',
      description: 'Day: the month and year grids lead back to a day. Month: choosing a month completes the selection.',
    },
    { key: 'yearsPerPage', label: 'Years per page', type: 'number', min: 12, max: 24, step: 4, unit: '', urlKey: 'years', description: 'How many years the year grid shows; Page Up and Page Down move by this many.' },
    { key: 'limitPast', label: 'Past dates only', type: 'boolean', urlKey: 'past', description: 'Disables every day, month and year after today, as for a date of birth.' },
    { key: 'zoom', label: 'Zoom animation', type: 'boolean', group: 'Motion', urlKey: 'zoom', description: 'Scales and fades between levels: out when going up, in when going down.' },
    { key: 'duration', label: 'Zoom duration', type: 'number', min: 160, max: 480, step: 20, unit: 'ms', group: 'Motion', urlKey: 'dur', description: 'Length of the zoom between two levels.' },
  ],
  defaults,
  presets: [
    { id: 'date-of-birth', name: 'Date of birth', description: 'Days, past dates only, twelve years per page.', values: { ...defaults } },
    { id: 'report-month', name: 'Report month', description: 'Stops at the month level; past months only.', values: { granularity: 'month', limitPast: true } },
    { id: 'planning', name: 'Planning', description: 'Future dates allowed, sixteen years per page.', values: { granularity: 'day', limitPast: false, yearsPerPage: 16 } },
    { id: 'instant', name: 'Instant', description: 'Levels swap without the zoom.', values: { zoom: false } },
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
    baselineLabel: 'Month arrows only',
    enhancedLabel: 'Zoom levels',
    description:
      'Arrows that step one month at a time need hundreds of clicks to reach a date of birth; zooming out to months and years reaches it in a handful. Both sides count the clicks they take.',
  },
  instruction: 'Click the calendar heading to zoom out to months and years, then pick the target date. In the grid, use the arrow keys, Page Up / Page Down, Enter and Escape.',
  relatedPatterns: [
    { slug: 'date-picker', reason: 'The single-date picker whose calendar the month and year levels extend.' },
    { slug: 'date-range-picker', reason: 'Uses the same day grid and APG keyboard model for a start and an end date.' },
    { slug: 'segmented-date-field', reason: 'Typing day, month and year is faster when people know the exact date.' },
    { slug: 'roving-tabindex', reason: 'Each level is a grid with a single tab stop and arrow-key focus.' },
    { slug: 'live-region', reason: 'The level and the visible range are announced through a polite live region.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
