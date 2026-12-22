import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ScrollProgressConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A reading progress indicator is a thin bar, usually at the top of the viewport or of an article, that fills as the reader scrolls. It is often paired with an estimate such as “4 min left”.',
    howItWorks:
      'Progress is the scroll position divided by the maximum scroll distance. In browsers that support scroll-driven animations the bar is a normal CSS animation whose timeline is the scroll position of the article container (animation-timeline: scroll() or a named scroll-timeline), so it runs off the main thread with no script. Where the feature is missing, a scroll listener computes the same fraction and sets transform: scaleX(). The demo feature-detects with CSS.supports and shows which path is active; both paths produce the same result. The remaining reading time is computed in script from the same fraction, because CSS cannot produce text.',
    trigger: 'Scrolling the article container.',
    whyUseful:
      'A progress cue tells readers how much is left, which makes long content less daunting and helps them decide whether to continue now or later. It is passive: it needs no interaction and no space beyond a few pixels.',
    userExperience:
      'The bar creeps along the top edge as you read, reaches the end with the article, and the time-left label counts down in the corner.',
    commonlyUsed: ['Blog posts and long-form articles', 'Documentation pages', 'Terms and policy documents', 'Case studies and reports'],
  },
  technical: {
    animationProperties: ['transform: scaleX() with transform-origin: left (composited)', 'animation-timeline: scroll() or a named scroll-timeline'],
    implementationTechniques: [
      '@keyframes from scaleX(0) to scaleX(1) with animation-timeline: scroll(nearest block) when the bar lives inside the scroller',
      'scroll-timeline-name on the scroller plus timeline-scope on a shared ancestor when the bar sits outside it (as in the demo)',
      'Feature detection with CSS.supports("animation-timeline: scroll()") or @supports',
      'JavaScript fallback: scrollTop / (scrollHeight − clientHeight) written to transform: scaleX(), with a passive scroll listener',
      'Reading-time estimate from word count divided by an assumed reading speed',
    ],
    suggestedTiming: 'None: the bar follows the scroll position directly. A bar thickness of 2–4 px is typical.',
    suggestedEasing: 'linear. Progress must correspond exactly to the scroll position.',
    performance: [
      'Scroll-driven animations of transform run on the compositor and avoid scroll event handlers.',
      'The JavaScript path should read scroll metrics only (no layout writes) and write a transform; avoid animating width.',
      'Update text only when its visible value changes.',
    ],
    accessibility: [
      'The bar is decorative for assistive technology (aria-hidden); it duplicates information that scrolling already conveys. Do not expose it as a progressbar unless it represents a task that the user is waiting on.',
      'If the remaining time matters, present it as text rather than colour or length alone.',
      'Ensure the bar track and fill have sufficient contrast against the page (3:1 for graphical objects).',
      'The scroll container needs to be reachable by keyboard when it has no focusable content.',
    ],
    compatibility: [
      // Looked up on 22 December 2026: MDN, release notes of Firefox 159 (27 October 2026); caniuse, animation-timeline.
      'CSS scroll-driven animations are available in Chromium-based browsers, in Safari 26 and later and in Firefox 159 and later. Feature-detect and keep the JavaScript fallback until your support targets all have it.',
    ],
  },
  bestPractices: {
    whenToUse: ['Long articles, documentation and reports', 'Pages where the reader may wonder how much is left'],
    whenNotToUse: ['Short pages that fit on one screen', 'Pages with infinite or unpredictable length, where the bar would never settle', 'Interfaces where it would duplicate a stronger indicator'],
    recommendedBehavior: ['Keep the bar thin and at the top edge', 'Base progress on the article content, not the whole page including comments and footers', 'Show it from the first pixel of scrolling', 'Pair it with an estimate only if it is reasonably accurate'],
    commonMistakes: [
      'Measuring the whole document, so the bar never reaches the end of the article',
      'Animating width, which triggers layout on every scroll event',
      'Using a script and a timeline at once so the bar jitters',
      'Making the bar thick or colourful enough to compete with the content',
      'Showing time-left estimates that jump around because they are computed from unreliable data',
    ],
    mobile: ['Mobile browsers move their own toolbars while scrolling; keep the bar inside the content area and test on a device.'],
    reducedMotion: 'The bar has no animation of its own; it follows the scroll position. Under reduced motion the label additionally shows the percentage, so progress is available as text and not only as a moving bar.',
  },
  useCases: [
    { context: 'Editorial', example: 'A bar across the top of a long-form article with “4 min left”.' },
    { context: 'Documentation', example: 'A progress bar on a long guide, next to the page title.' },
    { context: 'Legal', example: 'A reading indicator on terms and conditions pages.' },
  ],
  references: [
    { title: 'CSS scroll-driven animations', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll-driven_animations', source: 'MDN' },
    { title: 'animation-timeline', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline', source: 'MDN' },
    { title: 'Understanding Success Criterion 1.4.11: Non-text Contrast', url: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html', source: 'W3C' },
  ],
}

function implementation(config: ScrollProgressConfig): ImplementationExample[] {
  const { minutes, height } = config
  const css = `.article-frame { timeline-scope: --article; position: relative; }
.article { overflow-y: auto; scroll-timeline: --article block; }

.progress {
  position: absolute; inset: 0 0 auto 0; height: ${height}px;
  background: rgb(0 0 0 / 0.08);
}
.progress__fill {
  height: 100%;
  background: #2a78d6;
  transform-origin: left center;
  transform: scaleX(0);
}

@supports (animation-timeline: scroll()) and (timeline-scope: --a) {
  .progress__fill {
    animation: grow linear both;
    animation-timeline: --article;
  }
}
@keyframes grow { to { transform: scaleX(1); } }`
  const ts = `const article = document.querySelector<HTMLElement>('.article')!
const fill = document.querySelector<HTMLElement>('.progress__fill')!
const label = document.querySelector<HTMLElement>('.time-left')!
const MINUTES = ${minutes}

const nativeTimeline = CSS.supports('animation-timeline: scroll()') && CSS.supports('timeline-scope: --a')

function update() {
  const max = article.scrollHeight - article.clientHeight
  const progress = max > 0 ? article.scrollTop / max : 0
  if (!nativeTimeline) fill.style.transform = \`scaleX(\${progress})\`   // fallback path
  const left = Math.ceil(MINUTES * (1 - progress))
  label.textContent = progress >= 0.995 ? 'Finished' : \`\${Math.max(left, 1)} min left\`
}

article.addEventListener('scroll', update, { passive: true })
update()`
  const react = `import { useEffect, useRef, useState } from 'react'

export function useReadingProgress(minutes = ${minutes}) {
  const ref = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const el = ref.current!
    const update = () => {
      const max = el.scrollHeight - el.clientHeight
      setProgress(max > 0 ? el.scrollTop / max : 0)
    }
    el.addEventListener('scroll', update, { passive: true })
    update()
    return () => el.removeEventListener('scroll', update)
  }, [])
  return { ref, progress, label: progress >= 0.995 ? 'Finished' : \`\${Math.max(1, Math.ceil(minutes * (1 - progress)))} min left\` }
}`
  return [
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: `A ${height}px bar. The animation is driven by the article's scroll position where supported; otherwise the fill stays at scaleX(0) until the script updates it.`, notes: ['Keep the JavaScript fallback until every browser you support has scroll-driven animations.', 'A scroll-driven animation only advances when the scroll position changes: at rest it costs nothing, although getAnimations() still reports it as running.'] },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'Feature detection, the fallback transform and the time-left label.' },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'A hook returning the container ref, the progress fraction and the label.' },
  ]
}

function prompt(config: ScrollProgressConfig): string {
  const technique = config.technique === 'css' ? 'CSS scroll-driven animation (animation-timeline) only' : config.technique === 'js' ? 'a JavaScript scroll listener only' : 'CSS scroll-driven animation where supported, with a JavaScript fallback'
  return `Add a reading progress indicator to a long article that scrolls inside its own container.

Visuals
- A ${config.height}px bar across the top edge of the article frame on a subtle track. The fill is the accent colour and is scaled with transform: scaleX() from the left edge (never animate width).
- A small pill in the header shows the remaining time: "${config.minutes} min left" at the top, counting down with scroll, and "Finished" at the end.

Technique
- Use ${technique}. Feature-detect with CSS.supports("animation-timeline: scroll()") and timeline-scope. Both paths must look identical: linear, no easing, no delay.
- Progress = scrollTop / (scrollHeight - clientHeight), measured on the article container only.

Accessibility and performance
- Mark the bar aria-hidden; keep the label as real text. Give the scroll container a name and make it keyboard-focusable if it has no focusable content.
- Passive scroll listener; update the label only when its text changes.
- With prefers-reduced-motion: reduce, the bar still tracks scroll directly; also show the percentage as text.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ScrollProgressConfig>)
