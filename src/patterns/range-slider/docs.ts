import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { RangeSliderConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A range slider (dual-thumb slider) lets people choose a lower and an upper bound on one track. It is the standard control for filters such as price, date span or file size, and works best when it also shows how the data is distributed.',
    howItWorks:
      'Each thumb is a focusable element with role="slider" and its own aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext and label. The minimum thumb may never move past the maximum thumb (and the reverse), so the limits of each thumb depend on the other. Pointer drags use pointer capture and convert the pointer position to a value, snapped to a step. Keyboard handling follows the APG slider pattern: arrow keys change the value by one step, Page Up and Page Down by a larger step, Home and End jump to the thumb’s limits. Linked number inputs offer exact entry, and the histogram bars inside the range are tinted.',
    trigger: 'Dragging a thumb or the track, focusing a thumb and using the keyboard, or typing into the linked fields.',
    whyUseful:
      'Two ends of a range are one decision, so one control for both is faster and clearer than two separate inputs. The histogram shows where the options are, which prevents choosing a range that contains nothing.',
    userExperience:
      'The thumbs follow the pointer, a small label shows the exact value while dragging, the bars inside the range light up, and the result count updates as you move. The thumbs simply stop when they meet.',
    commonlyUsed: ['Price and budget filters', 'Date or duration filters', 'Audio and video trimming', 'Analytics value-range filters'],
  },
  technical: {
    animationProperties: ['transform: translate() and scale() on the thumb', 'opacity on the value label', 'background-color on histogram bars'],
    implementationTechniques: [
      'Two role="slider" elements on a shared track, positioned with left in percent',
      'Pointer events with pointer capture so a drag continues outside the thumb',
      'Value mapping: (clientX − track.left) / track.width × (max − min), snapped to a step',
      'Constraints between thumbs (a minimum gap) so they cannot cross',
      'Dynamic aria-valuemin / aria-valuemax on each thumb that reflect the other thumb',
      'Number inputs committed on blur or Enter and clamped to the valid range',
    ],
    suggestedTiming: 'Follow the pointer without easing while dragging; use 100–150 ms for the label fade and thumb scale.',
    suggestedEasing: 'ease-out for the label and thumb scale; none for position while dragging.',
    performance: [
      'Cache the track rectangle at pointer down instead of measuring on every move.',
      'Update the DOM through state or refs once per pointer event; tinting 30 bars is trivial.',
      'Announce the result count when the drag ends, not on every move.',
    ],
    accessibility: [
      'Each thumb is a role="slider" with an accessible name (“Minimum price”, “Maximum price”) and aria-valuetext with the unit.',
      'Keyboard: arrow keys change the value by one step, Page Up/Page Down by a larger step, Home and End jump to the limits of the thumb.',
      'Provide number inputs as an alternative that needs no dragging or fine motor control.',
      'Make thumbs at least 24 × 24 px (the hit area can be larger than the visible knob) and give them a visible focus indicator.',
      'Announce the result of a change (for example the number of matches) in a polite live region.',
    ],
    compatibility: [
      'The native <input type="range"> supports a single thumb only; two overlapping range inputs are a common workaround, but custom sliders give full control over constraints and labelling.',
    ],
  },
  bestPractices: {
    whenToUse: ['The user wants a bounded interval of a continuous or ordered value', 'The data has a meaningful distribution worth showing', 'A live result count can follow the change'],
    whenNotToUse: ['A single value is needed (use a normal slider or a number input)', 'Exact values are the main goal and there are few of them (use inputs or a select)', 'Very small screens where a thumb cannot be targeted reliably without a larger track'],
    recommendedBehavior: [
      'Prevent the thumbs from crossing instead of swapping them',
      'Show the current value near the thumb while dragging or focused',
      'Link number inputs and clamp invalid entries to the valid range',
      'Make the open end explicit (for example “$500+”)',
      'Let a press on the track move the nearest thumb',
    ],
    commonMistakes: [
      'Letting the thumbs cross so the range becomes inverted',
      'Hiding the value until after the drag ends',
      'Using colour alone to show the selected range',
      'Thumbs that are visually 16 px and also only 16 px to hit',
      'Announcing every intermediate value to screen readers while dragging',
    ],
    mobile: ['Use a larger hit area than the visible thumb and keep thumbs apart so a finger can grab each one.', 'On touch screens consider presets or number steppers next to the slider.'],
    reducedMotion: 'The thumb no longer scales and the label appears with a short opacity change only. Dragging itself is direct manipulation and keeps following the pointer; every value is also shown as text and in the number fields.',
  },
  useCases: [
    { context: 'Travel and booking', example: 'Filtering stays by nightly price with a price histogram.' },
    { context: 'E-commerce', example: 'Narrowing a catalogue by price or rating range.' },
    { context: 'Media editing', example: 'Choosing the start and end of a clip.' },
  ],
  references: [
    { title: 'Slider (Multi-Thumb) pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/', source: 'WAI-ARIA APG' },
    { title: 'Slider pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/slider/', source: 'WAI-ARIA APG' },
    { title: '<input type="range">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range', source: 'MDN' },
    { title: 'Element.setPointerCapture()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture', source: 'MDN' },
  ],
}

function implementation(config: RangeSliderConfig): ImplementationExample[] {
  const { step, minGap, histogram, labels } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A dual-thumb slider with pointer capture, a minimum gap, and the APG keyboard model.',
      code: `import { useRef, useState } from 'react'

const MIN = 0
const MAX = 500
const STEP = ${step}
const GAP = ${minGap}          // minimum distance between the thumbs
const BIG = 50            // Page Up / Page Down

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const snap = (v: number) => clamp(Math.round(v / STEP) * STEP, MIN, MAX)

type Thumb = 'min' | 'max'

export function PriceRange({ histogramBuckets = [] as number[] }) {
  const [range, setRange] = useState({ low: 120, high: 380 })
  const [dragging, setDragging] = useState<Thumb | null>(null)
  const track = useRef<HTMLDivElement>(null)
  const box = useRef<DOMRect | null>(null)

  function set(thumb: Thumb, value: number) {
    setRange(({ low, high }) =>
      thumb === 'min'
        ? { low: clamp(snap(value), MIN, high - GAP), high }
        : { low, high: clamp(snap(value), low + GAP, MAX) },
    )
  }

  const valueAt = (x: number) => {
    const r = box.current!
    return MIN + clamp((x - r.left) / r.width, 0, 1) * (MAX - MIN)
  }

  function onKeyDown(e: React.KeyboardEvent, thumb: Thumb) {
    const v = thumb === 'min' ? range.low : range.high
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowUp' ? v + STEP :
      e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? v - STEP :
      e.key === 'PageUp' ? v + BIG :
      e.key === 'PageDown' ? v - BIG :
      e.key === 'Home' ? (thumb === 'min' ? MIN : range.low + GAP) :
      e.key === 'End' ? (thumb === 'min' ? range.high - GAP : MAX) : null
    if (next === null) return
    e.preventDefault()
    set(thumb, next)
  }

  const pct = (v: number) => ((v - MIN) / (MAX - MIN)) * 100

  return (
    <div
      onPointerDown={(e) => {
        if (e.button !== 0) return
        const hit = (e.target as Element).closest<HTMLElement>('[data-thumb]')
        box.current = track.current!.getBoundingClientRect()
        const value = valueAt(e.clientX)
        const thumb = (hit?.dataset.thumb as Thumb) ?? (Math.abs(value - range.low) < Math.abs(value - range.high) ? 'min' : 'max')
        e.currentTarget.setPointerCapture(e.pointerId)
        setDragging(thumb)
        if (!hit) set(thumb, value)
      }}
      onPointerMove={(e) => dragging && set(dragging, valueAt(e.clientX))}
      onPointerUp={() => setDragging(null)}
      onPointerCancel={() => setDragging(null)}          // a cancelled touch must not leave the thumb "held"
      onLostPointerCapture={() => setDragging(null)}
      style={{ touchAction: 'none' }}
    >
      ${histogram ? '{/* histogram: tint buckets whose centre lies inside [low, high] */}' : '{/* histogram omitted in this configuration */}'}
      <div ref={track} className="track" style={{ position: 'relative' }}>
        <div className="range" style={{ left: \`\${pct(range.low)}%\`, right: \`\${100 - pct(range.high)}%\` }} />
        {(['min', 'max'] as const).map((thumb) => {
          const value = thumb === 'min' ? range.low : range.high
          return (
            <div
              key={thumb}
              data-thumb={thumb}
              data-dragging={dragging === thumb}
              role="slider"
              tabIndex={0}
              aria-label={thumb === 'min' ? 'Minimum price' : 'Maximum price'}
              aria-valuemin={thumb === 'min' ? MIN : range.low + GAP}
              aria-valuemax={thumb === 'min' ? range.high - GAP : MAX}
              aria-valuenow={value}
              aria-valuetext={\`$\${value}\`}
              onKeyDown={(e) => onKeyDown(e, thumb)}
              style={{ position: 'absolute', left: \`\${pct(value)}%\`, transform: 'translate(-50%, -50%)' }}
            >
              ${labels === 'always' ? '<span className="label">${value}</span>' : "{dragging === thumb && <span className=\"label\">${value}</span>}"}
            </div>
          )
        })}
      </div>
    </div>
  )
}`,
      notes: ['Hit areas of at least 24 × 24 px with a smaller visible knob keep the thumbs easy to grab.', 'Add two linked number inputs that call the same set() function on blur or Enter.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Track, filled range and thumb styling with a visible focus indicator.',
      code: `.track { height: 6px; border-radius: 999px; background: var(--border); }
.range { position: absolute; inset-block: 0; border-radius: 999px; background: var(--accent-blue); }

[role='slider'] {
  width: 24px; height: 24px;            /* generous hit area */
  display: grid; place-items: center;
  touch-action: none; cursor: grab;
  outline: none;
}
[role='slider']::before {               /* the visible knob */
  content: ''; width: 20px; height: 20px; border-radius: 50%;
  border: 2px solid var(--accent-blue); background: var(--card);
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.12);
  transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
}
[role='slider']:focus-visible::before { outline: 2px solid var(--focus); outline-offset: 2px; }
[role='slider'][data-dragging='true']::before { transform: scale(1.15); }
@media (prefers-reduced-motion: reduce) { [role='slider']::before { transition: none; transform: none; } }`,
    },
  ]
}

function prompt(config: RangeSliderConfig): string {
  return `Build a dual-thumb range slider for a nightly price filter in React and TypeScript.

Range $0–$500 with a step of $${config.step}. ${config.histogram ? 'Above the track show a small histogram of about 30 bars (the price distribution). Bars whose centre lies inside the selected range use the accent colour, the others a neutral colour.' : 'No histogram in this configuration.'}

Thumbs: two focusable elements with role="slider", labelled "Minimum price" and "Maximum price", with aria-valuemin, aria-valuemax, aria-valuenow and aria-valuetext ("$120"; "$500 or more" at the top end). The limits of each thumb depend on the other: the minimum can never exceed the maximum minus ${config.minGap === 0 ? 'zero (they may touch but never cross)' : `$${config.minGap}`}, and the reverse.

Pointer: pressing a thumb starts a drag with pointer capture; pressing the bare track moves the nearest thumb. Map clientX to a value using the cached track rectangle, snap to the step and clamp to the other thumb. ${config.labels === 'always' ? 'Always show a small value label above each thumb.' : 'Show a value label above a thumb while it is dragged or keyboard-focused.'}

Keyboard (WAI-ARIA APG multi-thumb slider): ArrowLeft/ArrowDown decrease and ArrowRight/ArrowUp increase by one step; PageDown/PageUp change by 50; Home and End move to the lowest and highest allowed value of that thumb.

Link two number inputs ("Minimum price", "Maximum price") to the thumbs: commit on blur or Enter, clamp to the valid range. Show the matching result count and announce it in a polite live region when a drag ends or a key changes the value.

Visuals: a 6 px track, accent-coloured selected range, 20 px knobs inside 24 px hit areas, a clear focus ring, thumb scale 1.15 while dragging. With prefers-reduced-motion remove the scale and use opacity only for labels. Use design tokens and keep text contrast at 4.5:1 or better.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<RangeSliderConfig>)
