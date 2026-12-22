import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { StickyNavigationConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Sticky navigation keeps a header or navigation bar within reach while the content below it scrolls. Variants adapt the bar to scrolling: it can stay fixed, hide while the user reads downward, return when they scroll up, shrink after a short scroll, or become translucent so the content shows through.',
    howItWorks:
      'The bar uses position: sticky with top: 0 inside the scrolling container, so the browser keeps it pinned without any scripting. The behavioural variants add a small scroll handler: it measures the scroll offset, accumulates movement in the current direction and only reacts once the accumulated distance passes a threshold, so tiny jitters and trackpad bounce do not toggle the bar. “Hide on scroll down” hides the bar and returns it only at the top of the content; “Reveal on scroll up” (often called headroom) additionally brings it back on the first upward scroll. “Condensed” reduces the bar’s visual height after a scroll offset without changing the layout box, so the content does not jump. “Translucent” fades the background and applies backdrop-filter once content passes beneath.',
    trigger: 'Scroll offset and scroll direction of the content area.',
    whyUseful:
      'Navigation that is always within reach saves a long scroll back to the top, while auto-hiding variants return screen space to the content on small viewports.',
    userExperience:
      'The bar feels like a stable frame around the content. Hiding variants make reading feel roomier and respond to intent: moving up usually means “I want to go somewhere”.',
    commonlyUsed: ['Documentation and article pages', 'Dashboards and admin consoles', 'E-commerce category pages', 'Mobile web apps where vertical space is scarce'],
  },
  technical: {
    animationProperties: ['transform: translate3d() for hiding', 'height or scale for condensing', 'background-color, box-shadow and backdrop-filter for translucency'],
    implementationTechniques: [
      'position: sticky; top: 0 on the bar inside the scroll container (the nearest scrolling ancestor is the sticky containing context)',
      'Direction detection with an accumulated delta and a reversal reset',
      'Hiding with a transform on the sticky element so its layout space is preserved',
      'Condensing a visual layer inside a fixed-height wrapper to avoid layout shifts and scroll feedback loops',
      'backdrop-filter: blur() with a semi-transparent background for translucent bars',
    ],
    suggestedTiming: '200–300 ms for hide, reveal and condense transitions; a direction threshold of 6–12 px.',
    suggestedEasing: 'An ease-out curve such as cubic-bezier(0.22, 1, 0.36, 1); the bar should leave and arrive quickly.',
    performance: [
      'Prefer transform and opacity for hiding; avoid animating top or margin.',
      'Do not change the layout height of a sticky bar based on scroll offset; that shifts the content and can retrigger the scroll handler.',
      'Backdrop blur is comparatively expensive on large bars and on low-powered devices; keep the blur radius moderate and consider a solid fallback.',
      'The scroll handler only does arithmetic, but keep state updates conditional so React does not re-render on every scroll event.',
    ],
    accessibility: [
      'When the bar is hidden, move it out of the accessibility tree and tab order (visibility: hidden after the transition) and reveal it again before the keyboard moves into it (when the scroll area is focused and on Tab), because a hidden bar cannot take focus.',
      'A sticky bar can cover the focused element when tabbing or following anchor links; use scroll-padding-top (or scroll-margin-top) equal to the bar height.',
      'Provide a visible way to reach navigation without scrolling up, for example a skip link or keyboard shortcut, if the bar hides.',
      'Keep translucent backgrounds above the WCAG contrast thresholds for the content that can pass beneath; text over a blurred background can fail contrast.',
      'With prefers-reduced-motion: reduce, replace the sliding motion with a short fade or an instant change.',
    ],
    compatibility: [
      'position: sticky is supported in all current major browsers; it fails if an ancestor between the bar and the scroll container sets overflow other than visible.',
      'backdrop-filter is supported in current major browsers; provide an opaque or semi-opaque background for environments without it.',
    ],
  },
  bestPractices: {
    whenToUse: ['Long pages where people move between sections frequently', 'Applications where primary navigation or actions must stay reachable', 'Small viewports where a hide/reveal bar recovers reading space'],
    whenNotToUse: ['Pages with very little vertical space where even a slim bar is costly (for example landscape phones)', 'Short pages that fit in one screen', 'Content that is mostly read linearly without navigating, unless the bar hides'],
    recommendedBehavior: ['Keep the bar slim (48–64 px), and condense or hide it rather than let it dominate', 'Use a small threshold and reveal on the first meaningful upward scroll', 'Always show the bar at the top and when a control inside it takes focus', 'Account for the bar with scroll-padding-top'],
    commonMistakes: [
      'Hiding the bar on tiny scroll movements, which makes it flicker',
      'Resizing the layout box of the bar while scrolling, which makes the page jump',
      'Covering anchor targets and focused elements with the bar',
      'Making the bar tall and heavy on mobile, leaving little room for content',
      'Hiding the bar permanently on scroll down with no quick way back',
    ],
    mobile: ['On touch devices the browser’s own toolbars also hide and show while scrolling; avoid animating against them and keep the bar compact. Prefer reveal-on-scroll-up over a bar that is always visible.'],
    reducedMotion: 'Fade the bar instead of sliding it, or switch to the always-visible variant and change appearance without motion.',
  },
  useCases: [
    { context: 'Documentation', example: 'A pinned header with search and section links that condenses after the first screen.' },
    { context: 'Mobile web', example: 'A header that disappears while reading and returns when the user scrolls up.' },
    { context: 'Marketing sites', example: 'A transparent header over a hero that turns into a blurred bar once the page scrolls.' },
  ],
  interpretationNote:
    '“Sticky nav” is shorthand for a sticky (pinned) navigation bar, named after CSS position: sticky. The five variants in the source description are all shown through one parameter. “Reveal on scroll up” is also widely called headroom after the headroom.js library, which popularised it.',
  references: [
    { title: 'position', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/position', source: 'MDN' },
    { title: 'backdrop-filter', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter', source: 'MDN' },
    { title: 'scroll-padding-top', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-padding-top', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.4.11: Focus Not Obscured (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html', source: 'W3C' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

const LABEL: Record<string, string> = {
  always: 'Always sticky',
  'hide-down': 'Hide on scroll down',
  'reveal-up': 'Reveal on scroll up',
  condensed: 'Condensed header',
  translucent: 'Translucent header',
}

function implementation(config: StickyNavigationConfig): ImplementationExample[] {
  const { behavior, threshold, condenseAt, duration } = config
  const hides = behavior === 'hide-down' || behavior === 'reveal-up'
  const css = `/* ${LABEL[behavior] ?? behavior} */
.scroller { overflow-y: auto; scroll-padding-top: 64px; }

.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  height: 64px;               /* layout box never changes */${behavior === 'translucent' ? '\n  margin-bottom: -64px;       /* let the hero sit beneath the bar */' : ''}${hides ? `
  transition: transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${duration}ms;` : ''}
}
${hides ? `.site-header[data-hidden='true'] {
  transform: translateY(-100%);
  visibility: hidden;         /* out of the tab order and accessibility tree */
}
.site-header[data-hidden='false'] { transition-delay: 0s; }
` : ''}
.site-header__bar {
  height: 64px;
  background: var(--surface, #fff);
  transition: height ${duration}ms ease-out, background-color ${duration}ms ease-out, box-shadow ${duration}ms ease-out;
}
${behavior === 'condensed' ? `.site-header[data-condensed='true'] .site-header__bar { height: 44px; }
` : ''}${behavior === 'translucent' ? `.site-header__bar { background: transparent; }
.site-header[data-condensed='true'] .site-header__bar {
  background: color-mix(in srgb, var(--surface, #fff) 65%, transparent);
  -webkit-backdrop-filter: blur(20px) saturate(1.5);
  backdrop-filter: blur(20px) saturate(1.5);
  box-shadow: 0 1px 0 rgb(0 0 0 / 0.06);
}
@supports not (backdrop-filter: blur(1px)) {
  .site-header[data-condensed='true'] .site-header__bar { background: var(--surface, #fff); }
}
` : ''}${behavior === 'always' ? `.site-header[data-scrolled='true'] .site-header__bar { box-shadow: 0 1px 0 rgb(0 0 0 / 0.06), 0 6px 16px rgb(0 0 0 / 0.05); }
` : ''}
@media (prefers-reduced-motion: reduce) {
  .site-header, .site-header__bar { transition-duration: 0ms; }
}`
  const ts = `const scroller = document.querySelector<HTMLElement>('.scroller')!
const header = document.querySelector<HTMLElement>('.site-header')!

const THRESHOLD = ${threshold}     // px of movement in one direction before reacting
const CONDENSE_AT = ${condenseAt}   // px scroll offset
const BEHAVIOR = '${behavior}'

let lastY = scroller.scrollTop
let accumulated = 0
let lastSign = 0

scroller.addEventListener('scroll', () => {
  const y = scroller.scrollTop
  const delta = y - lastY
  lastY = y

  header.dataset.scrolled = String(y > 2)
  header.dataset.condensed = String(y >= CONDENSE_AT)
  if (delta === 0) return

  // Accumulate in one direction; a reversal starts a new run.
  const sign = Math.sign(delta)
  if (sign !== lastSign) { lastSign = sign; accumulated = 0 }
  accumulated += delta

  if (y <= 4) { header.dataset.hidden = 'false'; return }   // always visible at the top
  if (Math.abs(accumulated) < THRESHOLD) return

${hides ? `  const goingDown = accumulated > 0
  if (goingDown && y > header.offsetHeight) header.dataset.hidden = 'true'
  ${behavior === 'reveal-up' ? "else if (!goingDown) header.dataset.hidden = 'false'   // headroom: first upward scroll brings it back" : "// 'Hide on scroll down' returns only at the top (handled above)."}` : '  // This behaviour does not hide the header: nothing more to do here.'}
}, { passive: true })
${hides ? `
// Never leave keyboard users with a hidden control. A hidden header (visibility: hidden) cannot take focus,
// so bring it back before the keyboard moves into it: when the scroller is focused and on Tab.
const reveal = () => { header.dataset.hidden = 'false' }
scroller.addEventListener('focus', (event) => { if (event.target === scroller && scroller.matches(':focus-visible')) reveal() })
scroller.addEventListener('keydown', (event) => { if (event.key === 'Tab') reveal() })
header.addEventListener('focusin', reveal)` : ''}`
  const react = `import { useEffect, useRef, useState } from 'react'

export function useScrollDirection(threshold = ${threshold}) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState({ hidden: false, condensed: false, scrolled: false })

  useEffect(() => {
    const el = ref.current!
    let last = el.scrollTop, acc = 0, lastSign = 0
    const onScroll = () => {
      const y = el.scrollTop
      const delta = y - last
      last = y
      const next = { scrolled: y > 2, condensed: y >= ${condenseAt} }
      setState((s) => (s.scrolled === next.scrolled && s.condensed === next.condensed ? s : { ...s, ...next }))
      if (!delta) return
      const sign = Math.sign(delta)
      if (sign !== lastSign) { lastSign = sign; acc = 0 }
      acc += delta
      if (y <= 4) return setState((s) => (s.hidden ? { ...s, hidden: false } : s))
      if (Math.abs(acc) < threshold) return
      ${hides ? `if (acc > 0 && y > 64) setState((s) => (s.hidden ? s : { ...s, hidden: true }))
      ${behavior === 'reveal-up' ? 'else if (acc < 0) setState((s) => (s.hidden ? { ...s, hidden: false } : s))' : ''}` : '// This behaviour never hides the header.'}
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [threshold])

  return [ref, state] as const
}

// <div ref={ref} className="scroller">
//   <header className="site-header" data-hidden={state.hidden} data-condensed={state.condensed} data-scrolled={state.scrolled} onFocusCapture={...}>`
  return [
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: `Styles for “${LABEL[behavior] ?? behavior}”. The sticky behaviour itself needs no JavaScript.`, notes: ['position: sticky only works if no ancestor between the header and the scroll container clips with overflow: hidden/auto.'] },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'Direction detection with accumulated movement; it only toggles data attributes that the CSS above reacts to.' },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'The same logic as a hook that returns the scroll container ref and the header state.' },
  ]
}

function prompt(config: StickyNavigationConfig): string {
  const { behavior, threshold, condenseAt, duration } = config
  const behaviorText: Record<string, string> = {
    always: 'The header is always pinned to the top of the scroll container (position: sticky) and gains a subtle shadow once content has scrolled beneath it.',
    'hide-down': `The header hides (translateY(-100%)) when the user scrolls down past its height, and reappears only when the user returns to the top of the content or moves into it with the keyboard (Tab).`,
    'reveal-up': `The header hides when the user scrolls down past its height and reappears immediately on the first meaningful upward scroll (the "headroom" behaviour).`,
    condensed: `After ${condenseAt}px of scrolling the header condenses from 64px to 44px (logo and type shrink) without changing its layout box, and expands again near the top.`,
    translucent: `The header is transparent over the hero at the top. After ${condenseAt}px of scrolling it becomes a semi-transparent surface with a backdrop blur and a hairline border, with an opaque fallback where backdrop-filter is unsupported.`,
  }
  return `Implement a sticky navigation header (${LABEL[behavior] ?? behavior}).

Behaviour
- ${behaviorText[behavior] ?? behaviorText.always}
- Use position: sticky; top: 0 inside the scrolling container, not position: fixed. The header keeps a constant layout height so content never jumps.
- ${behavior === 'hide-down' || behavior === 'reveal-up' ? `Detect scroll direction with an accumulated delta and a ${threshold}px threshold; a reversal in direction resets the accumulator. Ignore movement smaller than the threshold.` : `Update appearance from the scroll offset only; use a ${threshold}px threshold for any direction logic.`}
- Transitions take ${duration} ms with cubic-bezier(0.22, 1, 0.36, 1), animating transform, opacity and colour rather than layout properties.

Accessibility
- Always show the header when focus moves into it; a hidden header must be visibility: hidden so it leaves the tab order.
- Add scroll-padding-top equal to the header height so anchor targets and focused elements are not covered.
- Keep text contrast sufficient over any content that can pass beneath a translucent header.
- Respect prefers-reduced-motion: replace sliding with a short fade or no animation.

Performance
- Passive scroll listener, arithmetic only, and conditional state updates so there are no re-renders on every scroll event.

The result should feel like a stable, unobtrusive frame around the content.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<StickyNavigationConfig>)
