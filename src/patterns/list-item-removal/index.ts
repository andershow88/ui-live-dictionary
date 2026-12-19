import { definePattern } from '@/registry/types'

export type ListItemRemovalConfig = {
  technique: 'height' | 'flip'
  exitStyle: 'fade' | 'slide' | 'shrink'
  exitDuration: number
  collapseDuration: number
  easing: string
}

export const defaults: ListItemRemovalConfig = {
  technique: 'height',
  exitStyle: 'slide',
  exitDuration: 220,
  collapseDuration: 320,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
}

export default definePattern<ListItemRemovalConfig>({
  id: 'list-item-removal',
  slug: 'list-item-removal',
  number: 23,
  name: 'Animated List Item Removal',
  nameStatus: 'descriptive',
  originalName: 'Delete collapase',
  aliases: ['Delete Collapse', 'Exit and Collapse Animation', 'List Removal Transition', 'Delete collapse', 'Remove item animation', 'Collapse on delete'],
  shortDescription: 'A deleted item fades out, then the gap closes smoothly; Undo brings the item back.',
  description:
    'When an item is removed from a list it first exits (opacity and a small movement) and then its space collapses, so the remaining items glide up to fill the gap instead of jumping. An Undo action restores the item with a matching enter animation.',
  categories: ['animations-transitions', 'layout-components', 'feedback-status'],
  tags: ['delete', 'remove', 'collapse', 'exit animation', 'layout animation', 'height', 'flip', 'undo', 'list'],
  searchKeywords: [
    'delete animation',
    'delete collapse',
    'delete collapase',
    'remove item animation',
    'list item exit animation',
    'list jumps when item removed',
    'animate removing list item',
    'collapse height on delete',
    'undo delete',
  ],
  classification: {
    types: ['animation-technique', 'transition', 'feedback-pattern'],
    triggers: ['click', 'state-change', 'data-update'],
    motion: ['opacity', 'translation', 'layout-animation', 'scale'],
    platforms: ['cross-platform', 'desktop', 'mobile'],
    environments: ['css-js', 'react', 'waapi', 'motion-react'],
    performance: 'moderate',
    performanceNote:
      'Animating height triggers layout on every frame, which is fine for short lists; the FLIP technique animates transform only and scales better. Opacity and transform for the exit itself are compositor-friendly.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Activating a delete control; Undo restores the item',
  difficulty: 'intermediate',
  techniques: ['Exit animation', 'Layout animation', 'Height collapse', 'Opacity transition', 'FLIP', 'Undo with enter animation'],
  cssProperties: ['height', 'opacity', 'transform', 'overflow', 'transition'],
  jsApis: ['Element.animate()', 'Animation.finished', 'getBoundingClientRect()', 'ResizeObserver'],
  parameters: [
    {
      key: 'technique',
      label: 'Gap Closing Technique',
      type: 'segmented',
      options: [
        { value: 'height', label: 'Height' },
        { value: 'flip', label: 'FLIP' },
      ],
      urlKey: 'technique',
      description: 'Height animates the row’s height to zero; FLIP removes the row and animates neighbours with transforms.',
    },
    {
      key: 'exitStyle',
      label: 'Exit Style',
      type: 'segmented',
      options: [
        { value: 'fade', label: 'Fade' },
        { value: 'slide', label: 'Slide' },
        { value: 'shrink', label: 'Shrink' },
      ],
      urlKey: 'exit',
      description: 'How the removed row’s content leaves before the gap closes.',
    },
    { key: 'exitDuration', label: 'Exit Duration', type: 'number', min: 80, max: 600, step: 10, unit: 'ms', urlKey: 'exitms', description: 'Duration of the fade, slide or shrink of the removed row.' },
    { key: 'collapseDuration', label: 'Collapse Duration', type: 'number', min: 100, max: 800, step: 10, unit: 'ms', urlKey: 'collapsems', description: 'Duration of the gap closing and the neighbours repositioning.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'easing', description: 'Timing function shared by the exit and the collapse.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', values: { technique: 'height', exitStyle: 'fade', exitDuration: 140, collapseDuration: 220, easing: 'cubic-bezier(0.2, 0, 0, 1)' } },
    { id: 'smooth', name: 'Smooth', description: 'Slower, softer exit with a long collapse.', values: { technique: 'flip', exitStyle: 'slide', exitDuration: 320, collapseDuration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' } },
    { id: 'shrink', name: 'Shrink', values: { technique: 'flip', exitStyle: 'shrink', exitDuration: 240, collapseDuration: 360 } },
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
    baselineLabel: 'Item vanishes, list jumps',
    enhancedLabel: 'Exit and collapse',
    description: 'The baseline removes the row instantly so the rows below jump up; the enhanced version exits first, then closes the gap smoothly.',
  },
  instruction: 'Delete a file with the trash button, then try Undo.',
  relatedPatterns: [
    { slug: 'swipe-actions', reason: 'Archive and Delete swipe actions end with this exit and collapse.' },
    { slug: 'drag-lift', reason: 'Uses the same FLIP idea so neighbours make room instead of jumping.' },
    { slug: 'toast-stack', reason: 'The Undo message is a small notification pattern.' },
    { slug: 'shared-element-transition', reason: 'Another layout-aware transition that keeps spatial continuity.' },
    { slug: 'skeleton-to-content', reason: 'Related technique for avoiding abrupt layout changes.' },
    { slug: 'bulk-selection', reason: 'Selecting several rows and removing them in one action.' },
    { slug: 'optimistic-ui', reason: 'Removing an item at once, before the server confirms it, with a way back if that fails.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
