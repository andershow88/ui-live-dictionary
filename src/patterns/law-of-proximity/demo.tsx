import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { capturePointer, releasePointer, useDemoApi, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ProximityConfig } from './index'
import { formatNumber } from '@/i18n'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Field = { id: string; label: string; value: string }
const GROUPS: Array<{ id: string; name: string; fields: Field[] }> = [
  { id: 'name', name: 'Name', fields: [{ id: 'first', label: 'First name', value: 'Mara' }, { id: 'last', label: 'Last name', value: 'Ellis' }] },
  { id: 'delivery', name: 'Delivery address', fields: [{ id: 'street', label: 'Street', value: '24 Harbour Lane' }, { id: 'city', label: 'City', value: 'Portsmouth' }] },
  { id: 'contact', name: 'Contact', fields: [{ id: 'email', label: 'Email', value: 'mara@example.com' }] },
]
const CARD_GROUPS = [GROUPS[0], GROUPS[2]]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
/** A gap in px with one decimal at most: "8.5" in English, "8,5" in German. */
const gap = (n: number) => formatNumber(n, { maximumFractionDigits: 1, useGrouping: false })

/** Spacing in px for a grouping value 0–100 (0 = every gap equal, 100 = clearly grouped). */
export function spacing(grouping: number, uniform: number, compact = false) {
  const t = clamp01(grouping / 100)
  const near = compact ? 2 : 3
  const within = compact ? 7 : 10
  const between = compact ? 22 : 34
  return {
    label: Math.round(lerp(uniform, near, t) * 10) / 10,
    field: Math.round(lerp(uniform, within, t) * 10) / 10,
    group: Math.round(lerp(uniform, between, t) * 10) / 10,
  }
}

function Slider({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const labelId = useId()
  const fromPointer = (event: ReactPointerEvent) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    onChange(Math.round(clamp01((event.clientX - rect.left) / rect.width) * 100))
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 20, PageDown: -20 }
    if (event.key === 'Home') onChange(0)
    else if (event.key === 'End') onChange(100)
    else if (event.key in step) onChange(Math.min(100, Math.max(0, value + step[event.key])))
    else return
    event.preventDefault()
  }
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-[12px]">
        <span id={labelId} className="font-medium">{label}</span>
        <span className="text-muted-foreground tabular-nums">{value === 0 ? t('Uniform') : value === 100 ? t('Grouped') : t('{value}%', { value })}</span>
      </div>
      <div
        ref={trackRef}
        data-demo="track"
        className="relative flex h-6 cursor-pointer touch-none items-center select-none"
        onPointerDown={(event) => {
          if (event.button !== 0) return
          dragging.current = true
          capturePointer(event)
          fromPointer(event)
        }}
        onPointerMove={(event) => dragging.current && fromPointer(event)}
        onPointerUp={(event) => {
          dragging.current = false
          releasePointer(event)
        }}
        onPointerCancel={() => (dragging.current = false)}
      >
        <div className="h-1.5 w-full rounded-full bg-muted" />
        <div className="absolute h-1.5 rounded-full bg-accent-blue" style={{ width: `${value}%` }} />
        <div
          role="slider"
          tabIndex={0}
          data-demo="thumb"
          aria-labelledby={labelId}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          aria-valuetext={value === 0 ? t('Uniform spacing') : value === 100 ? t('Fully grouped') : t('{value} percent grouped', { value })}
          onKeyDown={onKeyDown}
          className="absolute size-6 -translate-x-1/2 rounded-full border-2 border-accent-blue bg-card shadow-[var(--shadow-sm)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus"
          style={{ left: `${value}%` }}
        />
      </div>
    </div>
  )
}

export default function ProximityDemo({ config, variant, size }: DemoProps<ProximityConfig>) {
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const reduced = useReducedMotionAlternative()
  const tween = useTween()
  const idBase = useId()
  const cancel = useRef<(() => void) | null>(null)
  const [grouping, setGrouping] = useState(config.grouping)
  const [highlight, setHighlight] = useState(config.highlight)
  const groupingRef = useRef(grouping)
  groupingRef.current = grouping

  useEffect(() => setGrouping(config.grouping), [config.grouping])
  useEffect(() => setHighlight(config.highlight), [config.highlight])

  const set = (n: number) => {
    cancel.current?.()
    setGrouping(n)
  }

  useDemoApi({
    set: (n: number) => set(n),
    animate: async (to: number, ms: number) => {
      cancel.current?.()
      if (reduced) return setGrouping(to)
      const handle = tween({ from: groupingRef.current, to, duration: ms, easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), onUpdate: (v) => setGrouping(Math.round(v)) })
      cancel.current = handle.cancel
      await handle.promise
    },
  })

  const value = baseline ? 0 : grouping
  const gaps = spacing(value, config.uniformGap, compact)
  const amount = value / 100
  const outline = baseline || !highlight ? 0 : clamp01((amount - 0.3) / 0.4)
  const groups = compact ? CARD_GROUPS : GROUPS

  const form = (
    <form data-demo="form" aria-label={t('Delivery details')} onSubmit={(event) => event.preventDefault()} className="flex flex-col" style={{ gap: gaps.group }}>
      {groups.map((group) => (
        <div key={group.id} role="group" aria-label={t(group.name)} data-demo={`group-${group.id}`} className="relative flex flex-col" style={{ gap: gaps.field }}>
          <span
            aria-hidden
            className="pointer-events-none absolute rounded-lg border border-dashed border-accent-blue bg-accent-blue/[0.05]"
            style={{ inset: compact ? -5 : -8, opacity: outline }}
          />
          <span
            aria-hidden
            className={cn('pointer-events-none absolute right-0 rounded bg-accent-blue px-1.5 font-semibold text-accent-blue-foreground', compact ? '-top-[11px] text-[9px]' : '-top-[16px] text-[10px]')}
            style={{ opacity: outline }}
          >
            {t(group.name)}
          </span>
          {group.fields.map((field) => (
            <div key={field.id} className="relative flex flex-col" style={{ gap: gaps.label }}>
              <label htmlFor={`${idBase}-${field.id}`} className={cn('font-medium text-muted-foreground', compact ? 'text-[10px] leading-[12px]' : 'text-[12px] leading-[14px]')}>
                {t(field.label)}
              </label>
              <input
                id={`${idBase}-${field.id}`}
                defaultValue={field.value}
                autoComplete="off"
                className={cn('w-full rounded-md border border-input bg-card px-2.5 outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-[22px] text-[11px]' : 'h-[28px] text-[13px] @max-[559px]/demo:h-[24px]')}
              />
            </div>
          ))}
        </div>
      ))}
    </form>
  )

  const readout = (
    <div className="flex flex-col gap-3 text-[12.5px] leading-snug text-muted-foreground @max-[559px]/demo:gap-1.5 @max-[559px]/demo:text-[11.5px]">
      {baseline ? null : (
        <button
          type="button"
          role="switch"
          aria-checked={highlight}
          data-demo="highlight"
          onClick={() => setHighlight((v) => !v)}
          className="inline-flex h-8 w-fit items-center gap-2 rounded-lg px-1 text-[12.5px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <span className={cn('relative h-5 w-9 rounded-full transition-colors duration-150', highlight ? 'bg-accent-blue' : 'bg-muted-foreground/40')} aria-hidden>
            <span className={cn('absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-xs transition-transform duration-150', highlight && 'translate-x-4')} />
          </span>
          {t('Highlight perceived groups')}
        </button>
      )}
      <dl data-demo="readout" className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 tabular-nums @max-[559px]/demo:gap-x-2">
        <dt>{t('Label to its input')}</dt>
        <dd className="text-right font-medium text-foreground">{gap(gaps.label)}{' px'}</dd>
        <dt>{t('Field to field, same group')}</dt>
        <dd className="text-right font-medium text-foreground">{gap(gaps.field)}{' px'}</dd>
        <dt>{t('Group to group')}</dt>
        <dd className="text-right font-medium text-foreground">{gap(gaps.group)}{' px'}</dd>
      </dl>
      <p className="@max-[559px]/demo:hidden">
        {amount < 0.15
          ? t('Every gap is the same, so a label could belong to the field above or the one below, and no groups are visible.')
          : amount > 0.85
            ? t('Each label sits closest to its own input, and related fields are closer to each other than to unrelated ones, so three groups are perceived.')
            : t('As related items move closer together and unrelated ones move apart, groups start to appear.')}
      </p>
      <p className="border-t border-border pt-2 text-[11.5px] @max-[559px]/demo:hidden">
        {t('Laws of UX: objects that are near each other tend to be grouped together. This is an illustration of the principle, not a measurement.')}
      </p>
    </div>
  )

  if (compact)
    return (
      <div className="relative flex size-full items-center justify-center gap-4 overflow-hidden p-3">
        <div className="w-[190px]">{form}</div>
        <div className="hidden w-[90px] min-[300px]:block text-[11px] leading-snug text-muted-foreground">
          <div className="font-semibold text-foreground tabular-nums">{gap(gaps.group)}{' px'}</div>
          {t('between groups')}
          <div className="mt-1.5 font-semibold text-foreground tabular-nums">{gap(gaps.label)}{' px'}</div>
          {t('label to input')}
        </div>
      </div>
    )

  return (
    <div className="relative flex size-full flex-col gap-4 overflow-hidden px-5 pt-5 pb-12 @max-[559px]/demo:flex-row @max-[559px]/demo:items-start @max-[559px]/demo:gap-4 @max-[559px]/demo:px-3 @max-[559px]/demo:pt-4 @max-[559px]/demo:pb-10 @min-[560px]/demo:flex-row @min-[560px]/demo:items-start @min-[560px]/demo:gap-8">
      <div className="max-h-full min-w-0 flex-1 overflow-y-auto">
        <div className="rounded-xl border border-border bg-card px-5 pt-5 pb-5 shadow-[var(--shadow-sm)] @max-[559px]/demo:px-3 @max-[559px]/demo:pt-4 @max-[559px]/demo:pb-3">
          {form}
        </div>
      </div>
      <div className="flex w-full shrink-0 flex-col gap-4 @max-[559px]/demo:w-[180px] @max-[559px]/demo:gap-2 @min-[560px]/demo:w-[250px]">
        {baseline ? <div className="text-[12px] text-muted-foreground">{t('Uniform spacing only: every gap is equal.')}</div> : <Slider value={grouping} onChange={set} label={t('Spacing')} />}
        {readout}
      </div>
    </div>
  )
}

const TRACK = '[data-demo="track"]'
const THUMB = '[data-demo="thumb"]'

export const script: ScriptFactory<ProximityConfig> = (b, { variant, size }) => {
  const api = (name: string, ...args: unknown[]) => b.call(({ api: a }) => (a[name] as (...x: unknown[]) => void)(...args), { duration: 0 })
  if (size === 'card') {
    if (variant === 'baseline') return [b.pointer('mouse', { at: [0.5, 0.5] }), b.moveTo('[data-demo="form"]', { duration: 800 }), b.wait(2000)]
    return [api('set', 0), b.wait(900), b.call(({ api: a }) => (a.animate as (to: number, ms: number) => void)(100, 1500), { duration: 1500 }), b.wait(900)]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Uniform'),
      b.caption('Every gap is the same: the groups are ambiguous'),
      b.pointer('mouse', { at: [0.5, 0.9] }),
      b.moveTo('[data-demo="group-name"]', { duration: 900 }),
      b.moveTo('[data-demo="group-delivery"]', { duration: 900 }),
      b.moveTo('[data-demo="group-contact"]', { duration: 900 }),
      b.notice('Is “Street” part of Name or of Delivery address? The spacing does not say', { target: '[data-demo="group-delivery"]', placement: 'right', hold: 2400 }),
      b.wait(1500),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Uniform'),
    api('set', 0),
    b.caption('Uniform spacing: labels, fields and groups are equally far apart'),
    b.pointer('mouse', { at: [0.5, 0.92] }),
    b.notice('Equal gaps: nothing says which fields belong together', { target: '[data-demo="form"]', placement: 'right', hold: 2200 }),
    b.wait(1700),
    b.mark('Group'),
    b.caption('Drag the slider: related items move closer, unrelated ones apart'),
    ...b.press(THUMB, { moveDuration: 900 }),
    b.drag({ selector: TRACK, anchor: [1, 0.5] }, { duration: 2600 }),
    b.release({ click: false }),
    b.notice('Labels sit closest to their input; groups are separated by the largest gap', { target: '[data-demo="readout"]', placement: 'top', hold: 2400 }),
    b.wait(1500),
    b.mark('Highlight'),
    b.caption('The perceived groups, outlined'),
    ...b.click('[data-demo="highlight"]', { moveDuration: 800 }),
    b.wait(900),
    ...b.click('[data-demo="highlight"]', { moveDuration: 500 }),
    b.wait(900),
    b.hidePointer(),
    b.caption(null),
  ]
}
