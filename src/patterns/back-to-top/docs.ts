import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { BackToTopConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A back-to-top control is a contextual button that stays hidden while the reader is near the top of a long page and appears once they have scrolled beyond a threshold. It returns them to the beginning with one action. An optional circular ring around it shows how far through the content they are.',
    howItWorks:
      'A scroll handler reads the container’s scrollTop. When it exceeds the threshold, the button transitions from hidden (transparent, slightly scaled down and offset, visibility: hidden) to visible. The progress ring is an SVG circle whose stroke-dashoffset is set from scrollTop divided by the scrollable distance. Activating the button animates scrollTop to 0 with an easing curve; any wheel, touch or key input cancels the animation. When it finishes, focus moves to a heading at the start of the content so that the next Tab press continues from the top instead of from the now hidden button.',
    trigger: 'Scroll position passing a threshold; activation by click, tap or keyboard.',
    whyUseful:
      'On a long page, scrolling back to the beginning is slow and tedious, especially on touch devices. A single, predictable control saves that effort without taking space while it is not needed.',
    userExperience:
      'The control appears only when it becomes useful. The progress ring doubles as a quiet indication of reading position, and the animated return keeps the sense of place.',
    commonlyUsed: ['Long articles and documentation', 'Changelogs and archives', 'Infinite or very long feeds', 'Mobile web pages'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translate3d() scale()', 'stroke-dashoffset (progress ring)', 'scrollTop (return animation)'],
    implementationTechniques: [
      'Scroll threshold with a boolean state and visibility: hidden when inactive',
      'SVG circle with stroke-dasharray equal to the circumference and stroke-dashoffset driven by scroll progress, rotated −90° so it starts at the top',
      'Return by script tween or window.scrollTo({ top: 0, behavior: "smooth" }) / element.scrollTo',
      'Focus the start of the content (tabindex="-1") after returning',
      'Optional: CSS scroll-driven animation (animation-timeline: scroll()) for the ring, where supported',
    ],
    suggestedTiming: 'Entrance and exit 200–260 ms; return animation 400–800 ms regardless of distance, interruptible by input.',
    suggestedEasing: 'Ease-out (cubic-bezier(0.22, 1, 0.36, 1)) for the entrance; ease-in-out for the return.',
    performance: [
      'Read scrollTop in a passive scroll listener and update only what changed; avoid re-rendering on every pixel.',
      'Write the ring’s stroke-dashoffset directly to the SVG attribute instead of through state.',
      'Animate opacity and transform only; hide with visibility: hidden after the exit transition so it is removed from the tab order.',
    ],
    accessibility: [
      'Use a real <button> with an accessible name such as “Back to top”; an icon alone is not a name.',
      'Make the target at least 44 × 44 px on touch interfaces (WCAG 2.2 requires at least 24 × 24 px).',
      'Keep it out of the tab order and accessibility tree while hidden (visibility: hidden).',
      'After the return, move focus to the start of the content; otherwise focus is lost when the button disappears.',
      'Do not rely on the ring alone to convey position: it is decorative progress, not the only way to understand where you are.',
      'With prefers-reduced-motion: reduce, jump to the top without animation and avoid the scale motion.',
    ],
    compatibility: [
      'CSS scroll-driven animations (animation-timeline: scroll()) are newer than the techniques used here; check the MDN compatibility table before relying on them and keep a script-based fallback.',
    ],
  },
  bestPractices: {
    whenToUse: ['Pages that are several screens long', 'Content that readers return to the top of, such as archives and changelogs', 'Mobile pages without a persistent header'],
    whenNotToUse: ['Short pages that fit in one or two screens', 'Interfaces that already have a sticky navigation or Home/Top key shortcut that serves the same need', 'Pages where the button would cover content or controls in the corner'],
    recommendedBehavior: ['Show it only after a meaningful distance, typically one or two screens', 'Place it where it does not cover content, usually bottom-right or bottom-centre', 'Keep it small, quiet and consistently positioned', 'Animate the return briefly and let input interrupt it'],
    commonMistakes: [
      'Always showing the button, even at the top where it does nothing',
      'Covering content, cookie banners or other floating controls',
      'Hiding the button but leaving it focusable',
      'Leaving keyboard focus on a vanished button after returning',
      'Very slow return animations on long pages',
      'Making the target too small to tap',
    ],
    mobile: ['Keep the button clear of browser toolbars, the home indicator and other floating controls. Place it where a thumb reaches comfortably and make the target at least 44 × 44 px.'],
    reducedMotion: 'Jump to the top instantly, show and hide the button with a short fade only, and keep the ring update (it is not motion in itself).',
  },
  useCases: [
    { context: 'Documentation', example: 'A button appears after the first screen of a long reference page.' },
    { context: 'Blogs', example: 'A progress ring button shows how much of the article remains.' },
    { context: 'Product changelog', example: 'Return to the newest release after reading far down the archive.' },
  ],
  interpretationNote:
    '“Back to top” is a common UI name for this control (also “scroll to top”). The circular progress indicator is an optional enhancement; the core pattern is the contextual button that appears after a threshold and returns the user to the top.',
  references: [
    { title: 'Element.scrollTo()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTo', source: 'MDN' },
    { title: 'stroke-dashoffset', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/stroke-dashoffset', source: 'MDN' },
    { title: 'CSS scroll-driven animations', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.5.8: Target Size (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', source: 'W3C' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

const KEYWORDS: Record<string, string> = {
  linear: '0, 0, 1, 1',
  ease: '0.25, 0.1, 0.25, 1',
  'ease-in': '0.42, 0, 1, 1',
  'ease-out': '0, 0, 0.58, 1',
  'ease-in-out': '0.42, 0, 0.58, 1',
}

function bezierArgs(easing: string) {
  const match = easing.match(/^cubic-bezier\(([^)]+)\)$/)
  return match ? match[1].trim() : (KEYWORDS[easing] ?? KEYWORDS['ease-in-out'])
}

function css(config: BackToTopConfig): string {
  const { position } = config
  return `.scroll-area { position: relative; }   /* the positioning context of the button */

.back-to-top {
  position: absolute;          /* inside the scrolling area's wrapper, not position: fixed */
  bottom: 24px;
  ${position === 'center' ? 'left: 50%;\n  margin-left: -22px;' : 'right: 24px;'}
  width: 44px;
  height: 44px;
  border-radius: 50%;
  opacity: 0;
  transform: translateY(10px) scale(0.8);
  visibility: hidden;          /* out of the tab order while hidden */
  transition:
    opacity 220ms ease-out,
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    visibility 0s linear 220ms;
}
.back-to-top[data-visible='true'] {
  opacity: 1;
  transform: none;
  visibility: visible;
  transition-delay: 0s;
}
.back-to-top:active { transform: scale(0.92); }

@media (prefers-reduced-motion: reduce) {
  .back-to-top { transform: none; transition: opacity 100ms linear, visibility 0s linear 100ms; }
}`
}

function implementation(config: BackToTopConfig): ImplementationExample[] {
  const { threshold, showProgress, duration, easing, moveFocus } = config
  const ts = `// Minimal CSS-style cubic-bezier easing (bisection).
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const at = (a: number, b: number, u: number) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u ** 2 * b + u ** 3
  return (t: number) => {
    let lo = 0, hi = 1
    for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (at(x1, x2, mid) < t) lo = mid; else hi = mid }
    return at(y1, y2, (lo + hi) / 2)
  }
}

const scroller = document.querySelector<HTMLElement>('.scroller')!
const button = document.querySelector<HTMLButtonElement>('.back-to-top')!
const heading = document.querySelector<HTMLElement>('#top-heading')!   // tabindex="-1"${showProgress ? `
const ring = button.querySelector<SVGCircleElement>('.ring')!
const C = 2 * Math.PI * Number(ring.getAttribute('r'))
ring.style.strokeDasharray = String(C)` : ''}

const THRESHOLD = ${threshold}   // px
const DURATION = ${duration}     // ms
const EASE = cubicBezier(${bezierArgs(easing)})
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches

scroller.addEventListener('scroll', () => {
  button.dataset.visible = String(scroller.scrollTop > THRESHOLD)${showProgress ? `
  const max = scroller.scrollHeight - scroller.clientHeight
  ring.style.strokeDashoffset = String(C * (1 - Math.min(1, scroller.scrollTop / max)))` : ''}
}, { passive: true })

let frame = 0
const cancel = () => { cancelAnimationFrame(frame); frame = 0 }
for (const type of ['wheel', 'touchstart', 'keydown'] as const) scroller.addEventListener(type, cancel, { passive: true })

button.addEventListener('click', () => {
  cancel()
  const from = scroller.scrollTop
  const finish = () => {${moveFocus ? ' heading.focus({ preventScroll: true }) ' : ' if (document.activeElement === button) scroller.focus({ preventScroll: true }) '} }${moveFocus ? '' : ' // the button is about to hide'}
  if (reduceMotion || DURATION <= 0) { scroller.scrollTop = 0; return finish() }
  const start = performance.now()
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / DURATION)
    scroller.scrollTop = from * (1 - EASE(t))
    if (t < 1) frame = requestAnimationFrame(tick)
    else { frame = 0; finish() }
  }
  frame = requestAnimationFrame(tick)
})`
  const html = `<div class="scroll-area">
  <div class="scroller" tabindex="0">
    <h2 id="top-heading" tabindex="-1">Release notes</h2>
    <!-- long content -->
  </div>

  <button class="back-to-top" type="button" aria-label="Back to top" data-visible="false">${showProgress ? `
    <svg viewBox="0 0 44 44" aria-hidden="true" style="position:absolute;inset:0;transform:rotate(-90deg)">
      <circle cx="22" cy="22" r="19" fill="none" stroke="currentColor" stroke-opacity="0.15" stroke-width="2.5" />
      <circle class="ring" cx="22" cy="22" r="19" fill="none" stroke="#2a78d6" stroke-width="2.5" stroke-linecap="round" />
    </svg>` : ''}
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
  </button>
</div>`
  const react = `import { useEffect, useRef, useState } from 'react'

const THRESHOLD = ${threshold}
const DURATION = ${duration}

export function BackToTop({ children, ease }: { children: React.ReactNode; ease: (t: number) => number }) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const frame = useRef(0)
  const [visible, setVisible] = useState(false)${showProgress ? '\n  const [progress, setProgress] = useState(0)' : ''}

  const cancel = () => { cancelAnimationFrame(frame.current); frame.current = 0 }
  useEffect(() => cancel, []) // a running return must not outlive the component

  function returnToTop() {
    const el = scrollerRef.current!
    cancel()
    const from = el.scrollTop
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || DURATION <= 0) { el.scrollTop = 0; ${moveFocus ? 'headingRef.current?.focus({ preventScroll: true })' : 'if (document.activeElement === buttonRef.current) el.focus({ preventScroll: true })'}; return }
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION)
      el.scrollTop = from * (1 - ease(t))
      if (t < 1) frame.current = requestAnimationFrame(tick)
      else { frame.current = 0; ${moveFocus ? 'headingRef.current?.focus({ preventScroll: true })' : 'if (document.activeElement === buttonRef.current) el.focus({ preventScroll: true })'} }
    }
    frame.current = requestAnimationFrame(tick)
  }

  return (
    <div className="scroll-area">
      <div
        ref={scrollerRef}
        className="scroller"
        tabIndex={0}
        onWheel={cancel}
        onTouchStart={cancel}
        onKeyDown={cancel}
        onScroll={(e) => {
          const el = e.currentTarget
          setVisible(el.scrollTop > THRESHOLD)${showProgress ? '\n          setProgress(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight))' : ''}
        }}
      >
        <h2 ref={headingRef} tabIndex={-1}>Release notes</h2>
        {children}
      </div>
      <button ref={buttonRef} className="back-to-top" type="button" aria-label="Back to top" data-visible={visible} onClick={returnToTop}>
        ${showProgress ? '{/* ring: strokeDashoffset = 2π·r × (1 − progress) */}' : ''}
      </button>
    </div>
  )
}`
  return [
    { id: 'css', label: 'CSS', language: 'css', code: css(config), explanation: 'The hidden and visible states of the button. Hiding uses visibility so the button leaves the tab order.' },
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'Markup with an accessible name' + (showProgress ? ' and an SVG progress ring' : '') + '.' },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'Threshold, progress and an interruptible return animation with focus management.' },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'The same behaviour as a component; combine it with the CSS tab.', notes: ['Pass any easing function, for example the cubicBezier() helper from the TypeScript tab.'] },
  ]
}

function prompt(config: BackToTopConfig): string {
  const { threshold, showProgress, duration, easing, position, moveFocus } = config
  return `Implement a back-to-top control for a long scrolling content area.

Behaviour
- A 44 × 44 px circular button, positioned ${position === 'center' ? 'bottom-centre' : 'bottom-right'} inside the scroll area's wrapper (absolute, not position: fixed), with the accessible name "Back to top".
- It is hidden until the scroll container has been scrolled more than ${threshold} px. It then fades and scales in (opacity 0 → 1, scale 0.8 → 1, 10 px upward travel, about 220–260 ms, ease-out) and fades out again when scrolled back above the threshold. While hidden it uses visibility: hidden so it is not focusable.
- ${showProgress ? 'An SVG ring around the icon shows scroll progress (scrollTop ÷ scrollable distance) through stroke-dashoffset on a circle with stroke-dasharray equal to its circumference, starting at the top (rotated −90°). Update it directly on the SVG element in a passive scroll listener.' : 'No progress ring; the button contains only an arrow icon.'}
- Activating the button animates scrollTop to 0 over ${duration} ms with the easing ${easing}. Any wheel, touchstart or key input cancels the animation immediately.
- ${moveFocus ? 'When the return finishes, move focus (preventScroll) to the heading at the start of the content (tabindex="-1") so the next Tab press continues from the top.' : 'Do not move focus after returning.'}

Accessibility and performance
- Use a real <button>. Keep the ring decorative (aria-hidden).
- With prefers-reduced-motion: reduce, jump to the top instantly and use only a short opacity transition.
- Only opacity and transform are animated; the scroll handler does arithmetic only, with conditional state updates.

The result should feel quiet and polished: invisible until useful, obvious when needed.`
}

export { documentation, implementation, prompt, css }

void ({ documentation, implementation, prompt, css } satisfies DocsModule<BackToTopConfig>)
