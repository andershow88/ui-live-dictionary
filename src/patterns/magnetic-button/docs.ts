import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { MagneticButtonConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A magnetic button is a pointer-responsive microinteraction: when the pointer comes close, the button drifts toward it as if attracted, and it springs back when the pointer leaves.',
    howItWorks:
      'On every pointer move, the offset between the pointer and the button’s centre is measured. Inside an activation radius, the button’s inner visual layer is translated by that offset multiplied by an attraction strength, clamped to a maximum displacement. A spring animates every change, so the movement stays smooth even when pointer events arrive unevenly.',
    trigger: 'Pointer movement within an activation radius around the button (mouse or trackpad).',
    whyUseful:
      'It adds tactility and a sense of responsiveness to a prominent call to action and signals interactivity before the pointer actually reaches the target.',
    userExperience:
      'The button seems to lean toward the pointer. Hovering feels alive; leaving it feels like releasing a soft spring.',
    commonlyUsed: ['Portfolio and agency websites', 'Primary calls to action on landing pages', 'Media player controls', 'Navigation icons in creative interfaces'],
  },
  technical: {
    animationProperties: ['transform: translate3d()', 'Spring physics (stiffness, damping, mass)'],
    implementationTechniques: [
      'Distance-based attraction with a linear fall-off near the edge of the radius',
      'Moving an inner element so the outer hit area stays fixed',
      'Spring interpolation driven by requestAnimationFrame (or Motion’s useSpring)',
    ],
    suggestedTiming: 'Spring-based; a stiffness of 250–400 with damping of 20–30 settles in roughly 300–500 ms.',
    suggestedEasing: 'Use a spring rather than a fixed-duration easing curve so the motion can be retargeted continuously.',
    performance: [
      'Animate transform only; never top/left or margins.',
      'Read getBoundingClientRect() of the fixed hit area, not of the moving layer, to avoid feedback loops.',
      'Stop the animation loop once the spring is at rest.',
    ],
    accessibility: [
      'Keyboard focus and activation must work exactly like a normal button — the effect is decoration only.',
      'Keep the original hit area unchanged so the button never escapes the pointer.',
      'Disable the movement when prefers-reduced-motion: reduce is set; keep the standard hover state.',
    ],
  },
  bestPractices: {
    whenToUse: ['A single, prominent call to action', 'Expressive or brand-driven interfaces', 'Large icon buttons in media or creative tools'],
    whenNotToUse: ['Dense toolbars, tables or forms where many controls sit close together', 'Touch-only interfaces — there is no hover proximity on touch screens', 'Destructive actions that should feel deliberate rather than playful'],
    recommendedBehavior: ['Keep the maximum displacement small (6–16 px)', 'Fade the attraction near the edge of the radius', 'Return with a spring rather than an abrupt reset'],
    commonMistakes: ['Moving the hit area itself, so the button “runs away” from the pointer', 'Large displacements that make the label hard to read', 'Applying the effect to every button on the page'],
    mobile: ['Touch devices have no hover state; show the standard pressed state instead. Use a (hover: hover) and (pointer: fine) media query to enable the effect only for precise pointers.'],
    reducedMotion: 'With reduced motion, keep the button static and rely on a colour or elevation change for hover feedback.',
  },
  useCases: [
    { context: 'Desktop applications', example: 'The primary “Publish” or “Deploy” action in an editor toolbar.' },
    { context: 'Media players', example: 'A large play/pause button that leans toward the pointer.' },
    { context: 'Dashboard navigation', example: 'Floating action button for creating a new item.' },
  ],
  interpretationNote:
    '“Magnetic button” is a widely used industry name, not a standardised term. The behaviour shown — proximity-based attraction with a spring return — is the most common interpretation.',
  references: [
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'useSpring', url: 'https://motion.dev/docs/react-use-spring', source: 'Motion' },
  ],
}

function implementation(config: MagneticButtonConfig) {
  const { strength, radius, distance, stiffness, damping, labelParallax } = config
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'Framework-free version with a small spring integrator. The outer button keeps its hit area; only the inner span moves.',
      code: `const button = document.querySelector<HTMLButtonElement>('.magnetic')!
const visual = button.querySelector<HTMLElement>('.magnetic-visual')!

const STRENGTH = ${strength}
const RADIUS = ${radius}        // px from the button centre
const MAX_DISTANCE = ${distance}    // px
const STIFFNESS = ${stiffness}
const DAMPING = ${damping}

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
let target = { x: 0, y: 0 }
const state = { x: 0, y: 0, vx: 0, vy: 0 }
let frame = 0

function onPointerMove(event: PointerEvent) {
  const rect = button.getBoundingClientRect() // fixed hit area
  const dx = event.clientX - (rect.left + rect.width / 2)
  const dy = event.clientY - (rect.top + rect.height / 2)
  const d = Math.hypot(dx, dy)
  if (d >= RADIUS) return setTarget(0, 0)
  const falloff = d <= RADIUS * 0.6 ? 1 : 1 - (d - RADIUS * 0.6) / (RADIUS * 0.4)
  let x = dx * STRENGTH * falloff
  let y = dy * STRENGTH * falloff
  const m = Math.hypot(x, y)
  if (m > MAX_DISTANCE) { x = (x / m) * MAX_DISTANCE; y = (y / m) * MAX_DISTANCE }
  setTarget(x, y)
}

function setTarget(x: number, y: number) {
  target = { x, y }
  if (!frame) frame = requestAnimationFrame(tick)
}

let last = 0
function tick(now: number) {
  const dt = Math.min(0.064, last ? (now - last) / 1000 : 1 / 60)
  last = now
  for (const axis of ['x', 'y'] as const) {
    const v = axis === 'x' ? 'vx' : 'vy'
    const force = -STIFFNESS * (state[axis] - target[axis]) - DAMPING * state[v]
    state[v] += force * dt
    state[axis] += state[v] * dt
  }
  visual.style.transform = \`translate3d(\${state.x}px, \${state.y}px, 0)\`
  const settled = Math.abs(state.vx) + Math.abs(state.vy) < 0.5 &&
    Math.abs(state.x - target.x) + Math.abs(state.y - target.y) < 0.1
  if (settled) { frame = 0; last = 0 } else frame = requestAnimationFrame(tick)
}

if (!reduceMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  // Listen on a parent so the radius can extend beyond the button.
  button.parentElement!.addEventListener('pointermove', onPointerMove)
  button.parentElement!.addEventListener('pointerleave', () => setTarget(0, 0))
}`,
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx' as const,
      dependencies: ['motion'],
      explanation: 'Motion’s useSpring handles the physics; the component exposes the same parameters as the live demo.',
      code: `import { motion, useReducedMotion, useSpring${labelParallax ? ', useTransform' : ''} } from 'motion/react'
import { useRef } from 'react'

const SPRING = { stiffness: ${stiffness}, damping: ${damping}, mass: 1 }
const RADIUS = ${radius}
const STRENGTH = ${strength}
const MAX_DISTANCE = ${distance}

export function MagneticButton({ children, ...props }: React.ComponentProps<'button'>) {
  const ref = useRef<HTMLButtonElement>(null)
  const x = useSpring(0, SPRING)
  const y = useSpring(0, SPRING)${labelParallax ? `
  const labelX = useTransform(x, (v) => v * 0.4)
  const labelY = useTransform(y, (v) => v * 0.4)` : ''}
  const reduceMotion = useReducedMotion()

  function handleMove(event: React.PointerEvent) {
    if (reduceMotion || event.pointerType !== 'mouse') return
    const rect = ref.current!.getBoundingClientRect() // fixed hit area
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    const d = Math.hypot(dx, dy)
    if (d >= RADIUS) return reset()
    const falloff = d <= RADIUS * 0.6 ? 1 : 1 - (d - RADIUS * 0.6) / (RADIUS * 0.4)
    let tx = dx * STRENGTH * falloff
    let ty = dy * STRENGTH * falloff
    const m = Math.hypot(tx, ty)
    if (m > MAX_DISTANCE) {
      tx = (tx / m) * MAX_DISTANCE
      ty = (ty / m) * MAX_DISTANCE
    }
    x.set(tx)
    y.set(ty)
  }

  function reset() {
    x.set(0)
    y.set(0)
  }

  return (
    // The wrapper defines the activation area; the button keeps its own hit area.
    <div onPointerMove={handleMove} onPointerLeave={reset} style={{ display: 'inline-block', padding: RADIUS / 2 }}>
      <button ref={ref} {...props}>
        <motion.span style={{ x, y, display: 'inline-flex' }}>
          ${labelParallax ? '<motion.span style={{ x: labelX, y: labelY }}>{children}</motion.span>' : '{children}'}
        </motion.span>
      </button>
    </div>
  )
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'The styling side: a fixed hit area, a moving inner layer, and the reduced-motion fallback.',
      code: `.magnetic {
  /* The hit area never moves. */
  position: relative;
  border: 0;
  background: none;
  padding: 0;
}

.magnetic-visual {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  height: 44px;
  border-radius: 12px;
  background: #171717;
  color: white;
  will-change: transform; /* promoted to its own layer while moving */
  transition: background-color 150ms ease-out, box-shadow 150ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .magnetic-visual { transform: none !important; }
}`,
    },
  ]
}

function prompt(config: MagneticButtonConfig) {
  return `Implement a magnetic button interaction.

When the pointer enters an activation radius of ${config.radius} px around the button's centre, move the button's inner visual layer toward the pointer by the pointer offset multiplied by an attraction strength of ${config.strength}. Fade the attraction out linearly over the outer 40% of the radius so entering the radius does not cause a jump, and clamp the displacement to a maximum of ${config.distance} px.

Animate every change with a spring (stiffness ${config.stiffness}, damping ${config.damping}, mass 1) so the movement can be retargeted continuously. When the pointer leaves the activation area, return the button to its original position with the same spring.${config.labelParallax ? ' Move the label an additional 40% of the button offset for a subtle parallax depth effect.' : ''}

Requirements:
- Move only an inner element with transform: translate3d(); keep the outer button and its hit area fixed.
- Measure the pointer offset against the fixed hit area (getBoundingClientRect of the outer button).
- Use Pointer Events; enable the effect only for precise pointers ((hover: hover) and (pointer: fine)).
- Keyboard focus, focus-visible styling and activation must behave exactly like a normal button.
- Respect prefers-reduced-motion: disable the movement and keep a normal hover state.
- Stop the animation loop when the spring is at rest; do not animate layout properties.

The interaction should feel subtle, responsive and premium, and match the existing design of the application.`
}

export { documentation, implementation, prompt }

// Type check: this module satisfies the DocsModule contract.
void ({ documentation, implementation, prompt } satisfies DocsModule<MagneticButtonConfig>)
