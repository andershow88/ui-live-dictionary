import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { ArchiveIcon, CheckIcon, MinusIcon, RotateCcwIcon, TagIcon, Trash2Icon, XIcon } from 'lucide-react'
import { captureLayout, focusWithin, showsFocus, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { BulkSelectionConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Conversation = { id: string; from: string; subject: string; preview: string; time: string; unread?: boolean }

const CONVERSATIONS: Conversation[] = [
  { id: 'c1', from: 'Mara Lindqvist', subject: 'Q1 roadmap review', preview: 'Can we move the review to Thursday? I have the updated estimates.', time: '9:41', unread: true },
  { id: 'c2', from: 'Billing Team', subject: 'Invoice INV-2043 is overdue', preview: 'Our records show the payment is 14 days past due.', time: '9:12', unread: true },
  { id: 'c3', from: 'Tomas Reyes', subject: 'Re: Onboarding checklist', preview: 'Looks good. I added two items for the security training.', time: '8:55' },
  { id: 'c4', from: 'Ines Okafor', subject: 'Design tokens migration', preview: 'The new spacing scale is merged. Please check the dark theme.', time: 'Yesterday' },
  { id: 'c5', from: 'Support Desk', subject: 'Ticket #4821 resolved', preview: 'The export issue is fixed in release 4.2.1. Reply to reopen.', time: 'Yesterday' },
  { id: 'c6', from: 'Jonas Weber', subject: 'Offsite logistics', preview: 'Venue is confirmed for the 14th. Dietary forms are due Friday.', time: 'Mon' },
  { id: 'c7', from: 'Priya Nair', subject: 'Analytics weekly digest', preview: 'Activation is up 3 points; the retention cohort needs a closer look.', time: 'Mon' },
  { id: 'c8', from: 'Callum Doyle', subject: 'Contract renewal draft', preview: 'Attached is the draft for the annual renewal with the new terms.', time: 'Dec 14' },
  { id: 'c9', from: 'Sofia Marin', subject: 'Press kit assets', preview: 'The logo pack and screenshots are in the shared folder.', time: 'Dec 13' },
  { id: 'c10', from: 'Henrik Aalto', subject: 'Incident review notes', preview: 'Timeline and follow-ups from last Tuesday’s outage.', time: 'Dec 12' },
]

const TOTAL = 248

function Checkbox({
  checked,
  indeterminate,
  label,
  ring,
  tabIndex,
  onToggle,
  onFocus,
  inputRef,
  demo,
  rowId,
}: {
  checked: boolean
  indeterminate?: boolean
  label: string
  ring: boolean
  tabIndex?: number
  onToggle: (event: MouseEvent<HTMLInputElement>) => void
  onFocus?: (visible: boolean) => void
  inputRef?: (node: HTMLInputElement | null) => void
  demo?: string
  rowId: string
}) {
  const local = useRef<HTMLInputElement | null>(null)
  useEffect(() => {
    if (local.current) local.current.indeterminate = Boolean(indeterminate)
  }, [indeterminate])
  return (
    <span className="relative flex size-7 shrink-0 items-center justify-center">
      <input
        ref={(node) => {
          local.current = node
          inputRef?.(node)
        }}
        type="checkbox"
        data-demo={demo}
        data-ring-id={rowId}
        aria-label={label}
        checked={checked}
        tabIndex={tabIndex}
        onClick={onToggle}
        onChange={() => {}}
        onFocus={(event) => onFocus?.(showsFocus(event.currentTarget))}
        className="peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-md outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus"
      />
      <span
        aria-hidden
        className={cn(
          'pointer-events-none flex size-4 items-center justify-center rounded-[5px] border transition-colors duration-150',
          checked || indeterminate ? 'border-accent-blue-solid bg-accent-blue-solid text-white' : 'border-muted-foreground/70 bg-background',
          ring && 'outline-2 outline-offset-2 outline-solid outline-focus',
        )}
      >
        {indeterminate ? <MinusIcon className="size-3" strokeWidth={3} /> : checked ? <CheckIcon className="size-3" strokeWidth={3} /> : null}
      </span>
    </span>
  )
}

export default function BulkSelectionDemo({ config, variant, size }: DemoProps<BulkSelectionConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const uid = useId()
  const [rows, setRows] = useState<Conversation[]>(() => CONVERSATIONS.slice(0, compact ? 4 : 8))
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [all, setAll] = useState(false)
  const [labelled, setLabelled] = useState<Set<string>>(new Set())
  const [total, setTotal] = useState(TOTAL)
  const [announcement, setAnnouncement] = useState('')
  const [focusIndex, setFocusIndex] = useState(0)
  const [ringId, setRingId] = useState<string | null>(null)
  const anchor = useRef<number | null>(null)
  const boxes = useRef<Array<HTMLInputElement | null>>([])
  const listRef = useRef<HTMLDivElement>(null)
  const snapshot = useRef<ReturnType<typeof captureLayout> | null>(null)
  const cfg = useRef(config)
  cfg.current = config
  const refocus = useRef(false)

  const count = all ? total : selected.size
  const pageSelected = rows.length > 0 && rows.every((row) => selected.has(row.id))
  const some = selected.size > 0
  const showBanner = !compact && enhanced && config.selectAllBanner && pageSelected && !all && total > rows.length

  useLayoutEffect(() => {
    const snap = snapshot.current
    snapshot.current = null
    if (snap && listRef.current && !reduced) snap.play(listRef.current, { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }, [rows, reduced])

  // The toolbar goes inert once nothing is selected, and with it the button that had the focus: if the focus was in
  // the bar (or on "Clear selection"), it moves on to a row. A demo whose focus is emulated or elsewhere is left alone.
  useLayoutEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    const index = Math.max(0, Math.min(rows.length - 1, focusIndex))
    boxes.current[index]?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, selected, all])
  const keepFocus = () => {
    const active = focusWithin(listRef.current?.closest('[data-demo-root]') ?? listRef.current)
    if (active?.closest('[data-demo="action-bar"], [data-demo="clear-all"]')) refocus.current = true
  }

  const announce = (text: string) => setAnnouncement(text)
  const allSelected = (n: number) => t.n(n, 'All {count} conversation selected', 'All {count} conversations selected', { count: formatNumber(n) })

  const toggleRow = (index: number, shift: boolean) => {
    const id = rows[index].id
    setAll(false)
    setSelected((current) => {
      const next = new Set(current)
      if (shift && anchor.current !== null) {
        const [from, to] = [Math.min(anchor.current, index), Math.max(anchor.current, index)]
        for (let i = from; i <= to; i++) next.add(rows[i].id)
      } else if (next.has(id)) next.delete(id)
      else next.add(id)
      announce(next.size ? t.n(next.size, '{count} conversation selected', '{count} conversations selected', { count: formatNumber(next.size) }) : t('Selection cleared'))
      return next
    })
    if (!shift || anchor.current === null) anchor.current = index
    setFocusIndex(index)
  }

  // Like a native checkbox, the header turns checked from unchecked and from indeterminate (selecting the rest of the
  // page); only a checked header clears.
  const toggleAllOnPage = () => {
    setAll(false)
    if (pageSelected || all) {
      setSelected(new Set())
      announce(t('Selection cleared'))
    } else {
      setSelected(new Set(rows.map((row) => row.id)))
      announce(t.n(rows.length, '{count} conversation on this page selected', '{count} conversations on this page selected', { count: formatNumber(rows.length) }))
    }
  }

  const clear = () => {
    keepFocus()
    setSelected(new Set())
    setAll(false)
    anchor.current = null
    announce(t('Selection cleared'))
  }

  const remove = (kind: 'archived' | 'deleted') => {
    const ids = all ? new Set(rows.map((row) => row.id)) : selected
    if (!ids.size) return
    keepFocus()
    const n = all ? total : ids.size
    if (listRef.current) snapshot.current = captureLayout(listRef.current)
    setRows((current) => current.filter((row) => !ids.has(row.id)))
    setTotal((current) => (all ? 0 : current - ids.size))
    setSelected(new Set())
    setAll(false)
    anchor.current = null
    announce(
      kind === 'archived'
        ? t.n(n, '{count} conversation archived', '{count} conversations archived', { count: formatNumber(n) })
        : t.n(n, '{count} conversation deleted', '{count} conversations deleted', { count: formatNumber(n) }),
    )
  }

  const addLabel = () => {
    const ids = all ? rows.map((row) => row.id) : [...selected]
    setLabelled((current) => new Set([...current, ...ids]))
    const n = all ? total : ids.length
    announce(t.n(n, 'Label “Follow-up” added to {count} conversation', 'Label “Follow-up” added to {count} conversations', { count: formatNumber(n) }))
  }

  const restore = () => {
    setRows(CONVERSATIONS.slice(0, compact ? 4 : 8))
    setTotal(TOTAL)
    setLabelled(new Set())
    announce(t('Conversations restored'))
  }

  useDemoApi({
    rangeSelect: (index: number) => toggleRow(index, true),
    selectAllConversations: () => {
      setAll(true)
      announce(allSelected(total))
    },
  })

  const focusRow = (index: number) => {
    const next = Math.max(0, Math.min(rows.length - 1, index))
    setFocusIndex(next)
    boxes.current[next]?.focus({ preventScroll: true })
    setRingId(`row-${next}`)
    return next
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement
    const rowIndex = Number(target.closest('[data-row-index]')?.getAttribute('data-row-index') ?? -1)
    if (target.dataset.ringId) setRingId(target.dataset.ringId)
    if (enhanced && event.key === 'Escape' && (some || all)) {
      event.preventDefault()
      clear()
      return
    }
    if (!enhanced || rowIndex < 0) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const next = focusRow(rowIndex + (event.key === 'ArrowDown' ? 1 : -1))
      if (event.shiftKey) {
        if (anchor.current === null) anchor.current = rowIndex
        const [from, to] = [Math.min(anchor.current, next), Math.max(anchor.current, next)]
        setAll(false)
        setSelected((current) => {
          const out = new Set(current)
          for (let i = from; i <= to; i++) out.add(rows[i].id)
          announce(t.n(out.size, '{count} conversation selected', '{count} conversations selected', { count: formatNumber(out.size) }))
          return out
        })
      }
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      focusRow(event.key === 'Home' ? 0 : rows.length - 1)
    } else if (event.key === ' ' && !event.nativeEvent.isTrusted) {
      // Synthetic key events have no default action; real Space presses toggle the native checkbox.
      toggleRow(rowIndex, false)
    }
  }

  const rowH = compact ? 'h-8' : 'h-11'
  const barVisible = enhanced && (some || all)
  const move = reduced ? '' : 'transition-[transform,opacity] duration-200 ease-out'
  const barClass = cn(
    'absolute inset-0 flex items-center gap-1',
    move,
    reduced && 'transition-opacity duration-100',
    barVisible ? 'translate-y-0 opacity-100' : cn('pointer-events-none opacity-0', reduced ? '' : '-translate-y-2'),
  )

  const actionButton = (key: string, label: string, Icon: typeof ArchiveIcon, onClick: () => void, iconClass?: string) => (
    <button
      key={key}
      type="button"
      data-demo={key}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
        compact ? 'h-6 px-1.5 text-[9px]' : 'h-8 px-2.5 text-[12.5px] @max-[559px]/demo:gap-1 @max-[559px]/demo:px-1.5',
      )}
    >
      <Icon aria-hidden className={cn(compact ? 'size-3' : 'size-3.5', iconClass)} />
      {t(label)}
    </button>
  )

  return (
    <div className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-2.5' : 'p-5 @max-[559px]/demo:p-2')} onKeyDown={onKeyDown} onPointerDown={() => setRingId(null)}>
      <div className={cn('flex w-[min(680px,100%)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md', compact ? 'h-full' : 'h-full max-h-[456px]')}>
        <div className={cn('flex shrink-0 items-center gap-2 border-b border-separator', compact ? 'h-8 px-2' : 'h-12 px-3 @max-[559px]/demo:px-2')}>
          {enhanced ? (
            <Checkbox
              demo="select-page"
              rowId="header"
              label={pageSelected || all ? t('Deselect all conversations on this page') : t('Select all conversations on this page')}
              checked={pageSelected || all}
              indeterminate={some && !pageSelected && !all}
              ring={ringId === 'header'}
              onToggle={toggleAllOnPage}
              onFocus={(visible) => visible && setRingId('header')}
            />
          ) : (
            <span className="size-2 shrink-0" />
          )}
          <div className="relative h-full min-w-0 flex-1">
            <div className={cn('absolute inset-0 flex items-center justify-between gap-2', move, barVisible ? 'pointer-events-none opacity-0' : 'opacity-100')} aria-hidden={barVisible} inert={barVisible}>
              <h2 className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[11px]' : 'text-[14px]')}>{t('Inbox')}</h2>
              <span className={cn('text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-[12px]')}>{t('{count} conversations', { count: formatNumber(total) })}</span>
            </div>
            <div data-demo="action-bar" role="toolbar" aria-label={t('Selection actions')} aria-hidden={!barVisible} inert={!barVisible} className={barClass}>
              <span data-demo="count" className={cn('mr-1 font-semibold whitespace-nowrap text-foreground tabular-nums', compact ? 'text-[10px]' : 'text-[13px]')}>
                {t('{count} selected', { count: formatNumber(count) })}
              </span>
              <span aria-hidden className="mr-0.5 text-muted-foreground @max-[559px]/demo:hidden">
                ·
              </span>
              {actionButton('archive', 'Archive', ArchiveIcon, () => remove('archived'))}
              {actionButton('label', 'Label', TagIcon, addLabel)}
              {actionButton('delete', 'Delete', Trash2Icon, () => remove('deleted'), 'text-error')}
              <span className="flex-1" />
              {actionButton('clear', 'Clear', XIcon, clear)}
            </div>
          </div>
        </div>

        {enhanced && !compact ? (
          <div
            aria-hidden={!showBanner && !all}
            className={cn('shrink-0 overflow-hidden border-separator bg-accent-blue/[0.07]', reduced ? '' : 'transition-[height] duration-200 ease-out', showBanner || all ? 'h-9 border-b' : 'h-0')}
          >
            <div className="flex h-9 items-center justify-center gap-2 px-3 text-[12.5px] @max-[559px]/demo:px-2 @max-[559px]/demo:text-[12px] text-foreground" data-demo="banner">
              {all ? (
                <>
                  <span>
                    {t.rich('All <b>{count}</b> conversations are selected.', { b: (children) => <strong className="tabular-nums">{children}</strong> }, { count: formatNumber(total) })}
                  </span>
                  <button type="button" data-demo="clear-all" inert={!all} onClick={clear} className="rounded-md px-1.5 py-0.5 font-medium text-accent-blue-text underline outline-none focus-visible:ring-2 focus-visible:ring-focus">
                    {t('Clear selection')}
                  </button>
                </>
              ) : (
                <>
                  <span>
                    {t.rich(
                      'All <b>{count}</b><wide> conversations</wide> on this page are selected.',
                      { b: (children) => <strong className="tabular-nums">{children}</strong>, wide: (children) => <span className="@max-[559px]/demo:hidden">{children}</span> },
                      { count: rows.length },
                    )}
                  </span>
                  <button
                    type="button"
                    data-demo="select-all"
                    inert={!showBanner}
                    onClick={() => {
                      setAll(true)
                      announce(allSelected(total))
                    }}
                    className="rounded-md px-1.5 py-0.5 font-medium text-accent-blue-text underline outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    {t.rich('Select all {count}<wide> conversations</wide>', { wide: (children) => <span className="@max-[559px]/demo:sr-only">{children}</span> }, { count: formatNumber(total) })}
                  </button>
                </>
              )}
            </div>
          </div>
        ) : null}

        <div ref={listRef} role="group" aria-label={t('Conversations')} data-demo="list" className="min-h-0 flex-1 overflow-y-auto">
          {rows.map((row, index) => {
            const isSelected = selected.has(row.id) || all
            return (
              <div
                key={row.id}
                data-flip-id={row.id}
                data-row-index={index}
                data-demo={`row-${index}`}
                className={cn('flex items-center gap-2 border-b border-separator last:border-b-0', compact ? 'px-2' : 'px-3', rowH, isSelected ? 'bg-[var(--chip-on)]' : 'bg-card')}
              >
                {enhanced ? (
                  <Checkbox
                    demo={`check-${index}`}
                    rowId={`row-${index}`}
                    label={t('Select conversation: {subject}', { subject: t(row.subject) })}
                    checked={isSelected}
                    tabIndex={Math.min(focusIndex, rows.length - 1) === index ? 0 : -1}
                    ring={ringId === `row-${index}`}
                    inputRef={(node) => {
                      boxes.current[index] = node
                    }}
                    onToggle={(event) => toggleRow(index, event.shiftKey)}
                    onFocus={(visible) => {
                      setFocusIndex(index)
                      if (visible) setRingId(`row-${index}`)
                    }}
                  />
                ) : null}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn('truncate text-foreground', compact ? 'text-[10px]' : 'text-[13px]', row.unread ? 'font-semibold' : 'font-medium')}>{t(row.subject)}</span>
                    {labelled.has(row.id) ? (
                      <span className={cn('shrink-0 rounded-full bg-accent-blue/12 font-medium text-accent-blue-text', compact ? 'px-1.5 text-[8px]' : 'px-2 py-px text-[11px]')}>{t('Follow-up')}</span>
                    ) : null}
                  </div>
                  {compact ? null : (
                    <div className="truncate text-[12px] text-muted-foreground">
                      <span className="text-foreground/80">{t(row.from)}</span> — {t(row.preview)}
                    </div>
                  )}
                </div>
                {enhanced ? (
                  <span className={cn('shrink-0 text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-[12px]')}>{t(row.time)}</span>
                ) : (
                  <div className="flex shrink-0 items-center gap-0.5">
                    <span className={cn('mr-2 text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-[12px]')}>{t(row.time)}</span>
                    {(
                      [
                        ['archive', ArchiveIcon, 'Archive'],
                        ['delete', Trash2Icon, 'Delete'],
                      ] as const
                    ).map(([kind, Icon, name]) => (
                      <button
                        key={kind}
                        type="button"
                        data-demo={`${kind}-${index}`}
                        aria-label={t('{action}: {subject}', { action: t(name), subject: t(row.subject) })}
                        onClick={() => {
                          if (listRef.current) snapshot.current = captureLayout(listRef.current)
                          setRows((current) => current.filter((r) => r.id !== row.id))
                          setTotal((current) => current - 1)
                          announce(
                            kind === 'archive'
                              ? t.n(1, '{count} conversation archived', '{count} conversations archived')
                              : t.n(1, '{count} conversation deleted', '{count} conversations deleted'),
                          )
                        }}
                        className={cn('flex items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'size-6' : 'size-7')}
                      >
                        <Icon className={compact ? 'size-3' : 'size-3.5'} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
          {rows.length === 0 ? (
            <div className="flex h-full min-h-32 flex-col items-center justify-center gap-2 text-center">
              <span className="text-[13px] text-muted-foreground">{t('Nothing left in this view.')}</span>
              <button type="button" onClick={restore} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus">
                <RotateCcwIcon className="size-3.5" />
                {t('Restore conversations')}
              </button>
            </div>
          ) : null}
        </div>
      </div>
      <div id={`${uid}-live`} className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  )
}

const CHECK = (i: number) => `[data-demo="check-${i}"]`

export const script: ScriptFactory<BulkSelectionConfig> = (b, { config, variant, size }) => {
  if (variant === 'baseline') {
    if (size === 'card') {
      return [b.pointer('mouse', { at: [0.8, 0.6] }), ...b.click('[data-demo="archive-0"]', { moveDuration: 600 }), b.wait(400), ...b.click('[data-demo="archive-0"]', { moveDuration: 300 }), b.wait(400), ...b.click('[data-demo="archive-0"]', { moveDuration: 300 }), b.wait(500)]
    }
    return [
      b.mark('One by one'),
      b.caption('Without selection, every conversation needs its own click'),
      b.pointer('mouse', { at: [0.8, 0.6] }),
      ...b.click('[data-demo="archive-1"]', { moveDuration: 900 }),
      b.wait(500),
      ...b.click('[data-demo="archive-1"]', { moveDuration: 500 }),
      b.wait(500),
      b.notice('Three conversations, three separate clicks', { target: '[data-demo="list"]', placement: 'left', hold: 2200 }),
      ...b.click('[data-demo="archive-1"]', { moveDuration: 500 }),
      b.wait(900),
      b.caption('There is no way to act on many at once'),
      b.wait(900),
      b.caption(null),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.8] }),
      ...b.click(CHECK(0), { moveDuration: 600 }),
      b.wait(250),
      ...b.click(CHECK(1), { moveDuration: 350 }),
      b.wait(700),
      ...b.click('[data-demo="select-page"]', { moveDuration: 400 }),
      b.wait(900),
    ]
  }
  return [
    b.mark('Select'),
    b.caption('Select conversations with their checkboxes'),
    b.pointer('mouse', { at: [0.85, 0.8] }),
    ...b.click(CHECK(0), { moveDuration: 800 }),
    b.wait(200),
    ...b.click(CHECK(1), { moveDuration: 450 }),
    b.notice('The action bar slides in with the count', { target: '[data-demo="action-bar"]', placement: 'bottom', hold: 2200 }),
    b.wait(700),
    b.mark('Range'),
    b.caption('Shift + click selects everything in between'),
    b.moveTo(CHECK(4), { duration: 600 }),
    b.call(({ api }) => (api.rangeSelect as (i: number) => void)(4)),
    b.wait(900),
    b.mark('Select all'),
    b.caption('The header checkbox selects the whole page'),
    ...b.click('[data-demo="select-page"]', { moveDuration: 600 }),
    b.wait(300),
    ...(config.selectAllBanner
      ? [
          b.notice('A banner offers to extend the selection beyond the visible page', { target: '[data-demo="banner"]', placement: 'bottom', hold: 2400 }),
          b.wait(500),
          ...b.click('[data-demo="select-all"]', { moveDuration: 700 }),
        ]
      : []),
    b.wait(900),
    b.mark('Keyboard'),
    b.caption('Escape clears the selection; Space and Shift + Arrow work from the keyboard'),
    b.focus(CHECK(2)),
    b.key('Escape'),
    b.wait(400),
    b.key(' ', { target: CHECK(2) }),
    b.key('ArrowDown', { modifiers: { shiftKey: true } }),
    b.key('ArrowDown', { modifiers: { shiftKey: true } }),
    b.wait(500),
    b.mark('Act'),
    b.caption('One action applies to every selected conversation'),
    ...b.click('[data-demo="archive"]', { moveDuration: 800 }),
    b.wait(1000),
    b.hidePointer(),
    b.caption(null),
  ]
}
