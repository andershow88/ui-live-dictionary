import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { GoalGradientConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'The goal-gradient effect is the tendency to approach a goal increasing with proximity to the goal. Laws of UX takes from it that the closer users are to completing a task, the faster they work towards reaching it, and that a clear indication of progress helps motivate them to complete tasks.',
    howItWorks:
      'A profile-setup checklist is shown with two progress displays that track the same real work. The first counts only the steps still ahead and starts at zero. The second also counts the steps that were genuinely completed earlier (creating the account, verifying the email). When two or fewer steps remain, the final stretch can be emphasised with a thicker, coloured bar and a message. The demo illustrates the idea and does not measure any change in behaviour.',
    trigger: 'Pressing “Complete next step” to advance both displays.',
    whyUseful:
      'It is a prompt to show where someone is in a process and how far the end is, using real information, rather than leaving them to guess.',
    userExperience:
      'A bar that starts partly filled with real earlier work and gets more prominent near the end makes the remaining distance easy to read.',
    commonlyUsed: ['Profile completion', 'Onboarding checklists', 'Multi-step forms', 'Loyalty and stamp cards', 'Course progress'],
  },
  technical: {
    animationProperties: ['width (300 ms)', 'height and background-color (200–300 ms)'],
    implementationTechniques: [
      'role="progressbar" with aria-valuemin, aria-valuemax, aria-valuenow and a readable aria-valuetext',
      'Progress derived from a list of real steps, with already-completed ones included only when they genuinely happened',
      'A modifier for the final stretch (remaining ≤ 2) that changes bar height, colour and message',
      'A polite live region announcing each completed step',
    ],
    suggestedTiming: 'Bar width 250–350 ms; no repeating animation.',
    suggestedEasing: 'ease-out',
    performance: ['Width transitions on two elements; no layout work outside the transitions.'],
    accessibility: [
      'Expose progress as text and as a progressbar role, not only as a coloured bar.',
      'The final stretch is marked by a text message and not by colour alone.',
      'Completed and open steps use icons with accessible names, not only colour.',
      'The demo makes no conformance guarantee.',
    ],
  },
  bestPractices: {
    whenToUse: ['Multi-step tasks where the end is well defined', 'Onboarding or completion flows with real, countable steps', 'Cases where users may not know how much is left'],
    whenNotToUse: ['Tasks with an unknown length', 'Where steps could be invented or inflated to look better'],
    recommendedBehavior: [
      'Provide a clear indication of progress',
      'Count only work that was actually done',
      'Say what is left in plain words (“2 steps to go”)',
      'Let people skip or leave without penalty',
    ],
    commonMistakes: [
      'Fake or padded progress (Laws of UX mentions artificial progress; this demo deliberately does not use it because invented steps mislead people)',
      'A bar that jumps backwards or changes its total during the task',
      'Progress shown only by colour',
      'Treating the principle as a guaranteed conversion tactic',
    ],
    mobile: ['Keep the bar and the remaining-steps message visible without scrolling on small screens.'],
    reducedMotion: 'The transitions only smooth width and colour changes; the state is fully visible without them, so no separate alternative is required.',
  },
  useCases: [
    { context: 'Onboarding', example: 'Profile 3 of 5 complete, with the remaining steps listed.' },
    { context: 'Loyalty card', example: 'Stamps already earned shown on the card, with the remaining count.' },
    { context: 'Checkout', example: 'Step 2 of 3 with the final step labelled.' },
  ],
  interpretationNote:
    'Laws of UX describes the effect and mentions artificial progress. This page deliberately shows only honest progress: both displays are built from real steps, and the second one differs solely by counting steps that were truly done. It is an illustration, not evidence of any size of effect.',
  references: [
    { title: 'Goal-Gradient Effect — Laws of UX', url: 'https://lawsofux.com/goal-gradient-effect/', source: 'Laws of UX' },
    { title: 'Understanding SC 1.4.1: Use of Color', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html', source: 'W3C' },
  ],
}

export function implementation(config: GoalGradientConfig): ImplementationExample[] {
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'Progress from real steps, including steps genuinely completed earlier, with an emphasised final stretch.',
      code: `type Step = { label: string; done: boolean }

export function SetupProgress({ steps }: { steps: Step[] }) {
  // ${config.priorDone} earlier step(s) were really completed and stay in the list as done.
  const done = steps.filter((s) => s.done).length
  const left = steps.length - done
  const nearGoal = ${config.nearGoal} && left > 0 && left <= 2

  return (
    <section aria-label="Profile setup">
      <div
        role="progressbar"
        aria-label="Profile setup progress"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={done}
        aria-valuetext={\`\${done} of \${steps.length} steps done\`}
        data-near-goal={nearGoal}
        className="bar"
      >
        <div className="bar__fill" style={{ width: \`\${(done / steps.length) * 100}%\` }} />
      </div>
      <p>{left === 0 ? 'All done' : nearGoal ? \`Almost there: \${left} to go\` : \`\${left} steps to go\`}</p>
    </section>
  )
}`,
      notes: ['Never add steps only to make the bar look further along.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The final stretch gets a thicker, accented bar.',
      code: `.bar { height: 10px; border-radius: 999px; background: var(--muted); transition: height 200ms ease-out; }
.bar__fill { height: 100%; border-radius: inherit; background: color-mix(in oklch, var(--foreground) 55%, transparent); transition: width 300ms ease-out, background-color 300ms; }
.bar[data-near-goal='true'] { height: 14px; }
.bar[data-near-goal='true'] .bar__fill { background: var(--accent); }`,
    },
  ]
}

export function prompt(config: GoalGradientConfig): string {
  return `Build an illustration of the goal-gradient effect in React and TypeScript, as described by Laws of UX: the tendency to approach a goal increases with proximity to the goal, so show a clear indication of progress.

Content: a profile-setup checklist. ${config.steps} steps remain (Add a profile photo, Connect your calendar, Invite a teammate, …). Show two panels that track the same work: "Starts at zero" counts only those ${config.steps} steps; "Shows prior progress" also counts ${config.priorDone} steps that were genuinely completed earlier (Create your account, Verify your email, …). A "Complete next step" button advances both; a Reset button restores them.

Each panel has a role="progressbar" with aria-valuenow and aria-valuetext, an "n of N" count, a message ("k steps to go"). ${config.nearGoal ? 'When two or fewer steps remain, make the bar thicker and coloured and say "Almost there: k steps to go" (text, not colour alone).' : 'Do not change the styling near the end.'}

Ethics: include a short note that only real progress is counted; do not pad the list with invented steps. Do not claim percentages or study results; state that this is an illustration, not a measurement. Announce each completed step in a polite live region; use design tokens.`
}

void ({ documentation, implementation, prompt } satisfies DocsModule<GoalGradientConfig>)
