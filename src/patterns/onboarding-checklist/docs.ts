import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { OnboardingChecklistConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An onboarding checklist (also called a setup checklist) is a compact card that lists the few tasks a new user should complete to get value from a product. It shows how many are done (“2 of 5 done”) with a progress ring or bar, emphasises the next suggested task and ends in a calm success state that can be dismissed.',
    howItWorks:
      'The card keeps an ordered list of tasks with a done flag. Progress is the number of completed tasks divided by the total and drives the ring’s stroke-dashoffset and the counter. The first task that is not done is the “next suggested task” and is emphasised with a tinted row and a label. Completing a task toggles its flag: the check mark is an SVG path drawn with stroke-dashoffset, the ring advances, and the emphasis moves on. When every task is done, the list collapses (grid-template-rows from 1fr to 0fr) into a success message with a Dismiss button; dismissing removes the card and leaves a way to bring it back.',
    trigger: 'Activating a task (or the product detecting that the user completed it elsewhere); completing the last task; Dismiss.',
    whyUseful:
      'A visible list turns “getting set up” into a short, finite job. Progress shown so far and a clear next step make it easier to keep going; the Goal-Gradient effect and the Zeigarnik effect are two principles often cited in this context.',
    userExperience:
      'The user always knows how much is left and what to do next, and finishing feels like a small, quiet reward rather than an interruption.',
    commonlyUsed: ['SaaS dashboards after sign-up', 'Admin and settings home pages', 'Developer consoles and project setup', 'Profile completeness cards'],
  },
  technical: {
    animationProperties: ['stroke-dashoffset (check mark and progress ring)', 'background-color and border-color of the check circle', 'grid-template-rows and opacity (collapse into the success state)'],
    implementationTechniques: [
      'An ordered task list; the next suggested task is the first one that is not done',
      'Progress ring: an SVG circle with stroke-dasharray equal to its circumference and stroke-dashoffset = circumference × (1 − done / total), rotated −90° to start at the top',
      'Check mark: an SVG path with pathLength="1", stroke-dasharray 1 and stroke-dashoffset transitioning from 1 to 0',
      'Each task is a checkbox (role="checkbox" with aria-checked) or a native input; the whole row is the target',
      'Collapse with grid-template-rows: 1fr → 0fr and inert on the hidden region',
      'A polite status region that announces “3 of 5 steps done”',
    ],
    suggestedTiming: 'Check draw 300–400 ms; ring advance 400–600 ms; collapse into the success state 350–450 ms after a short pause of about half a second.',
    suggestedEasing: 'Ease-in-out for the check, ease-out for the ring and the collapse.',
    performance: [
      'Only stroke-dashoffset, colour and grid track sizes change; the list has five or so rows.',
      'Persist task state on the server or in storage so progress survives reloads.',
      'Do not poll for completion; update when the underlying action succeeds.',
    ],
    accessibility: [
      'Give each task an accessible state: role="checkbox" with aria-checked, or a real checkbox input with a label.',
      'Provide the progress as text (“2 of 5 done”), not only as a ring.',
      'Announce progress changes through a polite status region, once per change.',
      'Hide the collapsed list with inert (or visibility: hidden) so it leaves the tab order.',
      'Do not rely on colour alone: the check mark shape and the “Up next” label also mark state.',
      'With prefers-reduced-motion: reduce, show the check and the ring change instantly and crossfade into the success state.',
    ],
  },
  bestPractices: {
    whenToUse: ['A handful of concrete setup tasks lead to a first success', 'Users must do several things across different screens', 'You want a lightweight alternative to a guided tour'],
    whenNotToUse: ['When there is only one task', 'For tasks that are not actually needed to use the product', 'As a permanent fixture: let people dismiss it'],
    recommendedBehavior: [
      'Keep it to three to six tasks and start with some already completed, since progress already made is motivating.',
      'Emphasise the next suggested task and make each row a large, clear target.',
      'Update progress immediately when a task is completed, wherever that happens.',
      'End with a calm success state and let the user dismiss the card for good, with a way to bring it back.',
    ],
    commonMistakes: [
      'Long lists that feel like homework',
      'Progress that does not move when the task is completed elsewhere',
      'Using only colour to mark completion',
      'A card that cannot be dismissed',
      'Celebrating with loud animations that interrupt the work',
    ],
    mobile: ['Show the card at the top of the home screen, keep rows at least 44 px tall, and consider collapsing it to a single line with the progress ring once the user has started.'],
    reducedMotion: 'Draw no strokes: show checks and ring progress instantly, and crossfade between the list and the success state in at most 150 ms.',
  },
  useCases: [
    { context: 'SaaS onboarding', example: '“Get started” with account, invite, connect data and publish.' },
    { context: 'Developer console', example: 'Create a project, add an API key, send a first request.' },
    { context: 'Profile completion', example: 'Add a photo, a bio and a contact method.' },
  ],
  interpretationNote:
    'The two principles often cited for checklists, described by lawsofux.com: the Goal-Gradient effect is the tendency to approach a goal increasing with proximity to the goal, and the Zeigarnik effect is that people remember uncompleted or interrupted tasks better than completed tasks. The demo applies them as design intent (visible progress, clear next step); it does not measure their effect.',
  references: [
    { title: 'Goal-Gradient Effect', url: 'https://lawsofux.com/goal-gradient-effect/', source: 'Laws of UX' },
    { title: 'Zeigarnik Effect', url: 'https://lawsofux.com/zeigarnik-effect/', source: 'Laws of UX' },
    { title: 'stroke-dashoffset', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset', source: 'MDN' },
    { title: 'pathLength', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/pathLength', source: 'MDN' },
    { title: 'ARIA: progressbar role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/progressbar_role', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

export function implementation(config: OnboardingChecklistConfig): ImplementationExample[] {
  const { checkMs, ringMs, successDelay } = config
  const ts = `const tasks = [
  { id: 'account', title: 'Create your account', done: true },
  { id: 'email', title: 'Verify your email', done: true },
  { id: 'invite', title: 'Invite a teammate', done: false },
  { id: 'source', title: 'Connect a data source', done: false },
  { id: 'report', title: 'Publish your first report', done: false },
]

const card = document.querySelector<HTMLElement>('#checklist')!
const ring = card.querySelector<SVGCircleElement>('.ring')!
const count = card.querySelector<HTMLElement>('.count')!
const status = card.querySelector<HTMLElement>('[role="status"]')!
const listWrap = card.querySelector<HTMLElement>('.list-wrap')!
const success = card.querySelector<HTMLElement>('.success')!
const C = 2 * Math.PI * Number(ring.getAttribute('r'))
ring.style.strokeDasharray = String(C)

let collapseTimer = 0
let rendered = false

// The region that is collapsed must leave the tab order and the accessibility tree: inert follows the state.
function setState(state: 'open' | 'done') {
  card.dataset.state = state
  listWrap.inert = state === 'done'
  success.inert = state === 'open'
}

export function render() {
  const done = tasks.filter((task) => task.done).length
  ring.style.strokeDashoffset = String(C * (1 - done / tasks.length))
  count.textContent = \`\${done} of \${tasks.length} done\`
  if (rendered) status.textContent = \`\${done} of \${tasks.length} steps done\` // the first render announces nothing
  rendered = true

  const next = tasks.findIndex((task) => !task.done)
  card.querySelectorAll<HTMLElement>('[role="checkbox"]').forEach((row, index) => {
    row.setAttribute('aria-checked', String(tasks[index].done))
    row.toggleAttribute('data-next', index === next)
  })

  clearTimeout(collapseTimer)
  const finished = done === tasks.length
  if (finished) collapseTimer = window.setTimeout(() => setState('done'), ${successDelay})
  else setState('open')
}

card.addEventListener('click', (event) => {
  const row = (event.target as Element).closest<HTMLElement>('[role="checkbox"]')
  if (!row) return
  const task = tasks[Number(row.dataset.index)]
  task.done = !task.done
  render()
})

render()`
  const css = `.check path {
  stroke-dasharray: 1;                /* pathLength="1" on the path */
  stroke-dashoffset: 1;
  transition: stroke-dashoffset ${checkMs}ms cubic-bezier(0.65, 0, 0.35, 1) 60ms;
}
[aria-checked='true'] .check path { stroke-dashoffset: 0; }

.ring { transition: stroke-dashoffset ${ringMs}ms cubic-bezier(0.22, 1, 0.36, 1); transform: rotate(-90deg); transform-origin: center; }

[data-next] { background: color-mix(in oklab, #2a78d6 12%, white); }

/* Collapse into the success state. */
.list-wrap, .success { display: grid; transition: grid-template-rows 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out; }
.list-wrap > *, .success > * { min-height: 0; overflow: hidden; }
#checklist[data-state='open'] .list-wrap { grid-template-rows: 1fr; }
#checklist[data-state='open'] .success   { grid-template-rows: 0fr; opacity: 0; }
#checklist[data-state='done'] .list-wrap { grid-template-rows: 0fr; opacity: 0; }
#checklist[data-state='done'] .success   { grid-template-rows: 1fr; }

@media (prefers-reduced-motion: reduce) {
  .check path, .ring, .list-wrap, .success { transition: none; }
}`
  const html = `<section id="checklist" data-state="open" aria-labelledby="cl-title">
  <svg viewBox="0 0 44 44" aria-hidden="true"><circle class="ring" cx="22" cy="22" r="18" fill="none" stroke="#2a78d6" stroke-width="4" stroke-linecap="round" /></svg>
  <h3 id="cl-title">Get started</h3>
  <p><span class="count">2 of 5 done</span></p>

  <div class="list-wrap">
    <ul>
      <li><button type="button" role="checkbox" aria-checked="false" data-index="2">
        <svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 7.5" pathLength="1" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
        Invite a teammate
      </button></li>
      <!-- more tasks -->
    </ul>
  </div>

  <div class="success" inert><p>Your workspace is ready.</p><button type="button">Dismiss</button></div>
  <span role="status" class="sr-only"></span>
</section>`
  return [
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'Task state, progress ring, the next suggested task and the delayed collapse into the success state.', notes: ['`inert` is set by setState() together with data-state: never ship the open list with `inert`.'] },
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: `Check drawing (${checkMs} ms), the ring transition (${ringMs} ms) and the collapse using grid-template-rows, with a reduced-motion variant.` },
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'A labelled section, checkbox rows with a decorative check, the success region and a status region.' },
  ]
}

export function prompt(config: OnboardingChecklistConfig): string {
  const { checkMs, ringMs, successDelay } = config
  return `Implement an onboarding checklist card ("Get started").

Layout and content
- A card with a progress ring (SVG circle, r = 18 in a 44 px viewBox, rotated −90°) containing "2/5", the heading "Get started", and the text "2 of 5 done · 3 steps left". With one step left the heading says "Almost there".
- Five tasks: Create your account, Verify your email, Invite a teammate, Connect a data source, Publish your first report. The first two start as done. Each task is a full-width row with a circular check, a title, a one-line description and role="checkbox" with aria-checked.
- The first task that is not done is the next suggested task: tinted background, a 1 px inset border and an "Up next" label.

Behaviour
- Activating a task toggles it. The check mark is an SVG path (pathLength="1", dasharray 1) whose stroke-dashoffset transitions from 1 to 0 over ${checkMs} ms (ease-in-out, 60 ms delay) while the circle fills with the success colour. The ring's stroke-dashoffset (circumference × (1 − done / total)) transitions over ${ringMs} ms (ease-out). Update the counter and move the emphasis to the next open task.
- When all tasks are done, wait ${successDelay} ms, then collapse the list (grid-template-rows 1fr → 0fr, about 420 ms, with opacity) into a success state: "Your workspace is ready." and a Dismiss button. Dismissing removes the card and leaves "Setup guide dismissed. Show setup guide" which restores it. Hidden regions are inert.
- A visually hidden role="status" region announces "3 of 5 steps done" after each change.

Accessibility
- Progress is available as text, not only as the ring; state is not conveyed by colour alone.
- With prefers-reduced-motion: reduce, change checks and the ring instantly and crossfade into the success state in at most 150 ms.

Result: finite, visible progress with a clear next step and a calm ending.`
}
