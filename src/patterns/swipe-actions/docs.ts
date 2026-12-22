import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { SwipeActionsConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Swipe actions let people drag a list row sideways to uncover contextual buttons such as Archive, Delete, Pin or Mark as Read. Leading actions appear on a swipe to the right, trailing actions on a swipe to the left.',
    howItWorks:
      'The row has two layers: a front layer with the content and a clipped action layer behind it. A horizontal drag translates the front layer. Up to the reveal width it follows the pointer exactly; beyond it the movement is dampened, so the row resists instead of flying off. On release the row decides between three outcomes: close, snap open at the reveal width (using position and velocity), or, when the swipe passed the full-swipe threshold, commit the first action. Archive and Delete finish by collapsing the row and offering Undo.',
    trigger: 'A horizontal drag with a finger, pen or mouse on a row; arrow keys on a focused row.',
    whyUseful:
      'It places frequent actions directly on each item without permanent buttons, which keeps dense lists clean and makes triage fast on touch devices.',
    userExperience: 'Rows feel attached to the finger. The actions are revealed beneath, and a long swipe feels like a shortcut for the most common one.',
    commonlyUsed: ['Email and messaging lists', 'To-do lists', 'Notification centres', 'Shopping carts and saved items'],
  },
  technical: {
    animationProperties: ['transform: translate3d(x, 0, 0) on the front layer', 'width of the clipped action layers', 'height and opacity for the exit collapse', 'Spring for snapping'],
    implementationTechniques: [
      'Pointer Events with pointer capture and touch-action: pan-y so vertical scrolling still works',
      'Direction locking: only start a horizontal swipe when the horizontal movement exceeds the vertical one by a few pixels',
      'Resistance past the reveal width and a rubber-band limit near the row edge',
      'Velocity-aware snapping: project the final position from the release velocity',
      'Full-swipe threshold expressed as a share of the row width; the first action is the one committed',
      'Height collapse (Web Animations API) after Archive or Delete, with an Undo that restores the row',
    ],
    suggestedTiming: 'Snap and close: a spring with stiffness 350–500 and damping 30–40, or about 250–350 ms. Collapse after commit: about 300 ms.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) for the collapse; a spring for snapping so release velocity is preserved.',
    performance: [
      'Move only the front layer with transform; clip the action layer instead of animating its contents.',
      'Keep per-pointermove work to arithmetic and a few style writes; avoid React state updates while dragging.',
      'Set visibility: hidden on action layers at rest so they are skipped by hit testing and keyboard focus.',
    ],
    accessibility: [
      'A swipe must never be the only way to reach an action (WCAG 2.2 SC 2.5.1 Pointer Gestures): provide visible buttons, a row menu or keyboard shortcuts as well. Here the arrow keys reveal the actions on a focused row.',
      'Revealed actions are real <button> elements with text labels, and are removed from the tab order when hidden.',
      'Offer Undo for destructive actions, announce results in a live region, and avoid committing Delete on a full swipe unless Undo is available.',
      'Give the row an accessible name that includes its state (read, pinned).',
    ],
  },
  bestPractices: {
    whenToUse: ['Lists with a few frequent actions per item', 'Touch-first interfaces where precise taps on small buttons are hard', 'Triage workflows such as email or notifications'],
    whenNotToUse: ['Rows that are themselves horizontally scrollable or contain sliders', 'Actions that are rare or irreversible without confirmation', 'Interfaces where the gesture cannot be discovered and no alternative exists'],
    recommendedBehavior: [
      'Limit each side to one or two actions with clear icons and labels',
      'Make the full-swipe action the safest common one (Archive, Mark as Read)',
      'Close an open row when another opens or when the open row is tapped',
      'Show the arming state when the commit threshold is crossed',
    ],
    commonMistakes: [
      'Hijacking vertical scrolling because the direction is not locked',
      'Committing destructive actions on a full swipe without Undo',
      'Hiding the only way to perform an action behind an undiscoverable gesture',
      'Leaving hidden action buttons focusable',
    ],
    mobile: ['Use touch-action: pan-y on the row and avoid conflicts with the browser or OS back-swipe at the screen edge; keep the commit threshold large enough to prevent accidents.'],
    reducedMotion: 'The row still follows the pointer one-to-one because dragging is direct manipulation. On release it snaps instantly to open or closed (decided by position only, with no velocity projection, spring, momentum or overshoot), the drag stops hard at its limit instead of stretching, removed and restored rows fade in 120 ms instead of collapsing in height, and the undo bar appears without sliding. Actions stay reachable without a gesture: focus a row and press the left or right arrow key to reveal them, then use the buttons.',
  },
  useCases: [
    { context: 'Email client', example: 'Swipe right to Mark as Read or Pin; swipe left to Archive or Delete.' },
    { context: 'Task manager', example: 'Swipe to complete or reschedule a task.' },
    { context: 'Notification centre', example: 'Swipe to dismiss or snooze a notification.' },
  ],
  references: [
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'touch-action', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'Understanding SC 2.5.1: Pointer Gestures', url: 'https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html', source: 'W3C' },
    { title: 'Understanding SC 2.5.7: Dragging Movements', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
  ],
}

function implementation(config: SwipeActionsConfig) {
  const { actionWidth, commitThreshold, resistance, stiffness, damping } = config
  const reveal = actionWidth * 2
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'Framework-free swipe row. Markup: li.row > .actions-leading, .actions-trailing and .row-front. A small spring integrator is included for the snap.',
      code: `const ACTION_WIDTH = ${actionWidth}
const REVEAL = ACTION_WIDTH * 2        // two actions per side
const COMMIT = ${commitThreshold / 100}              // share of the row width that commits the first action
const RESISTANCE = ${resistance}          // follow factor beyond the revealed width
const SPRING = { stiffness: ${stiffness}, damping: ${damping} }

export function enableSwipe(row: HTMLElement, onCommit: (side: 'leading' | 'trailing') => void) {
  const front = row.querySelector<HTMLElement>('.row-front')!
  const lead = row.querySelector<HTMLElement>('.actions-leading')!
  const trail = row.querySelector<HTMLElement>('.actions-trailing')!
  front.style.touchAction = 'pan-y' // vertical scrolling stays native

  let x = 0, v = 0, target = 0, frame = 0
  let start = { x: 0, y: 0, offset: 0 }
  let phase: 'idle' | 'pending' | 'drag' | 'ignored' = 'idle'
  let samples: { t: number; x: number }[] = []

  function render() {
    front.style.transform = 'translate3d(' + x + 'px,0,0)'
    lead.style.width = Math.max(0, x) + 'px'
    trail.style.width = Math.max(0, -x) + 'px'
    lead.style.visibility = x > 0.5 ? 'visible' : 'hidden'
    trail.style.visibility = x < -0.5 ? 'visible' : 'hidden'
  }

  function animateTo(to: number, velocity = 0) {
    target = to; v = velocity
    cancelAnimationFrame(frame)
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000); last = now
      v += (-SPRING.stiffness * (x - target) - SPRING.damping * v) * dt
      x += v * dt
      render()
      if (Math.abs(v) < 2 && Math.abs(x - target) < 0.5) { x = target; render(); return }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  front.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    cancelAnimationFrame(frame)
    front.setPointerCapture(e.pointerId)
    start = { x: e.clientX, y: e.clientY, offset: x }
    samples = [{ t: e.timeStamp, x: e.clientX }]
    phase = 'pending'
  })

  front.addEventListener('pointermove', (e) => {
    if (phase === 'idle' || phase === 'ignored') return
    const dx = e.clientX - start.x, dy = e.clientY - start.y
    if (phase === 'pending') {
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) phase = 'drag'
      else if (Math.abs(dy) > 8) { phase = 'ignored'; return }
      else return
    }
    samples.push({ t: e.timeStamp, x: e.clientX }); samples = samples.slice(-6)
    const raw = start.offset + dx
    let a = Math.abs(raw)
    if (a > REVEAL) a = REVEAL + (a - REVEAL) * RESISTANCE
    x = Math.sign(raw) * a
    render()
  })

  function end() {
    if (phase !== 'drag') { phase = 'idle'; return }
    phase = 'idle'
    const [first, last] = [samples[0], samples[samples.length - 1]]
    const velocity = ((last.x - first.x) / Math.max(16, last.t - first.t)) * 1000
    const threshold = row.offsetWidth * COMMIT
    if (Math.abs(x) >= threshold) return onCommit(x > 0 ? 'leading' : 'trailing')
    const projected = x + velocity * 0.12
    animateTo(projected > REVEAL / 2 ? REVEAL : projected < -REVEAL / 2 ? -REVEAL : 0, velocity)
  }
  front.addEventListener('pointerup', end)
  front.addEventListener('pointercancel', end)

  // Keyboard alternative on the focused row.
  front.tabIndex = 0
  front.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') animateTo(x < 0 ? 0 : REVEAL)
    if (e.key === 'ArrowLeft') animateTo(x > 0 ? 0 : -REVEAL)
    if (e.key === 'Escape') animateTo(0)
  })

  render()
  return { close: () => animateTo(0) }
}`,
      notes: ['Collapse a committed row with row.animate([{ height: row.offsetHeight + "px" }, { height: "0px" }], { duration: 300 }) and offer Undo.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'Structure and clipping for the two layers; the JavaScript sets transform and the action widths.',
      code: `.row { position: relative; overflow: hidden; height: 68px; border-bottom: 1px solid var(--separator); }

.row-front {
  position: relative;               /* above the action layers */
  display: flex;
  align-items: center;
  height: 100%;
  background: var(--card);
  touch-action: pan-y;              /* keep vertical scrolling */
  user-select: none;
}

.actions-leading,
.actions-trailing {
  position: absolute;
  inset-block: 0;
  overflow: hidden;                 /* the layer is revealed by growing its width */
  width: 0;
  visibility: hidden;               /* not focusable or clickable at rest */
}
.actions-leading { left: 0; background: #2a78d6; }
.actions-trailing { right: 0; background: #1baf7a; }

.actions-leading .inner,
.actions-trailing .inner { display: flex; height: 100%; min-width: ${reveal}px; }
.actions-trailing .inner { margin-left: auto; flex-direction: row-reverse; }

.action {
  width: ${actionWidth}px;
  display: grid;
  place-items: center;
  border: 0;
  color: white;
  font: 600 11px/1.2 system-ui;
}`,
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx' as const,
      dependencies: ['motion'],
      explanation: 'Motion’s drag="x" handles pointer capture, momentum and constraints; the onDragEnd handler decides between commit, snap open and close.',
      code: `import { animate, motion, useMotionValue } from 'motion/react'
import { useRef } from 'react'

const REVEAL = ${reveal}
const COMMIT = ${commitThreshold / 100}

export function SwipeRow({ children, onCommit }: { children: React.ReactNode; onCommit: (side: 'leading' | 'trailing') => void }) {
  const x = useMotionValue(0)
  const rowRef = useRef<HTMLDivElement>(null)

  function onDragEnd(_: unknown, info: { velocity: { x: number } }) {
    const width = rowRef.current?.parentElement?.clientWidth ?? 400
    const projected = x.get() + info.velocity.x * 0.12
    if (Math.abs(x.get()) > width * COMMIT) return onCommit(x.get() > 0 ? 'leading' : 'trailing')
    const target = projected > REVEAL / 2 ? REVEAL : projected < -REVEAL / 2 ? -REVEAL : 0
    animate(x, target, { type: 'spring', stiffness: ${stiffness}, damping: ${damping}, velocity: info.velocity.x })
  }

  return (
    <motion.div
      ref={rowRef}
      drag="x"
      style={{ x, touchAction: 'pan-y' }}
      dragConstraints={{ left: -REVEAL - 40, right: REVEAL + 40 }}
      dragElastic={${(1 - resistance).toFixed(2)}}
      dragMomentum={false}
      onDragEnd={onDragEnd}
    >
      {children}
    </motion.div>
  )
}`,
      notes: ['Render the action layers behind this element and clip them with the row’s overflow: hidden.'],
    },
  ]
}

function prompt(config: SwipeActionsConfig) {
  return `Implement swipe actions on list rows (a mail-style inbox).

Each row has a front layer with its content and two clipped action layers behind it. A horizontal drag on the front layer (Pointer Events, pointer capture, touch-action: pan-y) translates it with transform. Lock the direction first: only start a horizontal swipe when the horizontal movement exceeds 6 px and the vertical movement, otherwise leave the gesture to vertical scrolling.

Swiping right reveals leading actions (Mark as Read, Pin); swiping left reveals trailing actions (Archive, Delete). Each action is a ${config.actionWidth} px wide real <button> with an icon and a text label. The first action on each side sits at the screen edge and is the full-swipe action.

Follow the pointer one-to-one up to the revealed width (${config.actionWidth * 2} px), then at ${config.resistance} of the extra distance, with a rubber-band limit near the row edge. When the swipe passes ${config.commitThreshold}% of the row width, show the armed state (the first action expands, others fade) and commit it on release. Otherwise, on release project the position with the release velocity: snap open to the revealed width, or close, using a spring (stiffness ${config.stiffness}, damping ${config.damping}, mass 1) that keeps the release velocity.

Archive and Delete finish by sliding the row out, collapsing its height to 0 over about 300 ms with opacity, and showing a message with an Undo button that restores the row with an expand animation. Pin and Mark as Read toggle state and close the row.

Requirements:
- Never make the swipe the only way: arrow keys on a focused row reveal the actions (Right = leading, Left = trailing, Escape closes) and the actions are tabbable only while revealed.
- Close an open row when another row is opened or when the open row is tapped.
- Announce results in a live region; give rows accessible names that include read and pinned state.
- Animate only transform, width of the clipped layers and the exit height; no layout thrashing during the drag.
- Respect prefers-reduced-motion by snapping instantly instead of springing and replacing the collapse with a short fade.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<SwipeActionsConfig>)
