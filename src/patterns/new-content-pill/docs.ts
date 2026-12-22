import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { NewContentPillConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A new-content pill is a small floating button, such as “↑ 3 new posts”, that appears when fresh items arrive in a feed or chat while the reader is further down. Instead of inserting the items above the viewport and moving the content being read, the interface collects them behind the pill and lets the reader reveal them when ready.',
    howItWorks:
      'The feed lives in its own scroll container. When an item arrives and the container is scrolled away from the top, the item is held in a pending list and the pill shows its count. Activating the pill inserts the pending items above, compensates the scroll position by the added height so the reader’s view does not move, and then scrolls smoothly to the top while briefly highlighting the new items. When the reader is already at the top, new items are inserted directly and the rest of the list slides down with a short animation.',
    trigger: 'New data arriving while the scroll position is away from the top; activation of the pill by click, tap or keyboard.',
    whyUseful:
      'Reading position is valuable. Content that shifts under the reader’s eyes loses their place and can cause mis-taps. The pill keeps the view stable, signals that something new exists, and gives the reader control over when to look.',
    userExperience:
      'The page stays calm while the reader is busy. A small control tells them how much is waiting, and one action takes them to it.',
    commonlyUsed: ['Social and activity feeds', 'Chat and comment threads', 'News and timeline views', 'Dashboards with live event streams'],
  },
  technical: {
    animationProperties: ['opacity and transform of the pill', 'transform (FLIP) for list items sliding down', 'opacity and transform for the entering item', 'scrollTop (scroll to top)', 'background colour (highlight)'],
    implementationTechniques: [
      'A scroll container of its own, with the feed as its content and the pill positioned absolutely on top of it',
      'A pending list while scrollTop is greater than a small tolerance; direct insertion when at the top',
      'Scroll compensation: scrollTop += scrollHeight after − scrollHeight before, so inserting above the viewport does not move the visible content',
      'overflow-anchor: none on the container when you handle compensation yourself (otherwise the browser’s scroll anchoring and your compensation can both apply)',
      'An interruptible scroll animation to the top that is cancelled by wheel, touch or key input',
      'Highlighting new items with a background that fades out',
      'A polite status region that announces the count',
    ],
    suggestedTiming: 'Pill fade and rise 200–240 ms; scroll to top 300–600 ms; highlight 1.5–3 s; direct insertion 250–320 ms.',
    suggestedEasing: 'Ease-out (cubic-bezier(0.22, 1, 0.36, 1)) for the pill and the scroll; ease-out for the sliding items.',
    performance: [
      'Insert pending items in one batch rather than one at a time.',
      'Read scrollTop and scrollHeight once before and once after the insertion; do not read layout in a loop.',
      'Animate transform and opacity only; use FLIP for the list.',
      'For very long feeds, virtualise the list and keep the pending items out of the DOM until revealed.',
    ],
    accessibility: [
      'Use a real <button> whose name includes its visible text (“3 new posts”); the arrow icon is decorative.',
      'Announce the count through a polite live region, throttled so a rapid stream does not produce a flood of announcements.',
      'Keep the pill out of the tab order and the accessibility tree while it is hidden (visibility: hidden).',
      'After revealing, move focus to the first new item (tabindex="-1", preventScroll) so keyboard users continue where the new content starts.',
      'Do not rely on the highlight colour alone to mark what is new; the position at the top and the count carry the same information.',
      'With prefers-reduced-motion: reduce, jump to the top instead of animating and fade the pill without movement.',
    ],
    compatibility: [
      'Scroll anchoring is a browser behaviour that adjusts the scroll position to limit shifts when content above the viewport changes; whether it applies depends on the browser and on the situation. Feature-detect or test, and compensate explicitly if the layout must not move.',
    ],
  },
  bestPractices: {
    whenToUse: ['Feeds and threads that update while people are reading', 'Lists where new items are inserted above the reading position', 'Any time inserting content would move what the reader is looking at'],
    whenNotToUse: ['Chat where the newest message is at the bottom and the reader is at the bottom (auto-scroll instead)', 'Lists that only change on explicit refresh', 'Content that must be seen immediately; use a notification instead'],
    recommendedBehavior: [
      'Insert directly only when the reader is at the top.',
      'Show a count and update it as more items arrive.',
      'Reveal everything at once on activation, scroll up, and highlight what is new.',
      'Keep the reader’s position stable while the items are collected.',
    ],
    commonMistakes: [
      'Inserting at the top while the reader is further down, which shifts the content',
      'Auto-scrolling the reader to the top without asking',
      'A pill that stays visible after the items were revealed',
      'No count, so the reader cannot judge how much is waiting',
      'Announcing every single arrival to screen reader users',
      'Leaving focus on the vanished pill',
    ],
    mobile: ['Place the pill below any fixed header and make it at least 44 px tall for touch. Pull-to-refresh and the pill solve different problems; do not combine them on the same gesture.'],
    reducedMotion: 'Jump to the top instantly instead of scrolling, fade the pill without moving it, and insert new items with a short opacity change instead of sliding.',
  },
  useCases: [
    { context: 'Social timeline', example: '“↑ 12 new posts” appears while the reader is browsing older posts.' },
    { context: 'Team chat', example: 'A jump control shows how many messages arrived while reading history.' },
    { context: 'Live dashboards', example: 'Incoming events are collected until the operator is ready to look.' },
  ],
  interpretationNote:
    'There is no standard name for this control. “New posts button”, “new content pill” and “new messages pill” are all in use; the pattern is the combination of holding back inserted content, a counter, and a single action that reveals it.',
  references: [
    { title: 'CSS scroll anchoring', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_anchoring', source: 'MDN' },
    { title: 'overflow-anchor', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-anchor', source: 'MDN' },
    { title: 'Element.scrollTo()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTo', source: 'MDN' },
    { title: 'Cumulative Layout Shift (CLS)', url: 'https://web.dev/articles/cls', source: 'web.dev' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

export function implementation(config: NewContentPillConfig): ImplementationExample[] {
  const { showCount, scrollDuration, highlightMs } = config
  const label = showCount ? '`${pending.length} new ${pending.length === 1 ? \'post\' : \'posts\'}`' : "'New posts'"
  const ts = `const TOP = 8                 // px: closer than this counts as "at the top"
const SCROLL_MS: number = ${scrollDuration}
const HIGHLIGHT_MS = ${highlightMs}

const scroller = document.querySelector<HTMLElement>('.feed-scroll')!   // style="overflow-anchor: none"
const list = scroller.querySelector<HTMLUListElement>('ul')!
const pill = document.querySelector<HTMLButtonElement>('.new-pill')!
const status = document.querySelector<HTMLElement>('#feed-status')!     // role="status", visually hidden
const pending: HTMLLIElement[] = []

export function onNewItem(item: HTMLLIElement) {
  if (scroller.scrollTop <= TOP) {
    insertAtTop([item])                       // reader is at the top: insert directly
    return
  }
  pending.unshift(item)                        // reader is further down: hold it back
  updatePill()
}

function updatePill() {
  const label = ${label}
  pill.querySelector('.label')!.textContent = pending.length ? label : ''
  pill.dataset.visible = String(pending.length > 0)
  status.textContent = pending.length ? \`\${label} available\` : ''
}

function insertAtTop(items: HTMLLIElement[]) {
  const firsts = new Map([...list.children].map((el) => [el, el.getBoundingClientRect().top]))
  list.prepend(...items)
  items.forEach((item) => {
    item.classList.add('fresh')
    setTimeout(() => item.classList.remove('fresh'), HIGHLIGHT_MS)
  })
  // FLIP: older items slide into their new place; new items fade in.
  for (const [el, top] of firsts) {
    const delta = top - (el as HTMLElement).getBoundingClientRect().top
    if (delta) (el as HTMLElement).animate([{ transform: \`translateY(\${delta}px)\` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }
  items.forEach((item) => item.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }))
}

// Back at the top by hand: what waited joins the feed in its order and the pill goes away.
scroller.addEventListener('scroll', () => {
  if (scroller.scrollTop > TOP || pending.length === 0) return
  insertAtTop(pending.splice(0))
  updatePill()
})

pill.addEventListener('click', () => {
  const heightBefore = scroller.scrollHeight
  const topBefore = scroller.scrollTop
  const items = pending.splice(0)
  list.prepend(...items)
  // Insert above the viewport without moving what is being read ...
  scroller.scrollTop = topBefore + (scroller.scrollHeight - heightBefore)
  items.forEach((item) => {
    item.classList.add('fresh')
    setTimeout(() => item.classList.remove('fresh'), HIGHLIGHT_MS)
  })
  updatePill()
  // ... then scroll up to the new items.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  scroller.scrollTo({ top: 0, behavior: reduce || SCROLL_MS === 0 ? 'auto' : 'smooth' })
  items[0]?.focus({ preventScroll: true })    // items have tabindex="-1"
})`
  const css = `.feed { position: relative; }
.feed-scroll {
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  overflow-anchor: none;           /* scroll compensation is done explicitly */
}

.new-pill {
  position: absolute;               /* over the scroll container, not position: fixed */
  top: 12px;
  left: 50%;
  translate: -50% 0;
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  background: var(--foreground, #111);
  color: var(--background, #fff);
  opacity: 0;
  transform: translateY(-8px);
  visibility: hidden;               /* out of the tab order while hidden */
  transition: opacity 200ms ease-out, transform 240ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear 200ms;
}
.new-pill[data-visible='true'] { opacity: 1; transform: none; visibility: visible; transition-delay: 0s; }

.feed li { transition: background-color ${Math.min(700, highlightMs)}ms ease-out; }
.feed li.fresh { background: color-mix(in oklab, #2a78d6 12%, transparent); }

@media (prefers-reduced-motion: reduce) {
  .new-pill { transform: none; transition: opacity 120ms linear, visibility 0s linear 120ms; }
}`
  const html = `<div class="feed">
  <div class="feed-scroll" tabindex="0" role="region" aria-label="Team feed posts">
    <ul><li tabindex="-1">…</li></ul>
  </div>
  <button class="new-pill" type="button" data-visible="false">
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span class="label"></span>
  </button>
  <span id="feed-status" role="status" class="sr-only"></span>
</div>`
  return [
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'Hold items back while the reader is down the feed, insert above with scroll compensation on activation, and insert directly at the top.', notes: ['The sketch uses a smooth native scroll for brevity; interrupt it on wheel, touch or key input if you animate manually.'] },
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: 'The absolutely positioned pill inside the feed, the highlight and a reduced-motion variant.' },
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'A scroll region, the pill as a real button, and a polite status region.' },
  ]
}

export function prompt(config: NewContentPillConfig): string {
  const { showCount, scrollDuration, highlightMs } = config
  return `Implement a "new content pill" for a feed in its own scroll container.

Behaviour
- New items arrive at the top of the feed. If the container is within 8 px of the top, insert them directly: the new item fades and slides in (about 300 ms, ease-out) and the other items slide down with a FLIP animation.
- If the reader has scrolled further down, do not change the DOM above them. Collect the items in a pending list and show a pill at the top centre of the container: "${showCount ? '↑ 3 new posts' : '↑ New posts'}" ${showCount ? '(the count updates as more arrive, singular for one)' : '(no count)'}. The pill is a real button, absolutely positioned over the container (not fixed), fades and rises in over about 220 ms, and uses visibility: hidden while hidden.
- Activating the pill inserts all pending items above, compensates scrollTop by the height added (set overflow-anchor: none on the container so only your compensation applies), then scrolls smoothly to the top over ${scrollDuration} ms (cancel on wheel, touch or key input) and highlights the new items with a tinted background that fades after ${highlightMs} ms. Then move focus to the first new item (tabindex="-1", preventScroll).
- Announce the count through a visually hidden role="status" region (polite).

Accessibility and performance
- The pill's accessible name equals its visible text; the arrow icon is aria-hidden.
- With prefers-reduced-motion: reduce, jump to the top without animation, fade the pill without movement and insert items with a 120 ms opacity change.
- Animate only transform and opacity; read layout once before and once after each insertion.

Result: the reader's place never moves unexpectedly, and one action catches them up.`
}
