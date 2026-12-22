import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ArrowUpRightIcon, HeartIcon, Share2Icon } from 'lucide-react'
import { layoutBox, layoutPoint, useReducedMotionAlternative, useSprings } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { CustomCursorConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Kind = 'default' | 'link' | 'media' | 'magnetic'

/** Target geometry of the cursor for a context. Pure, so it can be reasoned about and tested. */
export function cursorGeometry(
  kind: Kind,
  pointer: { x: number; y: number },
  element: { x: number; y: number; w: number; h: number } | null,
  config: Pick<CustomCursorConfig, 'cursorSize' | 'hoverScale' | 'magneticStrength'>,
  pressed: boolean,
  compact: boolean,
) {
  const press = pressed ? 0.8 : 1
  if (kind === 'link') return { x: pointer.x, y: pointer.y, w: config.cursorSize * config.hoverScale * press, h: config.cursorSize * config.hoverScale * press }
  if (kind === 'media') {
    const d = (compact ? 56 : 84) * (pressed ? 0.88 : 1)
    return { x: pointer.x, y: pointer.y, w: d, h: d }
  }
  if (kind === 'magnetic' && element) {
    const cx = element.x + element.w / 2
    const cy = element.y + element.h / 2
    const s = config.magneticStrength
    const pad = pressed ? 2 : 10
    return { x: pointer.x + (cx - pointer.x) * s, y: pointer.y + (cy - pointer.y) * s, w: element.w + pad, h: element.h + pad }
  }
  return { x: pointer.x, y: pointer.y, w: config.cursorSize * press, h: config.cursorSize * press }
}

const TILES = [
  { title: 'Harbour Lights', meta: 'Photography · 2025', art: 'linear-gradient(135deg, var(--chart-4), var(--chart-3))' },
  { title: 'Paper Cities', meta: 'Illustration · 2026', art: 'linear-gradient(135deg, var(--chart-5), var(--chart-1))' },
]

export default function CustomCursorDemo({ config, variant, size }: DemoProps<CustomCursorConfig>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const hit = useRef<{ kind: Kind; element: HTMLElement | null }>({ kind: 'default', element: null })
  const pressed = useRef(false)
  const visibleRef = useRef(false)
  const [ctx, setCtx] = useState<{ kind: Kind; label: string }>({ kind: 'default', label: '' })
  const [visible, setVisible] = useState(false)
  const reduced = useReducedMotionAlternative()
  const enabled = variant === 'enhanced'
  const compact = size === 'card'

  const geometry = useRef({ x: 0, y: 0, w: config.cursorSize, h: config.cursorSize })
  const render = () => {
    const ring = ringRef.current
    if (!ring) return
    const g = geometry.current
    ring.style.width = `${g.w}px`
    ring.style.height = `${g.h}px`
    ring.style.transform = `translate3d(${g.x - g.w / 2}px, ${g.y - g.h / 2}px, 0)`
  }
  const position = useSprings({ x: 0, y: 0 }, { stiffness: reduced ? 1400 : config.stiffness, damping: reduced ? 100 : config.damping, mass: 1 }, ({ x, y }) => {
    geometry.current.x = x
    geometry.current.y = y
    render()
  })
  const shape = useSprings({ w: config.cursorSize, h: config.cursorSize }, { stiffness: reduced ? 1400 : 420, damping: reduced ? 100 : 34, mass: 1 }, ({ w, h }) => {
    geometry.current.w = w
    geometry.current.h = h
    render()
  })

  const retarget = (jump = false) => {
    const root = rootRef.current
    if (!root) return
    let element: { x: number; y: number; w: number; h: number } | null = null
    if (hit.current.element) {
      const box = layoutBox(hit.current.element, root)
      element = { x: box.left, y: box.top, w: box.width, h: box.height }
    }
    const g = cursorGeometry(hit.current.kind, pointer.current, element, config, pressed.current, compact)
    if (jump) {
      position.jump({ x: g.x, y: g.y })
      shape.jump({ w: g.w, h: g.h })
    } else {
      position.set({ x: g.x, y: g.y })
      shape.set({ w: g.w, h: g.h })
    }
  }

  const track = (event: ReactPointerEvent<HTMLDivElement>) => {
    const root = rootRef.current
    if (!root || !enabled) return
    pointer.current = layoutPoint(event, root)
    if (dotRef.current) dotRef.current.style.transform = `translate3d(${pointer.current.x - 2.5}px, ${pointer.current.y - 2.5}px, 0)`
    let target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-cursor]') : null
    if (target?.dataset.cursor !== 'magnetic' && config.magneticStrength > 0) {
      // Magnetic targets attract the cursor from a short distance, not only when it is directly over them.
      for (const candidate of Array.from(root.querySelectorAll<HTMLElement>('[data-cursor="magnetic"]'))) {
        const box = layoutBox(candidate, root)
        if (Math.hypot(pointer.current.x - (box.left + box.width / 2), pointer.current.y - (box.top + box.height / 2)) < box.width / 2 + 26) {
          target = candidate
          break
        }
      }
    }
    const kind = (target?.dataset.cursor as Kind | undefined) ?? 'default'
    const label = target?.dataset.cursorLabel ?? ''
    hit.current = { kind, element: target }
    setCtx((previous) => (previous.kind === kind && previous.label === label ? previous : { kind, label }))
    const first = !visibleRef.current
    if (first) {
      visibleRef.current = true
      setVisible(true)
    }
    retarget(first)
  }

  const leave = () => {
    visibleRef.current = false
    pressed.current = false
    hit.current = { kind: 'default', element: null }
    setVisible(false)
    setCtx({ kind: 'default', label: '' })
  }

  // Keep the cursor in sync when the configuration changes while the pointer is inside.
  useEffect(() => {
    if (visibleRef.current) retarget()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.cursorSize, config.hoverScale, config.magneticStrength, compact])

  const labelShown = config.showLabels && ctx.kind === 'media'
  const tileClass = (extra?: string) => cn('relative overflow-hidden rounded-xl text-white', extra)

  return (
    <div
      ref={rootRef}
      data-demo="surface"
      className={cn('relative flex size-full items-center justify-center overflow-hidden', enabled && 'cursor-none [&_*]:cursor-none')}
      onPointerEnter={track}
      onPointerMove={track}
      onPointerLeave={leave}
      onPointerDown={() => {
        pressed.current = true
        if (enabled) retarget()
      }}
      onPointerUp={() => {
        pressed.current = false
        if (enabled) retarget()
      }}
    >
      <div className={cn('flex w-full flex-col rounded-2xl bg-card text-card-foreground shadow-sm ring-card', compact ? 'max-w-[270px] gap-2 p-2.5' : 'max-w-[680px] gap-4 p-5')}>
        <div className="flex items-center justify-between">
          <span className={cn('font-semibold tracking-tight', compact ? 'text-xs' : 'text-[15px]')}>{'Studio Nord'}</span>
          {!compact ? (
            <nav className="flex items-center gap-5 text-[13px] text-muted-foreground">
              {['Work', 'About', 'Contact'].map((item) => (
                <a key={item} href="#" data-cursor="link" data-demo={`nav-${item.toLowerCase()}`} className="cursor-pointer hover:text-foreground" onClick={(event) => event.preventDefault()}>
                  {t(item)}
                </a>
              ))}
            </nav>
          ) : (
            <a href="#" data-cursor="link" data-demo="nav-work" className="cursor-pointer text-[10px] text-muted-foreground" onClick={(event) => event.preventDefault()}>
              {t('Work')}
            </a>
          )}
        </div>

        <div className={cn('grid', compact ? 'grid-cols-1' : 'grid-cols-[1.7fr_1fr] gap-3')}>
          <div
            data-cursor="media"
            data-cursor-label="Play"
            data-demo="media-main"
            className={tileClass(cn('cursor-pointer', compact ? 'h-[72px]' : 'h-[250px]'))}
            style={{ background: 'linear-gradient(140deg, var(--chart-1), var(--chart-3) 70%, var(--chart-4))' }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,rgb(255_255_255/0.35),transparent_55%)]" />
            <div className={cn('absolute bottom-0 left-0 bg-gradient-to-t from-black/70 via-black/50 to-transparent', compact ? 'w-full p-2 pt-5' : 'w-full p-4 pt-12')}>
              <div className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-lg')}>{'Aurora'}</div>
              <div className={cn(compact ? 'text-[9px]' : 'text-xs')}>{t('Short film · 12 min')}</div>
            </div>
          </div>
          {!compact ? (
            <div className="grid grid-rows-2 gap-3">
              {TILES.map((tile, index) => (
                <div key={tile.title} data-cursor="media" data-cursor-label="View" data-demo={`media-${index + 1}`} className={tileClass('cursor-pointer')} style={{ background: tile.art }}>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_15%,rgb(255_255_255/0.3),transparent_55%)]" />
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 via-black/50 to-transparent p-3 pt-10">
                    <div className="text-sm font-semibold">{tile.title}</div>
                    <div className="text-[11px]">{t(tile.meta)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between">
          <a href="#" data-cursor="link" data-demo="link-all" className={cn('inline-flex cursor-pointer items-center gap-1 font-medium', compact ? 'text-[10px]' : 'text-[13px]')} onClick={(event) => event.preventDefault()}>
            {t('View all projects')} <ArrowUpRightIcon className={compact ? 'size-3' : 'size-3.5'} />
          </a>
          <div className="flex items-center gap-2">
            {[
              { icon: HeartIcon, label: 'Like' },
              { icon: Share2Icon, label: 'Share' },
            ].map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-label={t(item.label)}
                data-cursor="magnetic"
                data-demo={`icon-${index + 1}`}
                className={cn('grid cursor-pointer place-items-center rounded-full border border-border bg-background text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'size-6' : 'size-10')}
              >
                <item.icon className={compact ? 'size-3' : 'size-4'} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {enabled ? (
        <>
          <div
            ref={ringRef}
            data-demo="cursor"
            data-kind={ctx.kind}
            aria-hidden
            className={cn(
              'pointer-events-none absolute top-0 left-0 z-30 flex items-center justify-center border-[1.5px] text-[11px] font-semibold transition-[opacity,background-color,border-color,border-radius,color] duration-200',
              visible ? 'opacity-100' : 'opacity-0',
              ctx.kind === 'default' && 'rounded-full border-foreground/70 bg-foreground/5',
              ctx.kind === 'link' && 'rounded-full border-accent-blue bg-accent-blue/15',
              ctx.kind === 'media' && 'rounded-full border-foreground bg-foreground text-background',
              ctx.kind === 'magnetic' && 'rounded-full border-accent-blue bg-accent-blue/10',
            )}
            style={{ width: config.cursorSize, height: config.cursorSize, willChange: 'transform' }}
          >
            <span className={cn('transition-opacity duration-150', labelShown ? 'opacity-100' : 'opacity-0', compact && 'text-[9px]')}>{t(ctx.label)}</span>
          </div>
          <div
            ref={dotRef}
            aria-hidden
            className={cn('pointer-events-none absolute top-0 left-0 z-30 size-[5px] rounded-full bg-foreground transition-opacity duration-150', visible && (ctx.kind === 'default' || ctx.kind === 'link') ? 'opacity-100' : 'opacity-0')}
          />
        </>
      ) : null}
    </div>
  )
}

export const script: ScriptFactory<CustomCursorConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.92] }),
      b.moveTo('[data-demo="nav-work"]', { duration: 700 }),
      b.wait(300),
      b.moveTo('[data-demo="media-main"]', { duration: 650 }),
      b.wait(450),
      b.moveTo('[data-demo="link-all"]', { duration: 650 }),
      b.wait(250),
      b.moveTo({ selector: '[data-demo="icon-1"]', offset: [8, 8] }, { duration: 600 }),
      b.wait(450),
    ]
  }
  return [
    b.mark('Follow'),
    b.caption(plain ? 'The system cursor moves without any delay' : 'The custom cursor follows the pointer with a spring lag'),
    b.pointer('mouse', { at: [0.92, 0.9] }),
    b.moveTo({ at: [0.6, 0.12] }, { duration: 900 }),
    b.notice(plain ? 'Precise and familiar, and the same everywhere' : 'The ring trails the real pointer position', { target: '[data-demo="cursor"]', placement: 'bottom', hold: 1900 }),
    b.mark('Link'),
    b.caption(plain ? 'Over a link the cursor says nothing about where it leads' : config.hoverScale > 1 ? 'Over a link the cursor grows' : 'Over a link the cursor keeps its size'),
    b.moveTo('[data-demo="nav-work"]', { duration: 800 }),
    b.wait(900),
    b.mark('Media'),
    b.caption(plain ? 'Over media nothing says what a click will do' : config.showLabels ? 'Over media it becomes a labelled button' : 'Over media it grows into a button'),
    b.moveTo({ selector: '[data-demo="media-main"]', anchor: [0.45, 0.45] }, { duration: 1000 }),
    b.notice(plain ? 'Play, enlarge, open? The cursor does not tell' : config.showLabels ? 'The label tells the user what a click will do' : 'Without a label, only the shape hints at what a click will do', { target: '[data-demo="cursor"]', placement: 'top', hold: 2000 }),
    b.wait(600),
    ...b.press(),
    b.wait(350),
    b.release({ click: false }),
    b.wait(300),
    b.moveTo({ selector: '[data-demo="media-2"]', anchor: [0.5, 0.4] }, { duration: 800 }),
    b.wait(600),
    b.mark('Magnetic'),
    b.caption(plain ? 'An icon button has to be hit exactly' : config.magneticStrength > 0 ? 'Near an icon button the cursor snaps onto it' : 'Over an icon button the cursor takes its shape'),
    b.moveTo({ selector: '[data-demo="icon-1"]', offset: [10, -8] }, { duration: 1000 }),
    b.notice(plain ? 'No pull towards the control and no change of shape' : config.magneticStrength > 0 ? 'The cursor adopts the shape of the control and is pulled towards its centre' : 'Without the pull it stays under the pointer', { target: '[data-demo="icon-1"]', placement: 'top', hold: 2300 }),
    b.wait(1000),
    b.moveTo({ selector: '[data-demo="icon-2"]', offset: [-6, 6] }, { duration: 700 }),
    ...b.click(),
    b.wait(400),
    b.mark('Leave'),
    b.moveTo({ at: [0.1, 0.95] }, { duration: 800 }),
    b.caption(null),
    b.wait(500),
  ]
}
