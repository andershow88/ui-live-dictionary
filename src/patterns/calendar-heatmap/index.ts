import { definePattern } from '@/registry/types'

export type CalendarHeatmapConfig = {
  range: string
  levels: number
  weekStart: string
  weekdayLabels: boolean
  cellShape: string
  stagger: boolean
}

export const defaults: CalendarHeatmapConfig = {
  range: '6',
  levels: 4,
  weekStart: 'monday',
  weekdayLabels: true,
  cellShape: 'rounded',
  stagger: true,
}

export default definePattern<CalendarHeatmapConfig>({
  id: 'calendar-heatmap',
  slug: 'calendar-heatmap',
  number: 114,
  name: 'Calendar Heatmap',
  nameStatus: 'common',
  aliases: ['Contribution Graph', 'Contribution Calendar', 'Activity Heatmap', 'Calendar Heat Map'],
  shortDescription: 'Activity per day as a grid of weeks and weekdays, tinted by amount, with a tooltip and keyboard access.',
  description:
    'Every day is a cell in a grid whose columns are weeks and whose rows are weekdays. The tint steps up with the value, so weekly rhythms and quiet stretches show at a glance; month and weekday labels, a legend from less to more and a total frame the grid. A tooltip, an accessible name for every cell and arrow-key navigation give the exact value and date without relying on colour.',
  categories: ['data-display'],
  tags: ['heatmap', 'calendar', 'contribution graph', 'activity', 'data visualization', 'grid', 'tooltip', 'color scale', 'legend', 'aria-activedescendant'],
  searchKeywords: [
    'github style contribution graph',
    'activity per day grid',
    'calendar heat map of commits',
    'daily activity over a year',
    'weeks as columns weekdays as rows',
    'habit tracker calendar grid',
    'show quiet days and busy weeks',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['hover', 'pointer-movement', 'keyboard', 'selection'],
    motion: ['opacity', 'stagger'],
    platforms: ['desktop', 'pointer', 'keyboard'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'Six months are about 190 cells and twelve months about 370. The grid renders once per configuration; hover, focus and selection move three outline overlays instead of re-rendering the cells, and the entrance stagger animates opacity only.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer over a cell, arrow keys while the grid has focus, or choosing a day',
  difficulty: 'intermediate',
  techniques: ['Seeded sample data', 'Integer UTC day arithmetic', 'Weeks as columns', 'Stepped colour scale with color-mix()', 'aria-activedescendant grid', 'Contained tooltip', 'Staggered entrance'],
  cssProperties: ['color-mix()', 'border-spacing', 'outline', 'opacity', 'transform'],
  jsApis: ['role="grid"', 'aria-activedescendant', 'aria-selected', 'Date.UTC()', 'Intl.DateTimeFormat', 'Element.animate()', 'ResizeObserver'],
  parameters: [
    {
      key: 'range',
      label: 'Range',
      type: 'segmented',
      options: [
        { value: '3', label: '3 months' },
        { value: '6', label: '6 months' },
        { value: '12', label: '12 months' },
      ],
      urlKey: 'range',
      description: 'How many months up to today the grid shows; longer ranges get smaller cells.',
    },
    { key: 'levels', label: 'Colour steps', type: 'number', min: 3, max: 5, step: 1, unit: '', urlKey: 'steps', description: 'How many tints divide the active days, from the lightest to the strongest.' },
    { key: 'weekStart', label: 'Week starts on', type: 'segmented', options: [{ value: 'monday', label: 'Monday' }, { value: 'sunday', label: 'Sunday' }], urlKey: 'week', description: 'The weekday in the top row of every column.' },
    { key: 'weekdayLabels', label: 'Weekday labels', type: 'boolean', urlKey: 'labels', description: 'Shows Mon, Wed and Fri beside the rows in the large preview.' },
    { key: 'cellShape', label: 'Cell shape', type: 'segmented', options: [{ value: 'rounded', label: 'Rounded' }, { value: 'square', label: 'Square' }], urlKey: 'shape', description: 'Rounded corners or sharp squares for the day cells.' },
    { key: 'stagger', label: 'Entrance stagger', type: 'boolean', urlKey: 'stagger', description: 'Fades the cells in week by week when the demonstration starts.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: 'Six months, four steps, rounded cells.', values: { ...defaults } },
    { id: 'year', name: 'Full year', description: 'Twelve months with Sunday-first weeks and square cells.', values: { range: '12', weekStart: 'sunday', cellShape: 'square' } },
    { id: 'quarter', name: 'Quarter', description: 'Three months with large cells and five steps.', values: { range: '3', levels: 5 } },
    { id: 'minimal', name: 'Minimal', description: 'Three steps, no weekday labels and no entrance animation.', values: { levels: 3, weekdayLabels: false, stagger: false } },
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
    baselineLabel: 'Monthly totals',
    enhancedLabel: 'Calendar heatmap',
    description: 'A list of monthly totals gives the same sum but hides the rhythm within the weeks; the heatmap shows busy weekdays, empty weekends and quiet stretches at a glance.',
  },
  instruction: 'Move the pointer over the days, click one to list its commits, or focus the grid and use the arrow keys.',
  relatedPatterns: [
    { slug: 'chart-tooltip', reason: 'Another data display whose exact values appear in a tooltip on hover or keyboard focus.' },
    { slug: 'roving-tabindex', reason: 'The other way to make a grid one tab stop; this heatmap keeps focus on the grid with aria-activedescendant instead.' },
    { slug: 'date-range-picker', reason: 'Built on the same day arithmetic and grid of days, but for choosing a period rather than reading values.' },
    { slug: 'sortable-table', reason: 'When exact comparisons matter more than the rhythm, the same daily values belong in a sortable table.' },
    { slug: 'week-strip', reason: 'Marks days with entries by a dot, one week at a time, instead of tinting months of days by amount.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
