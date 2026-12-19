import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SkipLinkConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A skip link is an in-page link, placed first in the document, that lets keyboard and switch users jump past repeated blocks such as the site header and navigation straight to the main content. It is usually invisible until it receives keyboard focus.',
    howItWorks:
      'The link is the first focusable element. It points at the main landmark with an ordinary fragment link. It is hidden visually (moved out of view, never display: none or visibility: hidden, which would remove it from the tab order) and revealed with :focus. Activating it moves focus to the target; because a landmark such as main is not focusable by default, the target gets tabindex="-1" so that it can receive programmatic focus, and the next Tab press continues from there. The counter in the demo shows the effect: without the link, every navigation link is a Tab stop before the content; with it, one Tab and Enter are enough.',
    trigger: 'The first Tab press after the page loads, followed by Enter on the revealed link.',
    whyUseful:
      'Repeated navigation is tolerable once but costly on every page for people who cannot point and click. A skip link is a cheap, widely understood way to bypass it, and it also helps screen magnifier and voice-control users.',
    userExperience:
      'Mouse users never notice it. Keyboard users press Tab once, see a clearly labelled link appear in the top-left corner, press Enter, and find themselves at the heading of the page with the navigation behind them.',
    commonlyUsed: ['Marketing and documentation sites with long navigation', 'Web applications with a persistent sidebar', 'E-commerce pages with mega menus', 'Government and public-sector websites'],
  },
  technical: {
    animationProperties: ['transform: translateY() and opacity for revealing the link (optional)', 'background-color for the focus highlight on the target'],
    implementationTechniques: [
      'An <a href="#main"> as the very first focusable element of the page',
      'Hide by positioning off-screen or translating out of the viewport; reveal with :focus (or :focus-visible)',
      'tabindex="-1" on the target so it can receive programmatic focus without becoming a Tab stop',
      'Scroll and focus handled together: focus({ preventScroll: true }) followed by an explicit scroll when a sticky header would cover the target',
      'In a single-page application, move focus in a click handler because the router may not move it for you',
    ],
    suggestedTiming: 'Reveal in about 150–200 ms, or instantly; keep the target highlight for 1–2 seconds.',
    suggestedEasing: 'ease-out for the reveal. Nothing else animates.',
    performance: ['No script is required for the basic pattern.', 'Only transform and opacity change when the link appears.'],
    accessibility: [
      'Keep the link in the tab order while it is hidden: do not use display: none or visibility: hidden.',
      'When it is focused it must be fully visible, with sufficient contrast, a legible size and an unmistakable focus indicator.',
      'The link text states where it goes, for example “Skip to main content”.',
      'The target needs tabindex="-1"; otherwise some browsers scroll to it but leave focus behind.',
      'A skip link is one way to bypass blocks. Landmarks (header, nav, main) and headings are others, and WCAG treats them as alternatives; the skip link remains the most reliable for keyboard-only users.',
      'Sticky headers can cover the focused target; use scroll-margin-top or scroll-padding-top.',
    ],
    compatibility: ['Fragment links and tabindex="-1" are supported in all current browsers. Verify behaviour in your target browsers and screen readers, especially in single-page applications.'],
  },
  bestPractices: {
    whenToUse: ['Any page with repeated blocks before the main content', 'Pages with a long navigation or several header controls', 'Applications with a persistent sidebar that precedes the content'],
    whenNotToUse: ['Pages that begin with the main content and have no repeated blocks', 'As a replacement for proper landmarks and headings; use both'],
    recommendedBehavior: ['Make it the first focusable element', 'Reveal it on focus with a high-contrast style', 'Move focus to the target, not only the scroll position', 'Provide one for each large repeated block when the page is complex'],
    commonMistakes: [
      'Hiding the link with display: none, which removes it from the keyboard path',
      'Pointing at an element that cannot receive focus, so the next Tab starts back at the top',
      'Revealing the link behind the sticky header or at a size too small to read',
      'Leaving the skip target without a visible focus indication, so users do not know where they are',
    ],
    mobile: ['Touch users usually do not need the link, but external keyboards and switch devices do. It costs nothing when it stays hidden.'],
    reducedMotion: 'The link appears with a short opacity change instead of sliding in, and the page container jumps to the target instead of scrolling smoothly; focus and highlight behave identically.',
  },
  useCases: [
    { context: 'Marketing site', example: 'Skip past a ten-link mega-menu to the page heading.' },
    { context: 'Web application', example: 'Skip the sidebar and toolbar to the content pane.' },
    { context: 'Documentation', example: 'Skip the global header and version switcher to the article.' },
  ],
  references: [
    { title: 'Understanding Success Criterion 2.4.1: Bypass Blocks', url: 'https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html', source: 'W3C' },
    { title: 'WebAIM: “Skip Navigation” Links', url: 'https://webaim.org/techniques/skipnav/', source: 'WebAIM' },
    { title: 'Understanding Success Criterion 2.4.11: Focus Not Obscured (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html', source: 'W3C' },
    { title: 'HTMLElement.focus()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus', source: 'MDN' },
  ],
}

function implementation(config: SkipLinkConfig): ImplementationExample[] {
  const { highlightMs } = config
  const html = `<body>
  <a class="skip-link" href="#main">Skip to main content</a>

  <header>
    <nav aria-label="Primary"><!-- ${config.navLinks} links --></nav>
  </header>

  <main id="main" tabindex="-1">
    <h1>Page title</h1>
    <!-- content -->
  </main>
</body>`
  const css = `.skip-link {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 100;
  padding: 8px 14px;
  border-radius: 8px;
  background: #111;
  color: #fff;
  font: 600 14px/1.2 system-ui, sans-serif;
  /* Out of view, but still in the tab order. */
  transform: translateY(-200%);
  opacity: 0;
  transition: transform 200ms ease-out, opacity 200ms ease-out;
}
.skip-link:focus {
  transform: none;
  opacity: 1;
  outline: 2px solid #2a78d6;
  outline-offset: 2px;
}

main:focus { outline: none; }                 /* the target is not a control */
main:focus-visible { outline: 2px solid #2a78d6; outline-offset: 2px; }
main { scroll-margin-top: 72px; }             /* room for a sticky header */

@media (prefers-reduced-motion: reduce) {
  .skip-link { transition: opacity 100ms linear; transform: none; }
}`
  const ts = `// Only needed when the page is a single-page app, or when you want a highlight on the target.
const link = document.querySelector<HTMLAnchorElement>('.skip-link')!
const main = document.querySelector<HTMLElement>('#main')!

link.addEventListener('click', (event) => {
  event.preventDefault()
  main.focus({ preventScroll: true })
  main.scrollIntoView({ block: 'start' })   // honours scroll-margin-top
  main.dataset.arrived = 'true'
  setTimeout(() => delete main.dataset.arrived, ${highlightMs})   // brief highlight
})`
  return [
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'The skip link comes first in the DOM; the target is the main landmark with tabindex="-1".' },
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: 'The link is moved out of view but remains focusable, then revealed on focus.', notes: ['Do not use display: none or visibility: hidden for the hidden state.'] },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: `Optional enhancement: explicit focus handling and a ${highlightMs} ms highlight on the target.` },
  ]
}

function prompt(config: SkipLinkConfig): string {
  return `Implement a "Skip to main content" link for a page whose header contains a logo, ${config.navLinks} navigation links and a search button.

Behaviour
- The skip link is the first focusable element in the DOM. It is hidden visually (translated out of the viewport, opacity 0) but stays in the tab order; never display: none or visibility: hidden.
- On focus it appears at the top-left of the page (12 px inset) with a high-contrast background, readable text, and a 2 px focus outline with a 2 px offset.
- Activating it moves keyboard focus to the main landmark (tabindex="-1", focus({ preventScroll: true })) and scrolls the main region into view, accounting for a sticky header with scroll-margin-top.
- The target shows a brief highlight for about ${config.highlightMs} ms so the user can see where focus went. The next Tab press moves to the first control inside the main content.
- A Tab-press comparison is optional: without the link ${config.navLinks + 3} Tab presses are needed to reach the first control in the content; with it, one Tab plus Enter.

Accessibility
- Link text describes the destination. Contrast of at least 4.5:1 for text and 3:1 for the focus indicator.
- Works for keyboard, switch and voice users; also keep proper landmarks (header, nav, main) and headings.
- With prefers-reduced-motion: reduce, reveal with a short opacity change and jump instead of smooth scrolling.

Performance: pure CSS for the reveal; a tiny click handler only for focus management.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<SkipLinkConfig>)
