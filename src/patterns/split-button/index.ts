import { definePattern } from '@/registry/types'

export type SplitButtonConfig = {
  defaultAction: string
  rememberChoice: boolean
  duration: number
}

export const defaults: SplitButtonConfig = {
  defaultAction: 'merge',
  rememberChoice: true,
  duration: 140,
}

export default definePattern<SplitButtonConfig>({
  id: 'split-button',
  slug: 'split-button',
  number: 98,
  name: 'Split Button',
  nameStatus: 'established',
  aliases: ['Split Button Menu', 'Button with Dropdown Arrow', 'Primary Action with Menu', 'Merge Button Dropdown'],
  shortDescription: 'A primary button joined to a menu arrow: one click for the default action, alternatives on demand.',
  description:
    'A split button pairs a primary action with a separate arrow button that opens a menu of related alternatives. The main part runs the default in one click; choosing an alternative runs it and can become the remembered default. The arrow follows the menu button pattern with its own accessible name.',
  categories: ['buttons-controls', 'overlays-popovers'],
  tags: ['split button', 'menu button', 'default action', 'dropdown', 'button group', 'aria-haspopup', 'merge'],
  searchKeywords: [
    'button with dropdown arrow',
    'primary action and menu',
    'merge pull request button',
    'remember last chosen action',
    'send and schedule button',
    'button with options menu',
  ],
  classification: {
    types: ['component-pattern', 'accessibility-pattern'],
    triggers: ['click', 'keyboard', 'selection'],
    motion: ['opacity', 'translation'],
    platforms: ['desktop', 'pointer', 'keyboard', 'cross-platform'],
    environments: ['react', 'native-css', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'One small popup with opacity and transform transitions; the only measurement is taken once when the menu opens.',
  },
  interactionLabel: 'Component',
  trigger: 'Click the main part for the default action; click or use the keyboard on the arrow for alternatives',
  difficulty: 'beginner',
  techniques: ['Joined button group', 'Menu button pattern', 'Remembered default', 'Roving focus', 'Live region announcements'],
  cssProperties: ['border-radius', 'opacity', 'transform', 'outline'],
  jsApis: ['aria-haspopup', 'aria-expanded', 'KeyboardEvent', 'Element.focus()'],
  parameters: [
    {
      key: 'defaultAction',
      label: 'Initial Default',
      type: 'select',
      options: [
        { value: 'merge', label: 'Merge pull request' },
        { value: 'squash', label: 'Squash and merge' },
        { value: 'rebase', label: 'Rebase and merge' },
      ],
      urlKey: 'default',
      description: 'Which action the main part runs before the user has chosen anything.',
    },
    { key: 'rememberChoice', label: 'Remember Choice', type: 'boolean', urlKey: 'remember', description: 'Choosing an alternative also makes it the default label of the main part.' },
    { key: 'duration', label: 'Menu Transition', type: 'number', min: 0, max: 300, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the menu fade and chevron rotation.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'fixed', name: 'Fixed default', description: 'The main part never changes.', values: { rememberChoice: false } },
    { id: 'squash-first', name: 'Squash first', values: { defaultAction: 'squash' } },
    { id: 'snappy', name: 'Snappy', values: { duration: 80 } },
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
    baselineLabel: 'Menu-only button',
    enhancedLabel: 'Split button',
    description: 'The baseline is a single button that only opens a menu, so even the common action needs two clicks. The split button runs the default in one.',
  },
  instruction: 'Click the main button to merge, or open the arrow to choose another strategy.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'The arrow opens the same menu button pattern, with the same keyboard model.' },
    { slug: 'origin-aware-menu', reason: 'Another popup menu whose motion starts at its trigger.' },
    { slug: 'button-to-progress', reason: 'The main action of a split button often continues into a progress state.' },
    { slug: 'confirmation-pulse', reason: 'Feedback that confirms which action just ran.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
