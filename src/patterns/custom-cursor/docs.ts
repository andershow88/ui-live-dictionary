import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { CustomCursorConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A custom cursor replaces or accompanies the system pointer with an element drawn by the page. It follows the pointer, usually with a little lag, and changes shape or shows a label depending on what is underneath — links, media, or buttons that attract it magnetically.',
    howItWorks:
      'The native cursor is hidden inside a defined area with cursor: none. A pointer-events: none element is positioned inside that area with transform. A pointermove handler records the pointer position; a spring animates the follower towards it. Elements opt in through data attributes (for example data-cursor="media" and a label); when the pointer is over one, the follower’s target size, shape and position change. For magnetic targets the follower’s position is pulled toward the element’s centre and takes its size. Pressing shrinks the follower.',
    trigger: 'Pointer movement, pointer entering interactive elements, and pointer press.',
    whyUseful:
      'It gives a brand-specific feel and communicates what an element will do (“Play”, “View”, “Drag”) before the click. It is most at home on portfolio, editorial and media sites.',
    userExperience: 'The pointer feels weighted and responsive; interactive regions announce themselves as the cursor morphs.',
    commonlyUsed: ['Portfolio and agency sites', 'Media galleries and video players', 'Sliders with a “Drag” cursor', 'Editorial and campaign pages'],
  },
  technical: {
    animationProperties: ['transform: translate3d()', 'width / height of the follower (or transform: scale())', 'opacity', 'border-radius'],
    implementationTechniques: [
      'cursor: none on the interaction area only — never on the whole page',
      'A pointer-events: none follower positioned with translate3d, driven by a spring or lerp in requestAnimationFrame',
      'Context detection with event.target.closest("[data-cursor]") and data attributes',
      'Magnetic targets: interpolate between the pointer and the target’s centre and adopt the target’s bounding box',
      'A small dot at the exact pointer position next to a lagging ring keeps precise aiming possible',
    ],
    suggestedTiming: `Position spring: stiffness 200–400, damping 20–30. Shape changes: 150–250 ms or a stiffer spring.`,
    suggestedEasing: 'Springs for position and size so every change can be retargeted mid-flight.',
    performance: [
      'Animate transform and opacity only; resize with scale() when you do not need a crisp border.',
      'Run the animation loop only while the follower is moving.',
      'Do not read layout on every frame; read the target’s rect on pointer move or when the context changes.',
    ],
    accessibility: [
      'Never hide the native cursor outside a limited area, and never rely on the custom cursor to convey information that keyboard users also need.',
      'The follower is decorative: aria-hidden and pointer-events: none.',
      'Keep a visible :focus-visible style for keyboard users — a custom cursor has no equivalent for focus.',
      'Do not make the pointer so laggy that aiming at small targets becomes hard (see WCAG 2.5.8 Target Size for minimum target sizes).',
      'Disable the effect for touch and coarse pointers and respect prefers-reduced-motion by removing the lag.',
    ],
  },
  bestPractices: {
    whenToUse: ['Expressive, brand-driven sites with large media', 'Areas where a label like “Play” or “Drag” clarifies the action', 'Desktop-first showcase pages'],
    whenNotToUse: ['Productivity software, forms and data-heavy interfaces', 'Touch-first products', 'Anywhere precision matters (text editing, tables, maps)'],
    recommendedBehavior: ['Keep a small exact dot or the native cursor visible for precision', 'Limit morph states to three or four', 'Make labels short verbs', 'Always restore the native cursor on text inputs'],
    commonMistakes: ['Hiding the system cursor globally', 'High lag that makes the cursor feel detached', 'Cursor states that depend on CSS :hover alone and miss fast pointer movement', 'Forgetting to hide the follower when the pointer leaves the window or the area'],
    mobile: ['Touch devices have no pointer; skip the effect with @media (hover: hover) and (pointer: fine).'],
    reducedMotion: 'Remove the spring lag (follow the pointer exactly) and shorten or drop shape transitions.',
  },
  useCases: [
    { context: 'Portfolio', example: 'A cursor that becomes a “View” circle over project thumbnails.' },
    { context: 'Video gallery', example: 'A “Play” label over a showreel.' },
    { context: 'Carousel', example: 'A “Drag” cursor over a horizontally scrolling slider.' },
  ],
  interpretationNote:
    '“Custom cursor” covers two things: replacing the pointer image with the CSS cursor property, and building a DOM follower that reacts to context. This pattern demonstrates the second, scoped to the preview area.',
  references: [
    { title: 'cursor', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/cursor', source: 'MDN' },
    { title: 'pointer-events', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/pointer-events', source: 'MDN' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Element.closest()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/closest', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.5.8: Target Size (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', source: 'W3C' },
  ],
}

function css(config: CustomCursorConfig) {
  return `/* Hide the native cursor only inside the area that owns the custom cursor, and only where the script that
   draws the follower runs (a fine pointer, no reduced-motion preference). Everywhere else the native cursor stays. */
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .cursor-area,
  .cursor-area * {
    cursor: none;
  }
}

.cursor {
  position: absolute;
  top: 0;
  left: 0;
  width: ${config.cursorSize}px;
  height: ${config.cursorSize}px;
  border: 1.5px solid currentColor;
  border-radius: 999px;
  opacity: 0;                 /* shown by the script on the first pointer move */
  pointer-events: none;
  will-change: transform;
  transition: opacity 200ms, background-color 200ms, border-radius 200ms;
}

.cursor[data-kind='link']  { background: color-mix(in oklch, var(--accent) 15%, transparent); border-color: var(--accent); }
.cursor[data-kind='media'] { background: currentColor; color: var(--background); }
.cursor[data-kind='magnetic'] { border-radius: 14px; border-color: var(--accent); }

@media (hover: none), (pointer: coarse) {
  .cursor { display: none; }
  .cursor-area, .cursor-area * { cursor: auto; }
}`
}

function implementation(config: CustomCursorConfig): ImplementationExample[] {
  const { cursorSize, hoverScale, stiffness, damping, magneticStrength, showLabels } = config
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts',
      explanation: 'A framework-free follower with a spring integrator, context detection through data attributes and magnetic snapping.',
      code: `const area = document.querySelector<HTMLElement>('.cursor-area')!
const cursor = area.querySelector<HTMLElement>('.cursor')!

const SIZE = ${cursorSize}
const HOVER_SCALE = ${hoverScale}
const STIFFNESS = ${stiffness}
const DAMPING = ${damping}
const MAGNET = ${magneticStrength}   // 0 = no snapping, 1 = centred on the element
const MEDIA_SIZE = 84
const pos = { x: 0, y: 0, vx: 0, vy: 0 }
const size = { w: SIZE, h: SIZE, vw: 0, vh: 0 }
let target = { x: 0, y: 0, w: SIZE, h: SIZE }
let pointer = { x: 0, y: 0 }
let pressed = false
let el: HTMLElement | null = null
let frame = 0
let last = 0

function retarget() {
  const kind = el?.dataset.cursor ?? 'default'
  const press = pressed ? 0.8 : 1
  target = { x: pointer.x, y: pointer.y, w: SIZE * press, h: SIZE * press }
  if (kind === 'link') target.w = target.h = SIZE * HOVER_SCALE * press
  if (kind === 'media') target.w = target.h = MEDIA_SIZE * (pressed ? 0.88 : 1)
  if (kind === 'magnetic' && el) {
    const r = el.getBoundingClientRect()
    const a = area.getBoundingClientRect()
    const cx = r.left - a.left + r.width / 2
    const cy = r.top - a.top + r.height / 2
    target = { x: pointer.x + (cx - pointer.x) * MAGNET, y: pointer.y + (cy - pointer.y) * MAGNET, w: r.width + (pressed ? 2 : 10), h: r.height + (pressed ? 2 : 10) }
  }
  cursor.dataset.kind = kind
${showLabels ? `  cursor.textContent = kind === 'media' ? el!.dataset.cursorLabel ?? '' : ''
` : ''}  if (!frame) frame = requestAnimationFrame(tick)
}

function spring(value: number, velocity: number, to: number, k: number, c: number, dt: number) {
  const v = velocity + (-k * (value - to) - c * velocity) * dt
  return [value + v * dt, v] as const
}

function tick(now: number) {
  const dt = Math.min(0.064, last ? (now - last) / 1000 : 1 / 60)
  last = now
  ;[pos.x, pos.vx] = spring(pos.x, pos.vx, target.x, STIFFNESS, DAMPING, dt)
  ;[pos.y, pos.vy] = spring(pos.y, pos.vy, target.y, STIFFNESS, DAMPING, dt)
  ;[size.w, size.vw] = spring(size.w, size.vw, target.w, 420, 34, dt)
  ;[size.h, size.vh] = spring(size.h, size.vh, target.h, 420, 34, dt)
  cursor.style.width = size.w + 'px'
  cursor.style.height = size.h + 'px'
  cursor.style.transform = \`translate3d(\${pos.x - size.w / 2}px, \${pos.y - size.h / 2}px, 0)\`
  const moving = Math.abs(pos.vx) + Math.abs(pos.vy) + Math.abs(size.vw) > 0.5 ||
    Math.abs(pos.x - target.x) + Math.abs(pos.y - target.y) + Math.abs(size.w - target.w) > 0.2
  if (moving) frame = requestAnimationFrame(tick)
  else { frame = 0; last = 0 }
}

if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  area.addEventListener('pointermove', (event) => {
    const rect = area.getBoundingClientRect()
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    el = (event.target as Element).closest<HTMLElement>('[data-cursor]')
    cursor.style.opacity = '1'
    retarget()
  })
  area.addEventListener('pointerleave', () => { cursor.style.opacity = '0' })
  area.addEventListener('pointerdown', () => { pressed = true; retarget() })
  area.addEventListener('pointerup', () => { pressed = false; retarget() })
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Styling for the follower and its context states. The native cursor is hidden only inside .cursor-area.',
      code: css(config),
    },
    {
      id: 'html',
      label: 'HTML',
      language: 'html',
      explanation: 'Elements opt into a cursor state with data attributes.',
      code: `<div class="cursor-area">
  <a href="/work" data-cursor="link">Work</a>
  <a href="/film" data-cursor="media" data-cursor-label="Play"><img src="aurora.jpg" alt="Aurora, a short film" /></a>
  <button data-cursor="magnetic" aria-label="Like">♥</button>
  <div class="cursor" aria-hidden="true"></div>
</div>`,
    },
  ]
}

function prompt(config: CustomCursorConfig) {
  return `Implement a context-aware custom cursor that is restricted to one container.

Inside the container, hide the native cursor (cursor: none on the container and its descendants) and show an absolutely positioned, pointer-events: none, aria-hidden follower. It is a ${config.cursorSize} px circle with a 1.5 px border, positioned with transform: translate3d and animated with a spring (stiffness ${config.stiffness}, damping ${config.damping}) so it trails the pointer slightly. A 5 px dot stays at the exact pointer position.

Context states, detected with event.target.closest('[data-cursor]'):
- link: the follower scales up to ${config.hoverScale}× (${Math.round(config.cursorSize * config.hoverScale)} px) with an accent tint.
- media: the follower becomes an 84 px filled circle${config.showLabels ? ' that shows the element’s data-cursor-label (for example “Play” or “View”)' : ''}.
- magnetic: for icon buttons the follower adopts the button’s bounding box (+10 px, rounded rectangle) and its centre is pulled toward the button centre by ${config.magneticStrength} (0 = none, 1 = fully centred).
- pressed: the follower shrinks to about 80% while the pointer is down.
The follower fades out when the pointer leaves the container.

Requirements:
- Animate transform and opacity only; run the animation loop only while something is moving.
- Enable only for (hover: hover) and (pointer: fine); under prefers-reduced-motion remove the lag.
- Keep :focus-visible styles; the cursor is decorative and must not carry information that keyboard users need.
- Never hide the native cursor outside the container or over text inputs.`
}

export { documentation, implementation, prompt, css }

void ({ documentation, implementation, prompt, css } satisfies DocsModule<CustomCursorConfig>)
