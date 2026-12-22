import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SharedElementConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A shared element transition connects two views by letting one element, such as a thumbnail, a card image or a title, visibly travel from its position in the first view to its position in the second. The user perceives one object that changes shape, instead of one screen being replaced by another.',
    howItWorks:
      'The element’s rectangle is measured in the compact view (First) and again in the expanded view (Last). A transform that maps the Last rectangle back onto the First rectangle is applied (Invert), and then animated to none (Play). Because only transform and opacity change, the browser can run it on the compositor. The rest of the detail content fades in after the shared elements have arrived.',
    trigger: 'Selecting a compact item (click, tap, Enter) opens the detail view; a close control, Escape or the back gesture reverses it.',
    whyUseful:
      'It preserves context. The user can see where the detail view came from and where closing will return to, which makes navigation feel spatial and reduces the disorientation of an abrupt screen change.',
    userExperience: 'The tapped image grows into the header of the detail view while the title slides into place. Closing shrinks it back into its card.',
    commonlyUsed: ['Photo galleries and lightboxes', 'Product and project cards that open into detail pages', 'Mail or file lists that open an inspector panel', 'Mobile app navigation (platform “hero” transitions)'],
  },
  technical: {
    animationProperties: ['transform: translate() scale()', 'opacity', 'transform-origin: top left'],
    implementationTechniques: [
      'FLIP: First, Last, Invert, Play. Measure, change the DOM, apply the inverse transform, animate it away.',
      'Shared element transition: the general idea of matching an element across two views. FLIP is one way to build it; the View Transitions API (view-transition-name) is the browser’s built-in mechanism.',
      'Layout animation: animating an element between layout states of the same view (reordering a list, resizing a panel). It uses the same measuring approach but does not require two different views.',
      'Non-uniform scale for image-like media; uniform scale (ratio of the heights) for text so glyphs are not stretched.',
      'Staggered reveal of the remaining detail content after the shared elements have settled.',
    ],
    suggestedTiming: '300–500 ms for an expansion; collapsing can be slightly shorter. Larger travel distances justify longer durations.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1) or a spring. Avoid linear motion for large distances.',
    performance: [
      'Animate transform and opacity only; do not animate width, height, top or left.',
      'Measure with getBoundingClientRect() once before and once after the change, not on every frame.',
      'Scaling a large bitmap is cheap on the GPU but can look soft; keep source images large enough for the expanded size.',
      'Non-uniform scaling distorts content with fixed aspect (text, icons, rounded corners). Scale only the plain media element and move text separately.',
    ],
    accessibility: [
      'Move focus into the detail view when it opens and return it to the originating item when it closes.',
      'Expose the expanded view as a dialog (role="dialog" with an accessible name) or as a real navigation to a new page, and support Escape.',
      'Keep the content behind a modal detail view inert so that keyboard and screen reader users do not reach it.',
      'With prefers-reduced-motion: reduce, use a short crossfade instead of the spatial movement.',
    ],
    compatibility: [
      'Element.animate() (Web Animations API) is available in current evergreen browsers.',
      // Looked up on 22 December 2026: MDN, release notes of Firefox 144; web.dev, same-document view transitions.
      'The View Transitions API: same-document transitions (document.startViewTransition) are supported in Chromium-based browsers, Safari 18+ and Firefox 144+. Provide a fallback (an instant change or a FLIP implementation) where it is unavailable.',
    ],
  },
  bestPractices: {
    whenToUse: ['A compact item opens a detail view that contains the same image or title', 'The origin of the detail view should remain clear', 'Navigation between hierarchy levels where spatial context helps'],
    whenNotToUse: ['The two views have no visual element in common', 'Very frequent, rapid navigation where the motion becomes friction', 'Pages that reload fully and cannot keep any element alive between views'],
    recommendedBehavior: [
      'Animate only the elements that are really shared; let everything else fade in afterwards.',
      'Reverse the same motion on close so the user can predict it.',
      'Keep the transition interruptible: closing during opening should reverse from the current position.',
      'Preserve scroll position and focus of the origin view.',
    ],
    commonMistakes: [
      'Animating width and height, which triggers layout on every frame',
      'Stretching text with a non-uniform scale',
      'Forgetting to hide the original element, so it appears twice during the motion',
      'Not handling focus, so keyboard users are left behind the overlay',
    ],
    mobile: ['Pair the transition with an edge-swipe or drag-to-dismiss gesture and let the shared element follow the finger.', 'Keep the duration short on small screens, where distances are small.'],
    reducedMotion: 'Replace the travelling element with a short crossfade (about 150–200 ms) and keep the focus handling and structure unchanged.',
  },
  useCases: [
    { context: 'Project dashboards', example: 'A project card expands into the project page with the same cover image and title.' },
    { context: 'Photo galleries', example: 'A thumbnail grows into the full image in a lightbox.' },
    { context: 'Mail and file managers', example: 'A list row opens into an inspector panel that shows the same icon and name.' },
  ],
  interpretationNote:
    '“Expand the same element” describes the intent of the shared element transition (also called hero animation or container transform). The demonstration shows three common variants: card to detail page, thumbnail to full image, and list item to inspector. FLIP is shown as the technique; the View Transitions API (view-transition-name) is the platform mechanism for the same idea.',
  references: [
    { title: 'View Transition API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API', source: 'MDN' },
    { title: 'view-transition-name', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/view-transition-name', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'Element.getBoundingClientRect()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'Layout animations', url: 'https://motion.dev/docs/react-layout-animations', source: 'Motion' },
  ],
}

export function implementation(config: SharedElementConfig): ImplementationExample[] {
  const { duration, easing, staggerContent, example } = config
  const label = example === 'card' ? 'card' : example === 'thumbnail' ? 'thumbnail' : 'list row'
  return [
    {
      id: 'flip',
      label: 'FLIP (Web Animations API)',
      language: 'ts',
      explanation: `Framework-free FLIP for a ${label} that opens into a detail view. The shared element is matched by data-shared="<id>" in both views.`,
      code: `const DURATION = ${duration}
const EASING = '${easing}'

function invert(first: DOMRect, last: DOMRect, uniform = false) {
  const dx = first.left - last.left
  const dy = first.top - last.top
  const sy = first.height / last.height
  const sx = uniform ? sy : first.width / last.width
  return \`translate(\${dx}px, \${dy}px) scale(\${sx}, \${sy})\`
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

export function openDetail(id: string, showDetail: () => HTMLElement) {
  const source = document.querySelector<HTMLElement>(\`[data-view="list"] [data-shared="\${id}"]\`)!
  const first = source.getBoundingClientRect()                 // First

  const detail = showDetail()                                   // change the DOM → Last
  const target = detail.querySelector<HTMLElement>(\`[data-shared="\${id}"]\`)!
  const last = target.getBoundingClientRect()

  source.style.visibility = 'hidden'
  if (reduce) {
    detail.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' })
    return
  }
  target.animate(                                               // Invert + Play
    [
      { transformOrigin: '0 0', transform: invert(first, last) },
      { transformOrigin: '0 0', transform: 'none' },
    ],
    { duration: DURATION, easing: EASING },
  )
  detail.querySelector('[data-backdrop]')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATION * 0.7, easing: 'ease-out' })
  detail.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
    el.animate(
      [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 240, delay: DURATION * 0.5 + ${staggerContent ? 'i * 70' : '0'}, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
    )
  })
}

export async function closeDetail(id: string, detail: HTMLElement) {
  const source = document.querySelector<HTMLElement>(\`[data-view="list"] [data-shared="\${id}"]\`)!
  const target = detail.querySelector<HTMLElement>(\`[data-shared="\${id}"]\`)!
  const animation = target.animate(
    [
      { transformOrigin: '0 0', transform: 'none' },
      { transformOrigin: '0 0', transform: invert(source.getBoundingClientRect(), target.getBoundingClientRect()) },
    ],
    { duration: DURATION, easing: EASING, fill: 'forwards' },
  )
  await animation.finished
  detail.remove()
  source.style.visibility = ''
}`,
      notes: ['Use a separate, uniform scale for text so glyphs are not stretched.', 'Return focus to the originating item after closing and move it into the detail view on open.'],
    },
    {
      id: 'view-transitions',
      label: 'View Transitions API',
      language: 'css',
      explanation: 'The platform mechanism: the browser snapshots the old and new state of every element that has a matching view-transition-name and animates between them.',
      code: `/* Give the same name to the element in both states (the name must be unique per state). */
.card[data-open] .cover,
.detail .cover {
  view-transition-name: project-cover;
}

::view-transition-group(project-cover) {
  animation-duration: ${duration}ms;
  animation-timing-function: ${easing};
}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*) { animation-duration: 1ms; }
}

/* JS: wrap the state change.
   if (document.startViewTransition) document.startViewTransition(() => showDetail(id))
   else showDetail(id)  // fallback: instant change */`,
      notes: ['Same-document view transitions are available in Chromium-based browsers, Safari 18+ and Firefox 144+; keep a fallback.', 'Set view-transition-name on the clicked item only (for example from the click handler), so names stay unique.'],
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx',
      dependencies: ['motion'],
      explanation: 'Motion’s layoutId matches elements across renders and runs the FLIP animation for you.',
      code: `import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

const TRANSITION = { duration: ${(duration / 1000).toFixed(2)}, ease: [0.22, 1, 0.36, 1] as const }

export function Projects({ projects }: { projects: Array<{ id: string; title: string; hue: number }> }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const open = projects.find((p) => p.id === openId)

  return (
    <>
      <ul className="grid grid-cols-3 gap-3">
        {projects.map((p) => (
          <li key={p.id}>
            <button onClick={() => setOpenId(p.id)} className="text-left">
              <motion.div layoutId={\`cover-\${p.id}\`} transition={TRANSITION} className="aspect-video rounded-lg" style={{ background: \`oklch(0.75 0.13 \${p.hue})\` }} />
              <motion.h3 layoutId={\`title-\${p.id}\`} transition={TRANSITION}>{p.title}</motion.h3>
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {open && (
          <motion.section role="dialog" aria-label={open.title} className="fixed inset-0 bg-background p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button onClick={() => setOpenId(null)}>Close</button>
            <motion.div layoutId={\`cover-\${open.id}\`} transition={TRANSITION} className="h-64 rounded-2xl" style={{ background: \`oklch(0.75 0.13 \${open.hue})\` }} />
            <motion.h2 layoutId={\`title-\${open.id}\`} transition={TRANSITION}>{open.title}</motion.h2>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: ${(duration * 0.5 / 1000).toFixed(2)} } }}>Details…</motion.p>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}`,
      notes: ['layoutId requires both elements to be rendered by the same React tree.'],
    },
  ]
}

export function prompt(config: SharedElementConfig): string {
  const { duration, easing, staggerContent, example } = config
  const exampleText =
    example === 'card'
      ? 'a grid of project cards (cover image, title, subtitle) that expands into a full detail page with a hero image, title, description and statistics'
      : example === 'thumbnail'
        ? 'a grid of square image thumbnails that expands into a large image view with a caption and download button'
        : 'a list of items with small thumbnails that opens an inspector panel on the right showing the same thumbnail enlarged, with the title and metadata'
  return `Implement a shared element transition (hero animation, FLIP technique) for ${exampleText}.

Behaviour
- Selecting an item (click, tap or Enter) opens the detail view. The item's image and title are shared elements: they must visibly travel and scale from their position in the compact view to their position in the detail view instead of fading in.
- Closing (close button, Escape) reverses the motion: the shared elements return to the originating item, then the detail view is removed. Hide the original element while its copy is travelling so it never appears twice.
- Use FLIP: measure First with getBoundingClientRect(), render the detail view (Last), apply the inverse transform (translate + scale, transform-origin top left), then animate it to none with element.animate(). Use a non-uniform scale for the image and a uniform scale (height ratio) for text. Animate only transform and opacity.
- Duration ${duration} ms, easing ${easing}. The detail background fades in over about 70% of that time.
- ${staggerContent ? 'Reveal the remaining detail content (description, statistics, actions) after the shared elements have arrived, one piece after another about 70 ms apart, using a short opacity and 10 px translateY animation.' : 'Reveal the remaining detail content together, after the shared elements have arrived, with a short opacity and 10 px translateY animation.'}
- The View Transitions API (view-transition-name, document.startViewTransition) may be used where available; keep the FLIP or an instant change as a fallback.

Accessibility
- The detail view has role="dialog" and an accessible name. Move focus into it on open, return focus to the originating item on close, support Escape, and make the content behind it inert.
- With prefers-reduced-motion: reduce, use a ${Math.round(duration * 0.3)}-ms crossfade instead of the spatial movement.

Performance
- Measure layout only twice per transition; never animate width, height, top or left. Make the transition interruptible.

Final result: opening and closing feel like one continuous object changing size, with no jump at the start or end of the animation.`
}
