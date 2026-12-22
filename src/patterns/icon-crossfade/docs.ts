import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { IconCrossfadeConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An icon crossfade is a transition between two icons in the same place, typically on a button that changes state: Play becomes Pause, Copy becomes Check, Sun becomes Moon, Menu becomes Close. The icons exchange visibility using opacity together with blur, scale and optionally rotation.',
    howItWorks:
      'Both icons are rendered at all times, stacked in the same box. The visible icon has opacity 1, no blur, scale 1 and rotation 0. The hidden icon has opacity 0 and sits in a “hidden pose”: blurred, scaled down and rotated. A single CSS transition on opacity, filter and transform moves them between poses, so the outgoing icon leaves while the incoming one arrives. Using opposite rotation signs for the two hidden poses makes the swap read as one continuous turn.',
    trigger: 'A change of the control’s state (click, tap, keyboard activation or a programmatic update).',
    whyUseful:
      'Swapping two unrelated shapes in one frame looks like a flicker. A short blurred crossfade softens the change, draws attention to the new state and makes the interface feel polished, without hiding either icon for long.',
    userExperience: 'The icon appears to dissolve into the next one, with a small zoom (and turn) that hints at what changed.',
    commonlyUsed: ['Media players (play and pause)', 'Copy-to-clipboard buttons', 'Theme switchers', 'Hamburger menus that become a close button'],
  },
  technical: {
    animationProperties: ['opacity', 'filter: blur()', 'transform: scale()', 'transform: rotate()'],
    implementationTechniques: [
      'Absolutely stacked icons inside a fixed-size box',
      'One CSS transition shorthand covering opacity, filter and transform',
      'Symmetric hidden poses (rotation sign flipped for the second icon)',
      'State-derived styles so reversing the state reverses the animation automatically',
    ],
    suggestedTiming: '150–300 ms for small icons; up to about 400 ms with rotation.',
    suggestedEasing: 'Ease-out or an expressive-out curve such as cubic-bezier(0.22, 1, 0.36, 1); avoid linear, which feels mechanical.',
    performance: [
      'Opacity and transform are compositor-friendly; blur on a 16–24 px icon is cheap.',
      'Keep blur radii small (2–6 px) and do not apply this to dozens of large elements at once.',
      'Avoid unmounting and remounting icons per change; toggling styles keeps the transition reversible mid-flight.',
    ],
    accessibility: [
      'The state must not depend on the icon alone: update the accessible name (“Play” / “Pause”) or use aria-pressed — not both for the same meaning.',
      'Mark the stacked SVGs aria-hidden so screen readers do not read both.',
      'With prefers-reduced-motion: reduce, use a plain opacity fade or swap instantly.',
    ],
    compatibility: ['CSS filter: blur() and transitions on filter are widely supported in current browsers; if blur is unavailable the effect degrades to a plain crossfade.'],
  },
  bestPractices: {
    whenToUse: ['Icon-only buttons that toggle between two meanings', 'Feedback that an action took effect (copy, save)', 'Controls that appear many times, where subtlety matters'],
    whenNotToUse: ['Controls that change state hundreds of times per second', 'Where the two icons have a natural shape morph (use an SVG morph instead)', 'Places where the new state needs a text explanation anyway'],
    recommendedBehavior: ['Keep the box size constant so nothing shifts', 'Keep the duration short', 'Update the accessible name together with the icon'],
    commonMistakes: ['The same rotation sign on both hidden poses, so the swap does not read as one continuous turn', 'Heavy blur that makes the control look broken', 'Animating width or margins instead of transform', 'Forgetting the reduced-motion alternative'],
    mobile: ['Keep touch targets at least 44 × 44 px; the icon itself can stay at 20–24 px.', 'Touch interactions should trigger the transition on press end, not on a hover state.'],
    reducedMotion: 'Drop blur, scale and rotation and use a short opacity fade or an instant swap.',
  },
  useCases: [
    { context: 'Media', example: 'Play and pause in a meeting recording.' },
    { context: 'Developer docs', example: 'Copy an install command, then show a check for a moment.' },
    { context: 'Settings and navigation', example: 'Theme toggles and menu buttons.' },
  ],
  interpretationNote:
    '“Crossfade icons with blur” is a descriptive name. It is interpreted here as a stacked-icon transition combining opacity, blur, scale and optional rotation, shown on four common icon pairs.',
  references: [
    { title: 'Using CSS transitions', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions', source: 'MDN' },
    { title: 'filter: blur()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/blur', source: 'MDN' },
    { title: 'aria-pressed', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-pressed', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'AnimatePresence', url: 'https://motion.dev/docs/react-animate-presence', source: 'Motion' },
  ],
}

function implementation(config: IconCrossfadeConfig) {
  const { blur, scale, rotation, duration, easing } = config
  return [
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'Both icons stay in the DOM; aria-pressed (or a data attribute) selects the visible pose.',
      code: `.icon-swap { position: relative; width: 20px; height: 20px; }
.icon-swap > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transition:
    opacity ${duration}ms ${easing},
    filter ${duration}ms ${easing},
    transform ${duration}ms ${easing};
}

/* Visible pose */
.icon-swap .icon-a,
[aria-pressed="true"] .icon-swap .icon-b { opacity: 1; filter: blur(0); transform: scale(1) rotate(0deg); }

/* Hidden poses (rotation signs are opposite so the swap turns in one direction) */
[aria-pressed="true"] .icon-swap .icon-a { opacity: 0; filter: blur(${blur}px); transform: scale(${scale}) rotate(${-rotation}deg); }
.icon-swap .icon-b                         { opacity: 0; filter: blur(${blur}px); transform: scale(${scale}) rotate(${rotation}deg); }

@media (prefers-reduced-motion: reduce) {
  .icon-swap > svg { transition: opacity 120ms linear; filter: none !important; transform: none !important; }
}`,
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: 'A reusable IconSwap component driven by a boolean. Pass any two icon components.',
      code: `import type { ComponentType, CSSProperties } from 'react'

type Icon = ComponentType<{ className?: string; style?: CSSProperties }>

const BLUR = ${blur}
const SCALE = ${scale}
const ROTATION = ${rotation}
const TRANSITION = ['opacity', 'filter', 'transform'].map((p) => \`\${p} ${duration}ms ${easing}\`).join(', ')

const pose = (visible: boolean, sign: 1 | -1): CSSProperties => ({
  opacity: visible ? 1 : 0,
  filter: \`blur(\${visible ? 0 : BLUR}px)\`,
  transform: visible ? 'scale(1) rotate(0deg)' : \`scale(\${SCALE}) rotate(\${sign * ROTATION}deg)\`,
  transition: TRANSITION,
})

export function IconSwap({ from: A, to: B, active, size = 20 }: { from: Icon; to: Icon; active: boolean; size?: number }) {
  return (
    <span aria-hidden style={{ position: 'relative', display: 'block', width: size, height: size }}>
      <A style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...pose(!active, -1) }} />
      <B style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...pose(active, 1) }} />
    </span>
  )
}

// <button aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}>
//   <IconSwap from={Play} to={Pause} active={playing} />
// </button>`,
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx' as const,
      dependencies: ['motion'],
      explanation: 'AnimatePresence mounts and unmounts the icons; useful when you do not want both in the DOM.',
      code: `import { AnimatePresence, motion } from 'motion/react'

const hidden = (sign: 1 | -1) => ({ opacity: 0, filter: 'blur(${blur}px)', scale: ${scale}, rotate: sign * ${rotation} })
const shown = { opacity: 1, filter: 'blur(0px)', scale: 1, rotate: 0 }

export function IconSwap({ active, from, to }: { active: boolean; from: React.ReactNode; to: React.ReactNode }) {
  return (
    <span aria-hidden style={{ position: 'relative', display: 'block', width: 20, height: 20 }}>
      <AnimatePresence initial={false}>
        <motion.span
          key={active ? 'to' : 'from'}
          style={{ position: 'absolute', inset: 0 }}
          initial={hidden(active ? 1 : -1)}
          animate={shown}
          exit={hidden(active ? -1 : 1)}
          transition={{ duration: ${(duration / 1000).toFixed(2)}, ease: [0.22, 1, 0.36, 1] }}
        >
          {active ? to : from}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}`,
      notes: ['The easing here is a cubic-bezier array; map your own configured curve accordingly.'],
    },
  ]
}

function prompt(config: IconCrossfadeConfig) {
  return `Implement an icon crossfade for icon-only toggle buttons (Play ↔ Pause, Copy ↔ Check, Sun ↔ Moon, Menu ↔ Close).

Render both icons stacked in the same 20 × 20 px box (absolute, inset 0) and keep both in the DOM. The visible icon has opacity 1, blur 0, scale 1 and rotation 0. The hidden icon has opacity 0, blur(${config.blur}px), scale(${config.scale}) and rotation ${config.rotation === 0 ? 'none' : `of ±${Math.abs(config.rotation)}° (opposite signs for the two icons so that the swap turns in one direction)`}. Animate between the poses with one CSS transition on opacity, filter and transform lasting ${config.duration} ms with easing ${config.easing}. Derive the poses from the button state so that reversing the state plays the transition backwards, and rapid toggling retargets smoothly instead of restarting.

Requirements:
- Real <button type="button"> elements with an accessible name that changes with the state ("Play" / "Pause"), or aria-pressed — not both for the same meaning.
- Mark both SVGs aria-hidden. Keep the box size constant so nothing shifts.
- The Copy button reverts from the check to the copy icon after about 1.6 s.
- Animate opacity, filter and transform only.
- Respect prefers-reduced-motion: use a short opacity fade (≤ 150 ms) without blur, scale or rotation.

The transition should feel quick, soft and cohesive rather than flashy.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<IconCrossfadeConfig>)
