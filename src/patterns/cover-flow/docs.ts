import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { CoverFlowConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A 3D carousel arranges items along a line in a shared perspective scene. The selected item faces the viewer; items to the sides are pushed back, rotated towards the centre, scaled down and dimmed. The layout is often called “Cover Flow” after the album browser in Apple software; here the general technique is described as a 3D carousel and “Cover Flow” is mentioned only as a commonly used reference name.',
    howItWorks:
      'A single continuous position p describes where the carousel is. For each item the signed distance d = index − p is computed, and every visual property is a function of d: horizontal offset, depth (translateZ), rotateY, scale and opacity. Because the functions are continuous, dragging simply changes p. On release the nearest item is chosen from the projected position (position plus velocity times a short time) and a spring animates p to it. Clicking a side item and the arrow keys set the target directly.',
    trigger: 'Dragging or swiping the carousel, clicking a neighbouring item, or pressing arrow keys.',
    whyUseful:
      'Depth makes the current selection unmistakable while still previewing neighbouring items, which suits browsing visual content such as albums, posters or products.',
    userExperience: 'Covers flip past like records in a bin; the one in the centre is flat and fully lit.',
    commonlyUsed: ['Music and media browsers', 'Product and portfolio galleries', 'Wizards and onboarding showcases', 'Date or option pickers with a depth effect'],
  },
  technical: {
    animationProperties: ['transform: translate3d() rotateY() scale()', 'opacity', 'perspective on the container', 'transform-style: preserve-3d'],
    implementationTechniques: [
      'perspective on the viewport and transform-style: preserve-3d on the scene so items sort correctly in depth',
      'Per-item transform derived from the signed distance to the centre, clamped for the first neighbour and linear beyond it',
      'Dimming with an overlay whose opacity depends on distance (cheaper than filters)',
      'Pointer drag mapped to position, with resistance past the first and last item',
      'Velocity-based snapping: projected = position + velocity × 0.18 s, rounded to the nearest item, then a spring',
      'Keyboard: ArrowLeft/ArrowRight, Home and End; click on a side item selects it',
    ],
    suggestedTiming: 'Spring with stiffness 150–250 and damping 20–28 settles in roughly 500–700 ms. Keep keyboard and click transitions in the same range.',
    suggestedEasing: 'A spring keeps the release velocity; for CSS-only transitions use cubic-bezier(0.22, 1, 0.36, 1).',
    performance: [
      'Render only the items near the centre; very large carousels should virtualise.',
      'Animate transform and opacity only; avoid filter: blur on every item.',
      'Large 3D layers cost GPU memory: use appropriately sized images and avoid will-change on off-screen items.',
      'Run the frame loop only while the spring or a drag is active.',
    ],
    accessibility: [
      'Expose the carousel as a group with aria-roledescription="carousel" and an accessible name; each item is a button with a meaningful label.',
      'Provide previous and next buttons and arrow-key support; do not rely on dragging (WCAG 2.2 SC 2.5.7 Dragging Movements).',
      'Announce the selected item in a polite live region and indicate it with aria-current.',
      'Respect prefers-reduced-motion by reducing rotation and depth and shortening transitions; any automatic rotation must be pausable (WCAG 2.2.2).',
    ],
    compatibility: [
      'CSS 3D transforms, perspective and preserve-3d are supported in current evergreen browsers. Test overlapping, rotated items for z-sorting differences and provide the flat layout as a fallback.',
    ],
  },
  bestPractices: {
    whenToUse: ['Browsing a modest number of visual items where the current one needs emphasis', 'Expressive media or portfolio interfaces'],
    whenNotToUse: ['Text-heavy content, where rotated items are hard to read', 'Long lists or comparison tasks that need all items visible and aligned', 'Interfaces that must stay fully usable at small widths without 3D'],
    recommendedBehavior: [
      'Keep the centre item unrotated and fully opaque',
      'Make side items clickable and keep their labels in the accessible name',
      'Snap with a spring and respect release velocity',
      'Limit visible items to about five to seven',
    ],
    commonMistakes: [
      'Missing preserve-3d, so overlapping items sort wrongly',
      'Rotation so strong that side items become unrecognisable',
      'Handling drag only, with no keyboard or button alternative',
      'Click handlers that fire after a drag and select the wrong item',
    ],
    mobile: ['Use touch-action: pan-y so vertical scrolling still works, reduce depth and rotation on small screens, and make swipe thresholds forgiving.'],
    reducedMotion: 'The 3D scene is replaced by a flat row of covers with no rotation, perspective, depth or spring. Dragging still moves the row one-to-one and stops hard at both ends. On release, a click, the arrow buttons or the keyboard, the row snaps instantly to the chosen cover (no momentum projection or overshoot) and the selection is shown by a 150 ms opacity crossfade, with the selected cover at full opacity and an accent ring while its neighbours are dimmed, plus the title and counter below.',
  },
  useCases: [
    { context: 'Music app', example: 'Browsing album covers by flicking through the collection.' },
    { context: 'E-commerce', example: 'A product viewer that shows colour variants in depth.' },
    { context: 'Portfolio', example: 'Featured projects in a rotating gallery.' },
  ],
  interpretationNote:
    '“Carousel depth” is interpreted as a 3D (perspective) carousel. “Cover Flow” is Apple’s product name for the album browser that popularised the layout; it is listed as an alias because people search for it, but the technique itself is generic.',
  references: [
    { title: 'perspective', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/perspective', source: 'MDN' },
    { title: 'transform-style', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/transform-style', source: 'MDN' },
    { title: 'Using CSS transforms', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transforms/Using_CSS_transforms', source: 'MDN' },
    { title: 'Carousel pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/carousel/', source: 'WAI-ARIA APG' },
    { title: 'Understanding SC 2.5.7: Dragging Movements', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
  ],
}

function implementation(config: CoverFlowConfig) {
  const { rotation, depth, spacing, perspective, stiffness, damping } = config
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'Framework-free 3D carousel with drag, velocity snapping, click and keyboard navigation. Markup: .viewport > .scene > .cover × N.',
      code: `const ROTATION = ${rotation}    // deg
const DEPTH = ${depth}        // px
const SPACING = ${spacing}      // px between stacked side items
const COVER = 212        // px
const GAP_CENTER = COVER * 0.5 + 36
const STIFFNESS = ${stiffness}, DAMPING = ${damping}

export function coverFlow(viewport: HTMLElement) {
  const scene = viewport.querySelector<HTMLElement>('.scene')!
  const covers = Array.from(scene.querySelectorAll<HTMLElement>('.cover'))
  const stop = new AbortController()   // removes every listener below at once
  const { signal } = stop
  // The scene's own box lies at depth 0 and would be hit before every cover behind it: only the covers take presses.
  scene.style.pointerEvents = 'none'
  covers.forEach((el) => { el.style.pointerEvents = 'auto' })
  viewport.style.perspective = '${perspective}px'
  scene.style.transformStyle = 'preserve-3d'
  viewport.style.touchAction = 'pan-y'

  const UNIT = 100                 // spring units per item
  let p = 0, v = 0, target = 0, frame = 0
  const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))

  function render() {
    const pos = p / UNIT
    covers.forEach((el, i) => {
      const d = i - pos, ad = Math.abs(d), near = Math.min(ad, 1), sign = Math.sign(d)
      const x = sign * (near * GAP_CENTER + Math.max(ad - 1, 0) * SPACING)
      const z = -near * DEPTH - Math.max(ad - 1, 0) * DEPTH * 0.12
      el.style.transform = 'translate3d(' + x + 'px,0,' + z + 'px) rotateY(' + -sign * near * ROTATION + 'deg) scale(' + (1 - 0.08 * near) + ')'
      el.style.opacity = String(clamp(1 - Math.max(ad - 1.2, 0) * 0.3, 0, 1))
      el.style.zIndex = String(100 - Math.round(ad * 10))
    })
  }

  function animateTo(index: number, velocity = 0) {
    target = clamp(index, 0, covers.length - 1) * UNIT
    v = velocity
    cancelAnimationFrame(frame)
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000); last = now
      v += (-STIFFNESS * (p - target) - DAMPING * v) * dt
      p += v * dt
      render()
      if (Math.abs(v) < 2 && Math.abs(p - target) < 0.3) { p = target; render(); return }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  let drag: { x: number; p: number; moved: boolean; item: number | null; samples: { t: number; p: number }[] } | null = null
  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    cancelAnimationFrame(frame)
    viewport.setPointerCapture(e.pointerId)
    const hit = (e.target as Element).closest('.cover')
    drag = { x: e.clientX, p, moved: false, item: hit ? covers.indexOf(hit as HTMLElement) : null, samples: [{ t: e.timeStamp, p }] }
  }, { signal })
  viewport.addEventListener('pointermove', (e) => {
    if (!drag) return
    const dx = e.clientX - drag.x
    if (!drag.moved && Math.abs(dx) < 5) return
    drag.moved = true
    p = clamp(drag.p - (dx * UNIT) / GAP_CENTER, -40, (covers.length - 1) * UNIT + 40)
    drag.samples = [...drag.samples, { t: e.timeStamp, p }].slice(-6)
    render()
  }, { signal })
  const end = (e: PointerEvent) => {
    if (!drag) return
    const d = drag; drag = null
    // Select on pointerup, not click: with pointer capture the click targets the viewport.
    if (!d.moved) return d.item === null || e.type === 'pointercancel' ? undefined : animateTo(d.item)
    const [a, b] = [d.samples[0], d.samples[d.samples.length - 1]]
    const velocity = e.timeStamp - b.t > 90 ? 0 : ((b.p - a.p) / Math.max(16, b.t - a.t)) * 1000
    animateTo(Math.round((p + velocity * 0.18) / UNIT), velocity)
  }
  viewport.addEventListener('pointerup', end, { signal })
  viewport.addEventListener('pointercancel', end, { signal })

  viewport.tabIndex = 0
  viewport.addEventListener('keydown', (e) => {
    const i = Math.round(p / UNIT)
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? covers.length - 1 : null
    if (next === null) return
    e.preventDefault()   // Home and End would scroll the page
    animateTo(next)
  }, { signal })

  render()
  return { goTo: animateTo, destroy: () => { stop.abort(); cancelAnimationFrame(frame) } }
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'The static structure. Per-item transforms are set from JavaScript because they depend on a continuous position.',
      code: `.viewport {
  position: relative;
  height: 320px;
  perspective: ${perspective}px;        /* distance of the viewer from the scene */
  touch-action: pan-y;
  cursor: grab;
}

.scene {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;  /* lets items sort by depth */
}

.cover {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 212px;
  height: 212px;
  margin: -106px 0 0 -106px;
  border-radius: 6px;
  box-shadow: 0 18px 40px rgb(0 0 0 / 0.3);
  will-change: transform;
}

/* Example pose of the first item to the right of the centre: */
.cover[data-rel='1'] {
  transform: translate3d(142px, 0, -${depth}px) rotateY(-${rotation}deg) scale(0.92);
}

@media (prefers-reduced-motion: reduce) {
  .cover { transition: none; }
}`,
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx' as const,
      dependencies: ['motion'],
      explanation: 'A motion value for the position; each item derives its transform with useTransform. Motion’s animate() provides the spring.',
      code: `import { animate, motion, useMotionValue, useTransform } from 'motion/react'

const COVER = 212
const GAP_CENTER = COVER * 0.5 + 36

function Cover({ index, position, children }: { index: number; position: ReturnType<typeof useMotionValue<number>>; children: React.ReactNode }) {
  const d = useTransform(position, (p) => index - p)
  const near = useTransform(d, (v) => Math.min(Math.abs(v), 1))
  const x = useTransform(d, (v) => Math.sign(v) * (Math.min(Math.abs(v), 1) * GAP_CENTER + Math.max(Math.abs(v) - 1, 0) * ${spacing}))
  const z = useTransform(near, (n) => -n * ${depth})
  const rotateY = useTransform(d, (v) => -Math.sign(v) * Math.min(Math.abs(v), 1) * ${rotation})
  const scale = useTransform(near, (n) => 1 - 0.08 * n)
  return (
    <motion.div style={{ x, z, rotateY, scale, position: 'absolute', left: '50%', top: '50%', width: COVER, height: COVER, marginLeft: -COVER / 2, marginTop: -COVER / 2 }}>
      {children}
    </motion.div>
  )
}

export function Carousel({ covers }: { covers: React.ReactNode[] }) {
  const position = useMotionValue(0)
  const goTo = (i: number) => animate(position, Math.max(0, Math.min(covers.length - 1, i)), { type: 'spring', stiffness: ${stiffness}, damping: ${damping}, restDelta: 0.001 })
  return (
    <div style={{ perspective: ${perspective}, height: 320, position: 'relative' }} tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') goTo(Math.round(position.get()) + 1); if (e.key === 'ArrowLeft') goTo(Math.round(position.get()) - 1) }}>
      <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}>
        {covers.map((c, i) => <Cover key={i} index={i} position={position}>{c}</Cover>)}
      </div>
    </div>
  )
}`,
      notes: ['The spring is linear, so animating the position in items behaves like the pixel-based spring used in the live demo (only the rest thresholds differ, hence restDelta). Add pointer drag mapping and velocity snapping as in the TypeScript tab.'],
    },
  ]
}

function prompt(config: CoverFlowConfig) {
  return `Implement a 3D carousel (often called "Cover Flow") for album covers.

Scene: a viewport with perspective: ${config.perspective}px and an inner scene with transform-style: preserve-3d. Each cover is absolutely centred. Keep one continuous position p (in items). For each cover compute d = index - p and apply: translateX = sign(d) · (min(|d|,1) · centreGap + max(|d|-1,0) · ${config.spacing}px); translateZ = -min(|d|,1) · ${config.depth}px (plus a small extra recession beyond the first neighbour); rotateY = -sign(d) · min(|d|,1) · ${config.rotation}deg; scale = 1 - 0.08 · min(|d|,1); opacity fading for items more than about 1.2 positions away; z-index decreasing with |d|. Darken side covers with an overlay whose opacity grows with distance. The centre cover is flat, fully opaque and unobstructed.

Interaction: dragging horizontally maps pointer movement to p (with pointer capture), with resistance past the first and last item. On release, project the position with the release velocity (p + v · 0.18 s), round to the nearest item and animate to it with a spring (stiffness ${config.stiffness}, damping ${config.damping}, mass 1) that starts with the release velocity. Clicking a side cover selects it (decide on pointerup when the pointer did not move more than 5 px). ArrowLeft/ArrowRight move one cover, Home/End jump to the ends. Provide Previous and Next buttons and show the selected title, artist and position (for example "4 / 9").

Requirements:
- Build covers from gradients and typography; no external images are needed.
- Accessibility: group with aria-roledescription="carousel", each cover a labelled button, aria-current on the selected one, a polite live region for the title; do not rely on dragging alone.
- Respect prefers-reduced-motion by falling back to a flat carousel without rotation or depth.
- Animate only transform and opacity; render only nearby covers when the collection is large.

The result should feel tactile and precise, matching the application's design system.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<CoverFlowConfig>)
