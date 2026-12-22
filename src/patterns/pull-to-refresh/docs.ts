import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { PullToRefreshConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Pull to refresh lets people reload a scrolling list by dragging it down past its top edge. An indicator follows the pull, changes when the pull is long enough to count, and a release past that point starts loading and inserts new content at the top.',
    howItWorks:
      'When a drag starts while the list is already scrolled to the top, further downward movement is not scrolling any more but a pull. The content is translated by a damped fraction of the finger distance, so it moves less and less the further the finger goes. Crossing a threshold changes the indicator (the arrow flips and the text reads “Release to refresh”). On release, past the threshold the list settles at a holding offset while loading runs; before the threshold it springs back and nothing happens.',
    trigger: 'A touch (or pointer) drag downwards that starts at scroll position 0.',
    whyUseful:
      'It gives an obvious, thumb-friendly way to ask for fresh data in a feed, and the changing indicator tells people when releasing will have an effect. It is a shortcut, never the only way: a visible Refresh button serves mouse, keyboard and assistive technology users.',
    userExperience:
      'The list feels attached to the finger and pushes back progressively. The indicator confirms the commitment point, loading stays visible while it lasts, and the new items arrive where the eye already is: at the top.',
    commonlyUsed: ['Social and news feeds', 'Email and messaging lists', 'Activity and notification lists', 'Order or ticket status lists'],
  },
  technical: {
    animationProperties: ['transform: translateY (content offset)', 'height and opacity (indicator)', 'transform: rotate (arrow)', 'height (revealing new rows)'],
    implementationTechniques: [
      'Pointer Events: arm on pointerdown only when scrollTop is 0; start pulling when the first movement is downward; capture the pointer',
      'Damped mapping offset = (1 − 1 / (x·c / d + 1)) · d, with x the finger distance, c the resistance and d the maximum pull',
      'A threshold on the offset (not on the finger distance) decides between “ready” and “spring back”',
      'A non-passive touchmove listener on the list element calls preventDefault only while a pull is active, so the browser does not scroll or pull at the same time',
      'overscroll-behavior-y: contain on the scroll container stops scroll chaining and the browser’s own overscroll effects from competing with the custom indicator',
      'touch-action: pan-y keeps normal vertical scrolling working for every other gesture',
    ],
    suggestedTiming: 'Spring back or collapse 300–400 ms; keep the loading state visible long enough to be seen. Indicator arrow flip about 200 ms.',
    suggestedEasing: 'ease-out (decelerating) for the return; no overshoot required.',
    performance: ['Only transform changes while dragging; the DOM is small. Do not read layout on every move: compare against scrollTop once at the start of the gesture.'],
    accessibility: [
      'A pull gesture is a dragging movement: provide a single-pointer alternative. WCAG 2.2 SC 2.5.7 (Dragging Movements) is relevant; here the header has a Refresh button with the accessible name “Refresh feed”.',
      'Announce the result in a polite live region (“Feed refreshed. 3 new posts.”) and mark the busy state.',
      'The indicator is decorative for assistive technology; do not rely on the motion alone to signal “ready”: the text also changes.',
      'The scroll container is focusable so keyboard users can scroll it; the demo makes no accessibility conformance guarantee.',
    ],
    compatibility: [
      'Feature-detect overscroll-behavior; where it is not supported the browser may still apply its own overscroll or pull-to-refresh behaviour and the custom gesture can compete with it.',
      'Some browsers provide their own pull-to-refresh at the page level. Containing overscroll on the list is the way to keep control of the gesture there.',
    ],
  },
  bestPractices: {
    whenToUse: ['Lists whose content changes on the server while the user is looking at it', 'Touch-first feeds and inboxes', 'Anywhere a manual reload is a common wish'],
    whenNotToUse: ['Content that updates itself in real time', 'Desktop-only apps where a refresh button or shortcut is enough', 'Lists with nothing to reload'],
    recommendedBehavior: [
      'Always provide a visible button or menu action as well',
      'Resist: the further the pull, the less the content moves',
      'Change the indicator at the commit point and say what releasing will do',
      'Keep the list at a holding offset while loading, then insert new content at the top',
      'Return with a spring-back when the pull is released early',
    ],
    commonMistakes: [
      'Only supporting the gesture, with no accessible alternative',
      'Letting the browser’s pull-to-refresh and the custom one fire together',
      'No loading indicator after the release',
      'A threshold so small that it triggers accidentally while scrolling back to the top',
    ],
    mobile: ['Designed for touch. Pulling must not interfere with scrolling up the list, and a pull must only start when the list is at the very top.'],
    reducedMotion: 'Under reduced motion the content still follows an active drag (it is direct manipulation), but the arrow no longer rotates (the text and a check icon signal readiness), there is no spring-back animation and new items appear instantly.',
  },
  useCases: [
    { context: 'Feeds', example: 'Load the newest posts above the current ones.' },
    { context: 'Email', example: 'Check for new messages on demand.' },
    { context: 'Order tracking', example: 'Refresh a delivery status list.' },
  ],
  references: [
    { title: 'overscroll-behavior — MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overscroll-behavior', source: 'MDN' },
    { title: 'touch-action — MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action', source: 'MDN' },
    { title: 'Pointer events — MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Understanding SC 2.5.7: Dragging Movements', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
    { title: 'Live regions — MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

export function implementation(config: PullToRefreshConfig): ImplementationExample[] {
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A pull gesture on a scroll container with resistance, a threshold and a visible refresh button.',
      code: `import { useEffect, useRef, useState } from 'react'

const THRESHOLD = ${config.threshold}   // px of content offset
const RESISTANCE = ${config.resistance}
const MAX_PULL = 150

const damp = (x: number) => (1 - 1 / ((x * RESISTANCE) / MAX_PULL + 1)) * MAX_PULL

export function Feed({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const scroller = useRef<HTMLDivElement>(null)
  const state = useRef({ armed: false, pulling: false, startY: 0, offset: 0 })
  const [offset, setOffset] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const el = scroller.current!
    const stop = (e: TouchEvent) => { if (state.current.pulling && e.cancelable) e.preventDefault() }
    el.addEventListener('touchmove', stop, { passive: false })
    return () => el.removeEventListener('touchmove', stop)
  }, [])

  const refresh = async () => {
    setLoading(true)
    setOffset(Math.min(THRESHOLD, 56))
    await onRefresh()
    setLoading(false)
    setOffset(0)
  }

  const release = (allowRefresh: boolean) => {
    const s = state.current
    s.armed = false
    if (!s.pulling) return
    s.pulling = false
    if (allowRefresh && s.offset >= THRESHOLD) void refresh()
    else setOffset(0) // add a CSS transition on transform for the spring-back
  }

  return (
    <>
      <button type="button" aria-label="Refresh feed" onClick={refresh}>↻</button>
      <div
        ref={scroller}
        style={{ overflowY: 'auto', overscrollBehaviorY: 'contain', touchAction: 'pan-y' }}
        onPointerDown={(e) => {
          if (e.button !== 0 || loading || scroller.current!.scrollTop > 0) return
          Object.assign(state.current, { armed: true, pulling: false, startY: e.clientY })
        }}
        onPointerMove={(e) => {
          const s = state.current
          if (!s.armed) return
          if (!s.pulling && e.buttons === 0) { s.armed = false; return } // released outside, before it was a pull
          const dy = e.clientY - s.startY
          if (!s.pulling && dy < 2) return
          s.pulling = true
          e.currentTarget.setPointerCapture(e.pointerId)
          s.offset = damp(dy)
          setOffset(s.offset)
        }}
        onPointerUp={() => release(true)}
        onPointerCancel={() => release(false)}   // a cancelled touch springs back and never refreshes
      >
        <div style={{ transform: \`translateY(\${offset}px)\` }}>{/* indicator + items */}</div>
      </div>
    </>
  )
}`,
      notes: ['Add aria-live status text and aria-busy during loading.', 'Skip the transition under prefers-reduced-motion.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Contain overscroll on the list so the browser’s own effects do not compete with the custom gesture.',
      code: `.feed {
  overflow-y: auto;
  overscroll-behavior-y: contain; /* no scroll chaining, no browser pull-to-refresh on this container */
  touch-action: pan-y;
}

.feed__content { transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1); }
.feed__content[data-dragging='true'] { transition: none; }

@media (prefers-reduced-motion: reduce) {
  .feed__content { transition: none; }
}`,
    },
  ]
}

export function prompt(config: PullToRefreshConfig): string {
  return `Build a pull-to-refresh feed in React and TypeScript.

Layout: a phone-sized card with a header ("Team feed" and a visible Refresh icon button named "Refresh feed") and a scrollable list in its own overflow-y container with overscroll-behavior-y: contain and touch-action: pan-y.

Gesture: arm on pointerdown only when scrollTop is 0. When movement is downward, capture the pointer and translate the list by a damped offset (1 − 1 / (x·${config.resistance} / 150 + 1)) · 150 so it follows the finger with increasing resistance. A non-passive touchmove listener on the list calls preventDefault only during an active pull. The indicator sits behind the list, its height equals the offset, with an arrow that flips and text that changes from "Pull to refresh" to "Release to refresh" when the offset reaches ${config.threshold} px.

Release: below the threshold, spring back to 0 (about 320 ms, ease-out) and do nothing. At or past it, hold at about ${Math.min(config.threshold, 56)} px with a spinner and "Refreshing…", load for about ${config.loadMs} ms, then insert 3 new posts at the top while the indicator collapses.

Accessibility: the Refresh button does the same without a gesture; announce "Feed refreshed. 3 new posts." in a polite live region; do not make motion the only signal. Reduced motion: keep drag-following, drop the arrow rotation and spring-back, insert items instantly. No browser pull-to-refresh competing: use overscroll-behavior. Use design tokens only.`
}

void ({ documentation, implementation, prompt } satisfies DocsModule<PullToRefreshConfig>)
