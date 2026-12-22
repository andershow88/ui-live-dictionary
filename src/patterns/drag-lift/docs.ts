import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { DragLiftConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Drag lift is the visual feedback that makes a draggable item feel like a physical object: when it is grabbed it rises above its surface (larger shadow, slight scale-up, optional tilt), follows the pointer, and settles into its drop position with a short spring.',
    howItWorks:
      'On pointer down the item is captured and a lift value animates from 0 to 1; scale, rotation and shadow are derived from it. While the pointer moves, the item is translated to stay under the pointer relative to its current slot. When the pointer crosses the midpoint of a neighbour the list order changes and the neighbours animate to their new positions with a FLIP transition. On release the offset and the lift spring back to 0, so the item glides into its slot.',
    trigger: 'Pressing and moving a pointer on a draggable item (mouse, pen or touch), or Space and arrow keys on a focused item.',
    whyUseful:
      'Lift feedback confirms that the grab succeeded, makes the held item visually distinct from its siblings, and the make-room animation shows where it will land. The settle animation confirms the drop and helps people keep track of what moved.',
    userExperience: 'The card feels picked up: it rises, tilts slightly, other cards slide aside, and on release it drops into place.',
    commonlyUsed: ['Kanban boards', 'Reorderable task and playlist lists', 'File managers and dashboards with movable widgets', 'Settings screens with sortable sections'],
  },
  technical: {
    animationProperties: ['transform: translate3d() rotate() scale()', 'box-shadow (blur and opacity)', 'FLIP transform on siblings', 'Spring physics for the drop'],
    implementationTechniques: [
      'Pointer capture so the drag keeps receiving events outside the item',
      'Midpoint hit testing against sibling offsets to decide the new index',
      'FLIP (First, Last, Invert, Play) with the Web Animations API for the displaced siblings',
      'A single lift value (0 to 1) driving scale, rotation and shadow so they stay in sync',
      'Keyboard alternative: Space picks up, arrow keys move, Space drops, Escape cancels',
    ],
    suggestedTiming: 'Lift: about 120–200 ms. Make-room (FLIP): 150–300 ms. Drop: a spring with stiffness 300–500 and damping 20–35 settles in roughly 300–450 ms.',
    suggestedEasing: 'Use a spring (or an ease-out curve such as cubic-bezier(0.22, 1, 0.36, 1)) for the FLIP and the drop. Follow the pointer with no easing so the item never lags behind it.',
    performance: [
      'Animate transform and shadow of one element; avoid animating top/left or re-rendering the whole list on every pointer move.',
      'Only change React state when the order changes, not on every pointermove.',
      'Use will-change: transform only on the item being moved, and remove it afterwards.',
      'Read layout (offsetTop) rather than getBoundingClientRect of siblings that are mid-animation, since the latter includes their current transform.',
    ],
    accessibility: [
      'Provide a keyboard alternative: Space or Enter to pick up, arrow keys to move, Space or Enter to drop, Escape to cancel.',
      'Announce pickup, movement and drop through an aria-live region (“Picked up …, position 2 of 5”).',
      'Give the item a visible focus ring and an accessible name that includes its position.',
      'WCAG 2.2 criterion 2.5.7 (Dragging Movements) requires a single-pointer alternative to dragging; arrow-key buttons or a “Move up / Move down” menu also satisfy it for pointer users.',
      'Set touch-action: none on the draggable item so a touch drag is not interpreted as page scrolling.',
    ],
  },
  bestPractices: {
    whenToUse: ['Lists and boards where order carries meaning', 'Cards that can move between containers', 'Any direct-manipulation interface where the user should feel in control of an object'],
    whenNotToUse: ['Lists that are never reordered', 'Where dragging is the only way to complete a critical task and no alternative exists'],
    recommendedBehavior: [
      'Keep the lift subtle: a scale of 1.02–1.05 and a tilt of at most a few degrees',
      'Show the destination clearly while dragging (neighbours moving apart)',
      'Confirm the drop with a settle animation and a status message',
      'Let Escape cancel and restore the original order',
    ],
    commonMistakes: [
      'Lifting with a large rotation or scale that makes the item hard to aim',
      'Animating the dragged item with easing so it trails behind the pointer',
      'Changing the order on every pixel of movement, which makes the list flicker (use midpoints)',
      'Forgetting that moving a focused DOM node can drop keyboard focus',
    ],
    mobile: ['Use touch-action: none on the handle or item, and consider a dedicated drag handle or long press so scrolling the list remains possible.'],
    reducedMotion: 'With reduced motion, skip the tilt, scale, FLIP and spring; show the lift with a stronger outline or shadow and drop the item directly into its slot.',
  },
  useCases: [
    { context: 'Task management', example: 'Reordering a list of priorities or moving a card between board columns.' },
    { context: 'Media apps', example: 'Rearranging tracks in a queue or playlist.' },
    { context: 'Dashboards', example: 'Repositioning widgets in a customisable layout.' },
  ],
  interpretationNote:
    '“Drag lift” is a descriptive name rather than an established term. It is interpreted here as the combination of lift feedback (scale, shadow, elevation, rotation) and drop feedback (displacement of neighbours and a settle animation) on a reorderable list.',
  references: [
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Element.setPointerCapture()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture', source: 'MDN' },
    { title: 'touch-action', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action', source: 'MDN' },
    { title: 'Web Animations API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API', source: 'MDN' },
    { title: 'Understanding SC 2.5.7: Dragging Movements', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
    { title: 'Drag gestures in Motion for React', url: 'https://motion.dev/docs/react-drag', source: 'Motion' },
  ],
}

function implementation(config: DragLiftConfig) {
  const { liftScale, rotation, elevation, stiffness, damping, reorderDuration } = config
  // A spring settles in about 8 / damping seconds (mass 1); below critical damping it overshoots, so the settle keeps a little bounce.
  const settleMs = Math.round(8000 / damping)
  const bouncy = damping / (2 * Math.sqrt(stiffness)) < 1
  const settleEasing = bouncy ? 'cubic-bezier(0.34, 1.4, 0.64, 1)' : 'cubic-bezier(0.22, 1, 0.36, 1)'
  return [
    {
      id: 'react-ts',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: 'Self-contained sortable list: pointer capture, midpoint hit testing, FLIP for siblings and a Web Animations spring-like settle for the dropped card.',
      code: `import { useLayoutEffect, useRef, useState } from 'react'

const LIFT_SCALE = ${liftScale}
const LIFT_ROTATION = ${rotation} // deg
const ELEVATION = ${elevation}    // shadow blur in px
const FLIP_MS = ${reorderDuration}
// Spring stiffness ${stiffness} / damping ${damping}, approximated by a duration and a curve with${bouncy ? '' : 'out'} overshoot (the Motion tab has a real spring)
const SETTLE_MS = ${settleMs}
const SETTLE_EASING = '${settleEasing}'

export function SortableList({ initial }: { initial: { id: string; label: string }[] }) {
  const [items, setItems] = useState(initial)
  const [held, setHeld] = useState<string | null>(null)
  const refs = useRef(new Map<string, HTMLLIElement>())
  const first = useRef(new Map<string, DOMRect>())
  const grab = useRef({ offsetY: 0 })

  function snapshot() {
    first.current = new Map([...refs.current].map(([id, el]) => [id, el.getBoundingClientRect()]))
  }

  // FLIP: animate every sibling from its old position to its new one.
  useLayoutEffect(() => {
    refs.current.forEach((el, id) => {
      const before = first.current.get(id)
      if (!before || id === held) return
      const dy = before.top - el.getBoundingClientRect().top
      if (Math.abs(dy) < 1) return
      el.animate([{ transform: \`translateY(\${dy}px)\` }, { transform: 'none' }], {
        duration: FLIP_MS,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      })
    })
    first.current.clear()
  }, [items, held])

  function onPointerDown(e: React.PointerEvent<HTMLLIElement>, id: string) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    grab.current.offsetY = e.clientY - e.currentTarget.getBoundingClientRect().top
    setHeld(id)
  }

  function onPointerMove(e: React.PointerEvent<HTMLLIElement>, id: string) {
    if (held !== id) return
    const el = e.currentTarget
    const slotTop = el.offsetTop // layout position, unaffected by transforms
    const parentTop = el.parentElement!.getBoundingClientRect().top
    const y = e.clientY - grab.current.offsetY - parentTop - slotTop
    el.style.transform = \`translateY(\${y}px) rotate(\${LIFT_ROTATION}deg) scale(\${LIFT_SCALE})\`

    // Midpoint hit testing decides the target index.
    const centre = slotTop + y + el.offsetHeight / 2
    let target = 0
    for (const [otherId, other] of refs.current) {
      if (otherId !== id && other.offsetTop + other.offsetHeight / 2 < centre) target++
    }
    const from = items.findIndex((i) => i.id === id)
    if (target !== from) {
      snapshot()
      setItems((list) => {
        const next = list.filter((i) => i.id !== id)
        next.splice(target, 0, list[from])
        return next
      })
    }
  }

  function onPointerUp(e: React.PointerEvent<HTMLLIElement>) {
    const el = e.currentTarget
    setHeld(null)
    // Settle: from the current offset back to the slot.
    el.animate(
      [{ transform: el.style.transform }, { transform: 'none' }],
      { duration: SETTLE_MS, easing: SETTLE_EASING },
    )
    el.style.transform = ''
  }

  return (
    <ul style={{ display: 'grid', gap: 8, padding: 0, listStyle: 'none', position: 'relative' }}>
      {items.map((item) => (
        <li
          key={item.id}
          ref={(el) => { el ? refs.current.set(item.id, el) : refs.current.delete(item.id) }}
          onPointerDown={(e) => onPointerDown(e, item.id)}
          onPointerMove={(e) => onPointerMove(e, item.id)}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            touchAction: 'none',
            cursor: held === item.id ? 'grabbing' : 'grab',
            zIndex: held === item.id ? 1 : 0,
            position: 'relative',
            boxShadow: held === item.id ? \`0 \${ELEVATION * 0.45}px \${ELEVATION}px rgb(0 0 0 / 0.2)\` : undefined,
            transition: 'box-shadow 160ms ease-out',
          }}
        >
          {item.label}
        </li>
      ))}
    </ul>
  )
}`,
      notes: ['Add a keyboard path (Space to pick up, arrow keys to move) and an aria-live announcement before shipping; see the Accessibility section.'],
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx' as const,
      dependencies: ['motion'],
      explanation: 'Motion’s Reorder component handles pointer capture, hit testing and layout animation; whileDrag provides the lift.',
      code: `import { Reorder } from 'motion/react'
import { useState } from 'react'

export function SortableList({ initial }: { initial: string[] }) {
  const [items, setItems] = useState(initial)
  return (
    <Reorder.Group axis="y" values={items} onReorder={setItems} style={{ display: 'grid', gap: 8, padding: 0, listStyle: 'none' }}>
      {items.map((item) => (
        <Reorder.Item
          key={item}
          value={item}
          whileDrag={{
            scale: ${liftScale},
            rotate: ${rotation},
            boxShadow: '0 ${Math.round(elevation * 0.45)}px ${elevation}px rgba(0, 0, 0, 0.2)',
            cursor: 'grabbing',
          }}
          transition={{ type: 'spring', stiffness: ${stiffness}, damping: ${damping} }}
          style={{ touchAction: 'none', position: 'relative' }}
        >
          {item}
        </Reorder.Item>
      ))}
    </Reorder.Group>
  )
}`,
      notes: ['Reorder.Item is pointer-only; add keyboard handlers (Space, arrows, Escape) yourself.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'The visual states: toggle data-lifted from your pointer handlers. The values match the current configuration.',
      code: `.sortable-item {
  position: relative;
  touch-action: none;       /* touch drags must not scroll the page */
  cursor: grab;
  transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 160ms ease-out;
}

.sortable-item[data-lifted='true'] {
  z-index: 1;
  cursor: grabbing;
  transform: scale(${liftScale}) rotate(${rotation}deg);
  box-shadow:
    0 ${Math.round(elevation * 0.45)}px ${elevation}px rgb(0 0 0 / 0.2),
    0 2px 6px rgb(0 0 0 / 0.08);
}

.sortable-item:focus-visible { outline: 2px solid var(--focus, #6aa8f0); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .sortable-item { transition: none; }
  .sortable-item[data-lifted='true'] { transform: none; outline: 2px solid currentColor; }
}`,
    },
  ]
}

function prompt(config: DragLiftConfig) {
  return `Implement drag-lift feedback for a reorderable list (a "Drag Lift Feedback" interaction).

When the user presses an item, capture the pointer and lift the item: scale it to ${config.liftScale}×, rotate it ${config.rotation}°, raise it above its siblings with z-index and a larger shadow (blur ${config.elevation} px, offset about ${Math.round(config.elevation * 0.45)} px, low-opacity black). Drive scale, rotation and shadow from one 0–1 lift value that animates with a spring (stiffness ${config.stiffness}, damping ${config.damping}, mass 1).

While dragging, translate the item with transform so it stays under the pointer relative to its current slot, with no easing on the follow. Compare the item's centre with the midpoints of its siblings (use offsetTop, not transformed rects); when it crosses one, reorder the list and animate the displaced siblings with a FLIP transition lasting ${config.reorderDuration} ms using cubic-bezier(0.22, 1, 0.36, 1).

On release (or pointercancel), spring the item from its current offset to its new slot while scale, rotation and shadow return to rest, then show brief confirmation (for example "Moved to #2").

Requirements:
- Use Pointer Events with pointer capture; set touch-action: none on the items.
- Keyboard alternative: Space or Enter picks up, ArrowUp/ArrowDown move, Space or Enter drops, Escape cancels and restores the original order. Keep focus on the item after each move.
- Announce pickup, movement, drop and cancel through an aria-live region, and give each item an accessible name that includes its position.
- Respect prefers-reduced-motion: no tilt, scale, FLIP or spring; use a stronger outline instead.
- Animate only transform and box-shadow; do not re-render the list on every pointermove, only when the order changes.

The result should feel physical and calm, and match the design system of the application.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<DragLiftConfig>)
