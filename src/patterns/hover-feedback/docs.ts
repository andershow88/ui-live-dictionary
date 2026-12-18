import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { HoverFeedbackConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Hover feedback is a brief visual change on an interactive element while the pointer is over it. It confirms that the element is a target and that clicking will do something.',
    howItWorks:
      'The element has a rest style and a hover style. A CSS transition interpolates between them over roughly 100–200 ms. The treatments compared here change one property group each: background tint, elevation (shadow and a small lift), scale, border colour, or text/icon colour — or combine a few of them.',
    trigger: 'The pointer entering (and leaving) an interactive element.',
    whyUseful:
      'Pointer users cannot tell a button from a label by looking alone. A quick response to hover gives immediate confirmation, reduces mis-clicks and makes an interface feel responsive.',
    userExperience:
      'Elements seem to acknowledge the pointer. Moving across a list leaves a trail of soft highlights that fade out as the pointer moves on.',
    commonlyUsed: ['List rows and table rows', 'Cards that open a detail view', 'Icon buttons in toolbars', 'Primary and secondary buttons', 'Navigation links'],
  },
  technical: {
    animationProperties: ['background-color', 'border-color', 'color', 'box-shadow', 'transform: translateY() scale()'],
    implementationTechniques: [
      'A CSS transition listing only the properties that change',
      'Tinting with color-mix() against the foreground colour so the same rule works in light and dark themes',
      'Elevation as a larger, softer box-shadow together with a 1–2 px lift',
      'A shorter or scaled-down state for :active to give press feedback',
    ],
    suggestedTiming: '100–160 ms for backgrounds and colours; 150–250 ms for elevation and scale. Leaving can be as fast as or slightly faster than entering.',
    suggestedEasing: 'A decelerating curve such as ease-out or cubic-bezier(0.2, 0, 0, 1). Avoid overshoot for dense lists; reserve it for playful controls.',
    performance: [
      'List properties explicitly in transition-property instead of using “all”.',
      'transform and opacity can be composited; box-shadow and background-color repaint but are cheap for a single element.',
      'Avoid animating width, height or margin on hover — it moves neighbouring content.',
    ],
    accessibility: [
      'Hover is not available on touch screens: any information or action revealed only on hover must also be reachable by focus and tap.',
      'Give :focus-visible a style at least as visible as the hover style; do not rely on hover alone to show interactivity.',
      'Hover and focus styling should not rely on colour change alone for meaning (WCAG 1.4.1 Use of Color).',
      'Respect prefers-reduced-motion by keeping colour/background changes and dropping lift and scale.',
    ],
  },
  bestPractices: {
    whenToUse: ['Every pointer-operable control and clickable row', 'Cards that behave as links or buttons', 'Toolbar and navigation items'],
    whenNotToUse: ['Non-interactive text or decorative cards — feedback would suggest a function they do not have', 'As the only way to show a control (touch devices have no hover)'],
    recommendedBehavior: [
      'Pick one dominant treatment per component type and use it consistently',
      'Keep the change subtle: a 4–8 % tint, a 2 px lift or a 2–3 % scale is usually enough',
      'Use a faster transition for small controls and a slightly slower one for cards',
      'Add a distinct pressed state',
    ],
    commonMistakes: [
      'Scale changes on rows or text that reflow or blur neighbouring content',
      'Transitions on “all” that animate unintended properties',
      'Different treatments for similar components, which makes the interface feel inconsistent',
      'Hover styles that are never reset on touch devices, leaving a “sticky” hover after tapping',
    ],
    mobile: ['Wrap hover styles in @media (hover: hover) so touch devices do not get a sticky hover state; provide a pressed state instead.'],
    reducedMotion: 'Keep colour, background and border changes; remove translation and scale.',
  },
  useCases: [
    { context: 'File browser', example: 'Rows tint on hover and show the row actions.' },
    { context: 'Dashboard', example: 'Metric cards lift slightly to signal that they open a detail view.' },
    { context: 'Toolbar', example: 'Icon buttons gain a rounded background so the target area is visible.' },
  ],
  interpretationNote:
    '“Hover feedback” is a descriptive name rather than an established term. It is interpreted here as the full set of subtle state changes on hover (background, elevation, scale, border, colour) that can be compared and tuned.',
  references: [
    { title: ':hover', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/:hover', source: 'MDN' },
    { title: 'Using CSS transitions', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions', source: 'MDN' },
    { title: 'hover media feature', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover', source: 'MDN' },
    { title: 'color-mix()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix', source: 'MDN' },
    { title: 'Understanding Success Criterion 1.4.1: Use of Color', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html', source: 'W3C' },
  ],
}

const LABELS: Record<string, string> = { background: 'background tint', elevation: 'elevation', scale: 'scale', border: 'border', color: 'colour', combined: 'combined' }

function hoverRules(config: HoverFeedbackConfig) {
  const i = config.intensity
  const r = (n: number) => Math.round(n * 100) / 100
  const t = config.treatment
  const rules: string[] = []
  if (t === 'background' || t === 'combined') rules.push(`  background-color: color-mix(in oklch, var(--foreground) ${r(6 * i)}%, transparent);`)
  if (t === 'elevation' || t === 'combined') {
    rules.push(`  background-color: var(--card);`)
    rules.push(`  box-shadow: 0 ${r(4 * i)}px ${r(14 * i)}px rgb(0 0 0 / ${r(0.1 + 0.04 * i)}), 0 1px 3px rgb(0 0 0 / 0.08);`)
  }
  const lift = t === 'elevation' ? 1.5 * i : t === 'combined' ? 1 * i : 0
  const scale = t === 'scale' ? 1 + 0.022 * i : t === 'combined' ? 1 + 0.011 * i : 1
  if (lift || scale !== 1) rules.push(`  transform: ${lift ? `translateY(-${r(lift)}px) ` : ''}${scale !== 1 ? `scale(${r(scale)})` : ''}`.trimEnd() + ';')
  if (t === 'border' || t === 'combined') rules.push(`  border-color: color-mix(in oklch, var(--accent) ${Math.min(100, r(70 * i))}%, transparent);`)
  if (t === 'color') rules.push(`  color: color-mix(in oklch, var(--accent) ${Math.min(100, r(80 * i))}%, var(--foreground));`)
  return rules.join('\n')
}

function css(config: HoverFeedbackConfig) {
  return `.interactive {
  border: 1px solid transparent;
  transition-property: background-color, border-color, box-shadow, color, transform;
  transition-duration: ${config.duration}ms;
  transition-timing-function: ${config.easing};
}

/* Only apply hover styles on devices that can hover — avoids sticky hover on touch. */
@media (hover: hover) {
  .interactive:hover {
${hoverRules(config).replace(/^/gm, '  ')}
  }
}
${config.pressFeedback ? `
.interactive:active {
  transform: scale(0.97);
}
` : ''}
.interactive:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .interactive,
  .interactive:hover,
  .interactive:active {
    transform: none;
  }
}`
}

function implementation(config: HoverFeedbackConfig): ImplementationExample[] {
  return [
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: `The ${LABELS[config.treatment] ?? config.treatment} treatment at intensity ${config.intensity}×. Colours reference custom properties (--foreground, --card, --accent) that you define in your theme.`,
      code: css(config),
      notes: ['The hover rules sit inside @media (hover: hover) so touch devices keep their resting style.'],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'When hover state has to be tracked in JavaScript (for example to drive a tooltip or a simulated pointer), keep it in state and derive the style from it.',
      code: `import { useState } from 'react'
import type { ComponentProps } from 'react'

const TRANSITION = {
  transitionProperty: 'background-color, border-color, box-shadow, color, transform',
  transitionDuration: '${config.duration}ms',
  transitionTimingFunction: '${config.easing}',
} as const

export function HoverRow({ children, ...props }: ComponentProps<'button'>) {
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)

  return (
    <button
      type="button"
      {...props}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => { setHovered(false); setPressed(false) }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      style={{
        ...TRANSITION,
        border: '1px solid transparent',
        background: hovered ? 'color-mix(in oklch, currentColor ${Math.round(6 * config.intensity * 100) / 100}%, transparent)' : 'transparent',${config.pressFeedback ? `
        transform: pressed ? 'scale(0.97)' : 'none',` : ''}
      }}
    >
      {children}
    </button>
  )
}`,
    },
  ]
}

function prompt(config: HoverFeedbackConfig) {
  return `Implement consistent hover feedback for interactive elements (list rows, cards, icon buttons and buttons).

Treatment: ${LABELS[config.treatment] ?? config.treatment}, at an intensity of ${config.intensity}× the default strength. Transition duration ${config.duration} ms with easing ${config.easing}. Press feedback: ${config.pressFeedback ? 'scale to 0.97 while pressed' : 'none'}.

Behaviour:
- Rest and hover styles are interpolated with a CSS transition that lists only the changing properties (background-color, border-color, color, box-shadow, transform) — never "transition: all".
- Tint with color-mix() against the foreground colour so the treatment works in light and dark themes.
- Elevation means a larger, softer shadow plus a 1–2 px lift; scale stays below 1.04 so text does not blur or reflow.
- Leaving an element eases it back to rest with the same timing.

Requirements:
- Apply hover rules only inside @media (hover: hover) to avoid sticky hover on touch devices.
- Provide a :focus-visible style that is at least as visible as the hover style.
- Under prefers-reduced-motion: reduce, keep colour/background changes and remove translation and scale.
- Use one dominant treatment per component type so the interface feels consistent.`
}

export { documentation, implementation, prompt, css }

void ({ documentation, implementation, prompt, css } satisfies DocsModule<HoverFeedbackConfig>)
