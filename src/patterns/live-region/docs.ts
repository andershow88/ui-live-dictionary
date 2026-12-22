import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { LiveRegionConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A live region is an element whose text changes are announced by assistive technology without moving focus. It is how a screen reader user learns that an item was added to the cart, that a list now has twelve results, or that saving failed.',
    howItWorks:
      'The element is marked with aria-live (polite or assertive) or with a role that implies it: role="status" is polite, role="alert" is assertive. The region should exist in the DOM before its content changes; the script then writes new text into it. Polite updates wait for a pause in speech; assertive ones interrupt. For rapid updates such as filter-as-you-type, announce once after the user pauses (a debounce) instead of on every keystroke. The demo pairs each visual change with a real live region and mirrors what the regions would announce in a clearly labelled simulation log; actual speech differs between screen readers, browsers and settings.',
    trigger: 'A change in application state that is not accompanied by a focus change: add to cart, results updated, save failed.',
    whyUseful:
      'Visual feedback such as a badge, a counter or a banner is invisible to someone who cannot see it. A live region gives the same information in the form their tools can present.',
    userExperience:
      'Routine updates arrive as short, unobtrusive messages. Errors interrupt. Rapid updates are summarised once instead of being read out character by character.',
    commonlyUsed: ['Cart and quantity updates', 'Search and filter result counts', 'Form submission success and error messages', 'Background sync and upload status', 'Chat and notification feeds'],
  },
  technical: {
    animationProperties: ['None. The visual counterpart (badge, banner) may animate; the announcement itself does not.'],
    implementationTechniques: [
      'role="status" (implicit aria-live="polite", aria-atomic="true") for routine status messages',
      'role="alert" (implicit aria-live="assertive") for errors and time-sensitive messages',
      'Render the region before it has content, then update its text; inserting a region together with its content is announced inconsistently',
      'Debounce announcements for rapid updates (typing, dragging, polling) and announce the settled value',
      'Visually hide the region with an sr-only style (clipped, not display: none, which removes it from the accessibility tree)',
      'aria-atomic when the whole message should be read rather than only the changed part',
    ],
    suggestedTiming: `Debounce rapid updates by about 400–1000 ms. Keep each message short; one idea per announcement.`,
    suggestedEasing: 'Not applicable.',
    performance: ['A live region is a single text node update.', 'Avoid regions that update many times per second; they flood the speech queue.'],
    accessibility: [
      'Prefer polite. Use assertive only for errors and urgent information, since it interrupts the user.',
      'Do not move focus just to announce a message; focus is for interaction.',
      'Do not put whole content areas in a live region; announce a short summary instead.',
      'Avoid announcing the same text twice in a row; some screen readers ignore an unchanged value, so clear and rewrite if you must repeat.',
      'Success and error messages after a user action are status messages in WCAG terms and should be programmatically determinable without focus.',
      'Behaviour differs between screen readers and browsers. Test with the combinations your users have; the simulation log in the demo is an illustration, not a recording.',
      'Do not rely on aria-live on elements that are display: none or hidden when the change happens.',
    ],
    compatibility: ['aria-live, role="status" and role="alert" are supported by current browsers and screen readers, but timing, queueing and verbosity vary. Test with real assistive technology.'],
  },
  bestPractices: {
    whenToUse: ['Feedback that appears without moving focus', 'Result counts and progress for asynchronous operations', 'Errors that block a task'],
    whenNotToUse: ['Messages that already arrive with a focus change (a dialog, a moved heading)', 'High-frequency data such as per-frame progress or live tickers without throttling', 'Decorative or redundant information'],
    recommendedBehavior: ['Keep one persistent polite region and one alert region per view', 'Write short, self-contained messages (“2 results”, “Added to cart. 3 items.”)', 'Debounce rapid input', 'Pair every announcement with a visible equivalent'],
    commonMistakes: [
      'Making every region assertive',
      'Creating the region and its message in the same render, so nothing is announced',
      'Hiding the region with display: none or visibility: hidden',
      'Announcing every keystroke while the user is typing',
      'Announcing only visually while believing a toast is accessible',
    ],
    mobile: ['Mobile screen readers also read live regions. Keep messages short, as speech is slower than reading.'],
    reducedMotion: 'Live regions do not use motion. The only motion in the demo is the saving spinner, which is replaced by the static label “Saving…” under reduced motion.',
  },
  useCases: [
    { context: 'E-commerce', example: '“Ceramic Pour-Over Set added to cart. 1 item in cart.”' },
    { context: 'Search', example: '“12 results” once typing stops.' },
    { context: 'Forms', example: '“Couldn’t save changes. Check your connection.” as an alert.' },
  ],
  references: [
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'aria-live', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live', source: 'MDN' },
    { title: 'ARIA: status role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role', source: 'MDN' },
    { title: 'ARIA: alert role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role', source: 'MDN' },
    { title: 'Understanding Success Criterion 4.1.3: Status Messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
  ],
}

function implementation(config: LiveRegionConfig): ImplementationExample[] {
  const { debounceMs, errorMode } = config
  const alert = errorMode === 'alert'
  const html = `<!-- Present in the DOM from the start, empty. -->
<div id="status" role="status" class="sr-only"></div>
<div id="errors" role="${alert ? 'alert' : 'status'}"></div>`
  const css = `.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}`
  const ts = `const status = document.getElementById('status')!
const errors = document.getElementById('errors')!

export function announce(message: string) {
  status.textContent = ''                 // allows the same text to be announced again
  requestAnimationFrame(() => { status.textContent = message })
}

export function showError(message: string) {
  errors.textContent = message             // ${alert ? 'role="alert": announced immediately' : 'role="status": announced politely'}
}

// Debounce rapid updates and announce the settled value.
let timer: ReturnType<typeof setTimeout> | undefined
export function announceResults(count: number) {
  clearTimeout(timer)
  timer = setTimeout(() => announce(count === 0 ? 'No results' : \`\${count} \${count === 1 ? 'result' : 'results'}\`), ${debounceMs})
}`
  const react = `import { useEffect, useRef, useState } from 'react'

export function useAnnouncer(delay = ${debounceMs}) {
  const [message, setMessage] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const announce = (text: string, debounced = false) => {
    clearTimeout(timer.current)
    if (!debounced) return setMessage(text)
    timer.current = setTimeout(() => setMessage(text), delay)
  }
  const region = <div role="status" className="sr-only">{message}</div>
  return { announce, region }
}

// const { announce, region } = useAnnouncer()
// <input onChange={(e) => { setQuery(e.target.value); announce(\`\${count} results\`, true) }} />
// {region}`
  return [
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: `A polite status region and ${alert ? 'an alert' : 'a second status'} region for errors, both empty at load.` },
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: 'Visually hidden but still exposed to assistive technology.' },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: debounceMs > 0 ? `Helpers for announcing, with a ${debounceMs} ms debounce for rapid updates.` : 'Helpers for announcing. Rapid updates are not debounced in this configuration.' },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'A hook that returns an announce function and the region element to render once.' },
  ]
}

function prompt(config: LiveRegionConfig): string {
  return `Add live-region announcements to a small shopping page that has an "Add" button per product, a "Filter products" input with a result count, and a "Save changes" button that can fail.

Regions
- One persistent, visually hidden element with role="status" (polite, atomic) for routine messages, rendered empty at load and updated by script.
- One persistent element with ${config.errorMode === 'alert' ? 'role="alert" (assertive)' : 'role="status" (polite)'} for errors, rendered empty at load; the visible error banner is its content.
- Never use display: none or visibility: hidden for the hidden state.

Messages
- Add to cart: "<Product> added to cart. N items in cart." (polite). Update the visible cart badge at the same time.
- Filtering: update the list on every keystroke, but ${config.debounceMs > 0 ? `announce "N results" (or "No results") only once, ${config.debounceMs} ms after typing stops` : 'announce "N results" (or "No results") only when the number has changed'}.
- Save failure: "Couldn't save changes. Check your connection." as ${config.errorMode === 'alert' ? 'an assertive alert' : 'a polite status'}.
- Messages are short, self-contained and paired with a visible equivalent. Do not move focus to announce.

Quality
- Test with at least one screen reader and browser combination; behaviour varies.
- For development, mirror announcements in a log labelled as a simulation.
- Replace spinners with static text under prefers-reduced-motion.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<LiveRegionConfig>)
