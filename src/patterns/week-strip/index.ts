import { definePattern } from '@/registry/types'

export type WeekStripConfig = {
  weekStart: string
  dragThreshold: number
  slideDuration: number
  swipeSelects: string
  showDots: boolean
  showWeekNumber: boolean
}

export const defaults: WeekStripConfig = {
  weekStart: 'monday',
  dragThreshold: 56,
  slideDuration: 320,
  swipeSelects: 'same-weekday',
  showDots: true,
  showWeekNumber: true,
}

export default definePattern<WeekStripConfig>({
  id: 'week-strip',
  slug: 'week-strip',
  number: 110,
  name: 'Week Strip',
  nameStatus: 'descriptive',
  aliases: ['Calendar Strip', 'Horizontal Calendar Strip', 'Swipeable Week Calendar', 'Week Day Strip', 'Horizontal Week View'],
  shortDescription: 'Seven days in a row with event dots, a sliding selection and a swipe to the previous or next week.',
  description:
    'A horizontal strip shows the seven days of one week, each with its weekday letter, day number and a dot when it has entries. The selected day is marked by an indicator that slides to the new day, and the entries of that day appear below. Dragging the strip past a threshold, the arrow buttons or the keyboard move to the neighbouring week with a slide; a short drag springs back.',
  categories: ['forms-input', 'gestures-dragging'],
  tags: ['week strip', 'calendar', 'date selection', 'agenda', 'swipe', 'drag threshold', 'sliding indicator', 'roving tabindex', 'week number', 'mobile'],
  searchKeywords: [
    'horizontal week calendar',
    'swipe between weeks',
    'select a day in the week',
    'mobile calendar day picker',
    'week view with event dots',
    'scrollable week days row',
    'agenda with week selector',
    'calendar week strip swipe',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'gesture'],
    triggers: ['click', 'drag', 'swipe', 'keyboard', 'selection'],
    motion: ['translation', 'opacity', 'color-transition'],
    platforms: ['mobile', 'touch', 'desktop', 'pointer', 'keyboard'],
    environments: ['react', 'css-js', 'waapi'],
    performance: 'lightweight',
    performanceNote:
      'Three weeks of seven cells are rendered. During a drag only the transform of one track element changes; the week slide and the indicator glide animate transform alone, so nothing triggers layout.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Tapping a day, dragging the strip sideways, the week buttons, or the arrow and Page keys on a focused day',
  difficulty: 'advanced',
  techniques: ['Drag with a distance threshold', 'Spring-back below the threshold', 'Week slide with Web Animations', 'Clipped sliding indicator', 'Roving tabindex across weeks', 'Integer UTC day arithmetic'],
  cssProperties: ['transform', 'clip-path', 'touch-action', 'background-color', 'opacity'],
  jsApis: ['Pointer Events', 'Element.animate()', 'role="grid"', 'aria-selected', 'Intl.DateTimeFormat'],
  parameters: [
    { key: 'weekStart', label: 'Week starts on', type: 'segmented', options: [{ value: 'monday', label: 'Monday' }, { value: 'sunday', label: 'Sunday' }], urlKey: 'week', description: 'The first day of each seven-day strip.' },
    { key: 'dragThreshold', label: 'Drag threshold', type: 'number', min: 24, max: 120, step: 4, unit: 'px', urlKey: 'threshold', description: 'How far the strip must be dragged before releasing changes the week; shorter drags spring back.' },
    { key: 'slideDuration', label: 'Slide duration', type: 'number', min: 120, max: 600, step: 20, unit: 'ms', urlKey: 'slide', description: 'Duration of the week slide and of the indicator moving between days.' },
    {
      key: 'swipeSelects',
      label: 'After a week change',
      type: 'segmented',
      options: [
        { value: 'same-weekday', label: 'Same weekday' },
        { value: 'first-day', label: 'First day' },
      ],
      urlKey: 'select',
      description: 'Which day is selected after a drag or a week button: the same weekday, or the first day of the new week.',
    },
    { key: 'showDots', label: 'Entry dots', type: 'boolean', urlKey: 'dots', description: 'Shows a dot under each day that has entries.' },
    { key: 'showWeekNumber', label: 'Week number', type: 'boolean', urlKey: 'number', description: 'Shows the ISO 8601 week number next to the month label.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: 'Monday weeks, a medium threshold and a calm slide.', values: { ...defaults } },
    { id: 'sunday', name: 'Sunday start', description: 'Weeks start on Sunday, without week numbers.', values: { weekStart: 'sunday', showWeekNumber: false } },
    { id: 'snappy', name: 'Snappy', description: 'A short drag is enough and the week slides quickly.', values: { dragThreshold: 36, slideDuration: 200 } },
    { id: 'deliberate', name: 'Deliberate', description: 'A longer drag is needed; the first day of the new week is selected.', values: { dragThreshold: 96, slideDuration: 440, swipeSelects: 'first-day' } },
    { id: 'minimal', name: 'Minimal', description: 'No entry dots and no week number.', values: { showDots: false, showWeekNumber: false } },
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
    baselineLabel: 'Month grid',
    enhancedLabel: 'Week strip',
    description: 'A full month grid takes several times the height for choosing a day, so only one entry of the agenda fits below it; the week strip leaves room for the whole day.',
  },
  instruction: 'Tap a day, drag the strip sideways to change the week, or focus a day and use the arrow keys, Page Up and Page Down.',
  relatedPatterns: [
    { slug: 'date-range-picker', reason: 'A full calendar grid with the same day arithmetic and APG keyboard model, for choosing a period.' },
    { slug: 'sliding-indicator', reason: 'The selected day is marked by the same kind of indicator gliding between options.' },
    { slug: 'snap-carousel', reason: 'Also pages a horizontal row by dragging and settles on whole pages.' },
    { slug: 'roving-tabindex', reason: 'The days form one tab stop and arrow keys move the focus, as in this keyboard technique.' },
    { slug: 'date-stepper', reason: 'Steps through dates one at a time with arrows and a Today button instead of showing a whole week.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
