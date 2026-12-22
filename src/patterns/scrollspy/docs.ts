import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ScrollspyConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Scrollspy highlights the entry of a table of contents (or any section navigation) that corresponds to the section currently being read, and updates as the user scrolls. Activating an entry scrolls to its section.',
    howItWorks:
      'Each section is observed with an IntersectionObserver. The observer’s root is the scrolling container itself, and a negative rootMargin shrinks the observed area to a thin band near the top, the activation line. Whichever section currently intersects that band, the first one in document order if there are several, is the active section. The matching link receives aria-current="true" and a sliding indicator moves to it. At the very end of the scroll range the last section is activated even if it never reaches the band. When a link is activated the container scrolls smoothly to the section; the highlight is locked on the destination during the scroll so it does not flicker through the sections in between, and focus moves to the section heading when the scroll ends.',
    trigger: 'Scrolling the content area, or activating a table-of-contents link.',
    whyUseful:
      'In long documents the table of contents doubles as a map: it shows where the reader is and how much remains, and lets them jump to another part without scrolling back.',
    userExperience:
      'The sidebar stays in view while the page scrolls, with the current section marked. Clicking an entry glides to its section and the marker is already there when you arrive.',
    commonlyUsed: ['API and product documentation', 'Long-form articles with sections', 'Settings pages with category navigation', 'Legal and policy documents'],
  },
  technical: {
    animationProperties: ['transform: translateY() and height for the sliding indicator', 'scrollTop for the smooth jump', 'color and background-color for the active link'],
    implementationTechniques: [
      'IntersectionObserver with root set to the scroll container and rootMargin such as "-20% 0px -75% 0px" to create an activation band',
      'A Set of currently intersecting section ids; the first in document order wins',
      'position: sticky on the table of contents inside the same scroll container',
      'aria-current="true" on the active link',
      'A lock during programmatic scrolling so the highlight does not follow intermediate sections',
      'Focus management: the section heading has tabindex="-1" and receives focus after the jump',
    ],
    suggestedTiming: '400–600 ms for the jump; 200–300 ms for the indicator.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) (ease-out).',
    performance: [
      'IntersectionObserver callbacks are batched off the scroll handler; avoid layout reads on every scroll event.',
      'The indicator moves with transform and height only. Measure link positions once per change, not per frame.',
      'Observe only the section elements, not every paragraph.',
    ],
    accessibility: [
      'aria-current="true" marks the active entry for assistive technology. “location” is also valid for the current location within a document; “true” is the generic value and is used here so the state is exposed consistently. Use "page" only for navigation between pages.',
      'Do not rely on colour alone: the demo combines colour with a position marker (the indicator).',
      'Moving focus to the heading after a jump lets keyboard and screen reader users continue reading from the right place; the heading needs tabindex="-1".',
      'The table of contents is a nav landmark with an accessible name such as “On this page”.',
      'Offset for sticky headers with scroll-margin-top or scroll-padding-top.',
      'Cancel the programmatic scroll if the user takes over with the wheel, touch or keyboard.',
    ],
    compatibility: ['IntersectionObserver is supported in all current browsers. Provide a scroll-position fallback only if you must support environments without it.'],
  },
  bestPractices: {
    whenToUse: ['Long pages with three or more sections', 'Documentation and reference material', 'Pages where readers navigate non-linearly'],
    whenNotToUse: ['Short pages, where all the sections are visible at once', 'Wizard-like flows where progress is explicit', 'Pages whose sections are shorter than the viewport so several are visible at once'],
    recommendedBehavior: ['Choose an activation line near the top third of the viewport', 'Lock the highlight during programmatic scrolling', 'Highlight the last section when the end is reached', 'Keep the table of contents sticky and scrollable if it is long'],
    commonMistakes: [
      'Observing against the viewport when the content scrolls in a nested container',
      'A band that is too tall, so two sections are active at once',
      'The last short section never becoming active',
      'Updating the URL hash on every scroll, which fills the history',
      'Highlight flicker while a click scroll passes through other sections',
    ],
    mobile: ['On narrow screens the table of contents often collapses into a menu or a sticky chip showing the current section; the same observer drives it.'],
    reducedMotion: 'The jump to a section is instant and the indicator changes position with a short opacity change instead of sliding; the active state and focus behaviour are unchanged.',
  },
  useCases: [
    { context: 'Documentation', example: 'A right-hand “On this page” list with the current heading highlighted.' },
    { context: 'Settings', example: 'Category links that follow a long preferences page.' },
    { context: 'Legal', example: 'A sticky list of clauses for terms and conditions.' },
  ],
  references: [
    { title: 'Intersection Observer API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API', source: 'MDN' },
    { title: 'aria-current', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current', source: 'MDN' },
    { title: 'scroll-margin-top', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top', source: 'MDN' },
  ],
}

function implementation(config: ScrollspyConfig): ImplementationExample[] {
  const { activationLine, scrollMs, indicator } = config
  const bottom = Math.max(0, 100 - activationLine - 5)
  const html = `<div class="docs" id="scroller" style="overflow-y:auto">
  <nav aria-label="On this page" class="toc">
    <ul>
      <li><a href="#introduction">Introduction</a></li>
      <li><a href="#installation">Installation</a></li>
      <!-- … -->
    </ul>${indicator ? '\n    <span class="toc__indicator" aria-hidden="true"></span>' : ''}
  </nav>
  <article>
    <section id="introduction" data-section><h2 tabindex="-1">Introduction</h2>…</section>
    <section id="installation" data-section><h2 tabindex="-1">Installation</h2>…</section>
  </article>
</div>`
  const css = `.toc { position: sticky; top: 0; align-self: flex-start; }
.toc a[aria-current='true'] { color: #1f6ac6; }${indicator ? `
.toc__indicator {
  position: absolute; left: 0; width: 2px; border-radius: 1px; background: #2a78d6;
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), height 260ms cubic-bezier(0.22, 1, 0.36, 1);
}` : `
.toc a[aria-current='true'] { background: rgb(42 120 214 / 0.1); }`}
section { scroll-margin-top: 12px; }

@media (prefers-reduced-motion: reduce) {
  .toc__indicator { transition: none; }
}`
  const ts = `const scroller = document.getElementById('scroller')!
const links = new Map(
  Array.from(document.querySelectorAll<HTMLAnchorElement>('.toc a')).map((a) => [a.hash.slice(1), a]),
)
const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'))
const visible = new Set<string>()
let locked = false

function setActive(id: string) {
  for (const [key, link] of links) {
    if (key === id) link.setAttribute('aria-current', 'true')
    else link.removeAttribute('aria-current')
  }
}

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const id = entry.target.id
    entry.isIntersecting ? visible.add(id) : visible.delete(id)
  }
  if (locked) return
  const first = sections.find((s) => visible.has(s.id))
  if (first) setActive(first.id)
}, {
  root: scroller,                                   // the scroll container, not the viewport
  rootMargin: '-${activationLine}% 0px -${bottom}% 0px',   // a thin band ${activationLine}% from the top
})
sections.forEach((s) => observer.observe(s))

// Activating a link: smooth scroll, keep the highlight on the destination, then move focus.
document.querySelector('.toc')!.addEventListener('click', (event) => {
  const link = (event.target as HTMLElement).closest('a')
  if (!link) return
  event.preventDefault()
  const section = document.getElementById(link.hash.slice(1))!
  // Distance of the section from the top of the scroller, whatever its offsetParent is.
  const top = scroller.scrollTop + section.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 12
  const focusHeading = () => section.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  setActive(section.id)
  if (Math.abs(top - scroller.scrollTop) < 1) return focusHeading()   // nothing to scroll: scrollend would never come
  locked = true
  scroller.scrollTo({ top, behavior: ${scrollMs > 0 ? "'smooth'" : "'auto'"} })
  scroller.addEventListener('scrollend', () => {
    locked = false
    focusHeading()
  }, { once: true })   // feature-detect scrollend or use a tween that reports completion
})`
  return [
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'A sticky navigation landmark next to sections that have headings with tabindex="-1".' },
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: `Active styling driven by aria-current${indicator ? ', plus a sliding indicator' : ''}.` },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: `IntersectionObserver rooted at the container with an activation band at ${activationLine}% and a lock during the ${scrollMs} ms jump.`, notes: ['scrollend is not available everywhere; a tween that reports completion, or a short timeout fallback, avoids depending on it.'] },
  ]
}

function prompt(config: ScrollspyConfig): string {
  return `Build a documentation page with a scrollspy table of contents.

Layout
- The page scrolls inside its own container (not the window). A sticky "On this page" navigation lists seven sections (Introduction, Installation, Configuration, Authentication, Webhooks, Rate limits, Error handling) beside the article.

Behaviour
- Use an IntersectionObserver with root set to the scroll container and rootMargin "-${config.activationLine}% 0px -${Math.max(0, 100 - config.activationLine - 5)}% 0px". The first section in document order that intersects the band is active. When the scroll reaches the end, the last section is active.
- The active link has aria-current="true"${config.indicator ? ' and an indicator bar slides to it (transform and height, 260 ms ease-out)' : ' and a tinted background'}.
- Activating a link scrolls the container to the section over ${config.scrollMs} ms with an ease-out curve, locks the highlight on the destination while scrolling, and then moves focus to the section heading (tabindex="-1", preventScroll). Wheel, touch or key input cancels the animation.

Accessibility
- The table of contents is a nav landmark with an accessible name. Do not rely on colour alone. Respect prefers-reduced-motion with an instant jump and a fade instead of a slide.
- Use scroll-margin-top so headings are not covered by sticky UI.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ScrollspyConfig>)
