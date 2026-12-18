import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { FileTextIcon, FolderIcon, ImageIcon, MoreHorizontalIcon, PresentationIcon, SearchIcon, Share2Icon, UploadIcon } from 'lucide-react'
import { useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { HoverFeedbackConfig } from './index'

type Kind = 'row' | 'card' | 'icon' | 'primary'

const TREATMENT_LABELS: Record<string, string> = {
  background: 'Background',
  elevation: 'Elevation',
  scale: 'Scale',
  border: 'Border',
  color: 'Colour',
  combined: 'Combined',
}

const TREATMENT_PROPERTIES: Record<string, string> = {
  background: 'background-color',
  elevation: 'box-shadow + translateY',
  scale: 'transform: scale()',
  border: 'border-color',
  color: 'color',
  combined: 'background + border + shadow + translateY',
}

const BASE: Record<Kind, { bg: string; border: string; text: string; shadow: string }> = {
  row: { bg: 'transparent', border: 'transparent', text: 'var(--foreground)', shadow: '0 0 0 rgb(0 0 0 / 0)' },
  card: { bg: 'var(--card)', border: 'var(--border)', text: 'var(--foreground)', shadow: 'var(--shadow-xs)' },
  icon: { bg: 'transparent', border: 'transparent', text: 'var(--muted-foreground)', shadow: '0 0 0 rgb(0 0 0 / 0)' },
  primary: { bg: 'var(--foreground)', border: 'transparent', text: 'var(--background)', shadow: '0 1px 2px rgb(0 0 0 / 0.15)' },
}

const SCALE_FACTOR: Record<Kind, number> = { row: 0.012, card: 0.022, icon: 0.12, primary: 0.035 }
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Computes the inline style of one interactive element for the current treatment. Exported for tests. */
export function feedbackStyle(
  kind: Kind,
  config: HoverFeedbackConfig,
  state: { hovered: boolean; pressed: boolean; enabled: boolean; reduced: boolean },
): CSSProperties {
  const base = BASE[kind]
  const style: CSSProperties = {
    backgroundColor: base.bg,
    borderColor: base.border,
    color: base.text,
    boxShadow: base.shadow,
    transform: 'translateY(0) scale(1)',
  }
  if (!state.enabled) return style
  const i = config.intensity
  const t = config.treatment
  const useBackground = t === 'background' || t === 'combined'
  const useElevation = t === 'elevation' || t === 'combined'
  const useScale = t === 'scale'
  const useBorder = t === 'border' || t === 'combined'
  const useColor = t === 'color'
  let scale = 1
  let lift = 0

  if (state.hovered) {
    if (useBackground) {
      const mix = { row: 6, card: 4, icon: 9, primary: 100 - 22 * i }[kind] * (kind === 'primary' ? 1 : i)
      style.backgroundColor =
        kind === 'primary'
          ? `color-mix(in oklch, var(--foreground) ${clamp(mix, 35, 100)}%, var(--background))`
          : `color-mix(in oklch, var(--foreground) ${clamp(mix, 0, 30)}%, ${base.bg === 'transparent' ? 'transparent' : base.bg})`
      if (kind === 'icon') style.color = 'var(--foreground)'
    }
    if (useElevation) {
      style.boxShadow = `0 ${4 * i}px ${14 * i}px rgb(0 0 0 / ${0.1 + 0.04 * i}), 0 1px 3px rgb(0 0 0 / 0.08), inset 0 1px 0 color-mix(in oklch, var(--foreground) 7%, transparent)`
      if (kind === 'row' || kind === 'icon') {
        style.backgroundColor = 'var(--card)'
        style.borderColor = 'var(--border)'
      }
      if (!state.reduced) lift = 1.5 * i
    }
    if (useScale && !state.reduced) scale = 1 + SCALE_FACTOR[kind] * i
    if (useBorder) {
      style.borderColor = `color-mix(in oklch, var(--accent-blue) ${clamp(70 * i, 20, 100)}%, transparent)`
      if (kind === 'primary') style.boxShadow = `0 0 0 3px color-mix(in oklch, var(--accent-blue) ${clamp(26 * i, 10, 60)}%, transparent)`
      if (t === 'combined' && !state.reduced) lift = 1 * i
    }
    if (t === 'combined' && !state.reduced) scale = 1 + SCALE_FACTOR[kind] * 0.5 * i
    if (useScale && state.reduced) style.backgroundColor = kind === 'primary' ? 'color-mix(in oklch, var(--foreground) 80%, var(--background))' : 'color-mix(in oklch, var(--foreground) 6%, transparent)'
    if (useColor) {
      if (kind === 'primary') {
        style.backgroundColor = `color-mix(in oklch, var(--accent-blue) ${clamp(70 + 30 * (i - 0.5), 55, 100)}%, var(--foreground))`
        style.color = '#fff'
      } else {
        style.color = `color-mix(in oklch, var(--accent-blue) ${clamp(80 * i, 40, 100)}%, var(--foreground))`
      }
    }
  }
  if (state.pressed && config.pressFeedback) scale *= state.reduced ? 1 : 0.97
  style.transform = `translateY(${-lift}px) scale(${scale})`
  return style
}

function Item({
  kind,
  config,
  enabled,
  reduced,
  className,
  demo,
  label,
  children,
}: {
  kind: Kind
  config: HoverFeedbackConfig
  enabled: boolean
  reduced: boolean
  className?: string
  demo: string
  label: string
  children: ReactNode
}) {
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const style = feedbackStyle(kind, config, { hovered, pressed, enabled, reduced })
  return (
    <button
      type="button"
      data-demo={demo}
      data-hovered={hovered ? 'true' : undefined}
      aria-label={kind === 'icon' ? label : undefined}
      className={cn('border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus', className)}
      style={{
        ...style,
        transitionProperty: enabled ? 'background-color, border-color, box-shadow, color, transform' : 'none',
        transitionDuration: `${config.duration}ms`,
        transitionTimingFunction: config.easing,
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false)
        setPressed(false)
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
    >
      {children}
    </button>
  )
}

const FILES = [
  { name: 'Design System.fig', meta: 'Edited 2 hours ago', icon: PresentationIcon },
  { name: 'Monthly Report.pdf', meta: '2.4 MB · Yesterday', icon: FileTextIcon },
  { name: 'Product Roadmap.md', meta: '18 KB · Monday', icon: FileTextIcon },
  { name: 'Brand Guidelines.pdf', meta: '8.1 MB · Last week', icon: ImageIcon },
]

export default function HoverFeedbackDemo({ config, variant, size }: DemoProps<HoverFeedbackConfig>) {
  const reduced = useReducedMotionAlternative()
  const enabled = variant === 'enhanced'
  const compact = size === 'card'
  const files = compact ? FILES.slice(0, 2) : FILES
  const common = { config, enabled, reduced }

  return (
    <div className="relative flex size-full flex-col items-center justify-center gap-4 overflow-hidden p-4">
      <div className={cn('w-full rounded-2xl bg-card text-card-foreground shadow-sm ring-card', compact ? 'max-w-[270px] p-2' : 'max-w-[620px] p-4')}>
        <div className={cn('flex items-center justify-between', compact ? 'mb-1 px-1' : 'mb-3 px-1')}>
          <div className="flex items-center gap-2">
            <FolderIcon className={cn('text-accent-blue-text', compact ? 'size-3.5' : 'size-4')} />
            <span className={cn('font-semibold', compact ? 'text-xs' : 'text-sm')}>Project Assets</span>
            {!compact ? <span className="text-xs text-muted-foreground">12 items</span> : null}
          </div>
          <div className="flex items-center gap-0.5">
            <Item kind="icon" demo="icon-1" label="Search" className={cn('grid place-items-center rounded-lg', compact ? 'size-6' : 'size-8')} {...common}>
              <SearchIcon className={compact ? 'size-3.5' : 'size-4'} />
            </Item>
            <Item kind="icon" demo="icon-2" label="Share" className={cn('grid place-items-center rounded-lg', compact ? 'size-6' : 'size-8')} {...common}>
              <Share2Icon className={compact ? 'size-3.5' : 'size-4'} />
            </Item>
            <Item kind="icon" demo="icon-3" label="More options" className={cn('grid place-items-center rounded-lg', compact ? 'size-6' : 'size-8')} {...common}>
              <MoreHorizontalIcon className={compact ? 'size-3.5' : 'size-4'} />
            </Item>
          </div>
        </div>

        <div className={cn('grid gap-3', compact ? 'grid-cols-1' : 'grid-cols-[1.35fr_1fr]')}>
          <div className="flex flex-col gap-0.5">
            {files.map((file, index) => (
              <Item
                key={file.name}
                kind="row"
                demo={`row-${index + 1}`}
                label={file.name}
                className={cn('flex w-full items-center gap-2.5 rounded-[10px] text-left', compact ? 'px-2 py-1.5' : 'px-3 py-2.5')}
                {...common}
              >
                <file.icon className={cn('shrink-0', compact ? 'size-3.5' : 'size-4')} />
                <span className="min-w-0 flex-1">
                  <span className={cn('block truncate font-medium', compact ? 'text-xs' : 'text-[13px]')}>{file.name}</span>
                  {!compact ? <span className="block truncate text-xs font-normal text-muted-foreground">{file.meta}</span> : null}
                </span>
              </Item>
            ))}
          </div>
          {!compact ? (
            <Item kind="card" demo="card" label="Storage Used" className="flex flex-col justify-between rounded-xl p-4 text-left" {...common}>
              <span>
                <span className="block text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">Storage Used</span>
                <span className="mt-1 block text-2xl font-semibold tabular-nums">13.6 GB</span>
                <span className="block text-xs font-normal text-muted-foreground">of 20 GB</span>
              </span>
              <span className="mt-4 block">
                <span className="block h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full w-[68%] rounded-full bg-accent-blue" />
                </span>
                <span className="mt-3 flex justify-between text-xs font-normal text-muted-foreground">
                  <span>Documents</span>
                  <span className="tabular-nums">8.2 GB</span>
                </span>
                <span className="mt-1 flex justify-between text-xs font-normal text-muted-foreground">
                  <span>Images</span>
                  <span className="tabular-nums">5.4 GB</span>
                </span>
              </span>
            </Item>
          ) : null}
        </div>

        <div className={cn('flex items-center justify-between', compact ? 'mt-1.5 px-1' : 'mt-4 px-1')}>
          <span className="text-xs text-muted-foreground">Synced 2 minutes ago</span>
          <Item
            kind="primary"
            demo="primary"
            label="Upload file"
            className={cn('flex items-center gap-1.5 rounded-lg font-medium', compact ? 'h-7 px-2.5 text-xs' : 'h-9 px-3.5 text-[13px]')}
            {...common}
          >
            <UploadIcon className={compact ? 'size-3' : 'size-3.5'} />
            Upload file
          </Item>
        </div>
      </div>

      {!compact ? (
        <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1 font-mono text-[11px] text-muted-foreground">
          {enabled ? (
            <>
              <span className="font-semibold text-foreground">{TREATMENT_LABELS[config.treatment] ?? config.treatment}</span>
              <span>{TREATMENT_PROPERTIES[config.treatment]}</span>
              <span>· {config.duration} ms</span>
            </>
          ) : (
            <span>Hover changes nothing — every element looks the same until it is clicked</span>
          )}
        </div>
      ) : null}
    </div>
  )
}

export const script: ScriptFactory<HoverFeedbackConfig> = (b, { config, size }) => {
  const label = TREATMENT_LABELS[config.treatment] ?? config.treatment
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.moveTo('[data-demo="row-1"]', { duration: 650 }),
      b.wait(450),
      b.moveTo('[data-demo="row-2"]', { duration: 450 }),
      b.wait(350),
      b.moveTo('[data-demo="icon-2"]', { duration: 600 }),
      b.wait(350),
      b.moveTo('[data-demo="primary"]', { duration: 600 }),
      ...b.click(),
      b.wait(300),
    ]
  }
  return [
    b.mark('List row'),
    b.caption('The pointer moves over a list row'),
    b.pointer('mouse', { at: [0.9, 0.88] }),
    b.moveTo('[data-demo="row-1"]', { duration: 900 }),
    b.notice(`${label} treatment, ${config.duration} ms`, { target: '[data-demo="row-1"]', placement: 'top', hold: 1400 }),
    b.wait(900),
    b.moveTo('[data-demo="row-2"]', { duration: 500 }),
    b.wait(500),
    b.mark('Card'),
    b.caption('Moving to the next element — the previous one eases back to rest'),
    b.moveTo('[data-demo="card"]', { duration: 800 }),
    b.wait(1000),
    b.mark('Icon button'),
    b.caption('Small controls get the same treatment'),
    b.moveTo('[data-demo="icon-2"]', { duration: 800 }),
    b.notice('Feedback confirms the target before the click', { target: '[data-demo="icon-2"]', placement: 'bottom', hold: 1700 }),
    b.wait(900),
    b.mark('Primary button'),
    b.caption('Pressing adds a second, shorter feedback state'),
    b.moveTo('[data-demo="primary"]', { duration: 800 }),
    b.wait(500),
    ...b.press(),
    b.wait(350),
    b.release(),
    b.wait(500),
    b.moveTo({ at: [0.1, 0.9] }, { duration: 800 }),
    b.caption(null),
    b.wait(600),
  ]
}
