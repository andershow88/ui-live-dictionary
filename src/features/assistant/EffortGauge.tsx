import { useId, useRef } from 'react'
import { useT, type Translator } from '@/i18n'
import { cn } from '@/lib/utils'
import { EFFORTS, type Effort } from './protocol'

/**
 * Thinking mode as a gauge: five zones, a needle, and the chosen level spelled out below. One control
 * (`role="slider"`): arrow keys, Home and End move the needle; a click or a drag on the dial sets it.
 */
export function effortLabel(t: Translator, effort: Effort): string {
  switch (effort) {
    case 'low':
      return t.c('thinking', 'Low')
    case 'medium':
      return t.c('thinking', 'Medium')
    case 'high':
      return t.c('thinking', 'High')
    case 'xhigh':
      return t.c('thinking', 'Extra high')
    case 'max':
      return t.c('thinking', 'Max')
  }
}

export function effortNote(t: Translator, effort: Effort): string {
  switch (effort) {
    case 'low':
      return t('Least thinking: the quickest answers and the fewest tokens.')
    case 'medium':
      return t('Balanced: enough thinking for everyday questions.')
    case 'high':
      return t('Thorough thinking. The default.')
    case 'xhigh':
      return t('Extra thorough for hard questions. Slower, and it uses more tokens.')
    case 'max':
      return t('As deep as the model goes. The slowest and most expensive setting.')
  }
}

const CX = 100
const CY = 96
const RADIUS = 78
/** Degrees per zone; the dial spans the upper half circle from 180° (left) to 0° (right). */
const ZONE = 180 / EFFORTS.length
const GAP = 2.2

const point = (angle: number, radius: number) => `${(CX + radius * Math.cos((angle * Math.PI) / 180)).toFixed(2)} ${(CY - radius * Math.sin((angle * Math.PI) / 180)).toFixed(2)}`
const arc = (from: number, to: number, radius = RADIUS) => `M ${point(from, radius)} A ${radius} ${radius} 0 0 1 ${point(to, radius)}`
const ZONES = EFFORTS.map((_, index) => arc(180 - ZONE * index - GAP, 180 - ZONE * (index + 1) + GAP))
/** The needle is drawn pointing straight up and turned to the middle of the chosen zone. */
const turnOf = (index: number) => (index - (EFFORTS.length - 1) / 2) * ZONE

export function EffortGauge({ value, onChange, className }: { value: Effort; onChange: (value: Effort) => void; className?: string }) {
  const t = useT()
  const gradient = `effort-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const dial = useRef<SVGSVGElement>(null)
  const index = EFFORTS.indexOf(value)
  const set = (next: number) => {
    const effort = EFFORTS[Math.min(EFFORTS.length - 1, Math.max(0, next))]
    if (effort !== value) onChange(effort)
  }

  /** The zone under the pointer: the angle seen from the hub, whatever the distance. */
  const pick = (event: React.PointerEvent) => {
    const box = dial.current?.getBoundingClientRect()
    if (!box?.width) return
    const x = ((event.clientX - box.left) / box.width) * 200 - CX
    const y = CY - ((event.clientY - box.top) / box.height) * 112
    const angle = y <= 0 ? (x < 0 ? 180 : 0) : (Math.atan2(y, x) * 180) / Math.PI
    set(Math.floor((180 - angle) / ZONE))
  }

  return (
    <div className={cn('flex w-full flex-col items-center', className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={t('Thinking mode')}
        aria-valuemin={0}
        aria-valuemax={EFFORTS.length - 1}
        aria-valuenow={index}
        aria-valuetext={effortLabel(t, value)}
        aria-orientation="horizontal"
        className="w-full max-w-[236px] cursor-pointer touch-none rounded-xl outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--focus)"
        onKeyDown={(event) => {
          // With a modifier the key is the browser's or the system's (Alt + arrow: back).
          if (event.altKey || event.ctrlKey || event.metaKey) return
          const step = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[event.key]
          if (step !== undefined) set(index + step)
          else if (event.key === 'Home') set(0)
          else if (event.key === 'End') set(EFFORTS.length - 1)
          else return
          event.preventDefault()
        }}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture?.(event.pointerId)
          pick(event)
        }}
        onPointerMove={(event) => {
          if (event.buttons === 1 && event.currentTarget.hasPointerCapture?.(event.pointerId)) pick(event)
        }}
      >
        <svg ref={dial} viewBox="0 0 200 112" className="block w-full" aria-hidden>
          <defs>
            <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1={CX - RADIUS} y1="0" x2={CX + RADIUS} y2="0">
              <stop offset="0" style={{ stopColor: 'var(--chart-5)' }} />
              <stop offset="0.5" style={{ stopColor: 'var(--chart-1)' }} />
              <stop offset="1" style={{ stopColor: 'var(--chart-3)' }} />
            </linearGradient>
          </defs>
          {ZONES.map((path, zone) => (
            <path
              key={zone}
              d={path}
              fill="none"
              strokeWidth={zone === index ? 13 : 10}
              strokeLinecap="round"
              stroke={zone <= index ? `url(#${gradient})` : 'var(--border)'}
              className="transition-[stroke-width] duration-(--duration-small) ease-(--ease-out)"
            />
          ))}
          {/* Scale marks inside the dial, one per zone. */}
          {EFFORTS.map((effort, zone) => {
            const angle = 180 - ZONE * (zone + 0.5)
            return <path key={effort} d={`M ${point(angle, RADIUS - 17)} L ${point(angle, RADIUS - 13)}`} stroke="var(--muted-foreground)" strokeWidth="1.5" strokeLinecap="round" opacity={zone === index ? 0.9 : 0.35} />
          })}
          <g
            style={{ transform: `rotate(${turnOf(index)}deg)`, transformOrigin: `${CX}px ${CY}px`, transformBox: 'view-box' }}
            className="transition-transform duration-500 ease-(--ease-spring)"
            data-effort-needle={value}
          >
            <path d={`M ${CX - 3.2} ${CY} L ${CX} ${CY - RADIUS + 22} L ${CX + 3.2} ${CY} Z`} fill="var(--foreground)" />
          </g>
          <circle cx={CX} cy={CY} r="8" fill="var(--foreground)" />
          <circle cx={CX} cy={CY} r="3" fill="var(--card)" />
        </svg>
      </div>

      <div className="mt-1 text-center">
        <div className="text-[15px] leading-tight font-semibold tracking-tight">{effortLabel(t, value)}</div>
        <p className="mx-auto mt-1 min-h-[2.6em] max-w-[250px] text-xs leading-[1.3] text-pretty text-muted-foreground">{effortNote(t, value)}</p>
      </div>

      {/* The levels by name, for a direct click. The slider above is the control assistive technology uses. */}
      <div className="mt-2 flex w-full justify-between gap-px" aria-hidden>
        {EFFORTS.map((effort) => (
          <button
            key={effort}
            type="button"
            tabIndex={-1}
            onClick={() => onChange(effort)}
            className={cn(
              // As wide as its word, so the longest ("Extra high", „Sehr hoch“) stays on one line.
              'grow rounded-md px-1.5 py-1 text-[11px] leading-tight whitespace-nowrap transition-colors duration-(--duration-hover)',
              effort === value ? 'bg-secondary font-semibold text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {effortLabel(t, effort)}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The gauge as a glyph for the composer: the needle shows the level at a glance. */
export function EffortGlyph({ value, className }: { value: Effort; className?: string }) {
  const index = EFFORTS.indexOf(value)
  const turn = (index - (EFFORTS.length - 1) / 2) * ZONE
  return (
    <svg viewBox="0 0 24 14" className={cn('h-[13px] w-[22px] shrink-0', className)} aria-hidden>
      <path d="M 2.5 12.5 A 9.5 9.5 0 0 1 21.5 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
      <g style={{ transform: `rotate(${turn}deg)`, transformOrigin: '12px 12.5px', transformBox: 'view-box' }} className="transition-transform duration-300 ease-(--ease-out)">
        <path d="M 12 12.5 L 12 4.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </g>
      <circle cx="12" cy="12.5" r="1.6" fill="currentColor" />
    </svg>
  )
}
