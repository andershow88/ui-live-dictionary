import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ScrollRevealConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A scroll-triggered reveal animates an element from a hidden state (transparent, shifted, scaled or blurred) to its final state when it enters the visible part of a scrolling area. It turns a long page into a sequence of moments instead of one static sheet.',
    howItWorks:
      'Every revealable element is observed with an IntersectionObserver whose root is the scrolling container. When the element’s intersection ratio crosses the configured threshold, the observer callback switches it to the visible state and a CSS transition does the animation. Elements that cross the threshold in the same callback receive an increasing transition delay (stagger) in reading order. With “reveal once” the element is no longer observed afterwards; otherwise it returns to the hidden state when it leaves and animates again on re-entry. The element that is observed is a stationary wrapper; the child inside it is the one that is transformed, because a translated or scaled target would change its own intersection geometry and fire late.',
    trigger: 'An element crossing the visibility threshold of its scroll container (scrolling with wheel, trackpad, touch, keyboard or scrollbar).',
    whyUseful:
      'It guides attention to what has just arrived, makes long pages feel paced and avoids animating content the user cannot see yet.',
    userExperience:
      'Content settles into place just as it comes into view. Done well it is barely noticed; done badly it makes the reader wait for text that is already within reach.',
    commonlyUsed: ['Marketing and product landing pages', 'Release notes and feature lists', 'Portfolio and case-study pages', 'Feeds and card grids that load more content'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translate3d() / scale()', 'filter: blur()', 'transition-delay (stagger)'],
    implementationTechniques: [
      'IntersectionObserver with the scroll container as root and a threshold between 0 and 1',
      'Observing a stationary wrapper while animating its child',
      'Stagger by batching entries from one observer callback and sorting them by position',
      'Unobserving elements after the first reveal when the effect should run once',
      'CSS scroll-driven animations (animation-timeline: view()) as a declarative alternative',
    ],
    suggestedTiming: '300–700 ms per element, 40–120 ms stagger, and 12–32 px of travel. Keep the whole sequence short enough that text is readable almost immediately.',
    suggestedEasing: 'An ease-out curve such as cubic-bezier(0.22, 1, 0.36, 1): elements arrive quickly and settle gently.',
    performance: [
      'IntersectionObserver does not require scroll listeners or layout reads in your own code.',
      'Animate opacity and transform; use filter: blur() sparingly because it is repainted on each frame and costs more on large elements.',
      'Do not set will-change on every item; add it only to elements that are about to animate.',
      'Stop observing elements once they are revealed when the effect runs once.',
    ],
    accessibility: [
      'Content must be in the DOM and readable without JavaScript or animation; hide it only when the script is known to run, for example with a class added by the script.',
      'Hidden-but-present content is still read by screen readers and reachable by keyboard; never use display: none or visibility: hidden as the hidden state.',
      'Respect prefers-reduced-motion: drop travel, scale and blur and keep at most a short fade, or show the content immediately.',
      'Do not delay essential content. Keyboard users who tab to an element below the fold should find it already revealed once focus scrolls it into view.',
    ],
    compatibility: [
      'IntersectionObserver is supported in all current major browsers.',
      'CSS scroll-driven animations (animation-timeline: scroll() / view()) are newer and support differs between browsers. Check the MDN compatibility table and use @supports (animation-timeline: view()) so that other browsers fall back to an observer-based reveal or to static content.',
    ],
  },
  bestPractices: {
    whenToUse: ['Long, editorial or marketing pages where sections arrive one after another', 'Card grids and feature lists with a clear reading order', 'Moments where a gentle sense of progression helps comprehension'],
    whenNotToUse: ['Dense reference or documentation pages that readers scan and search', 'Content people jump to directly via anchors, search or the keyboard', 'Primary actions and form fields that must be usable immediately'],
    recommendedBehavior: ['Reveal once; repeating the animation on every re-entry gets tiring quickly', 'Keep distance and duration modest and use a short stagger', 'Use a threshold so an element is revealed only when a meaningful part is visible', 'Reveal elements above the fold immediately on load'],
    commonMistakes: [
      'Observing the element that is being transformed, which makes the trigger depend on the animation state',
      'Hiding content with CSS only, so it stays invisible if the script fails',
      'Animating everything on the page, so nothing stands out',
      'Using a threshold of 1 on elements taller than the viewport, which can then never be revealed',
      'Long stagger chains that make later items appear seconds after they are visible',
    ],
    mobile: ['Touch scrolling can be fast; keep durations short so content settles before the user has moved on, and avoid blur on low-powered devices.'],
    reducedMotion: 'Replace travel, scale and blur with a brief opacity fade, or show the content at once without any transition.',
  },
  useCases: [
    { context: 'Product marketing', example: 'Feature cards that fade up in sequence as the visitor scrolls the feature section.' },
    { context: 'Release notes', example: 'Each changelog entry is revealed as it reaches the reading area.' },
    { context: 'Portfolio', example: 'Project tiles slide in from below, staggered by column.' },
  ],
  interpretationNote:
    '“Scroll reveal” is an industry term rather than a standard; related names are “animate on scroll” and “reveal on scroll”. Here it means an entrance animation triggered by an element becoming visible in a scroll container, not an animation whose progress is tied to the scroll position (that is the scroll-driven animation model, mentioned in the documentation as an alternative).',
  references: [
    { title: 'Intersection Observer API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API', source: 'MDN' },
    { title: 'CSS scroll-driven animations', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations', source: 'MDN' },
    { title: 'animation-timeline', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.3.3: Animation from Interactions', url: 'https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html', source: 'W3C' },
  ],
}

const EFFECT_LABEL: Record<string, string> = { fade: 'fade', slide: 'slide up', scale: 'scale', blur: 'blur', 'blur-slide': 'blur + slide up' }

function hiddenCss(c: ScrollRevealConfig) {
  switch (c.effect) {
    case 'slide':
      return `opacity: 0;\n  transform: translate3d(0, ${c.distance}px, 0);`
    case 'scale':
      return 'opacity: 0;\n  transform: scale(0.86);'
    case 'blur':
      return 'opacity: 0;\n  filter: blur(12px);'
    case 'blur-slide':
      return `opacity: 0;\n  transform: translate3d(0, ${c.distance}px, 0);\n  filter: blur(10px);`
    default:
      return 'opacity: 0;'
  }
}

function implementation(config: ScrollRevealConfig): ImplementationExample[] {
  const { effect, threshold, duration, stagger, once, easing } = config
  const css = `/* Wrapper is observed and never transformed; the child animates. */
.reveal > * {
  ${hiddenCss(config)}
  transition:
    opacity ${duration}ms ${easing},
    transform ${duration}ms ${easing},
    filter ${duration}ms ${easing};
  transition-delay: var(--reveal-delay, 0ms);
}

.reveal.is-visible > * {
  opacity: 1;
  transform: none;
  filter: none;
}

/* Hide only when the script is running, so content is never lost. */
html:not(.js) .reveal > * { opacity: 1; transform: none; filter: none; }

@media (prefers-reduced-motion: reduce) {
  .reveal > * { transform: none; filter: none; transition: opacity 200ms linear; transition-delay: 0ms; }
}`
  const ts = `const THRESHOLD = ${threshold}   // fraction of the element that must be visible
const STAGGER = ${stagger}        // ms between elements that appear together
const ONCE = ${once}

document.documentElement.classList.add('js')

const root = document.querySelector<HTMLElement>('[data-scroller]') // the scrolling container
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

const observer = new IntersectionObserver(
  (entries) => {
    const entering = entries
      .filter((e) => e.isIntersecting && e.intersectionRatio >= THRESHOLD - 0.001)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)

    entering.forEach((entry, index) => {
      const el = entry.target as HTMLElement
      el.style.setProperty('--reveal-delay', reduceMotion ? '0ms' : \`\${index * STAGGER}ms\`)
      el.classList.add('is-visible')
      if (ONCE) observer.unobserve(el)
    })

    if (!ONCE) {
      for (const entry of entries) {
        const leaving = !entry.isIntersecting || entry.intersectionRatio < THRESHOLD - 0.001
        if (leaving) {
          ;(entry.target as HTMLElement).style.setProperty('--reveal-delay', '0ms')
          entry.target.classList.remove('is-visible')
        }
      }
    }
  },
  { root, threshold: THRESHOLD },   // root: null would observe the browser viewport instead
)

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))`
  const driven = `/* Alternative: CSS scroll-driven animation, no JavaScript.
   Effect: ${EFFECT_LABEL[effect] ?? effect}. Progress is tied to the element's position in the scrollport. */
@supports (animation-timeline: view()) {
  .reveal > * {
    animation: reveal-in linear both;
    animation-timeline: view();
    animation-range: entry 0% entry ${Math.min(100, Math.round(Math.max(threshold, 0.1) * 100 + 40))}%;
  }
  @keyframes reveal-in {
    from { ${hiddenCss(config).replace(/\n\s*/g, ' ')} }
    to   { opacity: 1; transform: none; filter: none; }
  }
}
/* Scroll-driven animations are scrubbed by scroll position, not played by time: duration, easing and
   stagger from the demo do not apply. Provide a fallback (e.g. the observer version above). */`
  const react = `import { useEffect, useRef } from 'react'

export function Reveal({ children, index = 0 }: { children: React.ReactNode; index?: number }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    const scroller = el.closest<HTMLElement>('[data-scroller]') // null → browser viewport
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= ${threshold} - 0.001) {
          el.style.setProperty('--reveal-delay', reduce ? '0ms' : \`\${(index % 4) * ${stagger}}ms\`)
          el.classList.add('is-visible')${once ? '\n          observer.disconnect()' : ''}
        }${once ? '' : ` else {
          el.classList.remove('is-visible')
        }`}
      },
      { root: scroller, threshold: ${threshold} },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [index])

  return (
    <div ref={ref} className="reveal">
      <div>{children}</div>
    </div>
  )
}`
  return [
    { id: 'typescript', label: 'CSS + TypeScript', language: 'ts', code: `${ts}`, explanation: 'IntersectionObserver switches a class; the CSS below does the animation. Effect: ' + (EFFECT_LABEL[effect] ?? effect) + '.', notes: ['The CSS (second tab) defines the hidden and visible states and the transition.', 'Pass the scroll container as root; with root: null the observer reports against the browser viewport.'] },
    { id: 'css', label: 'CSS states', language: 'css', code: css, explanation: 'Hidden state, visible state, no-JavaScript fallback and reduced-motion handling.' },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'A small component that reveals its children; the CSS tab is used unchanged. Use index to stagger items that appear together in a grid (a per-element approximation of the batch sorting above).' },
    { id: 'scroll-driven', label: 'CSS scroll-driven', language: 'css', code: driven, explanation: 'A declarative alternative with no JavaScript, tied to scroll position rather than time.', notes: ['Support varies between browsers; always feature-detect and keep a fallback.'] },
  ]
}

function prompt(config: ScrollRevealConfig): string {
  const { effect, threshold, duration, distance, stagger, once, easing } = config
  const effectText: Record<string, string> = {
    fade: 'fade in (opacity 0 → 1)',
    slide: `fade in while sliding up by ${distance}px (translate3d)`,
    scale: 'fade in while scaling from 0.86 to 1',
    blur: 'fade in while unblurring from blur(12px) to none',
    'blur-slide': `fade in, unblur from blur(10px) and slide up by ${distance}px`,
  }
  return `Implement a scroll-triggered reveal ("animate on scroll") for the elements inside a scrollable container.

Behaviour
- Elements start hidden and ${effectText[effect] ?? effect} when they enter the visible area of the scroll container.
- Use an IntersectionObserver with the scroll container as \`root\` and a threshold of ${threshold}: an element is revealed when at least ${Math.round(threshold * 100)}% of it is visible.
- Observe a stationary wrapper element and animate its child, so the trigger geometry does not change while animating.
- Each element transitions over ${duration} ms with the easing ${easing}, animating only opacity${effect === 'fade' ? '' : ', transform and filter as needed'}.
- Elements that become visible in the same observer callback are staggered by ${stagger} ms each, in reading order (top to bottom, then left to right).
- ${once ? 'Reveal each element once and stop observing it afterwards.' : 'Hide elements again when they leave and animate them again on re-entry (shorter, delay-free hide transition).'}

Accessibility and robustness
- Content stays in the DOM and readable; never use display: none or visibility: hidden as the hidden state.
- Hide elements only when JavaScript is running (add a "js" class to the root element), so the content is visible if the script fails.
- With prefers-reduced-motion: reduce, remove travel, scale, blur and stagger; use at most a ${Math.min(duration, 220)} ms opacity fade.

Performance
- No scroll listeners; use only the observer. Animate opacity and transform; use blur sparingly.
- Do not set will-change permanently on all elements.

Optionally add a progressive enhancement with CSS scroll-driven animations (animation-timeline: view()) behind @supports, keeping the observer version as the fallback.

The result should feel quiet and polished: content settles into place without delaying reading.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ScrollRevealConfig>)
