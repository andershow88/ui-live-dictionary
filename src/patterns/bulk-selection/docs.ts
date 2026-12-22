import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { BulkSelectionConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Bulk selection lets people select several items in a list and apply one action to all of them. A header checkbox selects the page, Shift+click selects a range, and a contextual action bar shows the count and the available actions.',
    howItWorks:
      'Every row has a checkbox. The header checkbox is checked when every row on the page is selected and indeterminate when only some are; clicking it while indeterminate selects the rest of the page, as a native checkbox turns checked, and clicking it while checked clears the page. As soon as anything is selected a contextual action bar slides in and replaces the list title; it shows the count and actions such as Archive, Label and Delete, plus Clear. After the whole page is selected a banner offers to extend the selection to every item that matches, not only the loaded page. Shift+click and Shift+Arrow extend the selection from an anchor, and Escape clears it.',
    trigger: 'Clicking or pressing Space on a checkbox; Shift+click or Shift+Arrow for ranges; the header checkbox for the whole page.',
    whyUseful:
      'Repetitive per-item actions become one action. A visible count and a clear way out keep people in control of what an irreversible action will touch.',
    userExperience:
      'Selecting feels immediate: the row tints, the toolbar appears with the number, and one click applies the action to everything selected.',
    commonlyUsed: ['Email and inbox clients', 'Issue trackers and ticket queues', 'File managers', 'Admin tables and CRM lists'],
  },
  technical: {
    animationProperties: ['transform: translateY() and opacity (action bar)', 'height (select-all banner)', 'transform (FLIP when rows are removed)', 'background-color (row tint)'],
    implementationTechniques: [
      'A set of selected ids plus an anchor index for range selection',
      'A tri-state header checkbox: checked, unchecked, or the DOM property indeterminate',
      'Shift+click and Shift+Arrow range selection between the anchor and the current row',
      'A contextual toolbar that replaces the title and is hidden with inert while not shown',
      'A select-all banner that separates "this page" from "everything" explicitly',
      'Roving tabindex across the row checkboxes so the list is one Tab stop',
      'A polite live region that announces counts',
    ],
    suggestedTiming: '150–220 ms for the action bar and banner.',
    suggestedEasing: 'Ease-out (for example cubic-bezier(0.22, 1, 0.36, 1)).',
    performance: ['Keep the selection in a Set so toggling is O(1).', 'When the selection can include items that are not loaded, store a flag plus exclusions instead of ids.'],
    accessibility: [
      'Native checkboxes with names that include the item ("Select conversation: Q1 roadmap review").',
      'The header checkbox uses the indeterminate state, which assistive technology reports as mixed.',
      'Announce selection changes ("3 conversations selected") in a polite live region.',
      'Never rely on colour alone: the checkbox, the count and the tint together show selection.',
      'Escape and a visible Clear button provide a way out; actions on a selection need confirmation or Undo when destructive.',
    ],
  },
  bestPractices: {
    whenToUse: ['Lists where people repeat the same action on many items', 'Admin, inbox and file views with archive, move, label or delete actions'],
    whenNotToUse: ['Lists with a single, rare action per item', 'Touch-first views without a good alternative such as long-press selection'],
    recommendedBehavior: [
      'Show the count and what an action will apply to',
      'Keep the header checkbox state in sync with the page',
      'Make "all matching items" an explicit second step (the banner)',
      'Offer Undo for destructive actions',
      'Keep the selection when the user scrolls, and clear it when the filter changes',
    ],
    commonMistakes: [
      'Selecting every item silently when the user selects the visible page',
      'A header checkbox that shows unchecked while some rows are selected',
      'Hiding the action bar behind hover',
      'Tiny checkbox targets',
      'Keeping stale selections after the list changes',
    ],
    mobile: ['Use a long-press to enter selection mode and keep checkboxes at least 44 px in touch targets. Replace the toolbar with a bottom action bar that stays reachable.'],
    reducedMotion:
      'With reduced motion, the action bar and banner appear with a short opacity change of about 100 ms and without sliding, and removed rows disappear without the FLIP movement. The count, tint and announcements are unchanged.',
  },
  useCases: [
    { context: 'Email', example: 'Archive or label several conversations at once.' },
    { context: 'Issue tracking', example: 'Assign a milestone to a selected set of issues.' },
    { context: 'File management', example: 'Move or delete multiple files.' },
  ],
  references: [
    { title: 'Developing a Keyboard Interface', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'Toolbar pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/', source: 'WAI-ARIA APG' },
    { title: 'Status Messages (WCAG)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

export function implementation(config: BulkSelectionConfig): ReturnType<DocsModule<BulkSelectionConfig>['implementation']> {
  const { selectAllBanner } = config
  /** What sets the selection in the example: with the banner, any change also ends "all matching". */
  const select = selectAllBanner ? 'select' : 'setSelected'
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: `Selection state with a Set, an anchor for Shift ranges and an indeterminate header checkbox${selectAllBanner ? ', plus an explicit "select all matching" step' : ''}.`,
      code: `import { useEffect, useRef, useState } from 'react'

type Row = { id: string; subject: string }
${selectAllBanner ? "/** 'all': every conversation that matches, also those that are not on this page. */\ntype Selection = Set<string> | 'all'" : 'type Selection = Set<string>'}
type Props = { rows: Row[]; ${selectAllBanner ? 'totalMatching: number; ' : ''}onArchive: (ids: Selection) => void; onLabel: (ids: Selection) => void; onDelete: (ids: Selection) => void }

export function Inbox({ rows, ${selectAllBanner ? 'totalMatching, ' : ''}onArchive, onLabel, onDelete }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
${selectAllBanner ? '  const [allMatching, setAllMatching] = useState(false)\n' : ''}  const anchor = useRef<number | null>(null)
  const header = useRef<HTMLInputElement>(null)

  const pageSelected = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const some = selected.size > 0
${selectAllBanner ? '  const chosen: Selection = allMatching ? \'all\' : selected\n  const count = allMatching ? totalMatching : selected.size\n  // Any other change of the selection ends "all matching".\n  const select: typeof setSelected = (next) => { setSelected(next); setAllMatching(false) }\n' : ''}  useEffect(() => { if (header.current) header.current.indeterminate = some && !pageSelected }, [some, pageSelected])

  function toggle(index: number, shift: boolean) {
    ${select}((current) => {
      const next = new Set(current)
      if (shift && anchor.current !== null) {
        const [a, b] = [Math.min(anchor.current, index), Math.max(anchor.current, index)]
        for (let i = a; i <= b; i++) next.add(rows[i].id)          // range from the anchor
      } else {
        next.has(rows[index].id) ? next.delete(rows[index].id) : next.add(rows[index].id)
        anchor.current = index
      }
      return next
    })
  }

  return (
    <div onKeyDown={(e) => e.key === 'Escape' && ${select}(new Set())}>
      <input ref={header} type="checkbox" aria-label="Select all on this page" checked={pageSelected}
        onChange={() => ${select}(pageSelected ? new Set() : new Set(rows.map((r) => r.id)))} />
      {some && (
        <div role="toolbar" aria-label="Selection actions" className="action-bar">
          <strong>{${selectAllBanner ? 'count' : 'selected.size'}} selected</strong>
          <button onClick={() => onArchive(${selectAllBanner ? 'chosen' : 'selected'})}>Archive</button>
          <button onClick={() => onLabel(${selectAllBanner ? 'chosen' : 'selected'})}>Label</button>
          <button onClick={() => onDelete(${selectAllBanner ? 'chosen' : 'selected'})}>Delete</button>
          <button onClick={() => ${select}(new Set())}>Clear</button>
        </div>
      )}
${selectAllBanner ? '      {pageSelected && !allMatching && <p>All {rows.length} on this page are selected. <button onClick={() => setAllMatching(true)}>Select all {totalMatching}</button></p>}\n' : ''}      {rows.map((row, i) => (
        <label key={row.id}>
          <input type="checkbox" checked={selected.has(row.id)} onChange={() => {}} onClick={(e) => toggle(i, e.shiftKey)} />
          {row.subject}
        </label>
      ))}
      <p role="status" aria-live="polite" className="sr-only">{${selectAllBanner ? 'count' : 'selected.size'}} selected</p>
    </div>
  )
}`,
    },
    {
      id: 'css',
      label: 'CSS (action bar)',
      language: 'css',
      explanation: 'The action bar is always rendered and hidden with inert while empty; it slides with transform and opacity.',
      code: `.action-bar { transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms; }
.action-bar[hidden-state] { transform: translateY(-8px); opacity: 0; pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .action-bar { transition: opacity 100ms; transform: none; }
}`,
    },
  ]
}

export function prompt(config: BulkSelectionConfig): string {
  return `Build a "Bulk Selection" inbox list in React and TypeScript.

Content: a list of conversations (subject, sender, preview, time) with a checkbox per row and a header checkbox.

Behaviour
- Clicking a row checkbox toggles it; Shift+click selects the range from the last toggled row. The header checkbox shows the indeterminate state when only some rows are selected; clicking it selects the whole page (also from the indeterminate state), and clicking it when the page is selected clears it.
- As soon as something is selected a contextual action bar slides in (translateY and opacity, 200 ms ease-out) replacing the title, showing "N selected" and the actions Archive, Label, Delete and Clear. Rows that are removed reflow with a FLIP animation.
${config.selectAllBanner ? '- When every row on the page is selected show a banner "All N conversations on this page are selected. Select all 248 conversations". Choosing it switches to "All 248 conversations are selected" with a Clear selection button.\n' : ''}- Escape clears the selection. Keyboard: Tab enters the list once (roving tabindex across row checkboxes), ArrowUp/ArrowDown move between rows, Space toggles, Shift+Arrow extends the selection.

Accessibility
- Native checkboxes with names that include the subject, a tri-state header checkbox (indeterminate property), a toolbar role for the action bar, and a polite live region announcing "3 conversations selected" and action results.
- Visible focus for every control, targets of at least 24 x 24 px, tint plus checkmark (not colour alone).
- With prefers-reduced-motion: reduce the bar and banner only fade (about 100 ms).`
}
