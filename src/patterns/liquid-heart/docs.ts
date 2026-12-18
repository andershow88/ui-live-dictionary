import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { LiquidHeartConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A liquid heart is a like or favourite button in which the heart icon fills with a wavy liquid, the button squashes and springs back under the press, a few particles burst outward and the counter increments. Unliking drains the heart again.',
    howItWorks:
      'The heart outline is an SVG path that is also used as a clipPath. Inside the clip, a path with a sine-shaped top edge is translated upward as the fill progresses and shifted horizontally every frame to make the surface travel; a second, lighter wave moves at a different speed for depth. The wave amplitude shrinks as the heart fills so the top edge flattens out when full. The button itself is scaled by a spring (flatter and wider while pressed, taller on release), and the particles are one-shot Web Animations on pre-rendered dots. The like state is a normal toggle button with aria-pressed.',
    trigger: 'Click, tap or Space / Enter on the like button.',
    whyUseful:
      'Liking is one of the most frequent actions in social and content products. A tactile, rewarding response makes it feel good and confirms the action unambiguously, while the drain on unlike keeps the control symmetrical and reversible.',
    userExperience: 'The heart bounces, fills from the bottom with a gently sloshing liquid, sparks a small burst and the count rolls to the next number.',
    commonlyUsed: ['Social feeds and comment threads', 'Favourite or wishlist buttons in shops', 'Music and media apps (“liked songs”)', 'Content-reader apps'],
  },
  technical: {
    animationProperties: ['SVG transform (translate, scale) on the wave', 'transform: scale() with spring physics on the button', 'transform and opacity for particles'],
    implementationTechniques: [
      'SVG <clipPath> using the heart path',
      'A sine-wave path drawn wider than the clip and translated by one period for seamless horizontal travel',
      'Amplitude decreasing with fill level',
      'Spring-driven squash and stretch',
      'Element.animate() for the burst; counter roll via a short translateY + opacity animation',
    ],
    suggestedTiming: 'Fill 600–1200 ms, drain 40–50 % of the fill time, particles about 600 ms, count roll about 280 ms.',
    suggestedEasing: 'Ease-in-out for the fill level; ease-out for particles; spring (stiffness ≈ 500, damping ≈ 13) for the press and release.',
    performance: [
      'Only one small SVG is repainted per frame, and only while the fill is moving.',
      'Particles are pre-rendered and animated with transform and opacity.',
      'Stop the frame loop as soon as the fill reaches its target.',
    ],
    accessibility: [
      'Use a real <button> with aria-pressed (or aria-label that changes between “Like” and “Unlike”, but not both) and a visible focus ring.',
      'Expose the count to assistive technology in text, for example “Like, 1,249 likes”, and avoid announcing every animation frame.',
      'With prefers-reduced-motion: reduce, change the heart to its filled state immediately and skip the wave, squash and particles.',
    ],
  },
  bestPractices: {
    whenToUse: ['Frequent, low-stakes positive actions', 'Consumer products with a playful tone', 'Where the action is reversible'],
    whenNotToUse: ['Serious or professional contexts (approvals, compliance)', 'Long lists where many hearts may animate at once', 'Where the like carries heavy consequences'],
    recommendedBehavior: ['Make the state change legible even without the animation', 'Keep the whole effect within about a second', 'Make unlike quicker and quieter than like'],
    commonMistakes: ['Animating the count before the request succeeds without a rollback path', 'Letting particles overflow clipped containers', 'Sloshing so strongly that the heart shape is no longer recognisable', 'Losing the filled state after re-render'],
    mobile: ['Keep the touch target at least 44 × 44 px and let particles extend outside the visible icon.', 'Combine with light haptic feedback on supported platforms.'],
    reducedMotion: 'Swap outline and filled heart without animation and update the count immediately.',
  },
  useCases: [
    { context: 'Social feed', example: 'Liking a post under a short text update.' },
    { context: 'E-commerce', example: 'Adding a product to a wishlist.' },
    { context: 'Media', example: 'Favouriting a track or an article.' },
  ],
  interpretationNote:
    '“Liquid heart” is not an established term. It is interpreted here as a like button whose heart icon fills like a vessel with a wavy liquid surface, combined with squash-and-stretch, a particle burst and a counter update.',
  references: [
    { title: '<clipPath> element', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/clipPath', source: 'MDN' },
    { title: 'SVG path d attribute', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/d', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'aria-pressed', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

const HEART = 'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'

function implementation(config: LiquidHeartConfig) {
  const { fillDuration, waveHeight, particles, squash, color } = config
  const drain = Math.max(200, Math.round(fillDuration * 0.45))
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: 'A self-contained like button: SVG clipPath, a travelling wave updated per frame while filling, and a particle burst with WAAPI.',
      code: `import { useEffect, useId, useRef, useState } from 'react'

const HEART = '${HEART}'
const PERIOD = 12

// Liquid body with a sine surface of amplitude \`amp\`, shifted by \`shift\` units, closed downwards.
function wavePath(amp: number, shift: number) {
  let d = ''
  for (let x = 0; x <= 24; x += 0.5) d += \`\${d ? ' L' : 'M'} \${x} \${(amp * Math.sin(((x + shift) / PERIOD) * Math.PI * 2)).toFixed(3)}\`
  return \`\${d} L 24 30 L 0 30 Z\`
}

const FILL_MS = ${fillDuration}
const DRAIN_MS = ${drain}
const WAVE_HEIGHT = ${waveHeight}
const PARTICLES = ${particles}
const COLOR = '${color}'
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export function LikeButton({ initialCount }: { initialCount: number }) {
  const clipId = useId().replace(/:/g, '')
  const [liked, setLiked] = useState(false)
  const [count, setCount] = useState(initialCount)
  const liquid = useRef<SVGGElement>(null)
  const surface = useRef<SVGPathElement>(null)
  const dots = useRef<Array<HTMLSpanElement | null>>([])
  const t = useRef(0)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t.current = liked ? 1 : 0; draw(0); return }
    let last = performance.now(), phase = 0, frame = 0
    const step = (now: number) => {
      const dt = now - last; last = now; phase += dt * 0.012
      t.current = Math.min(1, Math.max(0, t.current + (liked ? dt / FILL_MS : -dt / DRAIN_MS)))
      draw(phase)
      if (liked ? t.current < 1 : t.current > 0) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [liked])

  function draw(phase: number) {
    const e = easeInOut(t.current)
    const y = 23.5 - 21.5 * e
    const amp = WAVE_HEIGHT * (1 - e * 0.92)
    liquid.current?.setAttribute('transform', \`translate(0 \${y})\`)
    surface.current?.setAttribute('d', wavePath(amp, phase))
  }

  function burst() {
    for (let i = 0; i < PARTICLES; i++) {
      const angle = (i / PARTICLES) * Math.PI * 2 - Math.PI / 2
      const r = i % 2 ? 40 : 30
      dots.current[i]?.animate(
        [
          { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
          { transform: \`translate(calc(-50% + \${Math.cos(angle) * r}px), calc(-50% + \${Math.sin(angle) * r}px)) scale(0.8)\`, opacity: 0 },
        ],
        { duration: 620, delay: 110, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'backwards' },
      )
    }
  }

  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={\`Like, \${count.toLocaleString('en-US')} likes\`}
      className="like"
      onClick={() => { const next = !liked; setLiked(next); setCount((c) => c + (next ? 1 : -1)); if (next) burst() }}
    >
      <span className="like-icon">
        {Array.from({ length: PARTICLES }, (_, i) => (
          <span key={i} ref={(el) => void (dots.current[i] = el)} className="like-dot" aria-hidden />
        ))}
        <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden>
          <defs><clipPath id={clipId}><path d={HEART} /></clipPath></defs>
          <g clipPath={\`url(#\${clipId})\`}>
            <g ref={liquid}><path ref={surface} fill={COLOR} /></g>
          </g>
          <path d={HEART} fill="none" stroke={liked ? COLOR : '#737373'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span>{count.toLocaleString('en-US')}</span>
    </button>
  )
}`,
      notes: [
        `The live demo also scales the button with a spring (squash ${squash}); in production you can use Motion's useSpring or a CSS transform transition for the press state.`,
        'CSS needed: .like-icon { position: relative } and .like-dot { position: absolute; top: 50%; left: 50%; width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: 0 }.',
      ],
    },
    {
      id: 'css',
      label: 'CSS + SVG',
      language: 'css' as const,
      explanation: 'A CSS-only fill using the same clipPath: the liquid group transitions upward when the button is aria-pressed, and a nested group slides the wave sideways. Fixed shape, no amplitude decay.',
      code: `/* Markup: <svg viewBox="0 0 24 24"><defs><clipPath id="heart"><path d="${HEART}"/></clipPath></defs>
   <g clip-path="url(#heart)"><g class="liquid"><g class="slosh"><path d="…wave path…" fill="${color}"/></g></g></g>
   <path d="${HEART}" fill="none" stroke="currentColor" stroke-width="1.8"/></svg> */

.liquid { transform: translateY(23.5px); transition: transform ${drain}ms ease-in; }
.like[aria-pressed="true"] .liquid { transform: translateY(2px); transition-duration: ${fillDuration}ms; transition-timing-function: cubic-bezier(0.45, 0, 0.25, 1); }

/* The wave travels horizontally by exactly one period (12 units) per cycle. */
.slosh { animation: slosh 1.2s linear infinite; }
@keyframes slosh { to { transform: translateX(-12px); } }

.like[aria-pressed="true"] .like-icon { animation: like-pop 420ms cubic-bezier(0.22, 1, 0.36, 1); }
@keyframes like-pop {
  0%   { transform: scale(${(1 + squash).toFixed(2)}, ${(1 - squash).toFixed(2)}); }
  45%  { transform: scale(${(1 - squash * 0.6).toFixed(2)}, ${(1 + squash * 1.1).toFixed(2)}); }
  100% { transform: scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  .liquid { transition: none; }
  .slosh, .like[aria-pressed="true"] .like-icon { animation: none; }
}`,
      notes: ['The infinite slosh animation continues while the heart is liked; in production, stop it after the fill completes (for example with animationend) to avoid a permanent animation.'],
    },
  ]
}

function prompt(config: LiquidHeartConfig) {
  return `Implement a "liquid heart" like button for a social post.

Visuals: an SVG heart outline (24 × 24 viewBox). While liked, the heart is filled with a liquid in ${config.color}: draw a sine-wave path wider than the heart, clip it with the heart path (<clipPath>), and translate it upward as the fill level rises from empty to full over ${config.fillDuration} ms with ease-in-out. Make the surface travel horizontally by shifting the wave by one period per cycle, use a wave height of ${config.waveHeight} SVG units that decays towards zero as the heart fills, and add a second, lighter wave behind it moving at a different speed. Unliking drains the heart in about ${Math.max(200, Math.round(config.fillDuration * 0.45))} ms. The outline colour changes to the liquid colour when liked.

Motion: on press, squash the button (scaleX ${(1 + config.squash).toFixed(2)}, scaleY ${(1 - config.squash).toFixed(2)}) with a spring; on release let it spring back with a small overshoot (stiffness ≈ 520, damping ≈ 13). On like, burst ${config.particles} small dots radiating outwards from the heart over about 620 ms (transform and opacity, Element.animate), and roll the counter to the new value with a short translateY and opacity animation.

Requirements:
- A real <button> with aria-pressed, a visible focus ring and an accessible name that includes the like count.
- Run the frame loop only while the liquid is moving; never loop while idle.
- Keep the like state and count consistent when toggled quickly (animations must retarget, not restart).
- Respect prefers-reduced-motion: switch to the filled heart instantly, no wave, squash or particles.
- Keep the whole interaction under about one second.

It should feel organic, satisfying and playful while remaining legible as a standard like control.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<LiquidHeartConfig>)
