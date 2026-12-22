import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { ChartTooltipConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A chart tooltip with a crosshair shows the exact values behind a data visualisation. As the pointer moves across the chart, a vertical guide and an active dot snap to the nearest data point, and a small panel reports its value and how it changed from the previous period.',
    howItWorks:
      'The pointer position is converted into the chart’s coordinate system (the SVG viewBox) and then into the index of the nearest data point. That index drives the crosshair, the active dot and the tooltip content. The tooltip follows the pointer, measures itself and flips to the other side of the pointer when it would leave the chart. For keyboard users the same index is moved with the arrow keys and the tooltip anchors to the data point. A table toggle exposes the same data as a real HTML table.',
    trigger: 'Pointer movement over the chart (or touch on it), or the arrow keys when the chart has focus.',
    whyUseful:
      'Axes only allow estimates. A snapped tooltip gives exact numbers without cluttering the chart with labels, and the nearest-point logic means the user does not need to hit a tiny dot.',
    userExperience: 'The guide line glides from month to month, the value is always readable next to the pointer, and the tooltip stays inside the chart.',
    commonlyUsed: ['Revenue and analytics dashboards', 'Stock and metrics charts', 'Monitoring and observability views', 'Reports with time series'],
  },
  technical: {
    animationProperties: ['transform: translate() on the crosshair, the dot and the tooltip', 'opacity for appearing and disappearing'],
    implementationTechniques: [
      'Map client coordinates to chart coordinates with getBoundingClientRect() and the viewBox ratio, then round to the nearest index',
      'Snap the crosshair and dot to the data point; let the tooltip follow the raw pointer position',
      'Measure the tooltip after render and flip it horizontally or vertically near the edges of the plot',
      'Listen for pointer events on the whole plot, not on the data dots, so the target area is the entire chart',
      'Keyboard support on the focusable chart: Left and Right Arrow, Home, End and Escape; announce the active point in a polite live region',
      'A semantic <table> alternative that shows the same data',
    ],
    suggestedTiming: 'Crosshair and dot: 60–100 ms ease-out so they glide between points. Tooltip fade: about 120 ms. The tooltip itself follows the pointer without easing.',
    suggestedEasing: 'ease-out for the snap, linear (none) for the tooltip following the pointer.',
    performance: [
      'Do the pointer-to-index calculation with simple arithmetic; avoid searching large arrays on every event (use a binary search for thousands of points).',
      'Update React state only when the active index or pointer position changes, and animate transforms rather than attributes that trigger layout.',
      'For very dense series, throttle updates to one per animation frame.',
    ],
    accessibility: [
      'A pointer-only tooltip excludes keyboard and screen reader users: make the chart focusable, support arrow keys and announce the active point in a live region.',
      'Content that appears on hover or focus should be dismissible, hoverable if it contains interactive content, and persistent until dismissed (WCAG 1.4.13); a tooltip that is not interactive can use pointer-events: none.',
      'Provide the data in a table; it is the most robust alternative for assistive technology and for people who need exact values.',
      'Do not convey the direction of change by colour alone: the tooltip shows an arrow icon and a signed percentage.',
      'Keep the line and dot at a non-text contrast of at least 3:1 against the background.',
    ],
    compatibility: [
      'Everything uses standard pointer events, SVG and CSS transforms. On touch devices there is no hover; pressing or dragging on the chart can drive the same state.',
    ],
  },
  bestPractices: {
    whenToUse: ['Time series or categorical charts where exact values matter', 'Dense charts where permanent labels would clutter', 'Dashboards that should be explorable without clicking'],
    whenNotToUse: ['Charts with only a few points where direct labels fit', 'Information that every reader needs (put it in the chart or the surrounding text)'],
    recommendedBehavior: [
      'Snap to the nearest data point so the target is the whole plot area',
      'Show the value first, then the comparison, in a fixed order and with tabular numerals',
      'Keep the tooltip inside the chart by flipping it, never clipping it',
      'Offer the table or another text alternative',
    ],
    commonMistakes: [
      'Making the tiny data dots the only hover targets',
      'Letting the tooltip cover the data point it describes',
      'Exposing values only on hover so touch and keyboard users cannot see them',
      'Animating the tooltip with easing so it lags behind the pointer',
    ],
    mobile: ['Use press-and-drag on the plot to scrub through points, keep the tooltip above the finger and leave scrolling possible in the vertical direction (touch-action: pan-y).'],
    reducedMotion:
      'With reduced motion the crosshair and dot jump to the new point instead of gliding and the tooltip appears without a fade. Following the pointer is direct manipulation and stays unchanged.',
  },
  useCases: [
    { context: 'Business dashboards', example: 'Monthly revenue with the change against the previous month.' },
    { context: 'Operations', example: 'Latency or error-rate time series with a snapped readout.' },
    { context: 'Reports', example: 'A chart paired with a “View as table” toggle for exact figures.' },
  ],
  interpretationNote:
    '“Chart tooltip” is the common name for the readout; the vertical guide is often called a crosshair or tracker. The data in the demo is fictional.',
  references: [
    { title: 'Understanding SC 1.4.13: Content on Hover or Focus', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html', source: 'W3C' },
    { title: 'Understanding SC 1.4.11: Non-text Contrast', url: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html', source: 'W3C' },
    { title: 'Understanding SC 1.4.1: Use of Color', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html', source: 'W3C' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'SVG viewBox attribute', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Attribute/viewBox', source: 'MDN' },
    { title: '<table>: The Table element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/table', source: 'MDN' },
  ],
}

function implementation(config: ChartTooltipConfig) {
  const { tooltipOffset, snapDuration, showTableToggle } = config
  return [
    {
      id: 'react-ts',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: `Nearest-point snapping on an SVG chart. The crosshair glides for ${snapDuration} ms; the tooltip follows the pointer at an offset of ${tooltipOffset} px and flips near the edges.`,
      code: `import { useLayoutEffect, useRef, useState } from 'react'

type Point = { label: string; value: number }
const W = 640, H = 300, PAD = { l: 46, r: 18, t: 16, b: 30 }

export function RevenueChart({ data }: { data: Point[] }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  const plotW = W - PAD.l - PAD.r
  const max = Math.max(...data.map((d) => d.value)) * 1.1
  const x = (i: number) => PAD.l + (plotW * i) / (data.length - 1)
  const y = (v: number) => PAD.t + (H - PAD.t - PAD.b) * (1 - v / max)

  function onPointerMove(e: React.PointerEvent) {
    const rect = svgRef.current!.getBoundingClientRect()
    const vx = ((e.clientX - rect.left) / rect.width) * W        // pointer in viewBox units
    const i = Math.round(((vx - PAD.l) / plotW) * (data.length - 1))
    setActive(Math.max(0, Math.min(data.length - 1, i)))          // nearest point
    const wrap = wrapRef.current!.getBoundingClientRect()
    setPointer({ x: e.clientX - wrap.left, y: e.clientY - wrap.top })
  }

  // Keyboard: put the tooltip next to the point itself (the pointer is somewhere else, or nowhere).
  function select(i: number) {
    const rect = svgRef.current!.getBoundingClientRect()
    const wrap = wrapRef.current!.getBoundingClientRect()
    setActive(i)
    setPointer({
      x: rect.left - wrap.left + (x(i) / W) * rect.width,
      y: rect.top - wrap.top + (y(data[i].value) / H) * rect.height,
    })
  }

  // Flip the tooltip when it would leave the chart.
  useLayoutEffect(() => {
    const tip = tipRef.current, wrap = wrapRef.current
    if (!tip || !wrap || active === null) return
    const OFFSET = ${tooltipOffset}
    let left = pointer.x + OFFSET
    if (left + tip.offsetWidth > wrap.clientWidth) left = pointer.x - OFFSET - tip.offsetWidth
    let top = pointer.y - tip.offsetHeight - OFFSET
    if (top < 0) top = pointer.y + OFFSET
    tip.style.transform = \`translate(\${left}px, \${top}px)\`
  })

  const prev = active !== null && active > 0 ? data[active - 1] : null
  const delta = active !== null && prev ? ((data[active].value - prev.value) / prev.value) * 100 : null

  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label="Monthly revenue. Use the left and right arrow keys to move between months."
      tabIndex={0}
      style={{ position: 'relative', touchAction: 'pan-y' }}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setActive(null)}
      onKeyDown={(e) => {
        const last = data.length - 1
        if (e.key === 'ArrowRight') select(Math.min(last, (active ?? -1) + 1))
        else if (e.key === 'ArrowLeft') select(Math.max(0, (active ?? data.length) - 1))
        else if (e.key === 'Home') select(0)
        else if (e.key === 'End') select(last)
        else if (e.key === 'Escape') setActive(null)
        else return
        e.preventDefault()
      }}
    >
      <svg ref={svgRef} viewBox={\`0 0 \${W} \${H}\`} aria-hidden>
        {/* axes, area and line go here */}
        {active !== null && (
          <g style={{ transform: \`translateX(\${x(active)}px)\`, transition: 'transform ${snapDuration}ms ease-out' }}>
            <line y1={PAD.t} y2={H - PAD.b} stroke="currentColor" strokeDasharray="3 3" />
            <circle cy={y(data[active].value)} r="4.5" />
          </g>
        )}
      </svg>
      {active !== null && (
        <div ref={tipRef} className="tooltip" style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
          <div>{data[active].label}</div>
          <strong>\${data[active].value.toFixed(1)}k</strong>
          {delta !== null && <div>{delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}% vs {prev!.label}</div>}
        </div>
      )}
      <div className="sr-only" aria-live="polite">
        {active !== null ? \`\${data[active].label}: \${data[active].value.toFixed(1)} thousand dollars\` : ''}
      </div>
    </div>
  )
}`,
      notes: ['Replace the placeholder comment with your axes, area and line paths.'],
    },
    {
      id: 'table',
      label: 'HTML table alternative',
      language: 'html' as const,
      explanation: showTableToggle
        ? 'The "View as table" toggle swaps the chart for a semantic table with the same values.'
        : 'Provide the same values as a table, even if it is only exposed to assistive technology.',
      code: `<table>
  <caption>Monthly revenue in thousands of dollars, January to December 2026</caption>
  <thead>
    <tr><th scope="col">Month</th><th scope="col">Revenue</th><th scope="col">Change vs previous month</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Jan 2026</th><td>$41.2k</td><td>—</td></tr>
    <tr><th scope="row">Feb 2026</th><td>$43.8k</td><td>+6.3%</td></tr>
    <!-- … -->
  </tbody>
</table>`,
    },
  ]
}

function prompt(config: ChartTooltipConfig) {
  return `Build an interactive SVG area/line chart with a snapping crosshair tooltip (a "Chart Tooltip") in React and TypeScript.

Chart: twelve monthly revenue values drawn as a smooth monotone line with a soft gradient area, dashed horizontal gridlines and axis labels, scaled by a viewBox so it resizes with its container.

Pointer behaviour: on pointer move over the whole plot convert the pointer into viewBox coordinates and find the nearest data point. Show a dashed vertical crosshair and an active dot at that point; they glide between points in ${config.snapDuration} ms with ease-out. A tooltip card follows the pointer at an offset of ${config.tooltipOffset} px and shows the month, the value in bold and the change versus the previous month with an arrow icon and a signed percentage. Measure the tooltip and flip it to the other side of the pointer when it would leave the chart horizontally or vertically. Hide everything when the pointer leaves.

Keyboard and accessibility: the chart container is focusable (role="group" with a descriptive label); Left and Right Arrow move between points, Home and End jump to the first and last, Escape clears. Announce the active point in a polite live region. ${config.showTableToggle ? 'Add a "View as table" toggle button (aria-pressed) that swaps the chart for a real table with caption, column headers and row headers.' : 'Also provide the data as a visually available table.'} Do not rely on colour alone to show increase or decrease.

Motion: transitions only on transform and opacity; with prefers-reduced-motion the crosshair and dot jump without gliding.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ChartTooltipConfig>)
