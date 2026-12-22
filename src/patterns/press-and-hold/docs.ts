import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { PressAndHoldConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Press and hold to confirm is a safeguard for consequential actions: instead of a click followed by a dialog, the user keeps pressing a button until a progress indicator completes. Releasing early cancels the action.',
    howItWorks:
      'When the press starts, progress accumulates with time (elapsed / hold duration) and is rendered as a fill, ring or bar. Releasing, leaving the button or losing the pointer before 100 % cancels the hold and drains the progress back to zero. Reaching 100 % runs the action, switches the control to a success state and resets after a short delay. The same state machine is driven by pointer, touch and keyboard (Space / Enter held down).',
    trigger: 'Pointer, touch or keyboard press that is maintained for the configured duration.',
    whyUseful:
      'It adds friction proportional to the risk of the action, keeps the user in context (no modal) and gives continuous feedback, so a deliberate user is not slowed much but an accidental tap does nothing.',
    userExperience: 'The button visibly “charges” while pressed. Letting go early feels like backing out; completing the hold feels intentional and final.',
    commonlyUsed: ['Deleting projects, accounts or repositories', 'Sending irreversible payments or transfers', 'Emergency or safety controls', 'Mobile apps and games for confirmations'],
  },
  technical: {
    animationProperties: ['clip-path: inset()', 'stroke-dashoffset', 'transform: scale()', 'background-color'],
    implementationTechniques: [
      'Progress derived from elapsed press time, advanced by a frame loop only while pressing or rewinding',
      'A duplicate, inverted label layer revealed with clip-path so text contrast stays correct under the fill',
      'Pointer Events (down / up / leave / cancel) plus keydown / keyup with repeat suppression',
      'aria-live status text that announces progress state changes',
    ],
    suggestedTiming: 'About 0.8–1.5 s for reversible or low-risk actions and 1.5–3 s for destructive ones; rewind in 200–600 ms.',
    suggestedEasing: 'Linear progress while holding (so the remaining time is predictable); ease-out or linear for the rewind.',
    performance: [
      'Animate clip-path or stroke-dashoffset on one small element; avoid animating width.',
      'Run the frame loop only in the holding and rewinding phases.',
    ],
    accessibility: [
      'Hold gestures are hard or impossible for some users (motor impairments, switch devices). Always provide an accessible alternative, such as a confirmation dialog or a setting, when the hold is the only way to act (WCAG 2.5.1 Pointer Gestures and 2.5.7 Dragging Movements address related concerns).',
      'Support keyboard: holding Space or Enter should behave like holding the pointer.',
      'Expose status in text (“Keep holding…”, “Released early”), not only through colour and motion, and announce it politely.',
      'Do not make the duration a hard timing requirement for completing a task unless it is essential; allow it to be adjusted where possible.',
    ],
  },
  bestPractices: {
    whenToUse: ['Irreversible or high-cost actions where a modal would feel heavy', 'Touch interfaces where accidental taps are common', 'Actions repeated rarely enough that the delay is acceptable'],
    whenNotToUse: ['Frequent or routine actions', 'Actions that can be undone — prefer an Undo toast', 'The only path to a critical task without an accessible alternative'],
    recommendedBehavior: ['Tell users how long to hold before they start', 'Rewind on cancel instead of resetting abruptly', 'Show a clear success state, then reset'],
    commonMistakes: ['Holds so long that users give up', 'No feedback until the end of the hold', 'Cancelling silently so users do not know why nothing happened', 'Ignoring keyboard users'],
    mobile: ['Suppress the browser context menu and text selection on the button (touch-action, user-select, contextmenu handler).', 'Keep the target large enough that a thumb covers it without leaving it during the hold.'],
    reducedMotion: 'Keep the progress indicator (it communicates state) but remove the press scale and make the rewind immediate.',
  },
  useCases: [
    { context: 'Project management', example: 'Hold to delete a project or workspace.' },
    { context: 'Finance', example: 'Hold to confirm a transfer.' },
    { context: 'Developer tools', example: 'Hold to force-push, reset a database or revoke a key.' },
  ],
  interpretationNote:
    '“Hold to confirm” is an industry name for a long-press confirmation. This entry shows the common variant in which progress is visible and the action runs automatically when the hold completes.',
  references: [
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'clip-path', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.5.1: Pointer Gestures', url: 'https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html', source: 'W3C' },
    { title: 'Understanding Success Criterion 2.5.7: Dragging Movements', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
    { title: 'aria-live', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live', source: 'MDN' },
  ],
}

function implementation(config: PressAndHoldConfig) {
  const { holdDuration, rewindDuration, indicator, pressScale } = config
  const ring = indicator === 'ring'
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'Framework-free hold button: a small state machine advanced by requestAnimationFrame while pressing or rewinding.',
      code: `const HOLD_MS = ${holdDuration}
const REWIND_MS = ${rewindDuration}

type Phase = 'idle' | 'holding' | 'rewinding' | 'done'
declare function deleteProject(): void // the real action: yours
const button = document.querySelector<HTMLButtonElement>('[data-hold]')!
const indicator = button.querySelector<${ring ? 'SVGCircleElement' : 'HTMLElement'}>('[data-indicator]')!
${ring ? 'const CIRCUMFERENCE = 2 * Math.PI * 9\n' : ''}
let phase: Phase = 'idle'
let progress = 0
let last = 0
let frame = 0

function paint() {
  ${ring ? 'indicator.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - progress))' : "indicator.style.clipPath = `inset(0 ${(1 - progress) * 100}% 0 0)`"}
}

function tick(now: number) {
  const dt = Math.min(64, last ? now - last : 16)
  last = now
  if (phase === 'holding') {
    progress = Math.min(1, progress + dt / HOLD_MS)
    if (progress >= 1) return complete()
  } else if (phase === 'rewinding') {
    progress = ${rewindDuration <= 0 ? '0' : 'Math.max(0, progress - dt / REWIND_MS)'}
    if (progress <= 0) phase = 'idle'
  }
  paint()
  if (phase === 'holding' || phase === 'rewinding') frame = requestAnimationFrame(tick)
  else { frame = 0; last = 0 }
}

function start() {
  if (phase === 'done') return
  phase = 'holding'
  ${pressScale ? "button.classList.add('is-pressed')\n  " : ''}if (!frame) frame = requestAnimationFrame(tick)
}

function cancel() {
  ${pressScale ? "button.classList.remove('is-pressed')\n  " : ''}if (phase !== 'holding') return
  phase = 'rewinding'
  hint.textContent = 'Released early — nothing was deleted'
  if (!frame) frame = requestAnimationFrame(tick)
}

function complete() {
  phase = 'done'
  progress = 1
  paint()
  cancelAnimationFrame(frame); frame = 0; last = 0
  button.dataset.phase = 'done'
  hint.textContent = 'Project deleted'
  deleteProject()
  setTimeout(() => { progress = 0; paint(); phase = 'idle'; delete button.dataset.phase }, 2000)
}

const hint = document.querySelector('#hold-hint')!   // aria-live="polite"
button.addEventListener('pointerdown', (e) => { if (e.button === 0) start() })
button.addEventListener('pointerup', cancel)
button.addEventListener('pointerleave', cancel)
button.addEventListener('pointercancel', cancel)
button.addEventListener('blur', cancel) // Tab away while a key is held: no keyup will arrive
button.addEventListener('contextmenu', (e) => e.preventDefault())
button.addEventListener('keydown', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start() }
})
button.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); cancel() }
})`,
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: 'A reusable hook that returns pointer and keyboard handlers plus a progress value.',
      code: `import { useCallback, useEffect, useRef, useState } from 'react'

export function useHoldToConfirm(onConfirm: () => void, holdMs = ${holdDuration}, rewindMs = ${rewindDuration}) {
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'holding' | 'rewinding' | 'done'>('idle')
  const frame = useRef(0)
  const last = useRef(0)
  const value = useRef(0)
  const phaseRef = useRef(phase)
  phaseRef.current = phase

  const loop = useCallback((now: number) => {
    const dt = Math.min(64, last.current ? now - last.current : 16)
    last.current = now
    if (phaseRef.current === 'holding') {
      value.current = Math.min(1, value.current + dt / holdMs)
      if (value.current >= 1) { setProgress(1); setPhase('done'); onConfirm(); return }
    } else if (phaseRef.current === 'rewinding') {
      value.current = ${rewindDuration <= 0 ? '0' : 'Math.max(0, value.current - dt / rewindMs)'}
      if (value.current <= 0) setPhase('idle')
    } else return
    setProgress(value.current)
    frame.current = requestAnimationFrame(loop)
  }, [holdMs, rewindMs, onConfirm])

  const start = () => { if (phase === 'done') return; cancelAnimationFrame(frame.current); last.current = 0; setPhase('holding'); frame.current = requestAnimationFrame(loop) }
  const cancel = () => { if (phaseRef.current === 'holding') { setPhase('rewinding'); cancelAnimationFrame(frame.current); last.current = 0; frame.current = requestAnimationFrame(loop) } }
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  useEffect(() => {
    if (phase !== 'done') return
    const id = setTimeout(() => { value.current = 0; setProgress(0); setPhase('idle') }, 2000)
    return () => clearTimeout(id)
  }, [phase])

  return {
    progress, phase,
    handlers: {
      onPointerDown: (e: React.PointerEvent) => e.button === 0 && start(),
      onPointerUp: cancel, onPointerLeave: cancel, onPointerCancel: cancel, onBlur: cancel,
      onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
      onKeyDown: (e: React.KeyboardEvent) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start() } },
      onKeyUp: (e: React.KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); cancel() } },
    },
  }
}

export function HoldToDelete({ onDelete }: { onDelete: () => void }) {
  const { progress, phase, handlers } = useHoldToConfirm(onDelete)
  return (
    <button type="button" className="hold" data-phase={phase} aria-describedby="hold-hint" {...handlers}>
      <span className="hold-label">Hold to delete project</span>
      <span className="hold-fill" aria-hidden style={{ clipPath: \`inset(0 \${(1 - progress) * 100}% 0 0)\` }}>Hold to delete project</span>
    </button>
  )
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'Styling for the fill variant: the inverted label sits in a layer revealed by clip-path.',
      code: `.hold {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  height: 48px;
  border: 0;
  border-radius: 12px;
  background: rgb(220 38 38 / 0.1);
  color: #dc2626;
  font: 500 14px/1 system-ui, sans-serif;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  transition: transform 150ms ease-out, background-color 150ms ease-out;
}
${pressScale ? '.hold.is-pressed { transform: scale(0.97); }\n' : ''}.hold-fill {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #dc2626;
  color: #fff;
  clip-path: inset(0 100% 0 0);
}
.hold[data-phase="done"] { background: #16a34a; color: #fff; }
.hold:focus-visible { outline: 2px solid #6aa8f0; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .hold { transition: none; } }`,
    },
  ]
}

function prompt(config: PressAndHoldConfig) {
  return `Implement a press-and-hold-to-confirm button for a destructive action ("Hold to delete project").

Behaviour: the action runs only after the button has been pressed continuously for ${config.holdDuration} ms. While pressed, show progress as ${config.indicator === 'ring' ? 'a circular ring drawn around the trash icon (SVG stroke-dashoffset)' : 'a fill that sweeps from left to right across the button, revealed with clip-path, with an inverted (white) copy of the label on top of the fill so text contrast stays correct'}. Progress is linear in elapsed press time. If the user releases, leaves the button, or the pointer is cancelled before 100 %, cancel the action and ${config.rewindDuration > 0 ? `drain the progress back to zero over ${config.rewindDuration} ms` : 'reset the progress immediately'}; show the text "Released early — nothing was deleted". When progress reaches 100 %, run the action once, switch the button to a green success state with a check icon and the label "Project deleted", then reset after about 2 s.${config.pressScale ? ' Scale the button to 0.97 while it is held.' : ''}

Requirements:
- One state machine (idle, holding, rewinding, done) driven by Pointer Events (down, up, leave, cancel) and by keyboard: holding Space or Enter behaves like holding the pointer; ignore auto-repeat keydown events.
- Run a requestAnimationFrame loop only while holding or rewinding; animate clip-path or stroke-dashoffset, never width.
- Status text in an aria-live="polite" region ("Hold for ${(config.holdDuration / 1000).toFixed(1)} s to delete", "Keep holding…", "Released early…", "Project deleted"), referenced with aria-describedby.
- Disable text selection, touch callout and the context menu on the button; keep a visible focus ring.
- Provide an accessible alternative for users who cannot hold (for example a confirmation dialog in a menu).
- Respect prefers-reduced-motion: no press scale and an immediate rewind, but keep the progress indicator.

The result should feel deliberate and safe without being slow or annoying for intentional use.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<PressAndHoldConfig>)
