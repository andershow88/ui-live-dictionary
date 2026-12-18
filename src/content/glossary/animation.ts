import type { GlossaryEntry } from './types'
import { mdn, motionDev, hig, m3, wcag } from './refs'

const c = 'animation-fundamentals' as const

export const ANIMATION_ENTRIES: GlossaryEntry[] = [
  {
    id: 'animation', term: 'Animation', aliases: [], category: c,
    short: 'A change of visual properties over time that the viewer perceives as continuous motion.',
    detail:
      'An animation is any sequence of intermediate states between a start and an end state. On the web it is produced either declaratively (CSS transitions and keyframes), through the Web Animations API, or imperatively by updating values on every frame.\n\nGood UI animation has a job: it explains where something came from, confirms an action, or directs attention. Motion that carries no information tends to slow people down, and some users need it reduced or removed entirely.',
    example: 'A toast slides up 12 px while fading in over 180 ms, so the eye notices it appear instead of seeing a sudden pop.',
    demo: 'keyframes',
    relatedPatterns: ['toast-stack', 'checkmark-draw'], relatedTerms: ['transition', 'keyframe', 'duration', 'easing'],
    references: [mdn('Using CSS animations', 'Web/CSS/CSS_animations/Using_CSS_animations'), mdn('Web Animations API', 'Web/API/Web_Animations_API'), wcag('Animation from Interactions', 'animation-from-interactions')],
  },
  {
    id: 'transition', term: 'Transition', aliases: [], category: c,
    short: 'A change from one UI state to another, usually animated between two known values.',
    detail:
      'A transition connects a start and an end state: a menu closes, a route changes, a button goes from idle to pressed. The word covers both the concept (state change) and the CSS mechanism (the transition property), which animates a property when its computed value changes.\n\nTransitions need no keyframes because the browser interpolates between the old and the new value. They are reversible by nature: if the state flips mid-way, the property turns back from its current value.',
    example: 'transition: background-color 120ms ease-out makes a button fade to its hover colour instead of switching instantly.',
    demo: 'easing',
    relatedPatterns: ['hover-feedback', 'dropdown-menu'], relatedTerms: ['css-transitions', 'duration', 'easing', 'animation'],
    references: [mdn('Using CSS transitions', 'Web/CSS/CSS_transitions/Using_CSS_transitions'), m3('Motion overview', 'styles/motion/overview')],
  },
  {
    id: 'microinteraction', term: 'Microinteraction', aliases: ['microinteractions', 'micro-interaction', 'micro-interactions'], category: c,
    short: 'A small, single-purpose moment of feedback tied to one user action or system event.',
    detail:
      'A microinteraction is a contained moment: toggling a switch, liking a post, pulling to refresh. It typically has a trigger, a rule that decides what happens, feedback, and loops or modes that govern repetition.\n\nThe value of a microinteraction lies in clarity and feel, not decoration. It should be quick, unobtrusive and consistent with the rest of the interface.',
    example: 'A heart icon that fills with colour and pulses once when you like a post confirms the action without any text.',
    relatedPatterns: ['liquid-heart', 'toggle-squash', 'confirmation-pulse', 'hover-feedback'], relatedTerms: ['feedback', 'affordance', 'secondary-motion'],
    references: [hig('Motion', 'motion')],
  },
  {
    id: 'keyframe', term: 'Keyframe', aliases: ['keyframes'], category: c,
    short: 'A defined state at a specific point in an animation; the frames in between are computed.',
    detail:
      'Keyframes mark the moments of an animation where values are explicitly stated, such as 0%, 40% and 100%. The browser interpolates between consecutive keyframes using the easing in effect.\n\nIn CSS they are declared with @keyframes and attached with the animation property; the Web Animations API accepts an array of keyframe objects. More keyframes give finer control but are harder to maintain, so use only as many as the motion needs.',
    example: '@keyframes pop { 0% { scale: 1 } 40% { scale: 1.15 } 100% { scale: 1 } } makes an element swell and settle.',
    demo: 'keyframes',
    relatedPatterns: ['confirmation-pulse', 'checkmark-draw'], relatedTerms: ['css-keyframes', 'timeline', 'interpolation', 'tween'],
    references: [mdn('@keyframes', 'Web/CSS/@keyframes'), mdn('Keyframe formats (WAAPI)', 'Web/API/Web_Animations_API/Keyframe_Formats')],
  },
  {
    id: 'timeline', term: 'Timeline', aliases: [], category: c,
    short: 'The time axis on which animations are arranged, defining when each one starts, runs and ends.',
    detail:
      'A timeline places several animations relative to one another: which starts first, which overlaps, which waits. Every animation has a start offset (delay), a length (duration) and an end.\n\nBy default web animations follow the document timeline, which advances with real time. Scroll-driven animations replace it with a timeline whose progress comes from scroll position instead.',
    example: 'A card enters over 300 ms; its title starts at 80 ms and its button at 160 ms, all on one shared timeline.',
    demo: 'timeline',
    relatedPatterns: ['staged-focus', 'scroll-reveal'], relatedTerms: ['sequencing', 'choreography', 'delay', 'duration'],
    references: [mdn('AnimationTimeline', 'Web/API/AnimationTimeline'), mdn('Scroll-driven animation timelines', 'Web/CSS/CSS_scroll-driven_animations')],
  },
  {
    id: 'duration', term: 'Duration', aliases: [], category: c,
    short: 'How long an animation takes from start to finish.',
    detail:
      'Duration is a main factor in how motion feels. Very short animations (under roughly 100 ms) read as instant feedback; longer ones suit larger movements. The appropriate length depends on distance, size of the element and the importance of the change.\n\nEntering elements can be slightly slower than exiting ones, because leaving elements should get out of the way. Keep durations consistent by defining them as tokens.',
    example: 'A tooltip fades in over 120 ms, whereas a full-screen panel slides in over 280 ms.',
    demo: 'timeline',
    relatedPatterns: ['dropdown-menu', 'doherty-threshold'], relatedTerms: ['delay', 'easing', 'timeline'],
    references: [mdn('animation-duration', 'Web/CSS/animation-duration'), m3('Easing and duration', 'styles/motion/easing-and-duration/tokens-specs')],
  },
  {
    id: 'delay', term: 'Delay', aliases: [], category: c,
    short: 'The time an animation waits after being triggered before it starts.',
    detail:
      'A delay offsets the start of an animation relative to its trigger. It is used to order a sequence, to give a hover intent time to settle, or to avoid flicker for fast operations.\n\nDelays that are too long make an interface feel unresponsive. Prefer delaying secondary elements, not the response to the user’s own action.',
    example: 'A tooltip appears after a 450 ms hover delay so that it does not flash while the pointer merely passes over.',
    demo: 'timeline',
    relatedPatterns: ['staged-focus'], relatedTerms: ['duration', 'stagger', 'sequencing'],
    references: [mdn('animation-delay', 'Web/CSS/animation-delay'), mdn('transition-delay', 'Web/CSS/transition-delay')],
  },
  {
    id: 'easing', term: 'Easing', aliases: ['ease', 'timing function', 'easing function', 'easing curve'], category: c,
    short: 'A function that shapes how an animation’s speed changes over its duration.',
    detail:
      'Easing maps the elapsed fraction of time to the fraction of progress. A linear curve keeps constant speed; ease-out starts fast and decelerates, which suits elements entering the screen; ease-in starts slowly and suits exits; ease-in-out suits movement between two on-screen points.\n\nEasing is usually specified as a keyword, a cubic Bézier curve, a steps() function, or the CSS linear() function for custom curves such as approximated springs.',
    example: 'transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1) gives a quick start and a long, gentle landing.',
    demo: 'easing',
    relatedPatterns: ['dropdown-menu', 'hover-feedback'], relatedTerms: ['cubic-bezier', 'spring', 'interpolation', 'duration'],
    references: [mdn('<easing-function>', 'Web/CSS/easing-function'), m3('Easing and duration', 'styles/motion/easing-and-duration/tokens-specs')],
  },
  {
    id: 'interpolation', term: 'Interpolation', aliases: ['interpolate', 'interpolated'], category: c,
    short: 'Computing the intermediate values between a start value and an end value.',
    detail:
      'Interpolation produces the in-between values of an animated property. Numbers, lengths, colours and transforms each have their own interpolation rules; the simplest is linear interpolation, and easing changes how the progress value is distributed over time.\n\nNot every property can be interpolated: discrete values such as display only flip at a point in time unless the browser provides a defined behaviour.',
    example: 'Animating from width 100px to 200px at 25% progress yields 125px.',
    demo: 'lerp',
    relatedPatterns: ['odometer'], relatedTerms: ['linear-interpolation', 'tween', 'easing', 'keyframe'],
    references: [mdn('Animatable CSS properties', 'Web/CSS/CSS_animated_properties')],
  },
  {
    id: 'stagger', term: 'Stagger', aliases: ['staggering', 'staggered'], category: c,
    short: 'Starting the animations of a group of elements one after another with a small, consistent offset.',
    detail:
      'Staggering creates a cascade: each item begins slightly after the previous one. It helps the eye follow a group and makes lists feel assembled rather than dropped in.\n\nKeep the offset small (tens of milliseconds) and cap the total, since a long list with a fixed per-item delay becomes slow. A common technique is to compute the delay from the item index.',
    example: 'Six list rows each fade up with animation-delay: calc(var(--i) * 40ms).',
    demo: 'stagger',
    relatedPatterns: ['scroll-reveal', 'avatar-stack'], relatedTerms: ['delay', 'sequencing', 'choreography'],
    references: [motionDev('stagger', 'stagger')],
  },
  {
    id: 'tween', term: 'Tween', aliases: ['tweening', 'tweened'], category: c,
    short: 'A time-based animation that interpolates a value from a start to an end over a fixed duration.',
    detail:
      'The word comes from “in-betweening”. A tween has a defined start, end, duration and easing, so its path is fully determined in advance. This contrasts with a spring, which is driven by physical parameters and has no fixed duration.\n\nTweens are predictable and easy to synchronise; springs are better at preserving velocity when an animation is interrupted.',
    example: 'Animating an opacity from 0 to 1 over 200 ms with ease-out is a tween.',
    relatedPatterns: ['odometer'], relatedTerms: ['spring', 'interpolation', 'easing'],
    references: [motionDev('Transitions', 'react-transitions')],
  },
  {
    id: 'spring', term: 'Spring', aliases: ['spring animation', 'spring physics'], category: c,
    short: 'A physics-based animation driven by stiffness and damping instead of a fixed duration and curve.',
    detail:
      'A spring simulates a mass attached to a spring: the value is pulled toward the target with a force proportional to the distance, while damping removes energy. Depending on the parameters the motion settles smoothly, overshoots and oscillates, or crawls in.\n\nBecause the motion is computed from physical state, interrupting a spring keeps the current velocity, which makes gestures and reversals feel natural. Springs are specified by stiffness, damping and mass, or by a duration and bounce.',
    example: 'Releasing a dragged card makes it snap back with a spring of stiffness 300 and damping 25.',
    demo: 'spring',
    relatedPatterns: ['toggle-squash', 'rubber-band-overscroll', 'drag-lift'], relatedTerms: ['stiffness', 'damping', 'overshoot', 'tween'],
    references: [motionDev('Spring', 'spring'), hig('Motion', 'motion')],
  },
  {
    id: 'damping', term: 'Damping', aliases: ['damping ratio'], category: c,
    short: 'The resistance in a spring system that removes energy and limits oscillation.',
    detail:
      'Low damping lets a spring overshoot and oscillate several times. At critical damping it returns to rest as fast as possible without overshoot, and above that it becomes sluggish.\n\nThe damping ratio compares actual damping with the critical value: below 1 is underdamped (bouncy), 1 is critically damped, above 1 is overdamped.',
    example: 'Raising damping from 10 to 30 turns a wobbling panel into one that lands cleanly.',
    demo: 'spring',
    relatedPatterns: ['toggle-squash', 'rubber-band-overscroll'], relatedTerms: ['spring', 'stiffness', 'overshoot'],
    references: [motionDev('Spring', 'spring')],
  },
  {
    id: 'stiffness', term: 'Stiffness', aliases: [], category: c,
    short: 'How strongly a spring pulls its value toward the target; higher stiffness means faster, snappier motion.',
    detail:
      'Stiffness is the spring constant. A high value accelerates the value quickly toward the target and produces a short, energetic animation; a low value yields slow, floaty motion.\n\nStiffness and damping interact: a stiff spring with little damping oscillates quickly, so they are tuned together.',
    example: 'Stiffness 400 feels crisp for a switch; stiffness 120 feels relaxed for a large panel.',
    demo: 'spring',
    relatedPatterns: ['toggle-squash', 'magnetic-button'], relatedTerms: ['spring', 'damping', 'overshoot'],
    references: [motionDev('Spring', 'spring')],
  },
  {
    id: 'inertia', term: 'Inertia', aliases: [], category: c,
    short: 'The tendency of a moving element to keep moving after the input has ended, gradually slowing down.',
    detail:
      'Inertial motion continues from the velocity at the moment of release and decelerates with friction. It is what makes flicking a list or throwing a card feel physical.\n\nThe animation has no fixed target: it is defined by initial velocity and a decay rate, and typically ends where friction brings it to rest or at a boundary.',
    example: 'Flicking a carousel makes it glide and slow to a stop after you lift your finger.',
    demo: 'inertia',
    relatedPatterns: ['rubber-band-overscroll', 'velocity-tilt', 'swipe-actions'], relatedTerms: ['momentum', 'spring', 'direct-manipulation'],
    references: [motionDev('Transitions', 'react-transitions')],
  },
  {
    id: 'momentum', term: 'Momentum', aliases: ['momentum scrolling'], category: c,
    short: 'Motion that carries on in proportion to speed after a gesture ends, such as scrolling that coasts to a stop.',
    detail:
      'Momentum describes how the velocity of a gesture is preserved and then decays. Touch scrolling on most platforms is momentum-based: the content keeps moving after you lift your finger.\n\nIn practice, momentum and inertia refer to the same behaviour; momentum is more common for scrolling, inertia for general object movement.',
    example: 'A fast swipe through a long list scrolls far beyond the finger’s travel distance.',
    demo: 'inertia',
    relatedPatterns: ['smooth-scrolling', 'rubber-band-overscroll'], relatedTerms: ['inertia', 'spring'],
    references: [],
  },
  {
    id: 'overshoot', term: 'Overshoot', aliases: [], category: c,
    short: 'Motion that passes its target value before settling back, giving a lively, elastic feel.',
    detail:
      'Overshoot occurs naturally in underdamped springs and can be reproduced with easing curves that exceed 1, such as a cubic Bézier whose second control point has y > 1.\n\nUse it sparingly and in small amounts. Large overshoot on layout-affecting properties can cause content to jump out of bounds.',
    example: 'A modal scales to 1.04 before settling at 1, which adds energy without changing the final layout.',
    demo: 'spring',
    relatedPatterns: ['toggle-squash', 'toast-stack'], relatedTerms: ['spring', 'damping', 'follow-through', 'anticipation'],
    references: [],
  },
  {
    id: 'anticipation', term: 'Anticipation', aliases: [], category: c,
    short: 'A small preparatory movement in the opposite direction that precedes the main action.',
    detail:
      'One of the twelve principles of animation. Before a button flies away, it dips slightly; before a jump, a character crouches. The preparation tells the viewer what is about to happen.\n\nIn interfaces anticipation is subtle: a few pixels or a brief scale-down is enough, and it must not delay the response noticeably.',
    example: 'A pressed button scales to 0.96 before releasing into its result.',
    relatedPatterns: ['press-and-hold', 'magnetic-button'], relatedTerms: ['follow-through', 'squash-and-stretch', 'overshoot'],
    references: [],
  },
  {
    id: 'follow-through', term: 'Follow-Through', aliases: ['follow through', 'follow-through and overlapping action'], category: c,
    short: 'Parts of an object continue moving, then settle, after the main body has stopped.',
    detail:
      'Another of the twelve principles. When the main motion ends, trailing parts keep going briefly and then ease to rest, which implies mass and softness.\n\nIn UI it appears as small settling motions: a card that overshoots slightly after a drop, or a label that lags behind its container by a few milliseconds.',
    example: 'After a toast arrives, its icon continues a short rotation and settles 80 ms later.',
    relatedPatterns: ['toast-stack', 'toggle-squash'], relatedTerms: ['overshoot', 'secondary-motion', 'anticipation'],
    references: [],
  },
  {
    id: 'squash-and-stretch', term: 'Squash and Stretch', aliases: ['squash & stretch', 'squash-and-stretch', 'squash'], category: c,
    short: 'Deforming an element along the motion axis to suggest weight and flexibility while preserving apparent volume.',
    detail:
      'An object stretches along its direction of travel when moving fast and squashes on impact. The volume stays roughly constant: if it gets wider, it gets shorter.\n\nIn interfaces a light version (scaleX and scaleY changing in opposite directions by a few percent) gives toggles and buttons a tactile, elastic character.',
    example: 'A toggle thumb stretches horizontally as it travels and squashes slightly as it lands.',
    demo: 'squash',
    relatedPatterns: ['toggle-squash'], relatedTerms: ['overshoot', 'anticipation', 'scale', 'spring'],
    references: [],
  },
  {
    id: 'secondary-motion', term: 'Secondary Motion', aliases: ['secondary action'], category: c,
    short: 'A supporting movement that reinforces the main motion without competing with it.',
    detail:
      'Secondary motion is additional movement triggered by the primary one: a shadow that grows as a card lifts, an icon that rotates while a panel opens.\n\nIt adds richness only if it stays subordinate. If the secondary element draws more attention than the main action, remove it.',
    example: 'While a card is dragged, its shadow deepens and a faint tilt follows the pointer.',
    relatedPatterns: ['drag-lift', 'tilt-card'], relatedTerms: ['follow-through', 'choreography', 'elevation'],
    references: [],
  },
  {
    id: 'choreography', term: 'Choreography', aliases: ['motion choreography'], category: c,
    short: 'The coordinated design of how several elements move in relation to one another.',
    detail:
      'Choreography decides the order, timing, direction and relationships of all moving parts in a transition so that they read as one coherent gesture instead of unrelated effects.\n\nIt builds on sequencing and stagger, and ties to shared hierarchy: primary elements move first or most, supporting elements follow.',
    example: 'When a card expands to a detail view, the image grows first, the title follows, and the body text fades in last.',
    demo: 'timeline',
    relatedPatterns: ['staged-focus', 'shared-element-transition', 'avatar-stack'], relatedTerms: ['sequencing', 'stagger', 'timeline'],
    references: [m3('Motion overview', 'styles/motion/overview')],
  },
  {
    id: 'sequencing', term: 'Sequencing', aliases: ['sequence'], category: c,
    short: 'Arranging animations so that they run one after another or in a defined overlap.',
    detail:
      'Sequencing sets the order of steps: A, then B, then C. Chained steps can be fully serial, overlapping, or begin relative to a milestone in another animation.\n\nSequences should stay short enough that the user is not waiting; overlap steps wherever the narrative allows it.',
    example: 'An upload button shrinks into a ring, the ring fills, and a checkmark then draws in.',
    demo: 'timeline',
    relatedPatterns: ['button-to-progress', 'staged-focus', 'checkmark-draw'], relatedTerms: ['choreography', 'timeline', 'delay', 'stagger'],
    references: [],
  },
  {
    id: 'motion-path', term: 'Motion Path', aliases: ['offset-path'], category: c,
    short: 'A defined curve along which an element travels while animating.',
    detail:
      'Instead of moving in a straight line, an element follows a path, often a curve described as SVG path data. In CSS this is offset-path, with offset-distance driving the progress; in SVG or JavaScript the position can be sampled along the path length.\n\nArc-shaped movement tends to feel more natural than straight lines for organic gestures.',
    example: 'A “add to cart” thumbnail flies along a curve toward the cart icon.',
    demo: 'motion',
    relatedPatterns: ['avatar-stack'], relatedTerms: ['svg-stroke-animation', 'interpolation', 'transform'],
    references: [mdn('offset-path', 'Web/CSS/offset-path'), mdn('Motion path module', 'Web/CSS/CSS_motion_path')],
  },
]
