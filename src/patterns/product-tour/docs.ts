import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ProductTourConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A product tour (also called a guided tour or coach marks) walks a new user through a few key parts of an interface, one at a time. Each step highlights a real element with a spotlight, dims the rest of the screen and shows a small popover that explains the element and offers Back, Next and Skip.',
    howItWorks:
      'A tour is a list of steps, each with a target selector, a title, a text and a preferred placement. For the current step the code measures the target’s rectangle relative to the container, moves a cut-out element there (a box with a very large box-shadow spread dims everything outside it, or an SVG mask does the same) and places a popover next to it, flipping or clamping it so it stays inside the container. Changing steps only changes the target; the cut-out and the popover transition smoothly to the new position. Focus moves into the popover when a step opens, Escape skips, and when the tour ends focus returns to the control that started it.',
    trigger: 'A visible “Take the tour” control or a first visit; Next, Back, Skip and Escape move through the tour.',
    whyUseful:
      'A tour shows features in the context where they live, one at a time, instead of describing everything in advance. Users see the real interface while they learn it, and can leave at any moment.',
    userExperience:
      'The screen dims except for one feature; a compact card explains it. Moving on feels like a guided slide from one place to the next.',
    commonlyUsed: ['First-run onboarding in web apps', 'Introducing a new feature or redesign', 'Admin dashboards and complex tools', 'Re-opening help from a “Take the tour” entry'],
  },
  technical: {
    animationProperties: ['transform: translate3d() (spotlight and popover)', 'width and height of the cut-out (a small element)', 'opacity (content crossfade between steps)', 'box-shadow spread for the dimming layer'],
    implementationTechniques: [
      'A step list with selectors and preferred placements; the target is looked up when the step opens',
      'A cut-out made from one absolutely positioned element with box-shadow: 0 0 0 9999px rgb(0 0 0 / .5), or an SVG mask with a rounded-rectangle hole',
      'Measuring with getBoundingClientRect() relative to the container, and re-measuring when the container resizes (ResizeObserver)',
      'Placing the popover on the preferred side, falling back to another side if it does not fit, then clamping it into the container',
      'Making the page behind the tour inert (the inert attribute) so focus and clicks stay in the tour',
      'Focus management: focus the popover’s primary action when a step opens and restore focus to the trigger when the tour ends',
      'In a real product the popover can use the native Popover API or CSS anchor positioning where available; this demo keeps everything inside its own canvas',
    ],
    suggestedTiming: 'Spotlight and popover move 300–450 ms; content crossfade 150–250 ms.',
    suggestedEasing: 'Ease-out (cubic-bezier(0.22, 1, 0.36, 1)) so the spotlight arrives decisively and settles.',
    performance: [
      'Measure once per step and on resize, not on every frame.',
      'Move the popover and spotlight with transform; the cut-out’s width and height changes are on one small element.',
      'Keep the tour out of the DOM when it is not running.',
    ],
    accessibility: [
      'Give the popover role="dialog" with an accessible name (its title) and a description; move focus into it when a step opens.',
      'Escape must skip the tour, and the Skip button must always be present; do not trap people in a tour.',
      'Make the content behind the tour inert while it runs, and restore focus to the control that started it when it ends.',
      'Do not rely on the dimming alone: the popover text names the feature, and the position (“2 of 4”) is real text.',
      'Keep targets and buttons at least 24 × 24 px and make sure the popover never covers its own target.',
      'With prefers-reduced-motion: reduce, jump between targets without gliding and fade the content with a short opacity change only.',
    ],
    compatibility: [
      'The inert attribute and the Popover API are widely available in current browsers but are comparatively recent; feature-detect them and fall back to aria-hidden or absolutely positioned popovers when you must support older browsers.',
    ],
  },
  bestPractices: {
    whenToUse: ['Interfaces with several distinct areas a new user should know about', 'Introducing a new feature to existing users, kept to one to three steps', 'Complex tools where context matters more than a manual'],
    whenNotToUse: ['Simple interfaces that explain themselves', 'As a substitute for clear labels and empty states', 'Long tours of more than five steps; split them or use a checklist instead'],
    recommendedBehavior: [
      'Offer the tour; let people start, skip and restart it.',
      'Keep it short: three to five steps, one idea each.',
      'Show the position in the tour and always provide Skip.',
      'Highlight real, visible targets and keep the explanation to a sentence or two.',
      'Return focus to where the user was when the tour ends.',
    ],
    commonMistakes: [
      'Starting a long tour automatically with no way out',
      'Explaining everything in one big modal (see the comparison)',
      'Popovers that cover their own target or fall off the edge of the screen',
      'Leaving the page behind interactive, so clicks and focus escape the tour',
      'Forgetting to move or restore focus',
      'Tours that point at elements that are not visible on the current screen',
    ],
    mobile: ['Place the popover above or below the target and make it full-width at the bottom of the screen when space is tight; keep buttons at least 44 px tall and avoid targets hidden behind the keyboard.'],
    reducedMotion: 'Move the spotlight and popover to the next target instantly, crossfade the text in at most 150 ms, and keep all controls and focus behaviour unchanged.',
  },
  useCases: [
    { context: 'First run', example: 'A three-step tour of the sidebar, search and the create button.' },
    { context: 'Feature release', example: 'A single coach mark introduces a new export option.' },
    { context: 'Help menu', example: 'A “Take the tour” entry lets users repeat the introduction later.' },
  ],
  interpretationNote:
    '“Product tour” is the common name; the same pattern is called a guided tour, walkthrough or coach marks. The distinguishing parts are the spotlight on a real element, the step popover and the sequence.',
  references: [
    { title: 'Dialog (modal) pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/', source: 'WAI-ARIA APG' },
    { title: 'inert', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert', source: 'MDN' },
    { title: 'box-shadow', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/box-shadow', source: 'MDN' },
    { title: 'Element.getBoundingClientRect()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect', source: 'MDN' },
    { title: 'Popover API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.4.11: Focus Not Obscured (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html', source: 'W3C' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

export function implementation(config: ProductTourConfig): ImplementationExample[] {
  const { padding, dim, moveMs, escapeSkips } = config
  const ts = `type Step = { selector: string; title: string; body: string; placement: 'right' | 'bottom' | 'top' | 'left' }

const steps: Step[] = [
  { selector: '#nav', title: 'Your workspace', body: 'Switch between the overview, reports and your audience.', placement: 'right' },
  { selector: '#search', title: 'Find anything', body: 'Search reports, people and settings.', placement: 'bottom' },
  { selector: '#new-report', title: 'Create a report', body: 'Start from a template or a blank page.', placement: 'bottom' },
  { selector: '#chart', title: 'Track performance', body: 'Revenue and activity update live.', placement: 'top' },
]

const root = document.querySelector<HTMLElement>('#app')!          // position: relative; overflow: hidden
const page = document.querySelector<HTMLElement>('#page')!         // everything behind the tour
const spotlight = document.querySelector<HTMLElement>('#tour-spotlight')!
const popover = document.querySelector<HTMLElement>('#tour-popover')!
const trigger = document.querySelector<HTMLButtonElement>('#start-tour')!

const PADDING = ${padding}   // px around the target
let index = 0

function show(next: number, takeFocus = true) {
  index = next
  const step = steps[index]
  const target = root.querySelector<HTMLElement>(step.selector)!
  const rootBox = root.getBoundingClientRect()
  const box = target.getBoundingClientRect()
  const spot = { x: box.left - rootBox.left - PADDING, y: box.top - rootBox.top - PADDING, w: box.width + PADDING * 2, h: box.height + PADDING * 2 }

  spotlight.style.transform = \`translate3d(\${spot.x}px, \${spot.y}px, 0)\`
  spotlight.style.width = spot.w + 'px'
  spotlight.style.height = spot.h + 'px'

  popover.querySelector('h3')!.textContent = step.title
  popover.querySelector('p')!.textContent = step.body
  popover.querySelector('.count')!.textContent = \`\${index + 1} of \${steps.length}\`
  popover.querySelector<HTMLButtonElement>('.next')!.textContent = index === steps.length - 1 ? 'Done' : 'Next'
  popover.querySelector<HTMLElement>('.back')!.hidden = index === 0

  const gap = 14
  const pos = { x: spot.x, y: spot.y + spot.h + gap }                       // "bottom"; add the other placements as needed
  if (step.placement === 'right') { pos.x = spot.x + spot.w + gap; pos.y = spot.y }
  if (step.placement === 'top') pos.y = spot.y - gap - popover.offsetHeight
  pos.x = Math.max(8, Math.min(rootBox.width - popover.offsetWidth - 8, pos.x))
  pos.y = Math.max(8, Math.min(rootBox.height - popover.offsetHeight - 8, pos.y))
  popover.style.transform = \`translate3d(\${pos.x}px, \${pos.y}px, 0)\`

  // Only a step that opens takes the focus: a re-measure after a resize must not pull it away from Skip or Back.
  if (takeFocus) popover.querySelector<HTMLButtonElement>('.next')!.focus({ preventScroll: true })
}

export function startTour() {
  root.dataset.touring = 'true'
  page.inert = true                       // focus and clicks stay inside the tour
  show(0)
}

export function endTour() {
  delete root.dataset.touring
  page.inert = false
  trigger.focus({ preventScroll: true }) // return focus to where the tour started
}

// The page behind is inert, so Tab wraps inside the popover instead of leaving the document.
popover.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return
  const buttons = Array.from(popover.querySelectorAll<HTMLButtonElement>('button:not([hidden])'))
  const first = buttons[0], last = buttons[buttons.length - 1]
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
})

popover.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('button')
  if (button?.classList.contains('next')) index === steps.length - 1 ? endTour() : show(index + 1)
  if (button?.classList.contains('back')) show(index - 1)
  if (button?.classList.contains('skip')) endTour()
})${escapeSkips ? `
popover.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') endTour()
})` : ''}
new ResizeObserver(() => root.dataset.touring && show(index, false)).observe(root)
trigger.addEventListener('click', startTour)`
  const css = `#app { position: relative; overflow: hidden; }

/* The cut-out: a box whose enormous shadow dims everything around it. */
#tour-spotlight {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 30;
  border-radius: 12px;
  pointer-events: none;
  box-shadow: 0 0 0 9999px rgb(0 0 0 / ${dim}), 0 0 0 2px #2a78d6;
  transition: transform ${moveMs}ms cubic-bezier(0.22, 1, 0.36, 1), width ${moveMs}ms cubic-bezier(0.22, 1, 0.36, 1), height ${moveMs}ms cubic-bezier(0.22, 1, 0.36, 1);
}

#tour-popover {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 40;
  width: 300px;
  padding: 16px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.18);
  transition: transform ${moveMs}ms cubic-bezier(0.22, 1, 0.36, 1);
}

#tour-popover [hidden] { display: none; }   /* a display rule on buttons would otherwise override the hidden attribute */

#app:not([data-touring]) #tour-spotlight,
#app:not([data-touring]) #tour-popover { display: none; }

@media (prefers-reduced-motion: reduce) {
  #tour-spotlight, #tour-popover { transition: none; }
}`
  const html = `<div id="app">
  <div id="page">
    <nav id="nav">…</nav>
    <input id="search" aria-label="Search" />
    <button id="new-report">New report</button>
    <section id="chart">…</section>
    <button id="start-tour">Take the tour</button>
  </div>

  <div id="tour-spotlight" aria-hidden="true"></div>
  <div id="tour-popover" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-body">
    <span class="count"></span>
    <h3 id="tour-title"></h3>
    <p id="tour-body"></p>
    <button class="skip" type="button">Skip tour</button>
    <button class="back" type="button">Back</button>
    <button class="next" type="button">Next</button>
  </div>
</div>`
  return [
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'A step list, measurement of the target, placement of the popover, focus handling and the inert page behind the tour.', notes: ['Only “bottom”, “right” and “top” placements are sketched; add flipping for the other sides as in a production library.'] },
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: `The dimming cut-out (a box-shadow spread of 9999px), the popover and the ${moveMs} ms transitions, with a reduced-motion variant.` },
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'The page, the overlay elements and a dialog with an accessible name and description.' },
  ]
}

export function prompt(config: ProductTourConfig): string {
  const { padding, dim, moveMs, escapeSkips } = config
  return `Implement a product tour (guided tour with a spotlight) for a dashboard.

Behaviour
- A "Take the tour" button starts a tour of 4 steps (sidebar, search, "New report" button, revenue chart). Each step has a target selector, a title, a one-sentence text and a preferred popover placement.
- For the current step, measure the target with getBoundingClientRect() relative to the container and place an absolutely positioned cut-out element over it with ${padding} px padding and rounded corners. The cut-out has box-shadow: 0 0 0 9999px rgb(0 0 0 / ${dim}) so everything else is dimmed; the container has overflow: hidden. Do not use position: fixed.
- Place a popover (role="dialog", labelled by its title, described by its text) next to the target on the preferred side, flipping or clamping it so it stays inside the container. It shows "2 of 4", the title, the text, Skip tour, Back (hidden on the first step) and Next (Done on the last step).
- Moving between steps animates the cut-out (transform, width, height) and the popover (transform) over ${moveMs} ms with cubic-bezier(0.22, 1, 0.36, 1); the text crossfades in about 220 ms. Re-measure on resize.
- Make the page behind the tour inert. Move focus to the Next button when a step opens. ${escapeSkips ? 'Escape skips the tour. ' : ''}When the tour ends (Done, Skip${escapeSkips ? ' or Escape' : ''}) restore focus to the button that started it. The tour can be restarted.

Accessibility
- Targets and buttons are at least 24 × 24 px and the popover never covers its target.
- With prefers-reduced-motion: reduce, jump between targets without transitions and fade the text in at most 150 ms.

Result: a calm, guided introduction that always lets users leave and never loses their place.`
}
