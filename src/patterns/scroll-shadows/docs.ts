import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ScrollShadowsConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Scroll shadows are soft gradients along the edges of a scrollable area that appear only on the sides where more content exists. They tell people that a list or table continues, and they vanish once the end is reached.',
    howItWorks:
      'Two techniques are shown. The CSS-only technique layers four gradients as backgrounds of the scroll container: two “shadow” gradients are fixed to the container edges (background-attachment: scroll), and two “cover” gradients in the page colour are attached to the content (background-attachment: local). At the top the cover sits exactly over the top shadow and hides it; as the content scrolls the cover moves away and the shadow is revealed. The same trick is repeated for left and right. The JavaScript variant measures scrollTop, scrollLeft and the scrollable size, derives four booleans and fades four overlay elements in and out. The CSS version needs no script and updates continuously; the script version gives full control over appearance and timing, and lets other UI react to the same state.',
    trigger: 'Scrolling a container that has more content than fits.',
    whyUseful:
      'A clipped list looks finished even when it is not. Edge shadows are an affordance: they show that scrolling is possible and in which direction, without adding visible chrome.',
    userExperience:
      'The edges look quiet at rest and gain a gentle shadow where content continues. At the last row the shadow disappears, which reads as “you have seen everything”.',
    commonlyUsed: ['Tables and lists inside cards', 'Dropdown menus and popovers with long content', 'Sidebars and chat panels', 'Horizontal tab lists and chip rows'],
  },
  technical: {
    animationProperties: ['background-position of fixed and local gradients (technique one)', 'opacity of overlay elements (technique two)'],
    implementationTechniques: [
      'Four layered gradients with background-attachment: local (covers) and scroll (shadows)',
      'Cover gradients that match the container background; they must be updated with the theme',
      'Overlays positioned over each edge with pointer-events: none and opacity driven by scroll state',
      'A ResizeObserver so the state is correct before the first scroll and after resizing',
      'Optional: scroll-driven animations can fade overlay shadows without a scroll handler in supporting browsers',
    ],
    suggestedTiming: 'Immediate and continuous for the CSS technique; 120–200 ms opacity fades for overlays.',
    suggestedEasing: 'ease-out for the fade; none for the CSS technique.',
    performance: [
      'Layered backgrounds are cheap but are repainted while scrolling; keep gradients small and the number of layers low.',
      'The JavaScript variant should read scroll metrics in a passive handler and set state only when a boolean changes.',
      'Overlay opacity changes are composited.',
    ],
    accessibility: [
      'Shadows are a purely visual cue; they carry no information that is not available otherwise.',
      'The scroll container should be reachable by keyboard (tabindex="0" with a role and name) if it has no focusable content.',
      'Keep the cover colour in sync with the background in light and dark themes, or the cover becomes visible as a band.',
      'Do not rely on shadows alone to indicate hidden content when the content is critical; consider a visible “Show more” or pagination.',
    ],
    compatibility: [
      'background-attachment: local is supported in current browsers. The technique works only when the container background is a solid colour that the cover can match, and the content must not paint an opaque background over it.',
    ],
  },
  bestPractices: {
    whenToUse: ['Scrollable regions inside a larger page', 'Tables and lists with a fixed height', 'Horizontally scrolling rows or wide tables'],
    whenNotToUse: ['Full-page scrolling, where the browser provides its own affordance', 'Regions with an always-visible scrollbar that already signals scrollability', 'Containers whose background is an image or gradient'],
    recommendedBehavior: ['Keep shadows subtle and short (10–16 px)', 'Show them only on sides with more content', 'Match the cover to the surface colour', 'Leave sticky headers outside the shadow area or give them their own shadow'],
    commonMistakes: [
      'Hard-coding a white cover on a dark surface',
      'Rows with opaque backgrounds that hide the cover gradients',
      'Overlay shadows that block pointer events',
      'Heavy shadows that look like a separate layer',
      'Forgetting the horizontal axis on wide tables',
    ],
    mobile: ['Touch devices show overlay scrollbars only during scrolling, so edge shadows are especially valuable there.'],
    reducedMotion: 'The shadows are state, not motion. The CSS technique has no animation; the script variant shortens its fade to 100 ms under reduced motion.',
  },
  useCases: [
    { context: 'Finance', example: 'An invoice table that scrolls both ways inside a card.' },
    { context: 'Messaging', example: 'A conversation list with shadows above and below.' },
    { context: 'Navigation', example: 'A long dropdown menu that continues below the fold.' },
  ],
  references: [
    { title: 'Pure CSS scroll shadows (background-attachment: local)', url: 'https://lea.verou.me/blog/2012/04/background-attachment-local/', source: 'Lea Verou' },
    { title: 'CSS scroll-driven animations', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations', source: 'MDN' },
    { title: 'ResizeObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver', source: 'MDN' },
  ],
}

function implementation(config: ScrollShadowsConfig): ImplementationExample[] {
  const { strength, horizontal } = config
  const shadow = `rgb(0 0 0 / ${strength})`
  const css = `/* Technique 1 — CSS only. The container needs a solid background colour: --surface. */
.scroller {
  overflow: auto;
  background:
    /* covers: move with the content (local) */
    linear-gradient(var(--surface) 30%, transparent) top / 100% 36px no-repeat local,
    linear-gradient(transparent, var(--surface) 70%) bottom / 100% 36px no-repeat local,${horizontal ? `
    linear-gradient(to right, var(--surface) 30%, transparent) left / 36px 100% no-repeat local,
    linear-gradient(to left, var(--surface) 30%, transparent) right / 36px 100% no-repeat local,` : ''}
    /* shadows: stay on the edges (scroll) */
    radial-gradient(farthest-side at 50% 0, ${shadow}, transparent) top / 100% 14px no-repeat scroll,
    radial-gradient(farthest-side at 50% 100%, ${shadow}, transparent) bottom / 100% 14px no-repeat scroll${horizontal ? `,
    radial-gradient(farthest-side at 0 50%, ${shadow}, transparent) left / 14px 100% no-repeat scroll,
    radial-gradient(farthest-side at 100% 50%, ${shadow}, transparent) right / 14px 100% no-repeat scroll` : ''},
    var(--surface);
}
.scroller table { background: transparent; }   /* opaque rows would hide the covers */`
  const ts = `// Technique 2 — scroll state drives overlays (full control, state available to other UI).
const scroller = document.querySelector<HTMLElement>('.scroller')!
const overlays = {
  top: document.querySelector<HTMLElement>('.shadow-top')!,
  bottom: document.querySelector<HTMLElement>('.shadow-bottom')!,${horizontal ? `
  left: document.querySelector<HTMLElement>('.shadow-left')!,
  right: document.querySelector<HTMLElement>('.shadow-right')!,` : ''}
}

function update() {
  const { scrollTop, scrollHeight, clientHeight${horizontal ? ', scrollLeft, scrollWidth, clientWidth' : ''} } = scroller
  const edges = {
    top: scrollTop > 1,
    bottom: scrollTop < scrollHeight - clientHeight - 1,${horizontal ? `
    left: scrollLeft > 1,
    right: scrollLeft < scrollWidth - clientWidth - 1,` : ''}
  }
  for (const [side, el] of Object.entries(overlays)) el.style.opacity = edges[side as keyof typeof edges] ? '1' : '0'
}

scroller.addEventListener('scroll', update, { passive: true })
new ResizeObserver(update).observe(scroller)
update()`
  const overlayCss = `.scroller-wrap { position: relative; }
.shadow-top, .shadow-bottom${horizontal ? ', .shadow-left, .shadow-right' : ''} {
  position: absolute; pointer-events: none; opacity: 0; transition: opacity 160ms ease-out;
}
.shadow-top    { inset: 0 0 auto 0; height: 14px; background: linear-gradient(to bottom, ${shadow}, transparent); }
.shadow-bottom { inset: auto 0 0 0; height: 14px; background: linear-gradient(to top, ${shadow}, transparent); }${horizontal ? `
.shadow-left   { inset: 0 auto 0 0; width: 14px; background: linear-gradient(to right, ${shadow}, transparent); }
.shadow-right  { inset: 0 0 0 auto; width: 14px; background: linear-gradient(to left, ${shadow}, transparent); }` : ''}`
  return [
    { id: 'css', label: 'CSS only', language: 'css', code: css, explanation: 'Covers attached to the content hide the fixed shadows at the edges until the content scrolls.', notes: ['Replace --surface with the container background; rows and cells must not paint opaque backgrounds.'] },
    { id: 'overlay-css', label: 'CSS (overlays)', language: 'css', code: overlayCss, explanation: 'Styles for the script-driven variant: four edge overlays that are faded by opacity.' },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: `Derives which of the ${horizontal ? 'four' : 'two'} edges have more content and fades the matching overlays.` },
  ]
}

function prompt(config: ScrollShadowsConfig): string {
  return `Add scroll shadows to a scrollable invoice table inside a card.

Behaviour
- A soft shadow (about 14 px, black at ${config.strength} opacity) appears on the top and bottom edges ${config.horizontal ? 'and on the left and right edges of the wide table ' : ''}only where more content exists in that direction. At the start of the scroll range the shadow on that side is absent; at the end the opposite one disappears.
- Implementation: ${config.technique === 'css' ? 'CSS only, using layered gradients with background-attachment: local for the covers and scroll for the shadows; rows must not have opaque backgrounds, and the cover colour matches the surface in both themes.' : 'a small script measuring scrollTop, scrollLeft and the scrollable size (passive scroll listener plus ResizeObserver), toggling four pointer-events: none overlays with a 160 ms opacity fade.'}
- The table scrolls inside its own container with tabindex="0", role="region" and an accessible name.

Quality
- Match the cover colour to the background in light and dark themes.
- Keep the effect subtle; shadows must never block clicks.
- Reduced motion: shorten the overlay fade to 100 ms; the CSS technique has no animation.
- Also demonstrate the alternative technique so the trade-offs (control versus simplicity) are visible.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ScrollShadowsConfig>)
