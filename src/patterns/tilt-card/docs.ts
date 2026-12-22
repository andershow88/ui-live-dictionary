import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { TiltCardConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A 3D tilt card rotates in perspective toward the pointer. Hovering near an edge tips that edge away, so the card seems to be a physical object floating above the page. An optional glare highlight reinforces the illusion.',
    howItWorks:
      'The pointer position is normalised to the card’s size (0–1). It is mapped to rotateX and rotateY within a maximum angle, and applied together with perspective() and a slight scale. A spring animates every change, so the card eases toward each new target and settles back to flat when the pointer leaves. A radial-gradient overlay centred on the pointer produces the light reflection, and child layers moved with translateZ add depth.',
    trigger: 'Pointer movement over the card.',
    whyUseful:
      'It adds a tactile, premium feel to a single hero object — a card, badge or album cover — and rewards exploration without changing layout.',
    userExperience: 'The card feels weighty and responsive. It leans toward wherever the pointer goes and relaxes when released.',
    commonlyUsed: ['Credit card and membership card visuals', 'Trading cards and collectibles', 'Hero product showcases', 'Album and poster art'],
  },
  technical: {
    animationProperties: ['transform: perspective() rotateX() rotateY() scale()', 'box-shadow (shifted opposite the tilt)', 'opacity and gradient position of the glare layer'],
    implementationTechniques: [
      'Normalise the pointer against an untransformed wrapper so the hit area does not change while the card rotates',
      'perspective() in the transform (or perspective on a parent) with transform-style: preserve-3d for child depth',
      'Map the position linearly to a maximum angle; clamp to avoid extreme rotation',
      'A spring (or CSS transition on a short duration) for tracking and for the return',
      'A radial-gradient glare positioned from the same normalised coordinates',
    ],
    suggestedTiming: 'Tracking: stiffness 150–300 with damping 15–25. Return: a slightly softer spring (or 300–500 ms ease-out) feels natural.',
    suggestedEasing: 'Springs, so the card can be retargeted as the pointer moves; ease-out when using CSS transitions only.',
    performance: [
      'Transforms and opacity are compositor-friendly; avoid animating box-shadow blur on large elements every frame if the card is big.',
      'Use will-change: transform on the card only while it is being tilted.',
      'Avoid reading layout on every move: cache the wrapper rectangle or read it once per frame.',
    ],
    accessibility: [
      'The effect is decorative; the card must work the same without it, including keyboard focus and activation if it is a link or button.',
      'Respect prefers-reduced-motion by keeping the card flat (optionally keep a static highlight).',
      'Do not tilt text-heavy cards so far that text becomes hard to read; keep angles below roughly 15°.',
      'Touch devices have no hover: disable the effect or drive it from device orientation only with explicit permission.',
    ],
    compatibility: ['CSS 3D transforms and perspective() are supported in all current browsers. backdrop and mask effects are not required.'],
  },
  bestPractices: {
    whenToUse: ['A single hero element that benefits from a physical feel', 'Showcase pages and visual product presentations'],
    whenNotToUse: ['Lists or grids of many text-heavy cards', 'Dense dashboards', 'Cards that are mostly text or contain small controls — rotation makes aiming harder'],
    recommendedBehavior: ['Keep tilt between 8° and 15°', 'Pair with a subtle scale (1.02–1.05) and a shifting shadow', 'Return smoothly rather than snapping', 'Use a perspective of 800–1200 px for natural depth'],
    commonMistakes: ['Computing the pointer position on the rotated element, which makes the tilt jitter', 'Very small perspective values that distort the card strongly', 'Glare that washes out the content', 'overflow: hidden on the card, which flattens the layers that should float above it', 'Applying the effect to every card on a page'],
    mobile: ['Use @media (hover: hover) and (pointer: fine) to enable the effect only for precise pointers.'],
    reducedMotion: 'Keep the card flat; optionally keep a static highlight or a slight shadow change on hover.',
  },
  useCases: [
    { context: 'Fintech landing page', example: 'A payment card visual that tilts toward the pointer.' },
    { context: 'Collectibles', example: 'A trading card with a moving holographic glare.' },
    { context: 'Portfolio', example: 'A project cover that tips toward the cursor.' },
  ],
  interpretationNote:
    '“Tilt card” is a common industry name (popularised by small libraries and many landing pages), not a standard term. It is interpreted as position-based tilt: rotation depends on where the pointer is on the card, not how fast it moves.',
  references: [
    { title: 'perspective()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/transform-function/perspective', source: 'MDN' },
    { title: 'transform-style', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/transform-style', source: 'MDN' },
    { title: 'Using CSS transforms', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transforms/Using_CSS_transforms', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function springText(config: TiltCardConfig) {
  if (config.returnMode === 'instant') return { stiffness: 900, damping: 62 }
  if (config.returnMode === 'smooth') return { stiffness: config.stiffness, damping: Math.round(2 * Math.sqrt(config.stiffness) * 10) / 10 }
  return { stiffness: config.stiffness, damping: config.damping }
}

function css(config: TiltCardConfig) {
  return `.tilt-area {
  width: 340px;
  height: 214px;
  /* The wrapper does not rotate, so pointer coordinates stay stable. */
}

.tilt-card {
  --rx: 0deg;
  --ry: 0deg;
  --scale: 1;
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 20px;
  transform-style: preserve-3d;
  transform: perspective(${config.perspective}px) rotateX(var(--rx)) rotateY(var(--ry)) scale(var(--scale));
  will-change: transform;
}
/* A script that writes --rx / --ry / --scale on every frame (the TypeScript tab) sets data-spring: a transition on
   top of it would restart on each write and the card would trail behind the spring. */
.tilt-card:not([data-spring]) {
  transition: transform ${config.returnMode === 'instant' ? '0ms' : config.returnMode === 'smooth' ? '450ms cubic-bezier(0.22, 1, 0.36, 1)' : '600ms cubic-bezier(0.34, 1.56, 0.64, 1)'};
}
${config.glare > 0 ? `
.tilt-glare {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgb(255 255 255 / ${Math.round(config.glare * 90) / 100}), transparent 62%);
  transition: opacity 200ms ease-out;
}
.tilt-area:hover .tilt-glare { opacity: 1; }
` : ''}${config.depth ? `
.tilt-card .layer-front { transform: translateZ(34px); }
.tilt-card .layer-mid   { transform: translateZ(18px); }
` : ''}
@media (prefers-reduced-motion: reduce) {
  .tilt-card, .tilt-card:not([data-spring]) { transform: none !important; transition: none; }
}`
}

function implementation(config: TiltCardConfig): ImplementationExample[] {
  const spring = springText(config)
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts',
      explanation: `Framework-free tilt with a small spring (stiffness ${spring.stiffness}, damping ${spring.damping}). The wrapper receives the events so the hit area never rotates. Pair it with the CSS tab.`,
      code: `const area = document.querySelector<HTMLElement>('.tilt-area')!
const card = area.querySelector<HTMLElement>('.tilt-card')!
card.dataset.spring = ''   // the spring moves the card: the CSS transition must stay out of it
${config.glare > 0 ? `const glare = card.querySelector<HTMLElement>('.tilt-glare')!
` : ''}
const MAX_TILT = ${config.maxTilt}      // degrees
const HOVER_SCALE = ${config.hoverScale}
const STIFFNESS = ${spring.stiffness}
const DAMPING = ${spring.damping}

const s = { rx: 0, ry: 0, scale: 1, vx: 0, vy: 0, vs: 0 }
let target = { rx: 0, ry: 0, scale: 1 }
let frame = 0
let last = 0

function setTarget(next: typeof target) {
  target = next
  if (!frame) frame = requestAnimationFrame(tick)
}

function step(value: number, velocity: number, to: number, dt: number) {
  const v = velocity + (-STIFFNESS * (value - to) - DAMPING * velocity) * dt
  return [value + v * dt, v] as const
}

function tick(now: number) {
  const dt = Math.min(0.064, last ? (now - last) / 1000 : 1 / 60)
  last = now
  ;[s.rx, s.vx] = step(s.rx, s.vx, target.rx, dt)
  ;[s.ry, s.vy] = step(s.ry, s.vy, target.ry, dt)
  ;[s.scale, s.vs] = step(s.scale, s.vs, target.scale, dt)
  card.style.setProperty('--rx', s.rx + 'deg')
  card.style.setProperty('--ry', s.ry + 'deg')
  card.style.setProperty('--scale', String(s.scale))
  const settled = Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.vs) < 0.05 &&
    Math.abs(s.rx - target.rx) + Math.abs(s.ry - target.ry) < 0.02
  if (settled) { frame = 0; last = 0 } else frame = requestAnimationFrame(tick)
}

if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  area.addEventListener('pointermove', (event) => {
    const rect = area.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    setTarget({ rx: (0.5 - py) * 2 * MAX_TILT, ry: (px - 0.5) * 2 * MAX_TILT, scale: HOVER_SCALE })${config.glare > 0 ? `
    glare.style.setProperty('--gx', px * 100 + '%')
    glare.style.setProperty('--gy', py * 100 + '%')` : ''}
  })
  area.addEventListener('pointerleave', () => setTarget({ rx: 0, ry: 0, scale: 1 }))
}`,
      notes: ['The CSS tab keeps a plain transition for scripts that only set the variables; the script sets data-spring on the card, which switches that transition off so that the spring alone moves it.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: `Perspective ${config.perspective}px, ${config.returnMode} return${config.glare > 0 ? ', glare layer' : ''}${config.depth ? ', depth layers' : ''}.`,
      code: css(config),
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx',
      dependencies: ['motion'],
      explanation: 'Motion’s useSpring provides the physics; the transform is derived from the springs.',
      code: `import { motion, useMotionTemplate, useSpring } from 'motion/react'
import type { PointerEvent, ReactNode } from 'react'

const SPRING = { stiffness: ${spring.stiffness}, damping: ${spring.damping}, mass: 1 }
const MAX_TILT = ${config.maxTilt}

export function TiltCard({ children }: { children: ReactNode }) {
  const rx = useSpring(0, SPRING)
  const ry = useSpring(0, SPRING)
  const scale = useSpring(1, SPRING)
  const transform = useMotionTemplate\`perspective(${config.perspective}px) rotateX(\${rx}deg) rotateY(\${ry}deg) scale(\${scale})\`

  function onMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    rx.set((0.5 - py) * 2 * MAX_TILT)
    ry.set((px - 0.5) * 2 * MAX_TILT)
    scale.set(${config.hoverScale})
  }

  function onLeave() {
    rx.set(0)
    ry.set(0)
    scale.set(1)
  }

  return (
    <div onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div style={{ transform, transformStyle: 'preserve-3d' }}>{children}</motion.div>
    </div>
  )
}`,
    },
  ]
}

function prompt(config: TiltCardConfig) {
  const spring = springText(config)
  return `Implement a 3D tilt card.

Wrap the card in a non-rotating element that receives the pointer events. On pointer move, normalise the pointer position to the wrapper (0–1 on both axes) and map it to rotateX = (0.5 − y) × 2 × ${config.maxTilt}° and rotateY = (x − 0.5) × 2 × ${config.maxTilt}°, so the edge under the pointer tips away. Apply transform: perspective(${config.perspective}px) rotateX() rotateY() scale(${config.hoverScale}) to the card, with transform-style: preserve-3d. Shift the box-shadow opposite to the tilt so the card appears to lift.
${config.glare > 0 ? `Add a light reflection: a radial-gradient overlay (white at ${Math.round(config.glare * 90)}% alpha fading to transparent at 62%) centred on the pointer position, shown only while hovering.` : 'No glare layer.'}${config.depth ? '\nGive inner layers (title, chip, number) different translateZ values (about 18–34 px) so they float at different depths.' : ''}

Motion: drive rotation and scale with a spring (stiffness ${spring.stiffness}, damping ${spring.damping}, mass 1) so the card can be retargeted continuously. Return behaviour: ${config.returnMode === 'spring' ? 'a spring returns the card to rest with a slight overshoot when the pointer leaves' : config.returnMode === 'smooth' ? 'a critically damped spring returns the card to rest without overshoot' : 'the card snaps to rest immediately when the pointer leaves'}.

Requirements:
- Animate only transform, box-shadow and opacity; run the animation loop only while the card is moving.
- Enable only for (hover: hover) and (pointer: fine); keep the card flat with prefers-reduced-motion: reduce.
- Keep keyboard focus and activation working normally if the card is interactive; keep tilt below about 15° so content remains legible.`
}

export { documentation, implementation, prompt, css }

void ({ documentation, implementation, prompt, css } satisfies DocsModule<TiltCardConfig>)
