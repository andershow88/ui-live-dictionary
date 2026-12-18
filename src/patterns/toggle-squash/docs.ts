import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { ToggleSquashConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A squash-and-stretch toggle is a switch control whose thumb deforms as it moves: it elongates in the direction of travel while it is fast and flattens briefly when it reaches the end of the track. The movement is driven by a spring instead of a fixed-duration easing curve.',
    howItWorks:
      'The thumb position is a spring value. On every frame the current velocity is mapped to a horizontal stretch (scaleX grows with speed) and the vertical scale is derived as 1 / √scaleX so the shape keeps roughly constant area. When the thumb first reaches its target, a second, quicker spring receives an impulse proportional to the arrival speed and renders a short squash (scaleX shrinks, scaleY grows) before settling. The control remains a real button with role="switch" and aria-checked.',
    trigger: 'Click, tap, or Space / Enter while the switch has focus.',
    whyUseful:
      'A state change that lands with a small, physical-feeling reaction confirms that the input was received and makes the control feel tangible. Because the spring is retargetable, toggling quickly never produces a jump.',
    userExperience: 'The thumb flicks across the track, stretches while it travels, bumps into the end and settles with a tiny wobble.',
    commonlyUsed: ['Settings screens', 'Preference panels', 'Mobile and desktop system settings', 'Feature flags in admin tools'],
  },
  technical: {
    animationProperties: ['transform: translate3d()', 'transform: scale(x, y)', 'background-color (track)'],
    implementationTechniques: [
      'Spring physics for position (stiffness, damping, mass)',
      'Velocity-driven stretch with area-preserving scaleY = 1 / √scaleX',
      'A second spring excited on arrival for the squash',
      'Semantic role="switch" with aria-checked and Space / Enter handling',
    ],
    suggestedTiming: 'A stiffness of 350–500 with damping of 14–24 settles in roughly 350–600 ms; the colour of the track changes in about 200 ms.',
    suggestedEasing: 'Spring physics for the thumb; ease-out for the track colour. Keep total deformation below roughly ±40 % so the thumb remains recognisable.',
    performance: [
      'Only transform and background-color change; no layout is triggered.',
      'The frame loop runs only while a spring is moving.',
      'Write transforms straight to the element instead of re-rendering the component every frame.',
    ],
    accessibility: [
      'Use a real <button role="switch" aria-checked> (or <input type="checkbox" role="switch">); the label must name the setting, not the state.',
      'Space toggles the switch; Enter is commonly supported as well. Keep a visible focus ring.',
      'Do not rely on the thumb position or colour alone to convey state if contrast is low; keep the on/off colours distinguishable.',
      'With prefers-reduced-motion: reduce, replace the spring and deformation with a short, linear slide or an instant change.',
    ],
  },
  bestPractices: {
    whenToUse: ['Settings that apply immediately', 'Playful or consumer-facing products', 'Interfaces that use spring motion elsewhere'],
    whenNotToUse: ['Dense admin tables with many switches in view at once', 'Settings that need an explicit Save step (use a checkbox)', 'Interfaces that must feel strictly neutral or formal'],
    recommendedBehavior: ['Keep stretch and squash subtle', 'Preserve the thumb’s area while deforming it', 'Let the spring retarget when the user toggles again mid-flight'],
    commonMistakes: ['Deforming the whole track instead of the thumb', 'Fixed-duration animations that restart from the beginning on a quick second click', 'Removing the focus style or the role="switch" semantics'],
    mobile: ['Keep the hit area at least 44 × 44 px (the visible switch can be smaller; extend the hit target with padding).', 'Touch has no hover, so the press state is the only pre-activation feedback.'],
    reducedMotion: 'Fall back to a linear slide of the thumb (or none) and keep the colour change; do not play stretch, squash or overshoot.',
  },
  useCases: [
    { context: 'Mobile settings', example: 'Sync over cellular, background refresh and low-data mode toggles.' },
    { context: 'Preference panes', example: 'Notification and privacy switches in a desktop app.' },
    { context: 'Developer tools', example: 'Feature flags that take effect immediately.' },
  ],
  interpretationNote:
    '“Squash and stretch” is one of the twelve animation principles described in the book “The Illusion of Life” by Frank Thomas and Ollie Johnston (Disney Productions, 1981). “Toggle squash” is not an established UI term; this entry interprets it as a switch whose thumb applies that principle.',
  references: [
    { title: 'ARIA: switch role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role', source: 'MDN' },
    { title: 'Switch pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/', source: 'WAI-ARIA APG' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'Toggles', url: 'https://developer.apple.com/design/human-interface-guidelines/toggles', source: 'Apple HIG' },
    { title: 'useSpring', url: 'https://motion.dev/docs/react-use-spring', source: 'Motion' },
  ],
}

function implementation(config: ToggleSquashConfig) {
  const { stiffness, damping, stretch, squash } = config
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'Framework-free switch with two small springs: one for position, one for the arrival squash.',
      code: `const STIFFNESS = ${stiffness}
const DAMPING = ${damping}
const STRETCH = ${stretch}   // extra scaleX at full speed
const SQUASH = ${squash}    // scaleX lost at full impact

const toggle = document.querySelector<HTMLButtonElement>('[role="switch"]')!
const thumb = toggle.querySelector<HTMLElement>('.thumb')!
const TRAVEL = toggle.clientWidth - thumb.clientWidth - 6

const pos = { x: toggle.getAttribute('aria-checked') === 'true' ? TRAVEL : 0, v: 0, target: 0 }
const hit = { x: 0, v: 0 } // impact spring, 0 = rest
let frame = 0
let arrived = true
let last = 0

function step(s: { x: number; v: number }, target: number, k: number, c: number, dt: number) {
  for (let t = 0; t < dt; t += 1 / 240) {
    const h = Math.min(1 / 240, dt - t)
    s.v += (-k * (s.x - target) - c * s.v) * h
    s.x += s.v * h
  }
}

function tick(now: number) {
  const dt = Math.min(0.064, last ? (now - last) / 1000 : 1 / 60)
  last = now
  step(pos, pos.target, ${stiffness}, ${damping}, dt)
  step(hit, 0, 520, 15, dt)
  const speed = Math.abs(pos.v) / (TRAVEL * 12)
  if (!arrived && Math.abs(pos.x - pos.target) < 0.5) {
    arrived = true
    hit.v = 60 * Math.min(1, speed)          // impulse on landing
  }
  const sx = Math.max(0.55, 1 + STRETCH * Math.min(1, speed) - SQUASH * hit.x)
  thumb.style.transform = \`translate3d(\${pos.x}px,0,0) scale(\${sx}, \${1 / Math.sqrt(sx)})\`
  const resting = Math.abs(pos.v) < 0.5 && Math.abs(pos.x - pos.target) < 0.05 && Math.abs(hit.v) < 0.05 && Math.abs(hit.x) < 0.004
  if (resting) { frame = 0; last = 0 } else frame = requestAnimationFrame(tick)
}

function set(checked: boolean) {
  toggle.setAttribute('aria-checked', String(checked))
  pos.target = checked ? TRAVEL : 0
  arrived = false
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pos.x = pos.target; pos.v = 0
    thumb.style.transform = \`translate3d(\${pos.x}px,0,0)\`
    return
  }
  if (!frame) frame = requestAnimationFrame(tick)
}

toggle.addEventListener('click', () => set(toggle.getAttribute('aria-checked') !== 'true'))`,
    },
    {
      id: 'motion-react',
      label: 'Motion for React',
      language: 'tsx' as const,
      dependencies: ['motion'],
      explanation: 'Motion’s useSpring drives the position; useTransform derives the deformation from the spring velocity.',
      code: `import { motion, useSpring, useTransform, useVelocity } from 'motion/react'
import { useEffect } from 'react'

const TRACK = 56, THUMB = 26, TRAVEL = TRACK - THUMB - 6

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  const x = useSpring(checked ? TRAVEL : 0, { stiffness: ${stiffness}, damping: ${damping}, mass: 1 })
  const velocity = useVelocity(x)
  // Stretch grows with speed; scaleY keeps the area roughly constant.
  const scaleX = useTransform(velocity, [-TRAVEL * 12, 0, TRAVEL * 12], [${(1 + stretch).toFixed(2)}, 1, ${(1 + stretch).toFixed(2)}], { clamp: true })
  const scaleY = useTransform(scaleX, (s) => 1 / Math.sqrt(s))

  useEffect(() => { x.set(checked ? TRAVEL : 0) }, [checked, x])

  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={{ width: TRACK, height: 32, borderRadius: 16, background: checked ? '#2ca44f' : '#c4c4c4', position: 'relative', border: 0 }}
    >
      <motion.span style={{ x, scaleX, scaleY, position: 'absolute', top: 3, left: 3, width: THUMB, height: THUMB, borderRadius: '50%', background: '#fff' }} />
    </button>
  )
}
// Note: this version stretches with speed only. The arrival squash (${squash}) needs a second spring, as in the TypeScript version.`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'CSS-only approximation: linear() easing gives a spring-like overshoot, keyframes add stretch and squash. Fixed duration, not retargetable.',
      code: `.switch { position: relative; width: 56px; height: 32px; border-radius: 16px; border: 0; background: #c4c4c4;
  transition: background-color 220ms cubic-bezier(0.22, 1, 0.36, 1); }
.switch[aria-checked="true"] { background: #2ca44f; }

.switch .thumb { position: absolute; top: 3px; left: 3px; width: 26px; height: 26px; border-radius: 50%; background: #fff;
  transform: translateX(0); }
.switch[aria-checked="true"] .thumb { animation: thumb-on 480ms both; }
.switch[aria-checked="false"] .thumb { animation: thumb-off 480ms both; }

@keyframes thumb-on {
  0%   { transform: translateX(0) scale(1, 1); animation-timing-function: cubic-bezier(0.3, 0, 0.2, 1); }
  45%  { transform: translateX(26px) scale(${(1 + stretch).toFixed(2)}, ${(1 / Math.sqrt(1 + stretch)).toFixed(2)}); animation-timing-function: ease-out; }
  70%  { transform: translateX(24px) scale(${(1 - squash).toFixed(2)}, ${(1 / Math.sqrt(1 - squash)).toFixed(2)}); }
  100% { transform: translateX(24px) scale(1, 1); }
}
@keyframes thumb-off {
  0%   { transform: translateX(24px) scale(1, 1); animation-timing-function: cubic-bezier(0.3, 0, 0.2, 1); }
  45%  { transform: translateX(-2px) scale(${(1 + stretch).toFixed(2)}, ${(1 / Math.sqrt(1 + stretch)).toFixed(2)}); animation-timing-function: ease-out; }
  70%  { transform: translateX(0) scale(${(1 - squash).toFixed(2)}, ${(1 / Math.sqrt(1 - squash)).toFixed(2)}); }
  100% { transform: translateX(0) scale(1, 1); }
}
@media (prefers-reduced-motion: reduce) {
  .switch .thumb { animation: none !important; transition: transform 120ms linear; }
  .switch[aria-checked="true"] .thumb { transform: translateX(24px); }
}`,
      notes: ['The initial render with aria-checked="true" would also play the animation; set it only after the first interaction in production code.'],
    },
  ]
}

function prompt(config: ToggleSquashConfig) {
  return `Implement a squash-and-stretch toggle switch.

Build a real switch: a <button role="switch" aria-checked> with an accessible name, toggled by click, tap, Space and Enter, with a visible focus ring. The track changes colour in about 220 ms.

Animate the thumb's translateX with a spring (stiffness ${config.stiffness}, damping ${config.damping}, mass 1) so toggling again mid-flight retargets smoothly. While the thumb moves, stretch it along the travel direction: scaleX = 1 + ${config.stretch} × (speed / maxSpeed), and set scaleY = 1 / √scaleX to keep its area roughly constant. When the thumb first reaches its target, give a second quicker spring (stiffness 520, damping 15) an impulse proportional to the arrival speed and apply it as a squash: scaleX = 1 − ${config.squash} × q, scaleY = 1 / √scaleX, then let it settle.

Requirements:
- Animate transform only (translate3d and scale); never left/width. Write transforms directly to the element; run the frame loop only while a spring is moving.
- Keep the visible switch about 56 × 32 px but make the hit area at least 44 px high.
- Respect prefers-reduced-motion: use a short linear slide or an instant change with no stretch, squash or overshoot.
- Use design tokens or CSS variables for colours; the on state must remain clearly distinguishable from the off state.

The result should feel tactile, brief and subtle — never cartoonish.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ToggleSquashConfig>)
