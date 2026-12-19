import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { PointerSpotlightConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A pointer spotlight is a soft radial highlight that follows the pointer across a surface, usually a card or a grid of cards. It makes surfaces feel lit from the cursor position and gives clear hover feedback without moving any content.',
    howItWorks:
      'On pointer move, the pointer position relative to each card is written to two CSS custom properties, --x and --y. A pseudo-element or overlay layer uses a radial-gradient positioned at those coordinates. An optional second layer is masked to a 1 px ring so that only the border glows. Because every card in the grid computes its own relative coordinates, the light bleeds across card edges and appears continuous.',
    trigger: 'Pointer movement over a card or a grid of cards.',
    whyUseful:
      'It communicates interactivity and adds depth to feature grids and dashboards with a purely visual effect — layout, text and hit areas stay untouched.',
    userExperience: 'Surfaces seem to respond to a torch moving across them. The effect is calm, directional and never blocks content.',
    commonlyUsed: ['Feature grids on landing pages', 'Pricing and plan cards', 'Dashboard tiles', 'Command palettes and list surfaces'],
  },
  technical: {
    animationProperties: ['radial-gradient position through custom properties', 'opacity (fade in and out)'],
    implementationTechniques: [
      'CSS custom properties --x and --y updated from a pointermove handler (no React re-render needed)',
      'radial-gradient(<radius> circle at var(--x) var(--y), colour, transparent)',
      'Border glow: the same gradient on a layer with padding: 1px and a mask-composite: exclude mask',
      'Falloff controlled by the colour-stop curve; more stops give a smoother, more natural light',
    ],
    suggestedTiming: 'Position updates are immediate (no easing); fade the light in and out over 200–300 ms.',
    suggestedEasing: 'Linear for position; ease-out for the opacity fade.',
    performance: [
      'Gradients repaint the card layer on every pointer move; keep the number of lit cards modest and the layers small.',
      'Update custom properties directly on the elements (not through state) and throttle to one update per frame if the grid is large.',
      'Avoid blur filters and mix-blend-mode on large areas — they are far more expensive than a gradient.',
    ],
    accessibility: [
      'The effect is decorative; do not use it as the only indication of interactivity or focus.',
      'Keep text contrast sufficient when the light is at full strength (WCAG 1.4.3).',
      'Provide a visible :focus-visible style; keyboard users never see the spotlight.',
      'Disable or fade without movement for prefers-reduced-motion if the effect is animated beyond pointer tracking.',
    ],
    compatibility: [
      'Radial gradients and CSS custom properties are universally supported. The mask-composite property is supported in current evergreen browsers; older WebKit versions need the -webkit-mask-composite: xor syntax.',
    ],
  },
  bestPractices: {
    whenToUse: ['Feature or pricing grids on dark or light marketing pages', 'Dashboard tiles where a hover highlight adds polish', 'Surfaces that are large enough for a 150–300 px light'],
    whenNotToUse: ['Dense tables or forms, where a moving light distracts', 'Touch-only interfaces (no hover position)', 'Text-heavy cards where the gradient could reduce contrast'],
    recommendedBehavior: ['Keep intensity low — the light should be felt, not seen as a spotlight beam', 'Use a soft, multi-stop falloff', 'Fade out when the pointer leaves', 'Light the border slightly stronger than the surface'],
    commonMistakes: ['Computing coordinates against the grid instead of each card, which makes the gradient jump between cards', 'High-saturation colours that reduce text contrast', 'Re-rendering a framework component on every pointer move'],
    mobile: ['Touch devices have no hover position. Hide the layer with @media (hover: hover) and (pointer: fine) or leave the cards static.'],
    reducedMotion: 'The moving light is replaced by a static highlight: the card under the pointer gets an accent border and a muted background that change instantly, with no gradient, no smoothing and no fade. Leaving the grid removes the highlight.',
  },
  useCases: [
    { context: 'Landing page', example: 'A six-card feature grid where the light flows between cards.' },
    { context: 'Pricing', example: 'A plan card whose border glows under the pointer.' },
    { context: 'Dashboard', example: 'Metric tiles that respond to the pointer before they are clicked.' },
  ],
  interpretationNote:
    '“Cursor spotlight” is an informal name. It is interpreted as a pointer-following radial highlight within a component, the technique popularised by feature grids in developer-tool websites. It is a lighting effect, not a focus or search “spotlight”.',
  references: [
    { title: 'radial-gradient()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/radial-gradient', source: 'MDN' },
    { title: 'Using CSS custom properties', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties', source: 'MDN' },
    { title: 'mask-composite', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/mask-composite', source: 'MDN' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
  ],
}

const STOPS: Record<string, Array<[number, number]>> = {
  soft: [[0, 1], [20, 0.82], [40, 0.52], [60, 0.24], [80, 0.07], [100, 0]],
  linear: [[0, 1], [100, 0]],
  sharp: [[0, 1], [62, 0.88], [70, 0.2], [76, 0]],
}

function gradient(config: PointerSpotlightConfig, strength: number, radius: number) {
  const light = `color-mix(in srgb, ${config.color} ${100 - config.brightness}%, white)`
  const stops = (STOPS[config.falloff] ?? STOPS.soft)
    .map(([position, factor]) => `color-mix(in srgb, ${light} ${Math.round(strength * factor * 1000) / 10}%, transparent) ${position}%`)
    .join(',\n    ')
  return `radial-gradient(${radius}px circle at var(--x, -999px) var(--y, -999px),\n    ${stops})`
}

function css(config: PointerSpotlightConfig) {
  const glow = Math.min(1, config.intensity * 3.2 + 0.25)
  return `.spotlight-card {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: var(--card);
}

/* Surface light */
.spotlight-card::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 300ms ease-out;
  background: ${gradient(config, config.intensity, config.radius)};
}
${config.borderGlow ? `
/* Border glow: the same light, masked to a 1px ring */
.spotlight-card::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 300ms ease-out;
  background: ${gradient(config, glow, Math.round(config.radius * 1.15))};
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
` : ''}
.spotlight-grid:hover .spotlight-card::before${config.borderGlow ? ',\n.spotlight-grid:hover .spotlight-card::after' : ''} {
  opacity: 1;
}

/* Keep content above the light layers */
.spotlight-card > * { position: relative; }

@media (hover: none) {
  .spotlight-card::before,
  .spotlight-card::after { display: none; }
}`
}

function implementation(config: PointerSpotlightConfig): ImplementationExample[] {
  return [
    {
      id: 'typescript',
      label: 'TypeScript + CSS',
      language: 'ts',
      explanation: `Writes --x and --y on every card from one listener on the grid, so the ${config.radius} px light continues across card boundaries. Pair it with the CSS tab.`,
      code: `const grid = document.querySelector<HTMLElement>('.spotlight-grid')!
const cards = Array.from(grid.querySelectorAll<HTMLElement>('.spotlight-card'))

let frame = 0
let pointer = { x: 0, y: 0 }

grid.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse') return
  pointer = { x: event.clientX, y: event.clientY }
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    for (const card of cards) {
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--x', \`\${pointer.x - rect.left}px\`)
      card.style.setProperty('--y', \`\${pointer.y - rect.top}px\`)
    }
  })
})`,
      notes: ['The CSS reveals the light on :hover of the grid, so no state is needed in JavaScript.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: `Radial gradient with a ${config.falloff} falloff, intensity ${config.intensity}, brightness ${config.brightness} %, colour ${config.color}${config.borderGlow ? ', plus a masked border glow' : ''}.`,
      code: css(config),
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A grid component that updates custom properties directly on the DOM instead of through state.',
      code: `import { useRef } from 'react'
import type { PointerEvent, ReactNode } from 'react'

export function SpotlightGrid({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    for (const card of ref.current!.querySelectorAll<HTMLElement>('.spotlight-card')) {
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--x', \`\${event.clientX - rect.left}px\`)
      card.style.setProperty('--y', \`\${event.clientY - rect.top}px\`)
    }
  }

  return (
    <div ref={ref} className="spotlight-grid" onPointerMove={onPointerMove}>
      {children}
    </div>
  )
}`,
    },
  ]
}

function prompt(config: PointerSpotlightConfig) {
  return `Implement a pointer spotlight effect on a grid of feature cards.

Behaviour: while the pointer is over the grid, a soft radial highlight is centred on the pointer position inside every card. Write the pointer position relative to each card into the CSS custom properties --x and --y from a single pointermove listener on the grid (at most once per animation frame), so the light continues across card edges.

Light: radius ${config.radius} px, colour ${config.color} with ${config.brightness}% white mixed in, surface intensity ${config.intensity} (peak alpha), falloff "${config.falloff}" implemented with a multi-stop radial-gradient${config.falloff === 'soft' ? ' (about six stops for a smooth fall-off)' : ''}. ${config.borderGlow ? 'Add a border glow: the same gradient on an ::after layer with padding: 1px and a mask-composite: exclude mask, at a higher alpha, so only the 1 px border is lit.' : 'No border glow.'}
Fade the light in and out over 300 ms when the pointer enters or leaves the grid.

Requirements:
- The effect is decorative: no layout shifts, content stays above the light layers, hit areas unchanged.
- Update custom properties directly on the elements; do not re-render components on pointer move.
- Only enable it for devices with hover and a fine pointer ((hover: hover) and (pointer: fine)).
- Keep text contrast above WCAG AA at peak intensity and keep :focus-visible styles for keyboard users.`
}

export { documentation, implementation, prompt, css }

void ({ documentation, implementation, prompt, css } satisfies DocsModule<PointerSpotlightConfig>)
