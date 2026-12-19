import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SideDrawerConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A side drawer (also called a slide-over or off-canvas panel) is a panel that enters from the left or right edge of the screen and sits above the page. It holds content that is secondary to the page but needs room: filters, the details of a selected record, settings, or the navigation of a small-screen layout.',
    howItWorks:
      'Activating the trigger slides the panel in with a transform and fades in a scrim behind it. Focus moves into the panel, the page behind becomes inert so keyboard and assistive technology stay in the panel, and the panel body scrolls on its own between a fixed header and footer. The close button, Escape and a click on the scrim dismiss it, and focus returns to the trigger. A modal drawer is exposed like a dialog: role="dialog", aria-modal="true" and an accessible name.',
    trigger: 'Click or keyboard activation of a toolbar button, or selecting a row to see its details.',
    whyUseful:
      'It adds room for a task without leaving the page or covering all of it: the user keeps their place in the list, makes a choice, and returns. Because the panel overlays rather than reflows the page, nothing underneath jumps.',
    userExperience:
      'The panel glides in from the edge, the list behind it dims but stays where it was, and closing it puts the user back on the button they started from.',
    commonlyUsed: ['Filters and sort options for lists and tables', 'Record details next to a data table', 'Settings and notification panels', 'Navigation on narrow screens'],
  },
  technical: {
    animationProperties: ['transform: translateX() (panel)', 'opacity (scrim)', 'visibility (switched after the closing transition)'],
    implementationTechniques: [
      'A positioned panel translated off the edge when closed and back to zero when open; the closed panel is visibility: hidden so it leaves the tab order.',
      'A scrim element behind the panel that closes it on click.',
      'Focus moves to the panel on open and back to the trigger on close; the page behind is made inert while the drawer is modal.',
      'Header and footer stay fixed while the body uses overflow-y: auto and overscroll-behavior: contain, so scrolling the panel never scrolls the page.',
      'In real products the native <dialog> element with showModal() can host the drawer: style it as an edge-anchored panel and keep the platform focus and Escape behaviour.',
    ],
    suggestedTiming: 'Open 200–300 ms, close slightly faster. Longer slides feel sluggish because the panel crosses a large distance.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1) when entering.',
    performance: [
      'Only transform and opacity change, so the page underneath is not re-laid out.',
      'Do not animate the panel’s width: it reflows the content inside on every frame.',
      'Keep the panel body light; very long lists inside it should be virtualised.',
    ],
    accessibility: [
      'Give the panel an accessible name with aria-labelledby and, when it is modal, role="dialog" with aria-modal="true".',
      'Move focus into the panel on open and return it to the trigger on close; keep Tab inside while the panel is modal.',
      'Make the page behind inert so it cannot be reached while the scrim is visible.',
      'Escape closes the panel; the close button is a real button with an accessible name and a target of at least 24 × 24 px.',
      'A scrollable region should contain focusable content or be focusable itself so keyboard users can scroll it.',
      'Report the outcome of the panel (for example how many results the filters produced) through a polite live region.',
    ],
    compatibility: ['The inert attribute and the <dialog> element are part of the HTML standard; feature-detect them and fall back to manual focus handling.'],
  },
  bestPractices: {
    whenToUse: ['Secondary content that needs more room than a popover', 'Tasks that should not lose the user’s place in the page', 'Details or filters for a list or table'],
    whenNotToUse: [
      'Primary content users need all the time (use a persistent sidebar)',
      'A single small choice (use a popover or menu)',
      'Critical decisions that must interrupt the user (use a modal dialog)',
    ],
    recommendedBehavior: [
      'Anchor the panel to the edge users expect: the end edge for details and filters, the start edge for navigation',
      'Keep a fixed header with a close button and a fixed footer with the primary action',
      'Preview the effect of filters (for example “Show 3 orders”) before applying',
      'Restore focus to the trigger when the panel closes',
    ],
    commonMistakes: [
      'Pushing the page content aside so the layout jumps on every open and close',
      'No scrim and no focus handling, so the panel behaves like an unlabelled region',
      'Panels that can only be closed with the mouse',
      'Letting the page scroll behind the panel while the panel is scrolled',
      'Animating width instead of transform',
    ],
    mobile: ['On narrow screens the panel can take most of the width (this demonstration caps it at 88%), and a bottom sheet is often a better fit for short content. Keep controls at least 44 px tall.'],
    reducedMotion: 'With reduced motion the panel does not slide: it fades for 120 ms in place. The scrim, focus handling and dismissal are unchanged.',
  },
  useCases: [
    { context: 'Order and ticket lists', example: 'A “Filters” panel with status, payment method, date range and region, as in this demonstration.' },
    { context: 'Data tables', example: 'A details panel for the selected row so the table stays visible.' },
    { context: 'Responsive layouts', example: 'The main navigation as a drawer on small screens.' },
  ],
  interpretationNote:
    'This demonstration keeps the drawer inside its preview with absolutely positioned elements and the inert attribute. In a real product prefer <dialog> with showModal() for modal drawers, or a non-modal panel when the page behind must remain usable.',
  references: [
    { title: 'Navigation drawer', url: 'https://m3.material.io/components/navigation-drawer/overview', source: 'Material Design 3' },
    { title: 'Dialog (Modal) Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/', source: 'WAI-ARIA APG' },
    { title: 'inert global attribute', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert', source: 'MDN' },
    { title: '<dialog>: The Dialog element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog', source: 'MDN' },
    { title: 'overscroll-behavior', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overscroll-behavior', source: 'MDN' },
  ],
}

function implementation(config: SideDrawerConfig): ImplementationExample[] {
  const { side, width, duration, scrim } = config
  const edge = side === 'right' ? 'right' : 'left'
  const hidden = side === 'right' ? '100%' : '-100%'
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A modal drawer that keeps everything inside its container. It moves focus in, wraps Tab, closes on Escape or scrim click, and returns focus to the trigger. Mark the page content inert while the drawer is open.',
      code: `import { useEffect, useId, useRef } from 'react'

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [href], select, textarea, [tabindex]:not([tabindex="-1"])'

export function SideDrawer({ open, onClose, title, children }: {
  open: boolean; onClose: () => void; title: string; children: React.ReactNode
}) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    opener.current = document.activeElement as HTMLElement | null
    panelRef.current?.focus()
    return () => opener.current?.focus()
  }, [open])

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') { event.preventDefault(); onClose(); return }
    if (event.key !== 'Tab') return
    const items = Array.from(panelRef.current!.querySelectorAll<HTMLElement>(FOCUSABLE))
    const first = items[0], last = items[items.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  return (
    <>
      <div className="drawer-scrim" data-open={open} aria-hidden="true" onClick={onClose} />
      <div
        ref={panelRef}
        className="drawer"
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <header>
          <h2 id={titleId}>{title}</h2>
          <button type="button" aria-label={\`Close \${title.toLowerCase()}\`} onClick={onClose}>×</button>
        </header>
        <div className="drawer-body">{children}</div>
      </div>
    </>
  )
}

// <main inert={open}>…</main> — keep the page behind the drawer inert while it is open.`,
      notes: ['Render the drawer as a sibling of the page content you make inert.', 'For full-viewport drawers in a real product, <dialog> with showModal() gives you the top layer, the backdrop and Escape handling.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Panel, scrim and independent scroll body for the configured edge, width and timing.',
      code: `.drawer-scrim {
  position: absolute; inset: 0;
  background: rgb(0 0 0 / ${scrim}%);
  opacity: 0; pointer-events: none;
  transition: opacity ${duration}ms linear;
}
.drawer-scrim[data-open='true'] { opacity: 1; pointer-events: auto; }

.drawer {
  position: absolute; top: 0; bottom: 0; ${edge}: 0;
  display: flex; flex-direction: column;
  width: ${width}px; max-width: 88%;
  background: var(--popover);
  transform: translateX(${hidden});
  visibility: hidden;
  transition: transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${duration}ms;
}
.drawer[data-open='true'] { transform: none; visibility: visible; transition-delay: 0s; }

.drawer-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }

@media (prefers-reduced-motion: reduce) {
  .drawer { transform: none; opacity: 0; transition: opacity 120ms linear, visibility 0s linear 120ms; }
  .drawer[data-open='true'] { opacity: 1; }
}`,
    },
  ]
}

function prompt(config: SideDrawerConfig) {
  return `Implement an accessible modal side drawer for a list page ("Orders" with a "Filters" button).

Behaviour: activating the Filters button slides a ${config.width}px-wide panel (max 88% of the container) in from the ${config.side} edge over ${config.duration} ms using transform: translateX with cubic-bezier(0.22, 1, 0.36, 1), while a black scrim fades to ${config.scrim}% opacity. The list behind it does not move or reflow. The panel has a fixed header (title "Filters" and a close icon button), a scrollable body (overflow-y: auto, overscroll-behavior: contain) with grouped checkboxes and radios (Status, Payment method, Date range, Region), and a fixed footer with Reset and a primary button that previews the result count and applies the filters.

Focus and dismissal: focus moves into the panel on open; Tab and Shift+Tab wrap inside; the page behind is inert; Escape, the close button and a click on the scrim close the panel and return focus to the Filters button. Applying filters closes the panel and announces the result count in a polite live region.

Semantics: role="dialog", aria-modal="true", aria-labelledby the title; the trigger has aria-expanded and aria-controls; every control has a visible focus indicator and a target of at least 24 x 24 px.

Reduced motion: replace the slide with a 120 ms fade in place. Use native <dialog> with showModal() if the drawer may use the top layer.

Expected result: a drawer that overlays instead of pushing the layout, cannot be missed by assistive technology, and always returns the user to the button they came from.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<SideDrawerConfig>)
