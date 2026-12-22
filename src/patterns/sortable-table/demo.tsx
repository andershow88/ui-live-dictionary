import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from 'lucide-react'
import { captureLayout, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatCurrency, formatDate } from '@/i18n'
import type { SortableTableConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Status = 'Paid' | 'Pending' | 'Overdue' | 'Draft'
type Invoice = { id: string; client: string; status: Status; due: string; amount: number }

const INVOICES: Invoice[] = [
  { id: 'INV-2041', client: 'Northwind Labs', status: 'Paid', due: '2026-11-28', amount: 4280 },
  { id: 'INV-2042', client: 'Harbor & Pine', status: 'Pending', due: '2026-12-20', amount: 1260.5 },
  { id: 'INV-2043', client: 'Lumen Studio', status: 'Overdue', due: '2026-11-15', amount: 8940 },
  { id: 'INV-2044', client: 'Atlas Freight', status: 'Paid', due: '2026-12-02', amount: 530.75 },
  { id: 'INV-2045', client: 'Copperleaf Co.', status: 'Draft', due: '2027-01-10', amount: 2150 },
  { id: 'INV-2046', client: 'Brightside Dental', status: 'Pending', due: '2026-12-29', amount: 790 },
  { id: 'INV-2047', client: 'Orbit Analytics', status: 'Paid', due: '2026-11-30', amount: 12400 },
  { id: 'INV-2048', client: 'Fernwood Books', status: 'Overdue', due: '2026-11-08', amount: 345.2 },
  { id: 'INV-2049', client: 'Quill & Anchor', status: 'Pending', due: '2027-01-05', amount: 3875 },
  { id: 'INV-2050', client: 'Meridian Health', status: 'Paid', due: '2026-12-12', amount: 6120 },
  { id: 'INV-2051', client: 'Saltmarsh Foods', status: 'Draft', due: '2027-01-18', amount: 1485.9 },
  { id: 'INV-2052', client: 'Tidewater Energy', status: 'Pending', due: '2026-12-24', amount: 9210 },
  { id: 'INV-2053', client: 'Kestrel Aviation', status: 'Paid', due: '2026-12-09', amount: 2760 },
  { id: 'INV-2054', client: 'Juniper Learning', status: 'Overdue', due: '2026-11-21', amount: 1105 },
]

type ColumnKey = 'id' | 'client' | 'status' | 'due' | 'amount'
type Column = { key: ColumnKey; label: string; numeric?: boolean; compact?: boolean }
const COLUMNS: Column[] = [
  { key: 'id', label: 'Invoice', compact: true },
  { key: 'client', label: 'Client', compact: true },
  { key: 'status', label: 'Status' },
  { key: 'due', label: 'Due date' },
  { key: 'amount', label: 'Amount', numeric: true, compact: true },
]

type Sort = { key: ColumnKey; dir: 'ascending' | 'descending' } | null

// Formatted in the demo's language: "$4,280.00" / "Nov 28, 2026" in English, "4.280,00 $" / "28. Nov. 2026" in German.
const money = (amount: number) => formatCurrency(amount)
const dateLong = (iso: string) => formatDate(new Date(`${iso}T00:00:00Z`), { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const dateShort = (iso: string) => formatDate(new Date(`${iso}T00:00:00Z`), { month: 'short', day: 'numeric', timeZone: 'UTC' })
/** "Sorted by Amount, descending": one sentence per direction, the column name translated. */
const sortedBy = (label: string, dir: 'ascending' | 'descending') =>
  dir === 'ascending' ? t('Sorted by {column}, ascending', { column: t(label) }) : t('Sorted by {column}, descending', { column: t(label) })
const STATUS_ORDER: Record<Status, number> = { Draft: 0, Pending: 1, Overdue: 2, Paid: 3 }
const DOT: Record<Status, string> = { Paid: 'bg-success', Pending: 'bg-warning', Overdue: 'bg-error', Draft: 'bg-muted-foreground' }

function compare(a: Invoice, b: Invoice, key: ColumnKey) {
  if (key === 'amount') return a.amount - b.amount
  if (key === 'status') return STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
  return a[key].localeCompare(b[key])
}

export default function SortableTableDemo({ config, variant, size }: DemoProps<SortableTableConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const uid = useId()
  const captionId = `${uid}-caption`
  const [sort, setSort] = useState<Sort>(null)
  const [announcement, setAnnouncement] = useState('')
  const bodyRef = useRef<HTMLTableSectionElement>(null)
  const snapshot = useRef<ReturnType<typeof captureLayout> | null>(null)
  const cfg = useRef(config)
  cfg.current = config

  const columns = compact ? COLUMNS.filter((column) => column.compact) : COLUMNS
  const base = useMemo(() => INVOICES.slice(0, compact ? Math.min(8, config.rowCount) : config.rowCount), [compact, config.rowCount])
  const rows = useMemo(() => {
    if (!sort) return base
    const sign = sort.dir === 'ascending' ? 1 : -1
    return base
      .map((row, index) => ({ row, index }))
      .sort((a, b) => compare(a.row, b.row, sort.key) * sign || a.index - b.index)
      .map(({ row }) => row)
  }, [base, sort])

  // FLIP: rows glide from their old position to the new one.
  useLayoutEffect(() => {
    const snap = snapshot.current
    snapshot.current = null
    const body = bodyRef.current
    if (!snap || !body) return
    if (reduced) {
      body.querySelectorAll<HTMLElement>('tr').forEach((row) => row.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }))
      return
    }
    snap.play(body, { duration: cfg.current.duration, easing: cfg.current.easing })
  }, [sort, reduced])

  const toggle = (column: Column) => {
    const next: Sort = sort?.key === column.key ? { key: column.key, dir: sort.dir === 'ascending' ? 'descending' : 'ascending' } : { key: column.key, dir: 'ascending' }
    if (enhanced && bodyRef.current) snapshot.current = captureLayout(bodyRef.current)
    setSort(next)
    if (enhanced) setAnnouncement(sortedBy(column.label, next.dir))
  }

  const rowH = compact ? 'h-[26px]' : 'h-10'
  // Five columns fit side by side from a stage of 480 px up, in both languages: short dates and narrow cells below
  // 640 px (the German headers and dates are the longest), and one size smaller type below 560 px.
  const cellPad = compact ? 'px-2.5' : 'px-4 @max-[639px]/demo:px-2'
  const text = compact ? 'text-[10px]' : 'text-[13px] @max-[559px]/demo:text-[12px]'

  return (
    <div className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-2.5' : 'p-5 @max-[559px]/demo:p-2')}>
      <div className={cn('flex w-[min(720px,100%)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md', compact ? 'h-full' : 'h-full max-h-[420px]')}>
        {compact ? null : (
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-separator px-4">
            <h2 className="text-[14px] font-semibold tracking-tight text-foreground">{t('Invoices')}</h2>
            <span data-demo="status" className="text-[12px] text-muted-foreground tabular-nums">
              {sort && enhanced
                ? sortedBy(columns.find((c) => c.key === sort.key)?.label ?? '', sort.dir)
                : sort
                  ? t('{count} invoices', { count: rows.length })
                  : t('{count} invoices · original order', { count: rows.length })}
            </span>
          </div>
        )}
        <div data-demo="scroller" role="region" aria-labelledby={captionId} tabIndex={0} className="min-h-0 flex-1 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset">
          <table className="w-full border-separate border-spacing-0 text-left">
            <caption id={captionId} className="sr-only">
              {t('Invoices, sortable by column')}
            </caption>
            <thead>
              <tr>
                {columns.map((column) => {
                  const active = sort?.key === column.key
                  return (
                    <th
                      key={column.key}
                      scope="col"
                      data-demo={`th-${column.key}`}
                      aria-sort={enhanced && active ? sort.dir : undefined}
                      className={cn(
                        'sticky top-0 z-10 border-b border-border bg-card font-medium whitespace-nowrap',
                        cellPad,
                        compact ? 'h-6 text-[9px]' : 'h-10 text-[12px] @max-[559px]/demo:text-[11px]',
                        column.numeric && 'text-right',
                        enhanced && active ? 'text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      <button
                        type="button"
                        data-demo={`sort-${column.key}`}
                        onClick={() => toggle(column)}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus',
                          column.numeric && 'flex-row-reverse',
                          compact ? 'min-h-6 px-1' : 'min-h-7 px-1.5 -mx-1.5',
                        )}
                      >
                        {t(column.label)}
                        {enhanced ? (
                          active ? (
                            sort.dir === 'ascending' ? (
                              <ArrowUpIcon aria-hidden className={cn('text-accent-blue-text', compact ? 'size-2.5' : 'size-3.5')} />
                            ) : (
                              <ArrowDownIcon aria-hidden className={cn('text-accent-blue-text', compact ? 'size-2.5' : 'size-3.5')} />
                            )
                          ) : (
                            <ChevronsUpDownIcon aria-hidden className={cn('opacity-55', compact ? 'size-2.5' : 'size-3.5')} />
                          )
                        ) : null}
                      </button>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody ref={bodyRef}>
              {rows.map((row) => (
                <tr key={row.id} data-flip-id={row.id} data-demo={`row-${row.id}`} className={rowH}>
                  {columns.map((column) => {
                    const active = enhanced && config.highlightColumn && sort?.key === column.key
                    const common = cn('border-b border-separator transition-colors duration-200', cellPad, text, active && 'bg-accent-blue/[0.06]')
                    if (column.key === 'amount')
                      return (
                        <td key={column.key} className={cn(common, 'text-right font-medium text-foreground tabular-nums')}>
                          {money(row.amount)}
                        </td>
                      )
                    if (column.key === 'status')
                      return (
                        <td key={column.key} className={common}>
                          <span className="inline-flex items-center gap-1.5 text-foreground">
                            <span aria-hidden className={cn('size-1.5 rounded-full', DOT[row.status])} />
                            {t(row.status)}
                          </span>
                        </td>
                      )
                    if (column.key === 'due')
                      return (
                        <td key={column.key} className={cn(common, 'whitespace-nowrap text-muted-foreground tabular-nums')}>
                          <span className="@max-[639px]/demo:hidden">{dateLong(row.due)}</span>
                          <span className="hidden @max-[639px]/demo:inline">{dateShort(row.due)}</span>
                        </td>
                      )
                    return (
                      <td key={column.key} className={cn(common, column.key === 'id' ? 'font-medium whitespace-nowrap text-foreground tabular-nums' : 'text-foreground', column.key === 'client' && 'max-w-[10rem] truncate @max-[559px]/demo:max-w-[7.5rem]')}>
                        {row[column.key]}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  )
}

const SORT = (key: string) => `[data-demo="sort-${key}"]`

export const script: ScriptFactory<SortableTableConfig> = (b, { variant, size }) => {
  const plain = variant === 'baseline'
  const settle = 700
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.7] }),
      ...b.click(SORT('amount'), { moveDuration: 600 }),
      b.wait(settle),
      ...b.click(SORT('amount'), { moveDuration: 300 }),
      b.wait(settle),
      ...b.click(SORT('client'), { moveDuration: 500 }),
      b.wait(settle),
    ]
  }
  return [
    b.mark('Sort ascending'),
    b.caption('Activate a column header to sort by it'),
    b.pointer('mouse', { at: [0.85, 0.8] }),
    b.moveTo(SORT('amount'), { duration: 800 }),
    ...b.click(),
    b.notice(plain ? 'Rows jump to the new order; nothing shows which column is sorted' : 'The header shows direction; rows glide to their new positions', { target: '[data-demo="th-amount"]', placement: 'bottom', hold: 2400 }),
    b.wait(settle + 900),
    b.mark('Reverse'),
    b.caption('Activating the same header reverses the order'),
    ...b.click(SORT('amount'), { moveDuration: 400 }),
    b.wait(settle + 600),
    b.mark('Another column'),
    b.caption(plain ? 'Sorting by text works the same way: no feedback' : 'Another column becomes the sort key; the status line shows it'),
    ...b.click(SORT('client'), { moveDuration: 700 }),
    plain ? null : b.notice('The status text is repeated as a polite announcement for screen readers', { target: '[data-demo="status"]', placement: 'left', hold: 2200 }),
    b.wait(settle + 600),
    b.caption('The header stays in place while the body scrolls'),
    b.scroll('[data-demo="scroller"]', { to: 'end', duration: 1200 }),
    b.wait(500),
    ...b.click(SORT('due'), { moveDuration: 700 }),
    b.wait(settle + 600),
    b.scroll('[data-demo="scroller"]', { to: 'start', duration: 800 }),
    b.wait(500),
    b.hidePointer(),
    b.caption(null),
  ]
}
