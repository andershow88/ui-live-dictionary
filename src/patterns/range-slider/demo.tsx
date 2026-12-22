import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { capturePointer, releasePointer, showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatCurrency, formatNumber } from '@/i18n'
import type { RangeSliderConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

export const RANGE_MIN = 0
export const RANGE_MAX = 500

/** Number of stays per $16.67 price bucket: a right-skewed distribution that peaks near $150. */
const BUCKETS = [4, 7, 12, 19, 30, 46, 64, 82, 97, 108, 104, 96, 84, 72, 61, 52, 44, 37, 30, 25, 20, 16, 13, 10, 8, 6, 5, 4, 3, 2]
const BUCKET_WIDTH = (RANGE_MAX - RANGE_MIN) / BUCKETS.length
const MAX_COUNT = Math.max(...BUCKETS)

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
export const snap = (value: number, step: number) => clamp(Math.round(value / step) * step, RANGE_MIN, RANGE_MAX)

/** Moves the minimum thumb to `value` without crossing the maximum thumb (or getting closer than `gap`). */
export function moveMin(value: number, high: number, gap: number): number {
  return clamp(value, RANGE_MIN, Math.max(RANGE_MIN, high - gap))
}
/** Moves the maximum thumb to `value` without crossing the minimum thumb (or getting closer than `gap`). */
export function moveMax(value: number, low: number, gap: number): number {
  return clamp(value, Math.min(RANGE_MAX, low + gap), RANGE_MAX)
}

export const formatPrice = (value: number, isMax = false) =>
  `${formatCurrency(value, 'USD', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}${isMax && value === RANGE_MAX ? '+' : ''}`

export function countInRange(low: number, high: number): number {
  return BUCKETS.reduce((sum, count, index) => {
    const centre = RANGE_MIN + (index + 0.5) * BUCKET_WIDTH
    return centre >= low && centre <= high ? sum + count : sum
  }, 0)
}
const TOTAL = countInRange(RANGE_MIN, RANGE_MAX)

type Thumb = 'min' | 'max'
const percent = (value: number) => ((value - RANGE_MIN) / (RANGE_MAX - RANGE_MIN)) * 100

export default function RangeSliderDemo({ config, variant, size }: DemoProps<RangeSliderConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const step = config.step
  const gap = config.minGap
  const [low, setLow] = useState(120)
  const [high, setHigh] = useState(380)
  const [dragging, setDragging] = useState<Thumb | null>(null)
  const [focused, setFocused] = useState<Thumb | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [editing, setEditing] = useState<{ thumb: Thumb; text: string } | null>(null)
  const [announce, setAnnounce] = useState('')
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRefs = useRef<Record<Thumb, HTMLDivElement | null>>({ min: null, max: null })
  const rect = useRef<DOMRect | null>(null)
  const current = useRef({ low, high })
  current.current = { low, high }

  const count = countInRange(low, high)
  const summary = (l: number, h: number) => t('Price range {low} to {high}, {count} stays', { low: formatPrice(l), high: formatPrice(h, true), count: formatNumber(countInRange(l, h)) })

  const setThumb = (thumb: Thumb, value: number) => {
    const { low: l, high: h } = current.current
    if (thumb === 'min') {
      const next = moveMin(snap(value, step), h, gap)
      if (next !== l) setLow(next)
      current.current = { low: next, high: h }
    } else {
      const next = moveMax(snap(value, step), l, gap)
      if (next !== h) setHigh(next)
      current.current = { low: l, high: next }
    }
  }

  /* ——— Pointer ——— */
  const valueAt = (clientX: number) => {
    const box = rect.current
    if (!box || box.width === 0) return low
    return RANGE_MIN + clamp((clientX - box.left) / box.width, 0, 1) * (RANGE_MAX - RANGE_MIN)
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !enhanced) return
    rect.current = trackRef.current?.getBoundingClientRect() ?? null
    const hit = (event.target as Element).closest<HTMLElement>('[data-thumb]')
    const value = valueAt(event.clientX)
    let thumb: Thumb
    if (hit) thumb = hit.dataset.thumb as Thumb
    else {
      // A press on the bare track grabs the nearest thumb (the maximum one if both sit at the same value).
      const { low: l, high: h } = current.current
      thumb = Math.abs(value - l) < Math.abs(value - h) ? 'min' : 'max'
    }
    capturePointer(event)
    setKeyboard(false)
    setDragging(thumb)
    setEditing(null)
    thumbRefs.current[thumb]?.focus({ preventScroll: true })
    if (!hit) setThumb(thumb, value)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    setThumb(dragging, valueAt(event.clientX))
  }

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    releasePointer(event)
    setDragging(null)
    setAnnounce(summary(current.current.low, current.current.high))
  }

  /* ——— Keyboard (APG multi-thumb slider) ——— */
  const big = Math.max(step, Math.round((RANGE_MAX - RANGE_MIN) / 10 / step) * step)
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, thumb: Thumb) => {
    setKeyboard(true)
    const value = thumb === 'min' ? low : high
    let next: number | null = null
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        next = value + step
        break
      case 'ArrowLeft':
      case 'ArrowDown':
        next = value - step
        break
      case 'PageUp':
        next = value + big
        break
      case 'PageDown':
        next = value - big
        break
      case 'Home':
        next = thumb === 'min' ? RANGE_MIN : low + gap
        break
      case 'End':
        next = thumb === 'min' ? high - gap : RANGE_MAX
        break
      default:
        return
    }
    event.preventDefault()
    setThumb(thumb, next)
    const announced = { price: formatPrice(thumb === 'min' ? current.current.low : current.current.high, thumb === 'max'), count: formatNumber(countInRange(current.current.low, current.current.high)) }
    setAnnounce(thumb === 'min' ? t('Minimum {price}. {count} stays', announced) : t('Maximum {price}. {count} stays', announced))
  }

  /* ——— Number inputs ——— */
  const commit = (thumb: Thumb, text: string) => {
    setEditing(null)
    // Only a whole number is a price: "12.5" or "-50" is not read as 125 or 50, the field goes back to the value it had.
    const trimmed = text.trim()
    if (!/^\$?(\d+|\d{1,3}(,\d{3})+)$/.test(trimmed)) return
    const parsed = Number.parseInt(trimmed.replace(/[^0-9]/g, ''), 10)
    if (Number.isNaN(parsed)) return
    setThumb(thumb, parsed)
    setAnnounce(summary(current.current.low, current.current.high))
  }

  const input = (thumb: Thumb) => {
    const value = thumb === 'min' ? low : high
    const text = editing?.thumb === thumb ? editing.text : String(value)
    return (
      <label className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={cn('font-medium text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[11.5px]')}>{thumb === 'min' ? t('Min') : t('Max')}</span>
        <span
          className={cn(
            'flex items-center rounded-lg border border-border bg-card text-foreground shadow-xs focus-within:border-focus focus-within:ring-2 focus-within:ring-focus/30',
            compact ? 'h-7 px-2 text-[12px]' : 'h-9 px-3 text-[13.5px]',
          )}
        >
          <span className="text-muted-foreground" aria-hidden>
            $
          </span>
          <input
            data-demo={`input-${thumb}`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label={thumb === 'min' ? t('Minimum price') : t('Maximum price')}
            value={text}
            onChange={(event) => setEditing({ thumb, text: event.target.value })}
            onFocus={() => setEditing({ thumb, text: String(value) })}
            onBlur={() => editing?.thumb === thumb && commit(thumb, editing.text)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commit(thumb, text)
              }
            }}
            className="ml-1 min-w-0 flex-1 bg-transparent tabular-nums outline-none"
          />
        </span>
      </label>
    )
  }

  /* ——— Baseline: two plain number inputs ——— */
  if (!enhanced) return <Baseline compact={compact} />

  const showLabel = (thumb: Thumb) => config.labels === 'always' || dragging === thumb || (keyboard && focused === thumb)
  const transition = reduced ? 'none' : 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 120ms linear'

  const thumbEl = (thumb: Thumb) => {
    const value = thumb === 'min' ? low : high
    const active = dragging === thumb
    const topLayer = thumb === 'min' ? low > (RANGE_MAX - RANGE_MIN) * 0.5 : false
    return (
      <div
        key={thumb}
        ref={(node) => {
          thumbRefs.current[thumb] = node
        }}
        data-thumb={thumb}
        data-demo={`thumb-${thumb}`}
        role="slider"
        tabIndex={0}
        aria-label={thumb === 'min' ? t('Minimum price') : t('Maximum price')}
        aria-orientation="horizontal"
        aria-valuemin={thumb === 'min' ? RANGE_MIN : Math.min(RANGE_MAX, low + gap)}
        aria-valuemax={thumb === 'min' ? Math.max(RANGE_MIN, high - gap) : RANGE_MAX}
        aria-valuenow={value}
        aria-valuetext={thumb === 'max' && value === RANGE_MAX ? t('$500 or more') : formatPrice(value)}
        onKeyDown={(event) => onKeyDown(event, thumb)}
        onFocus={(event) => {
          setFocused(thumb)
          if (showsFocus(event.currentTarget)) setKeyboard(true)
        }}
        onBlur={() => setFocused((current) => (current === thumb ? null : current))}
        className="absolute top-1/2 flex size-6 touch-none items-center justify-center outline-none"
        style={{ left: `${percent(value)}%`, transform: 'translate(-50%, -50%)', zIndex: active ? 30 : topLayer ? 20 : focused === thumb ? 15 : 10, cursor: active ? 'grabbing' : 'grab' }}
      >
        <span
          className={cn(
            'size-5 rounded-full border-2 border-accent-blue bg-card shadow-md',
            keyboard && focused === thumb && 'ring-2 ring-focus ring-offset-2 ring-offset-card',
          )}
          style={{ transform: active && !reduced ? 'scale(1.15)' : 'scale(1)', transition }}
        />
        <span
          aria-hidden
          data-demo={`label-${thumb}`}
          className={cn(
            'pointer-events-none absolute bottom-full mb-1.5 rounded-md bg-foreground px-1.5 py-0.5 font-semibold whitespace-nowrap text-background tabular-nums shadow-sm',
            compact ? 'text-[10.5px]' : 'text-[11.5px]',
          )}
          style={{ opacity: showLabel(thumb) ? 1 : 0, transform: showLabel(thumb) || reduced ? 'translateY(0)' : 'translateY(3px)', transition }}
        >
          {formatPrice(value, thumb === 'max')}
        </span>
      </div>
    )
  }

  const barHeight = compact ? 56 : 96

  return (
    <div data-demo="window" className="relative flex size-full items-center justify-center overflow-hidden bg-card" onPointerDown={() => setKeyboard(false)}>
      <div className={cn('flex flex-col', compact ? 'w-full px-4' : 'w-[440px] max-w-full px-6')}>
        <div className={cn('flex items-end justify-between', compact ? 'mb-1' : 'mb-3')}>
          <div>
            {!compact ? <div className="text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('Filters')}</div> : null}
            <div id={`${uid}-title`} className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[12.5px]' : 'text-[16px]')}>
              {t('Price per night')}
            </div>
          </div>
          <div data-demo="count" className={cn('text-muted-foreground tabular-nums', compact ? 'text-[11px]' : 'text-[12.5px]')}>
            {t.rich('<b>{count}</b> of {total} stays', { b: (children) => <span className="font-semibold text-foreground">{children}</span> }, { count: formatNumber(count), total: formatNumber(TOTAL) })}
          </div>
        </div>

        <div role="group" aria-labelledby={`${uid}-title`} className="relative px-3">
          {config.histogram ? (
            <div role="img" aria-label={t('Distribution of nightly prices')} data-demo="histogram" className="flex items-end gap-[2px]" style={{ height: barHeight }}>
              {BUCKETS.map((bucket, index) => {
                const centre = RANGE_MIN + (index + 0.5) * BUCKET_WIDTH
                const inside = centre >= low && centre <= high
                return (
                  <div
                    key={index}
                    className={cn('flex-1 rounded-t-[3px]', inside ? 'bg-accent-blue' : 'bg-border')}
                    style={{ height: `${Math.max(4, (bucket / MAX_COUNT) * 100)}%`, opacity: inside ? 0.8 : 1, transition: reduced ? 'none' : 'background-color 120ms linear, opacity 120ms linear' }}
                  />
                )
              })}
            </div>
          ) : null}
          <div
            data-demo="track-area"
            className={cn('relative -mx-3 px-3', compact ? 'h-7' : 'h-9')}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <div ref={trackRef} data-demo="track" className="absolute inset-x-3 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-border">
              <div className="absolute inset-y-0 rounded-full bg-accent-blue" style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }} />
              {thumbEl('min')}
              {thumbEl('max')}
            </div>
          </div>
        </div>

        <div className={cn('flex items-end gap-3', compact ? 'mt-1' : 'mt-3')}>
          {input('min')}
          <span className={cn('pb-2 text-muted-foreground', compact && 'pb-1.5')} aria-hidden>
            –
          </span>
          {input('max')}
        </div>
        {!compact ? <p className="mt-3 text-[12px] text-muted-foreground">{t('The average price is $148 a night. Drag a thumb, use the arrow keys, or type a value.')}</p> : null}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

function Baseline({ compact }: { compact: boolean }) {
  const uid = useId()
  const [low, setLow] = useState('120')
  const [high, setHigh] = useState('380')
  const l = Number.parseInt(low, 10)
  const h = Number.parseInt(high, 10)
  const count = Number.isNaN(l) || Number.isNaN(h) ? 0 : countInRange(l, h)
  return (
    <div data-demo="window" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('flex flex-col', compact ? 'w-full px-4' : 'w-[440px] max-w-full px-6')}>
        <div className={cn('flex items-end justify-between', compact ? 'mb-2' : 'mb-4')}>
          <div className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[12.5px]' : 'text-[16px]')}>{t('Price per night')}</div>
          <div className={cn('text-muted-foreground tabular-nums', compact ? 'text-[11px]' : 'text-[12.5px]')}>
            {t.rich('<b>{count}</b> of {total} stays', { b: (children) => <span className="font-semibold text-foreground">{children}</span> }, { count: formatNumber(count), total: formatNumber(TOTAL) })}
          </div>
        </div>
        <div className="flex gap-3">
          {(['min', 'max'] as const).map((thumb) => (
            <div key={thumb} className="flex min-w-0 flex-1 flex-col gap-1">
              <label htmlFor={`${uid}-${thumb}`} className={cn('font-medium text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[11.5px]')}>
                {thumb === 'min' ? t('Minimum price') : t('Maximum price')}
              </label>
              <input
                id={`${uid}-${thumb}`}
                data-demo={`input-${thumb}`}
                type="number"
                value={thumb === 'min' ? low : high}
                onChange={(event) => (thumb === 'min' ? setLow(event.target.value) : setHigh(event.target.value))}
                className={cn('w-full rounded-lg border border-border bg-card px-2 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-7 text-[12px]' : 'h-9 text-[13.5px]')}
              />
            </div>
          ))}
        </div>
        {!compact ? (
          <p className="mt-3 text-[12px] text-muted-foreground">
            {!Number.isNaN(l) && !Number.isNaN(h) && l > h ? t('The minimum is above the maximum — nothing stops you.') : t('Numbers only: no distribution, no preview of the range, no limits while typing.')}
          </p>
        ) : null}
      </div>
    </div>
  )
}

const TRACK = '[data-demo="track"]'
const along = (fraction: number) => ({ selector: TRACK, anchor: [fraction, 0.5] as [number, number] })
const THUMB_MIN = '[data-demo="thumb-min"]'
const THUMB_MAX = '[data-demo="thumb-max"]'

export const script: ScriptFactory<RangeSliderConfig> = (b, { config, size, variant }) => {
  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('Two fields, and no picture of what there is to find'),
      b.pointer('mouse', { at: [0.8, 0.8] }),
      ...b.click('[data-demo="input-min"]', { moveDuration: 650 }),
      b.clear('[data-demo="input-min"]'),
      b.type('[data-demo="input-min"]', '180', { perChar: 160 }),
      ...b.click('[data-demo="input-max"]', { moveDuration: 600 }),
      b.clear('[data-demo="input-max"]'),
      stage && b.caption('Every number has to be typed in full'),
      b.type('[data-demo="input-max"]', '275', { perChar: 160 }),
      stage && b.notice('A maximum below the minimum would be accepted as well', { target: '[data-demo="input-max"]', placement: 'bottom', hold: 1900 }),
      b.wait(stage ? 1900 : 1200),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.9] }),
      b.moveTo(THUMB_MIN, { duration: 600 }),
      ...b.press(),
      b.wait(150),
      b.drag(along(0.32), { duration: 800 }),
      b.release({ click: false }),
      b.wait(250),
      b.moveTo(THUMB_MAX, { duration: 500 }),
      ...b.press(),
      b.wait(150),
      b.drag(along(0.66), { duration: 800 }),
      b.release({ click: false }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Drag'),
    b.caption('Drag the minimum thumb — a label shows the value'),
    b.pointer('mouse', { at: [0.5, 0.9] }),
    b.moveTo(THUMB_MIN, { duration: 700 }),
    ...b.press(),
    b.wait(150),
    b.drag(along(0.34), { duration: 900 }),
    config.histogram
      ? b.notice('The bars inside the range are tinted and the count updates live', { target: '[data-demo="histogram"]', placement: 'top', hold: 1800 })
      : b.notice('The count updates live', { target: '[data-demo="count"]', placement: 'bottom', hold: 1800 }),
    b.wait(300),
    b.release({ click: false }),
    b.wait(350),
    b.mark('Limits'),
    b.caption('The thumbs cannot cross'),
    b.moveTo(THUMB_MAX, { duration: 600 }),
    ...b.press(),
    b.wait(150),
    b.drag(along(0.6), { duration: 700 }),
    b.drag(along(0.2), { duration: 800 }),
    b.notice('The maximum stops at the minimum thumb', { target: THUMB_MAX, placement: 'bottom', hold: 1800 }),
    b.wait(400),
    b.drag(along(0.72), { duration: 700 }),
    b.release({ click: false }),
    b.wait(300),
    b.mark('Keyboard'),
    b.caption('Arrow keys, Page Up/Down, Home and End work on a focused thumb'),
    b.focus(THUMB_MIN),
    b.key('ArrowRight'),
    b.key('ArrowRight'),
    b.key('PageUp'),
    b.notice('Each thumb is a role="slider" with its own label and aria-valuetext', { target: THUMB_MIN, placement: 'bottom', hold: 2000 }),
    b.wait(300),
    b.mark('Type'),
    b.caption('The number fields stay linked to the thumbs'),
    ...b.click('[data-demo="input-max"]', { moveDuration: 700 }),
    b.clear('[data-demo="input-max"]'),
    b.type('[data-demo="input-max"]', '300', { perChar: 130 }),
    b.key('Enter'),
    b.wait(1100),
    b.hidePointer(),
    b.caption(null),
  ]
}
