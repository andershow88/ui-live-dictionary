import { definePattern } from '@/registry/types'

export type TimeSlotPickerConfig = {
  slotLength: string
  clock: string
  groupByPart: boolean
  showTaken: boolean
  columns: number
}

export const defaults: TimeSlotPickerConfig = {
  slotLength: '30',
  clock: '24h',
  groupByPart: true,
  showTaken: true,
  columns: 4,
}

export default definePattern<TimeSlotPickerConfig>({
  id: 'time-slot-picker',
  slug: 'time-slot-picker',
  number: 112,
  name: 'Time Slot Picker',
  nameStatus: 'common',
  aliases: ['Time Slot Selector', 'Appointment Slot Picker', 'Booking Time Slots', 'Appointment Scheduler', 'Available Time Slots'],
  shortDescription: 'A row of days and the free times of the chosen day as buttons, for booking an appointment.',
  description:
    'A short row of the next days sits above the time slots of the chosen day, grouped into morning, afternoon and evening. Taken times stay visible but cannot be chosen, a fully booked day says so and offers the next free one, and the chosen slot is summarised with day, start and end time and time zone before it is confirmed.',
  categories: ['forms-input'],
  tags: ['time slot', 'appointment', 'booking', 'scheduling', 'availability', 'radio group', 'time picker', 'calendar', 'time zone'],
  searchKeywords: [
    'book an appointment time',
    'pick a meeting time',
    'choose a time slot',
    'available times for a day',
    'calendly style time picker',
    'appointment booking times',
    'show taken time slots',
    'schedule a call',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern'],
    triggers: ['click', 'keyboard', 'selection'],
    motion: ['opacity', 'translation'],
    platforms: ['desktop', 'mobile', 'pointer', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'A day has at most a few dozen slots, derived from opening hours and busy intervals with simple arithmetic. Changing the day re-renders one small grid; the transitions animate opacity and transform only.',
  },
  interactionLabel: 'Component',
  trigger: 'Choosing a day, then a free time, with the pointer or the arrow keys; Confirm books it',
  difficulty: 'intermediate',
  techniques: [
    'Slots derived from opening hours and busy intervals',
    'Radio groups with one tab stop and arrow keys',
    'Grouping by part of the day',
    'Choice kept across days only where the slot is free',
    'Polite live region announcements',
    'Summary with day, time range and time zone',
  ],
  cssProperties: ['grid-template-columns', 'opacity', 'transform', 'text-decoration-line', 'overflow-y'],
  jsApis: ['role="radiogroup"', 'role="radio"', 'aria-checked', 'aria-disabled', 'aria-live', 'Intl.DateTimeFormat'],
  parameters: [
    {
      key: 'slotLength',
      label: 'Slot length',
      type: 'segmented',
      options: [
        { value: '15', label: '15 min' },
        { value: '30', label: '30 min' },
        { value: '60', label: '60 min' },
      ],
      urlKey: 'length',
      description: 'The length of one appointment: it sets how many slots a day has and where they start.',
    },
    {
      key: 'clock',
      label: 'Clock',
      type: 'segmented',
      options: [
        { value: '24h', label: '24-hour' },
        { value: '12h', label: '12-hour' },
      ],
      urlKey: 'clock',
      description: 'Shows times as 14:00 or as 2:00 PM.',
    },
    { key: 'groupByPart', label: 'Group by part of day', type: 'boolean', urlKey: 'group', description: 'Splits the slots into morning, afternoon and evening with a heading each.' },
    { key: 'showTaken', label: 'Show taken slots', type: 'boolean', urlKey: 'taken', description: 'Keeps taken times visible but unavailable; off lists only the free times.' },
    { key: 'columns', label: 'Columns', type: 'number', min: 2, max: 5, step: 1, unit: '', urlKey: 'cols', description: 'How many slots sit side by side in the large preview (the card shows at most four).' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: 'Half-hour slots, grouped, taken times visible.', values: { ...defaults } },
    { id: 'short-calls', name: 'Short calls', description: 'Quarter-hour slots in five columns.', values: { slotLength: '15', clock: '24h', groupByPart: true, showTaken: true, columns: 5 } },
    { id: 'hour-sessions', name: 'Hour sessions', description: 'One-hour slots on a 12-hour clock.', values: { slotLength: '60', clock: '12h', groupByPart: true, showTaken: true, columns: 3 } },
    { id: 'free-only', name: 'Free times only', description: 'One list without headings or taken times.', values: { slotLength: '30', clock: '24h', groupByPart: false, showTaken: false, columns: 4 } },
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
    baselineLabel: 'Free time field',
    enhancedLabel: 'Slot picker',
    description: 'A plain time field accepts any time and only reports after submitting that it is taken; the slot picker shows what is free before anything is chosen.',
  },
  instruction: 'Choose a day, then a free time, and confirm it. The arrow keys move within the days and within the times.',
  relatedPatterns: [
    { slug: 'date-range-picker', reason: 'Another booking control, for a period of days instead of a time on one day.' },
    { slug: 'week-strip', reason: 'A row of days to choose from, like the day row above the slots.' },
    { slug: 'date-picker', reason: 'When the day may lie further ahead, a full calendar replaces the short row of days.' },
    { slug: 'roving-tabindex', reason: 'The technique behind the single tab stop of the day row and the slot grid.' },
    { slug: 'inline-validation', reason: 'The baseline reports a taken time only after submitting; showing availability first prevents the error.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
