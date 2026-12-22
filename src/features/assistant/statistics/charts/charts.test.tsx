import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TooltipProvider } from '@/components/ui/tooltip'
import { BarChart, type BarSeries } from './BarChart'
import { ChartCard } from './ChartCard'
import { Meter, RankedBars, SegmentedBar, StatTile } from './Figures'
import { LineChart, Sparkline, type LineSeries } from './LineChart'
import { placeReadout } from './Surface'
import { frameOf } from './scale'

afterEach(cleanup)

const LABELS = ['Mon, Dec 14', 'Tue, Dec 15', 'Wed, Dec 16', 'Thu, Dec 17', 'Fri, Dec 18', 'Sat, Dec 19']
const TICKS = ['Dec 14', 'Dec 15', 'Dec 16', 'Dec 17', 'Dec 18', 'Dec 19']
const dollars = (value: number) => `$${value.toFixed(2)}`
const HINT = 'Use the arrow keys.'

/** Without a layout the chart is 640 px wide: the same frame the component computes. */
const frameFor = (max: number, count = LABELS.length, integer = false, format: (value: number) => string = dollars) => frameOf({ width: 640, height: 240, count, max, integer, formatAxis: format, top: 14 })

const cost: LineSeries = { id: 'cost', name: 'Cost', color: 'var(--chart-1)', values: [0.5, 0, 1.6, 0.2, 0.9, 0.3], area: true }
const before: LineSeries = { id: 'before', name: 'Period before', color: 'var(--muted-foreground)', values: [0.1, 0.4, 0, 0.7, 0.2, 0], comparison: true, labels: ['Sat, Nov 14', 'Sun, Nov 15', 'Mon, Nov 16', 'Tue, Nov 17', 'Wed, Nov 18', 'Thu, Nov 19'] }

function line(series: LineSeries[], props: Partial<Parameters<typeof LineChart>[0]> = {}) {
  const result = render(<LineChart series={series} labels={LABELS} ticks={TICKS} formatValue={dollars} formatAxis={dollars} label="Cost over time" hint={HINT} {...props} />)
  return { ...result, surface: screen.getByRole('group', { name: 'Cost over time' }) }
}

describe('line chart', () => {
  it('draws one line per series, the comparison dashed and below the series it is compared with', () => {
    const { container } = line([cost, before])
    const groups = [...container.querySelectorAll('[data-chart-series]')]
    expect(groups.map((group) => group.getAttribute('data-chart-series'))).toEqual(['before', 'cost'])
    const [comparison, main] = groups.map((group) => group.querySelector('path[fill="none"]')!)
    expect(main.getAttribute('stroke')).toBe('var(--chart-1)')
    expect(main.getAttribute('stroke-width')).toBe('2')
    expect(main.getAttribute('stroke-linejoin')).toBe('round')
    expect(main.hasAttribute('stroke-dasharray')).toBe(false)
    expect(comparison.getAttribute('stroke-dasharray')).toBe('5 4')
    expect(comparison.getAttribute('stroke')).toBe('var(--muted-foreground)')
    // Six steps: one move and five lines.
    expect(main.getAttribute('d')!.match(/[ML]/g)).toHaveLength(6)
    // Only the series that asks for it gets the wash under its line.
    expect(groups[1].querySelectorAll('path[fill-opacity]')).toHaveLength(1)
    expect(groups[0].querySelectorAll('path[fill-opacity]')).toHaveLength(0)
  })

  it('breaks the line where a step has nothing to show, and marks a lone step with a dot', () => {
    const { container } = line([{ ...cost, area: false, values: [null, 0.5, 0.7, null, 0.9, null] }])
    const group = container.querySelector('[data-chart-series="cost"]')!
    expect(group.querySelectorAll('path')).toHaveLength(1)
    expect(group.querySelector('path')!.getAttribute('d')!.match(/[ML]/g)).toHaveLength(2)
    expect(group.querySelectorAll('circle')).toHaveLength(1)
  })

  it('starts the value axis at zero and labels it in round steps', () => {
    const { container } = line([cost])
    const axis = [...container.querySelectorAll('svg text')].map((text) => text.textContent)
    expect(axis).toEqual(expect.arrayContaining(['$0.00', '$0.50', '$1.00', '$1.50', '$2.00']))
    expect(axis).toEqual(expect.arrayContaining(TICKS))
  })

  it('writes the value on the highest point of the first series', () => {
    const { container } = line([cost, before], { markMax: true })
    expect(container.querySelector('[data-chart-peak] text')!.textContent).toBe('$1.60')
    cleanup()
    expect(line([cost]).container.querySelector('[data-chart-peak]')).toBeNull()
  })

  it('draws a limit only once the values come near it', () => {
    // The highest value is 1.6: a limit of 5 would flatten the line, a limit of 3 is in sight.
    expect(line([cost], { limit: { value: 5, label: 'Budget $5.00' } }).container.querySelector('[data-chart-limit]')).toBeNull()
    cleanup()
    const { container } = line([cost], { limit: { value: 3, label: 'Budget $3.00' } })
    const limit = container.querySelector('[data-chart-limit]')!
    expect(limit.querySelector('text')!.textContent).toBe('Budget $3.00')
    expect(limit.querySelector('line')!.getAttribute('stroke-dasharray')).toBe('6 4')
    // The axis grows to hold the limit.
    expect([...container.querySelectorAll('svg text')].map((text) => text.textContent)).toContain('$3.00')
  })

  it('reads every series at the step under the pointer, anywhere in its column', () => {
    const { container, surface } = line([cost, before], { markMax: true })
    const frame = frameFor(1.6)
    expect(container.querySelector('[data-chart-tooltip]')).toBeNull()

    // Far from any line: the top of the column of the third step.
    fireEvent.pointerMove(surface, { clientX: frame.x(2) + frame.band / 3, clientY: 2 })
    const readout = container.querySelector<HTMLElement>('[data-chart-tooltip]')!
    expect(readout.textContent).toContain('Wed, Dec 16')
    expect(readout.textContent).toContain('$1.60')
    expect(readout.textContent).toContain('Cost')
    expect(readout.textContent).toContain('$0.00')
    // The comparison says which day its value belongs to.
    expect(readout.textContent).toContain('Period before · Mon, Nov 16')
    expect(surface.getAttribute('data-active')).toBe('2')
    // A dot per series marks the step, and the label of the peak makes room for the readout.
    expect(container.querySelectorAll('svg > circle')).toHaveLength(2)
    expect(container.querySelector('[data-chart-peak]')).toBeNull()

    fireEvent.pointerLeave(surface)
    expect(container.querySelector('[data-chart-tooltip]')).toBeNull()
    expect(container.querySelector('[data-chart-peak]')).not.toBeNull()
  })

  it('shows no readout outside the plot', () => {
    const { container, surface } = line([cost])
    fireEvent.pointerMove(surface, { clientX: 3 })
    expect(container.querySelector('[data-chart-tooltip]')).toBeNull()
  })

  it('keeps the readout of a tap until the chart loses the focus', () => {
    const { container, surface } = line([cost])
    const frame = frameFor(1.6)
    fireEvent.pointerDown(surface, { clientX: frame.x(4), pointerType: 'touch' })
    fireEvent.pointerLeave(surface, { pointerType: 'touch' })
    expect(container.querySelector('[data-chart-tooltip]')!.textContent).toContain('Fri, Dec 18')
    fireEvent.blur(surface)
    expect(container.querySelector('[data-chart-tooltip]')).toBeNull()
  })

  it('reads the steps with the keyboard and announces each one', async () => {
    const user = userEvent.setup()
    const { container, surface } = line([cost, before])
    expect(surface.getAttribute('tabindex')).toBe('0')
    expect(document.getElementById(surface.getAttribute('aria-describedby')!)!.textContent).toBe(HINT)
    const announced = () => container.querySelector('[aria-live="polite"]')!.textContent

    await user.tab()
    expect(surface).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(surface.getAttribute('data-active')).toBe('0')
    expect(announced()).toBe('Mon, Dec 14: Cost $0.50, Period before $0.10')
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(container.querySelector('[data-chart-tooltip]')!.textContent).toContain('Wed, Dec 16')
    await user.keyboard('{End}')
    expect(surface.getAttribute('data-active')).toBe('5')
    // The last step is the end: one more key stays on it.
    await user.keyboard('{ArrowRight}')
    expect(surface.getAttribute('data-active')).toBe('5')
    await user.keyboard('{Home}{ArrowLeft}')
    expect(surface.getAttribute('data-active')).toBe('0')
    await user.keyboard('{Escape}')
    expect(surface.hasAttribute('data-active')).toBe(false)
    expect(announced()).toBe('')
    // From nothing, the left arrow starts at the newest step.
    await user.keyboard('{ArrowLeft}')
    expect(surface.getAttribute('data-active')).toBe('5')
  })

  it('leaves the arrow keys with a modifier to the browser and to the system', () => {
    const { surface } = line([cost])
    fireEvent.keyDown(surface, { key: 'End' })
    expect(surface.getAttribute('data-active')).toBe('5')
    // Alt + arrow goes back in the history, ⌘ + arrow and Ctrl + arrow belong to the system.
    for (const modifier of ['altKey', 'metaKey', 'ctrlKey'] as const) {
      expect(fireEvent.keyDown(surface, { key: 'ArrowLeft', [modifier]: true }), modifier).toBe(true)
      expect(surface.getAttribute('data-active'), modifier).toBe('5')
    }
    expect(fireEvent.keyDown(surface, { key: 'ArrowLeft' })).toBe(false)
    expect(surface.getAttribute('data-active')).toBe('4')
  })

  it('says "–" for a step without a value instead of inventing a zero', () => {
    const { container, surface } = line([{ ...cost, values: [0.5, 0.4, null, null, null, null] }])
    fireEvent.pointerMove(surface, { clientX: frameFor(0.5).x(3) })
    const readout = container.querySelector('[data-chart-tooltip]')!
    expect(readout.textContent).toContain('–')
    expect(readout.textContent).not.toContain('$0.00')
    expect(container.querySelectorAll('svg > circle')).toHaveLength(0)
  })

  it('does not point past the steps when the period gets shorter', () => {
    const { container, surface, rerender } = line([cost])
    fireEvent.pointerMove(surface, { clientX: frameFor(1.6).x(5) })
    expect(container.querySelector('[data-chart-tooltip]')).not.toBeNull()
    rerender(<LineChart series={[{ ...cost, values: [0.5, 0.2] }]} labels={LABELS.slice(0, 2)} ticks={TICKS.slice(0, 2)} formatValue={dollars} formatAxis={dollars} label="Cost over time" hint={HINT} />)
    expect(container.querySelector('[data-chart-tooltip]')).toBeNull()
  })

  it('draws an empty chart without marks', () => {
    const { container } = line([{ ...cost, values: [null, null, null, null, null, null] }], { markMax: true })
    expect(container.querySelectorAll('[data-chart-series] path, [data-chart-series] circle')).toHaveLength(0)
    expect(container.querySelector('[data-chart-peak]')).toBeNull()
  })
})

describe('sparkline', () => {
  it('is decoration: the number next to it says what it shows', () => {
    const { container } = render(<Sparkline values={[1, 3, 2, 5]} />)
    expect(container.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelectorAll('path[fill="none"]')).toHaveLength(1)
  })

  it('stays empty where there is no course to draw', () => {
    for (const values of [[], [4], [0, 0, 0], [null, 2, null]]) {
      const { container } = render(<Sparkline values={values} />)
      expect(container.querySelectorAll('path')).toHaveLength(0)
      cleanup()
    }
  })

  it('breaks at gaps, or bridges them where a step without a value is not a zero', () => {
    const values = [2, null, 3, 4, null, 1]
    expect(render(<Sparkline values={values} />).container.querySelectorAll('path[fill="none"]')).toHaveLength(3)
    cleanup()
    const bridged = render(<Sparkline values={values} connect />).container.querySelectorAll('path[fill="none"]')
    expect(bridged).toHaveLength(1)
    expect(bridged[0].getAttribute('d')!.match(/[ML]/g)).toHaveLength(4)
  })
})

const tokens: BarSeries[] = [
  { id: 'input', name: 'Input', color: 'var(--chart-1)', values: [1000, 0, 4000, 0, 200, 900] },
  { id: 'cache', name: 'Read from the cache', color: 'var(--chart-2)', values: [500, 0, 9000, 0, 0, 100] },
  { id: 'output', name: 'Output', color: 'var(--chart-4)', values: [300, 0, 2000, 0, 50, 0] },
]
const count = (value: number) => value.toLocaleString('en-US')

function bars(series: BarSeries[] = tokens, props: Partial<Parameters<typeof BarChart>[0]> = {}) {
  const result = render(<BarChart series={series} labels={LABELS} ticks={TICKS} formatValue={count} formatAxis={count} integer totalLabel="Total" label="Tokens over time" hint={HINT} {...props} />)
  return { ...result, surface: screen.getByRole('group', { name: 'Tokens over time' }) }
}

describe('bar chart', () => {
  it('stacks the parts of a step, the first series on the axis, and draws nothing for an empty step', () => {
    const { container } = bars()
    const drawn = [...container.querySelectorAll('[data-chart-bar]')]
    expect(drawn.map((bar) => bar.getAttribute('data-chart-bar'))).toEqual(['0', '2', '4', '5'])
    // Three parts: two blocks and, on top, the part with the rounded end.
    expect(drawn[0].querySelectorAll('rect')).toHaveLength(2)
    expect(drawn[0].querySelectorAll('path')).toHaveLength(1)
    expect(drawn[0].querySelector('rect')!.getAttribute('fill')).toBe('var(--chart-1)')
    expect(drawn[0].querySelector('path')!.getAttribute('fill')).toBe('var(--chart-4)')
    // A part without a value is left out, and the one below it becomes the top.
    expect(drawn[3].querySelectorAll('rect')).toHaveLength(1)
    expect(drawn[3].querySelector('path')!.getAttribute('fill')).toBe('var(--chart-2)')
  })

  it('keeps bars thin and separates the parts by a gap, not by an outline', () => {
    const { container } = bars()
    const frame = frameFor(15_000, LABELS.length, true, count)
    const first = container.querySelector('[data-chart-bar="2"]')!
    const blocks = [...first.querySelectorAll('rect')]
    expect(Number(blocks[0].getAttribute('width'))).toBe(24)
    expect(blocks.every((block) => !block.hasAttribute('stroke'))).toBe(true)
    // The lowest part stands on the axis and ends 2 px below where the next one begins.
    const y = Number(blocks[0].getAttribute('y'))
    const height = Number(blocks[0].getAttribute('height'))
    expect(y + height).toBeCloseTo(frame.y(0), 6)
    expect(y).toBeCloseTo(frame.y(4000) + 2, 6)
  })

  it('reads the parts of the step under the pointer from the top of the stack down, and their sum', () => {
    const { container, surface } = bars()
    fireEvent.pointerMove(surface, { clientX: frameFor(15_000, LABELS.length, true, count).x(2), clientY: 5 })
    const readout = container.querySelector<HTMLElement>('[data-chart-tooltip]')!
    expect(readout.textContent).toMatch(/Wed, Dec 16.*2,000.*Output.*9,000.*Read from the cache.*4,000.*Input.*15,000.*Total/)
    // The other bars step back.
    expect(container.querySelector('[data-chart-bar="2"]')!.getAttribute('opacity')).toBe('1')
    expect(container.querySelector('[data-chart-bar="0"]')!.getAttribute('opacity')).toBe('0.55')
  })

  it('writes the sum on the highest bar, in the short form it is given', () => {
    expect(bars(tokens, { markMax: true }).container.querySelector('[data-chart-peak]')!.textContent).toBe('15,000')
    cleanup()
    expect(bars(tokens, { markMax: true, formatPeak: (value) => `${value / 1000}K` }).container.querySelector('[data-chart-peak]')!.textContent).toBe('15K')
    cleanup()
    expect(bars().container.querySelector('[data-chart-peak]')).toBeNull()
  })

  it('announces the step the keyboard is on', async () => {
    const user = userEvent.setup()
    const { container, surface } = bars()
    await user.tab()
    await user.keyboard('{Home}')
    expect(surface.getAttribute('data-active')).toBe('0')
    expect(container.querySelector('[aria-live="polite"]')!.textContent).toBe('Mon, Dec 14: Input 1,000, Read from the cache 500, Output 300, Total 1,800')
  })

  it('says "–" for a step that was not counted', () => {
    const series = tokens.map((entry) => ({ ...entry, values: [null, null, ...entry.values.slice(2)] }))
    const { container, surface } = bars(series)
    expect(container.querySelector('[data-chart-bar="0"]')).toBeNull()
    fireEvent.pointerMove(surface, { clientX: frameFor(15_000, LABELS.length, true, count).x(0) })
    const readout = container.querySelector<HTMLElement>('[data-chart-tooltip]')!
    expect(readout.textContent).toMatch(/–.*Output.*–.*Read from the cache.*–.*Input.*–.*Total/)
    // Not counted is not zero.
    expect(readout.textContent!.replace('Mon, Dec 14', '')).not.toMatch(/\d/)
  })

  it('names no sum for a single series', () => {
    const { container, surface } = bars([tokens[0]])
    fireEvent.pointerMove(surface, { clientX: frameFor(4000, LABELS.length, true, count).x(0) })
    expect(container.querySelector('[data-chart-tooltip]')!.textContent).not.toContain('Total')
  })
})

describe('where a readout goes', () => {
  it('sits to the right of the step where there is room', () => {
    expect(placeReadout(100, 150, 600)).toBe(112)
  })

  it('moves to the left of a step near the right edge', () => {
    expect(placeReadout(500, 150, 600)).toBe(338)
  })

  it('stays inside a chart that is too narrow for either side', () => {
    // A phone: 330 px of chart, a readout of 280.
    expect(placeReadout(200, 280, 330)).toBe(0)
    expect(placeReadout(100, 280, 330)).toBe(50)
    expect(placeReadout(10, 280, 330)).toBe(22)
    for (let anchor = 0; anchor <= 330; anchor += 15) {
      const left = placeReadout(anchor, 280, 330)
      expect(left).toBeGreaterThanOrEqual(0)
      expect(left + 280).toBeLessThanOrEqual(330)
    }
  })

  it('never leaves the chart, even when the readout is wider than it', () => {
    expect(placeReadout(50, 400, 300)).toBe(0)
  })
})

const card = (props: Partial<Parameters<typeof ChartCard>[0]> = {}) =>
  render(
    <TooltipProvider>
      <ChartCard title="Cost over time" description="Estimated." table={{ columns: ['Period', 'Cost'], rows: [['Mon, Dec 14', '$0.50'], ['Tue, Dec 15', '$0.00']] }} {...props}>
        <div data-testid="chart" />
      </ChartCard>
    </TooltipProvider>,
  )

describe('chart card', () => {
  it('names its section by what is plotted', () => {
    card()
    const section = screen.getByRole('region', { name: 'Cost over time' })
    expect(within(section).getByRole('heading', { name: 'Cost over time' })).toBeInTheDocument()
    expect(within(section).getByText('Estimated.')).toBeInTheDocument()
    expect(within(section).getByTestId('chart')).toBeInTheDocument()
  })

  it('shows a legend for two series or more, and none for one', () => {
    card({ legend: [{ name: 'Cost', color: 'var(--chart-1)', mark: 'line' }] })
    expect(screen.queryByRole('list')).toBeNull()
    cleanup()
    card({ legend: [{ name: 'This period', color: 'var(--chart-1)', mark: 'line' }, { name: 'Period before', color: 'var(--muted-foreground)', mark: 'dashed' }] })
    expect(within(screen.getByRole('list')).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['This period', 'Period before'])
  })

  it('switches to the same numbers as a table and back', async () => {
    const user = userEvent.setup()
    card()
    expect(screen.queryByRole('table')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Show as table' }))
    expect(screen.queryByTestId('chart')).toBeNull()
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Period', 'Cost'])
    expect(within(table).getAllByRole('rowheader').map((cell) => cell.textContent)).toEqual(['Mon, Dec 14', 'Tue, Dec 15'])
    expect(within(table).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['$0.50', '$0.00'])
    // The table can scroll, so the keyboard must be able to reach it. The card stays the only region of that name.
    expect(screen.getByRole('group', { name: 'Cost over time' }).getAttribute('tabindex')).toBe('0')
    expect(screen.getAllByRole('region', { name: 'Cost over time' })).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Show as chart' }))
    expect(screen.getByTestId('chart')).toBeInTheDocument()
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('says so when there is nothing to plot, and offers no table of nothing', () => {
    card({ empty: 'No requests in this period.', legend: [{ name: 'A', color: 'red', mark: 'line' }, { name: 'B', color: 'blue', mark: 'line' }] })
    expect(screen.getByText('No requests in this period.')).toBeInTheDocument()
    expect(screen.queryByTestId('chart')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Show as table' })).toBeNull()
    expect(screen.queryByRole('list')).toBeNull()
  })

  it('holds the controls of its chart', () => {
    card({ controls: <button type="button">Running total</button> })
    expect(screen.getByRole('button', { name: 'Running total' })).toBeInTheDocument()
  })
})

describe('figures', () => {
  it('shows a key figure with its change against a named period', () => {
    const { container } = render(<StatTile label="Estimated cost" value="$13.76" note="at list prices" delta={{ text: '+81%', direction: 'up' }} deltaLabel="compared with Oct 21 – Nov 19" trend={[1, 2, 3]} />)
    const tile = container.querySelector('[data-stat-tile]')!
    expect(tile.querySelector('[data-stat-value]')!.textContent).toBe('$13.76')
    expect(tile.textContent).toContain('Estimated cost')
    expect(tile.textContent).toContain('at list prices')
    // The change is read together with what it is measured against.
    expect(tile.textContent).toContain('+81% compared with Oct 21 – Nov 19')
    expect(tile.querySelector('.lucide-arrow-up-right')).not.toBeNull()
    expect(tile.querySelectorAll('svg[aria-hidden="true"] path[fill="none"]')).toHaveLength(1)
  })

  it('shows no change where there is nothing to compare with', () => {
    const { container } = render(<StatTile label="Requests" value="3" delta={null} />)
    expect(container.textContent).toBe('Requests3')
    cleanup()
    const down = render(<StatTile label="Requests" value="3" delta={{ text: '-8%', direction: 'down' }} />).container
    expect(down.querySelector('.lucide-arrow-down-right')).not.toBeNull()
    cleanup()
    const flat = render(<StatTile label="Requests" value="3" delta={{ text: '0%', direction: 'flat' }} />).container
    expect(flat.querySelector('.lucide')).toBeNull()
  })

  it('ranks rows by one measure, the bar in proportion to the largest', () => {
    const { container } = render(
      <RankedBars
        rows={[
          { key: 'fable', label: 'Claude Fable 5.2', value: 12, text: '$12.00', note: '96 requests', color: 'var(--chart-1)' },
          { key: 'opus', label: 'Claude Opus 5.5', value: 3, text: '$3.00' },
          { key: 'tiny', label: 'Tiny', value: 0.01, text: '$0.01' },
          { key: 'none', label: 'None', value: 0, text: '$0.00' },
        ]}
      />,
    )
    const rows = [...container.querySelectorAll('[data-ranked-row]')]
    expect(rows.map((row) => row.getAttribute('data-ranked-row'))).toEqual(['fable', 'opus', 'tiny', 'none'])
    const widths = rows.map((row) => row.querySelector<HTMLElement>('[aria-hidden] > div')!.style.width)
    // A value that is there stays visible; a zero has no bar.
    expect(widths).toEqual(['100%', '25%', '1.5%', '0%'])
    expect(rows[0].textContent).toBe('Claude Fable 5.2$12.0096 requests')
    expect(rows[0].querySelector<HTMLElement>('[aria-hidden] > div')!.style.background).toBe('var(--chart-1)')
  })

  it('splits a whole into parts that are named with their numbers', () => {
    const { container } = render(
      <SegmentedBar
        label="How the requests ended"
        parts={[
          { key: 'ok', name: 'Answered', value: 104, text: '104', color: 'var(--success)' },
          { key: 'stopped', name: 'Stopped', value: 3, text: '3', color: 'var(--muted-foreground)' },
          { key: 'failed', name: 'Failed', value: 0, text: '0', color: 'var(--destructive)' },
        ]}
      />,
    )
    const bar = screen.getByRole('img', { name: 'How the requests ended: Answered 104, Stopped 3, Failed 0' })
    // No sliver for a part of nothing; the legend still names it.
    expect(bar.children).toHaveLength(2)
    expect([...container.querySelectorAll('[data-part]')].map((part) => part.textContent)).toEqual(['Answered104', 'Stopped3', 'Failed0'])
  })

  it('draws an empty whole as an empty bar', () => {
    render(<SegmentedBar label="Outcomes" parts={[{ key: 'ok', name: 'Answered', value: 0, text: '0', color: 'green' }]} />)
    expect(screen.getByRole('img', { name: 'Outcomes: Answered 0' }).children).toHaveLength(0)
  })

  it('measures a budget and says how close it is', () => {
    const meter = (value: number) => {
      cleanup()
      render(<Meter value={value} label="Share of the budget used" />)
      return screen.getByRole('meter', { name: 'Share of the budget used' })
    }
    expect(meter(0.42).getAttribute('aria-valuenow')).toBe('42')
    expect(meter(0.42).getAttribute('data-meter')).toBe('within')
    expect(meter(0.8).getAttribute('data-meter')).toBe('near')
    expect(meter(1).getAttribute('data-meter')).toBe('near')
    const over = meter(1.37)
    expect(over.getAttribute('data-meter')).toBe('over')
    // The bar is full at the limit; the text says by how much it is passed.
    expect(over.getAttribute('aria-valuenow')).toBe('100')
    expect(over.getAttribute('aria-valuetext')).toBe('137%')
    expect(over.querySelector<HTMLElement>('div')!.style.width).toBe('100%')
    expect(meter(0).querySelector<HTMLElement>('div')!.style.width).toBe('0%')
  })
})
