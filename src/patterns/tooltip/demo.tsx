import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { BoldIcon, CodeIcon, ItalicIcon, Link2Icon, ListIcon, UnderlineIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { layoutBox, layoutPoint, showsFocus, useDemoClock, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn, MOD } from '@/lib/utils'
import type { TooltipConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Tool = { id: string; label: string; shortcut: string[]; icon: LucideIcon }

const TOOLS: Tool[] = [
  { id: 'bold', label: 'Bold', shortcut: [MOD, 'B'], icon: BoldIcon },
  { id: 'italic', label: 'Italic', shortcut: [MOD, 'I'], icon: ItalicIcon },
  { id: 'underline', label: 'Underline', shortcut: [MOD, 'U'], icon: UnderlineIcon },
  { id: 'link', label: 'Insert link', shortcut: [MOD, 'K'], icon: Link2Icon },
  { id: 'list', label: 'Bulleted list', shortcut: [MOD, '⇧', '8'], icon: ListIcon },
  { id: 'code', label: 'Code', shortcut: [MOD, 'E'], icon: CodeIcon },
]

const NATIVE_DELAY = 1000 // illustrative: browsers choose their own delay for the title attribute
const RING = 'outline-2 outline-offset-2 outline-solid outline-focus'

type Pos = { x: number; y: number; side: 'top' | 'bottom' }

export default function TooltipDemo({ config, variant, size }: DemoProps<TooltipConfig>) {
  const baseline = variant === 'baseline'
  const compact = size === 'card'
  const uid = useId()
  const tipId = `${uid}-tip`
  const clock = useDemoClock()
  const timers = useDemoTimers()
  const reduced = useReducedMotionAlternative()
  const tools = compact ? TOOLS.slice(0, 4) : TOOLS

  const rootRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const openCancel = useRef<(() => void) | null>(null)
  const closeCancel = useRef<(() => void) | null>(null)
  const lastClose = useRef(-Infinity)
  const tipNow = useRef<string | null>(null)
  const suppressed = useRef<string | null>(null)
  const pointerAt = useRef({ x: 0, y: 0 })
  const glide = useRef(false)
  const kbdRef = useRef(false)

  const [tip, setTip] = useState<string | null>(null)
  const [pos, setPos] = useState<Pos>({ x: 0, y: 0, side: config.side })
  const [pressed, setPressed] = useState<Record<string, boolean>>({ bold: true })
  const [hover, setHover] = useState<string | null>(null)
  const [rove, setRove] = useState(0)
  const [kbd, setKbd] = useState(false)
  const [focusId, setFocusId] = useState<string | null>(null)

  const ring = (id: string) => (kbd && focusId === id ? RING : '')

  const cancelOpen = () => {
    openCancel.current?.()
    openCancel.current = null
  }
  const cancelClose = () => {
    closeCancel.current?.()
    closeCancel.current = null
  }
  const show = (id: string) => {
    cancelOpen()
    cancelClose()
    if (suppressed.current === id) return
    glide.current = tipNow.current !== null && tipNow.current !== id
    tipNow.current = id
    setTip(id)
  }
  const hide = () => {
    cancelOpen()
    cancelClose()
    if (tipNow.current !== null) lastClose.current = clock.time
    tipNow.current = null
    setTip(null)
  }
  const scheduleClose = () => {
    cancelClose()
    closeCancel.current = timers.after(config.closeDelay, hide)
  }

  /* ——— enhanced handlers ——— */
  const onEnter = (id: string, event: ReactPointerEvent) => {
    setHover(id)
    pointerAt.current = { x: event.clientX, y: event.clientY }
    cancelClose()
    if (baseline) {
      cancelOpen()
      openCancel.current = timers.after(NATIVE_DELAY, () => {
        const root = rootRef.current
        const p = root ? layoutPoint({ clientX: pointerAt.current.x, clientY: pointerAt.current.y }, root) : pointerAt.current
        setPos({ x: p.x + 10, y: p.y + 20, side: 'bottom' })
        tipNow.current = id
        setTip(id)
      })
      return
    }
    if (suppressed.current === id) return
    if (tipNow.current !== null) show(id)
    else if (config.skipDelay > 0 && clock.time - lastClose.current < config.skipDelay) show(id)
    else {
      cancelOpen()
      openCancel.current = timers.after(config.openDelay, () => show(id))
    }
  }
  const onLeave = (id: string) => {
    setHover((current) => (current === id ? null : current))
    if (suppressed.current === id) suppressed.current = null
    cancelOpen()
    if (baseline) {
      tipNow.current = null
      setTip(null)
    } else if (tipNow.current !== null) scheduleClose()
  }
  const onFocus = (id: string, element: HTMLElement) => {
    setFocusId(id)
    // Tab from outside the toolbar arrives without a key press inside it: ask the engine what shows focus.
    const keyboardFocus = kbdRef.current || showsFocus(element)
    if (keyboardFocus) {
      kbdRef.current = true
      setKbd(true)
    }
    if (!baseline && keyboardFocus) show(id)
  }
  const onBlur = (id: string) => {
    setFocusId((current) => (current === id ? null : current))
    if (suppressed.current === id) suppressed.current = null
    if (!baseline && tipNow.current === id) hide()
  }

  const toggle = (id: string) => setPressed((current) => ({ ...current, [id]: !current[id] }))

  const onToolbarKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    kbdRef.current = true
    setKbd(true)
    if (event.key === 'Escape' && tipNow.current !== null) {
      suppressed.current = tipNow.current
      hide()
      return
    }
    const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End']
    if (!keys.includes(event.key)) return
    const current = tools.findIndex((tool) => tool.id === (event.target as HTMLElement).dataset.tool)
    if (current === -1) return
    event.preventDefault()
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tools.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tools.length) % tools.length
    setRove(next)
    buttons.current.get(tools[next].id)?.focus({ preventScroll: true })
  }

  // Place the enhanced tooltip once it is rendered; the transform glides between neighbouring buttons.
  useLayoutEffect(() => {
    if (baseline || !tip) return
    const root = rootRef.current
    const button = buttons.current.get(tip)
    const el = tipRef.current
    if (!root || !button || !el) return
    // Layout pixels, like offsetWidth and the translate (the stage may be shown scaled).
    const r = layoutBox(root, root)
    const b = layoutBox(button, root)
    const w = el.offsetWidth
    const h = el.offsetHeight
    let side = config.side
    if (side === 'bottom' && b.bottom + h > r.height - 4 && b.top - h > 4) side = 'top'
    if (side === 'top' && b.top - h < 4 && b.bottom + h < r.height - 4) side = 'bottom'
    const x = Math.min(Math.max(b.left + b.width / 2 - w / 2, 6), r.width - w - 6)
    const y = side === 'bottom' ? b.bottom : b.top - h
    setPos({ x, y, side })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tip])

  // The last tool stays in the box while it fades out, so the box does not empty first.
  const shownTool = useRef<Tool | undefined>(undefined)
  const found = TOOLS.find((tool) => tool.id === tip)
  if (found) shownTool.current = found
  const current = found ?? shownTool.current
  const text = t.rich('<notes>Release notes</notes> for version 2.4 are <status>ready for review</status>.', {
    notes: (children) => (pressed.bold ? <strong className="font-semibold">{children}</strong> : children),
    status: (children) => (
      <span className={cn(pressed.italic && 'italic', pressed.underline && 'underline decoration-1 underline-offset-2', pressed.link && 'text-accent-blue-text underline underline-offset-2', pressed.code && 'rounded bg-muted px-1 font-mono text-[0.92em]')}>
        {children}
      </span>
    ),
  })

  return (
    <div
      ref={rootRef}
      data-demo="editor"
      className="relative size-full overflow-hidden bg-card text-foreground"
      onPointerDownCapture={() => {
        kbdRef.current = false
        setKbd(false)
      }}
      onPointerMove={(event) => {
        pointerAt.current = { x: event.clientX, y: event.clientY }
      }}
    >
      <div className={cn('flex size-full flex-col items-center', compact ? 'pt-5' : 'pt-14')}>
        <p className={cn('mb-3 font-semibold tracking-[0.06em] text-muted-foreground uppercase', compact ? 'mb-2 text-[9.5px]' : 'text-[11px]')}>{t('Release notes · Draft')}</p>
        <div
          role="toolbar"
          aria-label={t('Text formatting')}
          data-demo="toolbar"
          onKeyDown={onToolbarKeyDown}
          className={cn('flex items-center rounded-xl border border-border bg-card shadow-sm', compact ? 'gap-0.5 p-1' : 'gap-1 p-1.5')}
        >
          {tools.map((tool, index) => {
            const Icon = tool.icon
            const on = !!pressed[tool.id]
            const showing = tip === tool.id
            return (
              <button
                key={tool.id}
                ref={(element) => {
                  if (element) buttons.current.set(tool.id, element)
                  else buttons.current.delete(tool.id)
                }}
                type="button"
                data-demo={`tool-${tool.id}`}
                data-tool={tool.id}
                aria-label={t(tool.label)}
                aria-pressed={on}
                aria-describedby={showing && !baseline ? tipId : undefined}
                tabIndex={rove === index ? 0 : -1}
                onPointerEnter={(event) => onEnter(tool.id, event)}
                onPointerLeave={() => onLeave(tool.id)}
                onPointerDown={() => {
                  if (baseline) {
                    cancelOpen()
                    tipNow.current = null
                    setTip(null)
                  } else hide()
                }}
                onClick={() => toggle(tool.id)}
                onFocus={(event) => {
                  setRove(index)
                  onFocus(tool.id, event.currentTarget)
                }}
                onBlur={() => onBlur(tool.id)}
                className={cn(
                  'flex items-center justify-center rounded-lg outline-none transition-colors duration-100',
                  compact ? 'size-7' : 'size-9',
                  on ? 'bg-chip-on text-accent-blue-text' : hover === tool.id ? 'bg-muted text-foreground' : 'text-muted-foreground',
                  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-focus',
                  ring(tool.id),
                )}
              >
                <Icon className={compact ? 'size-3.5' : 'size-[18px]'} aria-hidden />
              </button>
            )
          })}
        </div>
        <p className={cn('text-center text-pretty', compact ? 'mt-14 max-w-[240px] text-[11px] leading-snug' : 'mt-24 max-w-[420px] text-[17px] leading-relaxed')}>{text}</p>
      </div>

      {!baseline ? (
        <div
          ref={tipRef}
          id={tipId}
          role="tooltip"
          data-demo="tooltip"
          data-state={tip ? 'open' : 'closed'}
          data-side={pos.side}
          onPointerEnter={cancelClose}
          onPointerLeave={() => {
            if (tipNow.current !== null) scheduleClose()
          }}
          className="absolute top-0 left-0 z-30 w-max"
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
            opacity: tip ? 1 : 0,
            visibility: tip ? 'visible' : 'hidden',
            pointerEvents: tip ? 'auto' : 'none',
            transition: `opacity ${reduced ? 100 : 120}ms linear, transform ${glide.current && !reduced ? 130 : 0}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${tip ? 0 : 120}ms`,
          }}
        >
          {/* Transparent padding bridges the gap so the pointer can travel from the button onto the tooltip. */}
          <div className={pos.side === 'bottom' ? 'pt-2' : 'pb-2'}>
            <div className={cn('flex items-center gap-2 rounded-lg bg-foreground text-background shadow-popover', compact ? 'px-2 py-1 text-[10.5px]' : 'px-2.5 py-1.5 text-[12.5px]')}>
              <span className="font-medium whitespace-nowrap">{current ? t(current.label) : null}</span>
              <span className="flex items-center gap-0.5 whitespace-nowrap opacity-75" aria-hidden>
                {current?.shortcut.map((key) => (
                  <kbd key={key} className="rounded bg-background/20 px-1 text-[10.5px] leading-4 font-medium">
                    {key}
                  </kbd>
                ))}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div
          ref={tipRef}
          data-demo="tooltip"
          data-state={tip ? 'open' : 'closed'}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-30 border border-border bg-popover px-1.5 py-0.5 whitespace-nowrap text-popover-foreground shadow-xs"
          style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`, visibility: tip ? 'visible' : 'hidden', fontSize: compact ? 10.5 : 12, fontFamily: 'system-ui, sans-serif' }}
        >
          {current ? t(current.label) : null}
        </div>
      )}
    </div>
  )
}

const TOOL = (id: string) => `[data-demo="tool-${id}"]`
const TIP = '[data-demo="tooltip"]'

export const script: ScriptFactory<TooltipConfig> = (b, { size, variant, config }) => {
  const wait = config.openDelay + 350
  if (size === 'card') {
    const nativeWait = variant === 'baseline' ? 1250 : wait
    return [
      b.pointer('mouse', { at: [0.5, 0.85] }),
      b.moveTo(TOOL('bold'), { duration: 600 }),
      b.wait(nativeWait),
      b.moveTo(TOOL('italic'), { duration: 330 }),
      b.wait(variant === 'baseline' ? 1250 : 650),
      b.moveTo({ at: [0.5, 0.9] }, { duration: 450 }),
      b.wait(400),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Hover'),
      b.caption('A title attribute: a long wait, then a plain box'),
      b.pointer('mouse', { at: [0.5, 0.8] }),
      b.moveTo(TOOL('bold'), { duration: 800 }),
      b.wait(1250),
      b.notice('It appears only after about a second (the delay is browser-defined)', { target: TIP, placement: 'right', hold: 1800 }),
      b.mark('Neighbour'),
      b.caption('Moving to the next button starts the wait all over again'),
      b.moveTo(TOOL('italic'), { duration: 350 }),
      b.wait(500),
      b.moveTo(TOOL('link'), { duration: 350 }),
      b.wait(1250),
      b.mark('Keyboard'),
      b.caption('Keyboard focus shows nothing at all'),
      b.moveTo({ at: [0.5, 0.85] }, { duration: 500 }),
      b.tab({ to: TOOL('bold') }),
      b.wait(1400),
      b.notice('Focused, but no tooltip: keyboard users never see the hint', { target: TOOL('bold'), placement: 'bottom', hold: 1800 }),
      b.wait(1400),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Delay'),
    b.caption(config.openDelay > 0 ? 'The first tooltip waits for the open delay' : 'Without an open delay, the tooltip appears at once'),
    b.pointer('mouse', { at: [0.5, 0.8] }),
    b.moveTo(TOOL('bold'), { duration: 800 }),
    b.wait(wait),
    b.notice(config.openDelay > 0 ? 'After the delay the label and shortcut appear' : 'The tooltip names the tool and its shortcut', { target: TIP, placement: 'bottom', hold: 1700 }),
    b.mark('Skip delay'),
    b.caption(config.openDelay > 0 && config.skipDelay <= 0 ? 'Without a skip-delay window, every neighbour waits for the delay again' : 'Moving to a neighbour shows its tooltip immediately'),
    b.moveTo(TOOL('italic'), { duration: 400 }),
    b.wait(450),
    b.moveTo(TOOL('link'), { duration: 400 }),
    b.wait(450),
    b.mark('Hoverable'),
    b.caption('The pointer can move onto the tooltip without it closing'),
    b.moveTo(TIP, { duration: 500 }),
    b.wait(800),
    b.notice('The tooltip stays open while the pointer is on it', { target: TIP, placement: 'bottom', hold: 1500 }),
    b.moveTo({ at: [0.8, 0.85] }, { duration: 600 }),
    b.wait(600),
    b.mark('Keyboard'),
    b.caption('Keyboard focus shows the tooltip too; Escape dismisses it'),
    b.tab({ to: TOOL('bold') }),
    b.wait(500),
    b.key('ArrowRight'),
    b.wait(600),
    b.key('Escape'),
    b.notice('Escape hides the tooltip without moving focus', { target: TOOL('italic'), placement: 'top', hold: 1600 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}
