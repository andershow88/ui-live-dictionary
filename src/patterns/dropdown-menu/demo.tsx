import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  CheckIcon,
  ChevronDownIcon,
  CircleIcon,
  FileTextIcon,
  FolderIcon,
  ImageIcon,
  RefreshCwIcon,
  SlidersHorizontalIcon,
  VideoIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { captureLayout, focusWithin, layoutBox, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { DropdownMenuConfig } from './index'
import { computePlacement } from './utils'
import type { Placement } from './utils'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type SortKey = 'name' | 'modified' | 'size' | 'kind'
type MenuItemDef = {
  id: string
  role: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox'
  label: string
  hint?: string
  disabled?: boolean
  sort?: SortKey
  separatorBefore?: boolean
  heading?: string
}

type FileRow = { name: string; kind: string; modified: number; size: number; sizeLabel: string; dateLabel: string; icon: LucideIcon; hidden?: boolean }

const FILES: FileRow[] = [
  { name: 'Project Assets', kind: 'Folder', modified: 17, size: 0, sizeLabel: '24 items', dateLabel: 'Dec 17', icon: FolderIcon },
  { name: 'Design System.fig', kind: 'Figma', modified: 12, size: 48200, sizeLabel: '48.2 MB', dateLabel: 'Dec 12', icon: ImageIcon },
  { name: 'Monthly Report.pdf', kind: 'PDF', modified: 16, size: 2400, sizeLabel: '2.4 MB', dateLabel: 'Dec 16', icon: FileTextIcon },
  { name: 'Product Roadmap.md', kind: 'Markdown', modified: 18, size: 18, sizeLabel: '18 KB', dateLabel: 'Dec 18', icon: FileTextIcon },
  { name: 'Brand Guidelines.pdf', kind: 'PDF', modified: 9, size: 6100, sizeLabel: '6.1 MB', dateLabel: 'Dec 9', icon: FileTextIcon },
  { name: 'Onboarding Flow.mp4', kind: 'Video', modified: 14, size: 212000, sizeLabel: '212 MB', dateLabel: 'Dec 14', icon: VideoIcon },
  { name: '.env.example', kind: 'Text', modified: 5, size: 1, sizeLabel: '312 B', dateLabel: 'Dec 5', icon: FileTextIcon, hidden: true },
  { name: '.gitignore', kind: 'Text', modified: 3, size: 1, sizeLabel: '1 KB', dateLabel: 'Dec 3', icon: FileTextIcon, hidden: true },
]

const SORT_LABEL: Record<SortKey, string> = { name: 'Name', modified: 'Date modified', size: 'Size', kind: 'Kind' }

export function sortFiles(files: FileRow[], key: SortKey): FileRow[] {
  const copy = files.slice()
  const byName = (a: FileRow, b: FileRow) => a.name.replace(/^\./, '').localeCompare(b.name.replace(/^\./, ''), 'en', { sensitivity: 'base' })
  copy.sort((a, b) => {
    if (key === 'modified') return b.modified - a.modified || byName(a, b)
    if (key === 'size') return b.size - a.size || byName(a, b)
    if (key === 'kind') return a.kind.localeCompare(b.kind) || byName(a, b)
    return byName(a, b)
  })
  return copy
}

/** Index of the next item whose label starts with `buffer`, searching after `from` (wrapping). */
export function typeaheadMatch(labels: string[], buffer: string, from: number): number {
  const query = buffer.toLowerCase()
  const count = labels.length
  const startOffset = buffer.length === 1 ? 1 : 0
  for (let i = 0; i < count; i++) {
    const index = (((from + startOffset + i) % count) + count) % count
    if (labels[index].toLowerCase().startsWith(query)) return index
  }
  return -1
}

function buildItems(compact: boolean): MenuItemDef[] {
  const items: MenuItemDef[] = [
    { id: 'sort-name', role: 'menuitemradio', label: 'Name', sort: 'name', heading: compact ? undefined : 'Sort by' },
    { id: 'sort-modified', role: 'menuitemradio', label: 'Date modified', sort: 'modified' },
    { id: 'sort-size', role: 'menuitemradio', label: 'Size', sort: 'size' },
    ...(compact ? [] : [{ id: 'sort-kind', role: 'menuitemradio' as const, label: 'Kind', sort: 'kind' as const }]),
    { id: 'hidden', role: 'menuitemcheckbox', label: 'Show hidden files', separatorBefore: true },
  ]
  if (!compact) {
    items.push(
      { id: 'refresh', role: 'menuitem', label: 'Refresh', hint: '⌘R', separatorBefore: true },
      { id: 'export', role: 'menuitem', label: 'Export list…', disabled: true },
    )
  }
  return items
}

type FocusTarget = 'first' | 'last' | 'menu'

export default function DropdownMenuDemo({ config, variant, size }: DemoProps<DropdownMenuConfig>) {
  const menuId = useId()
  const compact = size === 'card'
  const accessible = variant === 'enhanced'
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement | HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const itemRefs = useRef(new Map<string, HTMLElement>())
  const pendingFocus = useRef<FocusTarget>('menu')
  const flip = useRef<ReturnType<typeof captureLayout> | null>(null)
  const typed = useRef({ buffer: '', time: 0 })
  const reducedMotion = useReducedMotionAlternative()

  const [open, setOpen] = useState(false)
  const [request, setRequest] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>('name')
  const [showHidden, setShowHidden] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [place, setPlace] = useState<Placement>({ left: 0, top: 0, side: 'bottom', align: 'start', originX: 0, originY: 0 })
  const [hoverTrigger, setHoverTrigger] = useState(false)

  const items = useMemo(() => buildItems(compact), [compact])
  const enabled = items.filter((item) => !item.disabled)
  const rows = useMemo(() => sortFiles(FILES.filter((file) => showHidden || !file.hidden), sort).slice(0, compact ? 4 : 8), [showHidden, sort, compact])

  /* ——— opening ——— */
  const openMenu = useCallback((target: FocusTarget) => {
    pendingFocus.current = target
    setRequest((n) => n + 1)
  }, [])

  useLayoutEffect(() => {
    if (request === 0) return
    const root = rootRef.current
    const menu = menuRef.current
    const trigger = triggerRef.current
    if (!root || !menu || !trigger) return
    // Layout pixels throughout, like offsetWidth and the left/top it is written to (the stage may be shown scaled).
    const rootRect = layoutBox(root, root)
    const triggerBox = layoutBox(trigger, root)
    if (accessible) {
      setPlace(computePlacement(triggerBox, { width: menu.offsetWidth, height: menu.offsetHeight }, { width: rootRect.width, height: rootRect.height }, { gap: 6, margin: compact ? 6 : 10, originMode: 'corner' }))
    } else {
      // Baseline: always below and start-aligned, no collision handling.
      setPlace({ left: triggerBox.left, top: triggerBox.top + triggerBox.height + 6, side: 'bottom', align: 'start', originX: 0, originY: 0 })
    }
    void menu.getBoundingClientRect()
    setOpen(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  // Focus management: move focus into the menu once it is visible.
  useLayoutEffect(() => {
    if (!open || !accessible) return
    const menu = menuRef.current
    if (!menu) return
    const target = pendingFocus.current
    if (target === 'menu') {
      menu.focus({ preventScroll: true })
      setActiveId(null)
      return
    }
    const item = target === 'first' ? enabled[0] : enabled[enabled.length - 1]
    itemRefs.current.get(item.id)?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  /* ——— closing ——— */
  const close = useCallback(
    (returnFocus: boolean) => {
      setOpen(false)
      setActiveId(null)
      if (returnFocus) triggerRef.current?.focus({ preventScroll: true })
      else focusWithin(menuRef.current)?.blur()
    },
    [],
  )

  // Outside click, scoped to the demo root (never the document).
  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!open || !accessible) return
    const target = event.target as Node
    if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return
    close(false)
  }

  /* ——— selection ——— */
  useLayoutEffect(() => {
    if (!flip.current || !listRef.current) return
    flip.current.play(listRef.current, { duration: reducedMotion ? 0 : 380 })
    flip.current = null
  }, [sort, showHidden, reducedMotion])

  const activate = (item: MenuItemDef) => {
    if (item.disabled) return
    if (item.sort) {
      if (listRef.current) flip.current = captureLayout(listRef.current)
      setSort(item.sort)
      setAnnounce(t('Sorted by {label}', { label: t(SORT_LABEL[item.sort]) }))
    } else if (item.id === 'hidden') {
      if (listRef.current) flip.current = captureLayout(listRef.current)
      setShowHidden((value) => !value)
      setAnnounce(showHidden ? t('Hidden files hidden') : t('Hidden files shown'))
    } else {
      setAnnounce(t('List refreshed'))
    }
    if (config.closeOnSelect) close(accessible)
  }

  // Card previews are inert (no hit-testing, no focus), so their script drives the same handlers through this API.
  useDemoApi({
    toggle: () => onTriggerClick(),
    choose: (id: string) => {
      const found = items.find((entry) => entry.id === id)
      if (found) activate(found)
    },
    highlight: (id: string | null) => setActiveId(id),
  })

  /* ——— keyboard ——— */
  const focusItem = (index: number) => {
    const item = enabled[index]
    if (item) itemRefs.current.get(item.id)?.focus({ preventScroll: true })
  }

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const labels = enabled.map((item) => t(item.label))
    const current = enabled.findIndex((item) => item.id === activeId)
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusItem(current === -1 ? 0 : current === enabled.length - 1 ? (config.loopFocus ? 0 : current) : current + 1)
        return
      case 'ArrowUp':
        event.preventDefault()
        focusItem(current === -1 ? enabled.length - 1 : current === 0 ? (config.loopFocus ? enabled.length - 1 : 0) : current - 1)
        return
      case 'Home':
        event.preventDefault()
        focusItem(0)
        return
      case 'End':
        event.preventDefault()
        focusItem(enabled.length - 1)
        return
      case 'Escape':
        event.preventDefault()
        close(true)
        return
      case 'Tab':
        close(false)
        return
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (current !== -1) activate(enabled[current])
        return
    }
    if (config.typeahead && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== ' ') {
      const now = event.timeStamp
      const state = typed.current
      state.buffer = now - state.time > 700 ? event.key : state.buffer + event.key
      state.time = now
      const match = typeaheadMatch(labels, state.buffer, current)
      if (match !== -1) {
        event.preventDefault()
        focusItem(match)
      }
    }
  }

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!accessible) return
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) openMenu('first')
      else focusItem(0)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) openMenu('last')
      else focusItem(enabled.length - 1)
    } else if (event.key === 'Escape' && open) {
      close(true)
    }
  }

  const onTriggerClick = () => {
    if (open) return close(false)
    openMenu('menu')
  }

  const duration = reducedMotion ? 0 : config.duration
  const originCss = `${place.originX}px ${place.originY}px`
  const triggerProps = accessible
    ? { role: undefined, 'aria-haspopup': 'menu' as const, 'aria-expanded': open, 'aria-controls': menuId }
    : {}

  const triggerClass = cn(
    'inline-flex items-center gap-2 rounded-lg border border-border bg-card font-medium text-foreground shadow-xs outline-none transition-colors duration-150',
    compact ? 'h-7 px-2.5 text-[12px]' : 'h-9 px-3 text-[13px]',
    (hoverTrigger || open) && 'bg-muted',
    accessible && 'focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--canvas)]',
  )

  const triggerContent = (
    <>
      <SlidersHorizontalIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
      {compact ? t('View') : t('View options')}
      <ChevronDownIcon className={cn('size-3 text-muted-foreground transition-transform duration-200', open && 'rotate-180')} aria-hidden />
    </>
  )

  const toolbar = (
    <div
      className={cn(
        'flex shrink-0 items-center gap-3',
        compact ? 'h-10 px-2.5' : 'h-[56px] px-4',
        config.triggerAt === 'bottom-right' ? 'border-t border-separator' : 'border-b border-separator',
        config.triggerAt === 'top-left' ? 'justify-start' : 'justify-between',
      )}
    >
      {config.triggerAt !== 'top-left' ? (
        <div className="flex min-w-0 items-baseline gap-2">
          <span className={cn('truncate font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[13.5px]')}>{t('Project Files')}</span>
          {!compact ? <span className="text-[12px] text-muted-foreground">{t('Sorted by {label}', { label: t(SORT_LABEL[sort]) })}</span> : null}
        </div>
      ) : null}
      {accessible ? (
        <button
          ref={triggerRef as React.RefObject<HTMLButtonElement>}
          type="button"
          data-demo="trigger"
          onClick={onTriggerClick}
          onKeyDown={onTriggerKeyDown}
          onPointerEnter={() => setHoverTrigger(true)}
          onPointerLeave={() => setHoverTrigger(false)}
          {...triggerProps}
          className={triggerClass}
        >
          {triggerContent}
        </button>
      ) : (
        <div
          ref={triggerRef as React.RefObject<HTMLDivElement>}
          data-demo="trigger"
          onClick={onTriggerClick}
          onPointerEnter={() => setHoverTrigger(true)}
          onPointerLeave={() => setHoverTrigger(false)}
          className={cn(triggerClass, 'cursor-pointer')}
        >
          {triggerContent}
        </div>
      )}
      {config.triggerAt === 'top-left' ? (
        <span className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-[12px]')}>{t('Sorted by {label}', { label: t(SORT_LABEL[sort]) })}</span>
      ) : null}
    </div>
  )

  return (
    <div ref={rootRef} data-demo="window" className="relative size-full overflow-hidden" onPointerDown={onRootPointerDown}>
      <div className={cn('flex size-full', config.triggerAt === 'bottom-right' ? 'flex-col-reverse' : 'flex-col', 'bg-card')}>
        {toolbar}
        <div className="flex min-h-0 flex-1 flex-col">
          <div
            className={cn('flex items-center gap-3 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase', compact ? 'h-6 px-4' : 'h-8 px-6')}
            aria-hidden
          >
            <span className={cn('flex-1', sort === 'name' && 'text-foreground')}>{t('Name')}</span>
            <span className={cn('w-12 text-right', sort === 'modified' && 'text-foreground')}>{compact ? t('Date') : t('Modified')}</span>
            {!compact ? <span className={cn('w-16 text-right', sort === 'size' && 'text-foreground')}>{t('Size')}</span> : null}
          </div>
          <ul ref={listRef} className={cn('min-h-0 flex-1 overflow-hidden', compact ? 'px-2' : 'px-3')}>
            {rows.map((file) => {
              const Icon = file.icon
              return (
                <li
                  key={file.name}
                  data-flip-id={file.name}
                  className={cn('flex items-center gap-3 rounded-lg', compact ? 'h-7 px-2 text-[12px]' : 'h-[38px] px-3 text-[13px]', file.hidden && 'animate-fade-in')}
                >
                  <Icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
                  <span className={cn('min-w-0 flex-1 truncate font-medium', file.hidden && 'text-muted-foreground')}>{file.name}</span>
                  <span className="w-12 text-right text-[12px] text-tertiary tabular-nums">{t(file.dateLabel)}</span>
                  {!compact ? <span className="w-16 text-right text-[12px] text-tertiary tabular-nums">{t(file.sizeLabel)}</span> : null}
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Menu — positioned inside the demo, never in a portal. */}
      <div
        ref={menuRef}
        id={menuId}
        role={accessible ? 'menu' : undefined}
        aria-label={accessible ? t('View options') : undefined}
        aria-orientation={accessible ? 'vertical' : undefined}
        tabIndex={accessible ? -1 : undefined}
        data-demo="menu"
        data-state={open ? 'open' : 'closed'}
        data-side={place.side}
        onKeyDown={accessible ? onMenuKeyDown : undefined}
        onPointerLeave={accessible ? () => { if (open) { menuRef.current?.focus({ preventScroll: true }); setActiveId(null) } } : undefined}
        className={cn(
          'absolute z-20 rounded-xl bg-popover p-1 text-popover-foreground shadow-popover ring-1 ring-border outline-none',
          compact ? 'w-[172px]' : 'w-[224px]',
        )}
        style={{
          left: place.left,
          top: place.top,
          transformOrigin: originCss,
          transform: open ? 'scale(1)' : 'scale(0.96)',
          opacity: open ? 1 : 0,
          visibility: open ? 'visible' : 'hidden',
          pointerEvents: open ? 'auto' : 'none',
          transition: `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(duration * 0.7)}ms linear, visibility 0s linear ${open ? 0 : duration}ms`,
        }}
      >
        {items.map((item) => {
          const highlighted = activeId === item.id
          const checked = item.sort ? sort === item.sort : item.id === 'hidden' ? showHidden : undefined
          return (
            <div key={item.id} role={accessible ? 'none' : undefined}>
              {item.separatorBefore ? <div role={accessible ? 'separator' : undefined} className="my-1 h-px bg-separator" /> : null}
              {item.heading ? (
                <div role={accessible ? 'none' : undefined} className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">
                  {t(item.heading)}
                </div>
              ) : null}
              <div
                ref={(element) => {
                  if (element) itemRefs.current.set(item.id, element)
                  else itemRefs.current.delete(item.id)
                }}
                role={accessible ? item.role : undefined}
                aria-checked={accessible && item.role !== 'menuitem' ? checked : undefined}
                aria-disabled={accessible && item.disabled ? true : undefined}
                tabIndex={accessible ? -1 : undefined}
                data-demo={`item-${item.id}`}
                data-highlighted={highlighted}
                onPointerMove={() => {
                  if (item.disabled) return
                  if (accessible) {
                    if (!highlighted) itemRefs.current.get(item.id)?.focus({ preventScroll: true })
                  } else setActiveId(item.id)
                }}
                onPointerLeave={accessible ? undefined : () => setActiveId(null)}
                onFocus={accessible ? () => setActiveId(item.id) : undefined}
                onClick={() => activate(item)}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg outline-none transition-colors duration-100 select-none',
                  compact ? 'h-[26px] px-2 text-[12px]' : 'h-8 px-2.5 text-[13px]',
                  item.disabled ? 'cursor-not-allowed text-tertiary' : 'cursor-default',
                  highlighted && !item.disabled && 'bg-muted',
                )}
              >
                <span className={cn('flex shrink-0 items-center justify-center', compact ? 'size-3.5' : 'size-4')} aria-hidden>
                  {checked ? item.role === 'menuitemradio' ? <CircleIcon className="size-1.5 fill-current" /> : <CheckIcon className="size-3.5" /> : item.id === 'refresh' ? <RefreshCwIcon className="size-3.5 text-muted-foreground" /> : null}
                </span>
                <span className="flex-1 truncate">{t(item.label)}</span>
                {item.hint && !compact ? <span className="text-[12px] text-tertiary">{item.hint}</span> : null}
              </div>
            </div>
          )
        })}
      </div>

      <div className="sr-only" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

const TRIGGER = '[data-demo="trigger"]'
const item = (id: string) => `[data-demo="item-${id}"]`

export const script: ScriptFactory<DropdownMenuConfig> = (b, { variant, size, config }) => {
  const plain = variant === 'baseline'
  // The plain menu opens below its button wherever that is: at the lower edge nobody can reach what is in it.
  const outOfReach = plain && config.triggerAt === 'bottom-right'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.6] }),
      b.moveTo(TRIGGER, { duration: 650 }),
      b.call(({ api }) => (api.toggle as () => void)(), { duration: 600 }),
      b.moveTo(item('sort-modified'), { duration: 450 }),
      b.call(({ api }) => (api.highlight as (id: string) => void)('sort-modified'), { duration: 250 }),
      b.moveTo(item('sort-size'), { duration: 350 }),
      b.call(({ api }) => (api.highlight as (id: string) => void)('sort-size'), { duration: 300 }),
      b.call(({ api }) => (api.choose as (id: string) => void)('sort-size'), { duration: 900 }),
      b.moveTo({ at: [0.5, 0.7] }, { duration: 400 }),
    ]
  }
  return [
    b.mark('Pointer'),
    b.caption('Open the menu with the pointer'),
    b.pointer('mouse', { at: [0.5, 0.55] }),
    ...b.click(TRIGGER, { moveDuration: 900 }),
    b.notice(
      !plain
        ? 'aria-expanded flips to true and the menu opens inside the window — flipping upward if it would not fit'
        : config.triggerAt === 'top-left' ? 'Only a box: no menu role and no aria-expanded' : outOfReach ? 'It opens below the button, where there is no room for it' : 'Only a box: no menu role, no aria-expanded, and the edge cuts it off',
      { target: '[data-demo="menu"]', placement: config.triggerAt === 'top-left' ? 'right' : 'left', hold: 2000 },
    ),
    b.wait(700),
    ...(outOfReach ? [b.moveTo({ at: [0.6, 0.6] }, { duration: 650 }), b.wait(900), ...b.click(TRIGGER, { moveDuration: 500 })] : b.click(item('sort-modified'), { moveDuration: 650 })),
    b.notice(outOfReach ? 'The options cannot be reached: all that is left is to close it again' : plain && config.closeOnSelect ? 'Choosing an option applies it; the focus is lost with the menu' : config.closeOnSelect ? 'Choosing an option applies it, closes the menu and returns focus to the button' : 'Choosing an option applies it; the menu stays open for the next choice', { target: TRIGGER, placement: 'bottom', hold: 1700 }),
    b.wait(1000),
    b.mark('Keyboard'),
    b.caption(plain ? 'From the keyboard, nothing happens' : 'The same menu works from the keyboard'),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    // Typeahead jumps to the item whose label starts with the typed key: “S” for “Size”, in German “G” for “Größe”.
    ...(plain
      ? [b.key('ArrowDown'), b.notice('Arrow keys, letters, Enter: the menu does not listen', { target: TRIGGER, placement: 'bottom', hold: 1500 })]
      : config.typeahead
        ? [
            b.key(t('Size').charAt(0).toLowerCase()),
            b.notice('Typeahead: pressing “S” jumped to “Size”', { target: item('sort-size'), placement: 'left', hold: 1500 }),
          ]
        : [
            b.key('ArrowDown'),
            b.notice('The arrow keys move through the options and Enter chooses one', { target: '[data-demo="menu"]', placement: config.triggerAt === 'top-left' ? 'right' : 'left', hold: 1500 }),
          ]),
    b.key('Enter'),
    b.wait(1100),
    b.key('ArrowUp'),
    b.key('Home'),
    b.key('Escape'),
    b.notice(plain ? 'Escape does nothing either' : 'Escape closes the menu and keeps focus on the button', { target: TRIGGER, placement: 'bottom', hold: 1600 }),
    b.wait(700),
    b.mark('Dismiss'),
    b.caption(plain ? 'Clicking outside leaves it open' : 'Clicking outside also dismisses it'),
    // Nothing has closed the plain menu when it stays open for the next choice: another click would.
    ...(plain && !config.closeOnSelect && !outOfReach ? [] : b.click(TRIGGER, { moveDuration: 500 })),
    b.wait(600),
    b.moveTo({ at: [0.3, 0.55] }, { duration: 650 }),
    ...b.click(),
    b.wait(900),
    b.hidePointer(),
    b.caption(null),
  ]
}
