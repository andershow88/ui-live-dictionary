import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SmoothScrollingConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Smooth scrolling animates the movement between anchor sections inside a scrollable interface instead of jumping. It is most useful for in-page navigation such as a table of contents, where the animation shows how far and in which direction the target lies.',
    howItWorks:
      'Activating an anchor link is intercepted. The target scroll position is computed from the section’s offset minus a top offset, and the container’s scroll position is animated there over a fixed duration with an easing curve. The active table-of-contents entry is locked to the destination during the animation so the highlight does not flicker through intermediate sections. When the animation ends, focus moves to the section heading so keyboard users continue from the right place. Any wheel, touch, keyboard or scrollbar input cancels the animation immediately. In the browser, the same effect is available without code through the CSS property scroll-behavior: smooth or Element.scrollIntoView({ behavior: "smooth" }); a script tween is only needed to control duration and easing.',
    trigger: 'Activating an in-page link (click, tap or Enter) that targets a section of a scroll container.',
    whyUseful:
      'A short animation preserves spatial context: the reader sees that Deployment sits below Configuration and can build a mental map of the document. An instant jump is disorienting, particularly on long pages.',
    userExperience:
      'Navigation feels like moving along the page rather than teleporting. The user stays in control: ordinary scrolling is never altered, and moving the wheel stops the animation.',
    commonlyUsed: ['Documentation tables of contents', 'Single-page marketing sites', 'Settings pages with section links', 'Long-form articles with “jump to” links'],
  },
  technical: {
    animationProperties: ['scrollTop (scroll position of the container)', 'Easing curve over a fixed duration'],
    implementationTechniques: [
      'CSS scroll-behavior: smooth on the scrolling container (native, no duration control)',
      'Element.scrollIntoView({ behavior: "smooth" }) and Element.scrollTo({ top, behavior: "smooth" })',
      'A requestAnimationFrame tween of scrollTop for control over duration and easing',
      'scroll-margin-top / scroll-padding-top to leave space above the target for sticky headers',
      'Scroll spy: derive the active section from scroll position, but lock it to the destination during programmatic scrolling',
      'Cancelling the animation on wheel, touchstart, keydown and scrollbar pointerdown',
    ],
    suggestedTiming: '300–700 ms. Very long distances can justify slightly longer animations, but anything above about a second starts to feel like waiting.',
    suggestedEasing: 'An ease-in-out or expressive ease-out curve; the movement should accelerate and settle without a hard stop.',
    performance: [
      'Scrolling by script does not trigger layout; update scrollTop once per frame at most.',
      'Do not read layout (offsetTop, getBoundingClientRect) on every frame; compute the target once before the animation starts.',
      'In a scroll spy, avoid expensive work in the scroll handler; compare cached section offsets or use IntersectionObserver.',
    ],
    accessibility: [
      'Respect prefers-reduced-motion: reduce by jumping instantly. Browsers do not disable scroll-behavior: smooth for you; wrap it in a prefers-reduced-motion: no-preference media query.',
      'Keep the links real anchors (href="#section") so they work without JavaScript, can be opened in a new tab and are announced as links.',
      'After the scroll, move focus to the target heading (tabindex="-1") so that the next Tab press continues from the new location, as a native anchor jump would do.',
      'Never remove the user’s ability to interrupt the animation.',
    ],
    compatibility: [
      'scroll-behavior and scrollIntoView / scrollTo with a behavior option are supported in current major browsers. Check the MDN compatibility table for older versions and for options such as scrollend.',
    ],
  },
  bestPractices: {
    whenToUse: ['In-page navigation between sections of a long document', 'Jump links between distant parts of a settings or documentation page', 'Return-to-top controls'],
    whenNotToUse: ['Between unrelated pages or views, where a transition or no animation is more appropriate', 'Very short pages where a jump is easy to follow', 'As a replacement for the browser’s own wheel and touch scrolling'],
    recommendedBehavior: ['Animate only programmatic scrolls from explicit actions such as clicking an anchor link', 'Keep durations under about 700 ms and let any input interrupt them', 'Leave room above the target for sticky headers', 'Keep the address, highlight and focus in sync with the destination'],
    commonMistakes: [
      'Scroll hijacking: overriding the wheel or touch scroll with custom inertia, snapping or smoothing. It changes the speed and feel the user has configured in their device, breaks trackpad and keyboard expectations, makes pages hard to read when wheel deltas are replayed with a delay, and can be disorienting or nauseating for some users.',
      'Preventing the browser’s default for wheel or touch events without a clear need, which also removes passive scrolling optimisations.',
      'Not stopping the animation when the user scrolls, so the page fights the user.',
      'Animating with a fixed speed over a huge distance, which makes long jumps tedious.',
      'Forgetting to move focus or update the URL, so keyboard and sharing behaviour differ from a normal anchor.',
    ],
    mobile: ['Touch scrolling already has native momentum; do not replace it. Animate only programmatic jumps, and keep the duration short because the user may start scrolling at any moment.'],
    reducedMotion: 'Jump instantly to the target (and still move focus). With CSS, enable scroll-behavior: smooth only inside @media (prefers-reduced-motion: no-preference).',
  },
  useCases: [
    { context: 'Documentation', example: 'A sticky “On this page” list that scrolls to a heading and highlights the current section.' },
    { context: 'Landing pages', example: 'A header link “Pricing” that glides to the pricing section.' },
    { context: 'Settings', example: 'A sidebar that moves between long groups of settings on one page.' },
  ],
  interpretationNote:
    '“Smooth scrolling” is the name of the CSS behaviour (scroll-behavior: smooth) and is used here for animated movement between anchor sections. It is distinct from “smooth scroll libraries” that replace the browser’s wheel scrolling with custom inertia; that technique is scroll hijacking and is deliberately not demonstrated.',
  references: [
    { title: 'scroll-behavior', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-behavior', source: 'MDN' },
    { title: 'Element.scrollIntoView()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView', source: 'MDN' },
    { title: 'Element.scrollTo()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTo', source: 'MDN' },
    { title: 'scroll-margin-top', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.3.3: Animation from Interactions', url: 'https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html', source: 'W3C' },
  ],
}

const KEYWORDS: Record<string, string> = {
  linear: '0, 0, 1, 1',
  ease: '0.25, 0.1, 0.25, 1',
  'ease-in': '0.42, 0, 1, 1',
  'ease-out': '0, 0, 0.58, 1',
  'ease-in-out': '0.42, 0, 0.58, 1',
}

/** The four control values of a CSS easing, for generated code. */
function bezierArgs(easing: string) {
  const match = easing.match(/^cubic-bezier\(([^)]+)\)$/)
  return match ? match[1].trim() : (KEYWORDS[easing] ?? KEYWORDS['ease-in-out'])
}

function css(config: SmoothScrollingConfig): string {
  return `/* Native smooth scrolling: simplest option, but the duration and easing are chosen by the browser. */
@media (prefers-reduced-motion: no-preference) {
  .scroller { scroll-behavior: smooth; }
}

/* Leave room above anchor targets (for example for a sticky header). */
.scroller section { scroll-margin-top: ${config.offset}px; }`
}

function implementation(config: SmoothScrollingConfig): ImplementationExample[] {
  const { duration, easing, offset, moveFocus } = config
  const ts = `// Minimal CSS-style cubic-bezier easing (solves x(u) = t by bisection).
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, u: number) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u ** 2 * b + u ** 3
  return (t: number) => {
    let lo = 0, hi = 1
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (at(x1, x2, mid) < t) lo = mid; else hi = mid }
    return at(y1, y2, (lo + hi) / 2)
  }
}

const scroller = document.querySelector<HTMLElement>('.scroller')!
const DURATION = ${duration}   // ms
const OFFSET = ${offset}       // px left above the section
const EASING = cubicBezier(${bezierArgs(easing)})
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

let frame = 0
function cancel() { cancelAnimationFrame(frame); frame = 0 }

function scrollToSection(section: HTMLElement) {
  cancel()
  const max = scroller.scrollHeight - scroller.clientHeight
  const target = Math.max(0, Math.min(max, section.offsetTop - OFFSET))   // scroller must be the offsetParent (position: relative)
  const from = scroller.scrollTop
  const done = () => {${moveFocus ? "\n    section.querySelector<HTMLElement>('h2, h3')?.focus({ preventScroll: true })   // heading has tabindex=\"-1\"" : ''}
  }

  if (reduceMotion || ${duration} <= 0) { scroller.scrollTop = target; return done() }

  const start = performance.now()
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / DURATION)
    scroller.scrollTop = from + (target - from) * EASING(t)
    if (t < 1) frame = requestAnimationFrame(tick)
    else { frame = 0; done() }
  }
  frame = requestAnimationFrame(tick)
}

// Real anchors keep working without JavaScript; enhance them.
document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const section = document.querySelector<HTMLElement>(link.hash)
    if (!section) return
    event.preventDefault()
    scrollToSection(section)
    history.pushState(null, '', link.hash)
  })
})

// Never fight the user: any input cancels the animation.
for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const) {   // pointerdown also covers the scrollbar
  scroller.addEventListener(type, cancel, { passive: true })
}

`
  const native = `// Native smooth scroll, no custom tween. Duration and easing are chosen by the browser.
document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const section = document.querySelector<HTMLElement>(link.hash)
    if (!section) return
    event.preventDefault()
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    section.scrollIntoView({ behavior, block: 'start' })   // honours scroll-margin-top (${offset}px)
    history.pushState(null, '', link.hash)
  })
})`
  const react = `import { useRef } from 'react'

const DURATION = ${duration}
const OFFSET = ${offset}

// easing maps 0..1 to 0..1, e.g. the cubicBezier() helper from the TypeScript tab.
export function useSmoothSectionScroll(easing: (t: number) => number) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const frame = useRef(0)

  const cancel = () => { cancelAnimationFrame(frame.current); frame.current = 0 }

  function scrollToSection(id: string) {
    const scroller = scrollerRef.current
    const section = scroller?.querySelector<HTMLElement>(\`[data-section="\${id}"]\`)
    if (!scroller || !section) return
    cancel()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const max = scroller.scrollHeight - scroller.clientHeight
    const target = Math.max(0, Math.min(max, section.offsetTop - OFFSET))
    const from = scroller.scrollTop
    if (reduce || DURATION <= 0) { scroller.scrollTop = target; return }
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION)
      scroller.scrollTop = from + (target - from) * easing(t)
      frame.current = t < 1 ? requestAnimationFrame(tick) : 0${moveFocus ? `
      if (t >= 1) section.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true })` : ''}
    }
    frame.current = requestAnimationFrame(tick)
  }

  // Attach to the scroller: onWheel={cancel} onTouchStart={cancel} onKeyDown={cancel}
  return { scrollerRef, scrollToSection, cancel }
}`
  return [
    { id: 'css', label: 'CSS', language: 'css', code: css(config), explanation: 'The native, declarative version. Browsers animate the scroll themselves, so duration and easing cannot be set.' },
    { id: 'native', label: 'scrollIntoView', language: 'ts', code: native, explanation: 'Progressive enhancement of anchor links with the native smooth behaviour and reduced-motion handling.' },
    { id: 'typescript', label: 'TypeScript tween', language: 'ts', code: ts, explanation: 'A scroll tween with a configurable duration and easing that is cancelled by user input.', notes: ['The scroller must be the offsetParent of the sections (position: relative) for offsetTop to be relative to it.'] },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'The tween as a hook; wire cancel to wheel, touch and key events on the scroller.' },
  ]
}

function prompt(config: SmoothScrollingConfig): string {
  const { duration, easing, offset, moveFocus } = config
  return `Implement smooth anchor scrolling inside a scrollable documentation page with a table of contents.

Behaviour
- Clicking a table-of-contents link (a real <a href="#section"> anchor) scrolls the scroll container to that section instead of jumping. Intercept the click with preventDefault and animate scrollTop from its current value to (section offset - ${offset}px) over ${duration} ms with the easing ${easing}. Clamp the target to the scrollable range.
- The active table-of-contents entry (aria-current="location") is derived from the scroll position, but during the animation it is locked to the destination so the highlight does not flicker through intermediate sections.
- ${moveFocus ? 'After the animation completes, move focus to the target heading (tabindex="-1", preventScroll) so the next Tab press continues from the destination.' : 'Do not move focus after scrolling.'}
- Update the URL hash for the destination so the link can be shared.
- Any wheel, touchstart, keydown or scrollbar interaction immediately cancels the animation. Never override or reimplement the user's ordinary wheel or touch scrolling (no scroll hijacking).

Accessibility
- With prefers-reduced-motion: reduce, jump instantly (${duration > 0 ? 'duration 0' : 'as configured'}) while still updating focus and highlight.
- The links must still work as normal anchors without JavaScript.
- Use scroll-margin-top: ${offset}px on sections so native anchor navigation leaves the same space.

Performance
- Compute the target once before starting; update scrollTop once per animation frame; no layout reads per frame.

Mention the native alternatives (scroll-behavior: smooth, scrollIntoView({ behavior: 'smooth' })) and when a custom tween is justified (control over duration and easing).`
}

export { documentation, implementation, prompt, css }

void ({ documentation, implementation, prompt, css } satisfies DocsModule<SmoothScrollingConfig>)
