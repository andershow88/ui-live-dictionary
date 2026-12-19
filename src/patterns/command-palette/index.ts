import { definePattern } from '@/registry/types'

export type CommandPaletteConfig = {
  duration: number
  showGroups: boolean
}

export const defaults: CommandPaletteConfig = {
  duration: 160,
  showGroups: true,
}

export default definePattern<CommandPaletteConfig>({
  id: 'command-palette',
  slug: 'command-palette',
  number: 58,
  name: 'Command Palette',
  nameStatus: 'common',
  aliases: ['Command Menu', 'Command K', 'Quick Actions Palette', 'Omnibar'],
  shortDescription: 'A keyboard-first overlay that finds and runs any command with fuzzy search, groups and nested pages.',
  description:
    'A shortcut such as Cmd/Ctrl+K opens a searchable list of commands. Fuzzy matching ranks results and highlights the matched characters, results are grouped with shortcut hints, arrow keys move the active option while focus stays in the field, and Enter runs the command. Commands can open nested pages, and Backspace on an empty field goes back.',
  categories: ['navigation', 'overlays-popovers'],
  tags: ['command palette', 'cmd k', 'fuzzy search', 'combobox', 'keyboard shortcut', 'quick actions', 'omnibar', 'nested commands'],
  searchKeywords: [
    'cmd k menu',
    'press command k to search',
    'search for commands',
    'fuzzy search commands',
    'quick actions overlay',
    'jump to page with keyboard',
    'spotlight style search',
    'keyboard shortcut launcher',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'navigation-pattern'],
    triggers: ['keyboard', 'input', 'selection'],
    motion: ['scale', 'opacity'],
    platforms: ['desktop', 'keyboard'],
    environments: ['react', 'browser-apis', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'Filtering a local list of commands is a few string comparisons per keystroke; the overlay only animates transform and opacity.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Cmd/Ctrl+K, or a click on the search button',
  difficulty: 'advanced',
  techniques: ['Fuzzy subsequence matching', 'Combobox with aria-activedescendant', 'Grouped listbox', 'Nested pages with a page stack', 'Focus return', 'Shortcut handling'],
  cssProperties: ['transform', 'opacity', 'position'],
  jsApis: ['KeyboardEvent', 'aria-activedescendant', 'Element.focus()', 'scrollTop'],
  parameters: [
    { key: 'duration', label: 'Animation Duration', type: 'number', min: 0, max: 400, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the palette’s entrance.' },
    { key: 'showGroups', label: 'Show Group Headings', type: 'boolean', urlKey: 'groups', description: 'Labels the Recent, Actions and Navigation sections of the results.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { duration: 100 } },
    { id: 'soft', name: 'Soft', values: { duration: 260 } },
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
    baselineLabel: 'Nested menus',
    enhancedLabel: 'Command palette',
    description: 'Without a palette the same commands sit in nested menus that users have to know and click through; the palette reaches them by typing a few letters.',
  },
  instruction: 'Click inside the window and press Cmd/Ctrl+K, then type “theme”, “inbox” or “status”.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'The menu route to the same commands: slower to find, but always visible.' },
    { slug: 'expandable-search', reason: 'Another search entry point that opens from a compact trigger.' },
    { slug: 'collapsible-sidebar', reason: 'The visible navigation that a command palette complements for power users.' },
    { slug: 'context-menu', reason: 'A pointer-driven menu of commands for the object under the cursor.' },
    { slug: 'combobox', reason: 'The underlying ARIA pattern: a text input that filters a listbox and moves a virtual focus with aria-activedescendant.' },
    { slug: 'slash-command-menu', reason: 'Commands offered in place while writing, opened by typing / at the caret.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
