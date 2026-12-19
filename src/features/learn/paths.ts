/**
 * Curated learning paths (spec §29I). A step is a pattern, a Motion Lab tool or a glossary entry.
 * Progress is the optional per-pattern learning state (Not Explored → Viewed → Practiced →
 * Understood) — no points, streaks or achievements.
 */
export type LearningStep =
  | { kind: 'pattern'; slug: string; note: string }
  | { kind: 'lab'; tool: 'easing' | 'spring' | 'duration' | 'stagger' | 'transform' | 'curves'; title: string; note: string }
  | { kind: 'glossary'; id: string; title: string; note: string }

export interface LearningPath {
  id: string
  title: string
  description: string
  steps: LearningStep[]
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'motion-fundamentals',
    title: 'Motion Fundamentals',
    description: 'The building blocks behind every animation in this library: how long, how it accelerates, and what moves.',
    steps: [
      { kind: 'lab', tool: 'duration', title: 'Timing and Duration', note: 'Watch the same motion at 75–1,000 ms and notice where it stops feeling responsive.' },
      { kind: 'lab', tool: 'easing', title: 'Easing Functions', note: 'Drag the cubic-bezier handles and compare CSS keywords with mathematical easings.' },
      { kind: 'lab', tool: 'spring', title: 'Spring Physics', note: 'Change stiffness, damping and mass; read the overshoot and settling time from the graphs.' },
      { kind: 'glossary', id: 'opacity', title: 'Opacity Transitions', note: 'Why fading is cheap to animate — and when a fade alone is not enough.' },
      { kind: 'lab', tool: 'transform', title: 'Transform Animations', note: 'Translate, scale, rotate — and why the order of transform functions matters.' },
      { kind: 'lab', tool: 'stagger', title: 'Staggered Animations', note: 'Sequence many elements from different origins without making the interface feel slow.' },
    ],
  },
  {
    id: 'premium-microinteractions',
    title: 'Premium Microinteractions',
    description: 'Small moments of feedback that make an interface feel crafted rather than assembled.',
    steps: [
      { kind: 'pattern', slug: 'hover-feedback', note: 'Start with the quietest signal: how a control acknowledges the pointer.' },
      { kind: 'pattern', slug: 'magnetic-button', note: 'Proximity-based attraction with a spring return.' },
      { kind: 'pattern', slug: 'toggle-squash', note: 'Squash and stretch borrowed from character animation.' },
      { kind: 'pattern', slug: 'confirmation-pulse', note: 'Acknowledging success through motion instead of text.' },
      { kind: 'pattern', slug: 'checkmark-draw', note: 'A progressively drawn SVG stroke as a success state.' },
      { kind: 'pattern', slug: 'liquid-heart', note: 'An expressive favourite interaction with fluid fill and burst.' },
    ],
  },
  {
    id: 'navigation-continuity',
    title: 'Navigation and Spatial Continuity',
    description: 'Motion that explains where things come from and where they go.',
    steps: [
      { kind: 'pattern', slug: 'sliding-indicator', note: 'A selection that travels instead of jumping.' },
      { kind: 'pattern', slug: 'origin-aware-menu', note: 'Menus that grow out of the control that opened them.' },
      { kind: 'pattern', slug: 'expandable-search', note: 'A compact icon that expands into a full search field.' },
      { kind: 'pattern', slug: 'shared-element-transition', note: 'Keeping an element continuous between two views — and how FLIP makes it possible.' },
      { kind: 'pattern', slug: 'staged-focus', note: 'Directing attention with dimming, elevation and sequencing.' },
    ],
  },
  {
    id: 'loading-feedback',
    title: 'Loading and Feedback',
    description: 'Making waiting feel shorter and outcomes unmistakable.',
    steps: [
      { kind: 'pattern', slug: 'skeleton-to-content', note: 'Placeholders that match the final layout, so nothing jumps.' },
      { kind: 'pattern', slug: 'button-to-progress', note: 'One control that carries the whole lifecycle: idle, loading, progress, success, error.' },
      { kind: 'pattern', slug: 'toast-stack', note: 'Non-blocking notifications that stack, expand and expire.' },
      { kind: 'pattern', slug: 'doherty-threshold', note: 'Experience how response time and feedback strategy change perceived speed.' },
    ],
  },
  {
    id: 'accessible-interactions',
    title: 'Accessible Interactions',
    description: 'Keyboard, focus and announcements: what keeps an interface usable without a mouse or without sight.',
    steps: [
      { kind: 'pattern', slug: 'focus-visible', note: 'Start with the signal every keyboard user relies on: a focus indicator that appears when it helps.' },
      { kind: 'pattern', slug: 'skip-link', note: 'One Tab and Enter past repeated navigation, straight to the main content.' },
      { kind: 'pattern', slug: 'modal-dialog', note: 'Moving focus into a dialog, keeping it there, and returning it to the trigger on close.' },
      { kind: 'pattern', slug: 'roving-tabindex', note: 'One tab stop per widget; the arrow keys move within it.' },
      { kind: 'pattern', slug: 'live-region', note: 'Announcing changes away from the focus without moving it.' },
      { kind: 'pattern', slug: 'combobox', note: 'Filtering a list while focus stays in the text field, with aria-activedescendant.' },
      { kind: 'pattern', slug: 'tree-view', note: 'A complete composite widget: arrow keys, expand and collapse, and type-ahead.' },
    ],
  },
  {
    id: 'forms-that-help',
    title: 'Forms That Help',
    description: 'Inputs that prevent errors, explain them clearly and never lose what was typed.',
    steps: [
      { kind: 'pattern', slug: 'floating-label', note: 'A label that moves out of the way instead of disappearing, so filled fields stay named.' },
      { kind: 'pattern', slug: 'inline-validation', note: 'Check a field when it is left, and clear the error the moment the value is fixed.' },
      { kind: 'pattern', slug: 'password-strength-meter', note: 'A meter, a text label and hints that update as the password is typed.' },
      { kind: 'pattern', slug: 'otp-input', note: 'Separate boxes that behave like one field: paste, auto-advance and error recovery.' },
      { kind: 'pattern', slug: 'tag-input', note: 'Typed values become removable chips, with keyboard and paste support.' },
      { kind: 'pattern', slug: 'multi-step-form', note: 'A long form split into steps, each validated before moving on.' },
      { kind: 'pattern', slug: 'autosave-status', note: 'Saving automatically and saying so, including failures and offline edits.' },
      { kind: 'pattern', slug: 'date-range-picker', note: 'A start and an end in a calendar grid, with presets and keyboard navigation.' },
    ],
  },
  {
    id: 'overlays-menus',
    title: 'Overlays and Menus',
    description: 'Layered interface from the lightest hint to a full dialog: when each one fits, and how it behaves.',
    steps: [
      { kind: 'pattern', slug: 'side-drawer', note: 'A panel that slides in from the edge over a scrim, for filters, details or navigation.' },
      { kind: 'pattern', slug: 'tooltip', note: 'The lightest overlay: a short label on hover or focus, after a delay.' },
      { kind: 'pattern', slug: 'popover', note: 'Interactive content anchored to its trigger that stays inside the visible area.' },
      { kind: 'pattern', slug: 'hover-card', note: 'A rich preview with delays that let the pointer reach it.' },
      { kind: 'pattern', slug: 'context-menu', note: 'Actions where the pointer is: a right-click or a long-press.' },
      { kind: 'pattern', slug: 'modal-dialog', note: 'Blocking the page for one decision — and handing focus back afterwards.' },
      { kind: 'pattern', slug: 'dropdown-menu', note: 'Menu-button semantics with complete keyboard support.' },
      { kind: 'pattern', slug: 'bottom-sheet', note: 'Detents, dragging and flinging on touch, with a keyboard alternative.' },
    ],
  },
  {
    id: 'working-with-data',
    title: 'Working with Data',
    description: 'Finding, comparing and acting on many records without losing your place.',
    steps: [
      { kind: 'pattern', slug: 'sortable-table', note: 'Column headers that sort, show the direction and reorder rows smoothly.' },
      { kind: 'pattern', slug: 'faceted-filters', note: 'Narrowing a result set with counts that show what each choice returns.' },
      { kind: 'pattern', slug: 'master-detail', note: 'A list beside its detail on wide layouts, a pushed view with Back on narrow ones.' },
      { kind: 'pattern', slug: 'infinite-scroll', note: 'The next page loads as the end comes into view, with a Load more button as fallback.' },
      { kind: 'pattern', slug: 'bulk-selection', note: 'Checkboxes, Shift ranges and an action bar for acting on many rows at once.' },
      { kind: 'pattern', slug: 'virtualized-list', note: 'Rendering only the rows near the viewport, inside a spacer that keeps the full height.' },
    ],
  },
  {
    id: 'ai-interfaces',
    title: 'AI Interfaces',
    description: 'Keeping generated content readable, verifiable and under the reader’s control.',
    steps: [
      { kind: 'pattern', slug: 'reasoning-disclosure', note: 'Showing that work is happening, then collapsing it into a summary that can be expanded.' },
      { kind: 'pattern', slug: 'streaming-response', note: 'An answer written chunk by chunk, with auto-scroll that yields to the reader, and Stop.' },
      { kind: 'pattern', slug: 'inline-citations', note: 'Tying each claim to its source, with a preview and a jump to the sources list.' },
      { kind: 'pattern', slug: 'ghost-text', note: 'A suggestion at the caret: Tab accepts it, a shortcut takes one word, Escape dismisses it.' },
      { kind: 'pattern', slug: 'ai-diff-review', note: 'Accepting or rejecting each proposed change before the text settles.' },
    ],
  },
  {
    id: 'hci',
    title: 'Human-Computer Interaction',
    description: 'Classic models and principles behind layout, choice and performance decisions — with their limits.',
    steps: [
      { kind: 'pattern', slug: 'fitts-law', note: 'Target size and distance versus movement time.' },
      { kind: 'pattern', slug: 'hick-hyman-law', note: 'Number of choices versus decision time — and why “fewer is always better” is wrong.' },
      { kind: 'pattern', slug: 'doherty-threshold', note: 'Response time and the historical ~400 ms concept.' },
      { kind: 'pattern', slug: 'law-of-proximity', note: 'Elements near each other are perceived as a group: spacing as structure.' },
      { kind: 'pattern', slug: 'chunking', note: 'Grouping long strings and content into small, meaningful units.' },
      { kind: 'pattern', slug: 'von-restorff-effect', note: 'Among similar items, the one that differs is the one most likely to be remembered.' },
      { kind: 'pattern', slug: 'goal-gradient-effect', note: 'The tendency to approach a goal increases as it gets closer — and why progress must be honest.' },
    ],
  },
]
