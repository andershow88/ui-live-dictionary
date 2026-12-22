import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { FeatureHotspotConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A feature hotspot (also called a beacon or pulsing hotspot) is a small marker placed on a new or changed control. It pulses a few times to draw the eye, then rests as a steady dot. Activating it opens a short popover that explains the feature, and acknowledging it (“Got it”) removes the marker for good.',
    howItWorks:
      'The beacon is a real button positioned over the corner of the target. A ring behind the dot scales up and fades out with a keyframe animation that has a finite iteration count; when it ends, only the dot remains. Activating the beacon, or the feature’s own button, opens a popover anchored to the button with a title, one or two sentences and a single primary action. Focus moves to that action; “Got it” stores that the hotspot has been seen, removes the beacon and returns focus to the feature button. Escape closes the popover but keeps the dot. Only one hotspot is active at a time: further hotspots wait in a queue.',
    trigger: 'Pointer, touch or keyboard activation of the beacon or of the feature button; “Got it” and Escape close the popover.',
    whyUseful:
      'It introduces one thing at a time, right where it lives, without a tour or a modal. The user decides when to learn more, and the interface stays calm once the feature has been seen.',
    userExperience:
      'A small, gently pulsing dot invites a click. The explanation appears next to the control and goes away for good after one confirmation.',
    commonlyUsed: ['New feature announcements in toolbars and menus', 'Settings and navigation items added in a release', 'Contextual onboarding for a single control', 'Replacing a long “What’s new” modal'],
  },
  technical: {
    animationProperties: ['transform: scale() of the pulse ring', 'opacity of the pulse ring'],
    implementationTechniques: [
      'A button positioned absolutely at the corner of the target, with a larger hit area than the visible dot',
      'A pulse ring animated with a keyframe animation (CSS animation or Element.animate()) with a finite iteration-count, then a static dot',
      'A popover with role="dialog" (non-modal), an accessible name and description, anchored to the feature button',
      'Persisting the “seen” flag per user so the beacon never returns',
      'A queue so only one hotspot is visible at a time',
      'Focus management: move focus to the primary action when the popover opens and back to the feature button when it closes',
      'For production popovers consider the native Popover API with CSS anchor positioning where available; this demo keeps the popover inside its own canvas',
    ],
    suggestedTiming: 'Pulse 1.2–1.6 s per cycle, two to four cycles; popover entrance 150–200 ms.',
    suggestedEasing: 'Ease-out for the expanding ring so it starts quickly and fades gently.',
    performance: [
      'Animate transform and opacity only.',
      'Use a finite iteration count; an infinite pulse keeps animating for as long as the page is open.',
      'Keep a single beacon on screen.',
    ],
    accessibility: [
      'The beacon is a real button with an accessible name (it has no visible text), for example “New feature: Smart align”.',
      'Provide a second way in: activating the feature’s own button opens the same explanation.',
      'Make the beacon target at least 24 × 24 px even though the dot is smaller, and do not let it cover the feature’s own target.',
      'Give the popover a name and description; Escape closes it and focus returns to a sensible element.',
      'Do not rely on motion: a static ring or dot must still mark the feature. With prefers-reduced-motion: reduce, show a static ring and no pulse.',
      'Do not use the beacon for critical information: it can be missed or dismissed.',
    ],
  },
  bestPractices: {
    whenToUse: ['Introducing a single new or moved control', 'Contextual help that users can ignore until they are ready', 'Features that are discoverable but easy to overlook'],
    whenNotToUse: ['Critical changes everyone must see (use a notice)', 'Many features at once (use a tour or a checklist)', 'Screens where several beacons would compete for attention'],
    recommendedBehavior: [
      'Show at most one hotspot at a time and queue the rest.',
      'Pulse a few times only; let the dot rest afterwards.',
      'Explain the benefit in one or two sentences and offer one action.',
      'Remember that the user has seen it, and never show it again.',
      'Open the same explanation from the feature’s own button.',
    ],
    commonMistakes: [
      'Beacons that pulse forever',
      'Several pulsing hotspots at once',
      'A visible marker with no accessible name',
      'Hotspots that return after being dismissed',
      'A popover that cannot be closed with the keyboard',
      'Covering the control the hotspot is meant to introduce',
    ],
    mobile: ['Make the beacon’s touch target at least 44 px, place the popover where a thumb does not cover it, and avoid hover-only triggers.'],
    reducedMotion: 'Replace the pulse with a static ring around the dot, keep the popover appearing without movement, and leave all controls and focus behaviour unchanged.',
  },
  useCases: [
    { context: 'Design editor', example: 'A beacon on a new “Smart align” tool opens a short explanation.' },
    { context: 'Dashboard navigation', example: 'A dot marks the new “Reports” entry until it has been opened.' },
    { context: 'Settings', example: 'A hotspot introduces a relocated preference.' },
  ],
  interpretationNote:
    '“Hotspot” and “beacon” are both used for this marker; some products call the whole thing a “feature spotlight” or “pulsing hotspot”. The pattern here is the marker plus a short popover, shown one at a time.',
  references: [
    { title: 'CSS animation-iteration-count', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-iteration-count', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'ARIA: dialog role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/dialog_role', source: 'MDN' },
    { title: 'Popover API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.5.8: Target Size (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', source: 'W3C' },
    { title: 'Understanding Success Criterion 2.2.2: Pause, Stop, Hide', url: 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html', source: 'W3C' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

export function implementation(config: FeatureHotspotConfig): ImplementationExample[] {
  const { pulses, pulseMs, beaconSize } = config
  const css = `.hotspot {
  position: absolute;
  top: -6px;
  right: -6px;
  display: grid;
  place-items: center;
  width: 24px;               /* hit area; the visible dot is smaller */
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: none;
}
.hotspot[hidden] { display: none; }   /* display: grid above would otherwise win over the hidden attribute */
.hotspot .dot  { position: relative; width: ${beaconSize}px; height: ${beaconSize}px; border-radius: 50%; background: #2a78d6; box-shadow: 0 0 0 2px white; }
.hotspot .ring {
  position: absolute;
  width: ${beaconSize}px;
  height: ${beaconSize}px;
  border-radius: 50%;
  background: rgb(42 120 214 / 0.5);
  opacity: 0;
  /* a finite number of pulses, then only the dot remains */
  animation: hotspot-pulse ${pulseMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${pulses};
}
@keyframes hotspot-pulse {
  from { transform: scale(1);   opacity: 0.55; }
  to   { transform: scale(2.6); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .hotspot .ring { animation: none; opacity: 1; background: none; border: 2px solid rgb(42 120 214 / 0.6); width: ${beaconSize + 8}px; height: ${beaconSize + 8}px; }
}`
  const html = `<div class="feature-wrap" style="position: relative">
  <button id="smart-align" type="button" aria-pressed="false">Smart align</button>

  <button class="hotspot" type="button" aria-label="New feature: Smart align" aria-haspopup="dialog" aria-expanded="false">
    <span class="ring"></span><span class="dot"></span>
  </button>

  <div id="hotspot-popover" role="dialog" aria-labelledby="hp-title" aria-describedby="hp-body" hidden>
    <h3 id="hp-title">Smart align</h3>
    <p id="hp-body">Snap layers to each other while you drag. Hold Alt to turn it off for a moment.</p>
    <button id="hp-got-it" type="button">Got it</button>
  </div>
</div>`
  const ts = `const KEY = 'hotspot-seen:smart-align'
const feature = document.querySelector<HTMLButtonElement>('#smart-align')!
const beacon = document.querySelector<HTMLButtonElement>('.hotspot')!
const popover = document.querySelector<HTMLElement>('#hotspot-popover')!
const gotIt = document.querySelector<HTMLButtonElement>('#hp-got-it')!

if (localStorage.getItem(KEY)) beacon.remove()     // never show it again

function open() {
  if (!beacon.isConnected) return
  popover.hidden = false
  beacon.hidden = true
  beacon.setAttribute('aria-expanded', 'true')
  gotIt.focus({ preventScroll: true })
}

function close(markSeen: boolean) {
  popover.hidden = true
  if (markSeen) {
    localStorage.setItem(KEY, '1')
    beacon.remove()
    feature.focus({ preventScroll: true })
  } else {
    beacon.hidden = false
    beacon.setAttribute('aria-expanded', 'false')
    beacon.focus({ preventScroll: true })           // Escape keeps the dot
  }
}

beacon.addEventListener('click', open)
feature.addEventListener('click', open)             // the feature's own button opens the same explanation
gotIt.addEventListener('click', () => close(true))
popover.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') close(false)
})

// Equivalent in script: ${pulses} pulse${pulses === 1 ? '' : 's'} of ${pulseMs} ms
// beacon.querySelector('.ring')!.animate(
//   [{ transform: 'scale(1)', opacity: 0.55 }, { transform: 'scale(2.6)', opacity: 0 }],
//   { duration: ${pulseMs}, iterations: ${pulses}, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
// )`
  return [
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: `The beacon with a finite pulse (${pulses} × ${pulseMs} ms) and a static ring for reduced motion.` },
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'The feature button, an accessibly named beacon button and a non-modal dialog.' },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'Opening, closing, remembering that the hotspot was seen, and moving focus.' },
  ]
}

export function prompt(config: FeatureHotspotConfig): string {
  const { pulses, pulseMs, beaconSize } = config
  return `Implement a feature hotspot (beacon) for a new toolbar button.

Behaviour
- A "Smart align" button in an editor toolbar has a small beacon at its top-right corner: a ${beaconSize} px solid blue dot with a 2 px surface-coloured outline, inside a 24 × 24 px transparent button with the accessible name "New feature: Smart align" (aria-haspopup="dialog").
- A ring behind the dot scales from 1 to 2.6 while its opacity goes from 0.55 to 0, ${pulseMs} ms per pulse, exactly ${pulses} pulse${pulses === 1 ? '' : 's'} (finite iteration count), then only the dot remains. Never use an infinite animation.
- Activating the beacon, or the Smart align button itself, opens a small popover (role="dialog", labelled by its title, described by its text) anchored below the button: a "New" chip, the title "Smart align", two sentences of explanation and a "Got it" button. Focus moves to "Got it".
- "Got it" closes the popover, removes the beacon permanently (remember it per user) and returns focus to the Smart align button. Escape closes the popover, keeps the dot and returns focus to the beacon.
- Only one hotspot is visible at a time; others wait in a queue. The popover is absolutely positioned inside its container (no portal, no position: fixed).

Accessibility
- The beacon is a real button; the popover is reachable and closable by keyboard; the hit area is at least 24 × 24 px.
- With prefers-reduced-motion: reduce, replace the pulse with a static ring around the dot.

Result: a quiet, one-time introduction of a feature that never nags.`
}
