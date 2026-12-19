import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ReasoningDisclosureConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A reasoning disclosure tells the user what an assistant is doing while it works and keeps a record of it afterwards. While working, a compact status row names the current step; once the answer is ready the row collapses to a one-line summary such as “Worked for 5 s”, and a disclosure button reveals the timeline of steps with their durations.',
    howItWorks:
      'The assistant reports its steps (searching, reading, comparing, drafting). The interface shows the current step in a single row with a subtle shimmer that runs only while work is in progress, and announces step changes politely. When the work completes, the shimmer stops and the row becomes a disclosure button (aria-expanded) that expands to a vertical timeline listing each step, a short detail and its duration.',
    trigger: 'The user sends a request that takes more than a moment; the status appears immediately and the summary replaces it when the answer is ready.',
    whyUseful:
      'An indeterminate spinner says only that something is happening. Naming the step makes waiting feel purposeful and lets people notice when a step looks wrong, while the collapsed summary keeps the conversation uncluttered for those who do not care how the answer was produced.',
    userExperience: 'A quiet line says what is happening. Afterwards it shrinks to “Worked for 5 s”; one click shows how the answer came about.',
    commonlyUsed: ['AI assistants and agents', 'Search and research tools', 'Build and deployment pipelines', 'Import, export and sync jobs'],
  },
  technical: {
    animationProperties: ['background-position (shimmer, only while working)', 'grid-template-rows (expand/collapse)', 'transform: rotate (chevron)', 'opacity'],
    implementationTechniques: [
      'Keep the steps as data (label while working, label when done, detail, duration) and derive both the status row and the timeline from it.',
      'Shimmer: a text-clipped gradient whose background-position is animated. Create the animation only while the state is “working” and cancel it afterwards, so nothing loops at rest.',
      'Collapse with a disclosure button that has aria-expanded and aria-controls. Animate the height with grid-template-rows from 0fr to 1fr, and hide the collapsed content from the accessibility tree and tab order (visibility: hidden, hidden or inert).',
      'Measure time honestly: start a clock when work begins and use the actual elapsed time for the summary and each step.',
      'Announce each step change and the final result through a polite live region; keep messages short.',
    ],
    suggestedTiming: 'Step changes as they happen; expand/collapse 200–300 ms; shimmer cycle 1.5–2 s; keep the summary visible until the next request.',
    suggestedEasing: 'ease-out for expand and collapse; linear for the shimmer.',
    performance: [
      'One animated gradient on one text element is cheap; avoid shimmering many elements.',
      'The timeline is a short list; render it always (hidden) or only when open, whichever is simpler for your data.',
    ],
    accessibility: [
      'Use a real <button> with aria-expanded and aria-controls for the disclosure (WAI-ARIA disclosure pattern).',
      'Announce steps politely but sparingly; do not announce elapsed-time ticks.',
      'Collapsed content must not be reachable: use visibility: hidden, hidden or inert, not only a zero height.',
      'The shimmer is decoration. Do not use it as the only signal: the step text and “Step n of m” carry the information.',
      'Respect prefers-reduced-motion by stopping the shimmer and the spinner and by switching expansion without an animation.',
    ],
  },
  bestPractices: {
    whenToUse: ['Operations that take several seconds and consist of distinguishable steps', 'Assistants that read sources or call tools before answering', 'Anywhere people may want to audit how a result was produced'],
    whenNotToUse: ['Instant responses', 'Steps that are internal details with no meaning for the user', 'Cases where exposing intermediate steps could mislead or leak information'],
    recommendedBehavior: [
      'Describe steps in the user’s terms (“Reading 3 sources…”), not internal function names.',
      'Show one step at a time in the compact row.',
      'Report real durations; never invent progress.',
      'Collapse by default once finished, and keep the summary available.',
      'Keep the answer’s position stable when the row collapses.',
    ],
    commonMistakes: [
      'An indeterminate spinner with no description',
      'Shimmer or spinner that keeps running after the work has finished',
      'Announcing every second of elapsed time to screen readers',
      'A collapsed timeline that is still reachable with Tab',
      'Layout jumps when the status row is replaced by the summary',
    ],
    mobile: ['Keep the row to one line, truncate long step names, and make the whole summary row the tap target.'],
    reducedMotion: 'The shimmer and spinner are replaced by static text and a static icon, and the timeline opens and closes instantly. Step names, “Step n of m”, the summary and announcements carry the information.',
  },
  useCases: [
    { context: 'Policy assistant', example: 'Searching documents, reading three sources, comparing rules and drafting an answer.' },
    { context: 'Data tools', example: 'An import that validates, deduplicates and writes records, then summarises the work.' },
    { context: 'Deployments', example: 'A pipeline row that names the current stage and collapses to a summary when finished.' },
  ],
  interpretationNote:
    '“Reasoning disclosure” is a descriptive name. Products call this a thinking indicator, progress steps or an activity timeline. The steps in the demo are scripted; the pattern shows what the assistant did, not private model internals.',
  references: [
    { title: 'Disclosure pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/', source: 'WAI-ARIA APG' },
    { title: 'aria-busy', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy', source: 'MDN' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'Understanding Pause, Stop, Hide (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html', source: 'W3C' },
  ],
}

export function implementation(config: ReasoningDisclosureConfig): ImplementationExample[] {
  const { stepTime } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A status row while working and a disclosure button with a timeline afterwards. The shimmer animation exists only while the state is “working”.',
      code: `import { useEffect, useId, useRef, useState } from 'react'

type Step = { working: string; done: string; detail: string; ms: number }

// In production, record real timestamps for each step. The demo scales them from ${stepTime} ms.
export function Reasoning({ steps, current, finished }: { steps: Step[]; current: number; finished: boolean }) {
  const panelId = useId()
  const [open, setOpen] = useState(false)
  const label = useRef<HTMLSpanElement>(null)
  const total = steps.reduce((sum, s) => sum + s.ms, 0)

  useEffect(() => {
    if (finished || !label.current) return
    const animation = label.current.animate(
      [{ backgroundPosition: '100% 0' }, { backgroundPosition: '-100% 0' }],
      { duration: 1800, iterations: Infinity, easing: 'linear' },
    )
    return () => animation.cancel() // nothing keeps running once the work is done
  }, [finished])

  if (!finished) {
    return (
      <div role="status" aria-live="polite" className="row">
        <span ref={label} className="shimmer">{steps[current].working}</span>
        <span>Step {current + 1} of {steps.length}</span>
      </div>
    )
  }

  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        Worked for {Math.max(1, Math.round(total / 1000))} s
      </button>
      <div id={panelId} className={open ? 'panel open' : 'panel'}>
        <ol>
          {steps.map((s) => (
            <li key={s.done}>
              <strong>{s.done}</strong> <span>{(s.ms / 1000).toFixed(1)} s</span>
              <p>{s.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}`,
      notes: ['Announce the final result once from a separate role="status" region.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Shimmer text and a height transition that also removes the collapsed content from the accessibility tree.',
      code: `.shimmer {
  background: linear-gradient(90deg, var(--muted-foreground) 35%, var(--foreground) 50%, var(--muted-foreground) 65%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.panel {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;                      /* collapsed content is not focusable or read out */
  transition: grid-template-rows 250ms ease-out, visibility 250ms;
}
.panel.open { grid-template-rows: 1fr; visibility: visible; }
.panel > ol { min-height: 0; overflow: hidden; }

@media (prefers-reduced-motion: reduce) {
  .shimmer { background: none; color: var(--foreground); }
  .panel { transition: none; }
}`,
    },
  ]
}

export function prompt(config: ReasoningDisclosureConfig): string {
  const { stepTime } = config
  return `Implement a reasoning disclosure for an AI assistant in React + TypeScript.

While working
- Show one compact status row with the current step ("Searching documents…", "Reading 3 sources…", "Comparing policy sections…", "Drafting answer…") and "Step n of 4". Steps change about every ${stepTime} ms in the demo; in production use the real step events.
- Give the text a subtle shimmer (text-clipped gradient, 1.8 s linear cycle) that exists only while the assistant is working and is cancelled when it finishes. Announce step changes through a polite live region.

When finished
- Replace the row with a one-line summary button "Worked for N s" (real elapsed time) with aria-expanded and aria-controls. The answer appears below without moving the layout.
- Clicking the button expands a timeline of the steps, each with a short detail and its duration. Animate grid-template-rows 0fr → 1fr over 250 ms and hide the collapsed content from the accessibility tree and tab order.

Accessibility and motion
- The disclosure is a real <button> following the WAI-ARIA disclosure pattern, with visible focus.
- With prefers-reduced-motion: reduce, replace the shimmer and spinner with static text and icon, and expand instantly.

Baseline to avoid: an indeterminate spinner with no information and no record of the work afterwards.`
}
