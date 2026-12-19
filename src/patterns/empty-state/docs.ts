import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { EmptyStateConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An empty state is what a list, table or page shows when it has nothing to display. A good one explains why it is empty and offers the next step. There are three common kinds: first use (nothing has been created yet), no results (a search or filter matched nothing) and cleared (everything has been dealt with).',
    howItWorks:
      'The interface derives the kind from its data: no items at all means first use; items exist but none match the current search or filters means no results; every item completed or archived means cleared. Each kind gets its own message and its own primary action: Create, Clear filters, or the next piece of work. When the data changes, the empty state gives way to content (or the reverse) with a short crossfade.',
    trigger: 'A collection has nothing to show, because it is new, because of the current search or filters, or because the work is done.',
    whyUseful:
      'A blank area looks broken and offers no way forward. An empty state tells people what the space is for, why nothing is shown and what to do next, which turns a dead end into guidance. The three kinds need different messages because the reason for emptiness is different.',
    userExperience: 'The space is never blank. A new user is invited to start, a searcher is told what was searched and how to widen it, and someone who finished everything is told so.',
    commonlyUsed: ['Project and document lists', 'Search results and filtered tables', 'Inboxes and task lists', 'Dashboards before data arrives'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translateY (small entrance)'],
    implementationTechniques: [
      'Derive the kind from data, not from a flag set in several places: no items, no visible items with an active query or filter, no active items.',
      'Render one component per kind with its own copy and action, sharing a layout (illustration, headline, description, actions).',
      'Echo the user’s search term (escaped, and truncated if long) in the no-results message and make the primary action undo the cause: clear the search and filters.',
      'Keep the container size stable so the surrounding layout does not jump when switching between content and empty state.',
      'Build illustrations from icons or inline SVG and mark them aria-hidden; the headline and description carry the meaning.',
      'Move focus deliberately when the control that was activated disappears, for example to the search field after Clear filters or to the headline when the list becomes empty.',
    ],
    suggestedTiming: 'Crossfade between empty state and content in 150–300 ms, with a small upward entrance of a few pixels.',
    suggestedEasing: 'ease-out.',
    performance: ['Nothing demanding: a static layout with a short fade. Load illustrations as part of the bundle (icons or inline SVG) so the empty state does not flash while images load.'],
    accessibility: [
      'Use a real heading for the message and real buttons for the actions; the illustration is decorative (aria-hidden).',
      'Announce changes that the user caused politely (“No projects match ‘invoice’.”) through a live region, because the previous content disappears.',
      'Preserve keyboard focus: do not leave focus on an element that has been removed.',
      'Text and icons need sufficient contrast; do not rely on the illustration to convey the reason.',
      'Do not remove the search field or filters when the results are empty: they are how people recover.',
    ],
  },
  bestPractices: {
    whenToUse: ['Every list, table or view that can be empty', 'The first-run experience of a feature', 'Search and filter results'],
    whenNotToUse: ['Short, transient gaps while data loads (use a skeleton or spinner instead)', 'Errors, which need their own state with a retry action'],
    recommendedBehavior: [
      'Say what the space is for and what to do next, in one headline and one sentence.',
      'Offer one primary action; add a secondary one only when it serves a real second path (such as importing).',
      'For no results, echo the search term and offer Clear filters.',
      'For cleared, acknowledge the achievement and avoid inventing work.',
      'Keep the tone calm and consistent with the rest of the product.',
    ],
    commonMistakes: [
      'A blank area or a bare “No data”',
      'The same message for first use, no results and cleared',
      'No action, or an action that does not match the reason for emptiness',
      'Hiding the filters that caused the empty result',
      'Illustrations so large that the action is pushed below the fold',
    ],
    mobile: ['Keep the illustration small, centre the content, and keep the primary action in the thumb zone with a full-width or large target.'],
    reducedMotion: 'The entrance slide is removed and the change between content and empty state is a short opacity fade (100 ms) or instant. Messages, actions and announcements are identical.',
  },
  useCases: [
    { context: 'Project list', example: 'A new workspace invites the first project, offering Create and Import.' },
    { context: 'Search', example: 'A search for “invoice” that matches nothing offers to clear the filters.' },
    { context: 'Inbox', example: 'An inbox that has been archived down to zero says “All caught up”.' },
  ],
  references: [
    { title: 'Designing Empty States in Complex Applications', url: 'https://www.nngroup.com/articles/empty-state-interface-design/', source: 'Nielsen Norman Group' },
    { title: 'Understanding Status Messages (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'HTMLElement.focus()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus', source: 'MDN' },
  ],
}

export function implementation(config: EmptyStateConfig): ImplementationExample[] {
  const { illustration, secondaryAction, echoQuery } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'The kind of empty state is derived from the data; each kind has its own message and primary action.',
      code: `type Project = { id: number; name: string; archived: boolean }
type Kind = 'content' | 'first' | 'noresults' | 'cleared'

export function kindOf(items: Project[], visible: Project[]): Kind {
  if (visible.length > 0) return 'content'
  if (items.length === 0) return 'first'
  if (items.every((p) => p.archived)) return 'cleared'
  return 'noresults'
}

export function EmptyState({ kind, query, onCreate, onImport, onClear, onRestore }: {
  kind: Exclude<Kind, 'content'>
  query: string
  onCreate: () => void
  onImport: () => void
  onClear: () => void
  onRestore: () => void
}) {
  return (
    <div className="empty">
      ${illustration ? `<div aria-hidden className="illustration">{/* icon or inline SVG */}</div>` : '{/* no illustration */}'}
      {kind === 'first' && (
        <>
          <h3>Create your first project</h3>
          <p>Projects bring files, tasks and teammates together.</p>
          <button onClick={onCreate}>Create project</button>${secondaryAction ? '\n          <button onClick={onImport}>Import</button>' : ''}
        </>
      )}
      {kind === 'noresults' && (
        <>
          <h3>${echoQuery ? 'No projects match “{query}”' : 'No projects match these filters'}</h3>
          <p>Check the spelling, try a broader term, or clear the filters.</p>
          <button onClick={onClear}>Clear filters</button>
        </>
      )}
      {kind === 'cleared' && (
        <>
          <h3>All caught up</h3>
          <p>You have archived every project. New projects will show up here.</p>
          <button onClick={onCreate}>New project</button>${secondaryAction ? '\n          <button onClick={onRestore}>Restore all</button>' : ''}
        </>
      )}
    </div>
  )
}`,
      notes: ['Keep the search field and filters visible in every kind so people can recover.', 'Announce the change through a role="status" region and manage focus when the activated button disappears.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'A calm entrance for the empty state, removed for reduced motion.',
      code: `.empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; min-height: 100%; text-align: center; padding: 24px;
  animation: empty-in 300ms ease-out both;
}
.empty h3 { font-size: 16px; font-weight: 600; }
.empty p { max-width: 360px; color: var(--muted-foreground); }

@keyframes empty-in { from { opacity: 0; transform: translateY(4px); } }

@media (prefers-reduced-motion: reduce) {
  .empty { animation: empty-fade 100ms linear both; }
}
@keyframes empty-fade { from { opacity: 0; } }`,
    },
  ]
}

export function prompt(config: EmptyStateConfig): string {
  const { illustration, secondaryAction, echoQuery } = config
  return `Implement three empty states for a "Projects" list in React + TypeScript and switch between them from the data.

Kinds
1. First use (no projects exist): ${illustration ? 'a decorative illustration built from icons (aria-hidden), ' : ''}headline "Create your first project", one sentence of explanation, primary button "Create project"${secondaryAction ? ' and secondary button "Import"' : ''}.
2. No results (projects exist but the search or filters match none): headline ${echoQuery ? '"No projects match “{term}”" echoing the (escaped, truncated) search term' : '"No projects match these filters"'}, a hint to broaden the search, primary button "Clear filters" that resets the search and filters and returns focus to the search field.
3. Cleared (every project is archived): headline "All caught up", a short positive sentence, primary button "New project"${secondaryAction ? ' and secondary "Restore all"' : ''}.

Behaviour
- Derive the kind from the data (no items; no visible items with a query or filter; no active items). Creating the first project replaces the empty state with the list using a 300 ms fade with a 4 px upward entrance (100 ms opacity-only with prefers-reduced-motion).
- Keep the search field and filters visible in every state; keep the container size stable.
- Announce changes politely through role="status" and move focus when the activated button is removed.

Baseline to avoid: an empty area that only says "No data" for every situation.`
}
