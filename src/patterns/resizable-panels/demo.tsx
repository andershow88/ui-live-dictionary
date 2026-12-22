import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { ChevronRightIcon, FileCodeIcon, FileJsonIcon, FileTextIcon, FolderOpenIcon, GlobeIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ResizablePanelsConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Side = 'left' | 'right'

/** Pane limits in px. The card preview uses smaller values because its frame is about 290 px wide. */
const LIMITS = {
  stage: { leftMin: 140, leftMax: 320, leftDefault: 220, rightMin: 180, rightMax: 420, rightDefault: 280, editorMin: 200, scale: 1 },
  narrow: { leftMin: 90, leftMax: 200, leftDefault: 120, rightMin: 110, rightMax: 260, rightDefault: 140, editorMin: 170, scale: 1 },
  card: { leftMin: 50, leftMax: 100, leftDefault: 70, rightMin: 60, rightMax: 120, rightDefault: 96, editorMin: 70, scale: 0.36 },
} as const

const SEPARATOR = 10
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

const FILES = [
  { name: 'App.tsx', icon: FileCodeIcon, active: true },
  { name: 'Greeting.tsx', icon: FileCodeIcon },
  { name: 'index.css', icon: FileTextIcon },
  { name: 'utils.ts', icon: FileCodeIcon },
  { name: 'package.json', icon: FileJsonIcon },
]

const CODE: Array<ReactNode> = [
  <>
    <span className="text-accent-blue-text">{'import'}</span> {'{ useState }'} <span className="text-accent-blue-text">{'from'}</span>
    {" 'react'"}
  </>,
  '',
  <>
    <span className="text-accent-blue-text">{'export function'}</span>
    {' Greeting() '}
    {'{'}
  </>,
  <>
    {'  '}
    <span className="text-accent-blue-text">{'const'}</span>
    {" [name] = useState('Aria')"}
  </>,
  <>
    {'  '}
    <span className="text-accent-blue-text">{'return'}</span> {'<h1>Hello, {name}</h1>'}
  </>,
  '}',
]

export default function ResizablePanelsDemo({ config, variant, size }: DemoProps<ResizablePanelsConfig>) {
  const base = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const [width, setWidth] = useState(compact ? 290 : 880)
  const L = LIMITS[compact ? 'card' : width < 560 ? 'narrow' : 'stage']
  const collapseBelow = config.collapseBelow * L.scale
  const keyStep = Math.max(2, Math.round(config.keyStep * L.scale))

  const frameRef = useRef<HTMLDivElement>(null)
  const [sizes, setSizes] = useState<Record<Side, number>>({ left: L.leftDefault, right: L.rightDefault })
  const lastOpen = useRef<Record<Side, number>>({ left: L.leftDefault, right: L.rightDefault })
  const sizesRef = useRef(sizes)
  sizesRef.current = sizes
  const [dragging, setDragging] = useState<Side | null>(null)
  const [hot, setHot] = useState<Side | null>(null)
  const [focused, setFocused] = useState<Side | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const drag = useRef<{ side: Side; startX: number; startSize: number; scale: number; moved: boolean } | null>(null)

  useLayoutEffect(() => {
    const node = frameRef.current
    if (!node) return
    const measure = () => setWidth(node.clientWidth || width)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Largest size a pane may take without squeezing the editor below its minimum. */
  const maxFor = (side: Side, other: number) => {
    const free = width - other - 2 * SEPARATOR - L.editorMin
    return Math.max(0, Math.min(side === 'left' ? L.leftMax : L.rightMax, free))
  }
  const minFor = (side: Side) => (side === 'left' ? L.leftMin : L.rightMin)

  /** Applies min/max limits and the snap-to-collapse rule to a raw size. */
  const resolve = (side: Side, raw: number, other: number) => {
    if (collapseBelow > 0 && raw < collapseBelow) return 0
    const max = maxFor(side, other)
    return clamp(raw, Math.min(minFor(side), max), max)
  }

  const apply = (side: Side, next: number) => {
    if (next > 0) lastOpen.current[side] = next
    setSizes((current) => (current[side] === next ? current : { ...current, [side]: next }))
  }

  // Keep the panes within their limits when the container changes size: the preview gives way first, then the explorer.
  // Each open pane aims at the size chosen last (at first the default), so a pane that gave way in a narrow stage takes
  // its size back when the stage grows again; a collapsed pane stays collapsed.
  useEffect(() => {
    setSizes((current) => {
      const room = Math.max(0, width - 2 * SEPARATOR - L.editorMin)
      let left = current.left === 0 ? 0 : Math.min(lastOpen.current.left, L.leftMax)
      let right = current.right === 0 ? 0 : Math.min(lastOpen.current.right, L.rightMax)
      if (left + right > room) {
        right = right === 0 ? 0 : Math.max(Math.min(L.rightMin, right), room - left)
        if (left + right > room) left = left === 0 ? 0 : Math.max(Math.min(L.leftMin, left), room - right)
      }
      return left === current.left && right === current.right ? current : { left, right }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width])

  const other = (side: Side) => sizesRef.current[side === 'left' ? 'right' : 'left']

  const toggle = (side: Side) => {
    const current = sizesRef.current[side]
    if (current > 0) apply(side, 0)
    else apply(side, clamp(lastOpen.current[side], minFor(side), Math.max(minFor(side), maxFor(side, other(side)))))
  }
  const reset = (side: Side) => apply(side, clamp(side === 'left' ? L.leftDefault : L.rightDefault, 0, maxFor(side, other(side))))

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>, side: Side) => {
    if (event.button !== 0 || !enhanced) return
    capturePointer(event)
    drag.current = { side, startX: event.clientX, startSize: sizesRef.current[side], scale: screenScale(frameRef.current), moved: false }
    setDragging(side)
    setKeyboard(false)
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    // clientX is in screen pixels; the pane widths are layout pixels (the stage may be shown scaled).
    const delta = ((event.clientX - d.startX) / d.scale) * (d.side === 'left' ? 1 : -1)
    if (Math.abs(delta) > 2) d.moved = true
    apply(d.side, resolve(d.side, d.startSize + delta, other(d.side)))
  }
  const onPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    releasePointer(event)
    drag.current = null
    setDragging(null)
    // A click on a collapsed separator (without dragging) brings the panel back.
    if (!d.moved && d.startSize === 0) toggle(d.side)
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>, side: Side) => {
    setKeyboard(true)
    const current = sizesRef.current[side]
    const grow = side === 'left' ? 'ArrowRight' : 'ArrowLeft'
    const shrink = side === 'left' ? 'ArrowLeft' : 'ArrowRight'
    let next: number | null = null
    if (event.key === grow && current === 0) {
      event.preventDefault()
      toggle(side)
      return
    }
    if (event.key === grow) next = resolve(side, current + keyStep, other(side))
    else if (event.key === shrink) next = current === 0 ? 0 : resolve(side, current - keyStep, other(side))
    else if (event.key === 'Home') next = side === 'left' ? Math.min(minFor(side), maxFor(side, other(side))) : maxFor(side, other(side))
    else if (event.key === 'End') next = side === 'left' ? maxFor(side, other(side)) : Math.min(minFor(side), maxFor(side, other(side)))
    else if (event.key === 'Enter') {
      event.preventDefault()
      toggle(side)
      return
    }
    if (next === null) return
    event.preventDefault()
    // Keyboard steps never snap shut by accident: stay at the minimum, collapse only with Enter.
    if (next === 0 && current > 0) next = Math.min(minFor(side), maxFor(side, other(side)))
    apply(side, next)
  }

  const instant = dragging !== null || reduced || !enhanced || config.duration === 0
  const widthTransition = instant ? 'none' : `width ${config.duration}ms cubic-bezier(0.22, 1, 0.36, 1)`
  const names: Record<Side, string> = { left: 'Explorer', right: 'Preview' }
  const resizeLabels: Record<Side, string> = { left: 'Resize explorer', right: 'Resize preview' }
  const panelId: Record<Side, string> = { left: `${base}-left`, right: `${base}-right` }

  const separator = (side: Side) => {
    const current = sizes[side]
    const position = side === 'left' ? current : width - current
    const max = maxFor(side, other(side))
    const min = Math.min(minFor(side), max)
    const pct = (px: number) => Math.round((px / Math.max(1, width)) * 100)
    const active = dragging === side
    const showRing = keyboard && focused === side
    const collapsed = current === 0
    if (!enhanced) {
      return <div data-demo={`sep-${side}`} aria-hidden className="w-px shrink-0 bg-border" />
    }
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={t(resizeLabels[side])}
        aria-controls={panelId[side]}
        aria-valuenow={pct(position)}
        aria-valuemin={pct(side === 'left' ? (collapseBelow > 0 ? 0 : min) : width - max)}
        aria-valuemax={pct(side === 'left' ? max : collapseBelow > 0 ? width : width - min)}
        aria-valuetext={collapsed ? t('{pane} collapsed', { pane: t(names[side]) }) : t('{pane} {size} pixels wide', { pane: t(names[side]), size: Math.round(current) })}
        tabIndex={compact ? -1 : 0}
        data-demo={`sep-${side}`}
        data-state={active ? 'dragging' : hot === side ? 'hot' : 'idle'}
        onPointerEnter={() => setHot(side)}
        onPointerLeave={() => setHot((value) => (value === side ? null : value))}
        onPointerDown={(event) => onPointerDown(event, side)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onDoubleClick={() => reset(side)}
        onKeyDown={(event) => onKeyDown(event, side)}
        onFocus={(event) => {
          setFocused(side)
          if (showsFocus(event.currentTarget)) setKeyboard(true)
        }}
        onBlur={() => setFocused((value) => (value === side ? null : value))}
        className="group relative z-10 flex shrink-0 touch-none cursor-col-resize items-stretch justify-center outline-none select-none"
        style={{ width: SEPARATOR }}
      >
        <span
          className={cn(
            'rounded-full transition-[width,background-color] duration-150',
            active || hot === side || showRing ? 'w-[3px] bg-accent-blue' : 'w-px bg-border',
            showRing && 'ring-2 ring-focus ring-offset-1 ring-offset-card',
          )}
        />
        {collapsed ? (
          <span className={cn('pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-xs', side === 'left' ? 'left-0.5' : 'right-0.5', compact ? 'size-3.5' : 'size-5')}>
            <ChevronRightIcon className={cn(compact ? 'size-2.5' : 'size-3', side === 'right' && 'rotate-180')} aria-hidden />
          </span>
        ) : null}
        {config.showSizes && (active || showRing) ? (
          <span className={cn('pointer-events-none absolute top-10 z-20 rounded-md bg-foreground px-1.5 py-0.5 text-[10.5px] font-semibold whitespace-nowrap text-background tabular-nums', collapsed ? (side === 'left' ? 'left-0.5' : 'right-0.5') : 'left-1/2 -translate-x-1/2')} data-demo="size-badge">
            {collapsed ? t('Collapsed') : `${Math.round(current)} px`}
          </span>
        ) : null}
      </div>
    )
  }

  const fixedRoom = Math.max(0, width - 2 - L.editorMin)
  const fixedScale = Math.min(1, fixedRoom / (L.leftDefault + L.rightDefault))
  const fixed = !enhanced ? { left: Math.round(L.leftDefault * fixedScale), right: Math.round(L.rightDefault * fixedScale) } : sizes
  const panelClasses = 'relative min-w-0 shrink-0 overflow-hidden bg-card'

  return (
    <div className="relative flex size-full flex-col items-center justify-center gap-2 overflow-hidden px-4">
      <div
        ref={frameRef}
        data-demo="frame"
        className={cn('flex w-full overflow-hidden border border-border bg-card shadow-md', compact ? 'h-[128px] max-w-[290px] rounded-lg' : 'h-[330px] max-w-[880px] rounded-xl')}
      >
        <section id={panelId.left} aria-label={t('File explorer')} data-demo="panel-left" inert={fixed.left === 0} className={cn(panelClasses, 'border-r-0')} style={{ width: fixed.left, transition: widthTransition }}>
          <div className="h-full" style={{ minWidth: compact ? 50 : 140 }}>
            <div className={cn('flex items-center text-muted-foreground', compact ? 'h-5 px-2 text-[8px]' : 'h-9 px-3 text-[11px]')}>
              <span className="font-semibold tracking-[0.06em] uppercase">{t('Explorer')}</span>
            </div>
            <div className={cn('flex items-center gap-1.5 font-medium text-foreground', compact ? 'mx-1 h-4 px-1 text-[9px]' : 'mx-2.5 h-7 px-1.5 text-[12.5px]')}>
              <FolderOpenIcon className={compact ? 'size-2.5' : 'size-3.5'} aria-hidden />
              {'src'}
            </div>
            <ul className={cn('m-0 list-none p-0', compact ? 'mx-1' : 'mx-2.5')}>
              {(compact ? FILES.slice(0, 3) : FILES).map((file) => (
                <li key={file.name}>
                  <button
                    type="button"
                    tabIndex={compact ? -1 : 0}
                    className={cn(
                      'flex w-full items-center gap-1.5 rounded-md text-left whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-focus',
                      compact ? 'h-4 pl-3 text-[9px]' : 'h-7 pl-5 text-[12.5px]',
                      file.active ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    <file.icon className={cn('shrink-0', compact ? 'size-2.5' : 'size-3.5')} aria-hidden />
                    {file.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {separator('left')}

        <section data-demo="panel-editor" aria-label={t('Editor')} className="relative min-w-0 flex-1 overflow-hidden bg-card">
          <div className={cn('flex items-center border-b border-border text-muted-foreground', compact ? 'h-5 px-2 text-[8.5px]' : 'h-9 px-3 text-[12px]')}>
            <span className={cn('rounded-md bg-muted px-2 py-0.5 font-medium text-foreground', compact && 'px-1 text-[8.5px]')}>{'Greeting.tsx'}</span>
          </div>
          <pre className={cn('m-0 overflow-hidden font-mono text-foreground', compact ? 'p-1.5 text-[8px] leading-[12px]' : 'p-3 text-[12.5px] leading-6')}>
            {(compact ? CODE.slice(0, 5) : CODE).map((line, index) => (
              <div key={index} className="overflow-hidden text-ellipsis whitespace-pre">
                <span className={cn('inline-block shrink-0 text-right align-top text-muted-foreground select-none', compact ? 'mr-1.5 w-2' : 'mr-4 w-4')}>{index + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </pre>
          {!compact ? (
            <div className="absolute inset-x-0 bottom-0 flex h-7 items-center justify-between gap-3 border-t border-border bg-card px-3 text-[11px] @max-[639px]/demo:px-2 text-muted-foreground tabular-nums">
              <span className="truncate @max-[599px]/demo:hidden">{'TypeScript React'}</span>
              <span data-demo="readout" className="shrink-0 whitespace-nowrap @max-[639px]/demo:text-[10px]">
                {t('Explorer {left} px · Preview {right} px', { left: Math.round(fixed.left), right: Math.round(fixed.right) })}
              </span>
            </div>
          ) : null}
        </section>

        {separator('right')}

        <section id={panelId.right} aria-label={t('Preview')} data-demo="panel-right" inert={fixed.right === 0} className={panelClasses} style={{ width: fixed.right, transition: widthTransition }}>
          <div className="h-full" style={{ minWidth: compact ? 60 : L === LIMITS.narrow ? 100 : 180 }}>
            <div className={cn('flex items-center gap-1.5 border-b border-border text-muted-foreground', compact ? 'h-5 px-1.5 text-[8px]' : 'h-9 px-3 text-[11.5px]')}>
              <GlobeIcon className={compact ? 'size-2.5' : 'size-3.5'} aria-hidden />
              <span className="truncate rounded-full bg-muted px-2 py-0.5">{'localhost:5173'}</span>
            </div>
            <div className={compact ? 'p-2' : 'p-5'}>
              <div className={cn('rounded-lg border border-border bg-background', compact ? 'p-1.5' : 'p-4')}>
                <div className={cn('font-semibold whitespace-nowrap text-foreground', compact ? 'text-[9px]' : 'text-[16px]')}>{'Hello, Aria'}</div>
                <div className={cn('text-muted-foreground', compact ? 'mt-0.5 text-[7.5px]' : 'mt-1 text-[12px]')}>{t('Welcome back to Aurora.')}</div>
              </div>
            </div>
          </div>
        </section>
      </div>
      {!compact ? (
        <p className="text-center text-xs text-muted-foreground">
          {enhanced
            ? t('Drag a separator, focus it and use the arrow keys, press Enter to collapse or restore, double-click to reset.')
            : t('Fixed columns: nothing can be resized, so content that needs more room is simply clipped.')}
        </p>
      ) : null}
    </div>
  )
}

const LEFT = '[data-demo="sep-left"]'
const RIGHT = '[data-demo="sep-right"]'

export const script: ScriptFactory<ResizablePanelsConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const snaps = config.collapseBelow > 0
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.9] }),
      b.moveTo(LEFT, { duration: 600 }),
      ...b.press(),
      b.dragBy(26, 0, { duration: 600 }),
      b.dragBy(-70, 0, { duration: 700 }),
      b.release({ click: false }),
      b.wait(500),
      b.moveTo(RIGHT, { duration: 500 }),
      ...b.press(),
      b.dragBy(-40, 0, { duration: 600 }),
      b.release({ click: false }),
      b.wait(500),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Drag'),
    b.caption(plain ? 'The line between the columns cannot be dragged' : 'Drag the separator to give the editor more or less room'),
    b.pointer('mouse', { at: [0.5, 0.92] }),
    b.moveTo(LEFT, { duration: 900 }),
    ...b.press(),
    b.notice(plain ? 'No handle and nothing that answers: it is only a border' : config.showSizes ? 'The separator highlights while it is held, and a badge shows the size' : 'The separator highlights while it is held', { target: LEFT, placement: 'bottom', hold: 2200 }),
    b.dragBy(80, 0, { duration: 900 }),
    b.dragBy(-110, 0, { duration: 900 }),
    b.release({ click: false }),
    b.wait(400),
    b.moveTo(RIGHT, { duration: 800 }),
    ...b.press(),
    b.dragBy(-90, 0, { duration: 900 }),
    b.release({ click: false }),
    b.wait(500),
    b.mark(snaps ? 'Collapse' : 'Limit'),
    b.caption(plain ? 'Whatever the task needs, every column keeps its width' : snaps ? 'Dragging past the minimum snaps the panel shut' : 'Dragging stops at the minimum width'),
    b.moveTo(LEFT, { duration: 800 }),
    ...b.press(),
    b.dragBy(-80, 0, { duration: 600 }),
    b.dragBy(-200, 0, { duration: 700 }),
    b.notice(plain ? 'The file list cannot make room for the editor' : snaps ? 'Below the collapse threshold the panel closes completely' : 'However far the separator is pulled, the panel keeps its minimum width', { target: '[data-demo="panel-left"]', placement: 'right', hold: 2000 }),
    b.release({ click: false }),
    b.wait(500),
    b.mark('Keyboard'),
    b.caption(plain ? 'From the keyboard there is nothing to reach' : snaps ? 'From the keyboard: Enter restores, arrow keys resize' : 'From the keyboard: Enter collapses, arrow keys resize'),
    b.focus(LEFT),
    b.key('Enter'),
    b.wait(600),
    b.key('ArrowRight'),
    b.wait(200),
    b.key('ArrowRight'),
    ...(plain ? [] : [b.notice('Separators are focusable with role="separator" and live aria-valuenow', { target: LEFT, placement: 'bottom', hold: 2200 })]),
    b.wait(plain ? 500 : 1500),
    b.hidePointer(),
    b.caption(null),
  ]
}
