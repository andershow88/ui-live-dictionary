import { definePattern } from '@/registry/types'

export type ExpandableSearchConfig = {
  duration: number
  easing: string
  expandedWidth: number
  highlightMatches: boolean
  collapseOnBlur: boolean
  maxResults: number
}

export const defaults: ExpandableSearchConfig = {
  duration: 320,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  expandedWidth: 300,
  highlightMatches: true,
  collapseOnBlur: true,
  maxResults: 5,
}

export default definePattern<ExpandableSearchConfig>({
  id: 'expandable-search',
  slug: 'expandable-search',
  number: 31,
  name: 'Expandable Search Field',
  nameStatus: 'descriptive',
  originalName: 'Search expand',
  aliases: ['Expanding Search Bar', 'Collapsible Search', 'Search Icon to Input', 'Animated Search Input', 'Inline Search Reveal'],
  shortDescription: 'A compact search icon that grows into a working search field with live results, then collapses again.',
  description:
    'A search icon button takes almost no space in a toolbar. Activating it expands the control into a text input with focus moved to it; typing filters results live with the matching text highlighted, a clear button resets the query, and Escape or blur on an empty field collapses it back to the icon.',
  categories: ['navigation', 'microinteractions', 'layout-components'],
  tags: ['search', 'input', 'expand', 'collapse', 'toolbar', 'combobox', 'filter', 'focus', 'clear button'],
  searchKeywords: [
    'search expand',
    'expanding search bar',
    'search icon animation',
    'search icon turns into input',
    'collapsible search',
    'search field grows',
    'live search results highlight',
    'toolbar search',
  ],
  classification: {
    types: ['component-pattern', 'microinteraction', 'navigation-pattern'],
    triggers: ['click', 'focus', 'input', 'keyboard'],
    motion: ['layout-animation', 'opacity', 'translation'],
    platforms: ['cross-platform', 'pointer', 'keyboard', 'touch'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'One absolutely positioned element changes width, so toolbar siblings never reflow. The results panel animates opacity and transform. Filtering a few dozen items is trivial; large datasets need debouncing or virtualisation.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Activating the search icon; typing in the expanded field',
  difficulty: 'intermediate',
  techniques: ['Width transition on an absolutely positioned element', 'Focus management', 'Live filtering', 'Match highlighting', 'Combobox keyboard handling'],
  cssProperties: ['width', 'opacity', 'transform', 'transition'],
  jsApis: ['HTMLElement.focus()', 'input event', 'focusout / blur', 'aria-activedescendant'],
  parameters: [
    { key: 'duration', label: 'Duration', type: 'number', min: 100, max: 800, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the expand and collapse animation.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'Timing curve of the width change.' },
    { key: 'expandedWidth', label: 'Expanded Width', type: 'number', min: 200, max: 420, step: 10, unit: 'px', urlKey: 'width', description: 'Width of the field when expanded (stage size).' },
    { key: 'highlightMatches', label: 'Highlight Matches', type: 'boolean', urlKey: 'highlight', description: 'Marks the matching part of each result name.' },
    { key: 'collapseOnBlur', label: 'Collapse on Blur', type: 'boolean', urlKey: 'blur', description: 'Collapses the field when it loses focus while empty.' },
    { key: 'maxResults', label: 'Maximum Results', type: 'number', min: 2, max: 8, step: 1, unit: 'items', urlKey: 'results', description: 'How many results are listed at most.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { duration: 200 } },
    { id: 'smooth', name: 'Smooth', values: { duration: 480, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' } },
    { id: 'wide', name: 'Wide', values: { expandedWidth: 400, maxResults: 6 } },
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
    baselineLabel: 'Instant swap',
    enhancedLabel: 'Expanding',
    description: 'Both versions are fully functional. The baseline swaps the icon for the field in one frame; the expanding version grows from the icon so the relationship stays clear.',
  },
  instruction: 'Click the search icon, then type a file name such as “road” or “report”.',
  relatedPatterns: [
    { slug: 'dropdown-menu', reason: 'Another transient toolbar control that needs focus management and dismissal.' },
    { slug: 'staged-focus', reason: 'Also uses motion to direct attention to the part of the interface that just became relevant.' },
    { slug: 'sticky-navigation', reason: 'Search fields are often placed in sticky headers where space is limited.' },
    { slug: 'sliding-indicator', reason: 'A related toolbar-level navigation control with spring-animated selection.' },
    { slug: 'command-palette', reason: 'A search field that opens from anywhere by shortcut and runs commands as well as finding content.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
