import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { VelocityTiltConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Velocity-based tilt makes an element lean in the direction it is moving, in proportion to its speed, and settle back to upright when it slows or stops. It conveys momentum and weight during drags.',
    howItWorks:
      'Instead of mapping the pointer or element position to an angle, the interaction measures velocity: the distance travelled per unit time, smoothed over a few frames. Velocity is scaled by a sensitivity (degrees per 1000 px/s) and clamped to a maximum angle. A spring animates the actual rotation toward this target, so the lean eases in, overshoots slightly if the spring is bouncy, and settles. After release, optional inertia lets the element glide with friction while the lean fades.',
    trigger: 'Dragging or otherwise moving an element; the effect depends on how fast it moves.',
    whyUseful:
      'It makes direct manipulation feel physical. Users get a continuous cue about speed and direction, and released items feel like they carry momentum.',
    userExperience: 'Fast flicks make the card swing; slow, careful moves barely tilt it; stopping makes it straighten at once.',
    commonlyUsed: ['Draggable cards on boards', 'Sticker and photo interfaces', 'Sortable lists with lifted rows', 'Playful drag-and-drop in creative tools'],
  },
  technical: {
    animationProperties: ['transform: translate3d() rotateZ() rotateX() scale()', 'box-shadow (grows with speed)', 'Spring physics for the angle'],
    implementationTechniques: [
      'Velocity estimated per frame from position change divided by the elapsed time, then low-pass filtered (an exponential moving average with a time constant of roughly 50–100 ms) to avoid spikes from irregular pointer events',
      'Angle = clamp(velocity × sensitivity, −max, +max)',
      'A spring for the angle so the lean eases in and out; the target is updated every frame while moving',
      'Optional inertia: after release, continue with the last velocity and apply exponential friction',
      'Pointer capture so the drag continues outside the element',
    ],
    suggestedTiming: 'Lean spring: stiffness 150–250, damping 14–22. Velocity smoothing of 50–100 ms. Inertia friction of 3–6 per second.',
    suggestedEasing: 'Spring physics; there is no fixed-duration easing because the target changes continuously.',
    performance: [
      'Only transform and box-shadow change; run the frame loop only while dragging, coasting or settling.',
      'Measure time between frames rather than assuming 60 fps so the lean is consistent on high-refresh displays.',
      'Avoid layout reads inside the loop; cache the container size.',
    ],
    accessibility: [
      'The tilt is decoration; drag interactions need keyboard alternatives (for example moving cards with arrow keys or a menu).',
      'Respect prefers-reduced-motion by disabling the lean and the inertia.',
      'Keep angles small enough that text stays readable while moving.',
    ],
  },
  bestPractices: {
    whenToUse: ['Playful or creative drag interactions', 'Boards, canvases and sticker-like items', 'Cases where speed feedback improves the sense of control'],
    whenNotToUse: ['Precision drag-and-drop where alignment matters', 'Dense lists with many items moving at once', 'Interfaces for users sensitive to motion without a reduced-motion alternative'],
    recommendedBehavior: ['Limit the maximum angle (about 15–25°)', 'Smooth the measured velocity', 'Straighten immediately when movement stops', 'Add a slight lift (scale and shadow) while dragging'],
    commonMistakes: ['Using raw pointer deltas, which makes the angle flicker', 'A target that depends on position, so the item stays tilted when parked (that is position-based tilt, a different effect)', 'Computing velocity from event timestamps while the animation clock is slowed or paused', 'Letting inertia push the item out of its container'],
    mobile: ['Works naturally with touch drags; add touch-action: none to the draggable element and keep the angles modest on small screens.'],
    reducedMotion: 'Disable the lean and inertia. Keep the lift (shadow) so the picked-up state is still visible.',
  },
  useCases: [
    { context: 'Kanban board', example: 'A task card leans while being moved between columns.' },
    { context: 'Photo or sticker canvas', example: 'Items swing slightly as they are flicked across the board.' },
    { context: 'Mobile card stacks', example: 'A swiped card rotates in the swipe direction in proportion to the swipe speed.' },
  ],
  interpretationNote:
    '“Velocity tilt” is not an established term. It is interpreted as tilt driven by movement velocity, shown against position-based tilt (angle derived from where an element is) so the difference is visible: velocity-based tilt returns to upright when motion stops, position-based tilt does not.',
  references: [
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Element.setPointerCapture()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture', source: 'MDN' },
    { title: 'touch-action', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action', source: 'MDN' },
    { title: 'Exponential smoothing', url: 'https://en.wikipedia.org/wiki/Exponential_smoothing', source: 'Wikipedia' },
  ],
}

function css() {
  return `.draggable {
  position: absolute;
  touch-action: none;   /* let pointer events drive the drag on touch screens */
  cursor: grab;
  will-change: transform;
}
.draggable:active { cursor: grabbing; }

@media (prefers-reduced-motion: reduce) {
  .draggable { will-change: auto; }
}`
}

function implementation(config: VelocityTiltConfig): ImplementationExample[] {
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts',
      explanation: `Frame-based velocity estimate, smoothed, mapped to an angle with a spring (stiffness ${config.stiffness}, damping ${config.damping})${config.inertia ? ` and exponential-friction inertia (friction ${config.friction}/s) after release` : ''}.`,
      code: `const card = document.querySelector<HTMLElement>('.draggable')!
const board = card.parentElement!

const SENSITIVITY = ${config.sensitivity}   // degrees per 1000 px/s
const MAX_TILT = ${config.maxTilt}
const STIFFNESS = ${config.stiffness}
const DAMPING = ${config.damping}
${config.inertia ? `const FRICTION = ${config.friction}      // per second
` : ''}
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

let pos = { x: 0, y: 0 }
let last = { x: 0, y: 0 }
let vel = { x: 0, y: 0 }       // px/s, smoothed
let angle = { rz: 0, rx: 0, vz: 0, vx: 0 }
let dragging = false
let coasting = false
let start = { px: 0, py: 0, x: 0, y: 0 }
let frame = 0
let previous = 0

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

card.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return // the right button opens a menu that keeps the release to itself
  card.setPointerCapture(event.pointerId)
  dragging = true
  coasting = false
  start = { px: event.clientX, py: event.clientY, x: pos.x, y: pos.y }
  last = { ...pos }
  vel = { x: 0, y: 0 }
  run()
})

card.addEventListener('pointermove', (event) => {
  if (!dragging) return
  pos = { x: start.x + event.clientX - start.px, y: start.y + event.clientY - start.py }
})

function end() {
  if (!dragging) return
  dragging = false
  coasting = ${config.inertia ? 'Math.hypot(vel.x, vel.y) > 60' : 'false'}
  run()
}
card.addEventListener('pointerup', end)
card.addEventListener('pointercancel', end)

function run() {
  if (!frame) frame = requestAnimationFrame(tick)
}

function tick(now: number) {
  const dt = Math.min(0.05, previous ? (now - previous) / 1000 : 1 / 60)
  previous = now

  if (dragging) {
    // Velocity from position change, low-pass filtered (time constant ≈ 70 ms).
    const blend = 1 - Math.exp(-dt / 0.07)
    vel.x += ((pos.x - last.x) / dt - vel.x) * blend
    vel.y += ((pos.y - last.y) / dt - vel.y) * blend
  } else if (coasting) {${config.inertia ? `
    pos.x += vel.x * dt
    pos.y += vel.y * dt
    const f = Math.exp(-FRICTION * dt)
    vel.x *= f
    vel.y *= f
    if (Math.hypot(vel.x, vel.y) < 14) { vel = { x: 0, y: 0 }; coasting = false }` : ''}
  } else {
    vel.x *= Math.exp(-14 * dt)
    vel.y *= Math.exp(-14 * dt)
  }
  last = { ...pos }

  // Target angle depends on speed, not on position.
  const targetZ = reduceMotion ? 0 : clamp((vel.x / 1000) * SENSITIVITY, -MAX_TILT, MAX_TILT)
  const targetX = reduceMotion ? 0 : clamp((vel.y / 1000) * SENSITIVITY * 0.6, -MAX_TILT * 0.6, MAX_TILT * 0.6)

  // Spring toward the target angle.
  angle.vz += (-STIFFNESS * (angle.rz - targetZ) - DAMPING * angle.vz) * dt
  angle.vx += (-STIFFNESS * (angle.rx - targetX) - DAMPING * angle.vx) * dt
  angle.rz += angle.vz * dt
  angle.rx += angle.vx * dt

  card.style.transform = \`translate3d(\${pos.x}px, \${pos.y}px, 0) perspective(700px) rotateX(\${angle.rx}deg) rotateZ(\${angle.rz}deg)\`

  const idle = !dragging && !coasting && Math.abs(angle.rz) + Math.abs(angle.rx) + Math.abs(angle.vz) + Math.abs(angle.vx) < 0.05
  if (idle) { frame = 0; previous = 0 } else frame = requestAnimationFrame(tick)
}`,
      notes: ['For the position-based comparison, replace the target angles with a function of pos (for example distance from the board centre).'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Only the base styling is CSS; the velocity measurement and the spring need JavaScript.',
      code: css(),
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx',
      dependencies: ['motion'],
      explanation: 'Motion exposes drag velocity as a motion value, which can be mapped and sprung to a rotation.',
      code: `import { motion, useMotionValue, useSpring, useTransform, useVelocity } from 'motion/react'
import type { ReactNode } from 'react'

export function VelocityTiltCard({ children }: { children: ReactNode }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const vx = useVelocity(x)
  const vy = useVelocity(y)

  // velocity (px/s) → degrees, clamped to ±${config.maxTilt}
  const targetZ = useTransform(vx, [-${Math.round((config.maxTilt / config.sensitivity) * 1000)}, ${Math.round((config.maxTilt / config.sensitivity) * 1000)}], [-${config.maxTilt}, ${config.maxTilt}], { clamp: true })
  const targetX = useTransform(vy, [-${Math.round((config.maxTilt / (config.sensitivity * 0.6)) * 1000 * 0.6)}, ${Math.round((config.maxTilt / (config.sensitivity * 0.6)) * 1000 * 0.6)}], [-${Math.round(config.maxTilt * 0.6)}, ${Math.round(config.maxTilt * 0.6)}], { clamp: true })
  const rotateZ = useSpring(targetZ, { stiffness: ${config.stiffness}, damping: ${config.damping} })
  const rotateX = useSpring(targetX, { stiffness: ${config.stiffness}, damping: ${config.damping} })

  return (
    <motion.div
      drag
      dragMomentum={${config.inertia}}
      style={{ x, y, rotateZ, rotateX, touchAction: 'none', transformPerspective: 700 }}
    >
      {children}
    </motion.div>
  )
}`,
    },
  ]
}

function prompt(config: VelocityTiltConfig) {
  return `Implement a draggable card that tilts based on its movement velocity, not its position.

While the card is dragged, estimate its velocity every animation frame from the change in position divided by the elapsed frame time, and smooth it with an exponential moving average (time constant about 70 ms). Map horizontal velocity to rotateZ and vertical velocity to a smaller rotateX: angle = clamp(velocity / 1000 × ${config.sensitivity}°, −${config.maxTilt}°, ${config.maxTilt}°) (vertical: 60% of that). The card leans in the direction of travel. Animate the actual angle toward this target with a spring (stiffness ${config.stiffness}, damping ${config.damping}, mass 1). When the pointer stops moving the velocity decays to zero and the card straightens even though it is not at its original position.
${config.inertia ? `After release, continue moving with the last velocity and apply exponential friction (${config.friction} per second) until the speed falls below about 14 px/s; keep the card inside its container.` : 'No inertia: the card stops where it is released.'}
While dragging, lift the card slightly (scale about 1.04 and a larger shadow that grows with speed).

For comparison, a position-based tilt derives the angle from where the card is (for example its distance from the board centre) and therefore stays rotated when parked — this implementation must not do that.

Requirements:
- Use Pointer Events with pointer capture and touch-action: none on the card.
- Animate only transform and box-shadow; run the frame loop only while dragging, coasting or settling.
- Respect prefers-reduced-motion: disable the lean and inertia and keep the lift.
- Provide a keyboard alternative for moving the card.`
}

export { documentation, implementation, prompt, css }

void ({ documentation, implementation, prompt, css } satisfies DocsModule<VelocityTiltConfig>)
