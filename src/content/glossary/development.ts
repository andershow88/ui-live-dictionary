import type { GlossaryEntry } from './types'
import { mdn, motionDev, m3 } from './refs'

const c = 'development-techniques' as const

export const DEVELOPMENT_ENTRIES: GlossaryEntry[] = [
  {
    id: 'flip', term: 'FLIP', aliases: ['First Last Invert Play', 'first-last-invert-play'], category: c,
    short: 'A technique that animates layout changes by measuring first and last positions, inverting the difference with a transform and playing it back to zero.',
    detail:
      'FLIP stands for First, Last, Invert, Play. Record the element’s rectangle (First), apply the final layout and measure again (Last), apply a transform that makes the element look like it is still at the start (Invert), and then animate that transform to none (Play).\n\nThe expensive layout change happens once, instantly, while the animation only touches transform and opacity. Layout animation libraries automate exactly these steps.',
    example: 'A card in a grid is reordered: its new position is measured, it is translated back to its old spot, and the transform eases to zero.',
    demo: 'flip',
    relatedPatterns: ['shared-element-transition', 'list-item-removal', 'sliding-indicator'], relatedTerms: ['layout-animation', 'shared-element-transition', 'reflow', 'transform'],
    references: [mdn('Element.getBoundingClientRect()', 'Web/API/Element/getBoundingClientRect'), motionDev('Layout animations', 'react-layout-animations')],
  },
  {
    id: 'shared-element-transition', term: 'Shared Element Transition', aliases: ['shared element', 'hero transition', 'container transform'], category: c,
    short: 'A transition in which one element appears to travel and transform between two different views or states.',
    detail:
      'The same visual element exists in both the old and the new state, for example a thumbnail in a list and a large image in a detail view. Instead of cross-fading, the element moves and resizes between the two positions, which preserves context.\n\nIt can be implemented with FLIP, a layout-animation library, or the View Transitions API by giving both elements the same view-transition-name.',
    example: 'Tapping a photo in a grid expands that same photo into the full detail view.',
    demo: 'flip',
    relatedPatterns: ['shared-element-transition'], relatedTerms: ['flip', 'view-transitions-api', 'spatial-continuity', 'layout-animation'],
    references: [mdn('View Transition API', 'Web/API/View_Transition_API'), m3('Transition patterns', 'styles/motion/transitions/transition-patterns')],
  },
  {
    id: 'view-transitions-api', term: 'View Transitions API', aliases: ['view transitions', 'document.startViewTransition', 'view transition'], category: c,
    short: 'A browser API that animates between two DOM states by capturing snapshots of the old and new views.',
    detail:
      'Calling document.startViewTransition(update) captures the current page, runs the DOM update, captures the new state, and cross-fades the two by default. Pseudo-elements such as ::view-transition-old() and ::view-transition-new() can be styled and animated with CSS.\n\nElements with a view-transition-name are captured separately and can move or resize between states. Support varies across browsers and versions, so feature-detect and provide a non-animated fallback.',
    example: 'Switching the theme calls startViewTransition so a circular clip-path animation can reveal the new theme.',
    relatedPatterns: ['circular-theme-reveal', 'shared-element-transition'], relatedTerms: ['shared-element-transition', 'clipping-path', 'web-animations-api'],
    references: [mdn('View Transition API', 'Web/API/View_Transition_API'), mdn('startViewTransition()', 'Web/API/Document/startViewTransition')],
  },
  {
    id: 'web-animations-api', term: 'Web Animations API', aliases: ['WAAPI', 'element.animate'], category: c,
    short: 'A JavaScript API that creates and controls browser-native animations on elements.',
    detail:
      'element.animate(keyframes, options) returns an Animation object that can be played, paused, reversed, seeked and awaited through its finished promise. It uses the same engine as CSS animations, so transform and opacity animations can run on the compositor.\n\nIt suits cases where timing or values are only known at runtime, such as after measuring layout.',
    example: 'el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out", fill: "both" })',
    relatedPatterns: ['list-item-removal'], relatedTerms: ['css-transitions', 'css-keyframes', 'timeline', 'requestanimationframe'],
    references: [mdn('Web Animations API', 'Web/API/Web_Animations_API'), mdn('Element.animate()', 'Web/API/Element/animate')],
  },
  {
    id: 'css-transitions', term: 'CSS Transitions', aliases: ['css transition'], category: c,
    short: 'A CSS feature that animates a property between its old and new computed values when it changes.',
    detail:
      'You declare which properties to animate, and for how long, in the transition shorthand. When a class or state change alters one of those properties, the browser animates it automatically. Transitions are reversible and retarget from the current value.\n\nThey cannot loop and have only a start and end value. For multi-step motion, use keyframes.',
    example: '.btn { transition: transform 120ms ease-out } .btn:active { transform: scale(0.97) }',
    relatedPatterns: ['hover-feedback', 'dropdown-menu'], relatedTerms: ['transition', 'css-keyframes', 'easing', 'duration'],
    references: [mdn('Using CSS transitions', 'Web/CSS/CSS_transitions/Using_CSS_transitions'), mdn('transition', 'Web/CSS/transition')],
  },
  {
    id: 'css-keyframes', term: 'CSS Keyframes', aliases: ['@keyframes', 'css animation', 'css animations'], category: c,
    short: 'A CSS feature that defines multi-step animations with @keyframes and plays them with the animation property.',
    detail:
      'An @keyframes rule names a sequence of states; the animation property assigns it to an element with duration, easing, delay, iteration count, direction and fill mode. Animations can start on load and loop without any state change.\n\nUnlike transitions, keyframe animations are not driven by a change in value, and they do not automatically retarget when the element’s state changes mid-flight.',
    example: '@keyframes spin { to { rotate: 360deg } } .loader { animation: spin 900ms linear infinite }',
    demo: 'keyframes',
    relatedPatterns: ['confirmation-pulse'], relatedTerms: ['keyframe', 'css-transitions', 'web-animations-api'],
    references: [mdn('Using CSS animations', 'Web/CSS/CSS_animations/Using_CSS_animations'), mdn('@keyframes', 'Web/CSS/@keyframes')],
  },
  {
    id: 'requestanimationframe', term: 'RequestAnimationFrame', aliases: ['requestAnimationFrame', 'rAF'], category: c,
    short: 'A browser API that runs a callback just before the next repaint, in sync with the display refresh.',
    detail:
      'window.requestAnimationFrame(callback) schedules the callback once; to animate continuously it must call itself again. The callback receives a high-resolution timestamp, which should be used to compute progress instead of counting frames, so that the motion has the same speed on 60 Hz and 120 Hz displays.\n\nCallbacks are paused in background tabs, which saves power. Do not use setTimeout or setInterval for visual updates.',
    example: 'function tick(now) { update((now - start) / duration); if (running) requestAnimationFrame(tick) }',
    relatedPatterns: ['odometer', 'text-scramble'], relatedTerms: ['frames-per-second', 'frame-budget', 'web-animations-api'],
    references: [mdn('requestAnimationFrame()', 'Web/API/Window/requestAnimationFrame')],
  },
  {
    id: 'intersection-observer', term: 'Intersection Observer', aliases: ['IntersectionObserver'], category: c,
    short: 'A browser API that reports when an element enters or leaves the viewport or another container.',
    detail:
      'An IntersectionObserver calls back asynchronously with intersection ratios, so there is no need to read layout on each scroll event. It is the standard basis for scroll-triggered reveals, lazy loading and infinite lists.\n\nThresholds and rootMargin control when the callback fires and how early an element counts as visible.',
    example: 'A section gets a “visible” class the first time 20% of it enters the viewport, which starts its reveal animation.',
    relatedPatterns: ['scroll-reveal', 'sticky-navigation', 'back-to-top'], relatedTerms: ['lazy-loading', 'virtualization', 'layout-thrashing'],
    references: [mdn('Intersection Observer API', 'Web/API/Intersection_Observer_API')],
  },
  {
    id: 'resize-observer', term: 'Resize Observer', aliases: ['ResizeObserver'], category: c,
    short: 'A browser API that notifies you when the size of an element changes.',
    detail:
      'A ResizeObserver reports changes to an element’s content box (or border box), regardless of the cause: window resize, content changes or CSS. This makes responsive components possible without polling.\n\nWriting size-dependent styles inside the callback can cause loops; keep the callback light.',
    example: 'A tab bar measures its tabs with a ResizeObserver so the sliding indicator still lines up after the layout changes.',
    relatedPatterns: ['sliding-indicator', 'avatar-stack'], relatedTerms: ['intersection-observer', 'layout', 'layout-thrashing'],
    references: [mdn('ResizeObserver', 'Web/API/ResizeObserver')],
  },
  {
    id: 'pointer-events', term: 'Pointer Events', aliases: ['pointer event', 'pointerdown', 'pointermove'], category: c,
    short: 'A unified event model for mouse, pen and touch input (pointerdown, pointermove, pointerup and more).',
    detail:
      'Pointer events deliver the same event types for every input device and expose properties such as pointerType, pressure and coordinates. They replace separate mouse and touch handling in most interactive code.\n\nPair them with the touch-action CSS property to tell the browser which gestures you handle yourself, and with pointer capture to keep receiving events while dragging.',
    example: 'A drag handler listens to pointerdown, then pointermove and pointerup on the same element.',
    relatedPatterns: ['drag-lift', 'swipe-actions', 'pointer-spotlight', 'custom-cursor'], relatedTerms: ['pointer-capture', 'hit-testing', 'direct-manipulation'],
    references: [mdn('Pointer events', 'Web/API/Pointer_events'), mdn('touch-action', 'Web/CSS/touch-action')],
  },
  {
    id: 'pointer-capture', term: 'Pointer Capture', aliases: ['setPointerCapture'], category: c,
    short: 'Redirecting all events of a pointer to one element until it is released, even if the pointer leaves that element.',
    detail:
      'element.setPointerCapture(pointerId) makes the element the target of subsequent pointer events from that pointer. Dragging therefore keeps working when the pointer moves quickly outside the handle or the window.\n\nCapture is released on pointerup or pointercancel, or manually with releasePointerCapture.',
    example: 'A slider thumb calls setPointerCapture in pointerdown so the drag continues beyond the track.',
    relatedPatterns: ['drag-lift', 'swipe-actions'], relatedTerms: ['pointer-events', 'direct-manipulation', 'hit-testing'],
    references: [mdn('setPointerCapture()', 'Web/API/Element/setPointerCapture')],
  },
  {
    id: 'hit-testing', term: 'Hit Testing', aliases: ['hit test', 'hit target'], category: c,
    short: 'Determining which element lies under a given point and should therefore receive pointer input.',
    detail:
      'Browsers hit-test using the painted geometry: z-order, transforms, clipping and pointer-events all matter. An element with pointer-events: none is skipped, and a transformed element is hit where it appears, not where its layout box sits.\n\nThe result decides which element becomes the event target. document.elementFromPoint(x, y) exposes the same lookup.',
    example: 'A translucent overlay with pointer-events: none lets clicks pass through to the button underneath.',
    relatedPatterns: ['fitts-law', 'magnetic-button', 'pointer-spotlight'], relatedTerms: ['pointer-events', 'target-acquisition', 'depth'],
    references: [mdn('Document.elementFromPoint()', 'Web/API/Document/elementFromPoint'), mdn('pointer-events', 'Web/CSS/pointer-events')],
  },
  {
    id: 'layout-animation', term: 'Layout Animation', aliases: ['layout animations', 'animated layout'], category: c,
    short: 'Animating an element between two layout positions or sizes that were produced by a normal layout change.',
    detail:
      'Layout properties (position in flow, width, height) cannot be animated cheaply because every frame would trigger layout. Layout animation therefore lets the browser apply the final layout immediately and then animates the visual difference with transforms, typically using FLIP.\n\nLibraries such as Motion provide this through a layout prop; the View Transitions API offers a platform-level alternative.',
    example: 'When a list item is removed, the items below slide up to their new positions instead of jumping.',
    demo: 'flip',
    relatedPatterns: ['list-item-removal', 'sliding-indicator', 'avatar-stack'], relatedTerms: ['flip', 'reflow', 'shared-element-transition'],
    references: [motionDev('Layout animations', 'react-layout-animations')],
  },
  {
    id: 'svg-stroke-animation', term: 'SVG Stroke Animation', aliases: ['stroke-dashoffset', 'stroke-dasharray', 'line drawing', 'draw-on'], category: c,
    short: 'Animating the dash offset of an SVG stroke so that a line appears to draw itself.',
    detail:
      'Set stroke-dasharray to the full length of the path so that there is one dash and one gap, then animate stroke-dashoffset from that length to 0. The visible part of the dash grows along the path.\n\nWith pathLength="1" on the element the length is normalised, so values from 1 to 0 work for any path without measuring it.',
    example: '<path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" /> animated to stroke-dashoffset: 0 draws a checkmark.',
    demo: 'stroke',
    relatedPatterns: ['checkmark-draw'], relatedTerms: ['motion-path', 'interpolation', 'keyframe'],
    references: [mdn('stroke-dasharray', 'Web/SVG/Attribute/stroke-dasharray'), mdn('stroke-dashoffset', 'Web/SVG/Attribute/stroke-dashoffset')],
  },
  {
    id: 'cubic-bezier', term: 'Cubic Bézier', aliases: ['cubic bezier', 'cubic-bezier', 'bezier curve', 'bézier curve'], category: c,
    short: 'A curve defined by two control points, used in CSS to describe easing.',
    detail:
      'cubic-bezier(x1, y1, x2, y2) defines a curve from (0, 0) to (1, 1) with two control points. The x axis is time and the y axis is progress. The x values must stay within 0 to 1, but the y values may leave that range, which creates anticipation (below 0) or overshoot (above 1).\n\nThe named keywords such as ease-in-out are predefined Bézier curves.',
    example: 'cubic-bezier(0.34, 1.56, 0.64, 1) overshoots its target by a small amount before settling.',
    demo: 'bezier',
    relatedPatterns: ['dropdown-menu', 'toggle-squash'], relatedTerms: ['easing', 'overshoot', 'spring', 'interpolation'],
    references: [mdn('cubic-bezier()', 'Web/CSS/easing-function/cubic-bezier'), mdn('<easing-function>', 'Web/CSS/easing-function')],
  },
  {
    id: 'linear-interpolation', term: 'Linear Interpolation', aliases: ['lerp'], category: c,
    short: 'Computing a value between two endpoints proportionally: a + (b - a) × t.',
    detail:
      'Linear interpolation, often called lerp, moves from a to b at constant rate as t goes from 0 to 1. Every other easing is built by changing how t is derived from time before it is plugged into this formula.\n\nA second use is smoothing: moving a value a fraction of the way toward its target every frame (value += (target - value) × 0.15) creates an exponential ease that follows a moving target.',
    example: 'lerp(100, 200, 0.25) is 125; a cursor follower uses x += (mouseX - x) × 0.15 on every frame.',
    demo: 'lerp',
    relatedPatterns: ['custom-cursor', 'magnetic-button', 'odometer'], relatedTerms: ['interpolation', 'easing', 'tween'],
    references: [],
  },
  {
    id: 'inverse-kinematics', term: 'Inverse Kinematics', aliases: ['IK'], category: c,
    short: 'Computing the joint angles of a chain of linked segments so that its end reaches a desired position.',
    detail:
      'In forward kinematics you set each joint angle and derive where the end lands. Inverse kinematics works backwards: given the target for the end, solve for the angles. Common solvers include analytic solutions for two-segment chains and iterative methods such as FABRIK.\n\nIn UI it appears in physics-style or character interactions, such as a tentacle, rope or arm that follows the pointer. It is rare in everyday interfaces and mostly belongs in expressive, illustrative work.',
    example: 'A two-segment arm illustration rotates its shoulder and elbow so that the hand follows the cursor.',
    relatedPatterns: ['custom-cursor'], relatedTerms: ['linear-interpolation', 'rotation', 'secondary-motion'],
    references: [],
  },
]

