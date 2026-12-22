import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { VirtualizedListConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'List virtualization (also called windowing) renders only the rows that are inside, or close to, the visible part of a scroll container. A spacer gives the container the height of the full list, so the scrollbar behaves as if every row existed.',
    howItWorks:
      'From the scroll offset, the row height and the container height the component computes the first and last visible index, widens that range by an overscan, and mounts only those rows. Each row is absolutely positioned at index × row height inside a spacer element whose height is count × row height. Keys are the item indices, so rows that stay in the window keep their DOM nodes while scrolling.',
    trigger: 'Scrolling the container or moving the active row with the keyboard.',
    whyUseful:
      'The cost of rendering, layout and memory depends on the number of mounted rows instead of the size of the data set, so lists with tens of thousands of entries scroll smoothly.',
    userExperience:
      'It looks like an ordinary long list. Only a side panel (here, for demonstration) reveals that around twenty rows exist at a time.',
    commonlyUsed: ['Transaction and audit logs', 'Large tables and data grids', 'Chat history and activity streams', 'File pickers and long select menus'],
  },
  technical: {
    animationProperties: ['transform: translateY() for row positioning', 'No animation is required by the technique itself'],
    implementationTechniques: [
      'Window calculation: start = floor(scrollTop / rowHeight) − overscan, end = ceil((scrollTop + viewport) / rowHeight) + overscan',
      'A spacer element with the full scroll height and absolutely positioned rows',
      'Stable keys (item id or index) so rows that stay in the window are reused',
      'ResizeObserver on the container to keep the viewport height current',
      'Overscan rows to avoid blank areas during fast scrolling',
      'Keeping the active (focused) row mounted even when it leaves the window',
      'Variable heights: measure rendered rows with ResizeObserver, cache the measurements, and keep an offset table (or estimate unmeasured rows)',
      'Scroll anchoring: when rows above the viewport change height, adjust scrollTop by the difference so content does not jump',
    ],
    suggestedTiming: 'No timing is involved. Use an overscan of a few rows (2–10); larger values cost more renders, smaller values risk blank areas on fast scrolling.',
    suggestedEasing: 'Not applicable. If keyboard navigation scrolls smoothly, respect prefers-reduced-motion.',
    performance: [
      'Work per scroll event is proportional to the window size, not the item count.',
      'Avoid recreating row components with new keys on every scroll; keep keys stable.',
      'Browsers limit the maximum height of an element; for millions of rows scale the scroll position or page the data.',
      'content-visibility: auto is a lighter alternative that lets the browser skip rendering off-screen rows while keeping them in the DOM; it keeps find-in-page working but does not reduce DOM size.',
    ],
    accessibility: [
      'Set aria-setsize and aria-posinset on rows (or use a table with aria-rowcount and aria-rowindex), because the DOM contains only a small part of the set.',
      'Use the listbox pattern with aria-activedescendant or roving focus; keep the active element mounted so assistive technology can refer to it.',
      'Native find-in-page cannot find text in rows that are not rendered. Offer an in-app search, or consider content-visibility if all rows must stay searchable.',
      'Provide keyboard navigation (arrows, Page Up/Down, Home, End) that scrolls the active row into view inside the container.',
      'Do not rely on the scrollbar alone: expose position information such as "Row 1,204 of 10,000".',
    ],
    compatibility: ['ResizeObserver is available in current browsers. For content-visibility, feature-detect it with CSS.supports("content-visibility", "auto") and treat it as progressive enhancement.'],
  },
  bestPractices: {
    whenToUse: ['Thousands of homogeneous rows', 'Logs, ledgers and tables where the user scrolls and scans', 'Lists where each row is expensive to render'],
    whenNotToUse: [
      'Short lists, where the added complexity buys nothing',
      'Content that users search with the browser’s find-in-page',
      'Layouts whose row heights cannot be estimated or measured reliably',
    ],
    recommendedBehavior: [
      'Use fixed row heights when possible; they make the maths exact',
      'Keep the focused or selected row mounted',
      'Provide in-app search and filters for unmounted content',
      'Test with real data, long text and fast scrolling',
      'Combine with server-side paging when the data set is too large to hold in memory',
    ],
    commonMistakes: [
      'Using the array index as key while the data is sorted or filtered',
      'Forgetting aria-setsize and aria-posinset',
      'Measuring layout inside a scroll handler for every row',
      'Too little overscan, which shows blank rows when scrolling quickly',
      'Virtualizing lists that are small enough to render directly',
    ],
    mobile: ['Touch scrolling with momentum is fast; use a higher overscan on touch devices and avoid heavy row content. Keep rows at least 44 px tall for touch.'],
    reducedMotion:
      'The technique itself involves no animation, so there is no separate reduced-motion rendering. If keyboard navigation scrolls smoothly, switch to instant scrolling when prefers-reduced-motion: reduce is set.',
  },
  useCases: [
    { context: 'Banking and finance', example: 'A statement with tens of thousands of transactions.' },
    { context: 'Developer tools', example: 'A log viewer streaming thousands of lines.' },
    { context: 'Data administration', example: 'A user or product table with large imports.' },
  ],
  references: [
    { title: 'Virtualize large lists with react-window', url: 'https://web.dev/articles/virtualize-long-lists-react-window', source: 'web.dev' },
    { title: 'content-visibility', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/content-visibility', source: 'MDN' },
    { title: 'ResizeObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver', source: 'MDN' },
    { title: 'Listbox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/listbox/', source: 'WAI-ARIA APG' },
  ],
}

export function implementation(config: VirtualizedListConfig): ReturnType<DocsModule<VirtualizedListConfig>['implementation']> {
  const { itemCount, rowHeight, overscan } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A minimal fixed-height virtualized listbox: spacer, absolutely positioned rows, overscan and keyboard navigation that keeps the active row mounted.',
      code: `import { useLayoutEffect, useRef, useState } from 'react'

const ITEM_COUNT = ${itemCount}
const ROW_HEIGHT = ${rowHeight}   // px
const OVERSCAN = ${overscan}      // rows above and below the viewport

export function VirtualList({ renderRow }: { renderRow: (index: number) => React.ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewport, setViewport] = useState(0)
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const el = scroller.current!
    setViewport(el.clientHeight)
    const observer = new ResizeObserver(() => setViewport(el.clientHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const first = Math.floor(scrollTop / ROW_HEIGHT)
  const last = Math.ceil((scrollTop + viewport) / ROW_HEIGHT) - 1
  const start = Math.max(0, first - OVERSCAN)
  const end = Math.min(ITEM_COUNT - 1, last + OVERSCAN)
  const indices = Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i)
  if (active < start || active > end) indices.push(active)          // keep the active row mounted

  function move(next: number) {
    const index = Math.max(0, Math.min(ITEM_COUNT - 1, next))
    setActive(index)
    const el = scroller.current!
    const top = index * ROW_HEIGHT
    if (top < el.scrollTop) el.scrollTop = top
    else if (top + ROW_HEIGHT > el.scrollTop + el.clientHeight) el.scrollTop = top + ROW_HEIGHT - el.clientHeight
  }

  return (
    <div
      ref={scroller}
      role="listbox"
      aria-label="Transactions"
      aria-activedescendant={\`row-\${active}\`}
      tabIndex={0}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      onKeyDown={(e) => {
        const page = Math.max(1, Math.floor(viewport / ROW_HEIGHT) - 1)
        const keys: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, PageDown: active + page, PageUp: active - page, Home: 0, End: ITEM_COUNT - 1 }
        if (Object.hasOwn(keys, e.key)) { e.preventDefault(); move(keys[e.key]) }
      }}
      style={{ height: 420, overflowY: 'auto' }}
    >
      <div role="presentation" style={{ position: 'relative', height: ITEM_COUNT * ROW_HEIGHT }}>
        {indices.map((index) => (
          <div
            key={index}
            id={\`row-\${index}\`}
            role="option"
            aria-selected={index === active}
            aria-posinset={index + 1}
            aria-setsize={ITEM_COUNT}
            style={{ position: 'absolute', left: 0, right: 0, height: ROW_HEIGHT, transform: \`translateY(\${index * ROW_HEIGHT}px)\` }}
          >
            {renderRow(index)}
          </div>
        ))}
      </div>
    </div>
  )
}`,
    },
    {
      id: 'content-visibility',
      label: 'CSS content-visibility',
      language: 'css',
      explanation: 'A lighter alternative for moderately long lists: the rows stay in the DOM (find-in-page keeps working) but the browser skips rendering work for rows that are off-screen.',
      code: `.row {
  content-visibility: auto;
  contain-intrinsic-size: auto ${rowHeight}px;   /* reserves space; "auto" remembers the real size once rendered */
}`,
      notes: ['It does not reduce the number of DOM nodes, so very large lists still need real virtualization.'],
    },
  ]
}

export function prompt(config: VirtualizedListConfig): string {
  const { itemCount, rowHeight, overscan } = config
  return `Build a "Virtualized List" (list windowing) component in React and TypeScript.

Content: a transactions list with ${itemCount.toLocaleString('en-US')} rows (id, merchant, category/time, amount with tabular numbers), rendered inside its own scroll container (overflow-y: auto).

Technique
- Fixed row height of ${rowHeight} px. A spacer element has height count × row height; rows are absolutely positioned with transform: translateY(index × rowHeight).
- Compute the visible range from scrollTop and the container height (ResizeObserver), widen it by an overscan of ${overscan} rows above and below, and render only that range. Use stable keys (the item index or id).
- Keep the active row mounted even if it leaves the window.
- Show in a side panel which range is mounted ("Rendered rows: 18 of ${itemCount.toLocaleString('en-US')}"), the overscan and the scroll height.

Accessibility
- role="listbox" with aria-activedescendant, rows role="option" with aria-posinset and aria-setsize (the DOM holds only a few rows).
- ArrowUp/ArrowDown move the active row, PageUp/PageDown move by a page, Home/End jump to the ends; the active row is scrolled into view inside the container by setting scrollTop (never scrollIntoView on the page).
- Visible focus indicator for the active row; mention that browser find-in-page cannot see unmounted rows and offer in-app search.

Document how to extend it for variable row heights (measure with ResizeObserver, cache sizes, adjust scrollTop to keep scroll anchoring) and mention content-visibility: auto as a lighter alternative.`
}
