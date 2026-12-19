import { definePattern } from '@/registry/types'

export type DropdownMenuConfig = {
  triggerAt: 'top-left' | 'top-right' | 'bottom-right'
  closeOnSelect: boolean
  loopFocus: boolean
  typeahead: boolean
  duration: number
}

export const defaults: DropdownMenuConfig = {
  triggerAt: 'top-right',
  closeOnSelect: true,
  loopFocus: true,
  typeahead: true,
  duration: 160,
}

export default definePattern<DropdownMenuConfig>({
  id: 'dropdown-menu',
  slug: 'dropdown-menu',
  number: 30,
  name: 'Dropdown Menu',
  nameStatus: 'established',
  originalName: 'Dropdown menu',
  aliases: ['Menu Button', 'Action Menu', 'Select Menu', 'Popup Menu', 'Overflow Menu'],
  shortDescription: 'A button that opens a list of actions with full keyboard, focus and dismissal behaviour.',
  description:
    'A menu button opens a popup menu of actions or choices. A complete implementation follows the WAI-ARIA menu button pattern: roles and states, arrow-key navigation with roving focus, typeahead, Home/End, Escape and outside-click dismissal, focus returned to the trigger, and placement that stays inside the available space.',
  categories: ['navigation', 'layout-components', 'buttons-controls'],
  tags: ['menu', 'menu button', 'dropdown', 'aria', 'roving focus', 'typeahead', 'keyboard', 'focus management', 'popup'],
  searchKeywords: [
    'dropdown',
    'menu',
    'select menu',
    'menu button',
    'dropdown keyboard navigation',
    'close menu on escape',
    'click outside to close',
    'accessible dropdown',
    'menu focus management',
    'sort menu',
  ],
  classification: {
    types: ['component-pattern', 'navigation-pattern', 'accessibility-pattern'],
    triggers: ['click', 'keyboard', 'selection', 'focus'],
    motion: ['scale', 'opacity'],
    platforms: ['desktop', 'pointer', 'keyboard', 'cross-platform'],
    environments: ['react', 'browser-apis', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'A single popup element with a transform and opacity transition. Placement is measured once on open; keyboard handling is event-driven.',
  },
  interactionLabel: 'Component',
  trigger: 'Click, Enter, Space or ArrowDown/ArrowUp on the menu button',
  difficulty: 'advanced',
  techniques: ['WAI-ARIA menu button pattern', 'Roving focus', 'Typeahead', 'Outside-click dismissal', 'Collision-aware placement', 'Focus restoration'],
  cssProperties: ['transform', 'opacity', 'visibility', 'position'],
  jsApis: ['KeyboardEvent', 'Element.focus()', 'getBoundingClientRect()', 'aria-haspopup', 'aria-expanded'],
  parameters: [
    {
      key: 'triggerAt',
      label: 'Trigger Position',
      type: 'select',
      options: [
        { value: 'top-left', label: 'Top left' },
        { value: 'top-right', label: 'Top right' },
        { value: 'bottom-right', label: 'Bottom right' },
      ],
      urlKey: 'at',
      description: 'Where the menu button sits; the menu adjusts its placement to stay inside the window.',
    },
    { key: 'closeOnSelect', label: 'Close on Select', type: 'boolean', urlKey: 'close', description: 'Closes the menu after an item or option is chosen.' },
    { key: 'loopFocus', label: 'Loop Focus', type: 'boolean', urlKey: 'loop', description: 'ArrowDown on the last item moves to the first, and vice versa.' },
    { key: 'typeahead', label: 'Typeahead', type: 'boolean', urlKey: 'typeahead', description: 'Typing characters moves focus to the next item whose label starts with them.' },
    { key: 'duration', label: 'Animation Duration', type: 'number', min: 0, max: 400, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the open and close transition.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'bottom', name: 'Bottom Toolbar', description: 'The menu has to flip upward.', values: { triggerAt: 'bottom-right' } },
    { id: 'persistent', name: 'Stay Open', description: 'Menu stays open after a choice.', values: { closeOnSelect: false } },
    { id: 'instant', name: 'Instant', values: { duration: 0 } },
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
    baselineLabel: 'Click-only menu',
    enhancedLabel: 'Accessible menu',
    description: 'The baseline opens and selects with the mouse only: no keyboard support, no Escape, no outside-click dismissal, no focus management and no repositioning.',
  },
  instruction: 'Open the menu with the pointer or keyboard, then choose a sort order.',
  relatedPatterns: [
    { slug: 'origin-aware-menu', reason: 'Adds a placement-aware entrance animation to menus like this one.' },
    { slug: 'sliding-indicator', reason: 'Another keyboard-navigable control with roving focus.' },
    { slug: 'expandable-search', reason: 'Also manages focus and dismissal for a transient control in a toolbar.' },
    { slug: 'sticky-navigation', reason: 'Toolbars with menu buttons are often part of sticky navigation.' },
    { slug: 'context-menu', reason: 'The same menu semantics, opened at the pointer by a right-click or a long-press instead of a button.' },
    { slug: 'combobox', reason: 'When the list is long, a text field that filters the options replaces scrolling through a menu.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
