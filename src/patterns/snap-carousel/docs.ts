import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { SnapCarouselConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A scroll-snap carousel is a horizontal row of cards inside its own scroll container. CSS scroll snapping makes the row come to rest with a card aligned to the container edge instead of stopping at an arbitrary position.',
    howItWorks:
      'The scroll container sets scroll-snap-type on the x axis; each card sets scroll-snap-align. After any scroll gesture (touch swipe, trackpad, wheel, drag, keyboard) the browser settles on the nearest snap position. Previous and next buttons call scrollTo() by one page, and a scroll listener derives the current page for the dots and for the disabled state of the buttons. A card width that leaves part of the next card visible signals that there is more to scroll.',
    trigger: 'Swiping, dragging, trackpad or wheel scrolling, arrow keys, the previous and next buttons or a pagination dot.',
    whyUseful:
      'It presents more items than fit on screen without a page change, keeps every card fully legible when the row stops, and works with native scrolling, so momentum, touch and assistive technology behave as users expect.',
    userExperience: 'The row glides and settles with a card flush at the edge; the sliver of the next card invites another swipe, and the dots show where you are.',
    commonlyUsed: ['Recommended content rows in streaming and shopping apps', 'Image galleries and story strips on mobile', 'Feature highlights and testimonials', 'Onboarding cards'],
  },
  technical: {
    animationProperties: ['scrollLeft (native scrolling)', 'scroll-behavior: smooth or scrollTo({ behavior: "smooth" })', 'width of the active pagination dot'],
    implementationTechniques: [
      'scroll-snap-type: x mandatory (or proximity) on the scroller and scroll-snap-align: start on each card',
      'Card width as a fraction of the container minus a "peek" so the next card is partly visible',
      'scrollTo({ left, behavior }) for the buttons and dots; the target is the offsetLeft of the first card of a page',
      'A scroll listener that derives page, start and end state; update React state only when these values change',
      'aria-disabled instead of disabled on the buttons, so focus is not lost when the end is reached',
      'Optional pointer drag for mouse users: switch snapping off while dragging, then scroll to the nearest card on release',
    ],
    suggestedTiming: 'Smooth scrolling is timed by the browser. Keep the dot transition around 150–200 ms.',
    suggestedEasing: 'Leave scroll easing to the browser. For the dot indicator use ease-out.',
    performance: [
      'Scrolling and snapping are handled by the browser’s scrolling thread or compositor; there is no JavaScript on the hot path except the scroll listener.',
      'Keep the scroll listener cheap: read scrollLeft and clientWidth, and set state only when the derived page changes.',
      'Use lazy loading and fixed dimensions for images so cards do not shift while scrolling.',
    ],
    accessibility: [
      'Give the region a role of region (or group) with aria-roledescription="carousel" and an accessible name; label each slide, for example "3 of 8".',
      'Make the scroll container focusable (tabindex="0") with a visible focus indicator, and support Left and Right Arrow, Home and End.',
      'Do not autoplay. Moving content that cannot be paused is a barrier (WCAG pause, stop, hide); a user-driven row needs no pause control.',
      'Previous and next buttons need accessible names and must be at least 24 × 24 CSS pixels.',
      'Announce the page through a polite live region or visible text such as "Page 2 of 4".',
      'Off-screen cards that contain links or buttons are still focusable; focusing one scrolls it into view, which is the expected behaviour.',
    ],
    compatibility: [
      'CSS scroll snapping is a long-standing, widely implemented feature, but the details of how the browser settles after programmatic scrolling and how it combines with smooth scrolling differ; test the behaviour in the browsers you support.',
      'scroll-snap-stop, scroll-padding and scroll-margin refine the behaviour; feature-detect before relying on newer additions.',
    ],
  },
  bestPractices: {
    whenToUse: ['Browsing a collection where people scan, not read in sequence', 'Space is limited, especially on mobile', 'Items are self-contained cards of similar size'],
    whenNotToUse: ['Critical content that every user must see (do not hide it off-screen)', 'A single, long reading flow', 'Items people need to compare side by side (use a grid)'],
    recommendedBehavior: [
      'Show part of the next card so the affordance is visible without instructions',
      'Disable previous and next at the ends and show the current position',
      'Prefer mandatory snapping for uniform cards and proximity for rows with mixed content',
      'Never autoplay; if you must auto-advance, provide a pause control and stop on focus and hover',
    ],
    commonMistakes: [
      'Hiding the scrollbar and giving no other affordance that the row scrolls',
      'Using disabled on the buttons so keyboard focus is lost at the first and last page',
      'Autoplaying or looping the row, which makes it hard to read and to operate',
      'Snapping with large cards on a narrow screen so mandatory snapping traps the user between very long steps',
      'Reading layout on every scroll event without throttling state updates',
    ],
    mobile: ['Native touch scrolling with snapping feels natural; keep touch-action permissive so vertical page scrolling still works from the row.'],
    reducedMotion:
      'With reduced motion the buttons and dots scroll with behavior: "auto" so the row jumps to the target instead of gliding, and the dot width change is instant. Direct manipulation (dragging or swiping) keeps working.',
  },
  useCases: [
    { context: 'Outdoor and travel apps', example: 'A row of recommended trails with a peek of the next card.' },
    { context: 'Streaming and shopping', example: 'Horizontal shelves of titles or products.' },
    { context: 'Onboarding', example: 'Feature cards that users swipe through at their own pace.' },
  ],
  references: [
    { title: 'CSS scroll snap', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_snap', source: 'MDN' },
    { title: 'Carousel pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/carousel/', source: 'WAI-ARIA APG' },
    { title: 'Element.scrollTo()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTo', source: 'MDN' },
    { title: 'Understanding SC 2.2.2: Pause, Stop, Hide', url: 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html', source: 'W3C' },
  ],
}

function implementation(config: SnapCarouselConfig) {
  const { perPage, peek, gap, strictness } = config
  const basis = `calc((100% - ${peek}px - ${perPage * gap}px) / ${perPage})`
  return [
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: `Pure CSS snapping: ${perPage} card${perPage > 1 ? 's' : ''} per page with ${peek} px of the next card visible, ${strictness} snapping.`,
      code: `.carousel {
  display: flex;
  gap: ${gap}px;
  overflow-x: auto;
  scroll-snap-type: x ${strictness};
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}
.carousel::-webkit-scrollbar { display: none; }

.carousel > .card {
  flex: 0 0 ${basis};
  scroll-snap-align: start;
}

.carousel:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }

@media (prefers-reduced-motion: no-preference) {
  .carousel { scroll-behavior: smooth; }
}`,
    },
    {
      id: 'react-ts',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: 'Buttons scroll by one page; the page and end states are derived from the scroll position.',
      code: `import { useCallback, useRef, useState } from 'react'

const PER_PAGE = ${perPage}
const PEEK = ${peek}

export function Carousel({ items }: { items: { id: string; title: string }[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState({ page: 0, atStart: true, atEnd: false })
  const pages = Math.ceil(items.length / PER_PAGE)

  const read = useCallback(() => {
    const el = ref.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    const atEnd = el.scrollLeft >= max - 1
    const page = atEnd ? pages - 1 : Math.round(el.scrollLeft / (el.clientWidth - PEEK))
    setState((s) => (s.page === page && s.atEnd === atEnd && s.atStart === (el.scrollLeft <= 1) ? s : { page, atStart: el.scrollLeft <= 1, atEnd }))
  }, [pages])

  const goTo = (page: number) => {
    const el = ref.current
    const target = el?.children[Math.max(0, Math.min(pages - 1, page)) * PER_PAGE] as HTMLElement | undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el?.scrollTo({ left: target?.offsetLeft ?? 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <section aria-roledescription="carousel" aria-label="Featured trails">
      <button aria-label="Previous page" aria-disabled={state.atStart} onClick={() => !state.atStart && goTo(state.page - 1)} />
      <button aria-label="Next page" aria-disabled={state.atEnd} onClick={() => !state.atEnd && goTo(state.page + 1)} />
      <div
        ref={ref}
        className="carousel"
        tabIndex={0}
        onScroll={read}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); goTo(state.page + 1) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(state.page - 1) }
        }}
        style={{ position: 'relative' }}
      >
        {items.map((item, i) => (
          <div key={item.id} className="card" role="group" aria-roledescription="slide" aria-label={\`\${i + 1} of \${items.length}\`}>
            {item.title}
          </div>
        ))}
      </div>
      <p aria-live="polite">Page {state.page + 1} of {pages}</p>
    </section>
  )
}`,
      notes: ['The scroller needs position: relative so offsetLeft is measured from it.'],
    },
  ]
}

function prompt(config: SnapCarouselConfig) {
  return `Build a horizontal scroll-snap carousel of cards (a "Scroll-Snap Carousel") in React and TypeScript.

Layout: a flex row in its own scroll container with overflow-x: auto, scroll-snap-type: x ${config.strictness} and scroll-snap-align: start on each card. Show ${config.perPage} card${config.perPage > 1 ? 's' : ''} per page with a gap of ${config.gap} px, and size the cards so that ${config.peek} px of the next card stay visible as an affordance. Hide the scrollbar visually but keep the container scrollable by touch, trackpad, wheel and keyboard.

Controls: previous and next buttons that scroll by one page with scrollTo({ left, behavior: 'smooth' }), using aria-disabled (not disabled) and a lowered opacity at the first and last page; pagination dots that reflect the page derived from scrollLeft and jump to a page when pressed (accessible names "Go to page N", aria-current on the active one); visible text "Page N of M" in a polite live region.

Keyboard: the scroller is focusable with a visible ring; Left and Right Arrow move one page, Home and End go to the first and last page.

Do not autoplay. Respect prefers-reduced-motion by scrolling with behavior: 'auto'. The region has aria-roledescription="carousel" and an accessible name; every card is a group with aria-roledescription="slide" and a label such as "3 of 8".

Style with calm, rounded cards, subtle borders and design tokens for colour.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<SnapCarouselConfig>)
