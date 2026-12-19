import { definePattern } from '@/registry/types'

export type ContextMenuConfig = {
  longPressMs: number
  flipToFit: boolean
  submenuDelay: number
  duration: number
}

export const defaults: ContextMenuConfig = {
  longPressMs: 500,
  flipToFit: true,
  submenuDelay: 150,
  duration: 140,
}

export default definePattern<ContextMenuConfig>({
  id: 'context-menu',
  slug: 'context-menu',
  number: 57,
  name: 'Context Menu',
  nameStatus: 'established',
  aliases: ['Right-Click Menu', 'Contextual Menu', 'Shortcut Menu', 'Long-Press Menu'],
  shortDescription: 'A menu of actions that opens at the pointer for the object that was right-clicked, focused or long-pressed.',
  description:
    'A context menu offers the actions for one object right where the user is working. It opens on a secondary click, on Shift+F10 or the Menu key, or on a long press on touch, is placed at the pointer and flipped to stay inside the available area, and follows the menu keyboard model with a submenu.',
  categories: ['overlays-popovers', 'navigation'],
  tags: ['context menu', 'right click', 'contextmenu', 'submenu', 'shortcut hints', 'long press', 'keyboard', 'menu'],
  searchKeywords: [
    'right click menu',
    'menu at cursor position',
    'open menu on right click',
    'long press menu on touch',
    'shift f10 context menu',
    'menu flips near screen edge',
    'file actions menu',
    'submenu opens on hover',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern'],
    triggers: ['click', 'long-press', 'keyboard', 'selection'],
    motion: ['scale', 'opacity'],
    platforms: ['desktop', 'pointer', 'keyboard', 'touch'],
    environments: ['react', 'browser-apis', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'One absolutely positioned element animated with transform and opacity. The menu is measured once when it opens.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Secondary click, Shift+F10 or the Menu key, or a long press on touch',
  difficulty: 'intermediate',
  techniques: ['contextmenu event', 'Pointer-anchored placement', 'Edge flipping', 'Roving focus', 'Submenu with hover intent', 'Long-press timer'],
  cssProperties: ['transform', 'transform-origin', 'opacity', 'position'],
  jsApis: ['contextmenu event', 'Pointer Events', 'KeyboardEvent', 'getBoundingClientRect()', 'Element.focus()'],
  parameters: [
    { key: 'longPressMs', label: 'Long-Press Time', type: 'number', min: 300, max: 900, step: 50, unit: 'ms', urlKey: 'press', description: 'How long a touch has to stay down before the menu opens.' },
    { key: 'flipToFit', label: 'Flip at Edges', type: 'boolean', urlKey: 'flip', description: 'Opens the menu to the left of or above the pointer when it would cross an edge of the window.' },
    { key: 'submenuDelay', label: 'Submenu Delay', type: 'number', min: 0, max: 400, step: 10, unit: 'ms', urlKey: 'sub', description: 'Hover time on “Move to” before its submenu opens.' },
    { key: 'duration', label: 'Animation Duration', type: 'number', min: 0, max: 300, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the open transition of the menu and submenu.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'no-flip', name: 'No Edge Handling', description: 'The menu is placed at the pointer even where it does not fit.', values: { flipToFit: false } },
    { id: 'patient', name: 'Patient Touch', description: 'A longer press and a slower submenu.', values: { longPressMs: 750, submenuDelay: 250 } },
    { id: 'instant', name: 'Instant', values: { duration: 0, submenuDelay: 0 } },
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
    baselineLabel: 'Toolbar only',
    enhancedLabel: 'Context menu',
    description: 'Without a context menu the actions live in a toolbar that only works after selecting the file; the context menu puts them at the pointer.',
  },
  instruction: 'Right-click a file, or focus one and press Shift+F10. Try “Move to” and the arrow keys.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'The same menu keyboard model, opened from a button instead of at the pointer.' },
    { slug: 'origin-aware-menu', reason: 'Its entrance grows from the point of interaction, as a context menu does.' },
    { slug: 'swipe-actions', reason: 'The touch-first way to reach row actions where a context menu is not available.' },
    { slug: 'command-palette', reason: 'Another route to the same commands, driven by the keyboard.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
