import { useRef, useState } from 'react'
import { CheckIcon, CopyIcon, MenuIcon, MoonIcon, PauseIcon, PlayIcon, SunIcon, XIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { IconCrossfadeConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type SwapProps = { a: LucideIcon; b: LucideIcon; on: boolean; config: IconCrossfadeConfig; enhanced: boolean; size: number }

/** Two stacked icons; the hidden one sits in a blurred, scaled and rotated pose and the swap is a pure CSS transition. */
function IconSwap({ a: A, b: B, on, config, enhanced, size }: SwapProps) {
  const reduced = useReducedMotionAlternative()
  const instant = !enhanced
  const plain = reduced // reduced motion: a short opacity-only fade
  const blur = instant || plain ? 0 : config.blur
  const scale = instant || plain ? 1 : config.scale
  const rotation = instant || plain ? 0 : config.rotation
  const duration = instant ? 0 : plain ? Math.min(config.duration, 150) : config.duration
  const transition = `opacity ${duration}ms ${config.easing}, filter ${duration}ms ${config.easing}, transform ${duration}ms ${config.easing}`
  const pose = (visible: boolean, sign: 1 | -1) => ({
    opacity: visible ? 1 : 0,
    filter: `blur(${visible ? 0 : blur}px)`,
    transform: visible ? 'scale(1) rotate(0deg)' : `scale(${scale}) rotate(${sign * rotation}deg)`,
    transition,
  })
  return (
    <span className="relative block" style={{ width: size, height: size }} aria-hidden>
      <A className="absolute inset-0 size-full" style={pose(!on, -1)} />
      <B className="absolute inset-0 size-full" style={pose(on, 1)} />
    </span>
  )
}

type TileProps = {
  demo: string
  title: string
  detail: string
  a: LucideIcon
  b: LucideIcon
  label: string
  context: React.ReactNode
  on: boolean
  onToggle: () => void
  config: IconCrossfadeConfig
  enhanced: boolean
  compact: boolean
  dark?: boolean
  /** A polite message for a momentary action whose result is only an icon (Copied). */
  status?: string
}

function Tile({ demo, title, detail, a, b, label, context, on, onToggle, config, enhanced, compact, dark, status }: TileProps) {
  const [pressed, setPressed] = useState(false)
  const button = (
    <button
      type="button"
      data-demo={demo}
      aria-label={label}
      // The name changes with the state (Play / Pause), so the button is not also a toggle button: "Pause, pressed" would say the opposite.
      className={cn(
        'flex shrink-0 items-center justify-center rounded-xl shadow-xs ring-1 outline-none transition-[background-color,color,transform,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-focus',
        compact ? 'size-11' : 'size-12',
        dark && on ? 'bg-neutral-900 text-white ring-neutral-700' : 'bg-card text-foreground ring-border',
        pressed && 'scale-[0.94]',
      )}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onClick={onToggle}
    >
      <IconSwap a={a} b={b} on={on} config={config} enhanced={enhanced} size={compact ? 20 : 24} />
    </button>
  )
  const live = status === undefined ? null : <span role="status" className="sr-only">{status}</span>
  if (compact) return live ? <>{button}{live}</> : button
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-elevated p-5 shadow-sm ring-1 ring-border">
      <div className="min-w-0">
        <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{title}</div>
        <div className="mt-1 truncate text-sm font-medium">{context}</div>
        <div className="mt-0.5 text-[12.5px] text-muted-foreground">{detail}</div>
      </div>
      {button}
      {live}
    </div>
  )
}

export default function IconCrossfadeDemo({ config, variant, size }: DemoProps<IconCrossfadeConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const timers = useDemoTimers()
  const [playing, setPlaying] = useState(false)
  const [copied, setCopied] = useState(false)
  const [dark, setDark] = useState(false)
  const [open, setOpen] = useState(false)
  const cancelCopy = useRef<(() => void) | null>(null)

  const copy = () => {
    cancelCopy.current?.()
    setCopied(true)
    cancelCopy.current = timers.after(1600, () => setCopied(false))
  }
  const shared = { config, enhanced, compact }

  const tiles = [
    <Tile key="play" demo="icon-play" title={t('Player')} label={playing ? t('Pause') : t('Play')} a={PlayIcon} b={PauseIcon} on={playing} onToggle={() => setPlaying((v) => !v)} context={t('Product Roadmap — Weekly sync')} detail={playing ? t('Playing · 3:42') : t('Paused · 3:42')} {...shared} />,
    <Tile key="copy" demo="icon-copy" title={t('Install')} label={copied ? t('Copied') : t('Copy command')} a={CopyIcon} b={CheckIcon} on={copied} onToggle={copy} status={copied ? t('Copied to clipboard') : ''} context={<code className="font-mono text-[13px]">{'npm install ui-dictionary'}</code>} detail={copied ? t('Copied to clipboard') : t('Click to copy')} {...shared} />,
    <Tile key="theme" demo="icon-theme" title={t('Appearance')} label={dark ? t('Switch to light theme') : t('Switch to dark theme')} a={SunIcon} b={MoonIcon} on={dark} onToggle={() => setDark((v) => !v)} context={dark ? t('Dark') : t('Light')} detail={t('Applies to this preview only')} dark {...shared} />,
    <Tile key="menu" demo="icon-menu" title={t('Navigation')} label={open ? t('Close menu') : t('Open menu')} a={MenuIcon} b={XIcon} on={open} onToggle={() => setOpen((v) => !v)} context={open ? t('Menu is open') : t('Menu is closed')} detail={t('Overview · Activity · Analytics')} {...shared} />,
  ]

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden px-4">
      {compact ? (
        <div className="flex items-center gap-3 rounded-2xl bg-elevated p-3 shadow-sm ring-1 ring-border">{tiles}</div>
      ) : (
        <div className="grid w-full max-w-[700px] grid-cols-2 gap-4">{tiles}</div>
      )}
    </div>
  )
}

export const script: ScriptFactory<IconCrossfadeConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const settle = config.duration + 350
  const P = '[data-demo="icon-play"]'
  const C = '[data-demo="icon-copy"]'
  const T = '[data-demo="icon-theme"]'
  const M = '[data-demo="icon-menu"]'
  const swap =
    config.blur > 0
      ? config.scale < 1 ? 'The outgoing icon fades, blurs and shrinks while the new one grows in' : 'The outgoing icon fades and blurs while the new one comes in'
      : config.scale < 1 ? 'The outgoing icon fades and shrinks while the new one grows in' : 'The outgoing icon fades while the new one comes in'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.95] }),
      ...b.click(P, { moveDuration: 500 }),
      b.wait(settle),
      ...b.click(C, { moveDuration: 350 }),
      b.wait(settle),
      ...b.click(T, { moveDuration: 350 }),
      b.wait(settle),
      ...b.click(M, { moveDuration: 350 }),
      b.wait(settle + 200),
    ]
  }
  return [
    b.mark('Play and pause'),
    b.caption('Play → Pause'),
    b.pointer('mouse', { at: [0.5, 0.92] }),
    ...b.click(P, { moveDuration: 900 }),
    b.notice(plain ? 'One icon is gone and the other is there: a single frame' : swap, { target: P, placement: 'bottom', hold: Math.max(1600, settle) }),
    b.wait(settle + 400),
    b.mark('Copy'),
    b.caption('Copy → Check'),
    ...b.click(C, { moveDuration: 750 }),
    b.wait(settle + 300),
    b.mark('Theme'),
    b.caption('Sun → Moon'),
    ...b.click(T, { moveDuration: 750 }),
    ...(plain || config.blur > 0 ? [b.notice(plain ? 'Two unrelated shapes replace each other with a jump' : 'The blur hides that two unrelated shapes are being swapped', { target: T, placement: 'bottom', hold: 1700 })] : []),
    b.wait(settle + 500),
    b.mark('Menu'),
    b.caption('Menu → Close'),
    ...b.click(M, { moveDuration: 750 }),
    b.wait(settle + 300),
    b.caption(plain ? 'Reversing the state swaps the icon back' : 'Reversing the state plays the same transition backwards'),
    ...b.click(M, { moveDuration: 300 }),
    ...b.click(P, { moveDuration: 650 }),
    b.wait(settle + 600),
    b.caption(null),
    b.hidePointer(),
  ]
}
