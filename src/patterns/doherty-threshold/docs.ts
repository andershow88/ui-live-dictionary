import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { DohertyConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'The Doherty threshold is a rule of thumb from interactive-computing research: when a system responds quickly enough that neither the user nor the computer is kept waiting, productivity rises. It is usually quoted as a response time of about 400 ms, drawn from Doherty and Thadani, “The Economic Value of Rapid Response Time” (IBM report GE20-0752-0, 1982).',
    howItWorks:
      'This experiment lets you run the same action — adding a task to a list — with simulated response times of 50 ms, 100 ms, 200 ms, 400 ms, 800 ms, 1.5 s and 3 s, and with six feedback strategies: none, immediate visual feedback, a loading spinner, a skeleton placeholder, optimistic UI and a determinate progress bar. The delay is scheduled on the demo clock, so at 1× playback speed it runs in real time; other speeds scale it. A timeline marks the commonly cited 0.1 s and ≈400 ms reference points. Repeat clicks made while the action is pending are counted as a simple illustration of what a silent interface invites.',
    trigger: 'Clicking an action and waiting for its simulated result.',
    whyUseful:
      'It shows that how long the wait is and what the interface does during it are separate design levers. Fast responses need little feedback; slow ones need a clear acknowledgement, a sense of progress or an optimistic result.',
    userExperience:
      'At 50–100 ms the action feels like direct manipulation. Around 400 ms the interface still feels responsive if something acknowledges the click. At 1.5–3 s a silent interface feels broken, while a skeleton, spinner or progress bar makes the same wait feel intentional.',
    commonlyUsed: ['Search-as-you-type and filtering', 'Button actions that call an API', 'Page and route transitions', 'List and dashboard loading', 'Form submission'],
  },
  technical: {
    animationProperties: ['opacity', 'width (progress bar, via Web Animations)', 'transform: rotate() (spinner)'],
    implementationTechniques: [
      'Simulated latency with a pausable, speed-aware timer (the demo clock) instead of setTimeout',
      'Immediate acknowledgement: change the control’s own state in the same frame as the click',
      'Spinner for short, indeterminate waits; skeleton for content with a known layout; determinate progress when the duration or fraction is known',
      'Optimistic UI: apply the expected result immediately, mark it as pending, reconcile or roll back when the response arrives',
      'Ignoring repeated activations while an action is pending',
    ],
    suggestedTiming:
      'Acknowledge within roughly 100 ms; treat ≈400 ms as a historical reference for “still feels responsive”, not a requirement; show progress or an explicit state for waits of around a second or more. Avoid flashing a spinner for responses that complete almost instantly — consider showing loading UI only after a short delay and keeping it visible for a minimum time.',
    suggestedEasing: 'Linear for determinate progress; ease-out (around 150–200 ms) for rows entering the list.',
    performance: [
      'Spinner and skeleton can be pure CSS and run on the compositor (opacity and transform).',
      'Animate width with the Web Animations API only for a small bar; for large surfaces prefer transform: scaleX().',
    ],
    accessibility: [
      'Announce pending and completed states to assistive technology, for example with a polite live region or aria-busy on the updating region.',
      'Do not remove focus or disable the button without telling the user why; keep an accessible name such as “Adding task…”.',
      'Respect prefers-reduced-motion for spinners and shimmer: use a static indicator or a text status.',
    ],
    compatibility: ['useOptimistic is available in React 19. The Web Animations API (Element.animate) is supported in all current major browsers.'],
  },
  bestPractices: {
    whenToUse: ['Setting performance budgets and loading states for interactions', 'Choosing between spinner, skeleton, progress and optimistic updates', 'Explaining why perceived speed is not only raw latency'],
    whenNotToUse: [
      'As a guarantee that responses under 400 ms are always fine, or that slower ones are always bad',
      'As a replacement for measuring real performance with your own users and tasks',
      'Optimistic UI for actions that frequently fail or cannot be undone',
    ],
    recommendedBehavior: [
      'Give immediate acknowledgement to every action, even when the result takes longer',
      'Match the strategy to the wait: nothing extra for very fast responses, skeleton for content, progress for long operations',
      'For optimistic updates, show a pending state and handle failure visibly',
      'Prevent duplicate submissions while an action is pending',
    ],
    commonMistakes: [
      'Flashing a spinner for a response that arrives within a few tens of milliseconds',
      'A silent interface that invites repeat clicks',
      'A skeleton that does not resemble the final layout, causing a jump when the content arrives',
      'Treating 400 ms as a hard pass/fail threshold',
    ],
    mobile: ['Network latency varies widely on mobile; prefer optimistic or skeleton patterns and show explicit offline or retry states instead of waiting silently.'],
    reducedMotion: 'Everything that only decorates the wait is removed while the experiment stays identical (same response times, same feedback strategies, same log). The spinner becomes a static hourglass next to the text “Adding …”, the skeleton row stops pulsing, new rows appear without sliding in, the button press loses its scale and colour transition (it still dims and reads “Adding…”), and the timeline fill shows the response time as a static span instead of sweeping. The progress strategy advances in five discrete steps rather than continuously.',
  },
  useCases: [
    { context: 'Task and issue trackers', example: 'A new task appears instantly (optimistic) and is confirmed when the server responds.' },
    { context: 'Dashboards', example: 'Skeleton cards while metrics load, replaced in place by real values.' },
    { context: 'File export', example: 'Progress indication for an operation that takes several seconds.' },
  ],
  interpretationNote:
    'The “Doherty threshold” is a popular name for a figure drawn from Doherty and Thadani (1982), which examined response times in interactive computing of that era. The ≈400 ms value is a historical reference point and is often over-simplified; it is not a universal performance guarantee or a hard usability boundary. Commonly cited rules of thumb of about 0.1 s, 1 s and 10 s (summarised by Nielsen Norman Group) describe different perceptual regimes and complement it. The descriptive labels in this demo (for example “Responsive” or “Sluggish”) are illustrative wording, not measured thresholds, and the experience of the delays is subjective.',
  references: [
    { title: 'Doherty Threshold — Laws of UX', url: 'https://lawsofux.com/doherty-threshold/', source: 'Laws of UX' },
    { title: 'Response Times: The 3 Important Limits — Nielsen Norman Group', url: 'https://www.nngroup.com/articles/response-times-3-important-limits/', source: 'NN/g' },
    { title: 'useOptimistic', url: 'https://react.dev/reference/react/useOptimistic', source: 'React' },
    { title: 'Element: animate() method', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'aria-busy', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-busy', source: 'MDN' },
  ],
}

function implementation(config: DohertyConfig) {
  const rt = Number(config.responseTime)
  const fb = config.feedback
  // Per strategy: what is declared outside the component, which hook is needed, the button, and what stands above the rows.
  const helpers: Record<string, string> = {
    spinner: `function Spinner() {
  return <span className="spinner" aria-hidden />   // see the CSS tab
}

`,
    progress: `// Fraction (0 to 1) of the known response time that has passed while the action is pending.
function useFraction(active: boolean) {
  const [fraction, setFraction] = useState(0)
  useEffect(() => {
    if (!active) { setFraction(0); return }
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      setFraction(Math.min(1, (now - start) / RESPONSE_MS))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [active])
  return fraction
}

`,
  }
  const hooks: Record<string, string> = {
    optimistic: `  const [optimisticTasks, addOptimistic] = useOptimistic(tasks, (state, next: string) => [
    { id: 'pending', title: next, pending: true },
    ...state,
  ])
`,
    progress: '  const fraction = useFraction(pending)\n',
  }
  const button =
    fb === 'immediate'
      ? `      {/* Immediate visual feedback: the button acknowledges the click in the same frame. */}
      <button onClick={add} aria-busy={pending} data-pressed={pending}>
        {pending ? 'Adding…' : 'Add task'}
      </button>`
      : '      <button onClick={add}>Add task</button>'
  const above: Record<string, string> = {
    none: '        {/* No feedback: the list simply updates when the response arrives. */}',
    immediate: '        {/* The feedback is the button above. */}',
    spinner: `        {/* Spinner row while pending. */}
        {pending && <li role="status"><Spinner /> Adding “{title}”…</li>}`,
    skeleton: `        {/* Skeleton row with the same geometry as a real row. */}
        {pending && <li aria-hidden className="row skeleton"><span /><span /></li>}`,
    optimistic: '        {/* Optimistic UI: the expected row is part of optimisticTasks, marked as pending. */}',
    progress: `        {/* Determinate progress while pending (duration known: ${rt} ms). */}
        {pending && <li><progress max={1} value={fraction} aria-label="Adding task" /></li>}`,
  }
  const rows = fb === 'optimistic' ? 'optimisticTasks' : 'tasks'
  const imports = ['useState', 'useTransition', ...(fb === 'optimistic' ? ['useOptimistic'] : []), ...(fb === 'progress' ? ['useEffect'] : [])].sort()
  return [
    {
      id: 'tsx',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: `Simulated ${rt} ms response with the "${fb}" strategy. Replace fakeRequest with your real request.`,
      code: `import { ${imports.join(', ')} } from 'react'

const RESPONSE_MS = ${rt}
const fakeRequest = (title: string) =>
  new Promise<{ id: string; title: string }>((resolve) =>
    setTimeout(() => resolve({ id: crypto.randomUUID(), title }), RESPONSE_MS))

type Task = { id: string; title: string; pending?: boolean }

function TaskRow({ task }: { task: Task }) {
  return <li style={{ opacity: task.pending ? 0.6 : 1 }}>{task.title}</li>
}

${helpers[fb] ?? ''}export function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [pending, startTransition] = useTransition()
  const title = 'Review roadmap'
${hooks[fb] ?? ''}
  function add() {
    if (pending) return // ignore repeat clicks while the action is pending
    startTransition(async () => {
${fb === 'optimistic' ? '      addOptimistic(title)\n' : ''}      const created = await fakeRequest(title)
      setTasks((previous) => [created, ...previous])
    })
  }

  return (
    <section aria-busy={pending}>
${button}
      <ul>
${above[fb] ?? above.none}
        {${rows}.map((t) => <TaskRow key={t.id} task={t} />)}
      </ul>
    </section>
  )
}`,
      notes: ['Use a real request instead of setTimeout; the timer only simulates latency.', 'On failure, roll back optimistic state and tell the user.'],
      dependencies: ['react'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'Spinner, skeleton shimmer and a determinate progress bar, with a reduced-motion fallback.',
      code: `.spinner {
  inline-size: 16px; block-size: 16px;
  border: 2px solid color-mix(in oklch, currentColor 25%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 800ms linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.skeleton span {
  display: block; block-size: 10px; border-radius: 4px;
  background: color-mix(in oklch, currentColor 14%, transparent);
  animation: pulse 1400ms ease-in-out infinite;
}
@keyframes pulse { 50% { opacity: 0.45; } }

/* Determinate progress over the known duration (${rt} ms). */
.progress > i {
  display: block; block-size: 100%; inline-size: 100%;
  transform-origin: left; transform: scaleX(0);
  animation: fill ${rt}ms linear forwards;
}
@keyframes fill { to { transform: scaleX(1); } }

@media (prefers-reduced-motion: reduce) {
  .spinner, .skeleton span { animation: none; }
}`,
    },
  ]
}

function prompt(config: DohertyConfig) {
  const labels: Record<string, string> = {
    none: 'no feedback until the result arrives',
    immediate: 'immediate visual feedback on the button itself (pressed state and "Adding…")',
    spinner: 'a loading spinner row',
    skeleton: 'a skeleton placeholder row with the same geometry as a real row',
    optimistic: 'optimistic UI: the expected row appears immediately, marked as pending, and is confirmed when the response arrives',
    progress: 'a determinate progress bar over the known duration',
  }
  return `Build an interactive demonstration of the Doherty threshold (response time and feedback) in React and TypeScript.

Scenario: a "Project tasks" card with an "Add task" button. Clicking it adds a task after a simulated response time of ${config.responseTime} ms. Let the user switch between response times of 50, 100, 200, 400, 800, 1500 and 3000 ms and between six feedback strategies: no feedback, immediate visual feedback, loading spinner, skeleton loading, optimistic UI and progress indication. The current configuration is ${config.responseTime} ms with ${labels[config.feedback] ?? labels.none}.

Behaviour: schedule the delay with a pausable, speed-aware clock; ignore repeat clicks while an action is pending but count them and show the count; animate rows in over about 180 ms; show a timeline of the response time with reference marks at 0.1 s and about 400 ms on a square-root scale; keep a small log of response time, feedback strategy and repeat clicks per action. Provide a comparison between "no feedback" and the chosen strategy at the same response time.

Scientific honesty: explain that the ~400 ms figure comes from Doherty & Thadani (1982), "The Economic Value of Rapid Response Time", IBM report GE20-0752-0, and is a historical reference point — not a universal guarantee or a hard boundary; describe delays with qualitative wording only; invent no statistics; state that delays are simulated and that the impression is subjective. Label any automatic demonstration with a simulated pointer.

Accessibility: expose pending and completed states with aria-busy and a polite live region, keep the button focusable with an accessible name, and replace spinner/shimmer with static indicators when prefers-reduced-motion is set. Use design tokens for colour.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<DohertyConfig>)
