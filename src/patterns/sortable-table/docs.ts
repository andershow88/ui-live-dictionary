import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { SortableTableConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A sortable table lets people reorder rows by any column. Each column header contains a button; activating it sorts ascending, activating it again sorts descending, and the header shows which column is the sort key and in which direction.',
    howItWorks:
      'Every sortable header holds a real button. The current sort column gets aria-sort="ascending" or "descending" on its th element and a direction icon; other columns show a neutral icon. Rows are sorted with a stable comparison, and a FLIP animation moves each row from its old position to the new one so the eye can follow where rows went. The change is announced in a polite live region.',
    trigger: 'Clicking, tapping or pressing Enter or Space on a column header button.',
    whyUseful:
      'People scan tables to find the largest, newest or alphabetically first item. Sorting turns a list into an answer, and a visible direction indicator makes the current order unambiguous.',
    userExperience:
      'The header reacts at once with an arrow, the sorted column is subtly highlighted, and rows slide into their new order instead of teleporting.',
    commonlyUsed: ['Invoice and order lists', 'Admin and user management tables', 'Analytics and report tables', 'File and document browsers'],
  },
  technical: {
    animationProperties: ['transform: translate() (FLIP on rows)', 'background-color (sorted column highlight)', 'opacity (reduced motion)'],
    implementationTechniques: [
      'A button inside each th, so the control is focusable and keyboard operable',
      'aria-sort on the th of the active column only, with a visible icon as well',
      'Stable sorting with the original index as a tie-breaker, and a type-aware comparison for numbers, dates and enumerations',
      'FLIP: measure the rows, change the order, measure again, then animate the difference with transform',
      'A sticky thead inside a scrolling wrapper; sticky cells need border-collapse: separate',
      'Numeric columns right-aligned with font-variant-numeric: tabular-nums',
    ],
    suggestedTiming: '300–450 ms for the row movement.',
    suggestedEasing: 'Ease-out such as cubic-bezier(0.22, 1, 0.36, 1): rows start moving immediately and settle softly.',
    performance: [
      'Only transform is animated; the DOM order changes once, up front.',
      'Measure all rows once before and once after the change; do not read layout inside a loop.',
      'For thousands of rows sort the data on the server or combine this with virtualization, where FLIP applies only to visible rows.',
    ],
    accessibility: [
      'Use native buttons in headers; the visible column name is the accessible name, the icon is decorative.',
      'Set aria-sort only on the column that is currently sorted.',
      'Announce the result politely, for example "Sorted by Amount, descending".',
      'Do not rely on the icon colour alone: the arrow shape shows direction.',
      'Keep the header visible with position: sticky and make the scroll area focusable so keyboard users can scroll it.',
    ],
  },
  bestPractices: {
    whenToUse: ['Tables with more than a handful of rows where users look for extremes or a specific order', 'Columns with comparable values: numbers, dates, names, status'],
    whenNotToUse: ['Very short lists where sorting adds controls without value', 'Content where order carries meaning, such as ranked steps'],
    recommendedBehavior: [
      'Make the whole header cell a comfortable target, not only the icon',
      'Sort numbers numerically, dates chronologically and statuses by a meaningful rank',
      'Keep the sort stable so equal values keep their relative order',
      'Preserve the sort when data refreshes',
      'Right-align numeric columns and use tabular figures',
    ],
    commonMistakes: [
      'Changing the order without any indicator of the sort column or direction',
      'Putting click handlers on th elements instead of buttons',
      'Leaving aria-sort on several columns at once',
      'Sorting numbers as text so 1,000 sorts before 200',
      'Animating all rows at once on very large tables',
    ],
    mobile: ['Wide tables scroll horizontally inside their wrapper; keep the first column sticky when rows are identified by it, and keep header buttons at least 24 px tall.'],
    reducedMotion:
      'With reduced motion, rows do not travel: the new order appears at once with a brief 140 ms opacity change, while the arrow, the highlight and the announcement still communicate the sort.',
  },
  useCases: [
    { context: 'Finance', example: 'Sort invoices by amount or due date to find what is overdue.' },
    { context: 'Administration', example: 'Sort team members by role or last activity.' },
    { context: 'Reporting', example: 'Rank campaigns by conversion or spend.' },
  ],
  references: [
    { title: 'Sortable Table Example', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/', source: 'WAI-ARIA APG' },
    { title: 'aria-sort', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-sort', source: 'MDN' },
    { title: 'font-variant-numeric', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric', source: 'MDN' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
  ],
}

export function implementation(config: SortableTableConfig): ReturnType<DocsModule<SortableTableConfig>['implementation']> {
  const { duration, easing, highlightColumn } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A sortable table with aria-sort, a stable comparison and a FLIP animation for the rows (rows carry data-flip-id).',
      code: `import { useLayoutEffect, useMemo, useRef, useState } from 'react'

type Sort = { key: 'id' | 'client' | 'amount'; dir: 'ascending' | 'descending' } | null

type Invoice = { id: string; client: string; amount: number }

const formatMoney = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

function SortIcon({ active, dir }: { active: boolean; dir?: 'ascending' | 'descending' }) {
  return <span aria-hidden="true">{!active ? '↕' : dir === 'ascending' ? '↑' : '↓'}</span>
}

export function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
  const [sort, setSort] = useState<Sort>(null)
  const [message, setMessage] = useState('')
  const body = useRef<HTMLTableSectionElement>(null)
  const first = useRef(new Map<string, DOMRect>())

  const rows = useMemo(() => {
    if (!sort) return invoices
    const sign = sort.dir === 'ascending' ? 1 : -1
    return invoices
      .map((row, index) => ({ row, index }))
      .sort((a, b) => (a.row[sort.key] > b.row[sort.key] ? 1 : a.row[sort.key] < b.row[sort.key] ? -1 : 0) * sign || a.index - b.index)
      .map(({ row }) => row)
  }, [invoices, sort])

  function toggle(key: NonNullable<Sort>['key'], label: string) {
    // First: measure every row before the order changes.
    first.current.clear()
    body.current?.querySelectorAll<HTMLElement>('tr[data-id]').forEach((tr) => first.current.set(tr.dataset.id!, tr.getBoundingClientRect()))
    const dir = sort?.key === key && sort.dir === 'ascending' ? 'descending' : 'ascending'
    setSort({ key, dir })
    setMessage(\`Sorted by \${label}, \${dir}\`)
  }

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    body.current?.querySelectorAll<HTMLElement>('tr[data-id]').forEach((tr) => {
      const before = first.current.get(tr.dataset.id!)
      if (!before) return
      const dy = before.top - tr.getBoundingClientRect().top      // Last → Invert
      if (Math.abs(dy) < 1) return
      tr.animate([{ transform: \`translateY(\${dy}px)\` }, { transform: 'none' }], { duration: ${duration}, easing: '${easing}' }) // Play
    })
  }, [sort])

  return (
    <div className="scroll" role="region" aria-label="Invoices" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col" aria-sort={sort?.key === 'client' ? sort.dir : undefined}>
              <button onClick={() => toggle('client', 'Client')}>Client <SortIcon active={sort?.key === 'client'} dir={sort?.dir} /></button>
            </th>
            <th scope="col" aria-sort={sort?.key === 'amount' ? sort.dir : undefined} className="num">
              <button onClick={() => toggle('amount', 'Amount')}>Amount <SortIcon active={sort?.key === 'amount'} dir={sort?.dir} /></button>
            </th>
          </tr>
        </thead>
        <tbody ref={body}>
          {rows.map((r) => (
            <tr key={r.id} data-id={r.id}>
              <td>{r.client}</td>
              <td className="num">{formatMoney(r.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status" aria-live="polite" className="sr-only">{message}</p>
    </div>
  )
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: `Sticky header inside a scroll wrapper, right-aligned tabular numbers${highlightColumn ? ' and a subtle highlight for the sorted column' : ''}.`,
      code: `.scroll { max-height: 420px; overflow: auto; }
table { width: 100%; border-collapse: separate; border-spacing: 0; }   /* required for sticky cells with borders */
thead th { position: sticky; top: 0; z-index: 1; background: var(--card); border-bottom: 1px solid var(--border); }
th button { display: inline-flex; align-items: center; gap: 4px; min-height: 28px; background: none; border: 0; font: inherit; }
th button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
${highlightColumn ? `th[aria-sort] { color: var(--foreground); }\n` : ''}@media (prefers-reduced-motion: reduce) { tbody tr { animation: none; } }`,
    },
  ]
}

export function prompt(config: SortableTableConfig): string {
  const { duration, easing, highlightColumn, rowCount } = config
  return `Build an accessible "Sortable Table" in React and TypeScript.

Content: an invoices table with ${rowCount} rows and the columns Invoice, Client, Status, Due date and Amount, inside a scrollable wrapper (focusable, role="region" with a name) with a sticky header.

Behaviour
- Each column header contains a real button. The first activation sorts ascending, the next descending, and so on. Only the current sort column has aria-sort ("ascending" or "descending") on its th, plus a visible direction icon (arrow up or down; a neutral up-down icon for other columns).
- Sorting is stable (tie-break on the original index) and type-aware: numbers numerically, dates chronologically, status by rank.
- Rows reorder with a FLIP animation: measure first, change the order, measure last, animate translateY from the difference to zero over ${duration} ms with ${easing}. Animate transform only.
${highlightColumn ? '- Cells of the sorted column get a very subtle tinted background.\n' : ''}- The numeric Amount column is right-aligned with tabular numbers and currency formatting.
- Announce each change in a polite live region, for example "Sorted by Amount, descending".

Accessibility: header button names equal the visible column names, icons are aria-hidden, every button has a visible focus indicator and a target of at least 24 px. With prefers-reduced-motion: reduce replace the row movement with an instant reorder and a short opacity change.`
}
