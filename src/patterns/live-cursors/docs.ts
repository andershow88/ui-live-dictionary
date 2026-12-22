import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { LiveCursorsConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Live cursors (also called multiplayer cursors) show where the other people on a shared canvas are pointing right now. Each collaborator gets a coloured pointer with a name label, usually together with presence avatars at the top and an outline around whatever they have selected.',
    howItWorks:
      'Each client sends its pointer position to a realtime channel a few times per second, normalised to the canvas (0–1 on both axes) so the position means the same thing on every screen size. Receivers do not draw the raw samples: they treat each message as a new target and move the cursor towards it with a spring or exponential smoothing, which hides the gaps between messages. When a collaborator stops sending, the cursor fades out after a short idle time. Selections arrive as separate presence data and are drawn as an outline in the collaborator’s colour.',
    trigger: 'Pointer movement of another person, delivered as realtime presence updates; selection changes; a person joining or going idle.',
    whyUseful:
      'Seeing where others are looking and pointing makes shared work feel direct: people avoid editing the same thing, can refer to “this one”, and understand who is active without a chat message.',
    userExperience:
      'Other people’s cursors drift across the board like their own pointers would, labelled and coloured so each person is easy to follow, and disappear quietly when they stop moving.',
    commonlyUsed: ['Whiteboards and design tools', 'Collaborative documents and spreadsheets', 'Shared prototypes and review sessions', 'Multiplayer editors and canvases'],
  },
  technical: {
    animationProperties: ['transform: translate3d()', 'opacity (appearing and idle fade)', 'outline-color (selection)'],
    implementationTechniques: [
      'Send normalised coordinates (x / width, y / height), throttled to a fixed interval, and skip messages while the pointer is still',
      'Treat received positions as targets and interpolate towards them with a critically damped spring or exponential smoothing',
      'Run the animation frame loop only while a cursor is still moving; stop it when every cursor has settled',
      'Jump instead of animating when a cursor first appears or returns from idle, so it does not fly across the canvas',
      'Fade out a cursor after a short period without updates and remove it when the person leaves',
      'Draw selections as outlines in the person’s colour, labelled with their name',
    ],
    suggestedTiming: 'Send updates every 50–150 ms; smoothing time constant roughly equal to one update interval (about 80–150 ms); idle fade after 1–3 s with a 150–300 ms opacity transition.',
    suggestedEasing: 'A critically damped spring or exponential smoothing (no overshoot); overshoot makes a remote cursor look as if it were bouncing.',
    performance: [
      'Throttle sending: pointer events fire far more often than a channel should carry.',
      'Move cursors with transform on the compositor; avoid left/top animation.',
      'Write transforms straight to the elements instead of re-rendering the component on every message.',
      'Let the frame loop sleep when nothing moves.',
    ],
    accessibility: [
      'Cursors are an extra awareness cue: hide them from assistive technology (aria-hidden) and expose the important facts, such as who is present and who selected what, in text.',
      'Do not announce every cursor move or selection through a live region; announce only meaningful events, such as someone joining, and keep them polite.',
      'Identify people by name and shape as well as colour; the name label and the outline label carry the same information as the colour.',
      'Remote cursors must never block the local user’s pointer: use pointer-events: none.',
      'With prefers-reduced-motion: reduce, keep the position updates (they are information) but shorten smoothing and use opacity-only transitions for appearing and fading.',
    ],
  },
  bestPractices: {
    whenToUse: ['Shared canvases where position matters (whiteboards, design files, maps)', 'Real-time review and co-editing sessions', 'Any surface where people benefit from seeing each other’s focus'],
    whenNotToUse: ['Single-user tools or asynchronous collaboration', 'Dense text editors where a cursor per person would hide content (consider a caret and a name flag instead)', 'Contexts where presence is private or sensitive'],
    recommendedBehavior: [
      'Normalise coordinates so cursors line up across window sizes and zoom levels (or send canvas-space coordinates and convert).',
      'Smooth between messages and keep latency visible in your own tests with a throttled connection.',
      'Give each person a consistent colour and a short name label.',
      'Fade idle cursors and remove departed people promptly.',
      'Show who is present with avatars so a hidden cursor does not mean a missing person.',
    ],
    commonMistakes: [
      'Drawing raw samples, which makes remote cursors jump and stutter',
      'Sending every pointermove event',
      'Using absolute pixel coordinates that differ between screens',
      'Leaving a stale cursor on screen after the person has stopped or left',
      'Letting cursors intercept pointer events',
      'Announcing cursor activity to screen reader users continuously',
    ],
    mobile: ['Touch has no hovering pointer: show a cursor only while a finger is down or, for apps that need it, show the area someone is viewing instead. Keep labels small and out of the thumb’s way.'],
    reducedMotion: 'Keep updating positions (they carry information) but use a shorter smoothing time and no spring settling, and fade cursors in and out with a short opacity change only.',
  },
  useCases: [
    { context: 'Whiteboard', example: 'Team members move notes and point at ideas while talking.' },
    { context: 'Design review', example: 'A reviewer’s cursor shows which layer a comment refers to.' },
    { context: 'Document editor', example: 'Collaborator flags show who is writing where.' },
  ],
  interpretationNote:
    '“Live cursors” is the common product name; many tools call the same thing “multiplayer cursors” or “presence cursors”. The pattern is the combination of normalised positions, interpolation, labels and idle handling, not a specific library.',
  references: [
    { title: 'Liveblocks documentation: Presence', url: 'https://liveblocks.io/docs/ready-made-features/presence', source: 'Liveblocks' },
    { title: 'Collaboration is futile without these UX best-practices', url: 'https://ably.com/blog/collaborative-ux-best-practices', source: 'Ably' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Element.getBoundingClientRect()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect', source: 'MDN' },
    { title: 'ResizeObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

export function implementation(config: LiveCursorsConfig): ImplementationExample[] {
  const { updateInterval, interpolate, smoothing } = config
  const ts = `// What you bring along: the element the cursors are drawn in, and your realtime transport.
declare const board: HTMLElement
declare const channel: {
  send: (position: { x: number; y: number }) => void
  onmessage: (message: { id: string; name: string; x: number; y: number }) => void
}

// Sender: normalised, throttled, nothing while the pointer is still.
const INTERVAL = ${updateInterval} // ms between messages
let last = 0
board.addEventListener('pointermove', (event) => {
  const now = performance.now()
  if (now - last < INTERVAL) return
  last = now
  const rect = board.getBoundingClientRect()
  channel.send({ x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height })
})

// Receiver: ${interpolate ? 'exponential smoothing towards the latest message' : 'raw positions (no interpolation)'}.
const TAU = ${smoothing} // ms smoothing time constant
type Cursor = { el: HTMLElement; x: number; y: number; tx: number; ty: number }
const cursors = new Map<string, Cursor>()
let frame = 0

// A new cursor starts where its person is, not in a corner.
function createCursor(id: string, name: string, x: number, y: number): Cursor {
  const el = document.createElement('div')
  el.className = 'remote-cursor'
  el.setAttribute('aria-hidden', 'true')
  const label = document.createElement('span')
  label.className = 'name'
  label.textContent = name
  el.append(label) // the pointer icon goes in here as well
  board.append(el)
  const cursor = { el, x, y, tx: x, ty: y }
  cursors.set(id, cursor)
  return cursor
}

channel.onmessage = ({ id, name, x, y }) => {
  const cursor = cursors.get(id) ?? createCursor(id, name, x, y)
  cursor.tx = x
  cursor.ty = y
${interpolate ? '  if (!frame) frame = requestAnimationFrame(step)' : '  cursor.x = x\n  cursor.y = y\n  draw(cursor)'}
}

function draw(cursor: Cursor) {
  const { width, height } = board.getBoundingClientRect()
  cursor.el.style.transform = \`translate3d(\${cursor.x * width}px, \${cursor.y * height}px, 0)\`
}
${interpolate ? `
let previous = 0
function step(time: number) {
  const dt = previous ? time - previous : 16
  previous = time
  const k = 1 - Math.exp(-dt / TAU)
  let moving = false
  for (const cursor of cursors.values()) {
    cursor.x += (cursor.tx - cursor.x) * k
    cursor.y += (cursor.ty - cursor.y) * k
    if (Math.abs(cursor.tx - cursor.x) + Math.abs(cursor.ty - cursor.y) > 0.0005) moving = true
    draw(cursor)
  }
  // The loop sleeps as soon as every cursor has settled.
  frame = moving ? requestAnimationFrame(step) : 0
  if (!moving) previous = 0
}` : ''}`
  const css = `.board { position: relative; overflow: hidden; }

.remote-cursor {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;       /* never intercept the local pointer */
  will-change: transform;
  transition: opacity 300ms ease-out;
}
.remote-cursor[data-idle='true'] { opacity: 0; }
.remote-cursor .name {
  position: absolute;
  top: 14px;
  left: 12px;
  padding: 1px 6px;
  border-radius: 999px;
  font: 500 11px/1.4 system-ui, sans-serif;
  background: color-mix(in oklab, var(--person) 26%, white);
  box-shadow: 0 0 0 1px var(--person);
}

.note[data-selected-by] { outline: 2px solid var(--person); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .remote-cursor { transition-duration: 150ms; }
}`
  const react = `import { useEffect, useRef } from 'react'

type Presence = { id: string; name: string; color: string; x: number; y: number }

export function LiveCursors({ people }: { people: Presence[] }) {
  const refs = useRef(new Map<string, HTMLDivElement>())
  const boardRef = useRef<HTMLDivElement>(null)

  // Position every cursor from its normalised coordinates; interpolation happens
  // upstream (see the TypeScript tab) or via a spring library of your choice.
  useEffect(() => {
    const { width, height } = boardRef.current!.getBoundingClientRect()
    for (const person of people) {
      const el = refs.current.get(person.id)
      if (el) el.style.transform = \`translate3d(\${person.x * width}px, \${person.y * height}px, 0)\`
    }
  }, [people])

  return (
    <div ref={boardRef} className="board">
      {people.map((person) => (
        <div
          key={person.id}
          ref={(el) => { if (el) refs.current.set(person.id, el); else refs.current.delete(person.id) }}
          className="remote-cursor"
          aria-hidden="true"
          style={{ ['--person' as string]: person.color }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={person.color} stroke={person.color}>
            <path d="M4 4l7 17 2.5-7.5L21 11 4 4z" />
          </svg>
          <span className="name">{person.name}</span>
        </div>
      ))}
    </div>
  )
}`
  return [
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'Throttled, normalised sending and a receiver that interpolates towards the latest position. The frame loop sleeps when nothing moves.', notes: ['`channel` stands for any realtime transport (WebSocket, a presence service): replace the declaration with your own.', 'Set the custom property --person on each cursor for its colour, and remove its element and its entry in the map when the person leaves.'] },
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: 'Cursor, name label and selection outline. Pointer events are disabled so remote cursors never block the local user.' },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'A presentational component that positions cursors from normalised presence data.' },
  ]
}

export function prompt(config: LiveCursorsConfig): string {
  const { updateInterval, interpolate, smoothing } = config
  return `Implement "live cursors" (multiplayer cursors) for a shared whiteboard canvas.

Behaviour
- Each remote collaborator has a coloured pointer with a name label (a small pill in a tint of their colour with a 1 px border) and a matching avatar in a presence row at the top of the board.
- Every client sends its pointer position at most every ${updateInterval} ms, normalised to the canvas (x / width, y / height, both 0–1), and sends nothing while the pointer is still.
- ${interpolate ? `Receivers treat each message as a target and interpolate towards it with exponential smoothing or a critically damped spring (time constant about ${smoothing} ms, no overshoot), so the cursor glides between messages.` : 'Receivers draw the raw positions as they arrive (no interpolation), so the cursor jumps at the network rate. Mention this as the baseline.'}
- A cursor that first appears or returns after being idle jumps to its position instead of animating across the board.
- When a collaborator has sent nothing for about 1.5 s, their cursor fades out (opacity, about 300 ms) and the avatar dims. A selected note shows a 2 px outline in the collaborator's colour with a small "<name> selected" label.
- Cursors use transform on the compositor, pointer-events: none and aria-hidden. Run the animation frame loop only while a cursor is still moving.

Accessibility
- Expose who is present and who selected what as text (presence list with accessible names); do not announce every cursor move.
- Name labels and outlines identify people in addition to colour.
- With prefers-reduced-motion: reduce, keep position updates, shorten the smoothing and fade with opacity only.

Result: remote people feel present and easy to follow without distracting or blocking the local user.`
}
