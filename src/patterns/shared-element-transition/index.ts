import { definePattern } from '@/registry/types'

export type SharedElementConfig = {
  example: 'card' | 'thumbnail' | 'list'
  duration: number
  easing: string
  staggerContent: boolean
}

export const defaults: SharedElementConfig = {
  example: 'card',
  duration: 480,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  staggerContent: true,
}

export default definePattern<SharedElementConfig>({
  id: 'shared-element-transition',
  slug: 'shared-element-transition',
  number: 17,
  name: 'Shared Element Transition',
  nameStatus: 'established',
  originalName: 'Expand the same element',
  aliases: ['Hero Animation', 'Morph Transition', 'Container Transform', 'Expandable Card', 'Card to Detail Transition', 'FLIP Transition'],
  shortDescription: 'A compact element expands into its detail view, so the user sees one object change, not two screens swap.',
  description:
    'The same visual element (an image, a title, a container) exists in both the compact and the expanded view. Its position and size are measured in both states and animated between them, which keeps visual continuity. It is typically built with the FLIP technique or the View Transitions API.',
  categories: ['animations-transitions', 'navigation', 'layout-components'],
  tags: ['shared element', 'flip', 'hero', 'morph', 'expand', 'detail view', 'continuity', 'layout animation', 'view transitions'],
  searchKeywords: [
    'expand card into page',
    'expandable card',
    'hero animation',
    'morph transition',
    'FLIP',
    'card to detail page transition',
    'thumbnail to full image',
    'list item to inspector',
    'image zooms into detail view',
    'view-transition-name',
  ],
  classification: {
    types: ['transition', 'navigation-pattern', 'animation-technique'],
    triggers: ['click', 'state-change'],
    motion: ['shared-element', 'layout-animation', 'translation', 'scale', 'opacity', 'stagger'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'waapi', 'react', 'motion-react', 'browser-apis'],
    performance: 'moderate',
    performanceNote:
      'Only transform and opacity are animated, so the motion runs on the compositor. Cost comes from measuring layout (getBoundingClientRect) before and after the change and from scaling large images.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Selecting a compact item (click, tap or Enter) and dismissing the detail view',
  difficulty: 'advanced',
  techniques: ['FLIP (First, Last, Invert, Play)', 'Shared element matching', 'Layout animation', 'Staggered content reveal', 'View Transitions API'],
  cssProperties: ['transform', 'transform-origin', 'opacity', 'view-transition-name', 'will-change'],
  jsApis: ['Element.animate()', 'getBoundingClientRect()', 'document.startViewTransition()', 'ViewTransition'],
  parameters: [
    {
      key: 'example',
      label: 'Example',
      type: 'segmented',
      options: [
        { value: 'card', label: 'Card → page' },
        { value: 'thumbnail', label: 'Thumbnail → image' },
        { value: 'list', label: 'List → inspector' },
      ],
      urlKey: 'example',
      description: 'Which compact element expands and what it becomes.',
    },
    { key: 'duration', label: 'Duration', type: 'number', min: 150, max: 1000, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the expansion and collapse.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'Timing curve of the shared elements.' },
    { key: 'staggerContent', label: 'Stagger Detail Content', type: 'boolean', urlKey: 'stagger', description: 'Reveals the remaining detail content one piece after another once the shared elements arrive.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', description: 'Short and decisive, for frequent navigation.', values: { duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)', staggerContent: false } },
    { id: 'smooth', name: 'Smooth', description: 'Slower and softer so the relationship is easy to follow.', values: { duration: 640, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', staggerContent: true } },
    { id: 'expressive', name: 'Expressive', values: { duration: 760, easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)', staggerContent: true } },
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
    baselineLabel: 'Standard crossfade',
    enhancedLabel: 'Shared element',
    description: 'A standard transition fades the whole detail view in, so no element visibly connects the two states. The shared element version moves the image and title from where they were.',
  },
  instruction: 'Select an item to expand it, then close it again (button or Escape).',
  relatedPatterns: [
    { slug: 'origin-aware-menu', reason: 'Also anchors a transition to the element that triggered it.' },
    { slug: 'list-item-removal', reason: 'Another FLIP-based layout animation, where siblings reflow smoothly.' },
    { slug: 'staged-focus', reason: 'Often combined: the expanded view dims and focuses the rest of the interface.' },
    { slug: 'skeleton-to-content', reason: 'Detail content frequently loads after the shared element has arrived.' },
    { slug: 'mask-reveal', reason: 'An alternative way to reveal the expanded content during the transition.' },
    { slug: 'master-detail', reason: 'Opening a detail view from a list, where continuity between the two views matters.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
