import { definePattern } from '@/registry/types'

export type AvatarStackConfig = {
  trigger: 'hover' | 'click'
  overlap: number
  gap: number
  duration: number
  stagger: number
  maxVisible: number
}

export const defaults: AvatarStackConfig = {
  trigger: 'hover',
  overlap: 12,
  gap: 6,
  duration: 360,
  stagger: 30,
  maxVisible: 5,
}

export default definePattern<AvatarStackConfig>({
  id: 'avatar-stack',
  slug: 'avatar-stack',
  number: 26,
  name: 'Avatar Stack Expansion',
  nameStatus: 'descriptive',
  originalName: 'Avatar fan-out',
  aliases: ['Avatar Fan-Out', 'Avatar Group', 'Facepile', 'Stacked Avatars', 'Overlapping Avatars', 'Expanding Avatar Group'],
  shortDescription: 'A compact stack of overlapping avatars that fans out into individually reachable people.',
  description:
    'Overlapping avatars summarise who is involved in a small space, with a “+N” chip for the rest. On hover, click or keyboard focus the stack spreads out so each person becomes a separate target with a tooltip showing the name.',
  categories: ['layout-components', 'hover-pointer', 'microinteractions'],
  tags: ['avatar', 'stack', 'group', 'facepile', 'overlap', 'expand', 'tooltip', 'overflow', 'collaborators', 'members'],
  searchKeywords: [
    'avatar group',
    'avatar fan out',
    'facepile',
    'overlapping avatars',
    'avatars expand on hover',
    'show all members',
    '+3 more avatars',
    'collaborators list compact',
    'user stack tooltip',
  ],
  classification: {
    types: ['component-pattern', 'microinteraction'],
    triggers: ['hover', 'click', 'focus', 'keyboard'],
    motion: ['translation', 'stagger', 'scale', 'spring'],
    platforms: ['desktop', 'pointer', 'keyboard'],
    environments: ['native-css', 'css-js', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Each avatar is moved with a CSS transform, which runs on the compositor. The container keeps a fixed size, so expanding never triggers layout of the surrounding content.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Hover, click or keyboard focus on the avatar stack',
  difficulty: 'beginner',
  techniques: ['Overlapping layout', 'Transform-based fan-out', 'Staggered transitions', 'Tooltips', 'Overflow indicator', 'Roving keyboard navigation'],
  cssProperties: ['transform', 'transition-delay', 'z-index', 'box-shadow', 'isolation'],
  jsApis: ['Pointer Events', 'focus()', 'KeyboardEvent', 'aria-expanded'],
  parameters: [
    {
      key: 'trigger',
      label: 'Trigger',
      type: 'segmented',
      options: [
        { value: 'hover', label: 'Hover' },
        { value: 'click', label: 'Click' },
      ],
      urlKey: 'trigger',
      description: 'Whether the stack expands while hovered or focused, or after it is clicked.',
    },
    { key: 'overlap', label: 'Overlap', type: 'number', min: 0, max: 24, step: 1, unit: 'px', urlKey: 'overlap', description: 'How far each avatar covers the one before it in the collapsed stack.' },
    { key: 'gap', label: 'Expanded Gap', type: 'number', min: 0, max: 20, step: 1, unit: 'px', urlKey: 'gap', description: 'Space between avatars once the stack is expanded.' },
    { key: 'duration', label: 'Duration', type: 'number', min: 120, max: 800, step: 10, unit: 'ms', urlKey: 'duration', description: 'Length of the expansion of each avatar.' },
    { key: 'stagger', label: 'Stagger', type: 'number', min: 0, max: 80, step: 5, unit: 'ms', urlKey: 'stagger', description: 'Delay between consecutive avatars moving.' },
    { key: 'maxVisible', label: 'Visible Avatars', type: 'number', min: 3, max: 7, step: 1, unit: 'items', urlKey: 'visible', description: 'How many avatars are shown before the overflow chip.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'tight', name: 'Tight', description: 'Heavy overlap, small expansion.', values: { overlap: 16, gap: 2, duration: 240, stagger: 15, maxVisible: 4 } },
    { id: 'spacious', name: 'Spacious', values: { overlap: 8, gap: 12, duration: 420, stagger: 40, maxVisible: 5 } },
    { id: 'click-to-expand', name: 'Click to Expand', values: { trigger: 'click', overlap: 12, gap: 6, duration: 360, stagger: 30, maxVisible: 5 } },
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
    baselineLabel: 'Static stack',
    enhancedLabel: 'Expanding stack',
    description: 'A static stack only summarises the group. The expanding stack turns every avatar into a separate, labelled target.',
  },
  instruction: 'Hover, focus or click the avatars; use the arrow keys to move between people.',
  relatedPatterns: [
    { slug: 'hover-feedback', reason: 'Each avatar needs clear hover and focus feedback.' },
    { slug: 'toast-stack', reason: 'Another stacked layout that expands on hover to reveal its items.' },
    { slug: 'dropdown-menu', reason: 'An alternative for reaching the full list of people.' },
    { slug: 'tilt-card', reason: 'Also lifts an item toward the user on pointer interaction.' },
    { slug: 'fitts-law', reason: 'Expanding raises the target size and spacing of each avatar.' },
    { slug: 'live-cursors', reason: 'Presence in real time: each collaborator’s cursor and name on the shared canvas.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
