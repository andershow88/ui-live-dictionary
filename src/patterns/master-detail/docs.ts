import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { MasterDetailConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A list–detail (master–detail) layout pairs a list of items with a pane that shows the selected item. When there is room, both are visible side by side. When there is not, the layout collapses into two views: the list, and a detail view that is pushed on top of it with a Back button.',
    howItWorks:
      'One component holds a selected item and, in the narrow layout, the current view. In the wide layout, choosing an item only changes the selection and the detail pane updates in place. In the narrow layout, choosing an item also pushes the detail view in (typically a short slide), moves focus into it and shows a Back button. Back returns to the list, keeps the selection highlighted and returns focus to the list. The decision between the two layouts is made from the width of the component’s own container, not from the screen width.',
    trigger: 'Selecting a list item by click, tap or keyboard; pressing Back in the narrow layout; resizing the container across the breakpoint.',
    whyUseful:
      'Side by side, people can scan and compare items without losing their place. On narrow screens the same content remains usable because each view gets the full width, and the preserved selection tells the user where they were.',
    userExperience: 'Wide: click through messages and read them instantly. Narrow: tap a message, read it full width, tap Back and find the list exactly as you left it.',
    commonlyUsed: ['Email and messaging inboxes', 'Settings screens with categories and details', 'File and document browsers', 'Admin tools with record lists'],
  },
  technical: {
    animationProperties: ['transform: translateX() of the two-pane strip in the narrow layout', 'No animation in the split layout; the detail just changes'],
    implementationTechniques: [
      'One selection state shared by both layouts, so resizing never loses the user’s place',
      'A container-width measurement (ResizeObserver or a container query) to choose between split and stacked layouts',
      'A strip twice as wide as the container with two panes; translateX(-50%) reveals the detail',
      'The inactive pane is made inert so it is neither focusable nor read by screen readers',
      'Focus management: move focus to the detail (Back button) after pushing and to the list after going back',
      'A listbox with aria-activedescendant and Up/Down/Home/End; in the stacked layout Enter opens the highlighted item',
    ],
    suggestedTiming: 'Push and pop: about 250–350 ms. Platform navigation transitions are usually in this range.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) (fast out, soft landing) for the push; the same curve in reverse for Back.',
    performance: [
      'Animate transform on a single strip rather than animating the width of two panes.',
      'Keep both panes mounted so the list keeps its scroll position and the transition has nothing to mount.',
      'Do not re-render the whole list when the selection changes; keep row components cheap.',
    ],
    accessibility: [
      'Use a listbox (or a list of links) for the master; selection must be exposed with aria-selected or aria-current.',
      'In the stacked layout, give the detail a clear Back control with an accessible name such as “Back to inbox”, and restore focus to the list when returning.',
      'Make the hidden pane inert so keyboard and screen reader users never land in an off-screen view.',
      'Do not hide the selection state: the highlighted row after Back is part of orienting the user.',
      'Browser Back should match the visual Back when the detail has its own URL; update the history in a real application.',
    ],
    compatibility: [
      'The inert attribute is part of the HTML standard and supported in current evergreen browsers; for older browsers combine hidden or visibility: hidden with a delay after the transition.',
    ],
  },
  bestPractices: {
    whenToUse: ['People move between many items and need to keep context', 'The detail is a view of the selected item rather than a separate task', 'The same content must work on phones and desktops'],
    whenNotToUse: ['The detail is a long, standalone page that deserves its own URL and layout', 'There are only a handful of items (tabs or an accordion may fit better)'],
    recommendedBehavior: [
      'Select the first item automatically in the split layout so the detail is never empty',
      'Preserve the list’s scroll position and the highlighted item after Back',
      'Choose the breakpoint from the content (the narrowest width at which both panes stay readable)',
      'Keep the same item visible in both layouts when the container is resized',
    ],
    commonMistakes: [
      'Opening every item as a separate page at all sizes, so wide screens lose the side-by-side comparison',
      'Resetting the list (scroll and selection) when going back',
      'Leaving the hidden pane focusable, so Tab moves into content that is off-screen',
      'Using the viewport width instead of the container width, which breaks the layout in panels and previews',
    ],
    mobile: ['On phones the stacked layout is the default. Support the platform back gesture and keep the Back button at least 44 px high.'],
    reducedMotion:
      'With reduced motion the detail replaces the list instantly instead of sliding. Focus still moves to the detail and back, and the highlighted row still marks the position.',
  },
  useCases: [
    { context: 'Email and messaging', example: 'A message list with the open message beside it, collapsing to push navigation on phones.' },
    { context: 'Settings', example: 'Categories on the left and the selected category’s options on the right.' },
    { context: 'Back-office tools', example: 'A customer list with a detail pane that becomes a full-screen view on narrow windows.' },
  ],
  interpretationNote:
    '“Master–detail” is the older name; many platforms now say “list–detail” or “split view”. All describe the same relationship between a list and the detail of its selected item.',
  references: [
    { title: 'Split views', url: 'https://developer.apple.com/design/human-interface-guidelines/split-views', source: 'Apple HIG' },
    { title: 'HTML inert attribute', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert', source: 'MDN' },
    { title: 'ResizeObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver', source: 'MDN' },
    { title: 'Listbox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/listbox/', source: 'WAI-ARIA APG' },
    { title: 'CSS container queries', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries', source: 'MDN' },
  ],
}

function implementation(config: MasterDetailConfig) {
  const { breakpoint, duration, selectFirst } = config
  return [
    {
      id: 'react-ts',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: `One selection, two layouts. Below ${breakpoint} px the panes live in a strip that slides by ${duration} ms; above it they sit side by side.`,
      code: `import { useLayoutEffect, useRef, useState } from 'react'

type Item = { id: string; title: string; body: string }
const BREAKPOINT = ${breakpoint}
const SLIDE_MS = ${duration}

export function ListDetail({ items }: { items: Item[] }) {
  const frame = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const [width, setWidth] = useState(Infinity)
  const [selected, setSelected] = useState<string | null>(${selectFirst ? 'items[0]?.id ?? null' : 'null'})
  const [view, setView] = useState<'list' | 'detail'>('list')
  const stacked = width < BREAKPOINT

  // Measure the component's own container, not the viewport.
  useLayoutEffect(() => {
    const el = frame.current!
    const observer = new ResizeObserver(() => setWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const open = (id: string) => {
    setSelected(id)
    if (stacked) {
      setView('detail')
      queueMicrotask(() => backRef.current?.focus())
    }
  }
  const back = () => {
    setView('list')
    queueMicrotask(() => listRef.current?.focus()) // the selection stays highlighted
  }

  const current = items.find((i) => i.id === selected)

  return (
    <div ref={frame} style={{ overflow: 'hidden' }}>
      <div
        style={{
          display: 'flex',
          width: stacked ? '200%' : '100%',
          transform: stacked && view === 'detail' ? 'translateX(-50%)' : undefined,
          transition: \`transform \${SLIDE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)\`,
        }}
      >
        <div
          ref={listRef}
          role="listbox"
          aria-label="Messages"
          tabIndex={0}
          inert={stacked && view === 'detail'}
          style={{ width: stacked ? '50%' : '40%' }}
        >
          {items.map((item) => (
            <div key={item.id} role="option" aria-selected={item.id === selected} onClick={() => open(item.id)}>
              {item.title}
            </div>
          ))}
        </div>
        <section inert={stacked && view === 'list'} style={{ width: stacked ? '50%' : '60%' }}>
          {stacked && <button ref={backRef} onClick={back}>Back</button>}
          {current ? <article><h2>{current.title}</h2><p>{current.body}</p></article> : <p>Select a message.</p>}
        </section>
      </div>
    </div>
  )
}`,
      notes: ['Add Up/Down/Home/End handling and aria-activedescendant to the listbox, and respect prefers-reduced-motion by setting the transition to none.'],
    },
    {
      id: 'css',
      label: 'CSS container query',
      language: 'css' as const,
      explanation: 'When the layout can be decided in CSS alone, a container query switches the pane arrangement; JavaScript only keeps the selection and the pushed view.',
      code: `.list-detail { container-type: inline-size; overflow: hidden; }
.list-detail__strip { display: flex; width: 200%; transition: transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1); }
.list-detail__strip[data-view='detail'] { transform: translateX(-50%); }
.list-detail__list, .list-detail__detail { width: 50%; }

@container (min-width: ${breakpoint}px) {
  .list-detail__strip { width: 100%; transform: none; }
  .list-detail__list { width: 40%; }
  .list-detail__detail { width: 60%; }
  .back-button { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .list-detail__strip { transition: none; }
}`,
    },
  ]
}

function prompt(config: MasterDetailConfig) {
  return `Build a responsive list–detail (master–detail) layout for an email inbox in React and TypeScript.

Layout: one component with a list of messages (sender, subject, preview, time, unread dot) and a detail pane. Decide between layouts from the width of the component's own container (ResizeObserver or a container query), with a breakpoint of ${config.breakpoint} px.

Wide: the list (about 40 %) and the detail sit side by side. ${config.selectFirst ? 'The first message is selected initially.' : 'Nothing is selected initially and the detail shows a prompt.'} Selecting a message updates the detail in place and marks it as read. Up and Down Arrow, Home and End change the selection.

Narrow: the list fills the width. Selecting a message pushes the detail in as its own view with a slide of ${config.duration} ms (cubic-bezier(0.22, 1, 0.36, 1)), shows a Back button and moves focus to it. Back slides back, keeps the previous message highlighted, and returns focus to the list. Up and Down move the highlight and Enter opens it.

Accessibility: the list is a listbox with aria-activedescendant and aria-selected options; the hidden pane is inert; the Back button's name is "Back to inbox"; targets are at least 24 × 24 px; focus is clearly visible. With prefers-reduced-motion the views change instantly.

Use calm, macOS-like styling with hairline separators and design tokens.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<MasterDetailConfig>)
