import type { GlossaryEntry } from './types'
import { mdn, hig, wcag, apg, reactDev, webdev } from './refs'

const c = 'interaction-design' as const

export const INTERACTION_ENTRIES: GlossaryEntry[] = [
  {
    id: 'affordance', term: 'Affordance', aliases: ['affordances'], category: c,
    short: 'A possible action that an object offers to a person, as determined by its properties and the person’s abilities.',
    detail:
      'The term comes from perceptual psychology and was brought into design by Don Norman. A button affords pressing, a slider affords dragging, a text field affords typing. Affordances exist whether or not they are visible.\n\nWhat the interface must add is perceivable evidence of them; that evidence is the signifier. A flat element that looks like plain text may afford a click but communicates nothing.',
    example: 'A card that lifts and shows a grab cursor on hover signals that it can be dragged.',
    relatedPatterns: ['hover-feedback', 'drag-lift'], relatedTerms: ['signifier', 'discoverability', 'feedforward'],
    references: [],
  },
  {
    id: 'signifier', term: 'Signifier', aliases: ['signifiers'], category: c,
    short: 'A perceivable cue that shows where and how an action can be performed.',
    detail:
      'Signifiers make affordances discoverable: a button’s shape and label, a drag handle’s grip dots, a chevron on a collapsible row, a scrollbar thumb. They can be visual, auditory or haptic.\n\nWhen users miss an interaction, the usual cause is a missing signifier, not a missing feature.',
    example: 'Three grip dots on a list item signify “drag to reorder”.',
    relatedPatterns: ['swipe-actions', 'custom-cursor'], relatedTerms: ['affordance', 'discoverability', 'feedforward', 'visual-hierarchy'],
    references: [],
  },
  {
    id: 'feedback', term: 'Feedback', aliases: [], category: c,
    short: 'The system’s visible response that tells the user an action has been received and what happened.',
    detail:
      'Good feedback is immediate, proportionate and specific: a pressed state within 100 ms, a progress indicator for longer waits, a confirmation or error message afterwards. Without it people repeat actions or assume the interface is broken.\n\nFeedback can combine visual change, motion, sound and haptics, but should never rely on a single channel, particularly colour alone.',
    example: 'A button shows a spinner when clicked and a checkmark when the request succeeds.',
    relatedPatterns: ['hover-feedback', 'confirmation-pulse', 'toast-stack', 'button-to-progress'], relatedTerms: ['feedforward', 'perceived-performance', 'microinteraction'],
    references: [hig('Feedback', 'feedback')],
  },
  {
    id: 'feedforward', term: 'Feedforward', aliases: [], category: c,
    short: 'Information shown before an action that tells the user what it will do.',
    detail:
      'Where feedback reports what happened, feedforward previews what will happen: a label that names the result, a hover preview, a drag ghost showing the drop position, a disabled state with a reason.\n\nIt reduces errors because people can predict the outcome before committing.',
    example: 'While dragging a file, the target folder highlights and a label reads “Move to Projects”.',
    relatedPatterns: ['press-and-hold', 'drag-lift', 'hover-feedback'], relatedTerms: ['feedback', 'affordance', 'error-prevention'],
    references: [],
  },
  {
    id: 'discoverability', term: 'Discoverability', aliases: ['discoverable'], category: c,
    short: 'How easily people can find out that a feature or interaction exists and how it works.',
    detail:
      'Hidden gestures such as long-press, swipe or keyboard shortcuts are efficient for experienced users but invisible to new ones. Discoverability depends on signifiers, consistent conventions, onboarding hints and a visible fallback for every hidden interaction.\n\nThe usual remedy is to expose hidden actions in a menu or button as well, so they can be found and then learned.',
    example: 'Swipe actions on a row are also available through a visible “…” button.',
    relatedPatterns: ['swipe-actions', 'press-and-hold'], relatedTerms: ['signifier', 'affordance', 'progressive-disclosure'],
    references: [],
  },
  {
    id: 'progressive-disclosure', term: 'Progressive Disclosure', aliases: [], category: c,
    short: 'Showing only the most important options first and revealing further detail on demand.',
    detail:
      'Interfaces stay simple when advanced or rarely needed content is tucked behind an explicit step: an accordion, a “More options” link, a details panel. This reduces cognitive load while keeping power available.\n\nDisclosed content must remain findable and keyboard accessible. Disclosure widgets should expose their expanded state to assistive technology.',
    example: 'A form shows the four common fields and an “Advanced settings” section that expands on click.',
    demo: 'disclosure',
    relatedPatterns: ['dropdown-menu', 'expandable-search'], relatedTerms: ['cognitive-load', 'visual-hierarchy', 'discoverability'],
    references: [apg('Disclosure pattern', 'disclosure')],
  },
  {
    id: 'visual-hierarchy', term: 'Visual Hierarchy', aliases: [], category: c,
    short: 'The arrangement of elements through size, colour, contrast, spacing and position so that importance is perceived at a glance.',
    detail:
      'Hierarchy tells people what to look at first, what belongs together and what is secondary. Larger, higher-contrast and better-isolated elements attract attention earlier; grouping and alignment show relationships.\n\nMotion is a strong hierarchy signal as well: whatever moves draws the eye, so animate what matters and keep the rest still.',
    example: 'A page has one prominent primary button; secondary actions are outlined or text-only.',
    relatedPatterns: ['staged-focus', 'scroll-reveal'], relatedTerms: ['cognitive-load', 'signifier', 'progressive-disclosure', 'depth'],
    references: [],
  },
  {
    id: 'cognitive-load', term: 'Cognitive Load', aliases: [], category: c,
    short: 'The amount of mental effort needed to understand and use an interface.',
    detail:
      'Working memory is limited, so every extra choice, unfamiliar term or competing movement costs attention. Reducing load means removing what is unnecessary, grouping what remains and using familiar conventions.\n\nAnimation can lower load when it explains a change (where did that item go?) and raise it when it is gratuitous or distracts from reading.',
    example: 'Splitting a long form into steps with a visible progress indicator reduces the load of each screen.',
    relatedPatterns: ['hick-hyman-law', 'staged-focus'], relatedTerms: ['progressive-disclosure', 'mental-model', 'interaction-cost', 'visual-hierarchy'],
    references: [],
  },
  {
    id: 'spatial-continuity', term: 'Spatial Continuity', aliases: ['spatial consistency', 'object constancy'], category: c,
    short: 'Keeping elements in understandable positions across states so that people can follow where things come from and go to.',
    detail:
      'When an element moves between screens or states, animating its path instead of replacing it lets people track it and build a spatial mental model of the interface. Menus that grow from their trigger and cards that expand into detail views are examples.\n\nContinuity also means consistent direction: forward navigation slides in from one side, back goes the other way.',
    example: 'A thumbnail expands into the full image from its own position, so the user knows what they opened.',
    relatedPatterns: ['shared-element-transition', 'origin-aware-menu', 'sliding-indicator'], relatedTerms: ['shared-element-transition', 'mental-model', 'flip', 'transform-origin'],
    references: [hig('Motion', 'motion')],
  },
  {
    id: 'direct-manipulation', term: 'Direct Manipulation', aliases: [], category: c,
    short: 'Interacting with on-screen objects directly, with immediate and reversible visible results.',
    detail:
      'Instead of issuing commands, people act on the objects themselves: dragging a card, pinching to zoom, scrubbing a slider. The object follows the input continuously, so cause and effect are obvious.\n\nTo feel direct, the response must track the pointer without perceptible lag and respect the gesture’s velocity when it ends.',
    example: 'Dragging a panel edge resizes the panel in real time under the pointer.',
    relatedPatterns: ['drag-lift', 'swipe-actions', 'rubber-band-overscroll', 'velocity-tilt'], relatedTerms: ['pointer-events', 'feedback', 'inertia', 'pointer-capture'],
    references: [mdn('Pointer events', 'Web/API/Pointer_events')],
  },
  {
    id: 'perceived-performance', term: 'Perceived Performance', aliases: ['perceived speed'], category: c,
    short: 'How fast an interface feels to people, which can differ from how fast it measurably is.',
    detail:
      'Waiting feels shorter when there is immediate feedback, visible progress, content appearing progressively and work happening in the background. Techniques include skeleton screens, optimistic updates and prefetching.\n\nPerception is shaped by responsiveness within roughly a tenth of a second for direct feedback and by the absence of surprises such as layout shifts. Measure real timings too: perceived and actual speed need to be improved together.',
    example: 'A page shows the layout with placeholders at once and fills in data as it arrives.',
    relatedPatterns: ['doherty-threshold', 'skeleton-to-content', 'button-to-progress'], relatedTerms: ['optimistic-ui', 'skeleton-screen', 'feedback', 'cumulative-layout-shift'],
    references: [webdev('RAIL model', 'rail')],
  },
  {
    id: 'optimistic-ui', term: 'Optimistic UI', aliases: ['optimistic update', 'optimistic updates'], category: c,
    short: 'Updating the interface immediately as if an action had succeeded, then reconciling when the server responds.',
    detail:
      'The interface shows the expected result at once, perhaps in a pending style, and rolls back with an explanation if the request fails. It works best for actions that rarely fail and are easy to undo, such as likes, reorderings or toggles.\n\nIt needs a clear rollback path; otherwise people see changes that never happened on the server.',
    example: 'Clicking “Like” increments the counter instantly and quietly syncs in the background.',
    demo: 'optimistic',
    relatedPatterns: ['liquid-heart', 'list-item-removal', 'toast-stack'], relatedTerms: ['perceived-performance', 'feedback', 'error-prevention'],
    references: [reactDev('useOptimistic', 'reference/react/useOptimistic')],
  },
  {
    id: 'skeleton-screen', term: 'Skeleton Screen', aliases: ['skeleton', 'skeleton loader', 'skeleton loading', 'placeholder UI'], category: c,
    short: 'A low-fidelity placeholder that shows the shape of content while it loads.',
    detail:
      'A skeleton mimics the layout of the real content with neutral blocks, so the page structure appears immediately and does not shift when data arrives. A subtle shimmer can indicate activity, though it should stop under reduced-motion preferences.\n\nSkeletons suit content with predictable structure and loading times above a few hundred milliseconds. For very short waits they just flicker.',
    example: 'A feed shows grey bars for avatar, title and two text lines, then crossfades into the loaded card.',
    demo: 'skeleton',
    relatedPatterns: ['skeleton-to-content'], relatedTerms: ['perceived-performance', 'cumulative-layout-shift', 'empty-state', 'lazy-loading'],
    references: [hig('Loading', 'loading')],
  },
  {
    id: 'empty-state', term: 'Empty State', aliases: ['empty states', 'zero state', 'blank slate'], category: c,
    short: 'What an interface shows when there is no content to display yet.',
    detail:
      'Empty states occur on first use, after clearing items, or when a search finds nothing. A useful one explains why it is empty and offers the next step: a clear message, an illustration or icon if it helps, and a primary action.\n\nTreat them as part of the design, not an afterthought: they are often the first screen new users see.',
    example: 'An empty inbox reads “No messages yet” with a button to compose the first one.',
    relatedPatterns: ['list-item-removal', 'skeleton-to-content'], relatedTerms: ['skeleton-screen', 'discoverability', 'feedback'],
    references: [],
  },
  {
    id: 'interaction-cost', term: 'Interaction Cost', aliases: ['interaction costs'], category: c,
    short: 'The total mental and physical effort, such as clicks, movements, reading and decisions, needed to reach a goal.',
    detail:
      'Each additional step has a price: pointer travel, scrolling, waiting, recalling where something is, deciding between options. Lowering cost means shortening paths, grouping related actions, making frequent actions large and close, and remembering choices.\n\nLaws such as Fitts’s law and the Hick–Hyman law quantify two parts of it: movement time and decision time.',
    example: 'Moving “Save” next to the field being edited removes a long pointer trip and a decision.',
    relatedPatterns: ['fitts-law', 'hick-hyman-law', 'doherty-threshold'], relatedTerms: ['cognitive-load', 'target-acquisition', 'progressive-disclosure'],
    references: [],
  },
  {
    id: 'target-acquisition', term: 'Target Acquisition', aliases: ['target size', 'hit area', 'click target'], category: c,
    short: 'The act of moving a pointer or finger to a target, whose speed and accuracy depend on distance and target size.',
    detail:
      'Fitts’s law predicts that time to reach a target grows with distance and shrinks with target width. Practical consequences: make frequent controls large, place related targets close, and use screen edges, which act as infinitely deep targets for a mouse.\n\nWCAG 2.2 sets a minimum target size for pointer inputs. Hit areas can be larger than the visible icon, for example through padding.',
    example: 'A 16 px icon button gets a 40 px hit area through padding so it is easy to hit on touch screens.',
    relatedPatterns: ['fitts-law', 'magnetic-button'], relatedTerms: ['hit-testing', 'interaction-cost', 'pointer-events'],
    references: [wcag('Target Size (Minimum)', 'target-size-minimum')],
  },
  {
    id: 'mental-model', term: 'Mental Model', aliases: ['mental models', 'conceptual model'], category: c,
    short: 'A person’s internal understanding of how a system works, built from experience and expectations.',
    detail:
      'People predict what an interface will do from earlier experience with similar products and the physical world. When the system matches that model, it feels intuitive; when it does not, errors and confusion follow.\n\nMotion helps shape the model: a panel that slides in from the right suggests it lives there and can be dismissed in the same direction.',
    example: 'A trash icon implies recoverable deletion, so users expect to be able to restore an item.',
    relatedPatterns: ['shared-element-transition', 'origin-aware-menu'], relatedTerms: ['spatial-continuity', 'cognitive-load', 'affordance', 'error-prevention'],
    references: [],
  },
  {
    id: 'error-prevention', term: 'Error Prevention', aliases: [], category: c,
    short: 'Designing so that mistakes are hard to make, rather than only reporting them afterwards.',
    detail:
      'Techniques include sensible defaults, constraints (disable impossible choices, use pickers instead of free text), confirmation or hold-to-confirm for destructive actions, and undo instead of “are you sure?” dialogs.\n\nWhere errors still happen, they should be reported close to the cause, in plain language and with a way to fix them.',
    example: 'Press-and-hold to delete requires a deliberate one-second gesture, so an accidental tap does nothing.',
    relatedPatterns: ['press-and-hold', 'swipe-actions', 'list-item-removal'], relatedTerms: ['feedforward', 'feedback', 'mental-model', 'optimistic-ui'],
    references: [],
  },
  {
    id: 'reduced-motion', term: 'Reduced Motion', aliases: ['prefers-reduced-motion'], category: c,
    short: 'A user preference, exposed through the prefers-reduced-motion media query, to minimise non-essential animation.',
    detail:
      'Some people experience nausea, dizziness or distraction from large movement, parallax and zooming. Operating systems expose a setting that browsers surface in CSS and JavaScript.\n\nWhen it is on, replace large movement with gentle fades or no animation, stop autoplaying loops, and keep essential feedback. Never make information available only through motion.',
    example: '@media (prefers-reduced-motion: reduce) { .card { transition: opacity 120ms } } removes the travel and keeps the fade.',
    relatedPatterns: ['scroll-reveal', 'smooth-scrolling'], relatedTerms: ['parallax', 'animation', 'feedback'],
    references: [mdn('prefers-reduced-motion', 'Web/CSS/@media/prefers-reduced-motion'), wcag('Animation from Interactions', 'animation-from-interactions')],
  },
  {
    id: 'hover-intent', term: 'Hover Intent', aliases: [], category: c,
    short: 'Distinguishing a deliberate pause of the pointer over an element from a pass-through, usually with a short delay.',
    detail:
      'Reacting to every pointer crossing makes menus and tooltips flicker as the pointer travels to somewhere else. Hover intent waits a short moment, or checks the pointer’s direction and speed, before opening something.\n\nIt is a pointer-only refinement: anything revealed on hover must also be reachable by keyboard and touch.',
    example: 'A tooltip opens after a 450 ms pause, and a submenu stays open while the pointer moves diagonally toward it.',
    relatedPatterns: ['hover-feedback', 'dropdown-menu'], relatedTerms: ['feedback', 'hit-testing', 'target-acquisition'],
    references: [mdn('Pointer events', 'Web/API/Pointer_events')],
  },
  {
    id: 'gesture', term: 'Gesture', aliases: ['gestures', 'swipe gesture'], category: c,
    short: 'A pattern of pointer or touch movement, such as swipe, pinch or long-press, that triggers an action.',
    detail:
      'Gestures map movement to meaning. They are fast and direct for people who know them, but invisible until discovered, so every gesture needs a visible alternative.\n\nGood gestures follow the finger continuously (direct manipulation), commit past a threshold, and can be cancelled by moving back.',
    example: 'Swiping a row left reveals “Delete”; releasing before the threshold snaps the row back.',
    relatedPatterns: ['swipe-actions', 'press-and-hold', 'drag-lift'], relatedTerms: ['direct-manipulation', 'discoverability', 'pointer-events', 'inertia'],
    references: [hig('Gestures', 'gestures')],
  },
]
