import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { OriginAwareMenuConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An origin-aware menu transition makes a menu or popover appear to grow out of the element that opened it. The entrance is a scale and fade whose transform-origin is placed at the trigger, and it changes when the menu is placed on a different side of the trigger.',
    howItWorks:
      'When the menu opens, the trigger and the available container are measured. The menu is placed below the trigger if it fits, otherwise above; it is start-aligned if it fits, otherwise end-aligned. Then transform-origin is derived from that final placement — the point on the menu’s near edge that is closest to the trigger’s centre — and the menu animates from a reduced scale and zero opacity to full size.',
    trigger: 'Activating a button, icon or other control that opens a menu or popover.',
    whyUseful:
      'A surface that appears from nowhere is easy to miss and leaves the user wondering where it came from. Growing from the trigger links cause and effect, which is especially helpful when several triggers in different places open similar menus.',
    userExperience:
      'The menu seems to unfold from the button. Menus opened near an edge unfold toward the free space, so the motion always looks physically plausible.',
    commonlyUsed: ['Toolbar “New” and “View” menus', 'Overflow (“…”) menus in lists and cards', 'Popovers, context menus and select panels', 'Command and emoji pickers anchored to a button'],
  },
  technical: {
    animationProperties: ['transform: scale()', 'transform-origin (set per placement, not animated)', 'opacity'],
    implementationTechniques: [
      'Measure the trigger with getBoundingClientRect() and the menu with offsetWidth/offsetHeight (unaffected by transforms)',
      'Collision handling: choose side (bottom/top) and alignment (start/end) from the free space, then clamp inside the container',
      'Derive transform-origin in pixels from the final placement, relative to the menu',
      'Keep the menu mounted but hidden, so the closed style exists and the entrance can run as a CSS transition',
      'Libraries such as Floating UI or Radix expose the resolved placement (for example a data-side attribute) which can be mapped to a CSS variable for transform-origin',
    ],
    suggestedTiming: 'Opening: 150–250 ms. Closing is usually faster (about 100–150 ms). Menus that appear on every click should lean short.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1). An overshooting curve is possible but can feel excessive on small menus.',
    performance: [
      'Only transform and opacity animate, which browsers can run without layout.',
      'Placement is calculated once when the menu opens, not per frame.',
      'transform-origin must be set before the transition starts; it is intentionally not in the transition list.',
    ],
    accessibility: [
      'The animation is decoration. The trigger needs aria-haspopup and aria-expanded; the menu needs role="menu" and proper keyboard handling (see the Dropdown Menu pattern).',
      'Never delay focus or interactivity until the animation ends.',
      'Keep it short and honour prefers-reduced-motion by showing the menu without scaling.',
    ],
  },
  bestPractices: {
    whenToUse: ['Menus and popovers that can open in several places or on several sides', 'Interfaces where the relation between trigger and surface should stay obvious'],
    whenNotToUse: ['Full-width or modal surfaces that are not anchored to one element — use a different entrance', 'Interfaces where menus open so often that any entrance animation becomes noise'],
    recommendedBehavior: ['Set the origin from the final placement, after any flipping', 'Use a modest start scale (0.9–0.97) for a subtle effect, lower for emphasis', 'Make closing faster than opening'],
    commonMistakes: ['Hard-coding transform-origin: top left even when the menu flips upward', 'Scaling from the centre, so the menu looks detached from the trigger', 'Computing the placement from the animated (scaled) rectangle instead of the final size', 'Animating width/height instead of transform'],
    mobile: ['On small screens consider a bottom sheet instead of an anchored menu. When a popover is kept, make sure it stays within the viewport and its items remain comfortably tappable.'],
    reducedMotion: 'With reduced motion, show the menu in place with only a short opacity change (or none); keep placement logic unchanged.',
  },
  useCases: [
    { context: 'File and document apps', example: 'A “New” menu in the toolbar and an overflow menu at the end of each row.' },
    { context: 'Dashboards', example: 'A card “…” menu that opens upward when the card sits at the bottom of the page.' },
    { context: 'Editors', example: 'A formatting popover that unfolds from the selected toolbar button.' },
  ],
  interpretationNote:
    '“Origin aware menu” is an informal name. It is interpreted as a menu whose entrance animation uses a transform-origin derived from the trigger and the resolved placement. The CSS property involved is transform-origin; the behaviour has no standard name, so the title describes it.',
  references: [
    { title: 'transform-origin', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/transform-origin', source: 'MDN' },
    { title: 'Element.getBoundingClientRect()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect', source: 'MDN' },
    { title: 'Menu Button Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/', source: 'WAI-ARIA APG' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function implementation(config: OriginAwareMenuConfig): ImplementationExample[] {
  const { duration, easing, startScale, originMode } = config
  const originLine =
    originMode === 'corner'
      ? "const originX = align === 'start' ? 0 : menu.offsetWidth          // corner facing the trigger"
      : 'const originX = clamp(triggerCenterX - left, 0, menu.offsetWidth) // point nearest the trigger centre'
  return [
    {
      id: 'typescript',
      label: 'TypeScript + CSS',
      language: 'ts',
      explanation:
        'Framework-free version. The menu stays in the DOM (hidden) so its size is known and the entrance can transition. Placement and origin are computed when it opens.',
      code: `const GAP = 6
const MARGIN = 10
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))

function openMenu(trigger: HTMLElement, menu: HTMLElement, container: HTMLElement) {
  const c = container.getBoundingClientRect()
  const t = trigger.getBoundingClientRect()
  const triggerTop = t.top - c.top
  const triggerLeft = t.left - c.left
  const triggerCenterX = triggerLeft + t.width / 2

  // 1. Side: below if it fits (or has more room), otherwise above.
  const spaceBelow = c.height - (triggerTop + t.height) - GAP - MARGIN
  const spaceAbove = triggerTop - GAP - MARGIN
  const side = spaceBelow >= menu.offsetHeight || spaceBelow >= spaceAbove ? 'bottom' : 'top'

  // 2. Alignment: start-aligned if it fits, otherwise end-aligned.
  const fitsStart = triggerLeft + menu.offsetWidth <= c.width - MARGIN
  const align = fitsStart ? 'start' : 'end'
  const left = clamp(
    align === 'start' ? triggerLeft : triggerLeft + t.width - menu.offsetWidth,
    MARGIN,
    c.width - menu.offsetWidth - MARGIN,
  )
  const top = clamp(
    side === 'bottom' ? triggerTop + t.height + GAP : triggerTop - GAP - menu.offsetHeight,
    MARGIN,
    c.height - menu.offsetHeight - MARGIN,
  )

  // 3. Origin from the final placement.
  ${originLine}
  const originY = side === 'bottom' ? 0 : menu.offsetHeight

  menu.style.left = left + 'px'
  menu.style.top = top + 'px'
  menu.style.transformOrigin = \`\${originX}px \${originY}px\`
  menu.getBoundingClientRect() // commit the closed style before changing state
  menu.dataset.state = 'open'
  trigger.setAttribute('aria-expanded', 'true')
}`,
      notes: ['Use position: absolute inside a positioned container (or the Popover API / a popover library for top-layer rendering). Close on Escape and outside clicks and restore focus to the trigger.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Closed and open states of the menu. transform-origin is written by script for each placement and is not transitioned.',
      code: `.menu {
  position: absolute;
  transform: scale(${startScale});
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    transform ${duration}ms ${easing},
    opacity ${Math.round(duration * 0.7)}ms linear,
    visibility 0s linear ${duration}ms; /* hide after the closing transition */
}
.menu[data-state='open'] {
  transform: scale(1);
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transition-delay: 0s, 0s, 0s;
}

@media (prefers-reduced-motion: reduce) {
  .menu { transform: none; transition: opacity 80ms linear, visibility 0s linear 80ms; }
}`,
    },
  ]
}

function prompt(config: OriginAwareMenuConfig) {
  return `Implement an origin-aware menu transition.

When a trigger opens a menu, the menu must appear to grow out of the trigger. Measure the trigger (getBoundingClientRect) and the menu (offsetWidth/offsetHeight), then place the menu inside its container: below the trigger if there is room (or more room than above), otherwise above; start-aligned with the trigger if it fits, otherwise end-aligned; clamp to a 10 px margin. After the placement is final, set transform-origin in pixels relative to the menu: ${config.originMode === 'trigger' ? "x = the trigger's centre (clamped to the menu width), y = the menu edge that faces the trigger" : 'the menu corner that faces the trigger'}. Never hard-code the origin; it must change when the menu flips.

Animation: keep the menu mounted but hidden so the closed state is known. Transition transform from scale(${config.startScale}) to scale(1) over ${config.duration} ms with ${config.easing}, and opacity from 0 to 1 over ${Math.round(config.duration * 0.7)} ms. Closing reverses the transition (hide with visibility after it ends). Animate only transform and opacity. Commit the closed style (a forced layout read) before switching to the open state.

Accessibility: trigger with aria-haspopup="menu" and aria-expanded; menu with role="menu" and role="menuitem" children; Escape and outside click close the menu and return focus to the trigger; arrow keys move between items. The menu must be interactive immediately, not after the animation. With prefers-reduced-motion, skip the scale and use at most a short fade.

Result: menus opened from different corners visibly unfold from their own trigger, and the origin stays correct when the placement flips.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<OriginAwareMenuConfig>)
