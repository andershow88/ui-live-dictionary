import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  ArchiveIcon,
  CopyIcon,
  EyeIcon,
  FilmIcon,
  FileTextIcon,
  FolderIcon,
  FolderInputIcon,
  FolderOpenIcon,
  ImageIcon,
  LinkIcon,
  PenToolIcon,
  TableIcon,
  Trash2Icon,
  UsersIcon,
  ChevronRightIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { captureLayout, layoutBox, layoutPoint, screenScale, showsFocus, useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn, MOD } from '@/lib/utils'
import type { ContextMenuConfig } from './index'
import { placeContextMenu } from './utils'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type FileItem = { id: string; name: string; meta: string; icon: LucideIcon; tone: 'blue' | 'neutral' }

const FILES: FileItem[] = [
  { id: 'assets', name: 'Project Assets', meta: '24 items', icon: FolderIcon, tone: 'blue' },
  { id: 'design', name: 'Design System.fig', meta: '48.2 MB', icon: PenToolIcon, tone: 'neutral' },
  { id: 'report', name: 'Monthly Report.pdf', meta: '2.4 MB', icon: FileTextIcon, tone: 'neutral' },
  { id: 'roadmap', name: 'Product Roadmap.md', meta: '18 KB', icon: FileTextIcon, tone: 'neutral' },
  { id: 'brand', name: 'Brand Guidelines.pdf', meta: '6.1 MB', icon: FileTextIcon, tone: 'neutral' },
  { id: 'onboarding', name: 'Onboarding Flow.mp4', meta: '212 MB', icon: FilmIcon, tone: 'neutral' },
  { id: 'budget', name: 'Q4 Budget.xlsx', meta: '340 KB', icon: TableIcon, tone: 'neutral' },
  { id: 'hero', name: 'Hero Image.png', meta: '1.8 MB', icon: ImageIcon, tone: 'neutral' },
]

type MenuEntry = { id: string; label: string; icon: LucideIcon; hint?: string; destructive?: boolean; submenu?: boolean; separatorBefore?: boolean }

const FOLDERS: Array<{ id: string; label: string; icon: LucideIcon }> = [
  { id: 'archive', label: 'Archive', icon: ArchiveIcon },
  { id: 'assets', label: 'Project Assets', icon: FolderIcon },
  { id: 'shared', label: 'Shared with Team', icon: UsersIcon },
]

function buildMenu(compact: boolean): MenuEntry[] {
  return compact
    ? [
        { id: 'open', label: 'Open', icon: FolderOpenIcon, hint: '↵' },
        { id: 'duplicate', label: 'Duplicate', icon: CopyIcon },
        { id: 'move', label: 'Move to', icon: FolderInputIcon, submenu: true },
        { id: 'trash', label: 'Move to Trash', icon: Trash2Icon, destructive: true, separatorBefore: true },
      ]
    : [
        { id: 'open', label: 'Open', icon: FolderOpenIcon, hint: '↵' },
        { id: 'quicklook', label: 'Quick Look', icon: EyeIcon, hint: 'Space' },
        { id: 'duplicate', label: 'Duplicate', icon: CopyIcon, hint: `${MOD}D` },
        { id: 'move', label: 'Move to', icon: FolderInputIcon, submenu: true, separatorBefore: true },
        { id: 'copylink', label: 'Copy Link', icon: LinkIcon, hint: `${MOD}⇧C` },
        { id: 'trash', label: 'Move to Trash', icon: Trash2Icon, hint: `${MOD}⌫`, destructive: true, separatorBefore: true },
      ]
}

const IDLE_STATUS = 'Right-click a file, or focus one and press Shift+F10'

export default function ContextMenuDemo({ config, variant, size }: DemoProps<ContextMenuConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reducedMotion = useReducedMotionAlternative()
  const timers = useDemoTimers()

  const rootRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const tileRefs = useRef(new Map<string, HTMLElement>())
  const itemRefs = useRef(new Map<string, HTMLElement>())
  const pending = useRef<{ x: number; y: number; keyboard: boolean }>({ x: 0, y: 0, keyboard: false })
  const subTimer = useRef<(() => void) | null>(null)
  const press = useRef<{ x: number; y: number; fired: boolean; cancel: () => void } | null>(null)
  const flip = useRef<ReturnType<typeof captureLayout> | null>(null)

  const [files, setFiles] = useState(() => (compact ? FILES.slice(0, 6) : FILES))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [rovingId, setRovingId] = useState('assets')
  const [targetId, setTargetId] = useState('report')
  const [focusId, setFocusId] = useState<string | null>(null)
  const [pressingId, setPressingId] = useState<string | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [request, setRequest] = useState(0)
  const [open, setOpen] = useState(false)
  const [subOpen, setSubOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [place, setPlace] = useState({ left: 0, top: 0, originX: 0, originY: 0, subSide: 'right' as 'left' | 'right', subShift: 0, subTop: 0 })
  const [status, setStatus] = useState(() => t(IDLE_STATUS))

  const menu = useMemo(() => buildMenu(compact), [compact])
  const menuIds = menu.map((entry) => entry.id)
  const target = files.find((file) => file.id === targetId) ?? files[0]
    const duration = reducedMotion ? 0 : config.duration

  /* ——— opening ——— */
  const openMenu = useCallback((fileId: string, x: number, y: number, viaKeyboard: boolean) => {
    pending.current = { x, y, keyboard: viaKeyboard }
    setTargetId(fileId)
    setSelectedId(fileId)
    setRovingId(fileId)
    setSubOpen(false)
    setActiveId(null)
    setRequest((n) => n + 1)
  }, [])

  const openAtPoint = (fileId: string, clientX: number, clientY: number, viaKeyboard = false) => {
    const root = rootRef.current
    if (!root) return
    // The menu is placed in layout pixels; the stage may be shown scaled.
    const point = layoutPoint({ clientX, clientY }, root)
    openMenu(fileId, point.x, point.y, viaKeyboard)
  }

  const openForTile = (fileId: string) => {
    const tile = tileRefs.current.get(fileId)
    const rect = tile?.getBoundingClientRect()
    if (!rect) return
    openAtPoint(fileId, rect.left + rect.width * 0.55, rect.top + rect.height * 0.62, true)
  }

  // Measure the (still hidden) menu, place it at the pointer, flip it if it would leave the demo, then show it.
  useLayoutEffect(() => {
    if (request === 0) return
    const root = rootRef.current
    const wrap = wrapRef.current
    const menuEl = menuRef.current
    if (!root || !wrap || !menuEl) return
    const bounds = layoutBox(root, root)
    const next = placeContextMenu(
      { x: pending.current.x, y: pending.current.y },
      { width: menuEl.offsetWidth, height: menuEl.offsetHeight },
      { width: bounds.width, height: bounds.height },
      { margin: compact ? 6 : 10, flip: config.flipToFit, submenuWidth: compact ? 150 : 188 },
    )
    setPlace((previous) => ({ ...previous, ...next }))
    void wrap.getBoundingClientRect()
    setOpen(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request])

  // Keyboard-opened menus move focus to the first item; pointer-opened menus focus the menu itself.
  useLayoutEffect(() => {
    if (!open || !enhanced) return
    if (pending.current.keyboard) itemRefs.current.get(menuIds[0])?.focus({ preventScroll: true })
    else menuRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useLayoutEffect(() => {
    if (!subOpen) return
    const parent = itemRefs.current.get('move')
    if (parent) setPlace((previous) => ({ ...previous, subTop: parent.offsetTop - 4 }))
  }, [subOpen])

  const cancelSubTimer = () => {
    subTimer.current?.()
    subTimer.current = null
  }
  const scheduleSub = (next: boolean, delay: number) => {
    cancelSubTimer()
    if (delay <= 0) return setSubOpen(next)
    subTimer.current = timers.after(delay, () => setSubOpen(next))
  }

  const close = useCallback((returnFocus: boolean) => {
    cancelSubTimer()
    setOpen(false)
    setSubOpen(false)
    setActiveId(null)
    if (returnFocus) tileRefs.current.get(targetId)?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetId])

  /* ——— actions ——— */
  const animateList = () => {
    if (gridRef.current) flip.current = captureLayout(gridRef.current)
  }
  useLayoutEffect(() => {
    if (!flip.current || !gridRef.current) return
    flip.current.play(gridRef.current, { duration: reducedMotion ? 0 : 320 })
    flip.current = null
  }, [files, reducedMotion])

  const run = (actionId: string, fileId: string, folder?: string) => {
    const file = files.find((entry) => entry.id === fileId)
    if (!file) return
    switch (actionId) {
      case 'open':
        setStatus(t('Opened {name}', { name: file.name }))
        break
      case 'quicklook':
        setStatus(t('Previewing {name}', { name: file.name }))
        break
      case 'copylink':
        setStatus(t('Link to {name} copied', { name: file.name }))
        break
      case 'duplicate': {
        animateList()
        const extension = /\.[^.]+$/.exec(file.name)?.[0] ?? ''
        // A second Duplicate of the same file makes a second copy ("… copy 2"), so the list and the status agree.
        let number = 1
        while (files.some((entry) => entry.id === `${file.id}-copy${number === 1 ? '' : `-${number}`}`)) number++
        const stem = file.name.slice(0, file.name.length - extension.length)
        const copy: FileItem = {
          ...file,
          id: `${file.id}-copy${number === 1 ? '' : `-${number}`}`,
          name: (number === 1 ? t('{name} copy', { name: stem }) : t('{name} copy {number}', { name: stem, number })) + extension,
        }
        setFiles((list) => {
          const index = list.findIndex((entry) => entry.id === fileId)
          return [...list.slice(0, index + 1), copy, ...list.slice(index + 1)]
        })
        setStatus(t('Duplicated {name}', { name: file.name }))
        break
      }
      case 'move':
      case 'trash': {
        animateList()
        setFiles((list) => list.filter((entry) => entry.id !== fileId))
        setSelectedId(null)
        setRovingId((current) => (current === fileId ? (files.find((entry) => entry.id !== fileId)?.id ?? current) : current))
        const label = FOLDERS.find((entry) => entry.id === folder)?.label
        setStatus(
          actionId === 'trash'
            ? t('Moved {name} to Trash', { name: file.name })
            : label
              ? t('Moved {name} to {folder}', { name: file.name, folder: t(label) })
              : t('Moved {name} to folder', { name: file.name }),
        )
        break
      }
    }
  }

  const choose = (id: string, folder?: string) => {
    run(id, targetId, folder)
    close(false)
    const removed = id === 'trash' || id === 'move'
    const next = removed ? files.find((entry) => entry.id !== targetId) : files.find((entry) => entry.id === targetId)
    if (enhanced && next) timers.after(0, () => tileRefs.current.get(next.id)?.focus({ preventScroll: true }))
  }

  useDemoApi({
    openAt: (fileId: string) => openForTile(fileId),
    highlight: (id: string | null) => setActiveId(id),
    openSub: (value: boolean) => setSubOpen(value),
    choose: (id: string, folder?: string) => choose(id, folder),
    select: (fileId: string | null) => setSelectedId(fileId),
  })

  /* ——— file tiles ——— */
  const onTilePointerDown = (event: ReactPointerEvent<HTMLElement>, file: FileItem) => {
    setKeyboard(false)
    setSelectedId(file.id)
    setRovingId(file.id)
    tileRefs.current.get(file.id)?.focus({ preventScroll: true })
    // A press that already opened the menu only swallows the contextmenu of its own touch: every new press starts clean.
    press.current?.cancel()
    press.current = null
    if (!enhanced || event.pointerType !== 'touch') return
    const startX = event.clientX
    const startY = event.clientY
    setPressingId(file.id)
    const cancel = timers.after(config.longPressMs, () => {
      if (press.current) press.current.fired = true
      setPressingId(null)
      openAtPoint(file.id, startX, startY)
    })
    press.current = { x: startX, y: startY, fired: false, cancel }
  }

  const endPress = () => {
    press.current?.cancel()
    setPressingId(null)
  }

  const onTileKeyDown = (event: KeyboardEvent<HTMLElement>, file: FileItem) => {
    setKeyboard(true)
    const index = files.findIndex((entry) => entry.id === file.id)
    const columns = gridRef.current ? getComputedStyle(gridRef.current).gridTemplateColumns.split(' ').length : 4
    const move = (to: number) => {
      const next = files[Math.max(0, Math.min(files.length - 1, to))]
      event.preventDefault()
      setRovingId(next.id)
      tileRefs.current.get(next.id)?.focus({ preventScroll: true })
    }
    if (enhanced && ((event.key === 'F10' && event.shiftKey) || event.key === 'ContextMenu')) {
      event.preventDefault()
      setSelectedId(file.id)
      openForTile(file.id)
      return
    }
    switch (event.key) {
      case 'ArrowRight': return move(index + 1)
      case 'ArrowLeft': return move(index - 1)
      case 'ArrowDown': return move(index + columns)
      case 'ArrowUp': return move(index - columns)
      case 'Home': return move(0)
      case 'End': return move(files.length - 1)
      case 'Enter':
        event.preventDefault()
        return run('open', file.id)
      case ' ':
        event.preventDefault()
        return setSelectedId(file.id)
    }
  }

  const onTileContextMenu = (event: React.MouseEvent<HTMLElement>, file: FileItem) => {
    if (!enhanced) return // baseline: the browser's own menu stays untouched
    event.preventDefault() // only inside the demo surface
    if (press.current?.fired) return
    openAtPoint(file.id, event.clientX, event.clientY)
  }

  /* ——— menu keyboard model (WAI-ARIA APG menu) ——— */
  const focusItem = (id: string | undefined) => {
    if (id) itemRefs.current.get(id)?.focus({ preventScroll: true })
  }
  const openSubmenu = (focusFirst: boolean) => {
    cancelSubTimer()
    setSubOpen(true)
    if (focusFirst) timers.after(0, () => itemRefs.current.get(`sub-${FOLDERS[0].id}`)?.focus({ preventScroll: true }))
  }

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    setKeyboard(true)
    const current = menuIds.indexOf(activeId ?? '')
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        return focusItem(menuIds[current === -1 ? 0 : (current + 1) % menuIds.length])
      case 'ArrowUp':
        event.preventDefault()
        return focusItem(menuIds[current === -1 ? menuIds.length - 1 : (current - 1 + menuIds.length) % menuIds.length])
      case 'Home':
        event.preventDefault()
        return focusItem(menuIds[0])
      case 'End':
        event.preventDefault()
        return focusItem(menuIds[menuIds.length - 1])
      case 'ArrowRight':
        if (activeId === 'move') {
          event.preventDefault()
          openSubmenu(true)
        }
        return
      case 'Escape':
        event.preventDefault()
        return close(true)
      case 'Tab':
        return close(false)
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (activeId === 'move') openSubmenu(true)
        else if (activeId) choose(activeId)
        return
    }
  }

  const subIds = FOLDERS.map((folder) => `sub-${folder.id}`)
  const onSubKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    event.stopPropagation()
    setKeyboard(true)
    const current = subIds.indexOf(activeId ?? '')
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        return focusItem(subIds[current === -1 ? 0 : (current + 1) % subIds.length])
      case 'ArrowUp':
        event.preventDefault()
        return focusItem(subIds[current === -1 ? subIds.length - 1 : (current - 1 + subIds.length) % subIds.length])
      case 'Home':
        event.preventDefault()
        return focusItem(subIds[0])
      case 'End':
        event.preventDefault()
        return focusItem(subIds[subIds.length - 1])
      case 'ArrowLeft':
      case 'Escape':
        event.preventDefault()
        setSubOpen(false)
        return focusItem('move')
      case 'Tab':
        return close(false)
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (current !== -1) choose('move', FOLDERS[current].id)
        return
    }
  }

  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!open || !enhanced) return
    if (wrapRef.current?.contains(event.target as Node)) return
    close(false)
  }

  /* ——— rendering helpers ——— */
  const itemClass = (highlighted: boolean, destructive?: boolean) =>
    cn(
      'flex items-center gap-2.5 rounded-lg outline-none select-none',
      compact ? 'h-[26px] px-2 text-[12px]' : 'h-8 px-2.5 text-[13px]',
      destructive && 'text-error-text',
      highlighted && 'bg-chip-on ring-1 ring-chip-on-border ring-inset',
    )

  const hoverItem = (id: string, isMove: boolean) => {
    if (!enhanced) return
    if (activeId !== id) focusItem(id)
    if (isMove) {
      if (!subOpen) scheduleSub(true, config.submenuDelay)
    } else if (subOpen) scheduleSub(false, 260)
  }

  const baselineAction = (id: string) => {
    if (!selectedId) return
    run(id, selectedId, id === 'move' ? 'archive' : undefined)
  }

  const toolbar = enhanced ? (
    <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-8 px-3' : 'h-12 px-5')}>
      <div className="flex items-baseline gap-2">
        <span className={cn('font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[14px]')}>{t('Project Files')}</span>
        <span className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-[12px]')}>{t.n(files.length, '{count} item', '{count} items')}</span>
      </div>
    </div>
  ) : (
    <div className={cn('flex shrink-0 items-center gap-1 border-b border-separator', compact ? 'h-8 px-2' : 'h-12 px-4')} role="toolbar" aria-label={t('File actions')}>
      {[
        { id: 'open', label: 'Open', icon: FolderOpenIcon },
        { id: 'duplicate', label: 'Duplicate', icon: CopyIcon },
        { id: 'move', label: 'Move to Archive', icon: ArchiveIcon },
        { id: 'copylink', label: 'Copy Link', icon: LinkIcon },
        { id: 'trash', label: 'Trash', icon: Trash2Icon },
      ].map((action) => {
        const Icon = action.icon
        const disabled = !selectedId
        return (
          <button
            key={action.id}
            type="button"
            data-demo={`tool-${action.id}`}
            aria-disabled={disabled}
            aria-label={compact ? t(action.label) : undefined}
            onClick={() => baselineAction(action.id)}
            className={cn(
              'flex items-center gap-1.5 rounded-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus',
              compact ? 'size-7 justify-center' : 'h-8 px-2.5 text-[12.5px]',
              disabled ? 'cursor-not-allowed text-tertiary' : 'text-foreground',
              !disabled && action.id === 'trash' && 'text-error-text',
            )}
          >
            <Icon className="size-3.5" aria-hidden />
            {compact ? null : <span className="@max-[520px]/demo:sr-only">{t(action.label)}</span>}
          </button>
        )
      })}
    </div>
  )

  return (
    <div ref={rootRef} data-demo="window" className="relative flex size-full flex-col overflow-hidden bg-card" onPointerDown={onRootPointerDown}>
      {toolbar}
      <div className={cn('min-h-0 flex-1', compact ? 'px-2 py-1' : 'p-4')}>
        <div
          ref={gridRef}
          role="listbox"
          aria-label={t('Files')}
          aria-orientation="horizontal"
          data-demo="grid"
          className={cn('grid h-full auto-rows-fr', compact ? 'grid-cols-3 gap-1' : 'grid-cols-3 gap-2 @min-[560px]/demo:grid-cols-4 @min-[560px]/demo:gap-3')}
        >
          {files.map((file) => {
            const Icon = file.icon
            const selected = selectedId === file.id
            const showRing = focusId === file.id && keyboard
            return (
              <div
                key={file.id}
                ref={(element) => {
                  if (element) tileRefs.current.set(file.id, element)
                  else tileRefs.current.delete(file.id)
                }}
                role="option"
                aria-selected={selected}
                id={`${uid}-${file.id}`}
                tabIndex={rovingId === file.id ? 0 : -1}
                data-demo={`file-${file.id}`}
                data-flip-id={file.id}
                onPointerDown={(event) => onTilePointerDown(event, file)}
                onPointerMove={(event) => {
                  if (press.current && Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) / screenScale(rootRef.current) > 10) endPress()
                }}
                onPointerUp={endPress}
                onPointerCancel={endPress}
                onContextMenu={(event) => onTileContextMenu(event, file)}
                onKeyDown={(event) => onTileKeyDown(event, file)}
                onFocus={(event) => {
                  setFocusId(file.id)
                  if (showsFocus(event.currentTarget)) setKeyboard(true)
                }}
                onBlur={() => setFocusId((current) => (current === file.id ? null : current))}
                className={cn(
                  'flex flex-col items-center justify-center rounded-xl text-center outline-none transition-[background-color,transform] duration-150 select-none [-webkit-touch-callout:none]',
                  compact ? 'gap-0.5 p-1' : 'gap-2 px-2 py-3 [@container_demo_(max-height:440px)]:gap-1 [@container_demo_(max-height:440px)]:py-1.5',
                  selected ? 'bg-chip-on ring-1 ring-chip-on-border' : 'bg-transparent',
                  pressingId === file.id && 'scale-[0.97]',
                  showRing && 'ring-2 ring-focus',
                  'focus-visible:ring-2 focus-visible:ring-focus',
                )}
              >
                <span
                  className={cn(
                    'flex items-center justify-center rounded-xl bg-muted',
                    file.tone === 'blue' ? 'text-accent-blue-text' : 'text-muted-foreground',
                    compact ? 'size-7' : 'size-14 [@container_demo_(max-height:440px)]:size-10',
                  )}
                  aria-hidden
                >
                  <Icon className={compact ? 'size-3.5' : 'size-7 [@container_demo_(max-height:440px)]:size-5'} />
                </span>
                <span className={cn('w-full truncate font-medium', compact ? 'text-[10.5px]' : 'text-[13px]')}>{file.name}</span>
                {compact ? null : <span className="-mt-1 text-[11px] text-muted-foreground">{t(file.meta)}</span>}
              </div>
            )
          })}
        </div>
      </div>
      <div className={cn('flex shrink-0 items-center border-t border-separator text-muted-foreground', compact ? 'h-6 px-3 text-[10.5px]' : 'h-9 px-5 text-[12px]')}>
        <span data-demo="status" role="status" aria-live="polite" className="truncate">
          {status}
        </span>
      </div>

      {enhanced ? (
        <div
          ref={wrapRef}
          data-demo="menu-wrap"
          data-state={open ? 'open' : 'closed'}
          onPointerLeave={() => {
            if (open && !subOpen) {
              setActiveId(null)
              menuRef.current?.focus({ preventScroll: true })
            }
          }}
          className="absolute z-20"
          style={{
            left: place.left,
            top: place.top,
            transformOrigin: `${place.originX}px ${place.originY}px`,
            transform: open ? 'scale(1)' : 'scale(0.96)',
            opacity: open ? 1 : 0,
            visibility: open ? 'visible' : 'hidden',
            pointerEvents: open ? 'auto' : 'none',
            transition: `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(duration * 0.7)}ms linear, visibility 0s linear ${open ? 0 : duration}ms`,
          }}
        >
          <div
            ref={menuRef}
            role="menu"
            aria-label={target ? t('Actions for {name}', { name: target.name }) : t('Actions for file')}
            aria-orientation="vertical"
            tabIndex={-1}
            data-demo="menu"
            onKeyDown={onMenuKeyDown}
            className={cn('rounded-xl bg-popover p-1 text-popover-foreground shadow-popover ring-1 ring-border outline-none', compact ? 'w-[168px]' : 'w-[232px]')}
          >
            {menu.map((entry) => {
              const Icon = entry.icon
              const highlighted = activeId === entry.id
              return (
                <div key={entry.id} role="none">
                  {entry.separatorBefore ? <div role="separator" className="my-1 h-px bg-separator" /> : null}
                  <div
                    ref={(element) => {
                      if (element) itemRefs.current.set(entry.id, element)
                      else itemRefs.current.delete(entry.id)
                    }}
                    role="menuitem"
                    tabIndex={-1}
                    aria-haspopup={entry.submenu ? 'menu' : undefined}
                    aria-expanded={entry.submenu ? subOpen : undefined}
                    aria-controls={entry.submenu ? `${uid}-sub` : undefined}
                    data-demo={`item-${entry.id}`}
                    data-highlighted={highlighted}
                    onPointerMove={() => hoverItem(entry.id, !!entry.submenu)}
                    onFocus={() => setActiveId(entry.id)}
                    onClick={() => (entry.submenu ? openSubmenu(false) : choose(entry.id))}
                    className={itemClass(highlighted, entry.destructive)}
                  >
                    <Icon className={cn('shrink-0', compact ? 'size-3.5' : 'size-4', entry.destructive ? '' : 'text-muted-foreground')} aria-hidden />
                    <span className="flex-1 truncate">{t(entry.label)}</span>
                    {entry.submenu ? <ChevronRightIcon className="size-3.5 text-muted-foreground" aria-hidden /> : null}
                    {entry.hint && !compact ? <span className="text-[12px] text-muted-foreground">{entry.hint}</span> : null}
                  </div>
                </div>
              )
            })}
          </div>
          <div
            id={`${uid}-sub`}
            role="menu"
            aria-label={t('Move to')}
            aria-orientation="vertical"
            tabIndex={-1}
            data-demo="submenu"
            data-state={subOpen ? 'open' : 'closed'}
            onKeyDown={onSubKeyDown}
            onPointerEnter={cancelSubTimer}
            className={cn('absolute rounded-xl bg-popover p-1 text-popover-foreground shadow-popover ring-1 ring-border outline-none', compact ? 'w-[148px]' : 'w-[188px]')}
            style={{
              top: place.subTop,
              left: place.subSide === 'right' ? `calc(100% - 2px - ${place.subShift}px)` : undefined,
              right: place.subSide === 'left' ? 'calc(100% - 2px)' : undefined,
              transformOrigin: place.subSide === 'right' ? 'left top' : 'right top',
              transform: subOpen ? 'scale(1)' : 'scale(0.96)',
              opacity: subOpen ? 1 : 0,
              visibility: subOpen ? 'visible' : 'hidden',
              pointerEvents: subOpen ? 'auto' : 'none',
              transition: `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(duration * 0.7)}ms linear, visibility 0s linear ${subOpen ? 0 : duration}ms`,
            }}
          >
            {FOLDERS.map((folder) => {
              const Icon = folder.icon
              const id = `sub-${folder.id}`
              return (
                <div
                  key={folder.id}
                  ref={(element) => {
                    if (element) itemRefs.current.set(id, element)
                    else itemRefs.current.delete(id)
                  }}
                  role="menuitem"
                  tabIndex={-1}
                  data-demo={`item-${id}`}
                  data-highlighted={activeId === id}
                  onPointerMove={() => {
                    if (activeId !== id) focusItem(id)
                  }}
                  onFocus={() => setActiveId(id)}
                  onClick={() => choose('move', folder.id)}
                  className={itemClass(activeId === id)}
                >
                  <Icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
                  <span className="flex-1 truncate">{t(folder.label)}</span>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )
}

const file = (id: string) => `[data-demo="file-${id}"]`
const item = (id: string) => `[data-demo="item-${id}"]`

export const script: ScriptFactory<ContextMenuConfig> = (b, { size, variant, config }) => {
  const api = (name: string) => (...args: unknown[]) => b.call(({ api: demo }) => (demo[name] as (...a: unknown[]) => void)(...args))
  const openAt = api('openAt')
  const highlight = api('highlight')
  const openSub = api('openSub')
  const select = api('select')

  if (size === 'card') {
    if (variant === 'baseline') {
      return [
        b.pointer('mouse', { at: [0.85, 0.85] }),
        b.moveTo(file('report'), { duration: 650 }),
        select('report'),
        b.wait(500),
        b.moveTo('[data-demo="tool-move"]', { duration: 700 }),
        b.call(({ api: demo }) => (demo.choose as (id: string, folder: string) => void)('move', 'archive'), { duration: 900 }),
        b.moveTo({ at: [0.5, 0.7] }, { duration: 500 }),
      ]
    }
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.moveTo(file('roadmap'), { duration: 650 }),
      openAt('roadmap'),
      b.wait(450),
      b.moveTo(item('move'), { duration: 500 }),
      highlight('move'),
      openSub(true),
      b.wait(550),
      b.moveTo(item('sub-archive'), { duration: 450, curve: 0 }),
      highlight('sub-archive'),
      b.wait(350),
      b.call(({ api: demo }) => (demo.choose as (id: string, folder: string) => void)('move', 'archive'), { duration: 900 }),
      b.moveTo({ at: [0.5, 0.75] }, { duration: 400 }),
    ]
  }

  if (variant === 'baseline') {
    return [
      b.mark('Select'),
      b.caption('Right-clicking a file does nothing here'),
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.rightClick(file('report'), { moveDuration: 900 }),
      b.wait(900),
      b.notice('No menu opens — the file is only selected', { target: file('report'), placement: 'bottom', hold: 1800 }),
      b.mark('Toolbar'),
      b.caption('Actions live in the toolbar, far from the file'),
      ...b.click('[data-demo="tool-move"]', { moveDuration: 900 }),
      b.wait(1000),
      b.caption('Every action means a long trip to the toolbar'),
      ...b.rightClick(file('hero'), { moveDuration: 900 }),
      b.wait(500),
      ...b.click('[data-demo="tool-duplicate"]', { moveDuration: 900 }),
      b.wait(1100),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  return [
    b.mark('Pointer'),
    b.caption('Right-click a file to open its menu at the pointer'),
    b.pointer('mouse', { at: [0.85, 0.86] }),
    ...b.rightClick(file('report'), { moveDuration: 750 }),
    b.notice('The menu opens where the pointer is and acts on this file only', { hold: 2000 }),
    b.wait(450),
    b.mark('Submenu'),
    b.caption('A submenu opens beside its parent item'),
    b.moveTo(item('duplicate'), { duration: 450 }),
    b.moveTo(item('move'), { duration: 500 }),
    b.wait(config.submenuDelay + 350),
    b.moveTo(item('sub-archive'), { duration: 600, curve: 0 }),
    b.wait(150),
    ...b.click(undefined),
    b.notice('The file moved and the status line announces it', { hold: 1800 }),
    b.wait(500),
    b.mark('Keyboard'),
    b.caption('Keyboard: Shift+F10 or the Menu key opens it for the focused file'),
    b.focus(file('roadmap')),
    b.key('F10', { modifiers: { shiftKey: true } }),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.key('ArrowRight'),
    b.notice('Arrow keys move through items; → opens the submenu, ← closes it', { target: '[data-demo="submenu"]', placement: 'auto', hold: 2200 }),
    b.wait(800),
    b.key('ArrowLeft'),
    b.key('Escape'),
    b.notice('Escape closes the menu and returns focus to the file', { hold: 1800 }),
    b.mark('Edges'),
    b.caption(config.flipToFit ? 'Near an edge the menu flips so it stays visible' : 'Without flipping, a menu near an edge is cut off'),
    ...b.rightClick({ selector: file('hero'), anchor: [0.8, 0.8] }, { moveDuration: 700 }),
    b.wait(1100),
    b.key('Escape'),
    b.mark('Touch'),
    b.caption('On touch, a long press opens the same menu'),
    b.pointer('touch', { at: [0.6, 0.45] }),
    b.moveTo(file('brand'), { duration: 600, kind: 'touch' }),
    ...b.press(),
    b.hold(config.longPressMs + 100),
    b.release({ click: false }),
    b.wait(900),
    ...b.tap({ at: [0.45, 0.05] }),
    b.wait(300),
    b.hidePointer(),
    b.caption(null),
  ]
}
