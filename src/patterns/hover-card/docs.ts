import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { HoverCardConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A hover card is a floating preview of what a link points to: a profile behind an @mention, a repository behind a name, a page behind a URL. Unlike a tooltip it can hold structured content (an avatar, a bio, counts, a button); unlike a popover it opens on hover or focus rather than on a click.',
    howItWorks:
      'When the pointer rests on a trigger for the open delay, one shared card is positioned below (or above) it. Moving the pointer away starts a close delay, and a transparent bridge between trigger and card counts as part of the card, so the pointer can travel into it without the card closing. Entering the card cancels the close; leaving it starts the close again. Passing over a name without resting does nothing, because the open timer is cancelled on leave. Keyboard focus on the link opens the card immediately, Tab moves into its controls, and Escape dismisses it.',
    trigger: 'Pointer resting on a link or avatar, or keyboard focus on the link.',
    whyUseful:
      'It offers context at the moment a reader wonders “who is this?”, without a page change or a click, and without permanent clutter.',
    userExperience:
      'Rest on a name and a card appears with a short bio and a Follow button. Move into it and it stays; move away and it goes. Sweeping across a paragraph of names stays calm.',
    commonlyUsed: ['User mentions and avatars in comments, chat and issue trackers', 'Repository, issue or document link previews', 'Citation or reference previews', 'Product and place previews in lists'],
  },
  technical: {
    animationProperties: ['opacity (about 100–150 ms)', 'transform: translate() for positioning', 'visibility (switched after the closing fade)'],
    implementationTechniques: [
      'One shared card positioned from the active trigger’s rectangle; it flips above the trigger when there is no room below and is clamped to the container’s horizontal edges.',
      'An open-delay timer started on pointer enter and cancelled on pointer leave, so a passing pointer opens nothing.',
      'A close-delay timer started on leave of the trigger or the card and cancelled on entering either.',
      'A hover bridge: transparent padding between trigger and card that is part of the card’s hit area.',
      'Focus handling: focus on a link opens the card immediately, Tab from the link moves to the card’s first control, blur schedules the close, and Escape closes it.',
      'Timers that run on the demonstration’s clock so playback speed and pause apply.',
    ],
    suggestedTiming: 'Open delay about 300–700 ms, close delay about 150–300 ms, fade 100–150 ms.',
    suggestedEasing: 'A short linear fade; no large movement, because the card should not distract from the text.',
    performance: [
      'One card element is reused for every trigger, so the DOM stays small however many mentions exist.',
      'Only opacity and transform change; position is measured once per opening.',
      'Fetch or render the preview’s content lazily, ideally started when the open timer starts.',
    ],
    accessibility: [
      'WCAG 1.4.13 Content on Hover or Focus: the card must be dismissible (Escape), hoverable (the pointer can move onto it) and persistent (it stays until dismissed or no longer relevant).',
      'Never hide essential information only in the card: the name and context are visible in the page, and the card adds detail.',
      'The trigger is a real link (an anchor with href) so it is focusable and announced as a link; the card opens on keyboard focus too.',
      'The card is reachable by keyboard (Tab from the link moves into its controls) and its controls have visible focus indicators and accessible names.',
      'Touch devices have no hover: the link must still lead somewhere useful, such as the full profile.',
      'Announce results of actions inside the card (for example “Following Priya Nair”) through a polite live region.',
    ],
    compatibility: ['Pointer Events are widely implemented. In production use setTimeout for the delays, or a headless component such as the Radix UI hover card, which implements the same delays and dismissal.'],
  },
  bestPractices: {
    whenToUse: ['Supplementary context for links, mentions and avatars', 'Content that is nice to have but not required to continue', 'Desktop interfaces with a precise pointer'],
    whenNotToUse: [
      'Essential information or primary actions (put them on the page)',
      'Touch-first products, where hover is not available',
      'Plain labels (use a tooltip)',
      'Content that must be reachable only by click (use a popover)',
    ],
    recommendedBehavior: [
      'Use an open delay of a few hundred milliseconds so passing pointers open nothing',
      'Use a close delay and a hover bridge so the pointer can reach the card',
      'Open on keyboard focus and close on Escape',
      'Keep the card’s content short; link to the full page',
      'Keep the trigger a normal link with a real destination',
    ],
    commonMistakes: [
      'Opening instantly on enter and closing instantly on leave, so cards flicker while the pointer moves across a line of names',
      'A gap between trigger and card that closes the card before the pointer arrives',
      'Hover-only cards that keyboard users cannot open',
      'Cards that cover the trigger or the text being read',
      'Putting the only copy of important information in the card',
    ],
    mobile: ['Do not depend on hover. Tapping the link should navigate to the full content (or open a sheet), and the card can simply not appear on touch devices.'],
    reducedMotion: 'With reduced motion the card only fades for 100 ms. Delays, the bridge, focus behaviour and Escape handling are unchanged; there is no movement to remove.',
  },
  useCases: [
    { context: 'Comment threads', example: 'A profile card with bio, counts and a Follow button for @mentions and avatars, as in this demonstration.' },
    { context: 'Issue trackers', example: 'A preview of a linked issue (title, status, assignee) inside a description.' },
    { context: 'Documentation and articles', example: 'A summary of a cited reference or linked page.' },
  ],
  references: [
    { title: 'Hover Card', url: 'https://www.radix-ui.com/primitives/docs/components/hover-card', source: 'Radix UI' },
    { title: 'Understanding Success Criterion 1.4.13: Content on Hover or Focus', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html', source: 'W3C' },
    { title: 'Tooltip Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/', source: 'WAI-ARIA APG' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: ':focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible', source: 'MDN' },
  ],
}

function implementation(config: HoverCardConfig): ImplementationExample[] {
  const { openDelay, closeDelay, bridge } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A hover card hook for a list of triggers sharing one card. The open timer is cancelled when the pointer leaves, the close timer when it enters the trigger or the card. Positioning is omitted for brevity (measure the trigger with getBoundingClientRect and place the card below it).',
      code: `import { useRef, useState } from 'react'

const OPEN_DELAY = ${openDelay}
const CLOSE_DELAY = ${closeDelay}

export function useHoverCard<T>() {
  const [active, setActive] = useState<{ item: T; anchor: HTMLElement } | null>(null)
  const open = useRef<number | undefined>(undefined)
  const close = useRef<number | undefined>(undefined)
  const suppressed = useRef<HTMLElement | null>(null)

  const show = (item: T, anchor: HTMLElement) => {
    clearTimeout(open.current); clearTimeout(close.current)
    if (suppressed.current === anchor) return
    setActive({ item, anchor })
  }
  const hide = () => { clearTimeout(open.current); clearTimeout(close.current); setActive(null) }
  const scheduleClose = () => { clearTimeout(close.current); close.current = window.setTimeout(hide, CLOSE_DELAY) }

  return {
    active,
    triggerProps: (item: T) => ({
      onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
        clearTimeout(close.current)
        const anchor = event.currentTarget
        if (active?.anchor === anchor) return
        clearTimeout(open.current)
        open.current = window.setTimeout(() => show(item, anchor), OPEN_DELAY)
      },
      onPointerLeave: () => { clearTimeout(open.current); if (active) scheduleClose() },
      onFocus: (event: React.FocusEvent<HTMLElement>) => show(item, event.currentTarget),   // keyboard: no delay
      onBlur: scheduleClose,
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.key === 'Escape' && active) { suppressed.current = event.currentTarget; hide() }
      },
    }),
    cardProps: {
      onPointerEnter: () => clearTimeout(close.current),
      onPointerLeave: scheduleClose,
      onKeyDown: (event: React.KeyboardEvent) => { if (event.key === 'Escape') hide() },
    },
  }
}

// <a href="/people/priyan" {...triggerProps(priya)}>@priyan</a>
// {active && (
//   <div className="hover-card" {...cardProps} role="group" aria-labelledby="card-name">
//     <div className="bridge">…profile…</div>
//   </div>
// )}`,
      notes: [
        'Clear suppressed.current when the pointer leaves the trigger or focus moves away.',
        'Let Tab from the trigger move focus into the card (focus its first control) and Tab from the card’s last control continue after the trigger.',
        'For production consider the Radix UI HoverCard, which provides these delays, dismissal and positioning.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: `The card, its fade and ${bridge ? 'the hover bridge' : 'a plain gap (no bridge; only the close delay helps the pointer cross)'}.`,
      code: `.hover-card {
  position: absolute; top: 0; left: 0; z-index: 30; width: 292px;
  /* transform: translate(x, y) is set from the trigger rectangle */
  opacity: 0; visibility: hidden; pointer-events: none;
  transition: opacity 140ms linear, visibility 0s linear 140ms;
}
.hover-card[data-state='open'] { opacity: 1; visibility: visible; transition-delay: 0s; }

/* The padding between trigger and card is part of the card: the pointer never leaves it. */
.hover-card > .bridge { padding-top: 8px; pointer-events: ${bridge ? 'auto' : 'none'}; }
.hover-card .surface {
  padding: 16px; border-radius: 12px; pointer-events: auto;
  background: var(--popover); box-shadow: var(--shadow-popover);
}

@media (prefers-reduced-motion: reduce) {
  .hover-card { transition-duration: 100ms; }
}`,
    },
  ]
}

function prompt(config: HoverCardConfig) {
  return `Implement an accessible hover card for user mentions in a comment thread ("Onboarding v2 · Design review" with three comments).

Triggers: the author names and the @mentions are real links (anchors with href; clicks are prevented in the demo), and the avatars are pointer-only triggers that duplicate the name link. One shared card element is reused for all of them.

Pointer behaviour: resting on a trigger for ${config.openDelay} ms opens the card below it (flip above when there is no room, clamp inside the container). Leaving the trigger before the delay opens nothing. Leaving the trigger or the card starts a ${config.closeDelay} ms close delay that is cancelled on entering either. ${config.bridge ? 'A transparent 8 px bridge between trigger and card belongs to the card, so the pointer can travel into it.' : 'There is no bridge: only the close delay lets the pointer cross the gap.'} The card shows an initial avatar, name, @handle, a bio, followers and following counts, role and place, and a Follow / Following button that updates the follower count and announces the result through a polite live region.

Keyboard: focus on a link opens the card immediately; Tab from the link moves into the card's Follow button, and Tab from there continues to the next link; Escape closes the card (returning focus to the link when focus was inside) and it stays closed until the pointer or focus leaves and re-enters. WCAG 1.4.13: the card is dismissible, hoverable and persistent. Never put essential information only in the card.

Motion: fade for 140 ms (100 ms with prefers-reduced-motion); no movement beyond positioning.

Expected result: no flicker while the pointer sweeps over names, a card that can always be reached, and the same preview for keyboard users.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<HoverCardConfig>)
