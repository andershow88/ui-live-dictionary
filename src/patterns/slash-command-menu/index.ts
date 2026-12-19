import { definePattern } from '@/registry/types'

export type SlashCommandMenuConfig = {
  transition: number
  showDescriptions: boolean
  showHints: boolean
}

export const defaults: SlashCommandMenuConfig = {
  transition: 220,
  showDescriptions: true,
  showHints: true,
}

export default definePattern<SlashCommandMenuConfig>({
  id: 'slash-command-menu',
  slug: 'slash-command-menu',
  number: 49,
  name: 'Slash Command Menu',
  nameStatus: 'common',
  aliases: ['Slash Menu', 'Block Insert Menu', 'Command Palette in Editor', 'Slash Commands'],
  shortDescription: 'Type “/” in a block editor to open an inline menu that filters and converts the current block.',
  description:
    'Typing “/” at the start of a block opens a menu of block types under that block. Typing narrows the list, ArrowUp and ArrowDown move the highlight, Enter converts the block with a short transition, and Escape closes the menu while keeping the typed text. Focus stays in the text, with the highlighted command exposed through aria-activedescendant.',
  categories: ['forms-input', 'overlays-popovers'],
  tags: ['slash command', 'block editor', 'inline menu', 'listbox', 'filter', 'aria-activedescendant', 'keyboard', 'editor', 'notion-style'],
  searchKeywords: [
    'slash menu',
    'type slash to insert block',
    'block editor command menu',
    'inline insert menu',
    'slash commands in editor',
    'convert block type with keyboard',
    'notion style menu',
    'editor insert menu',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern', 'accessibility-pattern'],
    triggers: ['keyboard', 'input', 'selection'],
    motion: ['opacity', 'translation'],
    platforms: ['desktop', 'keyboard'],
    environments: ['react', 'css-js', 'waapi'],
    performance: 'lightweight',
    performanceNote:
      'Filtering a few commands per keystroke is trivial. The menu and the converted block animate opacity and transform only, and the menu is positioned once per change.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'Typing “/” at the start of a block, then filtering, arrow keys and Enter',
  difficulty: 'advanced',
  techniques: ['Trigger detection by pattern', 'Active-descendant listbox', 'Anchored inline popup with flipping', 'Block conversion with WAAPI', 'Dismissal that keeps typed text'],
  cssProperties: ['opacity', 'transform', 'position', 'overflow-y'],
  jsApis: ['aria-activedescendant', 'aria-expanded', 'Element.animate()', 'KeyboardEvent.key', 'input event'],
  parameters: [
    { key: 'transition', label: 'Conversion transition', type: 'number', min: 0, max: 600, step: 20, unit: 'ms', urlKey: 'ms', description: 'Duration of the fade and settle on a converted block.' },
    { key: 'showDescriptions', label: 'Descriptions', type: 'boolean', urlKey: 'desc', description: 'Shows a one-line description under each command.' },
    { key: 'showHints', label: 'Shortcut hints', type: 'boolean', urlKey: 'hints', description: 'Shows the markdown-style shortcut at the end of each row.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'minimal', name: 'Minimal', description: 'Labels only, shorter transition.', values: { transition: 140, showDescriptions: false, showHints: false } },
    { id: 'expressive', name: 'Expressive', description: 'A slower settle on conversion.', values: { transition: 420 } },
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
    baselineLabel: 'Toolbar only',
    enhancedLabel: 'Slash menu',
    description: 'A formatting toolbar needs the mouse and a trip away from the text; the slash menu stays at the caret and works from the keyboard.',
  },
  instruction: 'Click the last block, type “/”, then filter, use the arrow keys and press Enter.',
  relatedPatterns: [
    { slug: 'mention-autocomplete', reason: 'The same typed-trigger and listbox technique, triggered by “@”.' },
    { slug: 'combobox', reason: 'The underlying keyboard and ARIA model: input focus with an active descendant.' },
    { slug: 'dropdown-menu', reason: 'A menu with APG keyboard handling, opened from a button instead of typing.' },
    { slug: 'origin-aware-menu', reason: 'Anchored popups that choose their placement from available space.' },
    { slug: 'command-palette', reason: 'The global, shortcut-opened list of commands; the slash menu offers commands in place, at the caret.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
