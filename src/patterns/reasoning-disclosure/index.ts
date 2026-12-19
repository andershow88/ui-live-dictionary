import { definePattern } from '@/registry/types'

export type ReasoningDisclosureConfig = {
  stepTime: number
}

export const defaults: ReasoningDisclosureConfig = {
  stepTime: 1000,
}

export default definePattern<ReasoningDisclosureConfig>({
  id: 'reasoning-disclosure',
  slug: 'reasoning-disclosure',
  number: 83,
  name: 'Reasoning Disclosure',
  nameStatus: 'descriptive',
  aliases: ['Thinking Indicator', 'Agent Progress Steps', 'Worked For Summary', 'AI Activity Timeline'],
  shortDescription: 'A status row names the current step while an assistant works, then collapses to an expandable summary.',
  description:
    'While the assistant works, a compact row names the current step with a shimmer that runs only during the work. Afterwards it collapses to a summary such as “Worked for 5 s”, and a disclosure button reveals a timeline of the steps and their durations.',
  categories: ['ai-interfaces', 'loading-states'],
  tags: ['thinking', 'progress', 'steps', 'disclosure', 'ai', 'agent', 'shimmer', 'timeline', 'status'],
  searchKeywords: [
    'ai thinking indicator',
    'show what the assistant is doing',
    'searching documents status',
    'worked for 12 seconds',
    'expandable reasoning steps',
    'agent progress timeline',
    'shimmer status text',
  ],
  classification: {
    types: ['loading-pattern', 'feedback-pattern'],
    triggers: ['state-change', 'click'],
    motion: ['opacity', 'layout-animation'],
    platforms: ['cross-platform'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'One animated gradient on one text element while working. The animation is cancelled when the work finishes, so nothing loops at rest.',
  },
  interactionLabel: 'State Transition',
  trigger: 'An assistant starts and finishes a multi-step task',
  difficulty: 'beginner',
  techniques: ['Step data model', 'Text-clipped shimmer', 'Disclosure with aria-expanded', 'Grid-rows height transition', 'Polite live region'],
  cssProperties: ['background-clip: text', 'background-position', 'grid-template-rows', 'visibility'],
  jsApis: ['Element.animate()', 'aria-expanded', 'aria-controls', 'aria-busy', 'aria-live'],
  parameters: [
    { key: 'stepTime', label: 'Step Time', type: 'number', min: 400, max: 2500, step: 100, unit: 'ms', urlKey: 'step', description: 'Base duration of one step; individual steps take a fraction or multiple of it.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'quick', name: 'Quick', description: 'Short steps.', values: { stepTime: 600 } },
    { id: 'thorough', name: 'Thorough', description: 'Long steps, like a research task.', values: { stepTime: 1800 } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: true,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Spinner only',
    enhancedLabel: 'Reasoning disclosure',
    description: 'The baseline shows an indeterminate spinner and then the answer. The disclosure names each step and keeps a timeline of the work available afterwards.',
  },
  instruction: 'Press Run again to watch the steps, then open the “Worked for” summary to see the timeline.',
  relatedPatterns: [
    { slug: 'skeleton-to-content', reason: 'Another way to make waiting informative, with placeholders instead of named steps.' },
    { slug: 'button-to-progress', reason: 'Progress feedback inside a control; this pattern names steps instead of showing a percentage.' },
    { slug: 'streaming-response', reason: 'What follows the working state: the answer itself, streamed in.' },
    { slug: 'doherty-threshold', reason: 'Immediate, informative feedback keeps long waits tolerable.' },
    { slug: 'accordion', reason: 'The general disclosure pattern: a button with aria-expanded that shows and hides a section.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
