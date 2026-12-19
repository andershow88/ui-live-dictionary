import { definePattern } from '@/registry/types'

export type RovingTabindexConfig = {
  wrap: boolean
  homeEnd: boolean
}

export const defaults: RovingTabindexConfig = {
  wrap: true,
  homeEnd: true,
}

export default definePattern<RovingTabindexConfig>({
  id: 'roving-tabindex',
  slug: 'roving-tabindex',
  number: 92,
  name: 'Roving Tabindex',
  nameStatus: 'established',
  aliases: ['Roving Focus', 'Arrow Key Navigation', 'Toolbar Keyboard Navigation'],
  shortDescription: 'One Tab stop for a whole widget: arrow keys move focus between its items, Tab moves on.',
  description:
    'In a composite widget such as a toolbar, only one item has tabindex="0" while the rest have tabindex="-1". Arrow keys move focus between items and move the tabindex with it, Home and End jump to the ends, and Tab leaves the widget. This keeps the Tab sequence short without hiding any control from keyboard users.',
  categories: ['accessibility', 'buttons-controls'],
  tags: ['tabindex', 'keyboard', 'toolbar', 'focus management', 'composite widget', 'arrow keys', 'aria'],
  searchKeywords: [
    'arrow keys move between buttons',
    'toolbar keyboard navigation',
    'one tab stop for a group',
    'tabindex minus one',
    'move focus with arrow keys',
    'too many tab stops',
  ],
  classification: {
    types: ['accessibility-pattern', 'interaction-pattern'],
    triggers: ['keyboard', 'focus'],
    motion: [],
    platforms: ['desktop', 'keyboard'],
    environments: ['react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'A key handler changes two tabindex attributes and calls focus(); nothing is measured or animated.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Arrow keys, Home and End inside the widget; Tab to enter and leave',
  difficulty: 'advanced',
  techniques: ['Roving tabindex', 'Composite widget keyboard model', 'Programmatic focus', 'Toolbar role', 'aria-activedescendant (alternative)'],
  cssProperties: ['outline', 'outline-offset'],
  jsApis: ['HTMLElement.focus()', 'KeyboardEvent.key', 'tabIndex'],
  parameters: [
    { key: 'wrap', label: 'Wrap Around', type: 'boolean', urlKey: 'wrap', description: 'Whether the arrow keys continue from the last item to the first, and the other way round.' },
    { key: 'homeEnd', label: 'Home and End', type: 'boolean', urlKey: 'homeend', description: 'Whether Home and End jump to the first and last item.' },
  ],
  defaults,
  presets: [
    { id: 'full', name: 'Full keyboard model', values: { ...defaults } },
    { id: 'no-wrap', name: 'Stop at the ends', description: 'Arrow keys stop at the first and last button.', values: { wrap: false, homeEnd: true } },
    { id: 'minimal', name: 'Arrows only', description: 'No wrapping, no Home or End.', values: { wrap: false, homeEnd: false } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: true,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Every button a Tab stop',
    enhancedLabel: 'Roving tabindex',
    description: 'Without the technique every button adds a Tab stop; with it the toolbar is one stop and arrow keys do the rest.',
  },
  instruction: 'Click the title field, press Tab to enter the toolbar, then use the arrow keys, Home and End.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'Menus use the same arrow-key model, with focus moving between menu items.' },
    { slug: 'sliding-indicator', reason: 'A tab list uses roving focus and a moving selection indicator.' },
    { slug: 'skip-link', reason: 'Another way to shorten the Tab path through a page.' },
    { slug: 'focus-visible', reason: 'Focus moved by arrow keys needs a clearly visible indicator.' },
    { slug: 'tree-view', reason: 'A larger widget built on roving focus, where the Left and Right arrows also collapse and expand items.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
