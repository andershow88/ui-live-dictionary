import { definePattern } from '@/registry/types'

export type HickConfig = {
  choices: string
  layout: string
  shuffle: boolean
  trials: number
  protocol: string
}

export const defaults: HickConfig = {
  choices: '8',
  layout: 'grouped',
  shuffle: false,
  trials: 6,
  protocol: 'single',
}

export default definePattern<HickConfig>({
  id: 'hick-hyman-law',
  slug: 'hick-hyman-law',
  number: 37,
  name: 'Hick–Hyman Law',
  nameStatus: 'scientific',
  originalName: 'Hicks Law',
  aliases: ['Hick’s Law', 'Hick\'s Law', 'Hicks Law', 'Hick Law', 'Hick-Hyman Law', 'Hick Hyman Law', 'Choice reaction time', 'Hick–Hyman'],
  shortDescription: 'Decision time grows with the number of equally likely choices — find commands and compare layouts.',
  description:
    'The Hick–Hyman law relates choice reaction time to the amount of information in a decision: RT = a + b × log₂(n + 1) for n equally probable alternatives. This experiment asks you to find commands among 2, 4, 8 or 16 choices in flat, grouped, searchable and progressively disclosed layouts. It is illustrative and includes search and pointing time, not only decision time.',
  categories: ['ux-principles'],
  tags: ['hick', 'hyman', 'choice', 'decision time', 'reaction time', 'menu design', 'progressive disclosure', 'information theory', 'ux law'],
  searchKeywords: [
    'Hicks Law',
    'hick',
    'hick’s law',
    'number of choices',
    'decision time',
    'too many options',
    'menu length',
    'choice overload',
    'progressive disclosure',
    'cluttered interface',
    'grouped menu',
  ],
  classification: {
    types: ['ux-principle'],
    triggers: ['click', 'input', 'selection'],
    motion: [],
    platforms: ['desktop', 'pointer', 'cross-platform'],
    environments: ['react', 'svg', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'A few dozen DOM nodes and a small SVG plot; no continuous animation loop while idle.',
  },
  interactionLabel: 'Interactive Experiment',
  trigger: 'Find and select the named command as quickly and accurately as you can',
  difficulty: 'intermediate',
  techniques: ['Choice-reaction task', 'Grouping', 'Search filtering', 'Progressive disclosure', 'Linear regression'],
  cssProperties: ['display: grid', 'gap'],
  jsApis: ['performance.now()', 'Pointer Events', 'KeyboardEvent'],
  parameters: [
    {
      key: 'choices',
      label: 'Number of Choices (n)',
      type: 'segmented',
      options: [
        { value: '2', label: '2' },
        { value: '4', label: '4' },
        { value: '8', label: '8' },
        { value: '16', label: '16' },
      ],
      urlKey: 'n',
      description: 'How many commands are offered. Each is equally likely to be the target.',
    },
    {
      key: 'layout',
      label: 'Organisation',
      type: 'select',
      options: [
        { value: 'flat', label: 'Flat list' },
        { value: 'grouped', label: 'Grouped' },
        { value: 'searchable', label: 'Searchable' },
        { value: 'progressive', label: 'Progressive disclosure' },
      ],
      urlKey: 'layout',
      description: 'How the same commands are organised. In comparison mode the left side is always an unordered, cluttered wall.',
    },
    { key: 'shuffle', label: 'Reshuffle Every Trial', type: 'boolean', urlKey: 'shuffle', description: 'Moves the commands to new positions on every trial. Off lets you learn the positions (practice effect).' },
    { key: 'trials', label: 'Trials per Run', type: 'number', min: 4, max: 20, step: 1, unit: '', urlKey: 'trials', description: 'Number of commands to find in one run.' },
    {
      key: 'protocol',
      label: 'Protocol',
      type: 'segmented',
      options: [
        { value: 'single', label: 'Single' },
        { value: 'sweep', label: 'Sweep 2→16' },
      ],
      urlKey: 'protocol',
      description: 'Single: one run with the chosen n. Sweep: run n = 2, 4, 8 and 16 one after another.',
    },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'few', name: 'Two choices', description: 'The smallest decision.', values: { choices: '2', layout: 'flat', shuffle: false, trials: 6, protocol: 'single' } },
    { id: 'wall', name: 'Sixteen, flat', description: 'Sixteen commands in one flat list.', values: { choices: '16', layout: 'flat', shuffle: false, trials: 6, protocol: 'single' } },
    { id: 'searchable', name: 'Searchable', description: 'Type to filter instead of scanning.', values: { choices: '16', layout: 'searchable', shuffle: true, trials: 6, protocol: 'single' } },
    { id: 'sweep', name: 'Sweep 2→16', description: 'Run all four sizes to see the trend.', values: { choices: '2', layout: 'flat', shuffle: true, trials: 5, protocol: 'sweep' } },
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
    baselineLabel: 'Cluttered',
    enhancedLabel: 'Well organised',
    description:
      'The left side shows every command in an unordered, dense wall that is reshuffled each trial; the right side uses the selected organisation. The same scripted pointer runs on both.',
  },
  instruction: 'Click Start, then find the command named in the prompt as quickly and accurately as you can.',
  relatedPatterns: [
    { slug: 'fitts-law', reason: 'The companion law for movement time: choosing takes time (Hick–Hyman) and so does reaching the choice (Fitts).' },
    { slug: 'dropdown-menu', reason: 'A menu is where the number and grouping of choices matter most.' },
    { slug: 'expandable-search', reason: 'Searching replaces scanning a long list of choices.' },
    { slug: 'origin-aware-menu', reason: 'Progressive disclosure: reveal options only when their parent is opened.' },
    { slug: 'doherty-threshold', reason: 'Another timing law: how quickly the system should respond to the choice.' },
    { slug: 'chunking', reason: 'Grouping options into a few labelled sets: a common way to keep a long list of choices manageable.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
