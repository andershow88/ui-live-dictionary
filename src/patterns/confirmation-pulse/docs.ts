import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { ConfirmationPulseConfig } from './index'

const TONE_COLOR = { success: '#2ca44f', accent: '#2a78d6', neutral: '#171717' } as const

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A confirmation pulse is a short, one-shot animation that acknowledges a completed action at the place where it was triggered: one or more rings expand from the control and fade out, the control gives a small scale bump and its icon briefly turns into a check.',
    howItWorks:
      'When the action succeeds, each ring (an absolutely positioned, rounded element) animates box-shadow from zero spread to the configured spread while its opacity fades to zero. Additional rings start with a small delay. At the same time the control scales up slightly and back with an ease-out curve, and its icon crossfades to a check that reverts after about a second. Everything is started from the success handler, never from the raw click, so failures do not get a success animation.',
    trigger: 'Successful completion of an action (save, copy, bookmark, add to cart).',
    whyUseful:
      'It closes the feedback loop for low-stakes actions without interrupting the user with a toast or dialog, and it points exactly where the action happened.',
    userExperience: 'The button “pings” once: a soft ring radiates outwards, the button swells for a moment, and the icon confirms with a check.',
    commonlyUsed: ['Save and autosave controls', 'Copy-to-clipboard buttons', 'Bookmark, favourite and follow buttons', 'Add-to-cart and add-to-list actions'],
  },
  technical: {
    animationProperties: ['box-shadow (spread, colour)', 'opacity', 'transform: scale()'],
    implementationTechniques: [
      'Element.animate() on pre-rendered ring elements (no layout, no class toggling races)',
      'Staggered rings through the animation delay',
      'Scale bump as a three-keyframe transform animation',
      'Icon swap between two stacked icons with opacity and scale',
    ],
    suggestedTiming: 'Rings 500–900 ms; bump 250–400 ms; check icon visible for roughly 1–1.5 s.',
    suggestedEasing: 'Ease-out curves (for example cubic-bezier(0.2, 0.7, 0.3, 1)) so the ring leaves quickly and decelerates as it fades.',
    performance: [
      'The effect is one-shot and tiny; prefer transform and opacity where possible. Animating box-shadow repaints a small area, which is fine for a single control but not for dozens at once.',
      'Pre-render the ring elements instead of creating and removing nodes on every click.',
      'Do not run the animation when the action fails.',
    ],
    accessibility: [
      'Motion must not be the only confirmation for assistive technology: announce the result in a polite live region (for example “Link copied”) or update the accessible name.',
      'Respect prefers-reduced-motion by skipping rings and the bump and keeping only the icon change.',
      'Do not flash: a single, soft pulse stays well below the three-flashes-per-second threshold in WCAG 2.3.1.',
    ],
  },
  bestPractices: {
    whenToUse: ['Reversible, low-stakes actions that complete instantly', 'Controls that have no other visible state change', 'Dense interfaces where toasts would be noisy'],
    whenNotToUse: ['Errors or warnings — those need explicit text', 'Irreversible or high-stakes results that need an explicit message', 'Actions that complete after a long delay (use progress feedback instead)'],
    recommendedBehavior: ['Keep it under one second', 'Anchor the pulse on the control that was used', 'Pair it with an icon or label change so the final state persists a moment'],
    commonMistakes: ['Pulsing before the action actually succeeded', 'Overly large or long rings that draw attention away from the task', 'Relying on colour alone for confirmation', 'No accessible announcement'],
    mobile: ['Touch has no hover, so the pulse is the main acknowledgement; consider light haptic feedback where the platform offers it.', 'Keep the ring spread small enough that it is not clipped by neighbouring controls.'],
    reducedMotion: 'Remove the rings and the scale bump; keep the icon change and an accessible announcement.',
  },
  useCases: [
    { context: 'Documents', example: 'Save and “Copy link” buttons in a file toolbar.' },
    { context: 'E-commerce', example: 'An “Add to cart” button that pulses once the item is added.' },
    { context: 'Social and content apps', example: 'Bookmark or follow buttons.' },
  ],
  interpretationNote:
    '“Pulse to confirm” is not an established term. It is interpreted here as a brief, motion-only acknowledgement (ring pulse plus scale bump) of a successful interaction, as opposed to a looping “pulse” used for attention or loading.',
  references: [
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'box-shadow', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/box-shadow', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.3.1: Three Flashes or Below Threshold', url: 'https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html', source: 'W3C' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

function implementation(config: ConfirmationPulseConfig) {
  const { duration, spread, rings, bump, tone } = config
  const color = TONE_COLOR[tone]
  const bumpDuration = Math.max(260, Math.round(duration * 0.6))
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'Call pulse(button) from the success handler of the action. Ring elements are pre-rendered inside the button.',
      code: `const DURATION = ${duration}
const SPREAD = ${spread}
const RINGS = ${rings}
const BUMP = ${bump}
const COLOR = '${color}'

export function pulse(button: HTMLButtonElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return showCheck(button)

  button.querySelectorAll<HTMLElement>('.pulse-ring').forEach((ring, i) => {
    if (i >= RINGS) return
    ring.animate(
      [
        { boxShadow: \`0 0 0 0 color-mix(in oklch, \${COLOR} 60%, transparent)\`, opacity: 1 },
        { boxShadow: \`0 0 0 \${SPREAD}px color-mix(in oklch, \${COLOR} 0%, transparent)\`, opacity: 0 },
      ],
      { duration: DURATION, delay: i * 120, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'backwards' },
    )
  })

  button.querySelector('.pulse-body')!.animate(
    [{ transform: 'scale(1)' }, { transform: \`scale(\${1 + BUMP})\`, offset: 0.28 }, { transform: 'scale(1)' }],
    { duration: ${bumpDuration}, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  )
  showCheck(button)
}

const timers = new WeakMap<HTMLButtonElement, number>()

function showCheck(button: HTMLButtonElement) {
  clearTimeout(timers.get(button)) // pressing again restarts the check's time instead of ending it early
  button.dataset.confirmed = 'true'
  timers.set(button, window.setTimeout(() => delete button.dataset.confirmed, ${Math.max(1300, Math.round(duration * 1.5))}))
}

// navigator.clipboard.writeText(url).then(() => pulse(copyButton))`,
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: 'A button component that plays the pulse when its async action resolves successfully.',
      code: `import { useEffect, useRef, useState } from 'react'
import { Check, Save } from 'lucide-react'

const RINGS = ${rings}

export function PulseButton({ onAction, label }: { onAction: () => Promise<void> | void; label: string }) {
  const rings = useRef<Array<HTMLSpanElement | null>>([])
  const body = useRef<HTMLSpanElement>(null)
  const timer = useRef<number>(0)
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function handleClick() {
    try {
      await onAction()
    } catch {
      return // no success animation on failure
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce) {
      rings.current.slice(0, RINGS).forEach((ring, i) =>
        ring?.animate(
          [
            { boxShadow: '0 0 0 0 color-mix(in oklch, ${color} 60%, transparent)', opacity: 1 },
            { boxShadow: '0 0 0 ${spread}px color-mix(in oklch, ${color} 0%, transparent)', opacity: 0 },
          ],
          { duration: ${duration}, delay: i * 120, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'backwards' },
        ),
      )
      body.current?.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(${(1 + bump).toFixed(2)})', offset: 0.28 }, { transform: 'scale(1)' }],
        { duration: ${bumpDuration}, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      )
    }
    setConfirmed(true)
    clearTimeout(timer.current) // a second press restarts the time of the check
    timer.current = window.setTimeout(() => setConfirmed(false), ${Math.max(1300, Math.round(duration * 1.5))})
  }

  return (
    <button type="button" aria-label={label} onClick={handleClick} className="pulse-button">
      {Array.from({ length: 3 }, (_, i) => (
        <span key={i} ref={(el) => void (rings.current[i] = el)} className="pulse-ring" aria-hidden />
      ))}
      <span ref={body} className="pulse-body">{confirmed ? <Check /> : <Save />}</span>
      <span role="status" className="sr-only">{confirmed ? 'Saved' : ''}</span>
    </button>
  )
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'Pure-CSS version: add the .is-confirmed class after success (and remove it after the animation). To play it again on a second press, remove the class, read button.offsetWidth to force a reflow, then add it again.',
      code: `.pulse-button { position: relative; width: 56px; height: 56px; border: 0; border-radius: 16px; background: none; padding: 0; }
.pulse-body { position: relative; display: grid; place-items: center; width: 100%; height: 100%;
  border-radius: 16px; background: #fff; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.1); }
.pulse-ring { position: absolute; inset: 0; border-radius: 16px; opacity: 0; pointer-events: none; }

.is-confirmed .pulse-ring { animation: pulse-ring ${duration}ms cubic-bezier(0.2, 0.7, 0.3, 1) backwards; }
.is-confirmed .pulse-ring:nth-of-type(2) { animation-delay: 120ms; }
.is-confirmed .pulse-ring:nth-of-type(3) { animation-delay: 240ms; }
${rings < 3 ? `.pulse-ring:nth-of-type(n+${rings + 1}) { display: none; }   /* ${rings === 1 ? 'one ring' : 'two rings'} in this configuration */\n` : ''}.is-confirmed .pulse-body { animation: pulse-bump ${bumpDuration}ms cubic-bezier(0.22, 1, 0.36, 1); }

@keyframes pulse-ring {
  from { box-shadow: 0 0 0 0 color-mix(in oklch, ${color} 60%, transparent); opacity: 1; }
  to   { box-shadow: 0 0 0 ${spread}px color-mix(in oklch, ${color} 0%, transparent); opacity: 0; }
}
@keyframes pulse-bump {
  0%, 100% { transform: scale(1); }
  28% { transform: scale(${(1 + bump).toFixed(2)}); }
}
@media (prefers-reduced-motion: reduce) {
  .is-confirmed .pulse-ring, .is-confirmed .pulse-body { animation: none; }
}`,
    },
  ]
}

function prompt(config: ConfirmationPulseConfig) {
  return `Implement a confirmation pulse microinteraction for icon buttons such as Save, Copy link and Bookmark.

When the action succeeds (not on the raw click, and never on failure), play a one-shot acknowledgement on the button: emit ${config.rings} ring${config.rings > 1 ? 's' : ''} (absolutely positioned, same border radius as the button) that expand by ${config.spread} px using a box-shadow spread animation from 60% ${config.tone} colour to fully transparent while fading opacity from 1 to 0 over ${config.duration} ms with an ease-out curve${config.rings > 1 ? ', each ring starting 120 ms after the previous' : ''}. At the same time scale the button body from 1 to ${(1 + config.bump).toFixed(2)} and back (peak at roughly 28% of ${Math.max(260, Math.round(config.duration * 0.6))} ms). Crossfade the icon to a check icon, and revert it after about ${(Math.max(1300, config.duration * 1.5) / 1000).toFixed(1)} s.

Requirements:
- Use Element.animate() (or CSS keyframes) on pre-rendered elements; no timers for the animation itself.
- Re-triggering during playback must restart cleanly without stacking glitches.
- Announce the result to assistive technology in a polite live region (e.g. "Link copied").
- Respect prefers-reduced-motion: skip rings and bump, keep only the icon change.
- Keep the total effect under one second, subtle and never flashing.

The effect should feel like a soft acknowledgement, not a celebration.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ConfirmationPulseConfig>)
