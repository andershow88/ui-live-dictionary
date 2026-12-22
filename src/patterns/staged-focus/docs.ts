import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { StagedFocusConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A staged focus transition directs the user’s attention to a modal, command palette or focused editor through a deliberate sequence instead of showing it all at once: the background recedes, the focused surface rises, and its content appears in reading order.',
    howItWorks:
      'Opening the surface triggers several coordinated transitions with different delays. A scrim fades in and the interface behind is blurred and slightly scaled down. A moment later the surface fades in, grows from a slightly smaller scale and gains a larger shadow. Finally each child item fades in with a small upward movement, delayed by its index multiplied by a stagger interval. Closing reverses the stages without the delays.',
    trigger: 'A button, menu item or keyboard shortcut (for example ⌘K) that opens the focused surface.',
    whyUseful:
      'Sequencing makes the change legible. The user sees where the new layer came from, understands that the rest of the interface is temporarily unavailable, and reads the content in a deliberate order.',
    userExperience: 'The screen settles, the palette lifts into place and its options appear top to bottom. The effect reads as one calm motion, not as four separate ones.',
    commonlyUsed: ['Command palettes', 'Confirmation, share and settings dialogs', 'Focused editors and distraction-free modes', 'Onboarding spotlights'],
  },
  technical: {
    animationProperties: ['opacity (scrim, surface, items)', 'filter: blur() on the background', 'transform: translateY() scale()', 'box-shadow (elevation)', 'transition-delay'],
    implementationTechniques: [
      'A scrim element or the dialog’s ::backdrop pseudo-element for dimming',
      'Blurring the background layer with filter: blur(), or blurring the scrim with backdrop-filter',
      'Per-item transition-delay computed as index × stagger',
      'The inert attribute (or a native modal dialog) so that the background cannot be reached while the surface is open',
      'Focus moved into the surface on open and returned to the trigger on close',
    ],
    suggestedTiming: 'Dim and surface: 200–400 ms. Stagger: 25–60 ms between items and no more than about 300 ms in total, so the sequence never delays use.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1) for entry and a shorter ease-in for exit.',
    performance: [
      'Blur is the expensive part: it re-rasterises the blurred area. Use a modest radius, apply it to a single layer and only while the surface is open.',
      'Opacity and transform are compositor-friendly; avoid animating box-shadow on large elements frame by frame (set the final shadow and fade the element instead).',
      'Keep the stagger short: long sequences make frequent actions feel slow.',
    ],
    accessibility: [
      'Use a real modal semantic: <dialog> with showModal(), or role="dialog" with aria-modal="true" and an accessible name.',
      'Move focus into the surface (to the input in a palette), trap it while open, support Escape and return focus to the trigger.',
      'Make the background inert instead of relying on the scrim to block clicks.',
      'The content must be usable immediately; do not make the user wait for the stagger to finish before typing.',
      'With prefers-reduced-motion: reduce, drop the movement and blur and use a simple opacity change.',
    ],
    compatibility: [
      'The inert attribute and the <dialog> element are supported in current evergreen browsers. backdrop-filter is widely supported but should be treated as an enhancement.',
    ],
  },
  bestPractices: {
    whenToUse: ['A task that needs the user’s full attention and temporarily blocks the interface behind', 'Command palettes and quick actions', 'Critical decisions or settings that should not be mixed with the page behind'],
    whenNotToUse: ['Non-blocking information such as tips or toasts', 'Menus and popovers that should keep the page interactive', 'Surfaces opened many times in a row where a full sequence would be tiring'],
    recommendedBehavior: [
      'Start with the background, then the surface, then its content, never the other way round.',
      'Let the user act before the sequence has finished.',
      'Make closing faster than opening.',
      'Use a consistent scrim opacity across the product.',
    ],
    commonMistakes: [
      'Heavy blur on large screens that causes dropped frames',
      'Staggers so long that the content is unusable for a second',
      'Dimming without making the background inert, so keyboard focus escapes behind the dialog',
      'Using the effect for a tooltip or dropdown where it feels disproportionate',
    ],
    mobile: ['Bottom sheets achieve the same focus with a sheet that slides from the edge; keep the dimming and shorten the stagger on small screens.'],
    reducedMotion: 'Show the dimmed background and the surface with a short opacity fade only, without scaling, blurring or staggering.',
  },
  useCases: [
    { context: 'Productivity apps', example: 'A command palette opened with ⌘K over a document list.' },
    { context: 'Collaboration tools', example: 'A share dialog whose collaborators appear one after another.' },
    { context: 'Editors', example: 'A focused editing mode that dims the surrounding interface.' },
  ],
  interpretationNote:
    '“Stage the focus” has no established industry name. “Staged Focus Transition” describes the behaviour: attention is directed in stages. It combines the commonly used scrim, background blur, elevation and staggered content reveal.',
  references: [
    { title: '<dialog>: The Dialog element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog', source: 'MDN' },
    { title: 'inert', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inert', source: 'MDN' },
    { title: 'filter: blur()', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/blur', source: 'MDN' },
    { title: 'transition-delay', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/transition-delay', source: 'MDN' },
    { title: 'Dialog (Modal) Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/', source: 'WAI-ARIA APG' },
  ],
}

export function implementation(config: StagedFocusConfig): ImplementationExample[] {
  const { dimming, blur, duration, stagger, elevation } = config
  const panelMs = Math.round(duration * 0.8)
  return [
    {
      id: 'css',
      label: 'HTML + CSS',
      language: 'css',
      explanation: 'A native modal <dialog> staged with CSS only. The stagger delay is set per item through the --i custom property.',
      code: `/* <dialog id="palette"> … <li style="--i: 0"> … </li> </dialog>
   <main id="app"> … </main>   (the interface behind) */

main { transition: filter ${duration}ms ease-out, scale ${duration}ms cubic-bezier(0.22, 1, 0.36, 1); }
body:has(dialog[open]) main {
  filter: blur(${blur}px);${elevation ? '\n  scale: 0.985;' : ''}
}

dialog {
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: ${elevation ? '0 24px 64px rgb(0 0 0 / 0.18), 0 2px 8px rgb(0 0 0 / 0.08)' : '0 8px 24px rgb(0 0 0 / 0.12)'};
  opacity: 0;${elevation ? '\n  translate: 0 14px;\n  scale: 0.965;' : ''}
  transition: opacity ${panelMs}ms ease-out, ${elevation ? `translate ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), scale ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), ` : ''}overlay ${panelMs}ms allow-discrete, display ${panelMs}ms allow-discrete;
  transition-delay: ${Math.round(duration * 0.3)}ms;
}
dialog[open] { opacity: 1;${elevation ? ' translate: 0; scale: 1;' : ''} }
@starting-style { dialog[open] { opacity: 0;${elevation ? ' translate: 0 14px; scale: 0.965;' : ''} } }

dialog::backdrop {
  background: rgb(0 0 0 / ${dimming});
  opacity: 0;
  transition: opacity ${duration}ms ease-out, overlay ${duration}ms allow-discrete, display ${duration}ms allow-discrete;
}
dialog[open]::backdrop { opacity: 1; }
@starting-style { dialog[open]::backdrop { opacity: 0; } }

dialog li {
  opacity: 0;
  translate: 0 8px;
  transition: opacity ${Math.round(duration * 0.7)}ms ease-out, translate ${Math.round(duration * 0.7)}ms cubic-bezier(0.22, 1, 0.36, 1);
  transition-delay: calc(${Math.round(duration * 0.55)}ms + var(--i) * ${stagger}ms);
}
dialog[open] li { opacity: 1; translate: 0; }
@starting-style { dialog[open] li { opacity: 0; translate: 0 8px; } }

@media (prefers-reduced-motion: reduce) {
  main { filter: none; scale: 1; }
  dialog, dialog::backdrop, dialog li { transition-duration: 1ms; transition-delay: 0s; translate: 0; scale: 1; }
}`,
      notes: ['@starting-style, overlay and allow-discrete let a closed <dialog> animate in; browsers without them show the dialog instantly.', 'dialog.showModal() makes the rest of the page inert and gives Escape handling and focus return for free.'],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'The same sequence in a React component, driven by an open state. Delays are inline so the stagger can be configured.',
      code: `import { useEffect, useRef, type ReactNode } from 'react'

const DIM = ${dimming}
const BLUR = ${blur}   // px
const DURATION = ${duration}   // ms
const STAGGER = ${stagger}   // ms

export function FocusLayer({ open, onClose, background, items }: { open: boolean; onClose: () => void; background: ReactNode; items: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (!open) return
    opener.current = document.activeElement as HTMLElement | null
    ref.current?.querySelector('input')?.focus()
    // Runs when open turns false, after the commit that removed inert from the background.
    return () => opener.current?.focus()
  }, [open])

  return (
    <div className="relative">
      <div
        inert={open}
        style={{
          filter: open ? \`blur(\${BLUR}px)\` : 'none',${elevation ? "\n          scale: open ? '0.985' : '1'," : ''}
          transition: \`filter \${DURATION}ms ease-out${elevation ? ', scale ${DURATION}ms cubic-bezier(0.22, 1, 0.36, 1)' : ''}\`,
        }}
      >
        {background}
      </div>
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black"
        style={{ opacity: open ? DIM : 0, pointerEvents: open ? 'auto' : 'none', transition: \`opacity \${DURATION}ms ease-out\` }}
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        className="absolute top-[15%] left-1/2 w-[min(520px,84%)] -translate-x-1/2 rounded-2xl border bg-popover"
        style={{
          opacity: open ? 1 : 0,
          visibility: open ? 'visible' : 'hidden',
          transform: ${elevation ? "open ? 'none' : 'translateY(14px) scale(0.965)'" : "'none'"},
          boxShadow: '${elevation ? '0 24px 64px rgb(0 0 0 / 0.18)' : '0 8px 24px rgb(0 0 0 / 0.12)'}',
          transition: \`opacity \${DURATION * 0.8}ms ease-out \${open ? DURATION * 0.3 : 0}ms, transform \${DURATION}ms cubic-bezier(0.22, 1, 0.36, 1) \${open ? DURATION * 0.3 : 0}ms, visibility 0s linear \${open ? 0 : DURATION * 0.8}ms\`,
        }}
      >
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              opacity: open ? 1 : 0,
              transform: open ? 'none' : 'translateY(8px)',
              transition: \`opacity \${DURATION * 0.7}ms ease-out, transform \${DURATION * 0.7}ms cubic-bezier(0.22, 1, 0.36, 1)\`,
              transitionDelay: open ? \`\${DURATION * 0.55 + i * STAGGER}ms\` : '0ms',
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  )
}`,
      notes: ['Use a native <dialog> with showModal() if you do not need the layer inside a positioned container.', 'Add a prefers-reduced-motion branch that sets DURATION and STAGGER to near zero and removes the blur.'],
    },
  ]
}

export function prompt(config: StagedFocusConfig): string {
  const { scene, dimming, blur, duration, stagger, elevation } = config
  const surface = scene === 'palette' ? 'a command palette (search field, list of commands with shortcuts, footer hints) opened with a button and ⌘K' : 'a share dialog (title, email field with Invite button, list of collaborators, Done button)'
  return `Implement a staged focus transition for ${surface}.

Sequence on open (all timings are the current values):
1. Dim: a black scrim fades in to ${dimming} opacity over ${duration} ms (ease-out).
2. Blur${elevation ? ' and recede' : ''}: the interface behind is blurred by ${blur}px${elevation ? ' and scaled to 0.985' : ''} over ${duration} ms, starting about ${Math.round(duration * 0.08)} ms after the scrim.
3. ${elevation ? `Elevate: after ${Math.round(duration * 0.3)} ms the surface fades in over ${Math.round(duration * 0.8)} ms while rising 14 px from scale 0.965 and gaining a large soft shadow.` : `Reveal: after ${Math.round(duration * 0.3)} ms the surface fades in over ${Math.round(duration * 0.8)} ms without scaling, with a standard popover shadow.`}
4. Stagger: each content item fades in with an 8 px upward movement over ${Math.round(duration * 0.7)} ms, starting ${Math.round(duration * 0.55)} ms after opening and delayed by index × ${stagger} ms.
Closing reverses all stages at once without delays and is faster than opening.

Behaviour and accessibility
- The surface is a modal dialog (role="dialog", aria-modal="true", accessible name). Make the background inert, move focus to the ${scene === 'palette' ? 'search input' : 'email field'}, close on Escape or scrim click and return focus to the trigger.
${scene === 'palette' ? '- Arrow keys move the active command, Enter runs it, typing filters the list. The input is usable immediately, before the stagger has finished.\n' : ''}- Respect prefers-reduced-motion: use only a short opacity fade, no blur, scale or stagger.
- Animate only opacity, transform and filter. Apply the blur to one background layer and only while the surface is open.

Final result: a calm, single motion in which attention moves from the interface to the focused surface and then to its content.`
}
