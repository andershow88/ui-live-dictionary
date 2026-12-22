import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { InfiniteScrollConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Infinite scroll appends the next page of a list automatically when the user approaches the end of the loaded content, so a long collection reads as one continuous feed instead of a series of numbered pages.',
    howItWorks:
      'An invisible sentinel element sits after the last item. An IntersectionObserver, whose root is the scroll container rather than the browser viewport, reports when the sentinel comes within a prefetch margin of the visible area. The component then requests the next page, shows skeleton rows of the same height as real rows, and fades the new items in below the existing ones. When the data runs out, an end-of-list message replaces the loading affordance.',
    trigger: 'Scrolling until a sentinel at the end of the list comes into view of the scroll container.',
    whyUseful:
      'Browsing feels continuous: there is no page-turn decision, no reload and no lost scroll position. It suits content that is explored rather than searched for.',
    userExperience:
      'The list keeps going as you read. A short skeleton appears at the bottom, new items fade in, and the part you were reading never moves.',
    commonlyUsed: ['Social and activity feeds', 'Notification and update streams', 'Image and video galleries', 'Search results in exploratory products'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translateY()', 'Skeleton pulse (only while loading)'],
    implementationTechniques: [
      'IntersectionObserver with root set to the scroll container and a bottom rootMargin as the prefetch distance',
      'A single in-flight request guard so the sentinel cannot trigger the same page twice',
      'Skeleton rows with the exact height of real rows so the loading state causes no layout shift',
      'Re-creating the observer after every load, so a sentinel that is still visible triggers the next page',
      'A visible Load more button as keyboard and fallback path, optionally taking over after a few automatic loads',
      'A polite live region that announces how many items were added',
    ],
    suggestedTiming: 'Prefetch 100–400 px before the end so the next page is often ready on arrival; fade new rows in over about 300 ms with a 40–50 ms stagger.',
    suggestedEasing: 'Ease-out (for example cubic-bezier(0.22, 1, 0.36, 1)) for the fade and the small upward movement.',
    performance: [
      'Observer callbacks run off the scroll handler path: no scroll listeners and no layout reads per scroll event.',
      'Animate only opacity and transform on the new rows.',
      'The DOM grows with every page. For very long feeds combine this pattern with list virtualization or remove far-away pages.',
    ],
    accessibility: [
      'Provide a real Load more button: it gives keyboard and screen reader users a deterministic way to continue and works if the observer never fires.',
      'Announce loaded items through a polite live region ("5 more updates loaded. Showing 15 of 25") and set aria-busy on the list while loading.',
      'Keep footer content outside the scroll region so it stays reachable; an endlessly growing page pushes a footer out of reach.',
      'Do not move focus when items are appended, and keep the scroll position stable.',
      'Make the end of the list explicit so people know there is nothing more to find.',
    ],
    compatibility: ['IntersectionObserver is widely available in current browsers; feature-detect it and fall back to the Load more button.'],
  },
  bestPractices: {
    whenToUse: ['Exploratory browsing where users scan rather than look for a specific item', 'Chronological feeds and streams', 'Touch interfaces where tapping page numbers is awkward'],
    whenNotToUse: [
      'Goal-oriented tasks where people need to return to a position or compare items across pages',
      'Content with an important footer that must stay reachable',
      'Tables and data sets that users sort, filter or jump within; use pagination or a virtualized list',
    ],
    recommendedBehavior: [
      'Use a prefetch margin so the next page arrives before the user reaches the end',
      'Reserve space with skeleton rows of the real row height',
      'Offer a Load more button, and consider switching to it after a few automatic loads',
      'Keep the scroll position and URL state restorable when the user navigates away and back',
      'Show an end-of-list message',
    ],
    commonMistakes: [
      'Observing the browser viewport when the list scrolls inside a container (the root option must be the container)',
      'Triggering several requests for the same page because the sentinel stays visible',
      'Placing a footer after the list so it can never be reached',
      'Replacing items or changing their height while loading, which makes the content jump',
      'Announcing nothing, so screen reader users do not know that more content arrived',
    ],
    mobile: ['Touch scrolling feels natural for feeds. Keep rows at least 44 px tall, avoid nested scrolling traps, and keep the Load more button large enough to tap.'],
    reducedMotion:
      'With reduced motion, new rows appear with a short opacity fade of about 120 ms and no movement or stagger, and the loading skeleton does not pulse.',
  },
  useCases: [
    { context: 'Activity feeds', example: 'A changelog or status feed that loads older updates as you read down.' },
    { context: 'Media libraries', example: 'A photo grid that loads the next row of thumbnails near the bottom.' },
    { context: 'Search', example: 'Exploratory results where a Load more button takes over after a few automatic pages.' },
  ],
  interpretationNote:
    'The demo scrolls inside its own container, so the sentinel is observed with that container as the observer root. In a full page the root is normally the viewport (root: null).',
  references: [
    { title: 'Infinite Scrolling Is Not for Every Website', url: 'https://www.nngroup.com/articles/infinite-scrolling/', source: 'Nielsen Norman Group' },
    { title: 'Infinite Scrolling: When to Use It, When to Avoid It', url: 'https://www.nngroup.com/articles/infinite-scrolling-tips/', source: 'Nielsen Norman Group' },
    { title: 'Intersection Observer API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

export function implementation(config: InfiniteScrollConfig): ReturnType<DocsModule<InfiniteScrollConfig>['implementation']> {
  const { pageSize, pages, latency, prefetch, autoLoads } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A feed that observes a sentinel inside its own scroll container, shows skeleton rows while a page loads and falls back to a button after the configured number of automatic loads.',
      code: `import { useEffect, useRef, useState } from 'react'

const PAGE_SIZE = ${pageSize}
const TOTAL = ${pageSize * pages}
const PREFETCH_PX = ${prefetch}
const AUTO_LOADS = ${autoLoads}   // automatic loads before the button takes over

type Update = { id: string; title: string }

// Stand-ins for your own components. A row can take the focus from the script: it moves there from the button.
const UpdateRow = ({ item }: { item: Update }) => <li tabIndex={-1}>{item.title}</li>
const SkeletonRows = ({ count }: { count: number }) => <div aria-hidden="true">{Array.from({ length: count }, (_, i) => <div key={i} className="skeleton-row" />)}</div>

export function Feed({ fetchPage }: { fetchPage: (offset: number, limit: number) => Promise<Update[]> }) {
  const scroller = useRef<HTMLDivElement>(null)
  const sentinel = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)
  const mounted = useRef(true)
  const focusFrom = useRef<number | null>(null)
  const [items, setItems] = useState<Update[]>([])
  const [loading, setLoading] = useState(false)
  const [autoUsed, setAutoUsed] = useState(0)
  const [message, setMessage] = useState('')
  const done = items.length >= TOTAL

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  // The button is replaced by skeleton rows while loading, so the focus waits on the list and then moves to the first new row.
  useEffect(() => {
    const from = focusFrom.current
    focusFrom.current = null
    // Whoever has gone somewhere else in the meantime stays there.
    if (from !== null && document.activeElement === scroller.current) scroller.current?.querySelectorAll<HTMLElement>('li')[from]?.focus()
  }, [items.length])

  async function loadMore(auto: boolean) {
    if (inFlight.current || done) return
    inFlight.current = true
    setLoading(true)
    if (auto) setAutoUsed((n) => n + 1)
    else { scroller.current?.focus(); focusFrom.current = items.length }
    try {
      const next = await fetchPage(items.length, PAGE_SIZE)   // about ${latency} ms in the demo
      if (!mounted.current) return
      setItems((current) => [...current, ...next])
      setMessage(\`\${next.length} more updates loaded.\`)
    } finally {
      inFlight.current = false      // also after a failed request, so the button works again
      if (mounted.current) setLoading(false)
    }
  }

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return            // the button still works
    if (!scroller.current || !sentinel.current || loading || done || autoUsed >= AUTO_LOADS) return
    const observer = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && loadMore(true),
      { root: scroller.current, rootMargin: \`0px 0px \${PREFETCH_PX}px 0px\` },
    )
    observer.observe(sentinel.current)
    return () => observer.disconnect()      // re-created after every load: a still-visible sentinel fires again
  })

  return (
    <>
      <div ref={scroller} role="region" aria-label="Updates" tabIndex={0} className="feed">
        <ul aria-busy={loading}>{items.map((item) => <UpdateRow key={item.id} item={item} />)}</ul>
        <div ref={sentinel} aria-hidden="true" style={{ height: 1 }} />
        {loading ? <SkeletonRows count={3} /> : done ? <p>You’re all caught up</p> : <button onClick={() => loadMore(false)}>Load more updates</button>}
      </div>
      <footer>…</footer>
      <p role="status" aria-live="polite" className="sr-only">{message}</p>
    </>
  )
}`,
    },
    {
      id: 'fade',
      label: 'Fade-in with WAAPI',
      language: 'ts',
      explanation: 'Animate only the rows that were just appended, once, with a short stagger. Use opacity only when reduced motion is requested.',
      code: `const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

export function fadeInRows(rows: HTMLElement[]) {
  rows.forEach((row, i) => {
    row.animate(
      reduce
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: reduce ? 120 : 320, delay: reduce ? 0 : i * 45, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
    )
  })
}`,
    },
  ]
}

export function prompt(config: InfiniteScrollConfig): string {
  const { pageSize, pages, latency, prefetch, autoLoads } = config
  return `Build an "Infinite Scroll" feed component in React and TypeScript.

Behaviour
- The feed scrolls inside its own container (overflow-y: auto, role="region" with an accessible name, tabIndex 0). It starts with ${pageSize * 2} items and holds ${pageSize * pages} items in total, loaded ${pageSize} at a time.
- Place an invisible sentinel (height 1 px, aria-hidden) after the last item and observe it with an IntersectionObserver whose root is the scroll container and whose rootMargin is "0px 0px ${prefetch}px 0px". Re-create the observer after every load so a sentinel that is still visible triggers the next page. Guard against concurrent requests.
- While a page loads (about ${latency} ms) show skeleton rows with exactly the height of real rows and set aria-busy on the list. Then fade the new rows in (opacity and an 8 px upward movement, 320 ms, ease-out, 45 ms stagger). Content above must never move.
- After ${autoLoads} automatic loads stop observing and rely on a "Load more updates" button. The button must always exist as the keyboard and fallback path; if IntersectionObserver is unavailable only the button works.
- At the end show "You're all caught up" instead of the button.
- Keep the footer outside the scroll container so it stays reachable.

Accessibility
- Announce each load in a polite live region, for example "${pageSize} more updates loaded. Showing ${pageSize * 3} of ${pageSize * pages}" after the first load, which starts from two pages.
- Do not move focus when items are appended. All controls have visible focus styles and targets of at least 24 x 24 px.
- With prefers-reduced-motion: reduce use a 120 ms opacity fade only, without movement, stagger or skeleton pulse.

Performance
- No scroll event listeners. Animate only opacity and transform. For very long feeds mention that virtualization or removing far-away pages is needed.`
}
