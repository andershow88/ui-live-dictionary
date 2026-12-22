import { useLayoutEffect, useRef, useState } from 'react'
import { FileSpreadsheetIcon, FileTextIcon, FolderIcon, ImageIcon, PresentationIcon, Trash2Icon, UndoIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { captureLayout, focusWithin, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ListItemRemovalConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type FileItem = { id: string; name: string; meta: string; icon: LucideIcon; tone: string }

const FILES: FileItem[] = [
  { id: 'design', name: 'Design System.fig', meta: '12.4 MB · Edited today', icon: ImageIcon, tone: 'bg-chart-3/20 text-chart-3' },
  { id: 'report', name: 'Monthly Report.pdf', meta: '2.1 MB · Edited yesterday', icon: FileTextIcon, tone: 'bg-error/15 text-error' },
  { id: 'roadmap', name: 'Product Roadmap.md', meta: '18 KB · Edited Monday', icon: FileTextIcon, tone: 'bg-accent-blue/15 text-accent-blue-text' },
  { id: 'assets', name: 'Project Assets', meta: '48 items · Edited last week', icon: FolderIcon, tone: 'bg-warning/20 text-warning' },
  { id: 'metrics', name: 'Q4 Metrics.xlsx', meta: '640 KB · Edited last week', icon: FileSpreadsheetIcon, tone: 'bg-success/15 text-success' },
  { id: 'deck', name: 'Investor Deck.key', meta: '24.8 MB · Edited Dec 2', icon: PresentationIcon, tone: 'bg-chart-4/25 text-chart-4' },
]

type Notice = { message: string; item: FileItem; index: number }

function exitKeyframes(style: ListItemRemovalConfig['exitStyle'], reduced: boolean): Keyframe[] {
  if (reduced || style === 'fade') return [{ opacity: 1 }, { opacity: 0 }]
  if (style === 'slide') return [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: 'translateX(36px)' }]
  return [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.9)' }]
}

export default function ListItemRemovalDemo({ config, variant, size }: DemoProps<ListItemRemovalConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const source = compact ? FILES.slice(0, 4) : FILES
  const [items, setItems] = useState<FileItem[]>(source)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [entering, setEntering] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  // Deleted files that can still be restored, the last one on top: Undo takes them back in reverse order, so each returns to its own place.
  const deleted = useRef<Notice[]>([])
  // Where the focus goes when the row that has it is gone: the next row's delete button, else the previous one's, else Undo.
  const refocus = useRef<string | 'undo' | null>(null)
  const wraps = useRef(new Map<string, HTMLLIElement>())
  const contents = useRef(new Map<string, HTMLDivElement>())
  const snapshot = useRef<ReturnType<typeof captureLayout> | null>(null)
  const itemsRef = useRef(items)
  itemsRef.current = items
  const cfg = useRef(config)
  cfg.current = config
  const cancelNotice = useRef<(() => void) | null>(null)
  const [removing, setRemoving] = useState<Set<string>>(new Set())
  const rowH = 36

  // FLIP: play after the DOM changed (technique "flip" for removal and for undo).
  useLayoutEffect(() => {
    const snap = snapshot.current
    snapshot.current = null
    if (snap && listRef.current) snap.play(listRef.current, { duration: cfg.current.collapseDuration, easing: cfg.current.easing })
    const target = refocus.current
    if (!target) return
    refocus.current = null
    const button = target === 'undo' ? rootRef.current?.querySelector<HTMLElement>('[data-demo="undo"]') : wraps.current.get(target)?.querySelector<HTMLElement>('button')
    button?.focus({ preventScroll: true })
  }, [items])

  // Enter animation for a restored item.
  useLayoutEffect(() => {
    if (!entering) return
    const id = entering
    setEntering(null)
    const wrap = wraps.current.get(id)
    const content = contents.current.get(id)
    if (!wrap || !content || !enhanced) return
    const c = cfg.current
    const timing = { easing: c.easing, fill: 'backwards' as const }
    if (c.technique === 'height' && !reduced) {
      wrap.animate([{ height: '0px' }, { height: `${wrap.offsetHeight}px` }], { ...timing, duration: c.collapseDuration })
      content.animate(exitKeyframes(c.exitStyle, reduced).slice().reverse(), { ...timing, duration: c.exitDuration, delay: c.collapseDuration * 0.35 })
    } else {
      content.animate(exitKeyframes(c.exitStyle, reduced).slice().reverse(), { ...timing, duration: Math.max(c.exitDuration, 160), delay: reduced ? 0 : c.collapseDuration * 0.3 })
    }
  }, [entering, enhanced, reduced])

  const showNotice = (next: Notice) => {
    deleted.current.push(next)
    setNotice(next)
    expireNotice()
  }
  const expireNotice = () => {
    cancelNotice.current?.()
    cancelNotice.current = timers.after(5000, () => {
      deleted.current = []
      setNotice(null)
    })
  }

  const finish = (item: FileItem, index: number) => {
    setItems((list) => list.filter((x) => x.id !== item.id))
    setRemoving((set) => {
      const next = new Set(set)
      next.delete(item.id)
      return next
    })
    showNotice({ message: t('Deleted “{name}”', { name: item.name }), item, index })
    setAnnouncement(t('{name} deleted. Undo available.', { name: item.name }))
  }

  const remove = (id: string) => {
    const index = itemsRef.current.findIndex((x) => x.id === id)
    const item = itemsRef.current[index]
    if (!item || removing.has(id)) return
    if (focusWithin(wraps.current.get(id)) && refocus.current === null) {
      const neighbour = itemsRef.current[index + 1] ?? itemsRef.current[index - 1]
      refocus.current = neighbour ? neighbour.id : 'undo'
    }
    if (!enhanced) {
      finish(item, index)
      return
    }
    const c = cfg.current
    const wrap = wraps.current.get(id)
    const content = contents.current.get(id)
    if (!wrap || !content) return finish(item, index)
    setRemoving((set) => new Set(set).add(id))
    const exit = content.animate(exitKeyframes(c.exitStyle, reduced), { duration: reduced ? 120 : c.exitDuration, easing: c.easing, fill: 'forwards' })
    if (reduced) {
      exit.onfinish = () => finish(item, index)
    } else if (c.technique === 'height') {
      const collapse = wrap.animate([{ height: `${wrap.offsetHeight}px` }, { height: '0px' }], {
        duration: c.collapseDuration,
        delay: c.exitDuration * 0.55,
        easing: c.easing,
        fill: 'forwards',
      })
      collapse.onfinish = () => finish(item, index)
    } else {
      exit.onfinish = () => {
        if (listRef.current) snapshot.current = captureLayout(listRef.current)
        finish(item, index)
      }
    }
  }

  const undo = () => {
    const last = deleted.current.pop()
    if (!last) return
    const { item, index } = last
    const below = deleted.current[deleted.current.length - 1]
    if (below) {
      setNotice(below)
      expireNotice()
    } else {
      cancelNotice.current?.()
      setNotice(null)
    }
    if (enhanced && cfg.current.technique === 'flip' && listRef.current) snapshot.current = captureLayout(listRef.current)
    setItems((list) => {
      const next = list.slice()
      next.splice(Math.min(index, next.length), 0, item)
      return next
    })
    setEntering(item.id)
    setAnnouncement(t('{name} restored.', { name: item.name }))
  }

  return (
    <div ref={rootRef} className="relative flex size-full items-center justify-center overflow-hidden">
      <div className={cn('flex flex-col', compact ? 'h-[176px] w-[270px]' : 'h-[436px] w-[440px] max-w-full [@container_demo_(max-height:440px)]:h-[352px]')}>
        {!compact ? (
          <div className="mb-3 flex items-end justify-between px-1 [@container_demo_(max-height:440px)]:mb-2">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Files')}</div>
              <div className="text-[15px] font-semibold text-foreground">{'Project Assets'}</div>
            </div>
            <div className="text-xs text-muted-foreground tabular-nums" data-demo="count">{t.n(items.length, '{count} item', '{count} items')}</div>
          </div>
        ) : null}
        <ul
          ref={listRef}
          data-demo="list"
          aria-label={t('Files')}
          style={compact ? { minHeight: rowH * source.length + 2 } : undefined}
          className={cn('relative m-0 overflow-hidden rounded-xl border border-border bg-card p-0 shadow-[var(--shadow-sm)]', !compact && 'min-h-[326px] [@container_demo_(max-height:440px)]:min-h-[266px]')}
        >
          {items.map((item) => {
            const Icon = item.icon
            return (
              <li
                key={item.id}
                data-flip-id={item.id}
                data-demo={`file-${item.id}`}
                ref={(node) => {
                  if (node) wraps.current.set(item.id, node)
                  else wraps.current.delete(item.id)
                }}
                className="group/row relative m-0 list-none overflow-hidden"
                style={{ minHeight: 0 }}
              >
                <div
                  ref={(node) => {
                    if (node) contents.current.set(item.id, node)
                    else contents.current.delete(item.id)
                  }}
                  className={cn('flex items-center gap-3 border-b border-separator px-3.5 group-last/row:border-b-0', !compact && 'h-[54px] [@container_demo_(max-height:440px)]:h-11')}
                  style={compact ? { height: rowH } : undefined}
                >
                  <span className={cn('flex shrink-0 items-center justify-center rounded-lg', compact ? 'size-6' : 'size-8', item.tone)}>
                    <Icon className={compact ? 'size-3.5' : 'size-4'} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={cn('truncate font-medium text-foreground', compact ? 'text-[12px]' : 'text-[13.5px]')}>{item.name}</div>
                    {!compact ? <div className="truncate text-[12px] text-muted-foreground">{t(item.meta)}</div> : null}
                  </div>
                  <button
                    type="button"
                    data-demo={`delete-${item.id}`}
                    aria-label={t('Delete {name}', { name: item.name })}
                    onClick={() => remove(item.id)}
                    className={cn(
                      'flex shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
                      compact ? 'size-6' : 'size-8 hover:bg-muted',
                    )}
                  >
                    <Trash2Icon className={compact ? 'size-3.5' : 'size-4'} />
                  </button>
                </div>
              </li>
            )
          })}
          {items.length === 0 ? <li className="list-none px-4 py-10 text-center text-sm text-muted-foreground">{t('No files left.')}</li> : null}
        </ul>
        <div className={cn('mt-2 flex items-center', compact ? 'h-6' : 'h-8')}>
          {notice ? (
            <div
              role="status"
              data-demo="notice"
              className="flex w-full items-center justify-between rounded-lg bg-foreground px-3 py-1.5 text-background animate-in fade-in slide-in-from-bottom-1"
            >
              <span className="truncate text-[12px]">{notice.message}</span>
              <button type="button" data-demo="undo" onClick={undo} className="ml-3 flex shrink-0 items-center gap-1 text-[12px] font-semibold outline-none focus-visible:underline">
                <UndoIcon className="size-3" /> {t('Undo')}
              </button>
            </div>
          ) : !compact ? (
            <span className="px-1 text-xs text-muted-foreground">{enhanced ? t('Delete a file: it exits, then the gap closes.') : t('Delete a file: it disappears and the list jumps.')}</span>
          ) : null}
        </div>
      </div>
      <div className="sr-only" aria-live="polite">{announcement}</div>
    </div>
  )
}

const DEL = (id: string) => `[data-demo="delete-${id}"]`

export const script: ScriptFactory<ListItemRemovalConfig> = (b, { size, variant }) => {
  const baseline = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.click(DEL('report'), { moveDuration: 600 }),
      b.wait(1300),
      ...b.click('[data-demo="undo"]', { moveDuration: 500 }),
      b.wait(900),
    ]
  }
  return [
    b.mark('Delete'),
    b.caption('Delete a file with its trash button'),
    b.pointer('mouse', { at: [0.88, 0.85] }),
    ...b.click(DEL('report'), { moveDuration: 900 }),
    b.notice(baseline ? 'The row disappears at once and everything below jumps up' : 'The row fades out first, then its space collapses', { target: '[data-demo="list"]', placement: 'top', hold: 2400 }),
    b.wait(1100),
    b.mark('Collapse'),
    b.caption(baseline ? 'No transition: the list jumps' : 'The remaining rows glide up to fill the gap'),
    b.wait(1100),
    b.mark('Undo'),
    b.caption(baseline ? 'Undo puts the file back' : 'Undo restores the file with an enter animation'),
    ...b.click('[data-demo="undo"]', { moveDuration: 800 }),
    b.notice(baseline ? 'The row pops back in' : 'Rows make room and the file re-enters', { target: '[data-demo="list"]', placement: 'top', hold: 2200 }),
    b.wait(1500),
    b.caption(baseline ? 'Several deletions in a row: one jump after another' : 'Several deletions in a row stay smooth'),
    // From below to above: the second row stands still while the gap below it closes, however long that takes.
    ...b.click(DEL('metrics'), { moveDuration: 700 }),
    b.wait(100),
    ...b.click(DEL('assets'), { moveDuration: 350 }),
    b.wait(1600),
    b.hidePointer(),
    b.caption(null),
  ]
}
