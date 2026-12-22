import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { HoverFeedbackConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Hover feedback is a brief visual change on an interactive element while the pointer is over it. It confirms that the element is a target and that clicking will do something.',
    howItWorks:
      'The element has a rest style and a hover style. A CSS transition interpolates between them over roughly 100–200 ms. The treatments compared here change one property group each: background tint, elevation (shadow and a small lift), scale, border colour, or text/icon colour — or combine a few of them. Text links get their own treatment, the underline sweep: an underline scales in from the left edge on hover and keyboard focus and, when the pointer leaves, out towards the right edge.',
    trigger: 'The pointer entering (and leaving) an interactive element.',
    whyUseful:
      'Pointer users cannot tell a button from a label by looking alone. A quick response to hover gives immediate confirmation, reduces mis-clicks and makes an interface feel responsive.',
    userExperience:
      'Elements seem to acknowledge the pointer. Moving across a list leaves a trail of soft highlights that fade out as the pointer moves on.',
    commonlyUsed: ['List rows and table rows', 'Cards that open a detail view', 'Icon buttons in toolbars', 'Primary and secondary buttons', 'Navigation links'],
  },
  technical: {
    animationProperties: ['background-color', 'border-color', 'color', 'box-shadow', 'transform: translateY() scale()', 'transform: scaleX() with transform-origin (underline sweep)'],
    implementationTechniques: [
      'A CSS transition listing only the properties that change',
      'Tinting with color-mix() against the foreground colour so the same rule works in light and dark themes',
      'Elevation as a larger, softer box-shadow together with a 1–2 px lift',
      'A shorter or scaled-down state for :active to give press feedback',
      'Underline sweep: a ::after pseudo-element under the link scales from scaleX(0) to scaleX(1); its transform-origin is right at rest and left on hover, so the line enters from the left and leaves to the right',
      'The pseudo-element needs a one-line link (display: inline-block). For links that can wrap, animate background-size of a linear-gradient background on the inline link instead, which follows every line',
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
      'An underline that appears only on hover suits navigation and footer links, whose position marks them as links. Links in running text should stay underlined at rest so they are not identified by colour alone (WCAG 1.4.1, failure F73).',
      'Show the underline sweep on :focus-visible as well, and keep a focus outline: keyboard users get the same confirmation as pointer users.',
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
      'Reserve the underline sweep for navigation, footer and other standalone links; links in body text keep their underline and only make it stronger',
    ],
    commonMistakes: [
      'Scale changes on rows or text that reflow or blur neighbouring content',
      'Transitions on “all” that animate unintended properties',
      'Different treatments for similar components, which makes the interface feel inconsistent',
      'Hover styles that are never reset on touch devices, leaving a “sticky” hover after tapping',
      'Removing the underline from links in running text and showing it only on hover',
    ],
    mobile: ['Wrap hover styles in @media (hover: hover) so touch devices do not get a sticky hover state; provide a pressed state instead.'],
    reducedMotion: 'Keep colour, background and border changes; remove translation and scale. The underline sweep becomes a short fade (at most 150 ms) of a full-width underline.',
  },
  useCases: [
    { context: 'File browser', example: 'Rows tint on hover and show the row actions.' },
    { context: 'Dashboard', example: 'Metric cards lift slightly to signal that they open a detail view.' },
    { context: 'Toolbar', example: 'Icon buttons gain a rounded background so the target area is visible.' },
    { context: 'Site navigation', example: 'Header links draw an underline in from the left on hover and keyboard focus.' },
  ],
  interpretationNote:
    '“Hover feedback” is a descriptive name rather than an established term. It is interpreted here as the full set of subtle state changes on hover (background, elevation, scale, border, colour, and an underline sweep for text links) that can be compared and tuned.',
  references: [
    { title: ':hover', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/:hover', source: 'MDN' },
    { title: 'Using CSS transitions', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions', source: 'MDN' },
    { title: 'hover media feature', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover', source: 'MDN' },
    { title: 'color-mix()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix', source: 'MDN' },
    { title: 'Understanding Success Criterion 1.4.1: Use of Color', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html', source: 'W3C' },
    { title: 'F73: Failure of Success Criterion 1.4.1 due to creating links that are not visually evident without color vision', url: 'https://www.w3.org/WAI/WCAG22/Techniques/failures/F73', source: 'W3C' },
    { title: 'G183: Using a contrast ratio of at least 3:1 to distinguish inline text links from surrounding text', url: 'https://www.w3.org/WAI/WCAG22/Techniques/general/G183', source: 'W3C' },
    { title: 'transform-origin', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/transform-origin', source: 'MDN' },
    { title: '::after', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/::after', source: 'MDN' },
  ],
}

const LABELS: Record<string, string> = { background: 'background tint', elevation: 'elevation', scale: 'scale', border: 'border', color: 'colour', underline: 'underline sweep', combined: 'combined' }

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

/** The same hover rules as a React style object (the lines inside HOVER = { ... }). */
function hoverStyleLines(config: HoverFeedbackConfig) {
  const i = config.intensity
  const r = (n: number) => Math.round(n * 100) / 100
  const t = config.treatment
  const lines: string[] = []
  if (t === 'background' || t === 'combined') lines.push(`  backgroundColor: 'color-mix(in oklch, var(--foreground) ${r(6 * i)}%, transparent)',`)
  if (t === 'elevation' || t === 'combined') {
    lines.push(`  backgroundColor: 'var(--card)',`)
    lines.push(`  boxShadow: '0 ${r(4 * i)}px ${r(14 * i)}px rgb(0 0 0 / ${r(0.1 + 0.04 * i)}), 0 1px 3px rgb(0 0 0 / 0.08)',`)
  }
  if (t === 'border' || t === 'combined') lines.push(`  borderColor: 'color-mix(in oklch, var(--accent) ${Math.min(100, r(70 * i))}%, transparent)',`)
  if (t === 'color') lines.push(`  color: 'color-mix(in oklch, var(--accent) ${Math.min(100, r(80 * i))}%, var(--foreground))',`)
  // A later backgroundColor would replace an earlier one in an object literal: keep the last one only.
  const seen = new Set<string>()
  return lines.reverse().filter((line) => { const key = line.split(':')[0]; if (seen.has(key)) return false; seen.add(key); return true }).reverse()
}

/** Underline thickness: 2 px at intensity 1×, in half-pixel steps from 1 to 4 px (the demo uses the same rule). */
const thickness = (intensity: number) => Math.min(4, Math.max(1, Math.round(4 * intensity) / 2))

function underlineCss(config: HoverFeedbackConfig) {
  const t = thickness(config.intensity)
  return `/* Navigation links: the underline sweeps in from the left and leaves to the right. */
.nav-link {
  position: relative;
  display: inline-block; /* one line: a pseudo-element cannot follow a link that wraps */
}

.nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: ${t}px;
  border-radius: ${t}px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: right;
  transition: transform ${config.duration}ms ${config.easing};
}

/* Hover only on devices that can hover; keyboard focus everywhere. */
@media (hover: hover) {
  .nav-link:hover::after {
    transform: scaleX(1);
    transform-origin: left;
  }
}

.nav-link:focus-visible::after {
  transform: scaleX(1);
  transform-origin: left;
}

.nav-link:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
}

/* Links in running text keep their underline at rest; hover only makes it stronger. */
.prose a {
  text-decoration-line: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}

@media (hover: hover) {
  .prose a:hover {
    text-decoration-thickness: 2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-link::after {
    transform: scaleX(1);
    opacity: 0;
    transition: opacity ${Math.min(config.duration, 150)}ms ease-out;
  }

  .nav-link:hover::after,
  .nav-link:focus-visible::after {
    opacity: 1;
  }
}`
}

function underlineImplementation(config: HoverFeedbackConfig): ImplementationExample[] {
  const t = thickness(config.intensity)
  return [
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: `An underline sweep for navigation links: a ${t} px line under the link that enters from the left over ${config.duration} ms and leaves to the right. Links in running text keep a resting underline.`,
      code: underlineCss(config),
      notes: [
        'transform-origin changes at once (it is not in the transition), so a hidden line always grows from the left and shrinks to the right.',
        'For links that can wrap onto several lines, animate background-size of a linear-gradient background on the inline link instead of a pseudo-element.',
      ],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'The same sweep with hover and keyboard focus kept in state, for components that already style through props or when hover has to drive other behaviour.',
      code: `import { useState } from 'react'
import type { ComponentProps } from 'react'

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function SweepLink({ children, style, ...props }: ComponentProps<'a'>) {
  const [hovered, setHovered] = useState(false)
  const [focusVisible, setFocusVisible] = useState(false)
  const shown = hovered || focusVisible
  const reduce = reduceMotion()

  return (
    <a
      {...props}
      // Touch has no hover: only mouse and pen pointers show it, so a tap leaves no sticky underline.
      onPointerEnter={(event) => setHovered(event.pointerType !== 'touch')}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocusVisible(event.currentTarget.matches(':focus-visible'))}
      onBlur={() => setFocusVisible(false)}
      style={{ ...style, position: 'relative', display: 'inline-block' }}
    >
      {children}
      <span
        aria-hidden
        style={{
          position: 'absolute', left: 0, right: 0, bottom: -2,
          height: ${t}, borderRadius: ${t}, background: 'currentColor',
          ...(reduce
            ? { opacity: shown ? 1 : 0, transition: 'opacity ${Math.min(config.duration, 150)}ms ease-out' }
            : {
                transform: shown ? 'scaleX(1)' : 'scaleX(0)',
                transformOrigin: shown ? 'left' : 'right',
                transition: 'transform ${config.duration}ms ${config.easing}',
              }),
        }}
      />
    </a>
  )
}`,
      notes: ['Keep a visible focus outline on the link as well (for example with :focus-visible in CSS); the underline adds to it.'],
    },
  ]
}

function underlinePrompt(config: HoverFeedbackConfig) {
  const t = thickness(config.intensity)
  return `Implement an underline sweep as the hover feedback for navigation links.

Visual behaviour: each navigation link has a ${t} px underline in its text colour, drawn by a ::after pseudo-element just below the text (position: absolute; left: 0; right: 0; bottom: -2px; the link is display: inline-block). At rest the line is transform: scaleX(0) with transform-origin: right. On hover (inside @media (hover: hover)) and on :focus-visible it becomes scaleX(1) with transform-origin: left, so it sweeps in from the left and, when the pointer leaves, out to the right. Transition: transform ${config.duration} ms with easing ${config.easing}; transform-origin is not transitioned.

Links in running text are different: they keep a visible underline at rest (1 px, offset 3 px) and only make it stronger on hover, so they are never identified by colour alone (WCAG 1.4.1).

Requirements:
- Links stay real <a href> elements and keep a visible :focus-visible outline in addition to the underline.
- Animate only transform; never width, which would trigger layout on every frame.
- Under prefers-reduced-motion: reduce, show the full-width underline with an opacity fade of at most 150 ms instead of the sweep.
- For links that can wrap onto several lines, animate background-size of a linear-gradient background on the inline link instead of a pseudo-element.`
}

function css(config: HoverFeedbackConfig) {
  if (config.treatment === 'underline') return underlineCss(config)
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
  if (config.treatment === 'underline') return underlineImplementation(config)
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

// The "${LABELS[config.treatment] ?? config.treatment}" treatment: what changes while the pointer is over the element.
const HOVER = {
${hoverStyleLines(config).join('\n') || '  // (this treatment is drawn by the CSS tab)'}
} satisfies React.CSSProperties
${(() => {
  const i = config.intensity
  const r = (n: number) => Math.round(n * 100) / 100
  const lift = config.treatment === 'elevation' ? 1.5 * i : config.treatment === 'combined' ? 1 * i : 0
  const scale = config.treatment === 'scale' ? 1 + 0.022 * i : config.treatment === 'combined' ? 1 + 0.011 * i : 1
  return `const LIFT = ${r(lift)}   // px
const SCALE = ${r(scale)}`
})()}

export function HoverRow({ children, ...props }: ComponentProps<'button'>) {
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const scale = (hovered ? SCALE : 1) * ${config.pressFeedback ? '(pressed ? 0.97 : 1)' : '1'}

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
        backgroundColor: 'transparent',
        ...(hovered ? HOVER : null),
        transform: \`translateY(\${hovered ? -LIFT : 0}px) scale(\${scale})\`,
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
  if (config.treatment === 'underline') return underlinePrompt(config)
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
