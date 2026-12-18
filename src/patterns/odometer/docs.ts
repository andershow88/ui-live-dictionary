import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { OdometerConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An odometer animation shows a numerical change by rolling each digit vertically to its new value, like the mechanical counter of a car. Each digit lives in its own column and moves independently.',
    howItWorks:
      'The formatted number is split into digit columns and static characters such as separators. Every column contains a vertical strip of the digits 0–9, clipped to the height of one digit. When a digit changes, its strip is translated to the new digit; the strip is repeated several times so that a digit can wrap around (9 → 0) and keep rolling in the same direction. The columns are keyed by place value, so adding or removing a digit does not make the other columns jump. A small delay per changed digit (stagger) produces the characteristic wave.',
    trigger: 'A numerical value changes: a counter is incremented, a balance updates, a metric refreshes.',
    whyUseful:
      'A number that changes in a single frame is easy to overlook, and the user cannot tell how large the change was or in which direction it went. Rolling digits draw the eye to the change, convey its direction and make live data feel responsive.',
    userExperience:
      'The affected digits scroll like a mechanical counter, usually ending with the least significant digit. Unchanged digits stay still.',
    commonlyUsed: ['Usage and billing dashboards', 'Live counters (visitors, sessions, requests)', 'Account balances and prices', 'Scores, timers and statistics'],
  },
  technical: {
    animationProperties: ['transform: translateY()', 'Optional: mask-image fade at the column edges', 'Width and opacity for entering or leaving digits'],
    implementationTechniques: [
      'One clipped column per digit with a strip of repeated digits translated vertically.',
      'font-variant-numeric: tabular-nums (and a column width of 1ch) so every digit has the same width and the number does not jitter.',
      'Keys by place value (units, tens, hundreds …), not by array index, so the number of digits can change.',
      'Staggered delays assigned only to digits that change, counted from the least significant one.',
      'Element.animate() with a start value read from the current computed transform, so a new update can interrupt a running roll without a jump.',
    ],
    suggestedTiming: '500–1000 ms per digit with 30–100 ms stagger. Shorter for counters that update several times per second.',
    suggestedEasing: 'A strong ease-out such as cubic-bezier(0.22, 1, 0.36, 1); mild overshoot gives a mechanical feel but needs spare strip length.',
    performance: [
      'Only transform is animated, which does not trigger layout.',
      'Use a single text node per strip (digits separated by line breaks) instead of one element per digit.',
      'Avoid rolling very frequently updated values (more than a few times per second); show the value instantly or throttle updates.',
    ],
    accessibility: [
      'Hide the visual columns from assistive technology (aria-hidden) and provide the full formatted value as text, e.g. in a visually hidden element, so screen readers do not announce individual digits.',
      'Do not announce every intermediate value. If the change matters, update a polite live region once per change.',
      'Respect prefers-reduced-motion: update the value instantly.',
    ],
  },
  bestPractices: {
    whenToUse: ['Values the user is watching and that change because of an action or live data', 'Dashboards where the direction of change is meaningful', 'Counters in marketing sections'],
    whenNotToUse: ['Values that change continuously (several updates per second)', 'Tables with many numbers changing at once', 'Numbers that must be read precisely at the moment they change, such as confirmation amounts in payments'],
    recommendedBehavior: ['Roll only the digits that changed', 'Use tabular figures and fixed-width columns', 'Roll upward for increases and downward for decreases', 'Keep the final value readable immediately and the animation short'],
    commonMistakes: ['Re-rendering the whole number so every digit rolls', 'Proportional digits causing the number to shift horizontally', 'Indexing columns from the left, so adding a digit makes every column change', 'Exposing every digit to screen readers'],
    mobile: ['Keep the total animation under roughly one second and use a smaller stagger; narrow layouts leave little room for the wave to be noticed.'],
    reducedMotion: 'Replace the roll with an instant update, optionally with a brief background highlight. This demonstration switches to an instant update.',
  },
  useCases: [
    { context: 'Usage dashboard', example: 'The API request counter increases whenever a batch of calls arrives.' },
    { context: 'Banking or billing', example: 'The remaining balance rolls down after a purchase.' },
    { context: 'Product analytics', example: 'Active sessions are updated while the user watches.' },
  ],
  interpretationNote:
    '“Number odometer” is the supplied informal name. “Odometer” is the established name for this effect among front-end developers; related names are rolling digits, number ticker or slot machine numbers. No standard defines the effect. It differs from a count-up animation, where one number interpolates through intermediate values.',
  references: [
    { title: 'font-variant-numeric', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'Intl.NumberFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function implementation(config: OdometerConfig): ImplementationExample[] {
  const { duration, stagger, staggerFrom, easing, direction, fadeEdges } = config
  const dirExpr = direction === 'always-up' ? `'up'` : direction === 'always-down' ? `'down'` : `value >= prev ? 'up' : 'down'`
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A framework-light odometer. Each digit column keeps its own animation; columns are keyed by place value so the digit count can change.',
      code: `import { useLayoutEffect, useRef } from 'react'

const DURATION = ${duration} // ms
const STAGGER = ${stagger}   // ms between changed digits
const EASING = '${easing}'
const COPIES = 5             // repeated 0–9 strips leave room to wrap and to overshoot
const BASE = 20

const strip = Array.from({ length: COPIES }, () => '0\\n1\\n2\\n3\\n4\\n5\\n6\\n7\\n8\\n9').join('\\n')
const at = (i: number) => \`translateY(\${(-i * 100) / (COPIES * 10)}%)\`

function Digit({ digit, delay, dir }: { digit: number; delay: number; dir: 'up' | 'down' }) {
  const el = useRef<HTMLSpanElement>(null)
  const prev = useRef(digit)
  const rest = useRef(BASE + digit)

  useLayoutEffect(() => {
    const node = el.current!
    if (prev.current === digit) { node.style.transform = at(rest.current); return }
    prev.current = digit

    let from = rest.current
    while (from >= BASE + 10) from -= 10
    while (from < BASE) from += 10
    let to = digit
    for (let k = 0; k < COPIES; k++) {
      const c = digit + 10 * k
      if (dir === 'up' && c > from) { to = c; break }
      if (dir === 'down' && c < from) to = c
    }
    rest.current = BASE + digit

    const animation = node.animate([{ transform: at(from) }, { transform: at(to) }], {
      duration: DURATION, delay, easing: EASING, fill: 'both',
    })
    animation.onfinish = () => { node.style.transform = at(rest.current); animation.cancel() }
    // Respect reduced motion: jump straight to the end value.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) animation.finish()
  }, [digit, delay, dir])

  return (
    <span aria-hidden className="digit">
      <span ref={el} className="digit-strip" style={{ transform: at(BASE + digit) }}>{strip}</span>
    </span>
  )
}

export function Odometer({ value, prev }: { value: number; prev: number }) {
  const text = value.toLocaleString('en-US')
  const dir = ${dirExpr} as 'up' | 'down'
  const chars = [...text]

  // Delay only the digits that changed, counted ${staggerFrom === 'last' ? 'from the least significant digit' : 'from the most significant digit'}.
  const before = prev.toLocaleString('en-US').padStart(text.length)
  const changed = chars.map((c, i) => /\\d/.test(c) && c !== before[i]).map((x, i) => (x ? i : -1)).filter((i) => i >= 0)
  const order = ${staggerFrom === 'last' ? 'changed.slice().reverse()' : 'changed'}

  return (
    <span className="odometer" role="img" aria-label={text}>
      {chars.map((c, i) =>
        /\\d/.test(c) ? (
          // Key by place value counted from the right, so adding a digit leaves the others untouched.
          <Digit key={chars.length - i} digit={+c} delay={Math.max(0, order.indexOf(i)) * STAGGER} dir={dir} />
        ) : (
          <span key={chars.length - i} aria-hidden>{c}</span>
        ),
      )}
    </span>
  )
}`,
      notes: ['Keys by position from the right are a simplification: they work for integers with separators. For decimals, key the integer and fraction parts separately.', 'Digits that appear or disappear (for example 999 → 1,000) can additionally animate width and opacity.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Column geometry: one digit high, clipped, with a long strip inside. Tabular figures keep the digits aligned.',
      code: `.odometer {
  display: inline-flex;
  align-items: center;
  font-variant-numeric: tabular-nums;
}

.digit {
  position: relative;
  display: inline-block;
  width: 1ch;
  height: 1.2em;
  overflow: hidden;
  text-align: center;${fadeEdges ? `
  mask-image: linear-gradient(to bottom, transparent 0, #000 14%, #000 86%, transparent 100%);` : ''}
}

.digit-strip {
  position: absolute;
  inset: 0 0 auto 0;
  display: block;
  height: 60em;        /* 5 copies × 10 digits × 1.2em */
  line-height: 1.2em;
  white-space: pre;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .digit-strip { transition: none; }
}`,
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx',
      dependencies: ['motion'],
      explanation: 'Motion animates the strip with a tween; the stagger is a per-digit delay.',
      code: `import { motion } from 'motion/react'

const CELL = 1.2 // em

export function DigitColumn({ digit, delay }: { digit: number; delay: number }) {
  return (
    <span aria-hidden style={{ display: 'inline-block', height: \`\${CELL}em\`, overflow: 'hidden', width: '1ch' }}>
      <motion.span
        style={{ display: 'block', lineHeight: \`\${CELL}em\`, whiteSpace: 'pre' }}
        animate={{ y: \`-\${digit * CELL}em\` }}
        transition={{ duration: ${duration / 1000}, delay: delay, ease: ${JSON.stringify(parseBezier(easing))} }}
      >
        {'0\\n1\\n2\\n3\\n4\\n5\\n6\\n7\\n8\\n9'}
      </motion.span>
    </span>
  )
}
// delay = rank among changed digits × ${stagger / 1000} s`,
      notes: ['This compact variant rolls back through the intermediate digits when a digit wraps (9 → 0); use the React + TypeScript version for wrap-around in one direction.'],
    },
  ]
}

function parseBezier(easing: string): number[] | string {
  const match = /cubic-bezier\(([^)]+)\)/.exec(easing)
  if (!match) return easing === 'ease' ? 'easeInOut' : easing === 'ease-in' ? 'easeIn' : easing === 'ease-out' ? 'easeOut' : easing === 'ease-in-out' ? 'easeInOut' : 'linear'
  return match[1].split(',').map((n) => Number(n.trim()))
}

function prompt(config: OdometerConfig) {
  const dir =
    config.direction === 'by-change'
      ? 'Digits roll upward when the value increases and downward when it decreases.'
      : config.direction === 'always-up'
        ? 'Digits always roll upward, regardless of whether the value increases or decreases.'
        : 'Digits always roll downward, regardless of whether the value increases or decreases.'
  return `Implement an odometer (rolling digits) number animation for dashboard metrics such as API requests, active sessions, balances and storage used.

Structure: split the formatted number (Intl.NumberFormat) into digit columns and static characters (separators, currency symbol, unit). Each digit column is exactly one digit high with overflow hidden and contains a vertical strip of the digits 0–9 repeated several times, so digits can wrap around (9 → 0) without reversing. Use font-variant-numeric: tabular-nums and a column width of 1ch so the number never shifts horizontally.

Behaviour: when the value changes, only the digits that changed roll to their new position with transform: translateY(), using Element.animate(). ${dir} Each roll takes ${config.duration} ms with the easing ${config.easing}. Start the digits ${config.staggerFrom === 'last' ? 'from the least significant (rightmost) digit' : 'from the most significant (leftmost) digit'} and delay each following changed digit by ${config.stagger} ms.${config.fadeEdges ? ' Softly fade digits at the top and bottom edge of each column with a mask-image gradient.' : ''}

Requirements:
- Key digit columns by place value counted from the decimal point so that adding or removing a digit (999 → 1,000) does not remount the other columns; new digits and separators grow in, removed ones shrink away.
- A new update during a running roll continues from the current visual position without jumping.
- Accessibility: mark the visual columns aria-hidden and expose the complete formatted value as text for screen readers; never announce intermediate digits.
- Respect prefers-reduced-motion by updating the value instantly.
- Animate transform only; avoid layout thrashing and clean up animations on unmount.

The result should feel mechanical yet smooth, make the direction and size of a change obvious, and fit the visual style of the existing dashboard.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<OdometerConfig>)
