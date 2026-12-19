import { definePattern } from '@/registry/types'

export type EmptyStateConfig = {
  illustration: boolean
  secondaryAction: boolean
  echoQuery: boolean
}

export const defaults: EmptyStateConfig = {
  illustration: true,
  secondaryAction: true,
  echoQuery: true,
}

export default definePattern<EmptyStateConfig>({
  id: 'empty-state',
  slug: 'empty-state',
  number: 90,
  name: 'Empty State',
  nameStatus: 'established',
  aliases: ['Empty States', 'Zero State', 'Blank Slate', 'No Results State', 'Zero Data State'],
  shortDescription: 'Three kinds of empty states: first use, no results and cleared, each with its own message and action.',
  description:
    'When a list has nothing to show, the interface explains why and offers the next step. First use invites the first item, no results echoes the search and offers Clear filters, and cleared says everything is done. The state gives way to content with a short crossfade.',
  categories: ['onboarding-guidance', 'feedback-status'],
  tags: ['empty state', 'zero state', 'blank slate', 'no results', 'first run', 'onboarding', 'search', 'inbox zero', 'guidance'],
  searchKeywords: [
    'nothing to show message',
    'no search results page',
    'first time user screen',
    'all caught up screen',
    'inbox zero state',
    'what to show when list is empty',
    'create your first project',
  ],
  classification: {
    types: ['feedback-pattern', 'component-pattern'],
    triggers: ['state-change', 'input', 'click'],
    motion: ['opacity', 'translation'],
    platforms: ['cross-platform'],
    environments: ['react', 'native-css'],
    performance: 'lightweight',
    performanceNote: 'A static layout with a short fade and slide. Use bundled icons or inline SVG so the state does not flash while images load.',
  },
  interactionLabel: 'State Transition',
  trigger: 'A collection becomes or starts empty',
  difficulty: 'beginner',
  techniques: ['Kind derived from data', 'Copy per kind', 'Echoed search term', 'Icon-based illustration', 'Focus management after the action disappears'],
  cssProperties: ['animation', 'opacity', 'transform', 'min-height'],
  jsApis: ['HTMLElement.focus()', 'aria-live', 'role="status"'],
  parameters: [
    { key: 'illustration', label: 'Illustration', type: 'boolean', urlKey: 'illustration', description: 'Shows the decorative icon illustration above the message.' },
    { key: 'secondaryAction', label: 'Secondary Action', type: 'boolean', urlKey: 'secondary', description: 'Shows the secondary button (Import or Restore all).' },
    { key: 'echoQuery', label: 'Echo Search Term', type: 'boolean', urlKey: 'echo', description: 'Repeats the search term in the no-results message.' },
  ],
  defaults,
  presets: [
    { id: 'guided', name: 'Guided', values: { ...defaults } },
    { id: 'minimal', name: 'Minimal', description: 'No illustration and no secondary action.', values: { illustration: false, secondaryAction: false, echoQuery: true } },
    { id: 'generic', name: 'Generic', description: 'Generic no-results copy without echoing the search.', values: { illustration: true, secondaryAction: true, echoQuery: false } },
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
    baselineLabel: '“No data”',
    enhancedLabel: 'Empty states',
    description: 'The baseline shows the same “No data” for every situation and no way forward. Each empty state explains its cause and offers the matching action.',
  },
  instruction: 'Switch between the three kinds, or create a project, search for “invoice” and archive the project to see each state.',
  relatedPatterns: [
    { slug: 'skeleton-to-content', reason: 'The state before data arrives; an empty state is what remains when there is no data to show.' },
    { slug: 'list-item-removal', reason: 'Removing or archiving the last item leads into the cleared empty state.' },
    { slug: 'expandable-search', reason: 'Searching is the usual cause of the no-results state.' },
    { slug: 'toast-stack', reason: 'Another way to confirm outcomes; an empty state is a lasting message instead of a transient one.' },
    { slug: 'reasoning-disclosure', reason: 'Both turn a waiting or blank moment into informative guidance.' },
    { slug: 'faceted-filters', reason: 'Filters that show a result count for every option, so a choice that returns nothing is visible in advance.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
