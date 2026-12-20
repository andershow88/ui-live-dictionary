import { definePattern } from '@/registry/types'

export type NaturalLanguageDateInputConfig = {
  suggestions: boolean
  liveInterpretation: boolean
  weekdayRule: string
  numericOrder: string
}

export const defaults: NaturalLanguageDateInputConfig = {
  suggestions: true,
  liveInterpretation: true,
  weekdayRule: 'today',
  numericOrder: 'day-first',
}

export default definePattern<NaturalLanguageDateInputConfig>({
  id: 'natural-language-date-input',
  slug: 'natural-language-date-input',
  number: 113,
  name: 'Natural Language Date Input',
  nameStatus: 'descriptive',
  aliases: ['Natural Language Date Parser', 'Smart Date Input', 'Relative Date Input', 'Free-Text Date Entry'],
  shortDescription: 'A date field that understands “tomorrow”, “next fri” or “in 2 weeks” and shows the date it read.',
  description:
    'People type a date the way they would say it. A rule-based parser reads relative words, weekdays, offsets and written or numeric dates, shows the full date and its distance from today under the field while typing, and offers completions for partial words in a suggestion list. Enter accepts: the field then shows the resolved date and how the text was understood, and ambiguous input follows documented rules.',
  categories: ['forms-input'],
  tags: ['date input', 'natural language', 'date parsing', 'relative dates', 'combobox', 'suggestions', 'autocomplete', 'due date', 'keyboard'],
  searchKeywords: [
    'type tomorrow into a date field',
    'date field that understands words',
    'parse dates from text',
    'next friday date input',
    'in 3 days date field',
    'smart due date field',
    'relative date parser',
    'human readable date entry',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern'],
    triggers: ['input', 'keyboard', 'selection'],
    motion: ['opacity', 'translation'],
    platforms: ['desktop', 'mobile', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'Each keystroke runs a few regular expressions over a short string and filters about forty phrases for suggestions; dates are integer day numbers, so there is no date library and no time zone work. Only opacity and transform animate.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Typing a date in words or numbers; arrow keys and Enter in the suggestion list',
  difficulty: 'advanced',
  techniques: ['Rule-based date parser', 'Integer UTC day arithmetic', 'Combobox with list autocomplete', 'Live interpretation via aria-describedby', 'Round-trip formatting', 'Polite live region'],
  cssProperties: ['opacity', 'transform', 'visibility'],
  jsApis: ['role="combobox"', 'aria-activedescendant', 'aria-describedby', 'Date.UTC()', 'Intl.DateTimeFormat', 'Intl.RelativeTimeFormat'],
  parameters: [
    { key: 'suggestions', label: 'Suggestions', type: 'boolean', urlKey: 'suggest', description: 'Shows a list that completes partial words, each entry with the date it stands for.' },
    { key: 'liveInterpretation', label: 'Live interpretation', type: 'boolean', urlKey: 'live', description: 'Shows the understood date under the field while typing; when off, the date appears only after Enter.' },
    {
      key: 'weekdayRule',
      label: 'Weekday typed on that day',
      type: 'segmented',
      options: [
        { value: 'today', label: 'Means today' },
        { value: 'next', label: 'Means next week' },
      ],
      urlKey: 'weekday',
      description: 'What “friday” means when today is a Friday: today, or the Friday a week later.',
    },
    {
      key: 'numericOrder',
      label: 'Ambiguous numbers',
      type: 'segmented',
      options: [
        { value: 'day-first', label: 'Day first' },
        { value: 'month-first', label: 'Month first' },
      ],
      urlKey: 'order',
      description: 'How 05/06 is read when both numbers could be the month. Dotted dates such as 24.12. are always day first.',
    },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: 'Suggestions and live interpretation, day first.', values: { ...defaults } },
    { id: 'us-dates', name: 'US dates', description: 'Ambiguous numbers are read month first: 05/06 is 6 May.', values: { numericOrder: 'month-first' } },
    { id: 'forward', name: 'Forward-looking', description: 'A weekday typed on that same day means next week.', values: { weekdayRule: 'next' } },
    { id: 'quiet', name: 'Quiet', description: 'No list and no live reading: the date appears after Enter.', values: { suggestions: false, liveInterpretation: false } },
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
    baselineLabel: 'YYYY-MM-DD only',
    enhancedLabel: 'Natural language',
    description:
      'A strict field accepts only YYYY-MM-DD and reports a mistake after Enter, so people work out the date themselves; the natural language field reads “next fri” and shows the date before it is accepted.',
  },
  instruction: 'Type a date in your own words, such as “tomorrow”, “next fri” or “in 2 weeks”, then press Enter.',
  relatedPatterns: [
    { slug: 'combobox', reason: 'The suggestion list follows the same combobox and listbox keyboard model.' },
    { slug: 'date-picker', reason: 'The calendar way to choose one date; both are often offered in the same field.' },
    { slug: 'segmented-date-field', reason: 'A structured alternative for typing an exact date without any ambiguity.' },
    { slug: 'inline-validation', reason: 'Also waits until the person is done before it speaks in an error tone.' },
    { slug: 'ghost-text', reason: 'Another way to complete partial input while the person types.' },
  ],
  addedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
