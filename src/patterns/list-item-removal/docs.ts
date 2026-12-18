import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { ListItemRemovalConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Animated list item removal (often called delete collapse) is the transition used when an item leaves a list: the item exits, and the items below it move up smoothly to fill the space instead of jumping. An Undo action restores the item.',
    howItWorks:
      'The removal has two phases that slightly overlap. First the item’s content exits with opacity and a small translation or scale. Then the space it occupied collapses: either by animating the row’s height to zero (so the following rows are pushed up by normal layout), or by removing the row immediately and animating each remaining row from its old position to its new one with a FLIP transform. When the animation ends the item is removed from the data. Undo inserts the item again with the reverse animation.',
    trigger: 'Activating a delete control (button, menu item, swipe action or keyboard shortcut).',
    whyUseful:
      'A sudden jump makes it hard to see what changed and can cause mis-clicks on the rows that shift under the pointer. The animation shows which item left and where the others moved, and Undo makes the destructive action safe.',
    userExperience: 'The deleted row fades away and the list closes up like a drawer. Nothing jumps.',
    commonlyUsed: ['File and document lists', 'Inboxes and notification lists', 'To-do lists', 'Shopping carts and settings lists'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translateX() or scale() for the exit', 'height (height technique)', 'transform: translate() on siblings (FLIP technique)'],
    implementationTechniques: [
      'Exit animation on the row content with the Web Animations API (fill: forwards) and removal from state in onfinish',
      'Height collapse: animate the row wrapper from its measured height to 0 with overflow: hidden',
      'FLIP: measure positions, remove the row, then animate siblings from their old to new position with transform',
      'Delay the collapse until the exit is about half done so the two phases overlap',
      'Undo: keep the removed item and its index for a few seconds, re-insert it, and play the reverse animation',
    ],
    suggestedTiming: 'Exit 150–250 ms, collapse 250–400 ms. The overall removal should stay under about 500 ms; Undo stays available for roughly 5 s.',
    suggestedEasing: 'An ease-out curve such as cubic-bezier(0.22, 1, 0.36, 1): fast start, gentle stop.',
    performance: [
      'Animating height forces layout on every frame; it is fine for short lists, but for long or complex lists prefer FLIP with transform.',
      'Measure heights once before the animation (never inside the frame loop).',
      'Use fill: forwards on the exit so the row cannot flash back before it is removed.',
      'Do not animate a row that is off screen; remove it immediately.',
    ],
    accessibility: [
      'Announce the result (“Monthly Report.pdf deleted. Undo available.”) in an aria-live region.',
      'Keep Undo reachable by keyboard and long enough on screen (WCAG 2.2.1 Timing Adjustable is relevant for time-limited actions); consider a persistent Undo or a confirmation for irreversible deletes.',
      'Move keyboard focus to a sensible neighbour after deletion so focus is not lost to the document body.',
      'Respect prefers-reduced-motion by removing movement and collapsing instantly or with a very short fade.',
    ],
  },
  bestPractices: {
    whenToUse: ['Lists where users remove items and need to see the effect', 'Reversible deletions with Undo', 'Dense lists where jumping rows cause mis-clicks'],
    whenNotToUse: ['Bulk deletions of many rows at once (animate a summary instead)', 'Very long virtualised lists where rows are not mounted'],
    recommendedBehavior: [
      'Exit first, collapse second, with a slight overlap',
      'Keep the whole transition under about half a second',
      'Offer Undo instead of a confirmation dialog for reversible deletes',
      'Restore the item at its original position with a matching enter animation',
    ],
    commonMistakes: [
      'Removing the item from the DOM before the exit animation ends, so it never plays',
      'Animating height without overflow: hidden, which makes content overflow while collapsing',
      'Forgetting the spacing between rows (margin or gap) so a small jump remains at the end',
      'Losing keyboard focus when the focused row is deleted',
    ],
    mobile: ['Combine with a swipe action so the row slides out in the direction of the gesture; keep Undo within thumb reach.'],
    reducedMotion: 'Skip the movement and the animated collapse. Use an instant removal or a short fade and keep the Undo message.',
  },
  useCases: [
    { context: 'File manager', example: 'Deleting a document from a project list with a short Undo window.' },
    { context: 'Email', example: 'Archiving a message after a swipe; the inbox closes the gap.' },
    { context: 'Shopping cart', example: 'Removing a product and updating the total as the rows move up.' },
  ],
  interpretationNote:
    'The source name “Delete collapase” contains a spelling error for “Delete collapse”. It is interpreted as the exit-and-collapse transition of a removed list item (also known as list removal or exit animation with layout animation), including an Undo.',
  references: [
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'Animation: finished', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Animation/finished', source: 'MDN' },
    { title: 'Using CSS transitions', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions', source: 'MDN' },
    { title: 'Understanding SC 2.2.1: Timing Adjustable', url: 'https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html', source: 'W3C' },
    { title: 'AnimatePresence', url: 'https://motion.dev/docs/react-animate-presence', source: 'Motion' },
  ],
}

function implementation(config: ListItemRemovalConfig) {
  const { technique, exitStyle, exitDuration, collapseDuration, easing } = config
  const exitFrames =
    exitStyle === 'fade'
      ? `[{ opacity: 1 }, { opacity: 0 }]`
      : exitStyle === 'slide'
        ? `[{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(36px)' }]`
        : `[{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.9)' }]`
  const heightCode = `const EXIT_MS = ${exitDuration}
const COLLAPSE_MS = ${collapseDuration}
const EASING = '${easing}'

export function removeItem(li: HTMLElement, onRemoved: () => void) {
  const content = li.firstElementChild as HTMLElement
  // 1. Exit: the content leaves.
  content.animate(${exitFrames}, { duration: EXIT_MS, easing: EASING, fill: 'forwards' })

  // 2. Collapse: the row's height goes to 0 (li needs overflow: hidden), overlapping the exit.
  const collapse = li.animate(
    [{ height: li.offsetHeight + 'px' }, { height: '0px' }],
    { duration: COLLAPSE_MS, delay: EXIT_MS * 0.55, easing: EASING, fill: 'forwards' },
  )
  collapse.onfinish = onRemoved // remove the item from the DOM / your data now
}`
  const flipCode = `const EXIT_MS = ${exitDuration}
const COLLAPSE_MS = ${collapseDuration}
const EASING = '${easing}'

export async function removeItem(li: HTMLElement, onRemoved: () => void) {
  const list = li.parentElement!
  const content = li.firstElementChild as HTMLElement

  // 1. Exit
  await content.animate(${exitFrames}, { duration: EXIT_MS, easing: EASING, fill: 'forwards' }).finished

  // 2. FLIP: measure, remove, then animate the siblings from their old position.
  const siblings = Array.from(list.children).filter((el) => el !== li) as HTMLElement[]
  const first = new Map(siblings.map((el) => [el, el.getBoundingClientRect().top]))
  onRemoved() // must remove the element synchronously (e.g. flushSync in React)
  for (const el of siblings) {
    const dy = first.get(el)! - el.getBoundingClientRect().top
    if (dy) el.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: COLLAPSE_MS, easing: EASING })
  }
}`
  return [
    {
      id: 'typescript',
      label: technique === 'height' ? 'TypeScript (height collapse)' : 'TypeScript (FLIP)',
      language: 'ts' as const,
      explanation:
        technique === 'height'
          ? 'Framework-free exit and height collapse with the Web Animations API. Values come from the live configuration.'
          : 'Framework-free exit followed by a FLIP transition for the remaining rows. Values come from the live configuration.',
      code: technique === 'height' ? heightCode : flipCode,
      notes: ['Use the other technique by switching “Gap Closing Technique” in the parameters panel.'],
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx' as const,
      dependencies: ['motion'],
      explanation: 'AnimatePresence keeps the exiting element mounted until its exit animation ends; the layout prop animates the siblings (FLIP).',
      code: `import { AnimatePresence, motion } from 'motion/react'

const transition = { duration: ${collapseDuration / 1000}, ease: [0.22, 1, 0.36, 1] as const }

export function FileList({ files, onDelete }: { files: { id: string; name: string }[]; onDelete: (id: string) => void }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
      <AnimatePresence initial={false}>
        {files.map((file) => (
          <motion.li
            key={file.id}
            layout="position"
            initial={{ opacity: 0${exitStyle === 'slide' ? ', x: 36' : exitStyle === 'shrink' ? ', scale: 0.9' : ''} }}
            animate={{ opacity: 1${exitStyle === 'slide' ? ', x: 0' : exitStyle === 'shrink' ? ', scale: 1' : ''} }}
            exit={{ opacity: 0${exitStyle === 'slide' ? ', x: 36' : exitStyle === 'shrink' ? ', scale: 0.9' : ''}, transition: { duration: ${exitDuration / 1000} } }}
            transition={transition}
          >
            {file.name}
            <button onClick={() => onDelete(file.id)} aria-label={'Delete ' + file.name}>Delete</button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}`,
      notes: ['For the height technique use exit={{ height: 0, opacity: 0 }} with overflow: hidden on the item.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'The exit and collapse as CSS classes you toggle from JavaScript; the grid-template-rows trick animates to zero height without measuring.',
      code: `.row {
  display: grid;
  grid-template-rows: 1fr;
  transition:
    grid-template-rows ${collapseDuration}ms ${easing} ${Math.round(exitDuration * 0.55)}ms,
    opacity ${exitDuration}ms ${easing};
}
.row > .row-inner { overflow: hidden; min-height: 0; }

.row[data-removing='true'] {
  grid-template-rows: 0fr;     /* collapses to zero height */
  opacity: 0;
  ${exitStyle === 'slide' ? 'transform: translateX(36px);' : exitStyle === 'shrink' ? 'transform: scale(0.9);' : ''}
}

@media (prefers-reduced-motion: reduce) {
  .row { transition: none; }
}`,
    },
  ]
}

function prompt(config: ListItemRemovalConfig) {
  const technique =
    config.technique === 'height'
      ? 'animate the removed row’s height from its measured value to 0 (overflow: hidden on the row), starting when the exit is about 55% complete, so the rows below move up with normal layout'
      : 'remove the row after the exit ends and animate each remaining row from its previous position to its new one with a FLIP transform (translateY), so only transforms are animated'
  return `Implement an animated list item removal ("delete collapse") with Undo.

When the user activates the delete button on a row:
1. Exit: the row content animates ${config.exitStyle === 'fade' ? 'opacity from 1 to 0' : config.exitStyle === 'slide' ? 'opacity from 1 to 0 while translating 36 px to the right' : 'opacity from 1 to 0 while scaling to 0.9'} over ${config.exitDuration} ms with ${config.easing}, and stays at its end state (fill: forwards).
2. Collapse: ${technique}. The collapse takes ${config.collapseDuration} ms with the same easing.
3. Remove the item from the data only when the animation has finished.

Show a message “Deleted <name>” with an Undo button for about 5 seconds. Undo re-inserts the item at its original index with the reverse animation (the space opens, the content enters). Several deletions in quick succession must stay smooth.

Requirements:
- Use the Web Animations API or CSS transitions; animate opacity and transform wherever possible.
- Announce the deletion and the restoration in an aria-live region; Undo must be keyboard accessible; keep focus on a sensible neighbour after deletion.
- Respect prefers-reduced-motion: remove movement and collapse instantly or with a short fade; keep the Undo message.
- Do not let rows jump at the end of the animation (account for gaps or borders between rows).

The result should feel calm and precise, matching the application's design system.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ListItemRemovalConfig>)
