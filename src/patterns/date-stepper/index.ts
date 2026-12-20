import { definePattern } from '@/registry/types'

export type DateStepperConfig = {
  unit: string
  slide: boolean
  duration: number
  holdToRepeat: boolean
  limitToToday: boolean
  calendarJump: boolean
}

export const defaults: DateStepperConfig = {
  unit: 'day',
  slide: true,
  duration: 260,
  holdToRepeat: true,
  limitToToday: false,
  calendarJump: true,
}

export default definePattern<DateStepperConfig>({
  id: 'date-stepper',
  slug: 'date-stepper',
  number: 107,
  name: 'Date Stepper',
  nameStatus: 'descriptive',
  aliases: ['Date Navigator', 'Day Navigator', 'Previous and Next Day Buttons', 'Day Switcher', 'Date Pager'],
  shortDescription: 'Arrows step a day view back or forward, a Today button returns, and the date box jumps by calendar.',
  description:
    'A toolbar for a day view: the box in the middle shows the date and says Today, Yesterday or Tomorrow, the arrows on its sides step one day (or week) back or forward, and a Today button returns from anywhere. The content below slides in the direction of travel, the new date is announced politely, and the date box opens a compact calendar for a distant date.',
  categories: ['forms-input', 'navigation'],
  tags: ['date', 'day view', 'previous next', 'today button', 'stepper', 'calendar', 'timesheet', 'agenda', 'hold to repeat', 'keyboard'],
  searchKeywords: [
    'previous and next day arrows',
    'go to today button',
    'step through days',
    'day view navigation',
    'arrows around a date',
    'change day with arrow keys',
    'daily report date switcher',
    'yesterday today tomorrow label',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'navigation-pattern'],
    triggers: ['click', 'press', 'keyboard', 'selection'],
    motion: ['translation', 'opacity'],
    platforms: ['desktop', 'mobile', 'pointer', 'touch', 'keyboard'],
    environments: ['react', 'waapi'],
    performance: 'lightweight',
    performanceNote:
      'A step changes one number and re-renders one day of content. The slide animates opacity and transform of two small layers with the Web Animations API; holding an arrow cancels the running slide instead of queueing new ones.',
  },
  interactionLabel: 'Component',
  trigger: 'Clicking or holding the arrows, the Today button, the date box, or ArrowLeft, ArrowRight and T inside the toolbar',
  difficulty: 'intermediate',
  techniques: ['Integer day arithmetic', 'Relative day labels', 'Directional slide', 'Hold to repeat with acceleration', 'aria-disabled for unavailable steps', 'Polite live region'],
  cssProperties: ['transform', 'opacity', 'outline-offset'],
  jsApis: ['Element.animate()', 'Intl.DateTimeFormat', 'Intl.RelativeTimeFormat', 'aria-live', 'aria-disabled', 'HTMLInputElement.showPicker()'],
  parameters: [
    { key: 'unit', label: 'Step unit', type: 'segmented', options: [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }], urlKey: 'unit', description: 'How far one press of an arrow moves: one day or one week.' },
    { key: 'slide', label: 'Directional slide', type: 'boolean', urlKey: 'slide', description: 'The content slides in the direction of travel; off, it swaps without animation.' },
    { key: 'duration', label: 'Slide duration', type: 'number', min: 120, max: 480, step: 20, unit: 'ms', urlKey: 'duration', description: 'Length of the slide after a single step; holding an arrow uses a shorter slide.' },
    { key: 'holdToRepeat', label: 'Hold to repeat', type: 'boolean', urlKey: 'hold', description: 'Holding an arrow keeps stepping, faster after the first few steps.' },
    { key: 'limitToToday', label: 'No future dates', type: 'boolean', urlKey: 'limit', description: 'Today is the latest date: the next arrow and later calendar days are unavailable, as in a report.' },
    { key: 'calendarJump', label: 'Calendar jump', type: 'boolean', urlKey: 'calendar', description: 'The date box opens a compact month calendar to jump to a distant date.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: 'Day steps with slide, hold to repeat and the calendar jump.', values: { ...defaults } },
    { id: 'report', name: 'Report', description: 'Nothing after today, as in a report or a timesheet.', values: { limitToToday: true } },
    { id: 'weekly', name: 'Weekly', description: 'Each step moves a whole week.', values: { unit: 'week', duration: 300 } },
    { id: 'minimal', name: 'Minimal', description: 'Arrows and Today only, without animation.', values: { slide: false, holdToRepeat: false, calendarJump: false } },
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
    baselineLabel: 'Date field only',
    enhancedLabel: 'Date stepper',
    description: 'With a bare date field, every single day needs opening the calendar and picking again; the stepper moves one day per click and returns to today in one.',
  },
  instruction: 'Click or hold the arrows, press Today, or open the date box; inside the toolbar ArrowLeft, ArrowRight and T work too.',
  relatedPatterns: [
    { slug: 'date-picker', reason: 'The full single-date picker; the date box here opens a compact version of its calendar.' },
    { slug: 'week-strip', reason: 'Another way to move through days: a strip of one week that slides to the next.' },
    { slug: 'month-year-picker', reason: 'Reaches a distant month in a few steps, where stepping one day at a time would be slow.' },
    { slug: 'date-range-picker', reason: 'Chooses a whole period at once instead of stepping through single days.' },
    { slug: 'live-region', reason: 'The polite announcement of each new date is a live region.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
