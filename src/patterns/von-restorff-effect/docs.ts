import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { VonRestorffConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'The Von Restorff effect, also known as the Isolation Effect, predicts that when multiple similar objects are present, the one that differs from the rest is most likely to be remembered (this is how Laws of UX states it). Designers use it to make a key item or action visually distinctive.',
    howItWorks:
      'Among three otherwise identical plan cards, one is given a different treatment: a tinted background, a strong border and a badge. You can choose which plan stands out, switch the emphasis off, emphasise every plan to see the cues compete, and preview the result in greyscale. The demo illustrates what “differs from the rest” can look like. It does not measure memory or show that the effect occurs for you.',
    trigger: 'Changing which item is emphasised, the style of the cue, or switching the emphasis on and off.',
    whyUseful:
      'It is a reminder to decide what really matters most on a page and to make exactly that distinct, instead of giving everything the same weight or emphasising everything.',
    userExperience:
      'With one distinct item the eye has a clear entry point. With none, the items look interchangeable; with all of them emphasised, the cues compete with one another.',
    commonlyUsed: ['Recommended plan in a pricing table', 'Primary action among secondary actions', 'Current step in a stepper', 'Important notice among routine messages'],
  },
  technical: {
    animationProperties: ['background-color', 'border-color', 'box-shadow (short 200 ms transition)'],
    implementationTechniques: [
      'Identical base styles for all items, with a single modifier (data attribute or class) for the distinct one',
      'Two independent cues for the distinct item: colour (tint, border) and a non-colour cue (badge text, border weight, shape)',
      'Emphasis driven by state so it can be turned off and moved',
      'A CSS grayscale() filter on the list to check that the cues survive without colour',
    ],
    suggestedTiming: 'Change of emphasis 150–200 ms; no looping or pulsing needed.',
    suggestedEasing: 'ease-out',
    performance: ['Only colours and shadows of three cards change; no animation runs at rest.'],
    accessibility: [
      'Do not rely on colour alone to mark the distinct item (Laws of UX makes the same point); WCAG 2.2 SC 1.4.1 Use of Color covers this. The badge text and border weight carry the meaning here.',
      'Screen reader users should also learn which item is recommended: put the information in text (“Recommended”), not only in styling.',
      'Consider users with motion sensitivity if motion is used as the cue; this demo uses none.',
      'The demo makes no conformance guarantee.',
    ],
  },
  bestPractices: {
    whenToUse: ['One item really is the most important choice', 'The default or recommended option should be easy to find', 'A critical warning must not be lost among routine messages'],
    whenNotToUse: ['Everything is equally important', 'The emphasis would favour an option that is not in the user’s interest', 'The page already has several emphasised items'],
    recommendedBehavior: [
      'Make important information or key actions visually distinctive',
      'Use restraint so emphasised items do not compete with one another',
      'Combine colour with a second cue',
      'Make sure an emphasised item is not mistaken for an advertisement',
    ],
    commonMistakes: [
      'Emphasising several items until none stands out',
      'Using colour as the only cue',
      'Emphasising the option that benefits the business at the expense of the user without saying why',
      'Treating the principle as proof that an emphasised item will be remembered in every context',
    ],
    mobile: ['On narrow screens the cards stack; keep the badge text visible and do not move the emphasised plan out of view.'],
    reducedMotion: 'The only motion is a short colour and shadow transition; it carries no meaning, and the emphasis is fully expressed in the resting state, so no extra alternative is needed.',
  },
  useCases: [
    { context: 'Pricing', example: 'One recommended plan with a badge and a stronger border.' },
    { context: 'Forms', example: 'A single primary button next to quieter secondary ones.' },
    { context: 'Notifications', example: 'A security alert visually distinct from routine updates.' },
  ],
  interpretationNote:
    'This page presents the principle as the Laws of UX page for the Von Restorff effect states it, and illustrates it. It does not report measurements or claim an effect size. The demo does not test anyone’s memory.',
  references: [
    { title: 'Von Restorff Effect — Laws of UX', url: 'https://lawsofux.com/von-restorff-effect/', source: 'Laws of UX' },
    { title: 'Understanding SC 1.4.1: Use of Color', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html', source: 'W3C' },
  ],
}

export function implementation(config: VonRestorffConfig): ImplementationExample[] {
  const colourOnly = config.cue === 'colour'
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'One distinct item among identical ones, marked by colour and a text badge.',
      code: `type Plan = { id: string; name: string; price: string }

export function Plans({ plans, highlighted = '${config.highlighted}' }: { plans: Plan[]; highlighted?: string }) {
  return (
    <div className="plans">
      {plans.map((plan) => {
        const distinct = plan.id === highlighted
        return (
          <article key={plan.id} className="plan" data-distinct={distinct}>
            ${colourOnly ? '{/* colour-only cue: add a second, non-colour cue before shipping */}' : '{distinct && <span className="plan__badge">Recommended</span>}'}
            <h3>{plan.name}</h3>
            <p>{plan.price}</p>
          </article>
        )
      })}
    </div>
  )
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The distinct style is a single modifier; the border weight is a second cue besides colour.',
      code: `.plan { border: 2px solid var(--border); background: var(--card); transition: background-color 200ms, border-color 200ms; }
.plan[data-distinct='true'] {
  border-color: var(--accent);
  background: color-mix(in oklch, var(--accent) 7%, var(--card));
}
.plan__badge { background: var(--accent); color: var(--accent-foreground); font-weight: 600; }

/* Test that the cue survives without colour. */
.plans.preview-greyscale { filter: grayscale(1); }`,
    },
  ]
}

export function prompt(config: VonRestorffConfig): string {
  return `Build an illustration of the Von Restorff effect (Isolation Effect) in React and TypeScript, as described by Laws of UX: among similar items, the one that differs from the rest is the most likely to be remembered.

Content: a pricing row with three fictional plans (Starter $0, Pro $12, Team $29 per user per month, three features each). Initially "${config.highlighted}" is the distinct one with the cue style "${config.cue}" (colour plus badge, colour only, or everything emphasised).

Controls: an Emphasis switch, a radio group to choose which plan stands out, a cue style radio group (Colour + badge / Colour only / Everything) and a Greyscale preview switch (CSS grayscale filter). Show short guidance: use restraint, do not rely on colour alone, and say plainly that this is an illustration, not a measurement.

Do not claim percentages or study results. Accessibility: the distinct item must be identifiable by text (badge) and border weight, not by colour alone; visible focus; design tokens only. Transition colours over 200 ms; no continuous animation.`
}

void ({ documentation, implementation, prompt } satisfies DocsModule<VonRestorffConfig>)
