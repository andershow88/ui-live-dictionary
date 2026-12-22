import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import { revealStyle } from './masks'
import type { MaskRevealConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A mask reveal makes content appear by uncovering it through a moving clipping region or mask instead of fading it in. Common shapes are horizontal and vertical wipes, circles, diagonal sweeps and per-line text reveals.',
    howItWorks:
      'The element is always laid out at its final size; only the visible region changes. With a hard edge, clip-path (inset(), circle(), polygon()) defines the visible region and is animated from empty to full. With a soft edge, a mask-image gradient whose transition band moves across the element feathers the border. For the text reveal, every line sits in its own overflow-hidden wrapper and translates upward into view, one line after another.',
    trigger: 'Content enters: page load, scroll into view, a click or a route change.',
    whyUseful:
      'A mask gives the reveal a direction and a geometry, which directs attention and suggests where content comes from. Unlike opacity, nothing is semi-transparent, so the revealed part is immediately sharp and readable.',
    userExperience:
      'Content is drawn in like a curtain opening or a spotlight growing. Headlines appear as if the lines were rising from behind a ledge.',
    commonlyUsed: ['Hero sections and feature banners', 'Image and card reveals on scroll', 'Headline animations', 'Transitions between views'],
  },
  technical: {
    animationProperties: ['clip-path: inset() | circle() | polygon()', 'mask-image: linear-gradient() | radial-gradient()', 'transform: translateY() for text lines'],
    implementationTechniques: [
      'clip-path shapes for hard edges; the shape function must keep the same number of vertices so it can interpolate.',
      'mask-image gradients with an animated stop position for soft edges.',
      'Per-line wrappers with overflow: hidden and a translateY on the inner element for text reveals, with a delay per line.',
      'Element.animate() or CSS transitions between two clip-path values for simple cases; a time-based function when the reveal must be scrubbed.',
    ],
    suggestedTiming: '500–1000 ms for a banner or image; 600–800 ms per text line with 80–150 ms between lines.',
    suggestedEasing: 'A strong ease-out (for example cubic-bezier(0.22, 1, 0.36, 1)) so most of the area is visible early and the end settles softly.',
    performance: [
      'Animating clip-path does not affect layout but causes repaints of the clipped content; large, complex subtrees repaint more slowly.',
      'mask-image gradients are more expensive to repaint than clip-path; prefer clip-path unless a soft edge matters.',
      'Use will-change sparingly and only while the reveal is running.',
    ],
    accessibility: [
      'Clipped content is still in the accessibility tree and reachable by keyboard; do not use masks to hide content that should not be available.',
      'Do not delay essential information with long, sequential reveals.',
      'Respect prefers-reduced-motion: show the content immediately or with a short fade.',
    ],
    compatibility: [
      'clip-path with basic shapes is widely supported. Unprefixed mask-image is supported in current browsers; include -webkit-mask-image where older versions of WebKit-based browsers must be supported.',
    ],
  },
  bestPractices: {
    whenToUse: ['Introducing a prominent piece of content such as a hero or a feature image', 'Headlines that should arrive with a sense of craft', 'When the reveal direction can echo the layout or the trigger'],
    whenNotToUse: ['Dense content that users want to scan immediately', 'Repeated reveals on every list item', 'Anything users must read before the reveal can finish'],
    recommendedBehavior: ['Use a consistent reveal direction across a page', 'Choose a shape that fits the content: wipes for panels, circles for avatars and media', 'Keep the total duration under one second for panels', 'Trigger once, not on every scroll'],
    commonMistakes: ['Animating between shapes with different vertex counts, which makes clip-path jump', 'Revealing text only with opacity so letters are never cleanly cut', 'Chaining many delayed reveals so content takes seconds to appear', 'Forgetting that the layout box remains: the area is reserved even when invisible'],
    mobile: ['Prefer short reveals and avoid soft mask gradients on very large elements, which can be costly on lower-end devices.'],
    reducedMotion: 'Show the content immediately (or with a very short opacity fade). This demonstration shows the final state at once when reduced motion is requested.',
  },
  useCases: [
    { context: 'Product marketing', example: 'A feature banner wipes in from the left when it enters the viewport.' },
    { context: 'Editorial design', example: 'Headlines rise line by line out of their masks.' },
    { context: 'Media', example: 'An image grows from a circle at the point the user tapped.' },
  ],
  interpretationNote:
    '“Reveal with masks” is a descriptive phrase. In CSS terms the techniques are clipping (clip-path) and masking (mask-image); in design tools the result is often called a wipe or reveal. This entry covers both: clip-path shapes and mask gradients, plus the line-by-line text variant.',
  references: [
    { title: 'clip-path', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path', source: 'MDN' },
    { title: 'mask-image', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/mask-image', source: 'MDN' },
    { title: 'CSS Masking Module Level 1', url: 'https://www.w3.org/TR/css-masking-1/', source: 'W3C' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

const js = (style: object) =>
  Object.entries(style)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join(', ')

const css = (style: object) =>
  Object.entries(style)
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`).replace(/^webkit/, '-webkit')}: ${v};`)
    .join(' ')

function hiddenAndShown(config: MaskRevealConfig) {
  if (config.type === 'text') return null
  const from = revealStyle(config.type, config.direction, config.edge, 0.0001)
  return { from: css(from), prop: config.edge === 'soft' ? 'mask-image' : 'clip-path' }
}

function implementation(config: MaskRevealConfig): ImplementationExample[] {
  const { type, direction, duration, easing, edge, lineStagger } = config
  if (type === 'text') {
    return [
      {
        id: 'css',
        label: 'CSS',
        language: 'css',
        explanation: 'Each line is wrapped in an overflow-hidden element; the inner element rises into view. The delay per line produces the cascade.',
        code: `.line { display: block; overflow: hidden; padding-bottom: 0.1em; }

.line > span {
  display: block;
  transform: translateY(110%);
  animation: rise ${duration}ms ${easing} forwards;
  animation-delay: calc(var(--i) * ${lineStagger}ms);
}

@keyframes rise { to { transform: translateY(0); } }

@media (prefers-reduced-motion: reduce) {
  .line > span { animation: none; transform: none; }
}`,
      },
      {
        id: 'html',
        label: 'HTML',
        language: 'html',
        explanation: 'The heading keeps its real text; wrapper spans only add the masks.',
        code: `<h1>
  <span class="line"><span style="--i: 0">Faster builds,</span></span>
  <span class="line"><span style="--i: 1">fewer surprises,</span></span>
  <span class="line"><span style="--i: 2">every release.</span></span>
</h1>`,
      },
    ]
  }
  const shapes = hiddenAndShown(config)!
  const reverse = direction === 'reverse'
  // The end of the hard-edge reveal: the same shape as the demo, for the direction that is chosen.
  const hardEnd = type === 'circular' ? (reverse ? 'circle(142% at 0% 0%)' : 'circle(72% at 50% 50%)') : type === 'diagonal' ? (reverse ? 'polygon(100% 100%, -100% 100%, 100% -100%)' : 'polygon(0% 0%, 200% 0%, 0% 200%)') : 'inset(0)'
  const end = `clip-path: ${hardEnd};`
  // The soft edge: the gradient of the chosen shape, its band moved by the registered --reveal.
  const band = '#000 calc(var(--reveal) - var(--feather)), transparent var(--reveal)'
  const gradient =
    type === 'circular'
      ? `radial-gradient(circle farthest-corner at ${reverse ? '0% 0%' : '50% 50%'}, ${band})`
      : `linear-gradient(${type === 'vertical' ? (reverse ? 'to top' : 'to bottom') : type === 'diagonal' ? (reverse ? '315deg' : '135deg') : reverse ? 'to left' : 'to right'}, ${band})`
  return [
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation:
        edge === 'hard'
          ? 'A CSS transition between two clip-path values of the same shape function.'
          : 'The soft edge animates the stop positions of a gradient mask. Registered custom properties let the browser interpolate them.',
      code:
        edge === 'hard'
          ? `.reveal {
  ${shapes.from}
  transition: clip-path ${duration}ms ${easing};
}
.reveal.is-visible {
  ${end}
}

@media (prefers-reduced-motion: reduce) {
  .reveal { clip-path: none; transition: none; }
}`
          : `@property --reveal { syntax: '<percentage>'; inherits: false; initial-value: 0%; }

.reveal {
  --reveal: 0%;
  --feather: 18%;
  mask-image: ${gradient};
  -webkit-mask-image: ${gradient};
  transition: --reveal ${duration}ms ${easing};
}
.reveal.is-visible { --reveal: 118%; }

@media (prefers-reduced-motion: reduce) {
  .reveal { mask-image: none; transition: none; }
}`,
    },
    {
      id: 'waapi',
      label: 'Web Animations API',
      language: 'ts',
      explanation: edge === 'hard' ? 'Plays the reveal once, for example when the element enters the viewport.' : 'Animates the registered custom property from the CSS tab; gradients themselves cannot be interpolated.',
      code:
        edge === 'hard'
          ? `const element = document.querySelector<HTMLElement>('.reveal')!

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  element.animate(
    [
      { ${js(revealStyle(type, direction, edge, 0.0001))} },
      { clipPath: ${JSON.stringify(hardEnd)} },
    ],
    { duration: ${duration}, easing: '${easing}', fill: 'both' },
  )
}`
          : `// Requires the @property --reveal registration from the CSS tab.
const element = document.querySelector<HTMLElement>('.reveal')!

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  element.animate(
    [{ '--reveal': '0%' }, { '--reveal': '118%' }],
    { duration: ${duration}, easing: '${easing}', fill: 'both' },
  )
}`,
      notes: ['Keyframes must keep the same shape function and number of points to interpolate; convert CSS property names to camelCase (clip-path becomes clipPath).'],
    },
  ]
}

function prompt(config: MaskRevealConfig) {
  const { type, direction, duration, easing, edge, lineStagger } = config
  const describe =
    type === 'text'
      ? `Reveal a multi-line headline line by line. Wrap every line in an element with overflow: hidden and translate an inner element from translateY(110%) to 0 over ${duration} ms with the easing ${easing}; start each following line ${lineStagger} ms after the previous one.`
      : `Reveal a feature banner through a ${type} ${edge === 'soft' ? 'mask' : 'clipping region'}${direction === 'reverse' ? ', starting from the opposite side (or the top-left corner for the circle)' : ''}. ${
          edge === 'soft'
            ? 'Use a mask-image gradient (linear-gradient or radial-gradient) with an animated stop position and a feathered transition band of about 18%.'
            : `Animate clip-path (${type === 'horizontal' || type === 'vertical' ? 'inset()' : type === 'circular' ? 'circle()' : 'polygon()'}) from empty to the full element.`
        } The animation takes ${duration} ms with the easing ${easing}.`
  return `Implement a mask reveal animation (content appearing through an animated mask or clipping region).

${describe}

Requirements:
- The element is laid out at its final size from the start; only the visible region changes.
- Trigger once when the element enters the viewport or on user action; do not repeat on every scroll.
- Content stays in the accessibility tree and keyboard order the entire time.
- Respect prefers-reduced-motion: show the content immediately.
- Keep animated shapes interpolable (same function, same number of points), prefer clip-path over mask-image where a soft edge is not needed, and remove will-change when finished.

The result should feel crisp and deliberate and fit the visual style of the existing interface.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<MaskRevealConfig>)
