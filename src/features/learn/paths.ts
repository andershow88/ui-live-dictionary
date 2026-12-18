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
    id: 'hci',
    title: 'Human-Computer Interaction',
    description: 'Three classic models behind layout and performance decisions — with their limits.',
    steps: [
      { kind: 'pattern', slug: 'fitts-law', note: 'Target size and distance versus movement time.' },
      { kind: 'pattern', slug: 'hick-hyman-law', note: 'Number of choices versus decision time — and why “fewer is always better” is wrong.' },
      { kind: 'pattern', slug: 'doherty-threshold', note: 'Response time and the historical ~400 ms concept.' },
    ],
  },
]
