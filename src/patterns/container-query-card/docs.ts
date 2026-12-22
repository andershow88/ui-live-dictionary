import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { ContainerQueryConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A container-query card is a component that chooses its own layout from the width of the container it is placed in, not from the width of the browser window. The same card can be stacked in a narrow sidebar, compact in a grid cell and horizontal in a wide column.',
    howItWorks:
      'The card’s wrapper is declared as a query container (container-type: inline-size). Rules inside an @container block then respond to the wrapper’s width. As the container grows or shrinks, the browser re-evaluates the conditions and the card switches between its stacked, compact and horizontal layouts without any JavaScript.',
    trigger: 'A change of the container’s inline size: a resized panel, a different grid column count, a sidebar opening or a split view being dragged.',
    whyUseful:
      'Components stay reusable. A viewport media query only knows the window, so a card placed in a narrow sidebar on a wide screen still picks its wide layout and breaks. A container query lets the component describe its own breakpoints once and behave correctly wherever it is used.',
    userExperience: 'The card always looks intentionally composed for the space it has: media on top when narrow, media beside the text when there is room, secondary details appearing as width allows.',
    commonlyUsed: ['Product and profile cards in grids and sidebars', 'Dashboard widgets that can be resized or rearranged', 'Design-system components shared across layouts', 'Content in resizable panels and split views'],
  },
  technical: {
    animationProperties: ['No animation is required: the layout switches when a width threshold is crossed', 'Optional: transition individual properties such as padding if a smoother change is wanted'],
    implementationTechniques: [
      'container-type: inline-size on the wrapper, optionally with container-name',
      '@container (min-width: 320px) { … } rules for the compact layout and another threshold for the horizontal layout',
      'Tailwind CSS 4 exposes the same feature as @container on the wrapper and @xs: / @lg: variants on children',
      'Design the stacked layout first, then add rules as the container grows (mobile first, but relative to the container)',
      'Do not query the container from within itself: the elements being styled must be descendants of the query container',
    ],
    suggestedTiming: 'Not time based. Choose breakpoints from the content: where a layout starts to look cramped, not from device widths.',
    suggestedEasing: 'None needed. If you transition properties between layouts, keep it short (100–200 ms) with an ease-out curve.',
    performance: [
      'Size containment (inline-size) lets the browser evaluate container queries without measuring descendants first, but it also means the container cannot size itself from its content’s inline size; give it a width from its parent.',
      'Resizing a container re-evaluates its queries on layout; keep the number of nested query containers small.',
    ],
    accessibility: [
      'Do not hide essential information in narrow layouts; reduce secondary details instead.',
      'Keep reading order and focus order identical in every layout: change layout with CSS, not by reordering the DOM.',
      'Targets must stay at least 24 × 24 CSS pixels in the narrowest layout.',
      'Text should reflow without horizontal scrolling when the container is narrow (WCAG reflow guidance applies to the content, whichever query switches it).',
    ],
    compatibility: [
      'Container queries are part of CSS and available in current evergreen browsers; check your support targets before relying on them.',
      'For browsers without support, the base (stacked) styles outside any @container rule act as the fallback.',
    ],
  },
  bestPractices: {
    whenToUse: ['A component appears in places of different widths', 'The component, not the page, owns the decision of how it lays out', 'Cards live in resizable panels, sidebars or dashboards'],
    whenNotToUse: ['Page-level structure such as the number of columns of the whole page (a viewport media query fits better)', 'Properties of the viewport itself, such as orientation or user preferences like prefers-reduced-motion'],
    recommendedBehavior: [
      'Put the container on a wrapper, not on the element whose layout you want to change',
      'Start with the narrowest layout as the default and add rules for larger containers',
      'Pick breakpoints from where the content breaks, and keep them to two or three',
      'Test with a resizable preview so the transitions between layouts are visible',
    ],
    commonMistakes: [
      'Using viewport media queries for components, which makes cards break inside narrow containers',
      'Putting container-type on the same element that the @container rule styles (it can only style descendants)',
      'Forgetting that inline-size containment removes intrinsic width, leaving a zero-width container in shrink-to-fit parents',
      'Hiding important content, not only decoration, in the narrow layout',
    ],
    mobile: ['The same card works in a single full-width column and in a multi-column grid without separate mobile and desktop versions.'],
    reducedMotion: 'The layout switch is an instant change driven by the container width, so there is nothing to remove. In the demo the resize itself is controlled by the pointer or keyboard, and no easing or momentum is added.',
  },
  useCases: [
    { context: 'E-commerce', example: 'A product card that is stacked in a three-column grid and horizontal in a single-column list.' },
    { context: 'Dashboards', example: 'A widget that shows a number only when small and adds a chart and legend when enlarged.' },
    { context: 'Design systems', example: 'A profile card that can be dropped into a sidebar, a modal or a full page without extra variants.' },
  ],
  interpretationNote:
    '“Container Query Card” is a descriptive name: the platform feature is called container queries, and this entry shows its most common application, a card component that restructures itself.',
  references: [
    { title: 'CSS container queries', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries', source: 'MDN' },
    { title: 'ResizeObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver', source: 'MDN' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
  ],
}

function implementation(config: ContainerQueryConfig) {
  return [
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'The wrapper is the query container. The article inside it switches layout at two container widths.',
      code: `.card-wrap {
  container-type: inline-size;
  container-name: card;
}

/* Default: stacked */
.card { display: flex; flex-direction: column; }
.card__media { height: 6rem; }
.card__desc { display: none; }

/* Compact: 320px and wider */
@container card (min-width: 320px) {
  .card__media { height: 8rem; }
  .card__desc { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .card__footer { flex-direction: row; justify-content: space-between; align-items: center; }
}

/* Horizontal: 512px and wider */
@container card (min-width: 512px) {
  .card { flex-direction: row; }
  .card__media { width: 40%; height: auto; min-height: 180px; }
  .card__tags { display: flex; }
}
${config.showBreakpoints ? '\n/* Tip: show the breakpoints (320px, 512px) in a dev overlay while tuning them. */' : ''}`,
    },
    {
      id: 'tailwind',
      label: 'Tailwind CSS 4',
      language: 'tsx' as const,
      explanation: 'Tailwind 4 ships container query variants: add @container to the wrapper and use @xs:, @lg: and so on on its descendants.',
      code: `export function ProductCard() {
  return (
    <div className="@container w-full">
      <article className="flex flex-col @lg:flex-row rounded-xl border bg-card overflow-hidden">
        <div className="h-24 @xs:h-32 @lg:h-auto @lg:min-h-[180px] @lg:w-[40%] bg-muted" />
        <div className="flex flex-1 flex-col gap-2 p-3.5 @xs:p-4 @lg:p-5">
          <h2 className="text-sm font-semibold @lg:text-base">Arc Desk Lamp</h2>
          <p className="hidden text-sm text-muted-foreground @xs:line-clamp-2 @lg:line-clamp-3">
            Warm, dimmable LED light on a weighted base with a fully adjustable arm.
          </p>
          <div className="mt-auto flex flex-col gap-2 @xs:flex-row @xs:items-center @xs:justify-between">
            <span className="font-semibold">$84.00</span>
            <button className="w-full @xs:w-auto rounded-lg bg-primary px-3.5 h-8 text-primary-foreground">Add to cart</button>
          </div>
        </div>
      </article>
    </div>
  )
}`,
      notes: ['@xs is 20rem (320 px) and @lg is 32rem (512 px) in the default Tailwind 4 theme.'],
    },
    {
      id: 'react-resize',
      label: 'React + TypeScript (resizable test harness)',
      language: 'tsx' as const,
      explanation: `A small harness to try a component at different container widths (${config.minWidth}–${config.maxWidth} px). Useful in a design-system playground.`,
      code: `import { useRef, useState } from 'react'

export function ResizableFrame({ children }: { children: React.ReactNode }) {
  const [width, setWidth] = useState(${config.maxWidth})
  const start = useRef<{ x: number; width: number } | null>(null)

  return (
    <div style={{ width, position: 'relative' }}>
      {children}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Container width"
        aria-valuemin={${config.minWidth}}
        aria-valuemax={${config.maxWidth}}
        aria-valuenow={width}
        style={{ position: 'absolute', right: -12, top: 0, bottom: 0, width: 24, cursor: 'ew-resize', touchAction: 'none' }}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          start.current = { x: e.clientX, width }
        }}
        onPointerMove={(e) => {
          if (!start.current) return
          const next = start.current.width + e.clientX - start.current.x
          setWidth(Math.min(${config.maxWidth}, Math.max(${config.minWidth}, next)))
        }}
        onPointerUp={() => (start.current = null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') setWidth((w) => Math.min(${config.maxWidth}, w + 16))
          if (e.key === 'ArrowLeft') setWidth((w) => Math.max(${config.minWidth}, w - 16))
        }}
      />
    </div>
  )
}`,
    },
  ]
}

function prompt(config: ContainerQueryConfig) {
  return `Build a responsive product card that adapts to the width of its container, not the viewport, using CSS container queries (a "Container Query Card").

Wrap the card in an element with container-type: inline-size. Inside, the card has three layouts:
- Stacked (container narrower than 320 px): media on top (about 96 px high), title, rating, price and a full-width "Add to cart" button; the description is hidden.
- Compact (320 px up to 511 px): taller media on top, a two-line description, and price and button on one row.
- Horizontal (512 px and wider): media on the left (about 40 % of the width), body on the right with a three-line description, tag chips, a save icon and price and button on one row.

Use @container rules (or Tailwind 4 @container with @xs: and @lg: variants), not viewport media queries. Keep the DOM order identical in all layouts so reading and focus order do not change.

For demonstration provide a resizable frame between ${config.minWidth} px and ${config.maxWidth} px with a drag handle (role="slider" with aria-valuenow, aria-valuemin and aria-valuemax, arrow-key support) and a readout showing the current width and the active layout${config.showBreakpoints ? ', plus tick marks at the 320 px and 512 px breakpoints' : ''}.

Accessibility: targets of at least 24 × 24 px in every layout, text contrast of at least 4.5:1, visible focus rings. The layout switch is instant and needs no motion.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ContainerQueryConfig>)
