import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ProximityConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'The law of proximity states that objects that are near, or proximate to each other, tend to be grouped together. Laws of UX lists it among the Gestalt laws of grouping and notes that proximity helps establish a relationship with nearby objects and helps users understand and organise information faster.',
    howItWorks:
      'A small delivery form is shown with three kinds of gap: between a label and its input, between fields in the same group, and between groups. At 0 % grouping all three are equal, so grouping is ambiguous. Moving the slider toward 100 % shrinks the first two and enlarges the third, so the fields read as three groups (name, address, contact). You can outline the groups the spacing produces. This is an illustration; it does not measure how people perceive it.',
    trigger: 'Dragging the slider, or using its keyboard controls.',
    whyUseful:
      'Spacing is one of the cheapest ways to show structure. The demo makes the relation visible: relative distance, not absolute size, tells people what belongs together.',
    userExperience:
      'With equal gaps it is unclear whether a label belongs to the input above or below it. With grouped spacing each label clearly belongs to its own field and related fields cluster.',
    commonlyUsed: ['Form layouts', 'Settings pages', 'Cards and list items', 'Navigation groups', 'Dashboards'],
  },
  technical: {
    animationProperties: ['gap (changes with the slider value)'],
    implementationTechniques: [
      'A spacing scale with three roles: label to input (small), item to item within a group (medium), group to group (large)',
      'Gaps interpolated from the slider value; the readout shows the actual pixel values',
      'Group wrappers as real DOM elements, so the same structure can carry fieldset and legend semantics where appropriate',
      'role="slider" with aria-valuenow, aria-valuetext and the APG keyboard support (arrows, Home, End, Page Up/Down)',
    ],
    suggestedTiming: 'The slider is direct manipulation; any automatic change should take 1–2 s with ease-in-out.',
    suggestedEasing: 'ease-in-out for the automatic demonstration.',
    performance: ['Changing gaps relayouts a small form; avoid doing this per frame on large pages. In production, choose the spacing statically.'],
    accessibility: [
      'Visual grouping alone is not enough for assistive technology: use fieldset and legend (or role="group" with a label) for real related groups.',
      'Keep the label and its input programmatically associated (for/id) regardless of spacing.',
      'The slider uses role="slider" with keyboard support; it is a demonstration control, not part of a form.',
      'The demo makes no conformance guarantee.',
    ],
  },
  bestPractices: {
    whenToUse: ['Forms and settings with several related fields', 'Any layout where items belong to different groups', 'Replacing borders and boxes with whitespace'],
    whenNotToUse: ['When the relation is not what the spacing suggests: proximity makes unrelated items look related', 'As the only grouping cue for content that must be understood by non-visual users'],
    recommendedBehavior: [
      'Keep labels closer to their own inputs than to neighbouring ones',
      'Make the gap between groups clearly larger than the gap within a group',
      'Use a consistent spacing scale',
      'Add real group semantics for related controls',
    ],
    commonMistakes: [
      'Uniform spacing everywhere, so labels float between two fields',
      'A label closer to the previous input than to its own',
      'Gaps within a group that are almost as large as gaps between groups',
      'Relying on whitespace when the content is shown in a different order for assistive technology',
    ],
    mobile: ['On small screens, keep the relative relationship (label closest to its input, groups clearly separated) even when absolute gaps shrink.'],
    reducedMotion: 'The slider is directly manipulated and the automatic change is skipped under reduced motion: the layout jumps to the target value instead of animating.',
  },
  useCases: [
    { context: 'Checkout', example: 'Name, address and payment fields in three visually separate groups.' },
    { context: 'Settings', example: 'Related toggles close together, with a larger gap before the next section.' },
    { context: 'Cards', example: 'A title, its description and its action grouped against neighbouring cards.' },
  ],
  interpretationNote: 'The description follows the Laws of UX page for the law of proximity. The pixel gaps in the demo are illustrative values chosen for readability, not recommended standards.',
  references: [
    { title: 'Law of Proximity — Laws of UX', url: 'https://lawsofux.com/law-of-proximity/', source: 'Laws of UX' },
    { title: 'Slider Pattern — WAI-ARIA APG', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/slider/', source: 'WAI-ARIA APG' },
  ],
}

export function implementation(config: ProximityConfig): ImplementationExample[] {
  return [
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: `Three spacing roles. Uniform spacing uses one gap (${config.uniformGap}px); grouped spacing makes the group gap clearly larger.`,
      code: `.form { display: flex; flex-direction: column; gap: var(--gap-group, 34px); }
.form fieldset { display: flex; flex-direction: column; gap: var(--gap-field, 10px); border: 0; padding: 0; margin: 0; }
.form .field { display: flex; flex-direction: column; gap: var(--gap-label, 3px); }

/* Uniform (ambiguous): every gap is ${config.uniformGap}px */
.form.uniform, .form.uniform fieldset, .form.uniform .field { gap: ${config.uniformGap}px; }`,
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'Group semantics with fieldset/legend plus gap roles driven by CSS custom properties.',
      code: `export function DeliveryForm() {
  return (
    <form className="form">
      <fieldset>
        <legend className="sr-only">Name</legend>
        <div className="field"><label htmlFor="first">First name</label><input id="first" /></div>
        <div className="field"><label htmlFor="last">Last name</label><input id="last" /></div>
      </fieldset>
      <fieldset>
        <legend className="sr-only">Delivery address</legend>
        <div className="field"><label htmlFor="street">Street</label><input id="street" /></div>
        <div className="field"><label htmlFor="city">City</label><input id="city" /></div>
      </fieldset>
    </form>
  )
}`,
    },
  ]
}

export function prompt(config: ProximityConfig): string {
  return `Build an illustration of the law of proximity (objects that are near each other tend to be grouped together, as described by Laws of UX) in React and TypeScript.

Content: a delivery form with three groups: Name (First name, Last name), Delivery address (Street, City), Contact (Email). A slider named "Spacing" (role="slider", arrow keys, Home/End, Page Up/Down, aria-valuetext) moves the form between 0 % (uniform: every gap, including label to input, is ${config.uniformGap} px) and 100 % (grouped: label to input 3 px, field to field in a group 10 px, group to group 34 px). Start at ${config.grouping} %.

Show a readout of the three gaps in px and a sentence that explains what the spacing communicates at the current value. ${config.highlight ? 'Outline the perceived groups with dashed borders and name tags that fade in as grouping increases, with a switch to turn the outlines off.' : 'Do not outline the groups.'}

Keep label and input associated with for/id; use fieldset and legend for real groups. Do not claim measurements or study results; state that it is an illustration. Under prefers-reduced-motion skip automatic animation. Use design tokens, visible focus, targets of at least 24 px.`
}

void ({ documentation, implementation, prompt } satisfies DocsModule<ProximityConfig>)
