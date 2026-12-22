import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { FocusVisibleConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A visible focus indicator shows keyboard users which control will react to the next key press. The :focus-visible pseudo-class lets a page show a prominent ring when focus arrives by keyboard, without drawing it on buttons that were just clicked with a mouse.',
    howItWorks:
      'Browsers apply a heuristic for :focus-visible: focus caused by keyboard navigation matches, as does focus on text-entry controls; focus caused by a mouse click on a button generally does not. The demo implements the same idea in state: it tracks whether the last input was a pointer or a key, and draws a single ring element only for keyboard focus or text fields. The ring is a 2 px outline with a 2 px gap so it stays legible on any background, and it glides to the next control with a short transition. In production, write the CSS with :focus-visible and let the browser decide; the demo replicates the logic because scripted focus does not trigger :focus-visible. The demo also shows that a sticky header must not hide the focused control, using scroll-padding on its own scroll container.',
    trigger: 'Keyboard focus movement (Tab, Shift+Tab, arrow keys); a mouse click on a button does not show the ring.',
    whyUseful:
      'Without a visible indicator keyboard users lose their place on the page. With :focus-visible, designers avoid the visual noise of rings on every click while keeping the indicator for those who need it.',
    userExperience:
      'Click a button and the interface stays calm. Press Tab and a clear ring appears, then moves from control to control as you navigate.',
    commonlyUsed: ['Buttons, links and form controls', 'Custom widgets such as switches, tabs and menus', 'Design systems with a shared focus token', 'Pages with sticky headers and footers'],
  },
  technical: {
    animationProperties: ['outline, outline-offset or box-shadow for the ring itself', 'transform, width and height when a single ring element travels between controls (as in this demo)'],
    implementationTechniques: [
      ':focus-visible { outline: 2px solid var(--focus); outline-offset: 2px } on interactive elements',
      'Never remove the outline without replacing it; if you must use outline: none, supply an equally visible alternative',
      'A focus colour with sufficient contrast against both the control and the page, in light and dark themes',
      'scroll-padding-top and scroll-padding-bottom on the scroll container so focus is not obscured by sticky bars',
      'A state-driven ring (input modality tracked from keydown and pointerdown) where scripted focus must look like keyboard focus, as in demos and tests',
      'Optionally a gap between the control and the ring so it reads against both light and dark backgrounds',
    ],
    suggestedTiming: '100–180 ms if the ring travels or fades; none is also fine.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) (ease-out).',
    performance: ['Outline and opacity changes are cheap. A travelling ring uses transform, width and height; keep it to a single element.', 'Read geometry once per focus event, not in loops.'],
    accessibility: [
      'WCAG requires that keyboard focus is visible (2.4.7). The newer Focus Appearance criterion (2.4.13) describes minimum size and contrast; check the current level of conformance you target.',
      'Focus Not Obscured (2.4.11) means a focused control must not be entirely hidden by author-created content such as a sticky header; scroll-padding is the simplest fix.',
      'Do not rely on colour alone; combine a distinct colour with a clear shape (outline) and sufficient thickness.',
      'Ensure at least 3:1 contrast between the ring and adjacent colours.',
      'High-contrast and forced-colors modes remove custom colours; keep an outline rather than only a box-shadow so the browser can recolour it.',
      'Text inputs should always show focus: the user is about to type.',
    ],
    compatibility: [':focus-visible is supported in current browsers; the exact heuristic differs slightly between them. Provide a :focus fallback only if you must support very old browsers.'],
  },
  bestPractices: {
    whenToUse: ['Always. Every interactive element needs a focus style.'],
    whenNotToUse: ['Never remove the indicator entirely. Do not hide focus on elements that can receive it by keyboard.'],
    recommendedBehavior: ['Use one focus token across the product', 'Offset the ring so it does not touch the control', `A ring of about ${2}px with a ${2}px offset is a good starting point`, 'Test by navigating the whole page with Tab only'],
    commonMistakes: [
      'outline: none with no replacement',
      'A ring that is the same colour as the control or background',
      'Rings clipped by overflow: hidden on a parent',
      'Sticky headers covering the focused element',
      'Custom controls (div with onClick) that cannot receive focus at all',
    ],
    mobile: ['On touch devices focus rings usually appear only when an external keyboard is used. The same CSS covers both.'],
    reducedMotion: 'The ring appears and disappears with a short opacity change and no travelling movement; its position changes instantly.',
  },
  useCases: [
    { context: 'Settings form', example: 'Rings on inputs, switches, buttons and links when navigating with Tab.' },
    { context: 'Data table', example: 'A focus ring on the active cell that stays clear of the sticky header row.' },
    { context: 'Design system', example: 'A single --focus token used by every component.' },
  ],
  references: [
    { title: ':focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.4.7: Focus Visible', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html', source: 'W3C' },
    { title: 'Understanding Success Criterion 2.4.11: Focus Not Obscured (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html', source: 'W3C' },
    { title: 'Understanding Success Criterion 2.4.13: Focus Appearance', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html', source: 'W3C' },
  ],
}

function implementation(config: FocusVisibleConfig): ImplementationExample[] {
  const { ringWidth, ringOffset, transitionMs, scrollPadding } = config
  const css = `:root { --focus: #2a78d6; }
@media (prefers-color-scheme: dark) { :root { --focus: #6aa8f0; } }

/* Remove the default only to replace it. */
:where(a, button, input, select, textarea, [role='switch'], [tabindex]):focus { outline: none; }

:where(a, button, input, select, textarea, [role='switch'], [tabindex]):focus-visible {
  outline: ${ringWidth}px solid var(--focus);
  outline-offset: ${ringOffset}px;
}
/* This ring appears on each control. A ring that travels from control to control (${transitionMs} ms in the demo) is one
   extra absolutely positioned element that is moved to the focused control's box with transform, width and height. */

/* Text fields match :focus-visible however they are focused. */
${scrollPadding ? `/* Keep focused controls clear of a ${52}px sticky header. */
.scroller { scroll-padding-top: ${52 + ringWidth + ringOffset + 8}px; scroll-padding-bottom: ${ringWidth + ringOffset + 8}px; }
` : '/* No scroll padding: a sticky header can cover the focused control. */\n'}
@media (forced-colors: active) {
  :focus-visible { outline-color: Highlight; }
}`
  const ts = `// Only needed when focus is moved by script and must look like keyboard focus (demos, tests).
let usingPointer = false
document.addEventListener('pointerdown', () => { usingPointer = true }, true)
document.addEventListener('keydown', () => { usingPointer = false }, true)

document.addEventListener('focusin', (event) => {
  const el = event.target as HTMLElement
  const isText = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
  el.toggleAttribute('data-focus-ring', isText || !usingPointer)
}, true)

document.addEventListener('focusout', (event) => (event.target as HTMLElement).removeAttribute('data-focus-ring'), true)`
  const html = `<style>
  [data-focus-ring] { outline: ${ringWidth}px solid var(--focus); outline-offset: ${ringOffset}px; }
</style>`
  return [
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: `A ${ringWidth}px ring with a ${ringOffset}px offset using :focus-visible${scrollPadding ? ', plus scroll padding for a sticky header' : ''}.`, notes: ['In ordinary products this CSS is all you need; the browser applies its :focus-visible heuristic.'] },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'The modality heuristic written out, for cases where focus is moved by script and :focus-visible does not match.' },
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'Style hook used by the modality script above.' },
  ]
}

function prompt(config: FocusVisibleConfig): string {
  return `Implement a visible focus indicator system for a settings form with buttons, a link, two switches and text inputs.

Visuals
- Keyboard focus draws a ${config.ringWidth}px solid ring in a --focus colour with a ${config.ringOffset}px offset (gap), legible in light and dark themes (at least 3:1 against adjacent colours).
- Clicking a button with a mouse does not show the ring; text inputs always show it. Use :focus-visible and let the browser decide; where focus is moved by script, track input modality (keydown vs. pointerdown) and apply the same ring.
- The ring moves between controls with a ${config.transitionMs} ms ease-out transition (opacity only under prefers-reduced-motion).
- Never use outline: none without a replacement. Keep an outline (not only box-shadow) so forced-colors mode works.

Layout
- The settings page scrolls inside its own container with a sticky 52 px header. ${config.scrollPadding ? 'Set scroll-padding-top (header height plus ring and a margin) and scroll-padding-bottom on the container so a focused control is never hidden beneath the header.' : 'Do not add scroll padding (this variant demonstrates the problem where focused controls can be hidden).'}
- Switches use role="switch" with aria-checked and a visible label.

Verify by navigating the entire form with Tab and Shift+Tab only.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<FocusVisibleConfig>)
