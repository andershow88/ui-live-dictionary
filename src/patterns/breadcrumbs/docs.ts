import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { BreadcrumbsConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Breadcrumbs show where the current page sits in a hierarchy as a trail of links, from the root to the current page. When the trail is too long for the available space, middle levels collapse into a “…” button that opens a small list of the hidden levels.',
    howItWorks:
      'The trail is a nav landmark with an ordered list of links. The current page is the last item and is marked with aria-current="page"; the chevrons or slashes between items are decorative and hidden from assistive technology. To fit a narrow container, the natural width of every item is measured once and the smallest number of middle items that makes the trail fit is moved into a disclosure, while the first item and the last items always stay visible.',
    trigger: 'Clicking an ancestor to navigate, or the “…” button to reveal collapsed levels. The container width decides what collapses.',
    whyUseful:
      'A breadcrumb trail tells users where they are and gives them a one-click way to go up any number of levels. Collapsing the middle keeps the start (the context) and the end (the current page) visible on narrow screens.',
    userExperience:
      'On a wide container the whole path is visible. As it narrows, the middle levels disappear one at a time behind “…”, the current page never disappears, and every hidden level is still reachable from the menu.',
    commonlyUsed: ['File and document browsers', 'E-commerce category pages', 'Admin consoles and settings trees', 'Documentation sites'],
  },
  technical: {
    animationProperties: ['None required; collapsing is a layout change. The menu uses transform and opacity.'],
    implementationTechniques: [
      'nav with aria-label="Breadcrumb" containing an ordered list (ol)',
      'aria-current="page" on the last item',
      'Decorative separators with aria-hidden="true" (or CSS-generated content)',
      'A hidden measuring row plus ResizeObserver to compute how many items to collapse',
      'A disclosure button (aria-expanded, aria-controls) that reveals a list of links',
    ],
    suggestedTiming: 'No animation for the collapse itself; if you animate the disclosure, 120–160 ms of opacity and a small scale is enough.',
    suggestedEasing: 'Ease-out for the disclosure; none for the collapse.',
    performance: [
      'Measure the natural widths once (and when fonts or labels change) instead of on every resize event; recompute the collapse count from the cached widths.',
      'Observe the container with ResizeObserver rather than listening to window resize, so the trail responds to its own container.',
      'Do not read layout inside a loop; one read for all items is enough.',
    ],
    accessibility: [
      'Wrap the trail in a nav landmark with an accessible name such as “Breadcrumb”, and use an ordered list so the hierarchy is exposed.',
      'Mark the current page with aria-current="page"; it can be a link or plain text.',
      'Hide purely decorative separators from assistive technology.',
      'The “…” button needs an accessible name that says what it reveals (for example “Show 3 hidden levels”) and aria-expanded.',
      'Keep every collapsed item reachable with the keyboard; the demonstration uses a disclosure with links rather than a menu role, so no menu keyboard model is needed.',
    ],
    compatibility: [
      'ResizeObserver is available in current browsers. Where it is missing, fall back to recomputing on window resize.',
      'A CSS-only truncation of the last item with text-overflow: ellipsis works everywhere; the collapse into a menu needs JavaScript.',
    ],
  },
  bestPractices: {
    whenToUse: ['Hierarchies that are three or more levels deep', 'Sites and apps where users arrive on deep pages directly', 'As a secondary aid next to primary navigation'],
    whenNotToUse: ['Flat sites with one or two levels', 'Linear flows such as checkouts (use a stepper)', 'As the only navigation'],
    recommendedBehavior: [
      'Keep the root and the current page visible; collapse the middle first.',
      'Make every item except the current page a link and keep link text short.',
      'Move focus to the new page heading after navigating from a breadcrumb in a single-page app.',
      'Truncate a very long current-page title with an ellipsis rather than letting it wrap.',
    ],
    commonMistakes: [
      'Letting the trail wrap onto several lines or clip the current page',
      'Using breadcrumbs to show the visited history instead of the hierarchy',
      'Separators that are read aloud by screen readers',
      'A “…” button without an accessible name or state',
    ],
    mobile: [
      'Show only the parent (a “back to Campaigns” link) or collapse to the root, “…” and the current page. Keep tap targets at least 24 by 24 CSS pixels with a visible focus indicator.',
    ],
    reducedMotion:
      'The collapse has no motion to remove. With reduced motion the disclosure opens with a short fade instead of a scale.',
  },
  useCases: [
    { context: 'File browsers', example: 'Workspace / Marketing / 2026 / Campaigns / Q4 Launch / Assets, collapsing as the pane narrows.' },
    { context: 'E-commerce', example: 'Home / Outdoor / Tents / Backpacking Tents above a product list.' },
    { context: 'Documentation', example: 'Guides / Components / Navigation / Breadcrumbs.' },
  ],
  interpretationNote:
    'The demonstration is a file browser inside a container whose width you can change by dragging its handle (or with the arrow keys). Only the path to “Assets” has folders you can open; the other rows are static. The Baseline shows the plain trail that wraps or is clipped.',
  references: [
    { title: 'Breadcrumb Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/', source: 'WAI-ARIA APG' },
    { title: 'Breadcrumbs: 11 Design Guidelines for Desktop and Mobile', url: 'https://www.nngroup.com/articles/breadcrumbs/', source: 'Nielsen Norman Group' },
    { title: 'aria-current', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current', source: 'MDN' },
    { title: 'ResizeObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver', source: 'MDN' },
  ],
}

function implementation(config: BreadcrumbsConfig): ImplementationExample[] {
  const { tailItems, separator } = config
  const sep = separator === 'slash' ? '/' : '›'
  return [
    {
      id: 'collapse',
      label: 'Collapse logic (TypeScript)',
      language: 'ts',
      explanation: 'Pure function: given the natural widths of all items and the available width, return how many middle items go into the “…” menu.',
      code: `export function computeCollapse(
  widths: number[],            // natural width of every item, root first
  available: number,           // width of the container
  { separator, ellipsis, tail = ${tailItems} }: { separator: number; ellipsis: number; tail?: number },
): number {
  const count = widths.length
  if (count < 3 || available <= 0) return 0
  const maxHidden = Math.max(0, count - 1 - Math.max(1, tail)) // root and the last \`tail\` items stay
  const sum = (from: number, to: number) => widths.slice(from, to).reduce((a, b) => a + b, 0)

  for (let hidden = 0; hidden <= maxHidden; hidden++) {
    const visible = count - hidden
    const separators = hidden === 0 ? count - 1 : visible
    const total = widths[0] + sum(1 + hidden, count) + separators * separator + (hidden ? ellipsis : 0)
    if (total <= available) return hidden
  }
  return maxHidden // still too wide: truncate the current page with CSS
}`,
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A breadcrumb trail that measures its items once, observes its container and collapses the middle into a disclosure.',
      code: `import { useId, useLayoutEffect, useRef, useState } from 'react'
import { computeCollapse } from './computeCollapse'

type Crumb = { label: string; href: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const id = useId()
  const bar = useRef<HTMLDivElement>(null)
  const measure = useRef<HTMLOListElement>(null)
  const [widths, setWidths] = useState<number[]>([])
  const [available, setAvailable] = useState(0)
  const [open, setOpen] = useState(false)

  useLayoutEffect(() => {
    const row = measure.current!
    const read = () => setWidths([...row.children].map((child) => (child as HTMLElement).offsetWidth))
    read()
    const observer = new ResizeObserver(read) // fonts or labels changed
    observer.observe(row)
    return () => observer.disconnect()
  }, [items])

  useLayoutEffect(() => {
    const element = bar.current!
    const read = () => setAvailable(element.clientWidth)
    read()
    const observer = new ResizeObserver(read)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const hidden = widths.length === items.length ? computeCollapse(widths, available, { separator: 18, ellipsis: 30, tail: ${tailItems} }) : 0
  const last = items.length - 1
  const visible = items.map((item, index) => ({ item, index })).filter(({ index }) => index === 0 || index > hidden)

  return (
    <div ref={bar} style={{ position: 'relative' }}>
      <nav aria-label="Breadcrumb">
        <ol style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
          {visible.map(({ item, index }) => (
            <li key={item.href} style={{ display: 'flex', alignItems: 'center', minWidth: index === last ? 0 : undefined }}>
              <a
                href={item.href}
                aria-current={index === last ? 'page' : undefined}
                style={index === last ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } : undefined}
              >
                {item.label}
              </a>
              {index < last ? <span aria-hidden="true">${sep}</span> : null}
              {index === 0 && hidden > 0 ? (
                <>
                  <button type="button" aria-label={\`Show \${hidden} hidden levels\`} aria-expanded={open} aria-controls={\`\${id}-more\`} onClick={() => setOpen(!open)}>…</button>
                  <span aria-hidden="true">${sep}</span>
                  <ul id={\`\${id}-more\`} hidden={!open} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
                    {items.slice(1, 1 + hidden).map((hiddenItem) => (
                      <li key={hiddenItem.href}><a href={hiddenItem.href}>{hiddenItem.label}</a></li>
                    ))}
                  </ul>
                </>
              ) : null}
            </li>
          ))}
        </ol>
      </nav>

      {/* Measuring row: same typography, never visible or exposed. */}
      <ol ref={measure} aria-hidden="true" style={{ position: 'absolute', visibility: 'hidden', display: 'flex', width: 'max-content' }}>
        {items.map((item) => (
          <li key={item.href} style={{ whiteSpace: 'nowrap', padding: '0 6px' }}>{item.label}</li>
        ))}
      </ol>
    </div>
  )
}`,
      dependencies: ['react'],
      notes: [
        'Close the disclosure on Escape and on an outside click, and return focus to the “…” button after Escape.',
        'In a real app the links are your router’s links; the demonstration prevents navigation and swaps its own content instead.',
      ],
    },
    {
      id: 'css',
      label: 'CSS (no JavaScript)',
      language: 'css',
      explanation: 'If you never need the middle collapsed into a menu, CSS alone can keep the trail on one line and truncate the current page.',
      code: `nav[aria-label='Breadcrumb'] ol {
  display: flex;
  align-items: center;
  min-width: 0;
  list-style: none;
  margin: 0;
  padding: 0;
}
nav[aria-label='Breadcrumb'] li { display: flex; align-items: center; flex-shrink: 0; }
nav[aria-label='Breadcrumb'] li:last-child { flex-shrink: 1; min-width: 0; }
nav[aria-label='Breadcrumb'] li:not(:last-child)::after {
  content: '${sep}';          /* CSS-generated separators are not part of the link text */
  padding: 0 6px;
  color: var(--text-tertiary);
}
nav[aria-label='Breadcrumb'] [aria-current='page'] {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
}`,
    },
  ]
}

function prompt(config: BreadcrumbsConfig) {
  return `Build a responsive breadcrumb trail that collapses its middle levels into a "…" menu.

Content: a deep path, for example Workspace / Marketing / 2026 / Campaigns / Q4 Launch / Assets, shown above a folder view. Clicking an ancestor navigates (the trail is shortened to that level, the folder view changes and focus moves to the new page heading; announce the change in a polite live region).

Semantics: a nav element with aria-label="Breadcrumb" containing an ordered list. Every item except the last is a link; the last item has aria-current="page". Separators (${config.separator === 'slash' ? 'slashes' : 'chevrons'}) are decorative and hidden from assistive technology.

Responsive behaviour: the trail lives in a container whose width can change (a draggable handle or the arrow keys on a slider-role handle). Measure the natural width of every item once with a hidden row and observe the container with ResizeObserver. Always keep the first item and the last ${config.tailItems} item(s); collapse the smallest number of middle items, starting with the one after the root, into a "…" icon button. The button has aria-expanded, aria-controls and a name like "Show 3 hidden levels"; it reveals a small list of links to the hidden levels (a disclosure, not a menu role). Escape or an outside click closes it, Escape returns focus to the button. If the trail still does not fit, truncate the current page with an ellipsis instead of wrapping.

Comparison: the baseline is the same list of links in a flex-wrap row (${config.baselineStyle === 'clip' ? 'here clipped with overflow: hidden' : 'here wrapping onto several lines'}), which wraps or hides the current page when space runs out.

Visuals: tokens only, 24 px minimum targets, a visible focus ring, no animation for the collapse itself; the menu appears with a short scale and fade (a fade only for prefers-reduced-motion).

Result: the user always sees where they are and can reach every ancestor with a click or the keyboard.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<BreadcrumbsConfig>)
