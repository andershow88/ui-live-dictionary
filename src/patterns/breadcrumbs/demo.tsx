import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { ChevronRightIcon, EllipsisIcon, FileImageIcon, FileVideoIcon, FolderIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, useDemoApi, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { BreadcrumbsConfig } from './index'
import { computeCollapse } from './utils'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const PATH = ['Workspace', 'Marketing', '2026', 'Campaigns', 'Q4 Launch', 'Assets']

/** `meta`: the number of items of a folder, or the size of a file. */
type Entry = { name: string; meta: number | string; icon: LucideIcon; open?: boolean }
const CHILDREN: Record<string, Entry[]> = {
  Workspace: [
    { name: 'Marketing', meta: 14, icon: FolderIcon, open: true },
    { name: 'Product', meta: 22, icon: FolderIcon },
    { name: 'Finance', meta: 9, icon: FolderIcon },
  ],
  Marketing: [
    { name: '2026', meta: 6, icon: FolderIcon, open: true },
    { name: '2025', meta: 31, icon: FolderIcon },
    { name: 'Brand Library', meta: 48, icon: FolderIcon },
  ],
  '2026': [
    { name: 'Campaigns', meta: 4, icon: FolderIcon, open: true },
    { name: 'Events', meta: 7, icon: FolderIcon },
    { name: 'Reports', meta: 12, icon: FolderIcon },
  ],
  Campaigns: [
    { name: 'Q4 Launch', meta: 3, icon: FolderIcon, open: true },
    { name: 'Spring Sale', meta: 18, icon: FolderIcon },
    { name: 'Partner Webinars', meta: 5, icon: FolderIcon },
  ],
  'Q4 Launch': [
    { name: 'Assets', meta: 3, icon: FolderIcon, open: true },
    { name: 'Copy', meta: 8, icon: FolderIcon },
    { name: 'Schedule', meta: 1, icon: FolderIcon },
  ],
  Assets: [
    { name: 'Hero Banner.png', meta: '1.8 MB', icon: FileImageIcon },
    { name: 'Email Header.png', meta: '640 KB', icon: FileImageIcon },
    { name: 'Launch Video.mp4', meta: '84 MB', icon: FileVideoIcon },
  ],
}

/**
 * The box is never wider than this, however much room the stage has: the whole path fits, and the script's drag
 * (300 px) always leaves it too narrow for the path. In a box as wide as a large window nothing would ever collapse.
 */
const MAX_BOX_PX = 640
const SEPARATOR_PX = 18
const ELLIPSIS_PX = 30

export default function BreadcrumbsDemo({ config, variant, size }: DemoProps<BreadcrumbsConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reducedMotion = useReducedMotionAlternative()
  const tween = useTween()

  const areaRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLOListElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const ellipsisRef = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ startX: number; startWidth: number; scale: number } | null>(null)

  const [depth, setDepth] = useState(PATH.length - 1)
  const [maxWidth, setMaxWidth] = useState(MAX_BOX_PX)
  const [width, setWidth] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const [widths, setWidths] = useState<number[]>([])
  const [barWidth, setBarWidth] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [announce, setAnnounce] = useState('')

  const path = PATH.slice(0, depth + 1)
  const minWidth = compact ? 150 : 200
  const boxWidth = Math.min(width ?? maxWidth, maxWidth)

  /* ——— measuring ——— */
  useLayoutEffect(() => {
    const area = areaRef.current
    if (!area) return
    const read = () => setMaxWidth(Math.min(MAX_BOX_PX, Math.max(minWidth, Math.floor(area.clientWidth - (compact ? 24 : 64)))))
    read()
    const observer = new ResizeObserver(read)
    observer.observe(area)
    return () => observer.disconnect()
  }, [minWidth, compact])

  useLayoutEffect(() => {
    const measure = measureRef.current
    if (!measure) return
    const read = () => setWidths(Array.from(measure.children).map((child) => Math.ceil((child as HTMLElement).offsetWidth)))
    read()
    const observer = new ResizeObserver(read)
    observer.observe(measure)
    return () => observer.disconnect()
  }, [path.length, compact])

  useLayoutEffect(() => {
    const bar = barRef.current
    if (!bar) return
    const read = () => setBarWidth(bar.clientWidth)
    read()
    const observer = new ResizeObserver(read)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [])

  const available = barWidth - (compact ? 20 : 32)
  const hidden = enhanced && widths.length === path.length ? computeCollapse(widths, available, { separator: SEPARATOR_PX, ellipsis: ELLIPSIS_PX, tail: compact ? 1 : config.tailItems }) : 0

  // The menu closes whenever the collapsed set changes or the container is resized.
  useLayoutEffect(() => {
    if (hidden === 0) setMenuOpen(false)
  }, [hidden])

  /* ——— navigation ——— */
  const navigate = (index: number) => {
    if (index === depth) return
    setDepth(index)
    setMenuOpen(false)
    setAnnounce(t('Navigated to {name}', { name: t(PATH[index]) }))
    headingRef.current?.focus({ preventScroll: true })
  }

  const entries = CHILDREN[PATH[depth]]

  /* ——— resizing ——— */
  const clampWidth = useCallback((value: number) => Math.max(minWidth, Math.min(maxWidth, value)), [minWidth, maxWidth])
  const onHandleDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    capturePointer(event)
    // clientX is in screen pixels; the stage may be scaled, so the distance is divided by the scale.
    drag.current = { startX: event.clientX, startWidth: boxWidth, scale: screenScale(boxRef.current) }
    setDragging(true)
  }
  const onHandleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    setWidth(clampWidth(drag.current.startWidth + (event.clientX - drag.current.startX) / drag.current.scale))
  }
  const onHandleUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    releasePointer(event)
    drag.current = null
    setDragging(false)
  }
  const onHandleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 80 : 24
    let next: number | null = null
    if (event.key === 'ArrowLeft') next = boxWidth - step
    else if (event.key === 'ArrowRight') next = boxWidth + step
    else if (event.key === 'Home') next = minWidth
    else if (event.key === 'End') next = maxWidth
    if (next === null) return
    event.preventDefault()
    setWidth(clampWidth(next))
  }

  useDemoApi({
    resizeTo: (target: number, duration: number) => {
      const to = clampWidth(target)
      return tween({ from: boxWidth, to, duration, easing: (t) => 1 - Math.pow(1 - t, 3), onUpdate: setWidth }).promise
    },
    openMenu: (value: boolean) => setMenuOpen(value),
    navigate: (index: number) => navigate(index),
  })

  // Outside click closes the disclosure (scoped to the demo).
  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!menuOpen) return
    const target = event.target as Node
    if (ellipsisRef.current?.contains(target) || (target as HTMLElement).closest?.('[data-demo="hidden-list"]')) return
    setMenuOpen(false)
  }
  const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && menuOpen) {
      event.preventDefault()
      setMenuOpen(false)
      ellipsisRef.current?.focus({ preventScroll: true })
    }
  }

  /* ——— rendering ——— */
  const textClass = compact ? 'text-[12px]' : 'text-[13.5px]'
  const linkClass = cn(
    'inline-flex h-7 items-center rounded-md px-1.5 text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
    textClass,
  )
  const separator =
    config.separator === 'slash' ? (
      <span aria-hidden className="inline-flex w-[18px] shrink-0 justify-center text-tertiary">/</span>
    ) : (
      <span aria-hidden className="inline-flex w-[18px] shrink-0 justify-center text-tertiary"><ChevronRightIcon className="size-3.5" /></span>
    )
  const [hoverKey, setHoverKey] = useState<string | null>(null)
  const hoverProps = (key: string) => ({
    onPointerEnter: () => setHoverKey(key),
    onPointerLeave: () => setHoverKey((current) => (current === key ? null : current)),
  })

  const renderItem = (index: number, last: boolean, truncate: boolean) => {
    const name = PATH[index]
    return (
      <li key={name} className={cn('flex items-center', truncate && last ? 'min-w-0 shrink' : 'shrink-0')}>
        <a
          href="#"
          data-demo={`crumb-${index}`}
          aria-current={last ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault()
            navigate(index)
          }}
          {...hoverProps(`crumb-${index}`)}
          className={cn(linkClass, last ? 'min-w-0 font-medium text-foreground' : hoverKey === `crumb-${index}` && 'bg-muted text-foreground')}
        >
          <span className={cn(last && truncate && 'truncate')}>{t(name)}</span>
        </a>
        {last ? null : separator}
      </li>
    )
  }

  const hiddenItems = path.slice(1, 1 + hidden)
  const collapsed = hidden > 0
  const lastIndex = path.length - 1

  const trail = !enhanced ? (
    // Baseline: the same links in a plain flex-wrap (or clipped) row.
    <nav aria-label={t('Breadcrumb')} data-demo="trail" className={cn(config.baselineStyle === 'clip' ? 'overflow-hidden' : '')}>
      <ol className={cn('flex items-center', config.baselineStyle === 'clip' ? 'flex-nowrap whitespace-nowrap' : 'flex-wrap gap-y-0.5')}>
        {path.map((name, index) => {
          const last = index === lastIndex
          return (
            <li key={name} className="flex shrink-0 items-center">
              <a
                href="#"
                data-demo={`crumb-${index}`}
                aria-current={last ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault()
                  navigate(index)
                }}
                className={cn(linkClass, last && 'font-medium text-foreground')}
              >
                {t(name)}
              </a>
              {last ? null : separator}
            </li>
          )
        })}
      </ol>
    </nav>
  ) : (
    <nav aria-label={t('Breadcrumb')} data-demo="trail" className="min-w-0" onKeyDown={onMenuKeyDown}>
      <ol className="flex min-w-0 items-center">
        {renderItem(0, lastIndex === 0, hidden >= 0)}
        {collapsed ? (
          <li className="relative flex shrink-0 items-center">
            <button
              ref={ellipsisRef}
              type="button"
              data-demo="ellipsis"
              aria-label={t.n(hidden, 'Show {count} hidden level', 'Show {count} hidden levels')}
              aria-expanded={menuOpen}
              aria-controls={`${uid}-hidden`}
              onClick={() => setMenuOpen((value) => !value)}
              {...hoverProps('ellipsis')}
              className={cn(
                'inline-flex h-7 w-[30px] items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
                (menuOpen || hoverKey === 'ellipsis') && 'bg-muted text-foreground',
              )}
            >
              <EllipsisIcon className="size-4" aria-hidden />
            </button>
            {separator}
            <ul
              id={`${uid}-hidden`}
              hidden={!menuOpen}
              data-demo="hidden-list"
              className={cn(
                'absolute top-full left-0 z-20 mt-1 min-w-[168px] rounded-xl bg-popover p-1 shadow-popover ring-1 ring-border',
                !reducedMotion && 'animate-scale-in origin-top-left',
              )}
            >
              {hiddenItems.map((name, offset) => {
                const index = offset + 1
                return (
                  <li key={name}>
                    <a
                      href="#"
                      data-demo={`hidden-${index}`}
                      onClick={(event) => {
                        event.preventDefault()
                        navigate(index)
                      }}
                      {...hoverProps(`hidden-${index}`)}
                      className={cn('flex h-8 items-center rounded-lg px-2.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-focus', hoverKey === `hidden-${index}` && 'bg-muted')}
                    >
                      {t(name)}
                    </a>
                  </li>
                )
              })}
            </ul>
          </li>
        ) : null}
        {path.slice(1 + hidden).map((_, offset) => renderItem(1 + hidden + offset, 1 + hidden + offset === lastIndex, true))}
      </ol>
    </nav>
  )

  const handle = (
    <div
      role="slider"
      tabIndex={0}
      aria-label={t('Container width')}
      aria-orientation="horizontal"
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      aria-valuenow={Math.round(boxWidth)}
      aria-valuetext={t('{width} pixels', { width: Math.round(boxWidth) })}
      data-demo="handle"
      onPointerDown={onHandleDown}
      onPointerMove={onHandleMove}
      onPointerUp={onHandleUp}
      onPointerCancel={onHandleUp}
      onKeyDown={onHandleKeyDown}
      className="group absolute top-1/2 -right-3 flex h-14 w-6 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <span className={cn('h-9 w-1.5 rounded-full transition-colors', dragging ? 'bg-accent-blue' : 'bg-muted-foreground/40')} />
    </div>
  )

  return (
    <div ref={areaRef} data-demo="area" onPointerDown={onRootPointerDown} className={cn('relative flex size-full flex-col items-center justify-center overflow-hidden', compact ? 'px-3' : 'px-8')}>
      <div className="mb-2 flex items-center gap-1.5 self-center text-[11px] font-medium text-tertiary" aria-hidden>
        <span>{compact ? `${Math.round(boxWidth)} px` : t('Container width · {width} px', { width: Math.round(boxWidth) })}</span>
      </div>
      <div
        ref={boxRef}
        data-demo="box"
        className="relative rounded-xl bg-card shadow-[var(--ring-card)]"
        style={{ width: boxWidth }}
      >
        <div ref={barRef} className={cn('flex items-center border-b border-separator', compact ? 'min-h-10 px-2.5' : 'min-h-12 px-4', !enhanced && 'py-1')}>
          {trail}
        </div>
        <div className={cn(compact ? 'p-3' : 'p-5')}>
          <h2 ref={headingRef} tabIndex={-1} data-demo="heading" className={cn('font-semibold tracking-tight outline-none', compact ? 'text-[13px]' : 'text-[17px]')}>
            {t(PATH[depth])}
          </h2>
          <p className={cn('truncate text-muted-foreground', compact ? 'text-[11px]' : 'text-[12.5px]')}>{path.map((name) => t(name)).join(' / ')}</p>
          <ul className={cn('divide-y divide-separator', compact ? 'mt-1.5' : 'mt-3')}>
            {entries.slice(0, compact ? 2 : 3).map((entry) => {
              const Icon = entry.icon
              const row = (
                <>
                  <Icon className={cn('shrink-0', compact ? 'size-3.5' : 'size-4', entry.icon === FolderIcon ? 'text-accent-blue-text' : 'text-muted-foreground')} aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-medium">{t(entry.name)}</span>
                  <span className="text-muted-foreground">{typeof entry.meta === 'number' ? t.n(entry.meta, '{count} item', '{count} items') : t(entry.meta)}</span>
                </>
              )
              const rowClass = cn('flex w-full items-center gap-2.5 text-left', compact ? 'h-7 text-[11.5px]' : 'h-10 text-[13px]')
              return (
                <li key={entry.name}>
                  {entry.open ? (
                    <button
                      type="button"
                      data-demo={`open-${entry.name}`}
                      onClick={() => navigate(PATH.indexOf(entry.name))}
                      className={cn(rowClass, 'rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus')}
                    >
                      {row}
                    </button>
                  ) : (
                    <div className={rowClass}>{row}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
        {handle}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>

      {/* Hidden measuring row: natural widths of every item, never visible or exposed. */}
      <ol ref={measureRef} aria-hidden className="pointer-events-none invisible absolute top-0 left-0 flex w-max">
        {path.map((name) => (
          <li key={name} className={cn('shrink-0 px-1.5 font-medium whitespace-nowrap', textClass)} style={{ boxSizing: 'content-box' }}>
            <span className="inline-block">{t(name)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

const HANDLE = '[data-demo="handle"]'
const crumb = (index: number) => `[data-demo="crumb-${index}"]`

export const script: ScriptFactory<BreadcrumbsConfig> = (b, { size, variant }) => {
  const resize = (px: number, duration: number) =>
    b.call(({ api }) => {
      void (api.resizeTo as (a: number, d: number) => Promise<boolean>)(px, duration)
    }, { duration })
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      resize(210, 1200),
      b.wait(500),
      ...(variant === 'baseline'
        ? [b.wait(400)]
        : [b.moveTo('[data-demo="ellipsis"]', { duration: 500 }), b.call(({ api }) => (api.openMenu as (v: boolean) => void)(true)), b.wait(900), b.call(({ api }) => (api.openMenu as (v: boolean) => void)(false))]),
      resize(900, 1100),
      b.wait(300),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Narrow'),
      b.caption('The container gets narrower'),
      b.pointer('mouse', { at: [0.8, 0.8] }),
      b.moveTo(HANDLE, { duration: 800 }),
      ...b.press(),
      b.dragBy(-230, 0, { duration: 1500 }),
      b.release({ click: false }),
      b.notice('The trail wraps onto extra lines or is cut off — the current page can disappear', { target: '[data-demo="trail"]', placement: 'bottom', hold: 2600 }),
      b.wait(1400),
      b.mark('Narrower'),
      ...b.press(),
      b.dragBy(-110, 0, { duration: 1000 }),
      b.release({ click: false }),
      b.wait(1500),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Full path'),
    b.caption('A deep path fits while there is room'),
    b.pointer('mouse', { at: [0.8, 0.8] }),
    b.notice('The current page is marked with aria-current="page"; separators are decorative', { target: crumb(5), placement: 'bottom', hold: 2200 }),
    b.wait(1100),
    b.mark('Resize'),
    b.caption('Drag the handle: middle items collapse into “…”'),
    b.moveTo(HANDLE, { duration: 800 }),
    ...b.press(),
    b.wait(150),
    b.dragBy(-170, 0, { duration: 1300 }),
    b.dragBy(-130, 0, { duration: 1100 }),
    b.release({ click: false }),
    b.notice('The root and the current page stay visible; the middle moves into a menu', { target: '[data-demo="trail"]', placement: 'bottom', hold: 2200 }),
    b.wait(500),
    b.mark('Menu'),
    b.caption('The hidden levels are one click away'),
    ...b.click('[data-demo="ellipsis"]', { moveDuration: 700 }),
    b.wait(600),
    ...b.click('[data-demo="hidden-2"]', { moveDuration: 600 }),
    b.notice('Choosing an ancestor navigates and moves focus to the new heading', { target: '[data-demo="heading"]', placement: 'right', hold: 2200 }),
    b.wait(900),
    b.mark('Expand'),
    b.moveTo(HANDLE, { duration: 700 }),
    ...b.press(),
    b.dragBy(300, 0, { duration: 1100 }),
    b.release({ click: false }),
    b.wait(700),
    b.hidePointer(),
    b.caption(null),
  ]
}
