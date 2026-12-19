import { definePattern } from '@/registry/types'

export type AccordionConfig = {
  selection: 'single' | 'multiple'
  duration: number
  easing: string
  rotateChevron: boolean
}

export const defaults: AccordionConfig = {
  selection: 'single',
  duration: 260,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  rotateChevron: true,
}

export default definePattern<AccordionConfig>({
  id: 'accordion',
  slug: 'accordion',
  number: 95,
  name: 'Accordion',
  nameStatus: 'established',
  aliases: ['Collapsible Sections', 'Expandable Panels', 'FAQ Accordion', 'Collapse Panel'],
  shortDescription: 'Stacked headings that each expand or collapse a panel of content, one or several at a time.',
  description:
    'An accordion is a list of section headers, each controlling a content panel. Activating a header expands its panel with an animated height change and rotates a chevron; in single mode the other sections close. Headers are buttons inside headings with aria-expanded and aria-controls.',
  categories: ['layout-components'],
  tags: ['accordion', 'expand', 'collapse', 'faq', 'disclosure', 'panel', 'chevron', 'height'],
  searchKeywords: ['expand and collapse sections', 'faq expand answer', 'collapsible panels', 'show hide content sections', 'animate height auto', 'only one section open'],
  classification: {
    types: ['component-pattern', 'accessibility-pattern'],
    triggers: ['click', 'keyboard', 'state-change'],
    motion: ['layout-animation', 'rotation'],
    platforms: ['cross-platform', 'keyboard'],
    environments: ['native-css', 'react'],
    performance: 'lightweight',
    performanceNote:
      'Animating grid-template-rows relayouts the panel and the content below it, which is cheap for a few short sections. The chevron rotation is compositor-only.',
  },
  interactionLabel: 'State Transition',
  trigger: 'Click, tap or Enter/Space on a section header',
  difficulty: 'beginner',
  techniques: ['grid-template-rows 0fr to 1fr', 'Disclosure semantics', 'Roving focus between headers', 'Delayed visibility'],
  cssProperties: ['grid-template-rows', 'interpolate-size', 'visibility', 'transition', 'transform'],
  jsApis: ['aria-expanded', 'aria-controls', 'KeyboardEvent'],
  parameters: [
    {
      key: 'selection',
      label: 'Open Sections',
      type: 'segmented',
      options: [
        { value: 'single', label: 'One at a time' },
        { value: 'multiple', label: 'Several' },
      ],
      urlKey: 'sel',
      description: 'Whether opening a section closes the others.',
    },
    { key: 'duration', label: 'Duration', type: 'number', min: 0, max: 600, step: 10, unit: 'ms', urlKey: 'dur', description: 'Length of the expand and collapse animation.' },
    { key: 'easing', label: 'Easing', type: 'easing', urlKey: 'ease', description: 'Timing curve for the height change and the chevron.' },
    { key: 'rotateChevron', label: 'Rotate Chevron', type: 'boolean', urlKey: 'chev', description: 'Turns the chevron to point up while a section is open.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', description: 'Short and crisp, for dense settings screens.', values: { duration: 160, easing: 'cubic-bezier(0.2, 0, 0, 1)' } },
    { id: 'smooth', name: 'Smooth', description: 'Slower, softer landing for long answers.', values: { duration: 420, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' } },
    { id: 'multi', name: 'Multi-open', description: 'Sections stay open independently.', values: { selection: 'multiple' } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Instant show/hide',
    enhancedLabel: 'Animated height',
    description: 'Without a transition the panel pops open and the content below jumps; the animated version moves it smoothly and turns the chevron.',
  },
  instruction: 'Click a header to open its section, or focus one and use the arrow keys, Enter and Space.',
  relatedPatterns: [
    { slug: 'expandable-search', reason: 'Another expand-and-collapse transition that animates a container’s size.' },
    { slug: 'sliding-indicator', reason: 'Often paired with accordions and tabs to mark the active section.' },
    { slug: 'list-item-removal', reason: 'Also collapses content without leaving a visual jump in the surrounding layout.' },
    { slug: 'reasoning-disclosure', reason: 'The same disclosure mechanism, used to tuck an assistant’s working steps behind a one-line summary.' },
    { slug: 'tree-view', reason: 'Nested disclosure: each folder row expands and collapses its children, announced with aria-expanded.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
