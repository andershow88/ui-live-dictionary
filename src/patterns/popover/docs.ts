import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { PopoverConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A popover is a small, non-modal surface that appears next to the control that opened it and holds related content or controls: sharing options, a filter form, a comment box. Unlike a dialog it does not block the page; unlike a tooltip it can contain interactive content.',
    howItWorks:
      'The trigger is a button with aria-expanded and aria-controls. On open, the popover is positioned relative to the trigger rectangle on the preferred side with a small gap. If there is not enough room it flips to the opposite side, and it shifts along the edge so it stays inside the container; an arrow is offset so it keeps pointing at the trigger. Focus moves to the first control inside. Escape or a click outside (light dismiss) closes it; Escape returns focus to the trigger, an outside click leaves focus where the user clicked.',
    trigger: 'Click or keyboard activation of the trigger button.',
    whyUseful:
      'It keeps a secondary task right next to the control that needs it, without a context switch and without blocking the page. Collision handling means the same component works anywhere in a layout, including at the edges.',
    userExperience:
      'The panel appears beside the button, its arrow pointing at it, and always remains fully visible. Clicking elsewhere or pressing Escape dismisses it.',
    commonlyUsed: ['Share and permission panels', 'Filter and sort forms in toolbars', 'Inline comment or note boxes', 'Date and colour pickers', 'Account and notification panels'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: scale(0.96) with a few pixels of translate toward the trigger', 'transform-origin at the arrow, so the popover grows from the trigger', 'visibility (switched after the closing transition)'],
    implementationTechniques: [
      'Native Popover API: popover="auto" on the panel and popovertarget on the button give the top layer, light dismiss on outside click and Escape, and focus return to the invoker.',
      'CSS anchor positioning: anchor-name on the trigger, position-anchor and position-area (or anchor()) on the popover, and position-try-fallbacks to flip when the popover would overflow.',
      'JavaScript fallback: measure the trigger and container rectangles once on open, choose a side, flip when the preferred side lacks room, clamp the cross-axis position, and offset the arrow.',
      'ARIA: aria-expanded and aria-controls on the trigger; role="dialog" with a label on a popover that contains interactive content.',
      'Light dismiss through pointerdown on the surrounding container (this demonstration) or the native auto popover behaviour.',
    ],
    suggestedTiming: 'Open 120–180 ms, close slightly faster.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1) with a transform origin at the trigger.',
    performance: [
      'Measure once on open rather than on every scroll or pointer event.',
      'Only opacity and transform are animated.',
      'If the page scrolls or resizes while the popover is open, re-run the placement or close it.',
    ],
    accessibility: [
      'The trigger needs aria-expanded and aria-controls; the popover needs an accessible name (aria-labelledby or aria-label) when it contains interactive content.',
      'Move focus to the first control on open and return it to the trigger when the popover closes with Escape or a button inside it.',
      'Escape must close it; Tab out of the popover should close it as well, so focus never ends up behind an invisible panel.',
      'Do not use a popover for essential information that users must see — it is hidden by default.',
      'Targets and focus indicators follow the usual 24 × 24 px minimum.',
    ],
    compatibility: [
      'The Popover API and CSS anchor positioning are newer platform features. Feature-detect them (HTMLElement.prototype.hasOwnProperty("popover"), CSS.supports("anchor-name: --a")) and keep a JavaScript positioning fallback for the browsers you support.',
    ],
  },
  bestPractices: {
    whenToUse: ['Short, contextual content or controls tied to one trigger', 'Tasks that should not block the page', 'Toolbar-level forms such as share or filter'],
    whenNotToUse: [
      'Decisions that must interrupt the user (use a modal dialog)',
      'Plain text hints (use a tooltip) or action lists (use a menu)',
      'Long forms or multi-step flows (use a dialog, drawer or page)',
      'Essential information that should always be visible',
    ],
    recommendedBehavior: [
      'Open on click or keyboard, not on hover alone',
      'Keep the popover close to the trigger and make the arrow point at it',
      'Flip and shift instead of letting the popover be clipped',
      'Close on Escape and on outside click; return focus to the trigger on Escape',
    ],
    commonMistakes: [
      'Positioning the popover once with fixed offsets and not handling the window or container edge',
      'Rendering it inside an overflow: hidden parent so it is clipped (use the top layer or a portal)',
      'No Escape handling, or focus left on a hidden element after closing',
      'Global click listeners that are never removed',
      'Using hover alone to open something interactive',
    ],
    mobile: ['On narrow screens a popover with several controls is often better as a bottom sheet. Keep targets at least 44 px and make sure the popover cannot be covered by the on-screen keyboard.'],
    reducedMotion: 'With reduced motion the popover only fades in for 100 ms: no scale and no translation. Placement, focus and dismissal are unchanged.',
  },
  useCases: [
    { context: 'Document editors', example: 'A “Share” popover with link access options, as in this demonstration.' },
    { context: 'Data tables and dashboards', example: 'A filter popover anchored to a column header or toolbar button.' },
    { context: 'Collaboration tools', example: 'A comment box that opens above a button near the bottom of the screen.' },
  ],
  interpretationNote:
    'This demonstration positions the popover with JavaScript inside its own container and does not use the popover attribute, which would move it to the browser’s top layer outside the preview. In a product use the native Popover API with CSS anchor positioning where available.',
  references: [
    { title: 'Popover API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API', source: 'MDN' },
    { title: 'CSS anchor positioning', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning', source: 'MDN' },
    { title: 'Disclosure (Show/Hide) Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/', source: 'WAI-ARIA APG' },
    { title: 'Element.getBoundingClientRect()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function implementation(config: PopoverConfig): ImplementationExample[] {
  const { placement, gap, margin, arrow, flip, shift } = config
  const fallback = placement === 'bottom' || placement === 'top' ? 'flip-block' : 'flip-inline'
  const area = { bottom: 'bottom', top: 'top', right: 'right', left: 'left' }[placement]
  return [
    {
      id: 'native',
      label: 'Native Popover API + CSS',
      language: 'html',
      explanation:
        'The platform approach: the popover attribute provides the top layer, light dismiss, Escape and focus return; CSS anchor positioning places the panel and flips it when it does not fit. Feature-detect both and keep the JavaScript version as a fallback.',
      code: `<button id="share" popovertarget="share-panel">Share</button>

<div id="share-panel" popover role="dialog" aria-labelledby="share-title">
  <h3 id="share-title">Share document</h3>
  <fieldset>
    <legend>Link access</legend>
    <label><input type="radio" name="access" autofocus /> Restricted</label>
    <label><input type="radio" name="access" /> Anyone with the link</label>
  </fieldset>
  <button popovertarget="share-panel" popovertargetaction="hide">Done</button>
</div>

<style>
  #share { anchor-name: --share; }

  #share-panel {
    position-anchor: --share;
    position-area: ${area};
    position-try-fallbacks: ${flip ? fallback : 'none'};
    margin: ${gap}px;
    inset: auto;
    width: 272px;
    padding: 16px;
    border: 0;
    border-radius: 12px;
    background: var(--popover);
    box-shadow: var(--shadow-popover);
    opacity: 0;
    transform: scale(0.96);
    transition: opacity 160ms linear, transform 160ms cubic-bezier(0.22, 1, 0.36, 1), overlay 160ms allow-discrete, display 160ms allow-discrete;
  }
  #share-panel:popover-open { opacity: 1; transform: none; }
  @starting-style { #share-panel:popover-open { opacity: 0; transform: scale(0.96); } }

  @media (prefers-reduced-motion: reduce) { #share-panel { transform: none; } }
</style>`,
      notes: [
        'For the JavaScript fallback, set aria-expanded and aria-controls on the trigger yourself.',
        'Shifting along the edge needs fallbacks or script; CSS anchor positioning by itself flips between predefined positions.',
      ],
    },
    {
      id: 'react',
      label: 'React + TypeScript (measured placement)',
      language: 'tsx',
      explanation: `The fallback and the approach used in this demonstration: measure the trigger and container once on open, then ${flip ? 'flip' : 'keep the side'} and ${shift ? 'shift' : 'do not shift'} the popover and offset the arrow.`,
      code: `type Side = 'top' | 'bottom' | 'left' | 'right'
type Box = { left: number; top: number; width: number; height: number }
const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

export function place(trigger: Box, pop: { width: number; height: number }, bounds: { width: number; height: number }) {
  const gap = ${gap}, margin = ${margin}
  const space = {
    top: trigger.top - margin,
    bottom: bounds.height - margin - (trigger.top + trigger.height),
    left: trigger.left - margin,
    right: bounds.width - margin - (trigger.left + trigger.width),
  }
  let side = '${placement}' as Side
  const need = (s: Side) => (s === 'top' || s === 'bottom' ? pop.height : pop.width) + gap
  ${flip ? 'if (space[side] < need(side) && space[OPPOSITE[side]] > space[side]) side = OPPOSITE[side]' : '// flip disabled: the popover keeps the preferred side'}

  const vertical = side === 'top' || side === 'bottom'
  let left: number, top: number
  if (vertical) {
    top = side === 'bottom' ? trigger.top + trigger.height + gap : trigger.top - gap - pop.height
    left = trigger.left + trigger.width / 2 - pop.width / 2
    ${shift ? 'left = Math.min(Math.max(left, margin), bounds.width - margin - pop.width)' : '// shift disabled'}
  } else {
    left = side === 'right' ? trigger.left + trigger.width + gap : trigger.left - gap - pop.width
    top = trigger.top + trigger.height / 2 - pop.height / 2
    ${shift ? 'top = Math.min(Math.max(top, margin), bounds.height - margin - pop.height)' : '// shift disabled'}
  }
  // Arrow offset along the popover edge, kept away from the rounded corners.
  const arrow = vertical
    ? Math.min(Math.max(trigger.left + trigger.width / 2 - left, 16), pop.width - 16)
    : Math.min(Math.max(trigger.top + trigger.height / 2 - top, 16), pop.height - 16)
  return { left, top, side, arrow }
}

// In the component: measure with getBoundingClientRect() in a layout effect when it opens,
// focus the first control, close on Escape (return focus to the trigger) and on pointerdown
// outside ${arrow ? '(render the arrow as a rotated square at `arrow` px)' : '(no arrow)'}.`,
      notes: ['Run the placement in a layout effect so the popover never appears in a stale position.', 'Close or re-place the popover on scroll and resize.'],
    },
  ]
}

function prompt(config: PopoverConfig) {
  return `Implement an accessible, non-modal popover that is anchored to a trigger button ("Share" in a document toolbar and "Comment" near the bottom-right corner).

Semantics: the trigger is a <button> with aria-expanded and aria-controls pointing to the popover; the popover has role="dialog" and an accessible name (aria-labelledby its heading) because it contains controls (link-access radios and a Done button, or a comment textarea and a Post button).

Placement: prefer the ${config.placement} side of the trigger with a ${config.gap}px gap and a ${config.margin}px minimum margin from the container edge. ${config.flip ? 'When the preferred side lacks room, flip to the opposite side. ' : 'Do not flip. '}${config.shift ? 'Shift the popover along the edge so it stays inside the container. ' : 'Do not shift. '}${config.arrow ? 'Show a 10px arrow that keeps pointing at the trigger centre after the popover shifts. ' : 'No arrow. '}Measure once when opening (trigger and container rectangles), not on every frame. Prefer the native Popover API with CSS anchor positioning when available and feature-detect it.

Interaction: opening moves focus to the first control. Escape closes the popover and returns focus to the trigger. A pointerdown outside the popover and the trigger closes it (light dismiss) without stealing focus. Tabbing out of the popover closes it. Announce results (for example "Comment posted") through a polite live region.

Motion: fade and scale from 0.96 over 160 ms with transform-origin at the arrow, a few pixels of translation toward the trigger; with prefers-reduced-motion, fade only for 100 ms.

Expected result: the popover is always fully visible, clearly tied to its trigger, and fully operable from the keyboard.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<PopoverConfig>)
