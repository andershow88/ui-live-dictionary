import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { TooltipConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A tooltip is a short, non-interactive text label attached to a control. It is the standard way to name icon-only buttons and to show a keyboard shortcut, without spending space on a visible caption.',
    howItWorks:
      'Resting the pointer on a control starts an open delay; when it elapses the tooltip appears next to the control. While one tooltip is open (and for a short skip-delay window after it closes) moving to a neighbouring control shows its tooltip at once, so scanning a toolbar feels fluid. Moving the pointer from the control onto the tooltip keeps it open, because a short close delay and a transparent bridge cover the gap. Keyboard focus shows the tooltip immediately, and Escape dismisses it without moving focus. Pressing the control hides it. The control references the tooltip with aria-describedby while it is visible.',
    trigger: 'Pointer resting on a control (after the open delay), or keyboard focus arriving on it (immediately).',
    whyUseful:
      'It turns compact icon controls into labelled ones for anyone who is unsure what an icon means, and it can reveal shortcuts, all without cluttering the interface.',
    userExperience:
      'Nothing flashes while the pointer is merely passing by. Rest on a button and its name appears; slide along the toolbar and each name follows without delay; Tab through it and the same labels appear.',
    commonlyUsed: ['Icon toolbars in editors and design tools', 'Icon-only buttons in navigation rails and table rows', 'Truncated text that needs its full value (as a supplement, not the only source)', 'Keyboard shortcut hints'],
  },
  technical: {
    animationProperties: ['opacity (about 100–120 ms)', 'transform: translate() to glide between neighbouring controls', 'visibility (switched after the closing fade)'],
    implementationTechniques: [
      'One shared tooltip element, positioned from the trigger rectangle and moved with transform.',
      'An open-delay timer started on pointer enter and cancelled on leave; a skip-delay window that bypasses the timer shortly after a tooltip was open.',
      'A close delay plus a transparent padding “bridge” between control and tooltip so the pointer can reach the tooltip (hoverable content).',
      'Focus and blur handlers show and hide the tooltip immediately for keyboard users; Escape dismisses it; pointer down on the control hides it.',
      'role="tooltip" on the bubble and aria-describedby on the control while it is shown; the control keeps its own accessible name (for icon buttons an aria-label).',
      'Timers that run on the demonstration’s clock so playback speed and pause apply to the delays.',
    ],
    suggestedTiming: 'Open delay about 500–700 ms for pointers, 0 ms for keyboard focus; skip-delay window 200–400 ms; close delay 100–200 ms; fade 100–150 ms.',
    suggestedEasing: 'A short linear fade; a decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1) for the glide between controls.',
    performance: [
      'A single tooltip element is reused, so the DOM stays small however many controls there are.',
      'Only opacity and transform change.',
      'Measure the trigger once when the tooltip is shown, not on every pointer move.',
    ],
    accessibility: [
      'WCAG 1.4.13 Content on Hover or Focus asks that additional content is dismissible (Escape), hoverable (the pointer can move onto it) and persistent (it stays until dismissed or no longer relevant).',
      'Icon-only controls need their own accessible name (aria-label); the tooltip supplements it and must not be the only source of the name. Keep any visible label inside the accessible name (label in name).',
      'The tooltip appears on keyboard focus as well as on hover, and is exposed with role="tooltip" and aria-describedby.',
      'Tooltips contain text only: put interactive content in a popover or hover card.',
      'Touch devices have no hover; do not hide essential information in a tooltip.',
      'The native title attribute is not a substitute: in most browsers it does not appear on keyboard focus, cannot be styled and has a browser-controlled delay.',
    ],
    compatibility: ['Pointer Events are widely implemented. The demonstration’s timers are scheduled on the demo clock; in production use setTimeout (or a headless library such as Radix UI or React Aria, which implement the delay and skip-delay behaviour).'],
  },
  bestPractices: {
    whenToUse: ['Naming icon-only controls', 'Showing keyboard shortcuts', 'Short supplementary hints that are not needed to complete a task'],
    whenNotToUse: [
      'Essential instructions, errors or help text (show them inline)',
      'Interactive content or long text (use a popover or hover card)',
      'Touch-first interfaces where hover does not exist',
      'Controls that already have a visible text label that says the same thing',
    ],
    recommendedBehavior: [
      'Show after a short delay on hover and immediately on keyboard focus',
      'Skip the delay for neighbouring controls shortly after one tooltip was shown',
      'Keep it open while the pointer is on the control or the tooltip',
      'Dismiss with Escape and when the control is pressed',
      'Keep the text to a few words',
    ],
    commonMistakes: [
      'Showing tooltips instantly on any mouse movement, so they flicker as the pointer passes over a toolbar',
      'Tooltips that vanish when the pointer moves toward them',
      'Mouse-only tooltips that never appear on focus',
      'Relying on the title attribute for the only accessible name or for important content',
      'Tooltips that cover the control next to the one being inspected so it cannot be reached',
    ],
    mobile: ['Do not rely on tooltips on touch devices. Use visible labels, or a long-press hint only as an extra.'],
    reducedMotion: 'With reduced motion the tooltip only fades for 100 ms: no glide between controls. The delays, the skip-delay window, focus behaviour and Escape handling are unchanged.',
  },
  useCases: [
    { context: 'Text editors', example: 'Bold, Italic, Underline, Link, List and Code buttons with their shortcuts, as in this demonstration.' },
    { context: 'Navigation rails', example: 'Collapsed sidebar icons that reveal the destination name.' },
    { context: 'Data tables', example: 'Row action icons such as Duplicate and Archive.' },
  ],
  interpretationNote:
    'The baseline simulates the browser’s native title tooltip: the real one is drawn by the browser, so its delay and appearance vary between browsers and systems. The simulated delay of one second and the plain box are illustrative, not measurements.',
  references: [
    { title: 'Tooltip Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/', source: 'WAI-ARIA APG' },
    { title: 'Understanding Success Criterion 1.4.13: Content on Hover or Focus', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html', source: 'W3C' },
    { title: 'Toolbar Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/', source: 'WAI-ARIA APG' },
    { title: ':focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible', source: 'MDN' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
  ],
}

function implementation(config: TooltipConfig): ImplementationExample[] {
  const { openDelay, skipDelay, closeDelay, side } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A tooltip group that owns the delay logic for all controls in a toolbar. Each control calls the group on pointer enter/leave and focus/blur; the group decides when to show.',
      code: `import { useRef, useState } from 'react'

const OPEN_DELAY = ${openDelay}
const SKIP_WINDOW = ${skipDelay}
const CLOSE_DELAY = ${closeDelay}

export function useTooltipGroup() {
  const [active, setActive] = useState<string | null>(null)
  const open = useRef<number | undefined>(undefined)
  const close = useRef<number | undefined>(undefined)
  const lastClosed = useRef(-Infinity)
  const current = useRef<string | null>(null)
  const suppressed = useRef<string | null>(null)

  const show = (id: string) => {
    clearTimeout(open.current); clearTimeout(close.current)
    if (suppressed.current === id) return
    current.current = id
    setActive(id)
  }
  const hide = () => {
    clearTimeout(open.current); clearTimeout(close.current)
    if (current.current) lastClosed.current = performance.now()
    current.current = null
    setActive(null)
  }

  return {
    active,
    bind: (id: string) => ({
      onPointerEnter: () => {
        clearTimeout(close.current)
        if (current.current || performance.now() - lastClosed.current < SKIP_WINDOW) show(id)   // skip the delay
        else open.current = window.setTimeout(() => show(id), OPEN_DELAY)
      },
      onPointerLeave: () => {
        clearTimeout(open.current)
        if (current.current) close.current = window.setTimeout(hide, CLOSE_DELAY)   // lets the pointer reach the tooltip
      },
      onFocus: (event: React.FocusEvent) => { if (event.currentTarget.matches(':focus-visible')) show(id) },
      onBlur: hide,
      onPointerDown: hide,
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === 'Escape' && current.current) { suppressed.current = id; hide() }
      },
      'aria-describedby': active === id ? 'tooltip' : undefined,
    }),
    tooltipProps: {
      id: 'tooltip',
      role: 'tooltip' as const,
      onPointerEnter: () => clearTimeout(close.current),
      onPointerLeave: () => { close.current = window.setTimeout(hide, CLOSE_DELAY) },
    },
  }
}

// <button aria-label="Bold" {...bind('bold')}><BoldIcon aria-hidden /></button>
// {active && <div {...tooltipProps} className="tooltip">Bold</div>}
// Position the tooltip ${side === 'bottom' ? 'below' : 'above'} the button with a ${closeDelay > 0 ? 'transparent padding bridge' : 'zero-gap'} between them.`,
      notes: [
        'Clear suppressed.current when the pointer leaves the control or focus moves, so the next visit can show the tooltip again.',
        'Libraries such as Radix UI Tooltip and React Aria implement the same delay, skip-delay and dismiss behaviour.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The bubble, its fade and the bridge that keeps it open while the pointer travels onto it.',
      code: `.tooltip {
  position: absolute; top: 0; left: 0; z-index: 30;
  /* transform: translate(x, y) is set from the trigger rectangle */
  opacity: 0; visibility: hidden; pointer-events: none;
  transition: opacity 120ms linear, transform 130ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 120ms;
}
.tooltip[data-state='open'] { opacity: 1; visibility: visible; pointer-events: auto; transition-delay: 0s; }

/* Transparent padding between the control and the bubble: the pointer never leaves "the tooltip area". */
.tooltip[data-side='${side}'] > .bridge { padding-${side === 'bottom' ? 'top' : 'bottom'}: 8px; }
.tooltip .bubble {
  padding: 6px 10px; border-radius: 8px;
  background: var(--foreground); color: var(--background);
  font-size: 12.5px; box-shadow: var(--shadow-popover);
}

@media (prefers-reduced-motion: reduce) {
  .tooltip { transition: opacity 100ms linear; }
}`,
    },
  ]
}

function prompt(config: TooltipConfig) {
  return `Implement an accessible tooltip system for an icon toolbar (Bold, Italic, Underline, Insert link, Bulleted list, Code), each button with an aria-label and an aria-pressed state.

Hover behaviour: resting the pointer on a button for ${config.openDelay} ms shows a tooltip with the label and the keyboard shortcut. Once a tooltip is open, moving to a neighbouring button shows its tooltip immediately, and for ${config.skipDelay} ms after a tooltip closes the next button also skips the delay; after a longer pause the delay applies again. Leaving a button starts a ${config.closeDelay} ms close delay; the tooltip has a transparent bridge toward the button and stays open while the pointer is on it (WCAG 1.4.13 hoverable). Pressing a button hides its tooltip.

Keyboard: the toolbar uses a roving tabindex with ArrowLeft, ArrowRight, Home and End. Keyboard focus shows the tooltip immediately; Escape dismisses it without moving focus and it does not return until the pointer or focus leaves and re-enters the button.

Semantics: one shared element with role="tooltip" positioned ${config.side === 'bottom' ? 'below' : 'above'} the button (flip when there is no room, clamp inside the container) and moved with transform; the active button references it with aria-describedby. The tooltip contains text only.

Motion: fade over 120 ms and glide between neighbouring buttons over 130 ms; with prefers-reduced-motion use a 100 ms fade and no glide.

Expected result: tooltips never flash while the pointer is passing over the toolbar, appear instantly when scanning between neighbours, and are available to keyboard users too.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<TooltipConfig>)
