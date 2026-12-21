import { Fragment, useId, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, PointerEvent } from 'react'
import { BookUserIcon, CalendarCheck2Icon, CheckIcon, CircleAlertIcon, InfoIcon } from 'lucide-react'
import { focusWithin, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory, ScriptItem } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { DEMO_TODAY, dayIndex, dayParts, daysInMonth, isValidDate } from '@/lib/calendar'
import { getLanguage } from '@/i18n/language'
import type { Language } from '@/i18n/language'
import type { SegmentedDateFieldConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/* ———————————————————— Field logic (pure, exported for the tests) ———————————————————— */

export type Segment = 'day' | 'month' | 'year'
export type Order = 'dmy' | 'mdy' | 'ymd'
/** Month and day count from 1 here, as people write them. `null` is an empty segment. */
export type Values = Record<Segment, number | null>

export const ORDERS: Record<Order, Segment[]> = { dmy: ['day', 'month', 'year'], mdy: ['month', 'day', 'year'], ymd: ['year', 'month', 'day'] }
export const asOrder = (value: string): Order => (value === 'mdy' || value === 'ymd' ? value : 'dmy')

export const YEAR_MIN = 1
export const YEAR_MAX = 9999
const DIGITS: Record<Segment, number> = { day: 2, month: 2, year: 4 }
/** Page Up / Page Down step: a week, a quarter, a decade. */
const PAGE: Record<Segment, number> = { day: 7, month: 3, year: 10 }
/** Arrow keys on an empty segment start from today's date (the demo's today: 18 December 2026). */
const TODAY = dayParts(DEMO_TODAY)
const TODAY_VALUES: Record<Segment, number> = { day: TODAY.d, month: TODAY.m + 1, year: TODAY.y }
/** Keys that finish a segment, as when someone types “31/3/2027” or “31.3.2027”. */
const SEPARATOR_KEYS = ['/', '.', '-', ',', ' ']

/** Days in a month (1–12). Without a year, February allows the 29th. */
export const monthLength = (month: number, year: number | null) => daysInMonth(year ?? 2000, month - 1)

export function bounds(segment: Segment, values: Values) {
  if (segment === 'month') return { min: 1, max: 12 }
  if (segment === 'year') return { min: YEAR_MIN, max: YEAR_MAX }
  return { min: 1, max: values.month === null ? 31 : monthLength(values.month, values.year) }
}

/** Day number of a date, also before the year 100 (`Date.UTC` reads 0–99 as 1900–1999; 400 years are 146,097 days). */
export const dateIndex = (year: number, month: number, day: number) => (year >= 100 ? dayIndex(year, month - 1, day) : dayIndex(year + 400, month - 1, day) - 146_097)

/** A day that a new month or year made impossible, and what it became. */
export type Correction = { from: number; to: number; month: number; year: number | null }

export type FieldState = {
  values: Values
  /** The focused segment. */
  active: Segment | null
  /** What was typed into the focused segment since it was focused: digits, or letters of a month name. */
  buffer: string
  /** The last automatic correction of the day; cleared by the next change. */
  correction: Correction | null
  /** Counts corrections, so the highlight replays for each one. */
  revision: number
  /** The last change made by stepping, for the roll of the value. */
  roll: { segment: Segment; direction: 1 | -1; id: number } | null
}

export type FieldOptions = { order: Order; autoAdvance: boolean; wrap: boolean; namedMonth: boolean; monthNames: string[] }

export const emptyValues: Values = { day: null, month: null, year: null }
export const fieldState = (values: Values = emptyValues, active: Segment | null = null): FieldState => ({ values, active, buffer: '', correction: null, revision: 0, roll: null })

/** Sets one segment. A new month or year clamps the day to the length of the month (31 → 30 in April). */
function commit(state: FieldState, segment: Segment, value: number | null): FieldState {
  if (state.values[segment] === value) return state
  const values = { ...state.values, [segment]: value }
  let correction: Correction | null = null
  if (segment !== 'day' && values.day !== null && values.month !== null) {
    const max = monthLength(values.month, values.year)
    if (values.day > max) {
      correction = { from: values.day, to: max, month: values.month, year: values.year }
      values.day = max
    }
  }
  return { ...state, values, correction, revision: correction ? state.revision + 1 : state.revision }
}

/**
 * Ends typing in the focused segment. A year is only taken over when it is complete or left: while “2” is on its
 * way to “2028”, a 29 February must not be clamped because the year 2 is not a leap year.
 */
function settle(state: FieldState): FieldState {
  if (!state.buffer) return state
  if (state.active === 'year' && /^\d+$/.test(state.buffer)) {
    const year = Number(state.buffer)
    return { ...commit(state, 'year', year >= YEAR_MIN ? year : null), buffer: '' }
  }
  return { ...state, buffer: '' }
}

export function focusSegment(state: FieldState, segment: Segment): FieldState {
  if (state.active === segment) return state
  return { ...settle(state), active: segment, buffer: '' }
}

export const blurField = (state: FieldState): FieldState => (state.active === null ? state : { ...settle(state), active: null, buffer: '' })

function advance(state: FieldState, options: FieldOptions): FieldState {
  const order = ORDERS[options.order]
  const next = state.active ? order[order.indexOf(state.active) + 1] : undefined
  return next ? { ...state, active: next, buffer: '' } : { ...state, buffer: '' }
}

function stepBy(state: FieldState, segment: Segment, delta: number, options: FieldOptions): FieldState {
  const settled = settle(state)
  const { min, max } = bounds(segment, settled.values)
  const current = settled.values[segment]
  let value = current === null ? Math.min(max, Math.max(min, TODAY_VALUES[segment])) : current + delta
  if (value > max || value < min) {
    // The year counts on without wrapping: 9999 → 1 would be nonsense.
    if (options.wrap && segment !== 'year') value = ((((value - min) % (max - min + 1)) + (max - min + 1)) % (max - min + 1)) + min
    else value = Math.min(max, Math.max(min, value))
  }
  const next = commit(settled, segment, value)
  if (next === settled) return settled
  return { ...next, roll: { segment, direction: delta > 0 ? 1 : -1, id: (settled.roll?.id ?? 0) + 1 } }
}

function setLimit(state: FieldState, segment: Segment, limit: 'min' | 'max'): FieldState {
  const settled = settle(state)
  const next = commit(settled, segment, bounds(segment, settled.values)[limit])
  if (next === settled) return settled
  return { ...next, roll: { segment, direction: limit === 'max' ? 1 : -1, id: (settled.roll?.id ?? 0) + 1 } }
}

function typeDigit(state: FieldState, segment: Segment, digit: string, options: FieldOptions): FieldState {
  const { min, max } = bounds(segment, state.values)
  const length = DIGITS[segment]
  let text = /^\d+$/.test(state.buffer) ? state.buffer + digit : digit
  // A digit that cannot continue the number starts a new one: “1” then “3” in a month is March, not 13.
  if (text.length > length || Number(text) > max) text = digit
  if (Number(text) === 0 && text.length >= length) return state
  const number = Number(text)
  // Complete when no further digit fits: “4” in a day (40 > 31), “2” in a month (20 > 12), four digits of a year.
  const complete = text.length >= length || number * 10 > max
  if (!complete && segment === 'year') return { ...commit(state, 'year', null), buffer: text }
  const next = { ...commit(state, segment, number >= min ? number : null), buffer: complete ? '' : text }
  return complete && options.autoAdvance ? advance(next, options) : next
}

const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Typing the first letters of a month name: “a” is April, “au” August. */
function typeLetter(state: FieldState, letter: string, options: FieldOptions): FieldState {
  const names = options.monthNames.map(fold)
  const find = (prefix: string) => names.flatMap((name, index) => (name.startsWith(prefix) ? [index] : []))
  let text = /^\p{L}+$/u.test(state.buffer) ? state.buffer + fold(letter) : fold(letter)
  let matches = find(text)
  if (matches.length === 0) {
    text = fold(letter)
    matches = find(text)
  }
  if (matches.length === 0) return state
  const complete = matches.length === 1
  const next = { ...commit(state, 'month', matches[0] + 1), buffer: complete ? '' : text }
  return complete && options.autoAdvance ? advance(next, options) : next
}

/** The field's answer to a key in the focused segment, or `null` when the key is not the field's (Tab). */
export function pressKey(state: FieldState, key: string, options: FieldOptions): FieldState | null {
  const segment = state.active
  if (!segment) return null
  const order = ORDERS[options.order]
  const index = order.indexOf(segment)
  const previous = order[index - 1]
  const following = order[index + 1]
  switch (key) {
    case 'ArrowUp':
      return stepBy(state, segment, 1, options)
    case 'ArrowDown':
      return stepBy(state, segment, -1, options)
    case 'PageUp':
      return stepBy(state, segment, PAGE[segment], options)
    case 'PageDown':
      return stepBy(state, segment, -PAGE[segment], options)
    case 'Home':
      return setLimit(state, segment, 'min')
    case 'End':
      return setLimit(state, segment, 'max')
    case 'ArrowLeft':
      return previous ? focusSegment(state, previous) : settle(state)
    case 'ArrowRight':
      return following ? focusSegment(state, following) : settle(state)
    case 'Backspace':
      // Clears the segment; on an empty one it steps back to the previous segment.
      if (state.buffer || state.values[segment] !== null) return { ...commit(state, segment, null), buffer: '' }
      return previous ? focusSegment(state, previous) : state
    case 'Delete':
      return { ...commit(state, segment, null), buffer: '' }
  }
  if (SEPARATOR_KEYS.includes(key)) {
    const settled = settle(state)
    return settled.values[segment] !== null && following ? focusSegment(settled, following) : settled
  }
  if (/^\d$/.test(key)) return typeDigit(state, segment, key, options)
  if (segment === 'month' && options.namedMonth && /^\p{L}$/u.test(key)) return typeLetter(state, key, options)
  return null
}

/** Separators between the segments: the numeric forms 31/03/2027, 31.03.2027 (German), 03/31/2027, 2027-03-31. */
export function separators(order: Order, namedMonth: boolean, language: Language = getLanguage()): [string, string] {
  if (namedMonth) return order === 'mdy' ? [' ', ','] : order === 'dmy' && language === 'de' ? ['.', ' '] : [' ', ' ']
  if (order === 'ymd') return ['-', '-']
  return order === 'dmy' && language === 'de' ? ['.', '.'] : ['/', '/']
}

const complete = (values: Values): values is Record<Segment, number> => values.day !== null && values.month !== null && values.year !== null

/** “Wednesday, 31 March 2027” (“Wednesday, March 31, 2027” for the US order). */
export function formatLong(values: Record<Segment, number>, order: Order) {
  const vars = { weekday: t(WEEKDAYS[dayParts(dateIndex(values.year, values.month, values.day)).dow]), day: values.day, month: t(MONTHS[values.month - 1]), year: values.year }
  return order === 'mdy' ? t('{weekday}, {month} {day}, {year}', vars) : t('{weekday}, {day} {month} {year}', vars)
}

export function correctionText(correction: Correction) {
  const period = correction.month === 2 && correction.year !== null ? t('{month} {year}', { month: t(MONTHS[1]), year: correction.year }) : t(MONTHS[correction.month - 1])
  return t('Day changed to {day}: {period} has {count} days.', { day: correction.to, period, count: correction.to })
}

/* ———————————————————— Demonstration ———————————————————— */

/** The card starts with a date and the month selected, so the idle preview shows segments at a glance. */
const CARD_START: Values = { day: 31, month: 3, year: 2027 }

const segmentSelector = (segment: Segment) => `[data-demo="segment-${segment}"]`

export default function SegmentedDateFieldDemo(props: DemoProps<SegmentedDateFieldConfig>) {
  return props.variant === 'baseline' ? <TextFieldBaseline config={props.config} compact={props.size === 'card'} /> : <SegmentedField config={props.config} compact={props.size === 'card'} />
}

function Header() {
  return (
    // Secondary chrome: it gives way on short stages, so the notes below the field keep their room.
    <div className="mb-6 flex items-center gap-3 [@container_demo_(max-height:440px)]:hidden">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
        <BookUserIcon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold tracking-tight text-foreground">{t('Passport details')}</p>
        <p className="text-[12.5px] text-muted-foreground">{t('Required for international bookings')}</p>
      </div>
    </div>
  )
}

function SegmentedField({ config, compact }: { config: SegmentedDateFieldConfig; compact: boolean }) {
  const uid = useId()
  const reduced = useReducedMotionAlternative()
  const order = asOrder(config.order)
  const namedMonth = config.monthFormat === 'short'
  const segments = ORDERS[order]
  const [first, second] = separators(order, namedMonth)
  const options: FieldOptions = { order, autoAdvance: config.autoAdvance, wrap: config.wrap, namedMonth, monthNames: MONTHS.map((name) => t(name)) }

  const [state, setState] = useState<FieldState>(() => (compact ? fieldState(CARD_START, 'month') : fieldState()))
  const stateRef = useRef(state)
  const [announce, setAnnounce] = useState({ text: '', id: 0 })
  const [status, setStatus] = useState<'saved' | 'incomplete' | null>(null)
  const segmentRefs = useRef<Partial<Record<Segment, HTMLSpanElement | null>>>({})
  const valueRefs = useRef<Partial<Record<Segment, HTMLSpanElement | null>>>({})
  const flashRef = useRef<HTMLSpanElement>(null)
  const groupRef = useRef<HTMLFieldSetElement>(null)
  const wantFocus = useRef(false)

  const say = (text: string) => setAnnounce((current) => ({ text, id: current.id + 1 }))

  const update = (next: FieldState, moveFocus = true) => {
    const previous = stateRef.current
    if (next === previous) return
    stateRef.current = next
    setState(next)
    if (next.values !== previous.values) setStatus(null)
    if (next.revision !== previous.revision && next.correction) say(correctionText(next.correction))
    if (moveFocus && next.active && next.active !== previous.active) wantFocus.current = true
  }

  // Keyboard moves (auto-advance, arrows, Backspace) take the focus along: the real one, or the emulated one of a
  // demo that is driven without the page's focus.
  useLayoutEffect(() => {
    if (!wantFocus.current || !state.active) return
    wantFocus.current = false
    const element = segmentRefs.current[state.active]
    if (element && focusWithin(element) !== element) element.focus({ preventScroll: true })
  }, [state.active])

  // The value rolls in from the direction of the step; reduced motion swaps it at once.
  const rollId = state.roll?.id ?? 0
  const rolled = useRef(0)
  useLayoutEffect(() => {
    const roll = stateRef.current.roll
    if (!roll || roll.id === rolled.current) return
    rolled.current = roll.id
    if (reduced) return
    valueRefs.current[roll.segment]?.animate(
      [
        { transform: `translateY(${roll.direction > 0 ? 55 : -55}%)`, opacity: 0 },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }, [rollId, reduced])

  // A corrected day lights up briefly (colour only, also with reduced motion).
  useLayoutEffect(() => {
    if (state.revision === 0) return
    flashRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, easing: 'ease-out' })
  }, [state.revision])

  const focusOn = (segment: Segment) => {
    segmentRefs.current[segment]?.focus({ preventScroll: true })
    update(focusSegment(stateRef.current, segment), false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return
    let current = stateRef.current
    const own = (event.target as HTMLElement).closest<HTMLElement>('[data-segment]')?.dataset.segment as Segment | undefined
    if (!current.active && own) current = focusSegment(current, own)
    const next = pressKey(current, event.key, options)
    if (!next) return
    event.preventDefault()
    update(next)
  }

  const onPointerDown = (event: PointerEvent<HTMLFieldSetElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    const own = (event.target as HTMLElement).closest<HTMLElement>('[data-segment]')?.dataset.segment as Segment | undefined
    focusOn(own ?? segments.find((segment) => stateRef.current.values[segment] === null) ?? segments[0])
  }

  const onBlur = (event: FocusEvent<HTMLSpanElement>) => {
    if (!groupRef.current?.contains(event.relatedTarget as Node | null)) update(blurField(stateRef.current), false)
  }

  const submit = () => {
    const settled = blurField(stateRef.current)
    update(settled, false)
    if (complete(settled.values)) {
      setStatus('saved')
      say(t('Expiry date saved'))
    } else {
      setStatus('incomplete')
      say(t('Enter the full expiry date.'))
      focusOn(segments.find((segment) => settled.values[segment] === null) ?? segments[0])
    }
  }

  const { values, active, buffer, correction } = state
  const done = complete(values)
  const readout = done ? formatLong(values, order) : null
  const placeholder: Record<Segment, string> = { day: t('dd'), month: t('mm'), year: t('yyyy') }
  const names: Record<Segment, string> = { day: t('Day'), month: t('Month'), year: t('Year') }

  const shown = (segment: Segment) => {
    const value = values[segment]
    if (active === segment && buffer && /^\d+$/.test(buffer)) return { text: buffer, empty: false }
    if (value === null) return { text: placeholder[segment], empty: true }
    if (segment === 'year') return { text: String(value).padStart(4, '0'), empty: false }
    if (segment === 'month' && namedMonth) return { text: t(MONTHS_SHORT[value - 1]), empty: false }
    return { text: String(value).padStart(2, '0'), empty: false }
  }
  const valueText = (segment: Segment) => {
    const value = values[segment]
    if (active === segment && buffer && /^\d+$/.test(buffer)) return buffer
    if (value === null) return t('Empty')
    return segment === 'month' ? t(MONTHS[value - 1]) : String(value)
  }

  const labelId = `${uid}-label`
  const hintId = `${uid}-hint`
  const readoutId = `${uid}-readout`

  return (
    <div data-demo="screen" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('flex w-full flex-col', compact ? 'max-w-[300px] px-4' : 'max-w-[420px] px-8 @max-[519px]/demo:px-6')}>
        {compact ? null : <Header />}
        <div id={labelId} className={cn('font-medium text-foreground', compact ? 'text-[12.5px]' : 'text-[13.5px]')}>
          {t('Expiry date')}
        </div>
        {compact ? null : (
          <p id={hintId} className="mt-0.5 text-[12px] text-muted-foreground">
            {t('As printed on the photo page')}
          </p>
        )}
        <fieldset
          data-demo="field"
          aria-labelledby={labelId}
          aria-describedby={compact ? readoutId : `${hintId} ${readoutId}`}
          ref={groupRef}
          onPointerDown={onPointerDown}
          className={cn(
            'min-w-0 rounded-xl border bg-background shadow-xs transition-[border-color,box-shadow] duration-150',
            compact ? 'mt-1.5' : 'mt-2',
            active ? 'border-focus ring-[3px] ring-focus/20' : 'border-border',
          )}
        >
          {/* A fieldset cannot centre its content itself, so an inner row lays out the segments. */}
          <div className={cn('flex cursor-text items-center', compact ? 'h-[42px] px-2 text-[16px]' : 'h-[46px] px-2.5 text-[17px]')}>
            {segments.map((segment, index) => {
              const { text, empty } = shown(segment)
              const { min, max } = bounds(segment, values)
              const value = values[segment]
              const separator = index === 1 ? first : index === 2 ? second : null
              return (
                <Fragment key={segment}>
                  {separator === null ? null : separator === ' ' ? (
                    <span aria-hidden className="w-1.5 shrink-0" />
                  ) : (
                    <span aria-hidden className={cn('shrink-0 text-tertiary select-none', separator === ',' || (separator === '.' && namedMonth) ? 'pr-1.5' : 'px-0.5')}>
                      {separator}
                    </span>
                  )}
                  <span
                    ref={(element) => {
                      segmentRefs.current[segment] = element
                    }}
                    role="spinbutton"
                    tabIndex={0}
                    data-segment={segment}
                    data-demo={`segment-${segment}`}
                    data-active={active === segment || undefined}
                    aria-label={names[segment]}
                    aria-valuemin={min}
                    aria-valuemax={max}
                    aria-valuenow={value ?? undefined}
                    aria-valuetext={valueText(segment)}
                    onFocus={() => update(focusSegment(stateRef.current, segment), false)}
                    onBlur={onBlur}
                    onKeyDown={onKeyDown}
                    className={cn(
                      'relative inline-flex shrink-0 justify-center overflow-hidden rounded-md px-1 py-0.5 leading-snug tabular-nums outline-none select-none',
                      segment === 'year' ? 'min-w-[calc(4ch+0.5rem)]' : segment === 'month' && namedMonth ? 'min-w-[calc(3ch+0.5rem)]' : 'min-w-[calc(2ch+0.5rem)]',
                      active === segment ? 'bg-accent-blue/15 text-foreground ring-1 ring-accent-blue/45 ring-inset' : empty ? 'text-tertiary' : 'text-foreground',
                    )}
                  >
                    {segment === 'day' ? <span ref={flashRef} aria-hidden className="pointer-events-none absolute inset-0 rounded-md bg-[var(--highlight)] opacity-0" /> : null}
                    <span
                      ref={(element) => {
                        valueRefs.current[segment] = element
                      }}
                      className="relative"
                    >
                      {text}
                    </span>
                  </span>
                </Fragment>
              )
            })}
          </div>
        </fieldset>
        <div id={readoutId} data-demo="readout" className={cn('flex items-center gap-1.5', compact ? 'mt-2 min-h-5 text-[12.5px]' : 'mt-3 min-h-6 text-[13.5px]')}>
          {readout ? (
            <span key="readout" className={cn('flex min-w-0 items-center gap-1.5 font-medium text-foreground', !reduced && 'animate-rise-in')}>
              <CalendarCheck2Icon className="size-4 shrink-0 text-success" aria-hidden />
              <span className="truncate">{readout}</span>
            </span>
          ) : null}
        </div>
        <div data-demo="correction" className={cn('flex items-start gap-1.5 text-muted-foreground', compact ? 'mt-1 min-h-[30px] text-[11.5px] leading-[15px]' : 'mt-1.5 min-h-5 text-[12.5px] leading-5')}>
          {correction ? (
            <>
              <InfoIcon className={cn('shrink-0 text-accent-blue', compact ? 'mt-px size-3.5' : 'mt-0.5 size-4')} aria-hidden />
              <span key={state.revision} className={cn(!reduced && 'animate-fade-in')}>
                {correctionText(correction)}
              </span>
            </>
          ) : null}
        </div>
        {compact ? null : (
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-separator pt-4 [@container_demo_(max-height:440px)]:mt-3 [@container_demo_(max-height:440px)]:pt-3">
            <div data-demo="message" className="min-w-0 text-[12.5px]">
              {status === 'saved' ? (
                <span className="flex items-center gap-1.5 font-medium text-foreground">
                  <CheckIcon className="size-4 text-success" aria-hidden />
                  {t('Expiry date saved')}
                </span>
              ) : status === 'incomplete' ? (
                <span className="flex items-center gap-1.5 text-foreground">
                  <CircleAlertIcon className="size-4 text-destructive" aria-hidden />
                  {t('Enter the full expiry date.')}
                </span>
              ) : null}
            </div>
            <button
              type="button"
              data-demo="continue"
              onClick={submit}
              className="h-9 shrink-0 rounded-lg bg-primary px-4 text-[13px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {t('Continue')}
            </button>
          </div>
        )}
      </div>
      <output className="sr-only" aria-live="polite">
        <span key={announce.id}>{announce.text}</span>
      </output>
    </div>
  )
}

/* ———————————————————— Baseline: one free text field ———————————————————— */

/** The format a free text field asks for: DD/MM/YYYY (German TT.MM.JJJJ), MM/DD/YYYY or YYYY-MM-DD. */
export function formatPattern(order: Order, language: Language = getLanguage()) {
  const parts: Record<Segment, string> = { day: t('dd').toUpperCase(), month: t('mm').toUpperCase(), year: t('yyyy').toUpperCase() }
  return ORDERS[order].map((segment) => parts[segment]).join(separators(order, false, language)[0])
}

/** Reads free text in the given order; `null` when it is not a date that exists. */
export function parseFreeText(text: string, order: Order): Values | null {
  const parts = text.trim().split(/[\s./-]+/)
  if (parts.length !== 3 || parts.some((part) => !/^\d+$/.test(part))) return null
  const values = Object.fromEntries(ORDERS[order].map((segment, index) => [segment, Number(parts[index])])) as Record<Segment, number>
  return values.year >= YEAR_MIN && values.year <= YEAR_MAX && isValidDate(values.year, values.month - 1, values.day) ? values : null
}

function TextFieldBaseline({ config, compact }: { config: SegmentedDateFieldConfig; compact: boolean }) {
  const uid = useId()
  const order = asOrder(config.order)
  const format = formatPattern(order)
  const [text, setText] = useState('')
  const [message, setMessage] = useState<{ kind: 'error' | 'saved'; text: string } | null>(null)

  const submit = () => {
    if (!text.trim()) setMessage({ kind: 'error', text: t('Enter the expiry date.') })
    else if (!parseFreeText(text, order)) setMessage({ kind: 'error', text: t('Enter a real date in the format {format}.', { format }) })
    else setMessage({ kind: 'saved', text: t('Expiry date saved') })
  }

  const inputId = `${uid}-input`
  const errorId = `${uid}-error`
  const hintId = `${uid}-hint`
  const error = message?.kind === 'error'

  return (
    <div data-demo="screen" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('flex w-full flex-col', compact ? 'max-w-[300px] px-4' : 'max-w-[420px] px-8 @max-[519px]/demo:px-6')}>
        {compact ? null : <Header />}
        <label htmlFor={inputId} className={cn('font-medium text-foreground', compact ? 'text-[12.5px]' : 'text-[13.5px]')}>
          {t('Expiry date')}
        </label>
        {compact ? null : (
          <p id={hintId} className="mt-0.5 text-[12px] text-muted-foreground">
            {t('As printed on the photo page')}
          </p>
        )}
        <input
          id={inputId}
          data-demo="text-field"
          type="text"
          value={text}
          placeholder={format}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error || undefined}
          aria-describedby={[compact ? null : hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              submit()
            }
          }}
          className={cn(
            'w-full rounded-xl border bg-background text-foreground tabular-nums shadow-xs outline-none placeholder:text-tertiary focus-visible:border-focus focus-visible:ring-[3px] focus-visible:ring-focus/20',
            compact ? 'mt-1.5 h-11 px-3 text-[16px]' : 'mt-2 h-12 px-3.5 text-[17px]',
            error ? 'border-destructive' : 'border-border',
          )}
        />
        <div data-demo="message" className={cn('flex items-start gap-1.5', compact ? 'mt-2 min-h-[34px] text-[11.5px] leading-[15px]' : 'mt-3 min-h-11 text-[12.5px] leading-5')}>
          {message ? (
            <>
              {error ? <CircleAlertIcon className={cn('shrink-0 text-destructive', compact ? 'mt-px size-3.5' : 'mt-0.5 size-4')} aria-hidden /> : <CheckIcon className={cn('shrink-0 text-success', compact ? 'mt-px size-3.5' : 'mt-0.5 size-4')} aria-hidden />}
              <span id={error ? errorId : undefined} className="text-foreground">
                {message.text}
              </span>
            </>
          ) : null}
        </div>
        {compact ? null : (
          <div className="mt-3 flex items-center justify-end border-t border-separator pt-4 [@container_demo_(max-height:440px)]:mt-2 [@container_demo_(max-height:440px)]:pt-3">
            <button
              type="button"
              data-demo="continue"
              onClick={submit}
              className="h-9 rounded-lg bg-primary px-4 text-[13px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {t('Continue')}
            </button>
          </div>
        )}
      </div>
      <output className="sr-only" aria-live="polite">
        {message?.text ?? ''}
      </output>
    </div>
  )
}

/* ———————————————————— Script ———————————————————— */

/** What the script types: 31, then 3 (March, complete at once), then 2027. */
const TYPED: Record<Segment, string> = { day: '31', month: '3', year: '2027' }

/** “31/04/2027” in the configured order and separators: a date that does not exist. */
export function impossibleSample(order: Order, language: Language = getLanguage()) {
  const parts: Record<Segment, string> = { day: '31', month: '04', year: '2027' }
  return ORDERS[order].map((segment) => parts[segment]).join(separators(order, false, language)[0])
}

export const script: ScriptFactory<SegmentedDateFieldConfig> = (b, { config, variant, size }) => {
  const order = asOrder(config.order)
  const segments = ORDERS[order]

  if (variant === 'baseline') {
    const sample = impossibleSample(order)
    if (size === 'card') {
      return [
        b.pointer('mouse', { at: [0.82, 0.9] }),
        ...b.click('[data-demo="text-field"]', { moveDuration: 600 }),
        b.type('[data-demo="text-field"]', sample, { perChar: 75 }),
        b.key('Enter'),
        b.wait(1500),
        b.hidePointer(),
      ]
    }
    return [
      b.mark('Type'),
      b.caption('The text field accepts whatever is typed, even 31 April'),
      b.pointer('mouse', { at: [0.78, 0.88] }),
      ...b.click('[data-demo="text-field"]', { moveDuration: 800 }),
      b.type('[data-demo="text-field"]', sample, { perChar: 120 }),
      b.wait(500),
      b.mark('Submit'),
      b.caption('Only after submitting does it say that something is wrong'),
      ...b.click('[data-demo="continue"]', { moveDuration: 700 }),
      b.wait(300),
      b.notice('The message does not say what is wrong: April has only 30 days', { target: '[data-demo="message"]', placement: 'bottom', hold: 2400 }),
      b.wait(2400),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  if (size === 'card') {
    return [
      b.focus(segmentSelector('month')),
      b.wait(300),
      b.key('ArrowUp'),
      b.wait(1300),
      b.key('ArrowDown'),
      b.key('ArrowDown'),
      b.wait(1500),
    ]
  }

  const separatorKey = separators(order, false)[0]
  const typing: ScriptItem[] = []
  segments.forEach((segment, index) => {
    for (const digit of TYPED[segment]) typing.push(b.key(digit, { hold: 70 }))
    if (!config.autoAdvance && index < segments.length - 1) typing.push(b.key(separatorKey, { hold: 70 }))
    if (segment === 'month')
      typing.push(
        b.notice(config.autoAdvance ? '“3” can only mean March, so the field moves on at once' : 'Auto-advance is off: the separator key moves on to the next segment', {
          target: segmentSelector('month'),
          placement: 'bottom',
          hold: 2000,
        }),
      )
  })

  return [
    b.mark('Type'),
    b.caption(config.autoAdvance ? 'Type the date: each segment moves on once its value is complete' : 'Type the date, finishing each segment with the separator key'),
    b.pointer('mouse', { at: [0.78, 0.88] }),
    ...b.click(segmentSelector(segments[0]), { moveDuration: 800 }),
    ...typing,
    b.wait(400),
    b.notice('With every segment filled, the date is spelled out in words', { target: '[data-demo="readout"]', placement: 'bottom', hold: 2000 }),
    b.wait(1700),
    b.mark('Adjust'),
    b.caption('Arrow keys step the focused segment'),
    ...b.click(segmentSelector('month'), { moveDuration: 700 }),
    b.key('ArrowUp'),
    b.wait(300),
    b.notice('There is no 31 April: the day is clamped to 30, shown and announced', { target: '[data-demo="correction"]', placement: 'bottom', hold: 2400 }),
    b.wait(2300),
    b.hidePointer(),
    b.caption(null),
  ]
}
