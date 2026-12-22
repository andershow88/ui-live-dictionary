import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { DelayedSpinnerConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A delayed loading indicator appears only if a request is still running after a short threshold, and once shown it stays visible for a minimum time. It removes the brief flash of a spinner that fast responses would otherwise cause.',
    howItWorks:
      'When a request starts, a timer waits for the delay (for example 400 ms). If the response arrives first, the content is shown directly and the indicator never appears. If the delay elapses, the indicator is shown and remembers when it appeared; when the response arrives it is removed only after the minimum display time has passed, so a spinner that barely appeared does not vanish at once.',
    trigger: 'Any asynchronous operation whose duration is unknown: loading data, saving, navigating.',
    whyUseful:
      'Very fast responses feel instant without any indicator, while a spinner that blinks for a fraction of a second is distracting and can make a fast interface feel slower. Slower responses still get clear feedback.',
    userExperience: 'Quick actions feel immediate and calm. Slower ones show a steady indicator that does not flicker.',
    commonlyUsed: ['Route and data loading in single-page apps', 'Search-as-you-type results', 'Save and submit buttons', 'Lazy-loaded panels'],
  },
  technical: {
    animationProperties: ['opacity (optional fade of the indicator)', 'the spinner’s rotation while it is visible'],
    implementationTechniques: [
      'Two timers per request: a show timer (delay) and, after the response, a hide timer that waits until shownAt + minimum display time.',
      'Cancel the show timer if the response arrives first. Clear both timers when the component unmounts or a new request supersedes the old one.',
      'Keep layout stable: reserve the indicator’s space so showing and hiding it does not move other content.',
      'In React, useTransition marks a state update as non-urgent and exposes an isPending flag; combine it with a delayed derived flag to avoid showing pending UI for fast transitions.',
      'Rotate the spinner only while it is visible; an indicator at rest must not animate.',
    ],
    suggestedTiming:
      'A delay of roughly 100–500 ms and a minimum display time of roughly 300–800 ms are common starting points; tune them against your own latency data. Nielsen Norman Group’s response-time limits (about 0.1 s feels instantaneous, about 1 s keeps the flow of thought, about 10 s is the limit of attention) explain why a short delay is usually imperceptible.',
    suggestedEasing: 'A short ease-out opacity fade (100–150 ms) for appearance; no movement needed.',
    performance: ['Two timers and one boolean of state per request.', 'No layout work: the indicator occupies reserved space.'],
    accessibility: [
      'Expose the loading state with a polite live region (role="status") and aria-busy on the region being updated.',
      'Do not rely on the spinner alone; text such as “Loading…” helps screen-reader and low-vision users.',
      'Respect prefers-reduced-motion by replacing the rotation with a non-moving cue (for example pulsing dots or static text).',
    ],
  },
  bestPractices: {
    whenToUse: ['Requests whose duration varies from very fast to slow', 'Interfaces where a flashing spinner would be noticeable (inline in buttons, small panels)'],
    whenNotToUse: ['Operations that are always slow: show feedback immediately', 'Actions with measurable progress: show a progress bar', 'Initial page loads with known structure: a skeleton is usually better'],
    recommendedBehavior: [
      'Choose the delay so that typical fast responses finish before it.',
      'Choose a minimum display time long enough to be read as a steady state, not a blink.',
      'Disable or guard the triggering control while loading so users cannot send duplicate requests.',
      'Show the result as soon as the minimum time has passed.',
    ],
    commonMistakes: [
      'Showing a spinner for every request immediately, so fast responses flicker',
      'A minimum time so long that fast results are held back unnecessarily',
      'Moving layout when the spinner appears or disappears',
      'Forgetting to cancel the timers when the request is superseded',
    ],
    mobile: ['Networks vary widely on mobile: consider slightly longer delays and make sure the indicator is visible without covering the content.'],
    reducedMotion: 'Without the spinner’s rotation the indicator is replaced by static “Loading…” text, and the timeline bars change by opacity only; the delay and the minimum display time themselves are unchanged because they are timing, not motion.',
  },
  useCases: [
    { context: 'Data tables', example: 'Reloading a table after a filter change only shows a spinner if the response is slow.' },
    { context: 'Buttons', example: 'A Save button shows an inline spinner only after the delay and keeps it long enough to read.' },
    { context: 'Navigation', example: 'A route transition shows a top progress indicator only for slow pages.' },
  ],
  references: [
    { title: 'Response Times: The 3 Important Limits', url: 'https://www.nngroup.com/articles/response-times-3-important-limits/', source: 'Nielsen Norman Group' },
    { title: 'useTransition', url: 'https://react.dev/reference/react/useTransition', source: 'React' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'aria-busy', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy', source: 'MDN' },
  ],
}

export function implementation(config: DelayedSpinnerConfig): ImplementationExample[] {
  const { delay, minDisplay } = config
  return [
    {
      id: 'hook',
      label: 'React hook',
      language: 'tsx',
      explanation: 'useDelayedFlag turns a fast-changing loading flag into one that turns on only after a delay and stays on for a minimum time.',
      code: `import { useEffect, useRef, useState } from 'react'

const DELAY = ${delay}        // ms before the indicator may appear
const MIN_DISPLAY = ${minDisplay} // ms the indicator stays once visible

export function useDelayedFlag(loading: boolean, delay = DELAY, minDisplay = MIN_DISPLAY) {
  const [visible, setVisible] = useState(false)
  const shownAt = useRef(0)

  // Show: start the delay when loading begins. Not dependent on "visible", so turning it on never restarts the timer.
  useEffect(() => {
    if (!loading) return
    const show = setTimeout(() => {
      shownAt.current = performance.now()
      setVisible(true)
    }, delay)
    return () => clearTimeout(show) // the response arrived before the delay: never shown
  }, [loading, delay])

  // Hide: once loading has ended, keep the indicator until it has been up for the minimum time.
  useEffect(() => {
    if (loading || !visible) return
    const remaining = Math.max(0, shownAt.current + minDisplay - performance.now())
    const hide = setTimeout(() => setVisible(false), remaining)
    return () => clearTimeout(hide)
  }, [loading, visible, minDisplay])

  return visible
}

const Spinner = () => <span aria-hidden="true">◌</span> // stands for your own spinner

export function Results({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  const showSpinner = useDelayedFlag(loading)
  return (
    <div aria-busy={loading}>
      {/* The live region is always in the DOM; only its text changes, so screen readers announce it. */}
      <p role="status">{showSpinner ? <><Spinner /> Loading…</> : null}</p>
      {!loading && !showSpinner ? children : null}
    </div>
  )
}`,
      notes: ['Content is shown once the indicator has been hidden, so a result that arrives during the minimum window is held back until it ends. If that is unacceptable, show the content immediately and let the indicator fade out on top.', 'With useTransition, pass isPending as the loading flag.'],
    },
    {
      id: 'css',
      label: 'CSS (delayed fade-in)',
      language: 'css',
      explanation: 'A CSS-only way to implement the delay half: the indicator is present in the DOM but stays invisible for the delay. The minimum display time still needs JavaScript.',
      code: `.spinner {
  opacity: 0;
  animation: spinner-in 150ms ease-out ${delay}ms forwards;
}
@keyframes spinner-in { to { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .spinner svg { animation: none; }
}`,
      notes: ['Remove the element as soon as the response arrives; if it is removed before the delay it never becomes visible.'],
    },
  ]
}

export function prompt(config: DelayedSpinnerConfig): string {
  const { delay, minDisplay } = config
  return `Implement a delayed loading indicator with a minimum display time.

Behaviour
- When a request starts, wait ${delay} ms before showing the spinner. If the response arrives earlier, show the result directly and never show the spinner.
- Once the spinner is visible, keep it visible for at least ${minDisplay} ms, even if the response arrives sooner, so that it does not flicker. Then show the result.
- Demonstrate with three simulated requests of about 150 ms, 700 ms and 2.5 s. Visualise each request on a timeline: the request duration, the delay threshold and the window in which the indicator was visible.
- Cancel timers when a request is superseded or the component unmounts. Reserve space for the indicator so that showing or hiding it does not shift the layout.
- The baseline to avoid: a spinner that appears immediately and flashes for fast responses.

Accessibility and performance
- Use role="status" with the text "Loading…" and aria-busy on the updating region.
- With prefers-reduced-motion: reduce, do not rotate the spinner; use static text.
- The spinner animates only while visible. Use two timers per request and no polling.

Final result: instant-feeling fast actions and a steady, non-flickering indicator for slow ones.`
}
