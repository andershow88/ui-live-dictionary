import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { BottomSheetConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A bottom sheet is a surface attached to the bottom edge of a screen that holds supplementary content, such as the results list of a map. This version has detents: resting heights (peek, half and full) between which the sheet can be dragged. It is the dominant way to combine a primary canvas with a list or details on phones.',
    howItWorks:
      'The handle and header are a drag zone. While a pointer is down the sheet height follows the pointer one to one; beyond the lowest and highest detent the movement is damped by a rubber-band curve. On release the sheet estimates the release velocity from the last ~100 ms of movement, projects the position a short time ahead (a flick therefore skips a detent) and springs to the nearest detent. The scrim opacity is derived from the same height, so the map darkens as the sheet rises. The inner list only scrolls at the full detent; below it the content area is part of the drag zone. The handle is also a button that cycles the detents, and the arrow keys move between them.',
    trigger: 'Dragging or flicking the handle and header; Enter, Space or the arrow keys on the handle button.',
    whyUseful:
      'Peeking keeps the main canvas (the map) usable while hinting at more content; expanding gives the list room without leaving the screen. Direct manipulation makes the control feel physical, and detents keep every resting state predictable.',
    userExperience:
      'The sheet sticks to the finger, lets go into the nearest comfortable height, and a quick flick carries it all the way. Pulling past the top stretches and returns with a soft spring.',
    commonlyUsed: ['Map and place-search apps', 'Music or media players with an expandable queue', 'Order tracking and ride details', 'Share and action sheets on touch devices'],
  },
  technical: {
    animationProperties: ['transform: translate3d(0, y, 0) (sheet)', 'opacity (scrim, derived from the sheet height)'],
    implementationTechniques: [
      'One element with a fixed full height, moved with translateY; the visible height is the single animated value.',
      'Pointer Events on the handle and header, with pointer capture once the pointer has moved past a small threshold (so a tap still reaches the handle button), and touch-action: none on the drag zone so the browser does not scroll or zoom instead.',
      'Release velocity from a short sliding window of samples (about 100 ms), then position + velocity × projection time to choose the detent.',
      'Rubber banding outside the detent range, for example limit × (1 − 1 / (extra × c / limit + 1)).',
      'A spring (stiffness and damping) from the released position to the target detent, starting with the release velocity so the motion continues smoothly.',
      'Scroll hand-off: the content region is overflow: hidden below the full detent and overflow-y: auto with overscroll-behavior: contain at full.',
      'A handle that is a real button with a label and a live-region announcement of the new height; arrow keys move between detents.',
    ],
    suggestedTiming: 'Settling takes roughly 250–400 ms with a spring of stiffness 300 and damping 30. Projection of 150–250 ms of velocity is a common starting point.',
    suggestedEasing: 'A critically or slightly under-damped spring. Without a spring library, a decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1) over 300 ms.',
    performance: [
      'Write the transform and the scrim opacity directly to the DOM while dragging; do not re-render the component on every pointer move.',
      'Only transform and opacity change, so layout is not recalculated during the gesture.',
      'Measure the container once and on resize, not on every frame.',
    ],
    accessibility: [
      'Dragging is not the only path: the handle is a button (at least 24 × 24 px) with an accessible name that cycles the detents, and the arrow keys move between them (WCAG: Dragging Movements).',
      'Announce the new height after a change through a polite live region.',
      'Keep the sheet a labelled region (or a dialog when it is modal at the full detent) and move focus into it when it becomes modal.',
      'A scrollable region must be reachable by keyboard: it is focusable while it can scroll.',
      'Do not hide essential controls behind the peek state: the first screenful must remain operable.',
    ],
    compatibility: ['Pointer Events and ResizeObserver are widely implemented; feature-detect ResizeObserver and fall back to measuring on resize if you support very old browsers.'],
  },
  bestPractices: {
    whenToUse: ['A primary canvas (map, camera, document) with a related list or details', 'Mobile layouts where a side panel does not fit', 'Content that benefits from being previewed before it is expanded'],
    whenNotToUse: ['Critical decisions that need an interruption (use a modal dialog)', 'Desktop layouts with room for a side panel', 'Content that is only ever fully open (a plain modal sheet is simpler)', 'Navigation that must always stay visible'],
    recommendedBehavior: [
      'Offer two or three detents; more are hard to tell apart',
      'Make the peek state show a title and a hint of the content',
      'Start the drag from a visible handle and the header, and let the content below the full detent drag the sheet too',
      'Project the release velocity so a flick skips a detent, and spring into place',
      'Provide the same detents through a button and the arrow keys',
    ],
    commonMistakes: [
      'A drag that jumps or lags behind the finger because the sheet is animated with a transition while dragging',
      'Scrolling the content and dragging the sheet at the same time',
      'Snapping only by position, so a fast flick of a few pixels feels ignored',
      'A hard stop at the top and bottom instead of resistance',
      'A drag-only sheet with no keyboard or button alternative',
      'A handle smaller than 24 px or without an accessible name',
    ],
    mobile: ['Leave a strip of the canvas visible at the full detent so users know they can dismiss or collapse. Keep tap targets at least 44 px and put the primary controls within thumb reach.'],
    reducedMotion: 'With reduced motion the sheet still follows the pointer while dragging (that is direct manipulation) but drops the spring: on release, on a button press and on a key press it jumps to the target detent without overshoot or momentum.',
  },
  useCases: [
    { context: 'Maps and local search', example: 'A results list that peeks over the map, as in this demonstration.' },
    { context: 'Media apps', example: 'A now-playing sheet that expands to the queue.' },
    { context: 'Ride and delivery', example: 'Trip details that sit at the peek detent until the user opens them.' },
  ],
  interpretationNote:
    'This demonstration is a standard (non-modal) bottom sheet: the canvas stays usable at the lower detents. The baseline is a modal sheet. Everything stays inside the preview frame; in a product, a modal sheet can use <dialog> with showModal().',
  references: [
    { title: 'Sheets', url: 'https://developer.apple.com/design/human-interface-guidelines/sheets', source: 'Apple HIG' },
    { title: 'Bottom sheets', url: 'https://m3.material.io/components/bottom-sheets/overview', source: 'Material Design 3' },
    { title: 'Bottom Sheets: Definition and UX Guidelines', url: 'https://www.nngroup.com/articles/bottom-sheet/', source: 'Nielsen Norman Group' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Element.setPointerCapture()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.5.7: Dragging Movements', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
  ],
}

function implementation(config: BottomSheetConfig): ImplementationExample[] {
  const { peek, half, full, flick, stiffness, damping, scrim } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A dependency-free sheet. The drag writes the transform directly; on release the position and projected velocity choose a detent and a Web Animations API animation moves the sheet there. Replace the animation with a spring (see the Motion example) for overshoot.',
      code: `import { useRef, useState } from 'react'

const DETENTS = { peek: ${peek / 100}, half: ${half / 100}, full: ${full / 100} } as const
type Detent = keyof typeof DETENTS
const ORDER: Detent[] = ['peek', 'half', 'full']
const FLICK_MS = ${flick}

const band = (extra: number, limit = 64, c = 0.55) => (1 - 1 / ((extra * c) / limit + 1)) * limit

export function BottomSheet({ frameHeight, children }: { frameHeight: number; children: React.ReactNode }) {
  const [detent, setDetent] = useState<Detent>('peek')
  const sheet = useRef<HTMLDivElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const draggedAt = useRef(-Infinity) // when the last drag ended: the click right after it must not cycle the height
  const state = useRef({ startY: 0, startV: 0, v: 0, pressed: false, moved: false, samples: [] as { t: number; v: number }[] })
  const px = (d: Detent) => DETENTS[d] * frameHeight
  const sheetHeight = px('full') + 72

  const paint = (v: number) => {
    sheet.current!.style.transform = \`translate3d(0, \${sheetHeight - v}px, 0)\`
    const progress = Math.min(1, Math.max(0, (v - px('peek')) / (px('full') - px('peek'))))
    scrim.current!.style.opacity = String(progress * ${scrim / 100})
    state.current.v = v
  }

  function onPointerDown(event: React.PointerEvent) {
    if (event.button !== 0) return
    // No capture yet: a press that stays a press must reach the handle button's own click.
    draggedAt.current = -Infinity
    // Start from where the sheet is now, also while a snap animation is still running.
    const shown = sheetHeight - new DOMMatrixReadOnly(getComputedStyle(sheet.current!).transform).m42
    sheet.current!.getAnimations().forEach((animation) => animation.cancel())
    paint(shown)
    Object.assign(state.current, { startY: event.clientY, startV: shown, pressed: true, moved: false, samples: [{ t: event.timeStamp, v: shown }] })
  }

  function onPointerMove(event: React.PointerEvent) {
    const s = state.current
    if (!s.pressed) return
    if (!s.moved) {
      if (event.buttons === 0) return onPointerUp(event) // released outside, before it was a drag
      if (Math.abs(s.startY - event.clientY) <= 4) return // a tap, not a drag
      s.moved = true
      event.currentTarget.setPointerCapture(event.pointerId) // only a drag takes the pointer
    }
    const raw = state.current.startV + (state.current.startY - event.clientY)
    const top = px('full'), bottom = px('peek')
    paint(raw > top ? top + band(raw - top) : raw < bottom ? bottom - band(bottom - raw) : raw)
    const samples = state.current.samples
    samples.push({ t: event.timeStamp, v: raw })
    while (samples.length > 2 && event.timeStamp - samples[0].t > 120) samples.shift()
  }

  function onPointerUp(event: React.PointerEvent) {
    const { samples, startY, startV, moved } = state.current
    state.current.pressed = false
    if (!moved) { // a tap: the handle's click cycles the height; finish a snap that the press interrupted
      if (Math.abs(state.current.v - px(detent)) > 1) snapTo(detent)
      return
    }
    state.current.moved = false
    draggedAt.current = performance.now()
    const raw = startV + (startY - event.clientY)
    const recent = samples.filter((sample) => event.timeStamp - sample.t <= 100)
    const velocity = recent.length > 1 ? ((recent.at(-1)!.v - recent[0].v) / (recent.at(-1)!.t - recent[0].t)) * 1000 : 0 // px/s
    const projected = raw + (velocity * FLICK_MS) / 1000
    snapTo(ORDER.reduce((best, d) => (Math.abs(px(d) - projected) < Math.abs(px(best) - projected) ? d : best)))
  }

  function snapTo(next: Detent) {
    setDetent(next)
    const from = state.current.v
    const to = px(next)
    const animation = sheet.current!.animate(
      [{ transform: \`translate3d(0, \${sheetHeight - from}px, 0)\` }, { transform: \`translate3d(0, \${sheetHeight - to}px, 0)\` }],
      { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
    )
    animation.finished.then(() => { paint(to); animation.cancel() }).catch(() => {})
  }

  const step = (direction: 1 | -1) => snapTo(ORDER[Math.min(2, Math.max(0, ORDER.indexOf(detent) + direction))])

  return (
    <div className="frame">
      <div ref={scrim} className="scrim" aria-hidden="true" />
      <div ref={sheet} className="sheet" role="region" aria-label="Nearby places" style={{ height: sheetHeight }}>
        <div className="drag-zone" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
          <button
            type="button"
            aria-label="Resize places sheet"
            onClick={() => {
              if (performance.now() - draggedAt.current < 400) return // the click that follows a drag
              snapTo(ORDER[(ORDER.indexOf(detent) + 1) % 3])
            }}
            onKeyDown={(e) => { if (e.key === 'ArrowUp') { e.preventDefault(); step(1) } if (e.key === 'ArrowDown') { e.preventDefault(); step(-1) } }}
          />
          <h2>Coffee nearby</h2>
        </div>
        <div className="content" style={{ overflowY: detent === 'full' ? 'auto' : 'hidden' }}>{children}</div>
      </div>
    </div>
  )
}`,
      notes: [
        'Call paint(px(detent)) once after mounting and whenever the frame height changes so the sheet starts at its detent.',
        'Add a polite live region that announces the new height after snapTo().',
        'Skip the animation (call paint directly) when prefers-reduced-motion: reduce matches.',
      ],
    },
    {
      id: 'motion',
      label: 'Motion for React',
      language: 'tsx',
      dependencies: ['motion'],
      explanation: 'Motion handles pointer capture, velocity tracking and springs. The sheet is a draggable element on the y axis; on release the projected position chooses the detent and a spring carries the release velocity.',
      code: `import { animate, motion, useMotionValue } from 'motion/react'

export function MotionSheet({ frameHeight }: { frameHeight: number }) {
  const heights = { peek: ${peek / 100} * frameHeight, half: ${half / 100} * frameHeight, full: ${full / 100} * frameHeight }
  const sheetHeight = heights.full + 72
  const y = useMotionValue(sheetHeight - heights.peek)   // translateY of the sheet

  return (
    <motion.div
      style={{ y, height: sheetHeight }}
      drag="y"
      dragMomentum={false}
      dragElastic={0.2}
      dragConstraints={{ top: sheetHeight - heights.full, bottom: sheetHeight - heights.peek }}
      onDragEnd={(_, info) => {
        const projected = y.get() + info.velocity.y * ${flick / 1000}
        const targets = Object.values(heights).map((h) => sheetHeight - h)
        const target = targets.reduce((best, t) => (Math.abs(t - projected) < Math.abs(best - projected) ? t : best))
        animate(y, target, { type: 'spring', stiffness: ${stiffness}, damping: ${damping}, velocity: info.velocity.y })
      }}
    />
  )
}`,
      notes: ['dragElastic gives a built-in rubber band; tune it to taste.', 'Add the handle button, labels and keyboard handling from the React example for an accessible sheet.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Structure and touch handling. The transform and scrim opacity are written by script during the gesture.',
      code: `.frame { position: relative; overflow: hidden; }
.scrim { position: absolute; inset: 0; background: black; opacity: 0; pointer-events: none; }
.sheet {
  position: absolute; inset-inline: 0; bottom: 0;
  display: flex; flex-direction: column;
  border-radius: 22px 22px 0 0;
  background: var(--popover);
  will-change: transform;
}
.drag-zone { touch-action: none; user-select: none; }
.content { min-height: 0; flex: 1; overscroll-behavior: contain; padding-bottom: 80px; }
/* Spring: stiffness ${stiffness}, damping ${damping} — run in script; the CSS fallback is a 300 ms decelerating curve. */

@media (prefers-reduced-motion: reduce) {
  .sheet { transition: none; }
}`,
    },
  ]
}

function prompt(config: BottomSheetConfig) {
  return `Implement an accessible, draggable bottom sheet with detents for a phone-sized map screen ("Coffee nearby" results list).

Detents: peek ${config.peek}%, half ${config.half}% and full ${config.full}% of the frame height. The sheet is one element of full height plus 72 px of spare height, moved with translate3d; the visible height is the single value that is animated.

Gesture: the handle and header (and the content area while the sheet is below the full detent) are the drag zone, with touch-action: none. Capture the pointer only once it has moved more than 4 px, so a tap or click on the handle button still works. The sheet follows the pointer one to one. Beyond the peek and full limits apply rubber-band resistance (limit 64 px). On release estimate the velocity from the last ~100 ms of samples, project ${config.flick} ms ahead and spring to the nearest detent with stiffness ${config.stiffness}, damping ${config.damping}, mass 1, starting with the release velocity, so a flick skips a detent. A scrim over the map darkens from 0 at peek to ${config.scrim}% at full. The inner list scrolls only at the full detent (overflow-y: auto, overscroll-behavior: contain, focusable); below it, overflow is hidden.

Accessibility: the sheet is role="region" with a label. The handle is a button of at least 24 x 24 px, labelled "Resize places sheet", described with the current height; Enter and Space cycle the detents, ArrowUp and ArrowDown move between them, and a polite live region announces the result. Do not make dragging the only way to change the height.

Reduced motion: keep direct manipulation while dragging, but on release and on key presses jump to the detent without spring or overshoot.

Expected result: the sheet feels attached to the finger, snaps predictably, and offers the same states to keyboard and screen-reader users.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<BottomSheetConfig>)
