import type { ReactNode } from 'react'
import { ArrowDownRightIcon, ArrowUpRightIcon } from 'lucide-react'
import { formatPercent } from '@/i18n'
import { cn } from '@/lib/utils'
import { Sparkline } from './LineChart'

/**
 * The figures of the statistics page that are not time charts: a key figure, a ranking, a whole split into
 * parts, and a meter against a limit. Text is always in the colours of text; a mark next to it carries the colour.
 */

/** One key figure: what it is, its value, how it changed against the period before, and its course as a small line. */
export function StatTile({
  label,
  value,
  note,
  delta,
  deltaLabel,
  trend,
  connectTrend,
  className,
}: {
  label: string
  value: string
  /** One line under the value that puts it into context. */
  note?: ReactNode
  /** Change against the period before, already formatted ("+12 %"); `direction` picks the arrow. */
  delta?: { text: string; direction: 'up' | 'down' | 'flat' } | null
  /** What the change is measured against, for assistive technology and as a tooltip. */
  deltaLabel?: string
  trend?: ReadonlyArray<number | null>
  /** The trend is an average: steps without a value are skipped, not drawn as a gap. */
  connectTrend?: boolean
  className?: string
}) {
  return (
    <div data-stat-tile="" className={cn('relative flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card p-4 shadow-xs', className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 text-xs font-medium text-muted-foreground">{label}</div>
        {delta ? (
          <span title={deltaLabel} className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
            {delta.direction === 'up' ? <ArrowUpRightIcon className="size-3" aria-hidden /> : delta.direction === 'down' ? <ArrowDownRightIcon className="size-3" aria-hidden /> : null}
            {delta.text}
            {deltaLabel ? <span className="sr-only"> {deltaLabel}</span> : null}
          </span>
        ) : null}
      </div>
      {/* Figures of their natural width: digits of equal width look loose at this size. */}
      <div data-stat-value="" className="mt-1.5 truncate text-[26px] leading-none font-semibold tracking-tight">
        {value}
      </div>
      {note ? <div className="mt-1.5 min-h-4 text-xs text-pretty text-muted-foreground">{note}</div> : null}
      {/* At the foot of the tile: the lines of a row stay level when one note needs a second line. */}
      {trend ? (
        <div className="mt-auto pt-3">
          <Sparkline values={trend} connect={connectTrend} className="block h-8 w-full" />
        </div>
      ) : null}
    </div>
  )
}

export interface RankedRow {
  key: string
  label: ReactNode
  /** What the bar measures. */
  value: number
  /** The value as text. */
  text: string
  /** More about the row, under its label. */
  note?: ReactNode
  /** The colour of the row's bar, when the rows are series of a chart nearby. Otherwise all bars share one colour. */
  color?: string
}

/** Things ranked by one measure: a thin bar per row, the largest at the top. */
export function RankedBars({ rows, className }: { rows: readonly RankedRow[]; className?: string }) {
  const max = Math.max(0, ...rows.map((row) => row.value))
  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {rows.map((row) => (
        <li key={row.key} data-ranked-row={row.key} className="min-w-0">
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="min-w-0 truncate">{row.label}</span>
            <span className="shrink-0 font-medium tabular-nums">{row.text}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className="h-full rounded-full" style={{ width: `${max > 0 ? Math.max(row.value > 0 ? 1.5 : 0, (row.value / max) * 100) : 0}%`, background: row.color ?? 'var(--chart-1)' }} />
          </div>
          {row.note ? <div className="mt-1 text-xs text-muted-foreground">{row.note}</div> : null}
        </li>
      ))}
    </ul>
  )
}

export interface Part {
  key: string
  name: string
  value: number
  /** The value as text, next to the name. */
  text: string
  color: string
  icon?: ReactNode
}

/** One whole split into its parts: a thin bar, and under it every part by name with its number. */
export function SegmentedBar({ parts, label, className }: { parts: readonly Part[]; label: string; className?: string }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  const shown = parts.filter((part) => part.value > 0)
  return (
    <div className={className}>
      <div role="img" aria-label={`${label}: ${parts.map((part) => `${part.name} ${part.text}`).join(', ')}`} className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted">
        {total > 0 ? shown.map((part) => <div key={part.key} style={{ flexGrow: part.value, flexBasis: 0, minWidth: 3, background: part.color }} />) : null}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
        {parts.map((part) => (
          <li key={part.key} data-part={part.key} className="flex min-w-0 items-center gap-1.5">
            <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5" style={{ color: part.color }} aria-hidden>
              {part.icon ?? <span className="size-2 rounded-full bg-current" />}
            </span>
            <span className="min-w-0 truncate text-muted-foreground">{part.name}</span>
            <span className="ml-auto shrink-0 font-medium tabular-nums">{part.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** How much of a limit is used. The colour says how close it is; the track is a lighter step of the same colour. */
export function Meter({ value, label, className }: { value: number; label: string; className?: string }) {
  const color = value > 1 ? 'var(--destructive)' : value >= 0.8 ? 'var(--warning)' : 'var(--chart-1)'
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(Math.min(1, Math.max(0, value)) * 100)}
      aria-valuetext={formatPercent(Math.max(0, value), { maximumFractionDigits: 0 })}
      data-meter={value > 1 ? 'over' : value >= 0.8 ? 'near' : 'within'}
      className={cn('h-2 overflow-hidden rounded-full', className)}
      style={{ background: `color-mix(in oklch, ${color} 18%, transparent)` }}
    >
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, value * 100))}%`, background: color }} />
    </div>
  )
}
