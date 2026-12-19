import { definePattern } from '@/registry/types'

export type CollapsibleSidebarConfig = {
  duration: number
  railWidth: number
  tooltips: boolean
}

export const defaults: CollapsibleSidebarConfig = {
  duration: 260,
  railWidth: 60,
  tooltips: true,
}

export default definePattern<CollapsibleSidebarConfig>({
  id: 'collapsible-sidebar',
  slug: 'collapsible-sidebar',
  number: 60,
  name: 'Collapsible Sidebar',
  nameStatus: 'common',
  aliases: ['Navigation Rail', 'Icon Rail Sidebar', 'Collapsible Navigation Drawer', 'Mini Sidebar'],
  shortDescription: 'A sidebar that shrinks to an icon rail with fading labels, tooltips and a keyboard shortcut.',
  description:
    'Instead of hiding the navigation, a collapsible sidebar shrinks to a rail of icons. The width animates, labels fade, icons and the active indicator stay aligned, the rail shows tooltips on hover and keyboard focus, and a toggle with aria-expanded (plus a Cmd/Ctrl+B shortcut) switches the state. Nav groups expand in place.',
  categories: ['navigation', 'layout-components'],
  tags: ['sidebar', 'navigation rail', 'drawer', 'collapse', 'icon rail', 'tooltip', 'aria-expanded', 'shortcut', 'app shell'],
  searchKeywords: [
    'collapse sidebar to icons',
    'mini sidebar',
    'icon only navigation',
    'toggle sidebar with keyboard shortcut',
    'sidebar tooltips when collapsed',
    'expandable navigation groups',
    'app shell sidebar',
  ],
  classification: {
    types: ['component-pattern', 'navigation-pattern', 'transition'],
    triggers: ['click', 'keyboard', 'state-change', 'hover', 'focus'],
    motion: ['layout-animation', 'opacity'],
    platforms: ['desktop', 'pointer', 'keyboard'],
    environments: ['react', 'native-css', 'css-js'],
    performance: 'moderate',
    performanceNote: 'The width transition triggers layout of the sidebar and the content next to it. It is inexpensive for a small shell; labels and badges animate only opacity.',
  },
  interactionLabel: 'State Transition',
  trigger: 'The toggle button, Cmd/Ctrl+B, or opening a group from the rail',
  difficulty: 'intermediate',
  techniques: ['Width transition', 'Label fade with delay', 'Fixed icon position', 'State-driven tooltips', 'Expandable groups with grid-template-rows', 'Keyboard shortcut'],
  cssProperties: ['width', 'opacity', 'grid-template-rows', 'transition-delay', 'overflow'],
  jsApis: ['aria-expanded', 'aria-current', 'inert', 'KeyboardEvent', 'getBoundingClientRect()'],
  parameters: [
    { key: 'duration', label: 'Animation Duration', type: 'number', min: 0, max: 500, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the width transition; labels fade in proportion to it.' },
    { key: 'railWidth', label: 'Rail Width', type: 'number', min: 48, max: 88, step: 2, unit: 'px', urlKey: 'rail', description: 'Width of the sidebar when collapsed to icons.' },
    { key: 'tooltips', label: 'Rail Tooltips', type: 'boolean', urlKey: 'tips', description: 'Shows a tooltip with the destination name on hover and keyboard focus while collapsed.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { duration: 160 } },
    { id: 'relaxed', name: 'Relaxed', values: { duration: 380 } },
    { id: 'wide-rail', name: 'Wide Rail', values: { railWidth: 76 } },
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
    baselineLabel: 'Hamburger',
    enhancedLabel: 'Icon rail',
    description: 'A hamburger hides the navigation completely, so no destinations are visible; the rail keeps the icons and the active page in view.',
  },
  instruction: 'Click “Collapse”, hover the icons, or focus the app and press Cmd/Ctrl+B.',
  relatedPatterns: [
    { slug: 'sliding-indicator', reason: 'The active indicator in navigation, here kept aligned across both widths.' },
    { slug: 'sticky-navigation', reason: 'Another way to keep navigation available while content takes the space.' },
    { slug: 'breadcrumbs', reason: 'Secondary navigation that works next to a sidebar.' },
    { slug: 'bottom-tab-bar', reason: 'The mobile counterpart for primary navigation.' },
    { slug: 'command-palette', reason: 'A keyboard route to the same destinations.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
