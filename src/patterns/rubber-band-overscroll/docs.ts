import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { RubberBandConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Rubber-band overscroll is the elastic behaviour at the edge of scrollable content: dragging past the start or end still moves the content, but with growing resistance, and when released it springs back to the boundary.',
    howItWorks:
      'While dragging, the finger position is treated as a raw scroll position that may go beyond the content bounds. Inside the bounds the content follows one to one. Outside, the distance past the edge is passed through a resistance function, offset = (1 − 1 / (x · c / d + 1)) · d, where x is how far the finger went past the edge, c is a coefficient and d the maximum visible overscroll. The result grows quickly at first and then flattens towards d. On release, a damped spring animates the overshoot back to zero. A flick that reaches an edge converts part of its momentum into a small overshoot and the same spring-back.',
    trigger: 'Dragging with a finger, pen or mouse, or wheel and trackpad scrolling, beyond the first or last item.',
    whyUseful:
      'It communicates that the end of the content has been reached without an abrupt stop, and it keeps the interaction continuous and physical.',
    userExperience: 'The content feels attached to the finger like a stretched rubber sheet: easy at first, then heavier, then it snaps back.',
    commonlyUsed: ['Touch scrolling on iOS and iPadOS', 'Lists and feeds in mobile web apps', 'Custom carousels and sheets', 'Pull-to-refresh interactions'],
  },
  technical: {
    animationProperties: ['transform: translate3d(0, y, 0) on the content element', 'Spring physics for the return', 'Exponential velocity decay for momentum'],
    implementationTechniques: [
      'Resistance function: offset = (1 − 1 / (x · c / d + 1)) · d (a formula commonly used to approximate iOS-style rubber banding)',
      'Inverse mapping so a new drag can start while the content is still overscrolled',
      'Velocity tracking from recent samples to start momentum or the spring with a realistic velocity',
      'Damped spring (stiffness, damping) for the return; momentum with exponential friction',
      'Non-passive wheel listener so that preventDefault stops the page from scrolling',
    ],
    suggestedTiming: 'Spring-back: stiffness 180–300 with damping 22–30 settles in roughly 400–600 ms. Resistance coefficient around 0.5–0.6 with a limit of about a third of the viewport.',
    suggestedEasing: 'Use a spring for the return rather than a fixed-duration curve so the release velocity is respected.',
    performance: [
      'Only transform the content layer; avoid layout reads inside the frame loop.',
      'Run the animation loop only while momentum or the spring is active.',
      'Cache measurements of the content and viewport instead of reading them every frame.',
    ],
    accessibility: [
      'Native scrolling already gives rubber-banding on some platforms; reimplementing scroll in JavaScript loses native features such as find in page, accessibility scrolling and scroll anchoring. Prefer native scroll with overscroll-behavior unless a custom scroller is necessary.',
      'A custom scroller must support the keyboard (arrow keys, Page Up/Down, Home, End), expose a focusable region with an accessible name, and respect prefers-reduced-motion (no bounce).',
      'Do not trap assistive technology: content must remain reachable without dragging.',
    ],
    compatibility: [
      'The CSS property overscroll-behavior controls scroll chaining and the default overscroll effect, but does not let you customise the elastic animation itself.',
    ],
  },
  bestPractices: {
    whenToUse: ['Custom scrollers and sheets that already handle drag input', 'Carousels and pickers that need a soft end stop', 'Touch-first interfaces where a native feel is expected'],
    whenNotToUse: ['Long document scrolling where native scrolling should be kept', 'Contexts where bounce is distracting, for example data tables or code editors'],
    recommendedBehavior: [
      'Follow the finger exactly within bounds',
      'Increase resistance progressively and cap the overscroll',
      'Return with a damped spring that preserves the release velocity',
      'Support wheel and keyboard input as well as dragging',
    ],
    commonMistakes: [
      'Linear resistance that never feels like a limit',
      'Hard clamping momentum at the edge',
      'Starting a new drag from the wrong position while the content is overscrolled',
      'Letting the page scroll behind a custom scroller',
    ],
    mobile: ['On touch devices rely on native scrolling and its overscroll behaviour whenever possible; set touch-action carefully on custom scrollers.'],
    reducedMotion: 'The elastic stretch and spring-back are removed: content stops hard at the boundary, exactly like the baseline, while dragging, wheel scrolling and keyboard scrolling keep working. A thin accent bar at the top or bottom edge fades in (150 ms, opacity only, no movement) while the user pushes against the edge or a flick reaches it, and fades out shortly after, so the limit is still signalled. The readout says that the edge was reached.',
  },
  useCases: [
    { context: 'Mobile lists', example: 'A song list that stretches when pulled past the first or last track.' },
    { context: 'Bottom sheets', example: 'A sheet that resists when dragged beyond its highest position.' },
    { context: 'Carousels and pickers', example: 'An end card that gives elastic feedback instead of stopping dead.' },
  ],
  interpretationNote:
    '“Rubber band past the edge” is interpreted as elastic overscroll: resistance while dragging beyond a content boundary plus spring-back. “Rubber banding” and “overscroll” are common informal names; there is no formal standard for the effect.',
  references: [
    { title: 'overscroll-behavior', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/overscroll-behavior', source: 'MDN' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Element: wheel event', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event', source: 'MDN' },
    { title: 'touch-action', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action', source: 'MDN' },
    { title: 'Spring animations in Motion', url: 'https://motion.dev/docs/spring', source: 'Motion' },
  ],
}

function implementation(config: RubberBandConfig) {
  const { resistance, maxOverscroll, stiffness, damping, friction } = config
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'Framework-free elastic scroller: drag, wheel, momentum and spring-back. The content element is translated; the viewport clips it.',
      code: `const C = ${resistance}          // resistance coefficient
const D = ${maxOverscroll}            // maximum visible overscroll in px
const STIFFNESS = ${stiffness}
const DAMPING = ${damping}
const FRICTION = ${friction}        // momentum decay per second

const resist = (x: number) => (1 - 1 / ((x * C) / D + 1)) * D
const unresist = (o: number) => { const k = Math.min(o, D * 0.999); return (k * D) / ((D - k) * C) }

export function elasticScroller(viewport: HTMLElement, content: HTMLElement) {
  viewport.style.touchAction = 'none'
  viewport.style.overflow = 'hidden'
  const stop = new AbortController()   // removes every listener below at once
  const { signal } = stop
  let pos = 0, raw = 0, vel = 0, frame = 0
  let drag: { y: number; raw: number; samples: { t: number; pos: number }[] } | null = null
  const max = () => Math.max(0, content.offsetHeight - viewport.clientHeight)

  const toDisplay = (r: number) => (r < 0 ? -resist(-r) : r > max() ? max() + resist(r - max()) : r)
  const toRaw = (p: number) => (p < 0 ? -unresist(-p) : p > max() ? max() + unresist(p - max()) : p)
  const render = () => { content.style.transform = 'translate3d(0,' + -pos + 'px,0)' }

  function loop(mode: 'inertia' | 'spring', bound = 0, over = 0) {
    cancelAnimationFrame(frame)
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000); last = now
      if (mode === 'inertia') {
        pos += vel * dt; vel *= Math.exp(-FRICTION * dt)
        if (pos < 0 || pos > max()) { bound = pos < 0 ? 0 : max(); over = pos - bound; vel *= 0.85; mode = 'spring' }
        else if (Math.abs(vel) < 8) return
      } else {
        const force = -STIFFNESS * over - DAMPING * vel
        vel += force * dt; over += vel * dt; pos = bound + over
        if (Math.abs(vel) < 4 && Math.abs(over) < 0.25) { pos = bound; render(); return }
      }
      render(); frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  function release(velocity: number) {
    const out = pos < 0 || pos > max()
    vel = velocity
    if (out) loop('spring', pos < 0 ? 0 : max(), pos - (pos < 0 ? 0 : max()))
    else if (Math.abs(velocity) > 40) loop('inertia')
  }

  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    cancelAnimationFrame(frame); viewport.setPointerCapture(e.pointerId)
    drag = { y: e.clientY, raw: toRaw(pos), samples: [{ t: e.timeStamp, pos }] }
  }, { signal })
  viewport.addEventListener('pointermove', (e) => {
    if (!drag) return
    raw = drag.raw - (e.clientY - drag.y)
    pos = toDisplay(raw); render()
    drag.samples = [...drag.samples, { t: e.timeStamp, pos }].slice(-6)
  }, { signal })
  const end = (e: PointerEvent) => {
    if (!drag) return
    const [a, b] = [drag.samples[0], drag.samples[drag.samples.length - 1]]
    const stale = e.timeStamp - b.t > 90
    release(stale ? 0 : ((b.pos - a.pos) / Math.max(16, b.t - a.t)) * 1000)
    drag = null
  }
  viewport.addEventListener('pointerup', end, { signal })
  viewport.addEventListener('pointercancel', end, { signal })

  let wheelTimer = 0
  let wheeling = false
  viewport.addEventListener('wheel', (e) => {
    e.preventDefault() // needs { passive: false }
    cancelAnimationFrame(frame)
    if (!wheeling) { wheeling = true; raw = toRaw(pos) }
    // deltaMode 1 = lines (a mouse wheel in Firefox), 2 = pages; the maths below is in pixels
    raw += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * viewport.clientHeight : e.deltaY
    pos = toDisplay(raw); render()
    clearTimeout(wheelTimer)
    wheelTimer = window.setTimeout(() => { wheeling = false; release(0) }, 110)
  }, { passive: false, signal })

  // Call it when the element goes away (for example in the cleanup of a React effect).
  return () => { stop.abort(); cancelAnimationFrame(frame); clearTimeout(wheelTimer) }
}`,
    },
    {
      id: 'math',
      label: 'Resistance function',
      language: 'ts' as const,
      explanation: 'Just the maths, to reuse in any drag implementation (carousel, bottom sheet, pull-to-refresh).',
      code: `// x: how far the finger is past the boundary, c: coefficient, d: maximum visible offset
export function rubberBand(x: number, c = ${resistance}, d = ${maxOverscroll}) {
  return (1 - 1 / ((x * c) / d + 1)) * d
}

rubberBand(0)    // 0
rubberBand(100)  // ${(((1 - 1 / ((100 * resistance) / maxOverscroll + 1)) * maxOverscroll)).toFixed(1)}
rubberBand(400)  // ${(((1 - 1 / ((400 * resistance) / maxOverscroll + 1)) * maxOverscroll)).toFixed(1)}
rubberBand(2000) // ${(((1 - 1 / ((2000 * resistance) / maxOverscroll + 1)) * maxOverscroll)).toFixed(1)}  (never reaches ${maxOverscroll})`,
      notes: ['The function is continuous and has slope c at x = 0, so the transition at the boundary is smooth only when c matches the in-bounds slope (1) or is blended.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'Native scrolling alternative: keep the platform scroller and only prevent scroll chaining. The elastic effect itself is then up to the browser and platform.',
      code: `.scroller {
  overflow-y: auto;
  overscroll-behavior-y: contain; /* do not chain the scroll to the page */
  -webkit-overflow-scrolling: touch;
}

/* Custom scrollers (JavaScript) */
.elastic-viewport { overflow: hidden; touch-action: none; }
.elastic-content { will-change: transform; }`,
    },
  ]
}

function prompt(config: RubberBandConfig) {
  return `Implement a rubber-band (elastic) overscroll for a custom drag-scrolled list.

Wrap the content in a clipping viewport (overflow: hidden; touch-action: none) and translate the content with transform. While the pointer drags, treat the finger movement as a raw scroll position. Inside the content bounds, follow the finger one to one. Beyond the first or last item, apply the resistance function offset = (1 - 1 / (x * c / d + 1)) * d with c = ${config.resistance} and d = ${config.maxOverscroll} px, where x is the finger distance past the boundary, so the content can never move more than ${config.maxOverscroll} px past the edge. Use the inverse of the function so a new drag can begin while the content is still overscrolled.

On release, measure the velocity from the last few pointer samples (ignore a stale last sample). If the content is overscrolled, animate it back to the boundary with a damped spring (stiffness ${config.stiffness}, damping ${config.damping}, mass 1) starting with the release velocity. Otherwise, start momentum scrolling with exponential friction (${config.friction} per second); if momentum reaches an edge, transfer most of the velocity into the same spring so the content bounces slightly and settles.

Also handle wheel and trackpad input: use a non-passive wheel listener with preventDefault, treat accumulated wheel delta like finger travel, and release the spring about 110 ms after the last wheel event.

Requirements:
- Pointer Events with pointer capture; animate only transform; run the frame loop only while momentum or the spring is active.
- Keyboard support (arrow keys, Page Up/Down, Home, End) on a focusable region with an accessible name.
- With prefers-reduced-motion, stop at the boundary without bounce.
- Show a thin scroll indicator that compresses during overscroll.
- Prefer native scrolling when a custom scroller is not strictly necessary.

The motion should feel physical and calm, like a stretched rubber sheet that eases back.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<RubberBandConfig>)
