import { definePattern } from '@/registry/types'

export type SkipLinkConfig = {
  navLinks: number
  highlightMs: number
}

export const defaults: SkipLinkConfig = {
  navLinks: 10,
  highlightMs: 1400,
}

export default definePattern<SkipLinkConfig>({
  id: 'skip-link',
  slug: 'skip-link',
  number: 91,
  name: 'Skip Link',
  nameStatus: 'established',
  aliases: ['Skip to Content Link', 'Skip Navigation Link', 'Bypass Blocks Link'],
  shortDescription: 'A first-in-order link, revealed on keyboard focus, that jumps past repeated navigation to the main content.',
  description:
    'A skip link is the first focusable element on a page. It stays hidden until it receives keyboard focus, then appears and lets the user move focus straight to the main content, bypassing the repeated header and navigation. The target is a landmark with tabindex="-1" so it can receive programmatic focus.',
  categories: ['accessibility', 'navigation'],
  tags: ['skip link', 'keyboard', 'focus', 'bypass blocks', 'landmark', 'tab order', 'navigation', 'screen reader'],
  searchKeywords: [
    'skip to main content',
    'skip navigation link',
    'jump past the menu with keyboard',
    'bypass repeated navigation',
    'link appears when pressing tab',
    'tab through every nav link',
  ],
  classification: {
    types: ['accessibility-pattern', 'navigation-pattern'],
    triggers: ['keyboard', 'focus'],
    motion: ['translation', 'opacity'],
    platforms: ['desktop', 'keyboard'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote: 'Plain HTML and CSS; the reveal changes transform and opacity of one element. A script is only needed for focus management in single-page apps.',
  },
  interactionLabel: 'Keyboard Interaction',
  trigger: 'First Tab press, then Enter on the revealed link',
  difficulty: 'beginner',
  techniques: ['Fragment link', 'Visually hidden until focus', 'tabindex="-1" focus target', 'Programmatic focus', 'scroll-margin-top'],
  cssProperties: ['transform', 'opacity', 'outline', 'scroll-margin-top', 'position'],
  jsApis: ['HTMLElement.focus()', 'Element.scrollTo()', 'KeyboardEvent'],
  parameters: [
    { key: 'navLinks', label: 'Navigation Links', type: 'number', min: 4, max: 10, step: 1, unit: 'items', urlKey: 'links', description: 'How many links the header has; each one is a Tab stop without a skip link.' },
    { key: 'highlightMs', label: 'Target Highlight', type: 'number', min: 400, max: 3000, step: 100, unit: 'ms', urlKey: 'highlight', description: 'How long the main heading stays highlighted after focus arrives.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'compact', name: 'Compact header', description: 'A short navigation, where a skip link matters less.', values: { navLinks: 5, highlightMs: 1000 } },
    { id: 'long', name: 'Long navigation', description: 'Ten links make the saving obvious.', values: { navLinks: 10, highlightMs: 2000 } },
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
    baselineLabel: 'No skip link',
    enhancedLabel: 'Skip link',
    description: 'Without a skip link every navigation item is a Tab stop before the content; with one, a single Tab and Enter reach it.',
  },
  instruction: 'Click inside the preview, then press Tab to reveal the link and Enter to use it.',
  relatedPatterns: [
    { slug: 'roving-tabindex', reason: 'Another way to reduce Tab stops: a composite widget exposes a single stop.' },
    { slug: 'focus-visible', reason: 'The revealed link and its target rely on a clearly visible focus indicator.' },
    { slug: 'sticky-navigation', reason: 'A sticky header can cover the skip target; both need a matching scroll offset.' },
    { slug: 'smooth-scrolling', reason: 'Anchor navigation that also moves focus to the destination heading.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
