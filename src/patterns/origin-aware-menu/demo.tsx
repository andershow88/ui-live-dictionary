import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  ChevronDownIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  FolderIcon,
  FolderInputIcon,
  FolderPlusIcon,
  ImageIcon,
  LayoutGridIcon,
  LinkIcon,
  ListIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UploadIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { focusWithin, layoutBox, useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { OriginAwareMenuConfig } from './index'
import { computePlacement } from './utils'
import type { Placement } from './utils'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type MenuId = 'new' | 'view' | 'more'
type Item = { id: string; label: string; icon?: LucideIcon; hint?: string; danger?: boolean; checked?: boolean; separatorBefore?: boolean }

function menuItems(id: MenuId, compact: boolean): Item[] {
  if (id === 'new') {
    return compact
      ? [
          { id: 'doc', label: 'New document', icon: FileTextIcon },
          { id: 'folder', label: 'New folder', icon: FolderPlusIcon },
          { id: 'upload', label: 'Upload file…', icon: UploadIcon },
        ]
      : [
          { id: 'doc', label: 'New document', icon: FileTextIcon, hint: '⌘N' },
          { id: 'folder', label: 'New folder', icon: FolderPlusIcon, hint: '⇧⌘N' },
          { id: 'upload', label: 'Upload file…', icon: UploadIcon },
          { id: 'url', label: 'Import from URL…', icon: LinkIcon, separatorBefore: true },
        ]
  }
  if (id === 'view') {
    return [
      { id: 'icons', label: 'Icons', icon: LayoutGridIcon },
      { id: 'list', label: 'List', icon: ListIcon, checked: true },
      { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    ]
  }
  return compact
    ? [
        { id: 'rename', label: 'Rename', icon: PencilIcon },
        { id: 'duplicate', label: 'Duplicate', icon: CopyIcon },
        { id: 'delete', label: 'Delete', icon: Trash2Icon, danger: true },
      ]
    : [
        { id: 'rename', label: 'Rename', icon: PencilIcon, hint: '↩' },
        { id: 'duplicate', label: 'Duplicate', icon: CopyIcon, hint: '⌘D' },
        { id: 'move', label: 'Move to…', icon: FolderInputIcon },
        { id: 'download', label: 'Download', icon: DownloadIcon, separatorBefore: true },
        { id: 'delete', label: 'Delete', icon: Trash2Icon, danger: true, hint: '⌫' },
      ]
}

const FILES = [
  { name: 'Project Assets', meta: 'Folder · 24 items', icon: FolderIcon },
  { name: 'Design System.fig', meta: 'Figma · 48.2 MB', icon: ImageIcon },
  { name: 'Monthly Report.pdf', meta: 'PDF · 2.4 MB', icon: FileTextIcon },
  { name: 'Product Roadmap.md', meta: 'Markdown · 18 KB', icon: FileTextIcon },
  { name: 'Brand Guidelines.pdf', meta: 'PDF · 6.1 MB', icon: FileTextIcon },
]

export default function OriginAwareMenuDemo({ config, variant, size }: DemoProps<OriginAwareMenuConfig>) {
  const compact = size === 'card'
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRefs = useRef(new Map<MenuId, HTMLButtonElement>())
  const timers = useDemoTimers()
  const reducedMotion = useReducedMotionAlternative()
  const aware = variant === 'enhanced'

  const [activeId, setActiveId] = useState<MenuId>('new')
  const [open, setOpen] = useState(false)
  const [request, setRequest] = useState(0)
  const [place, setPlace] = useState<Placement>({ left: 0, top: 0, side: 'bottom', align: 'start', originX: 0, originY: 0 })
  const [hoverItem, setHoverItem] = useState<string | null>(null)
  const [hoverTrigger, setHoverTrigger] = useState<MenuId | null>(null)
  const [status, setStatus] = useState(() => t('6 items'))
  const gap = 6

  const openMenu = useCallback(
    (id: MenuId) => {
      setActiveId(id)
      setRequest((n) => n + 1)
    },
    [],
  )

  // Measure and place the menu after its content changed, then open it. The forced layout read
  // makes the browser register the closed style first so the entrance can transition.
  const measure = () => {
    const root = rootRef.current
    const menu = menuRef.current
    const trigger = triggerRefs.current.get(activeId)
    if (!root || !menu || !trigger) return null
    // Layout pixels throughout, like offsetWidth and the left/top it is written to (the stage may be shown scaled).
    const rootRect = layoutBox(root, root)
    return computePlacement(
      layoutBox(trigger, root),
      { width: menu.offsetWidth, height: menu.offsetHeight },
      { width: rootRect.width, height: rootRect.height },
      { gap, margin: compact ? 6 : 10, originMode: config.originMode },
    )
  }

  useLayoutEffect(() => {
    if (request === 0) return
    const next = measure()
    if (!next) return
    void menuRef.current?.getBoundingClientRect()
    setPlace(next)
    setOpen(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  // An open menu follows a changed origin setting and a window that is resized.
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const next = measure()
      if (next) setPlace((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next))
    }
    place()
    const root = rootRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(place)
    observer.observe(root)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, config.originMode, compact])

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false)
    setHoverItem(null)
    if (returnFocus) triggerRefs.current.get(activeId)?.focus({ preventScroll: true })
  }, [activeId])

  const toggle = (id: MenuId) => {
    if (open && activeId === id) return close(false)
    if (open) {
      // Switch directly between triggers: close the current menu, then open the next one.
      setOpen(false)
      timers.after(120, () => openMenu(id))
      return
    }
    openMenu(id)
  }

  // Card previews are inert (no hit-testing, no focus), so their script drives the same handlers through this API.
  useDemoApi({
    open: (id: MenuId) => toggle(id),
    close: () => close(false),
    choose: (id: string) => {
      const found = menuItems(activeId, compact).find((entry) => entry.id === id)
      if (found) choose(found)
    },
  })

  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!open) return
    const target = event.target as Node
    if (menuRef.current?.contains(target)) return
    for (const trigger of triggerRefs.current.values()) if (trigger.contains(target)) return
    close(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
      return
    }
    if (event.key === 'Tab') {
      // The focus leaves the menu with Tab: the menu closes with it instead of staying open behind the focus.
      close(false)
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
      const focused = focusWithin(menuRef.current)
      const current = focused ? items.indexOf(focused) : -1
      const next = event.key === 'ArrowDown' ? (current + 1) % items.length : (current - 1 + items.length) % items.length
      items[next]?.focus({ preventScroll: true })
    }
  }

  const choose = (item: Item) => {
    setStatus(t('“{item}” selected', { item: t(item.label).replace('…', '') }))
    close(true)
  }

  const items = menuItems(activeId, compact)
  const originCss = aware ? `${place.originX}px ${place.originY}px` : '50% 50%'
  const duration = reducedMotion ? 0 : config.duration
  const markerVisible = config.showOrigin && aware && open && !compact

  const triggerClass = (id: MenuId, extra?: string) =>
    cn(
      'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus',
      compact ? 'h-7 text-[12px]' : 'h-9 text-[13px]',
      activeId === id && open && 'bg-muted text-foreground',
      extra,
    )

  return (
    <div
      ref={rootRef}
      data-demo="window"
      className="relative size-full overflow-hidden"
      onPointerDown={onRootPointerDown}
      onKeyDown={onKeyDown}
    >
      <div className="flex size-full flex-col bg-card">
        {/* Header toolbar: top-left and top-right triggers */}
        <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-10 px-2.5' : 'h-[56px] px-4')}>
          <button
            ref={(element) => {
              if (element) triggerRefs.current.set('new', element)
            }}
            type="button"
            data-demo="trigger-new"
            aria-haspopup="menu"
            aria-expanded={open && activeId === 'new'}
            onClick={() => toggle('new')}
            className={triggerClass('new', cn('bg-foreground px-3 text-background', compact && 'px-2.5', activeId === 'new' && open && 'bg-foreground text-background opacity-90'))}
          >
            <PlusIcon className="size-3.5" aria-hidden />
            {t('New')}
          </button>
          {!compact ? <div className="text-[13px] font-semibold tracking-tight">{t('Project Files')}</div> : null}
          <button
            ref={(element) => {
              if (element) triggerRefs.current.set('view', element)
            }}
            type="button"
            data-demo="trigger-view"
            aria-haspopup="menu"
            aria-expanded={open && activeId === 'view'}
            onPointerEnter={() => setHoverTrigger('view')}
            onPointerLeave={() => setHoverTrigger(null)}
            onClick={() => toggle('view')}
            className={triggerClass('view', cn('px-2.5 text-muted-foreground', hoverTrigger === 'view' && 'bg-muted text-foreground'))}
          >
            <ListIcon className="size-3.5" aria-hidden />
            {t('View')}
            <ChevronDownIcon className="size-3 opacity-60" aria-hidden />
          </button>
        </div>

        {/* File list */}
        <ul className={cn('min-h-0 flex-1 overflow-hidden', compact ? 'px-2.5 py-1.5' : 'px-4 py-3')}>
          {FILES.slice(0, compact ? 3 : 5).map((file) => {
            const Icon = file.icon
            return (
              <li key={file.name} className={cn('flex items-center gap-3 rounded-lg', compact ? 'h-7 px-1.5 text-[12px]' : 'h-10 px-2 text-[13px]')}>
                <Icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
                <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
                <span className="text-[12px] text-tertiary">{t(file.meta)}</span>
              </li>
            )
          })}
        </ul>

        {/* Footer toolbar: bottom-right trigger */}
        <div className={cn('flex shrink-0 items-center justify-between border-t border-separator', compact ? 'h-9 px-2.5' : 'h-[48px] px-4')}>
          <span className="text-[12px] text-muted-foreground" data-demo="status">
            {status}
          </span>
          <button
            ref={(element) => {
              if (element) triggerRefs.current.set('more', element)
            }}
            type="button"
            data-demo="trigger-more"
            aria-label={t('More actions')}
            aria-haspopup="menu"
            aria-expanded={open && activeId === 'more'}
            onPointerEnter={() => setHoverTrigger('more')}
            onPointerLeave={() => setHoverTrigger(null)}
            onClick={() => toggle('more')}
            className={triggerClass('more', cn(compact ? 'w-7' : 'w-9', 'text-muted-foreground', hoverTrigger === 'more' && 'bg-muted text-foreground'))}
          >
            <MoreHorizontalIcon className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      {/* Menu: always mounted, positioned inside the demo, scaled from its origin. */}
      <div
        ref={menuRef}
        role="menu"
        aria-label={activeId === 'new' ? t('New') : activeId === 'view' ? t('View') : t('More actions')}
        data-demo="menu"
        data-state={open ? 'open' : 'closed'}
        data-side={place.side}
        data-align={place.align}
        className={cn(
          'absolute z-20 rounded-xl bg-popover p-1 text-popover-foreground shadow-popover ring-1 ring-border',
          compact ? 'w-[150px]' : 'w-[216px]',
        )}
        style={{
          left: place.left,
          top: place.top,
          transformOrigin: originCss,
          transform: open ? 'scale(1)' : `scale(${config.startScale})`,
          opacity: open ? 1 : 0,
          visibility: open ? 'visible' : 'hidden',
          pointerEvents: open ? 'auto' : 'none',
          transition: `transform ${duration}ms ${config.easing}, opacity ${Math.round(duration * 0.7)}ms linear, visibility 0s linear ${open ? 0 : duration}ms`,
        }}
      >
        {items.map((item) => {
          const Icon = item.icon
          const highlighted = hoverItem === item.id
          return (
            <div key={item.id}>
              {item.separatorBefore ? <div role="separator" className="my-1 h-px bg-separator" /> : null}
              <div
                role="menuitem"
                tabIndex={-1}
                data-demo={`item-${item.id}`}
                data-highlighted={highlighted}
                onPointerEnter={() => setHoverItem(item.id)}
                onPointerLeave={() => setHoverItem((current) => (current === item.id ? null : current))}
                onFocus={() => setHoverItem(item.id)}
                onClick={() => choose(item)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    choose(item)
                  }
                }}
                className={cn(
                  'flex cursor-default items-center gap-2.5 rounded-lg outline-none transition-colors duration-100',
                  compact ? 'h-7 px-2 text-[12px]' : 'h-8 px-2.5 text-[13px]',
                  item.danger ? 'text-error-text' : 'text-popover-foreground',
                  highlighted && (item.danger ? 'bg-error/10' : 'bg-muted'),
                )}
              >
                {Icon ? <Icon className={cn('shrink-0', compact ? 'size-3.5' : 'size-4', item.danger ? 'text-error' : 'text-muted-foreground')} aria-hidden /> : null}
                <span className="flex-1 truncate">{t(item.label)}</span>
                {item.checked ? <CheckIcon className="size-3.5 text-muted-foreground" aria-hidden /> : null}
                {item.hint && !compact ? <span className="text-[12px] text-tertiary">{item.hint}</span> : null}
              </div>
            </div>
          )
        })}
      </div>

      {/* Origin marker */}
      <span
        aria-hidden
        data-demo="origin-marker"
        className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-150"
        style={{ left: place.left + place.originX, top: place.top + place.originY, opacity: markerVisible ? 1 : 0 }}
      >
        <span className="block size-2.5 rounded-full bg-accent-blue shadow-[0_0_0_3px_color-mix(in_oklch,var(--accent-blue)_25%,transparent)]" />
      </span>
    </div>
  )
}

const trigger = (id: MenuId) => `[data-demo="trigger-${id}"]`
const item = (id: string) => `[data-demo="item-${id}"]`

export const script: ScriptFactory<OriginAwareMenuConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const corner = config.originMode === 'corner'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.6] }),
      b.moveTo(trigger('new'), { duration: 600 }),
      b.call(({ api }) => (api.open as (id: string) => void)('new'), { duration: 900 }),
      b.moveTo(item('folder'), { duration: 450 }),
      b.call(({ api }) => (api.choose as (id: string) => void)('folder'), { duration: 350 }),
      b.moveTo(trigger('more'), { duration: 650 }),
      b.call(({ api }) => (api.open as (id: string) => void)('more'), { duration: 1100 }),
      b.call(({ api }) => (api.close as () => void)(), { duration: 400 }),
    ]
  }
  return [
    b.mark('Top-left'),
    b.caption('A trigger in the top-left corner'),
    b.pointer('mouse', { at: [0.5, 0.5] }),
    ...b.click(trigger('new'), { moveDuration: 900 }),
    b.notice(plain ? 'The menu grows from its own centre and seems to float in' : corner ? 'The menu grows from the corner at the trigger — transform-origin is top left' : 'The menu grows from the point below the trigger: transform-origin is on its top edge', { target: item('doc'), placement: 'right', hold: 2400 }),
    b.wait(1300),
    ...b.click(item('folder'), { moveDuration: 600 }),
    b.wait(500),
    b.mark('Top-right'),
    b.caption(plain ? 'Near the right edge the menu aligns to the end; the origin stays in its centre' : 'Near the right edge the menu aligns to the end — and the origin follows'),
    ...b.click(trigger('view'), { moveDuration: 800 }),
    b.notice(plain ? 'Nothing in the motion connects it with the button that opened it' : corner ? 'Not enough room to the right, so the menu flips to end alignment; the origin moves to its top-right corner' : 'Not enough room to the right, so the menu flips to end alignment; it still grows from the point below the button', { target: item('list'), placement: 'left', hold: 2600 }),
    b.wait(1400),
    b.moveTo({ at: [0.45, 0.45] }, { duration: 600 }),
    ...b.click(),
    b.wait(400),
    b.mark('Bottom-right'),
    b.caption('At the bottom there is no room below — the menu flips upward'),
    ...b.click(trigger('more'), { moveDuration: 800 }),
    b.notice(plain ? 'It opens above the trigger and still grows from its centre' : corner ? 'It opens above the trigger, so the origin is now the bottom-right corner' : 'It opens above the trigger, so the origin is now on its bottom edge, above the button', { target: item('rename'), placement: 'left', hold: 2600 }),
    b.wait(1500),
    b.key('Escape'),
    b.wait(600),
    b.hidePointer(),
    b.caption(null),
  ]
}
