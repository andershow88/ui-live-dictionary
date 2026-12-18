import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { CheckmarkDrawConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An animated checkmark stroke draws a success symbol progressively: first the outline of a circle, then the tick inside it, as if traced by a pen. It is usually followed by a short written confirmation such as “Payment complete”.',
    howItWorks:
      'Each shape is an SVG path (or circle) with a stroke, a dash pattern whose dash and gap are both as long as the path (stroke-dasharray) and an offset (stroke-dashoffset) equal to the full length, which hides the stroke. Animating the offset to zero reveals the stroke from its start to its end. Setting pathLength="1" on the element normalises the length to 1, so the dash values do not depend on the real geometry. The circle starts first and the check starts while the circle is about three quarters finished; the text fades in afterwards.',
    trigger: 'A process completes successfully (a payment, an export, a form submission).',
    whyUseful:
      'The drawing direction guides the eye to the result and makes completion feel earned. A static tick would be understood too, but a drawn one gives a clear “moment of success” that is easy to notice without reading.',
    userExperience: 'A ring is traced, a tick is written inside it, and the message settles in below — calm and unambiguous.',
    commonlyUsed: ['Payment and checkout confirmations', 'Export, upload and save completion', 'Onboarding steps', 'Form success states'],
  },
  technical: {
    animationProperties: ['stroke-dashoffset', 'stroke-dasharray', 'transform: scale() (optional completion pop)', 'opacity / fill-opacity (tint, text)'],
    implementationTechniques: [
      'pathLength="1" so dasharray and dashoffset can be expressed as 1 → 0',
      'stroke-linecap: round with the stroke hidden at offset 1 (round caps otherwise leave a dot)',
      'Starting the circle at 12 o’clock with a −90° rotation',
      'Overlapping the circle and check for a continuous drawing feel',
      'Driving all values from a single progress value so the sequence can be scrubbed and replayed',
    ],
    suggestedTiming: 'Circle 400–700 ms, check 250–450 ms (starting at about 75 % of the circle), text 200–350 ms after the check completes.',
    suggestedEasing: 'Ease-in-out for the circle; ease-out for the check. Avoid overshooting curves on stroke offsets — an offset below zero wraps the dash pattern.',
    performance: [
      'Two tiny paths animated once; the cost is negligible.',
      'CSS animations on stroke-dashoffset are enough; JavaScript is only needed to sequence several states.',
    ],
    accessibility: [
      'Do not rely on the drawing alone: expose the result in text and in a live region (role="status") so assistive technology announces it.',
      'Keep the SVG decorative (aria-hidden) and let the visible message carry the meaning.',
      'With prefers-reduced-motion: reduce, show the finished checkmark immediately.',
    ],
  },
  bestPractices: {
    whenToUse: ['A significant success that deserves a moment of acknowledgement', 'Full-panel or modal confirmations', 'Onboarding or multi-step flows'],
    whenNotToUse: ['High-frequency actions (use a subtle pulse or icon swap instead)', 'Inline row-level actions in dense lists', 'Failures or warnings — those need a different symbol and tone'],
    recommendedBehavior: ['Keep the whole sequence under about 1.5 s', 'Show the written outcome next to the mark', 'Allow users to continue without waiting for the animation to finish'],
    commonMistakes: ['Playing the animation before the operation is really complete', 'Blocking the next action until the animation ends', 'Forgetting round-cap artefacts at offset zero', 'No text alternative'],
    mobile: ['Scale the SVG with CSS size rather than pixel-based stroke widths; use vector-effect or a viewBox-relative stroke width so the line weight stays consistent.'],
    reducedMotion: 'Render the completed mark immediately (no drawing, no pop) and keep the text.',
  },
  useCases: [
    { context: 'Checkout', example: '“Payment complete” after paying for a subscription.' },
    { context: 'File tools', example: '“Export finished” after generating a report.' },
    { context: 'Onboarding', example: 'Confirming that an account or integration is connected.' },
  ],
  interpretationNote:
    '“Checkmark draw” is a descriptive name for line-drawing a checkmark with SVG stroke animation. This entry shows the common circle-then-check variant inside a realistic payment confirmation.',
  references: [
    { title: 'stroke-dasharray', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dasharray', source: 'MDN' },
    { title: 'stroke-dashoffset', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/stroke-dashoffset', source: 'MDN' },
    { title: 'pathLength', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/pathLength', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'ARIA: status role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role', source: 'MDN' },
  ],
}

function implementation(config: CheckmarkDrawConfig) {
  const { drawDuration, strokeWidth, easing, pop, tint } = config
  const checkDuration = Math.round(drawDuration * 0.7)
  const checkDelay = Math.round(drawDuration * 0.75)
  return [
    {
      id: 'css',
      label: 'CSS + SVG',
      language: 'html' as const,
      explanation: 'Pure CSS: add the .is-success class to the wrapper when the operation completes. pathLength="1" normalises the dash values.',
      code: `<div class="success">
  <svg width="88" height="88" viewBox="0 0 52 52" fill="none" aria-hidden="true">
    ${tint ? '<circle class="disc" cx="26" cy="26" r="23" />\n    ' : ''}<circle class="circle" cx="26" cy="26" r="23" pathLength="1" transform="rotate(-90 26 26)" />
    <path class="check" d="M15.5 27.5 L23 35 L37 19" pathLength="1" />
  </svg>
  <p role="status">Payment complete</p>
</div>

<style>
  .success { color: #2ca44f; }
  .circle, .check {
    stroke: currentColor;
    stroke-width: ${(strokeWidth * 52 / 88).toFixed(2)};   /* ≈ ${strokeWidth}px at 88px size */
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-dasharray: 1 1;
    stroke-dashoffset: 1;
    stroke-opacity: 0;
  }
${tint ? '  .disc { fill: currentColor; fill-opacity: 0; }\n' : ''}  .is-success .circle { animation: draw ${drawDuration}ms ${easing} forwards; }
  .is-success .check  { animation: draw ${checkDuration}ms ${easing} ${checkDelay}ms forwards; }
${tint ? `  .is-success .disc   { animation: tint ${Math.round(drawDuration * 0.6)}ms ease-out ${Math.round(drawDuration * 0.55)}ms forwards; }\n` : ''}${pop ? `  .is-success svg     { animation: pop 320ms ease-out ${checkDelay + checkDuration}ms; }\n` : ''}
  @keyframes draw { from { stroke-dashoffset: 1; stroke-opacity: 1; } to { stroke-dashoffset: 0; stroke-opacity: 1; } }
${tint ? '  @keyframes tint { to { fill-opacity: 0.13; } }\n' : ''}${pop ? '  @keyframes pop { 50% { transform: scale(1.09); } }\n' : ''}
  @media (prefers-reduced-motion: reduce) {
    .circle, .check { animation: none !important; stroke-dashoffset: 0; stroke-opacity: 1; }
  }
</style>

<!-- If the easing overshoots (values above 1), clamp it: a negative dashoffset wraps the dash pattern. -->`,
      notes: ['Use pathLength="1" instead of computing getTotalLength(); the dash values then work for any geometry.'],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: 'A SuccessMark component that plays on mount using the Web Animations API.',
      code: `import { useEffect, useRef } from 'react'

const DURATION = ${drawDuration}
const EASING = '${easing}'

export function SuccessMark({ size = 88 }: { size?: number }) {
  const circle = useRef<SVGCircleElement>(null)
  const check = useRef<SVGPathElement>(null)

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    for (const [el, delay, duration] of [
      [circle.current, 0, DURATION],
      [check.current, ${checkDelay}, ${checkDuration}],
    ] as const) {
      if (!el) continue
      if (reduce) { el.style.strokeDashoffset = '0'; el.style.strokeOpacity = '1'; continue }
      el.animate(
        [{ strokeDashoffset: 1, strokeOpacity: 1 }, { strokeDashoffset: 0, strokeOpacity: 1 }],
        { duration, delay, easing: EASING, fill: 'both' },
      )
    }
  }, [])

  const stroke = { stroke: 'currentColor', strokeWidth: ${(strokeWidth * 52 / 88).toFixed(2)}, strokeLinecap: 'round', strokeLinejoin: 'round', strokeDasharray: '1 1', strokeDashoffset: 1, strokeOpacity: 0 } as const
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" fill="none" aria-hidden className="text-green-600">
      <circle ref={circle} cx="26" cy="26" r="23" pathLength={1} transform="rotate(-90 26 26)" {...stroke} />
      <path ref={check} d="M15.5 27.5 L23 35 L37 19" pathLength={1} {...stroke} />
    </svg>
  )
}

// Usage: render <SuccessMark /> together with <p role="status">Payment complete</p> once the payment resolves.`,
    },
  ]
}

function prompt(config: CheckmarkDrawConfig) {
  return `Implement an animated checkmark success state for a payment confirmation panel.

Draw an SVG success mark (52 × 52 viewBox): a circle (r = 23, starting at 12 o'clock) and a check path (M15.5 27.5 L23 35 L37 19), both with pathLength="1", stroke-dasharray "1 1", round caps and a stroke width of about ${config.strokeWidth}px at an 88px render size. Animate stroke-dashoffset from 1 to 0: the circle over ${config.drawDuration} ms with easing ${config.easing}, then the check over ${Math.round(config.drawDuration * 0.7)} ms starting at ${Math.round(config.drawDuration * 0.75)} ms (overlapping the end of the circle). Keep stroke-opacity at 0 until each stroke starts so round caps do not leave a dot.${config.tint ? ' While the circle completes, fade a soft success-coloured disc (13% opacity) in behind it.' : ''}${config.pop ? ' When the check finishes, give the mark a brief scale bump to 1.09 and back over about 320 ms.' : ''} After the mark is complete, fade in and raise 6px the text "Payment complete" with "$48.00 paid to Northwind Studio · Receipt #20418" over about 350 ms.

Requirements:
- Trigger the sequence only after the payment has actually succeeded; before that show the button in a "Processing…" state.
- The sequence must be a pure function of time or use a single animation timeline, so it can be replayed or scrubbed.
- Do not use easing curves that overshoot 1 for stroke-dashoffset.
- Mark the SVG aria-hidden and announce the outcome through a role="status" live region.
- Respect prefers-reduced-motion: show the finished mark immediately.
- Use only transform, opacity and stroke properties; the animation must not shift layout.

The result should feel calm, precise and reassuring.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<CheckmarkDrawConfig>)
