import { useId, useState, type ReactNode } from 'react'
import { ChartLineIcon, TableIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tip } from '@/components/ui/tooltip'
import { useT } from '@/i18n'
import { cn } from '@/lib/utils'

export interface LegendItem {
  name: string
  color: string
  /** The key repeats the mark: a stroke for a line, a block for a bar. */
  mark: 'line' | 'dashed' | 'bar'
}

/** The series of a chart by name. Text stays in the colour of text; the mark next to it carries the colour. */
export function Legend({ items, className }: { items: readonly LegendItem[]; className?: string }) {
  return (
    <ul data-legend="" className={cn('flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground', className)}>
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-1.5">
          {item.mark === 'bar' ? (
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: item.color }} aria-hidden />
          ) : (
            <svg width="14" height="8" viewBox="0 0 14 8" aria-hidden className="shrink-0">
              <line x1="1" x2="13" y1="4" y2="4" stroke={item.mark === 'dashed' ? 'var(--muted-foreground)' : item.color} strokeWidth={item.mark === 'dashed' ? 1.5 : 2} strokeLinecap="round" strokeDasharray={item.mark === 'dashed' ? '4 3' : undefined} />
            </svg>
          )}
          {item.name}
        </li>
      ))}
    </ul>
  )
}

export interface TableData {
  /** The first column names the row; the others hold numbers. */
  columns: readonly string[]
  rows: ReadonlyArray<readonly string[]>
}

/** The numbers of a chart as a table: the same values without the need to see or to hover. */
export function DataTable({ table, label, maxHeight, className }: { table: TableData; label: string; maxHeight?: number; className?: string }) {
  return (
    // A box that scrolls must be reachable with the keyboard. It is a group and not a second region: the card
    // around it is the region of that name already.
    <div role="group" aria-label={label} tabIndex={0} style={{ maxHeight }} className={cn('overflow-auto rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/60', className)}>
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr>
            {table.columns.map((column, index) => (
              <th key={column} scope="col" className={cn('sticky top-0 border-b bg-card px-2.5 py-1.5 font-medium whitespace-nowrap text-muted-foreground', index > 0 && 'text-right')}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, position) => (
            <tr key={position} className="border-b border-separator last:border-b-0">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="px-2.5 py-1.5 font-normal whitespace-nowrap">
                    {cell}
                  </th>
                ) : (
                  <td key={index} className="px-2.5 py-1.5 text-right whitespace-nowrap tabular-nums">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * A chart with what belongs to it: a title that says what is plotted, a legend when there is more than one
 * series, and a switch to the same numbers as a table.
 */
export function ChartCard({
  title,
  description,
  legend,
  controls,
  table,
  height = 240,
  empty,
  children,
  className,
}: {
  title: string
  description?: ReactNode
  legend?: readonly LegendItem[]
  /** What can be chosen for this chart (what it measures, how it adds up). */
  controls?: ReactNode
  table?: TableData
  /** Height of the chart, and the most the table takes before it scrolls. */
  height?: number
  /** Shown in place of the chart when there is nothing to plot. */
  empty?: string | null
  children: ReactNode
  className?: string
}) {
  const t = useT()
  const [asTable, setAsTable] = useState(false)
  const titleId = useId()
  const toggle = asTable ? t('Show as chart') : t('Show as table')
  return (
    <section aria-labelledby={titleId} className={cn('@container flex min-w-0 flex-col rounded-xl border bg-card p-4 shadow-xs', className)}>
      {/* One row: the text, the chart's own controls, the switch to the table. In a narrow card the controls move below the text. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 @2xl:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="min-w-0">
          <h2 id={titleId} className="text-sm font-semibold tracking-tight">
            {title}
          </h2>
          {description ? <p className="mt-0.5 text-xs text-pretty text-muted-foreground">{description}</p> : null}
        </div>
        {controls ? <div className="col-span-2 row-start-2 @2xl:col-span-1 @2xl:col-start-2 @2xl:row-start-1">{controls}</div> : null}
        {table && !empty ? (
          <div className="col-start-2 row-start-1 @2xl:col-start-3">
            <Tip label={toggle}>
              {/* The name of the button changes with what it does next, so it carries no pressed state as well. */}
              <Button variant="ghost" size="icon-sm" aria-label={toggle} data-chart-view={asTable ? 'table' : 'chart'} onClick={() => setAsTable((shown) => !shown)}>
                {asTable ? <ChartLineIcon /> : <TableIcon />}
              </Button>
            </Tip>
          </div>
        ) : null}
      </div>
      {legend && legend.length > 1 && !empty ? <Legend items={legend} className="mt-3" /> : null}
      <div className="mt-3 min-w-0">
        {empty ? (
          <p className="flex items-center justify-center rounded-lg border border-dashed px-4 text-center text-sm text-muted-foreground" style={{ height }}>
            {empty}
          </p>
        ) : asTable && table ? (
          <DataTable table={table} label={title} maxHeight={height} className="border" />
        ) : (
          children
        )}
      </div>
    </section>
  )
}
