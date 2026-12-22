import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { CheckIcon, ChevronDownIcon, GlobeIcon } from 'lucide-react'
import { focusWithin, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ComboboxConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

export type ZoneOption = { id: string; label: string; offset: string; group: string; keywords: string }

export const GROUPS = ['Americas', 'Europe', 'Africa', 'Asia & Pacific'] as const

export const OPTIONS: ZoneOption[] = [
  { id: 'los-angeles', label: 'Los Angeles', offset: 'UTC−8', group: 'Americas', keywords: 'pacific' },
  { id: 'denver', label: 'Denver', offset: 'UTC−7', group: 'Americas', keywords: 'mountain' },
  { id: 'chicago', label: 'Chicago', offset: 'UTC−6', group: 'Americas', keywords: 'central' },
  { id: 'new-york', label: 'New York', offset: 'UTC−5', group: 'Americas', keywords: 'eastern' },
  { id: 'toronto', label: 'Toronto', offset: 'UTC−5', group: 'Americas', keywords: 'eastern' },
  { id: 'sao-paulo', label: 'São Paulo', offset: 'UTC−3', group: 'Americas', keywords: 'brasilia' },
  { id: 'london', label: 'London', offset: 'UTC+0', group: 'Europe', keywords: 'greenwich' },
  { id: 'lisbon', label: 'Lisbon', offset: 'UTC+0', group: 'Europe', keywords: 'western european' },
  { id: 'berlin', label: 'Berlin', offset: 'UTC+1', group: 'Europe', keywords: 'central european' },
  { id: 'paris', label: 'Paris', offset: 'UTC+1', group: 'Europe', keywords: 'central european' },
  { id: 'helsinki', label: 'Helsinki', offset: 'UTC+2', group: 'Europe', keywords: 'eastern european' },
  { id: 'istanbul', label: 'Istanbul', offset: 'UTC+3', group: 'Europe', keywords: 'turkey' },
  { id: 'lagos', label: 'Lagos', offset: 'UTC+1', group: 'Africa', keywords: 'west africa' },
  { id: 'cairo', label: 'Cairo', offset: 'UTC+2', group: 'Africa', keywords: 'egypt' },
  { id: 'nairobi', label: 'Nairobi', offset: 'UTC+3', group: 'Africa', keywords: 'east africa' },
  { id: 'dubai', label: 'Dubai', offset: 'UTC+4', group: 'Asia & Pacific', keywords: 'gulf' },
  { id: 'mumbai', label: 'Mumbai', offset: 'UTC+5:30', group: 'Asia & Pacific', keywords: 'india' },
  { id: 'singapore', label: 'Singapore', offset: 'UTC+8', group: 'Asia & Pacific', keywords: '' },
  { id: 'tokyo', label: 'Tokyo', offset: 'UTC+9', group: 'Asia & Pacific', keywords: 'japan' },
  { id: 'sydney', label: 'Sydney', offset: 'UTC+11', group: 'Asia & Pacific', keywords: 'australia' },
  { id: 'auckland', label: 'Auckland', offset: 'UTC+13', group: 'Asia & Pacific', keywords: 'new zealand' },
]

export type MatchMode = 'contains' | 'starts-with'

/** The [start, end) range of `label` matched by `query`, or null. Only the label is highlighted. */
export function matchRange(label: string, query: string, mode: MatchMode): [number, number] | null {
  const q = query.trim().toLowerCase()
  if (!q) return null
  const index = label.toLowerCase().indexOf(q)
  if (index === -1) return null
  if (mode === 'starts-with' && index !== 0) return null
  return [index, index + q.length]
}

/** Options that match `query` (matched against the label as shown). An empty query returns the full list. */
export function filterOptions(options: ZoneOption[], query: string, mode: MatchMode): ZoneOption[] {
  const q = query.trim().toLowerCase()
  if (!q) return options
  return options.filter((option) => {
    if (matchRange(t(option.label), q, mode)) return true
    return mode === 'contains' && option.keywords.includes(q)
  })
}

function Highlight({ label, query, mode, enabled }: { label: string; query: string; mode: MatchMode; enabled: boolean }) {
  const range = enabled ? matchRange(label, query, mode) : null
  if (!range) return <>{label}</>
  return (
    <>
      {label.slice(0, range[0])}
      <mark data-demo="match" className="rounded-[3px] bg-accent-blue/20 px-px font-semibold text-foreground">
        {label.slice(range[0], range[1])}
      </mark>
      {label.slice(range[1])}
    </>
  )
}

export const steps: StepDefinition[] = [
  { title: 'Collapsed field', description: 'A text input with role="combobox". aria-expanded is false and the list is not shown.', highlight: '[data-demo="input"]', property: 'aria-expanded="false"' },
  { title: 'Open the list', description: 'Clicking the field or pressing ArrowDown opens the popup. The input keeps focus the whole time.', highlight: '[data-demo="listbox"]', property: 'aria-expanded="true"' },
  { title: 'Type to filter', description: 'Each character narrows the list and highlights the matching characters. Groups without matches disappear.', highlight: '[data-demo="listbox"]', property: 'filter(options, query)' },
  { title: 'Move the active option', description: 'ArrowDown moves a visual highlight; DOM focus stays in the input and aria-activedescendant points to the option.', highlight: '[data-demo="option-tokyo"]', property: 'aria-activedescendant' },
  { title: 'Select', description: 'Enter commits the active option. The popup closes and the field shows the chosen value.', highlight: '[data-demo="input"]', property: 'value = "Tokyo"' },
]

const STEP_STATE: Array<{ open: boolean; text: string; dirty: boolean; active: string | null; value: string | null }> = [
  { open: false, text: '', dirty: false, active: null, value: null },
  { open: true, text: '', dirty: false, active: null, value: null },
  { open: true, text: 'to', dirty: true, active: null, value: null },
  { open: true, text: 'to', dirty: true, active: 'tokyo', value: null },
  { open: false, text: 'Tokyo', dirty: false, active: null, value: 'tokyo' },
]

export default function ComboboxDemo({ config, mode, step, variant, size }: DemoProps<ComboboxConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)

  const [text, setText] = useState('')
  const [dirty, setDirty] = useState(false)
  const [open, setOpen] = useState(compact && variant === 'enhanced')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [value, setValue] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)
  const [announce, setAnnounce] = useState('')

  const matchMode = config.matchMode as MatchMode
  const results = useMemo(() => (dirty ? filterOptions(OPTIONS, text, matchMode) : OPTIONS), [dirty, text, matchMode])
  const query = dirty ? text : ''
  const groups = useMemo(
    () => GROUPS.map((group) => ({ group, items: results.filter((option) => option.group === group) })).filter((entry) => entry.items.length > 0),
    [results],
  )
  const selected = OPTIONS.find((option) => option.id === value) ?? null
  const activeIndex = results.findIndex((option) => option.id === activeId)
  const rowHeight = compact ? 28 : 36
  const listboxId = `${uid}-listbox`
  const optionDomId = (id: string) => `${uid}-option-${id}`

  const commit = (option: ZoneOption) => {
    setValue(option.id)
    setText(t(option.label))
    setDirty(false)
    setOpen(false)
    setActiveId(null)
    setAnnounce(t('{zone}, {offset}, selected', { zone: t(option.label), offset: option.offset }))
  }

  const announceResults = (list: ZoneOption[]) =>
    setAnnounce(list.length === 0 ? t('No matches') : t.n(list.length, '{count} time zone available', '{count} time zones available'))

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value
    setText(next)
    setDirty(true)
    setActiveId(null)
    setOpen(true)
    announceResults(filterOptions(OPTIONS, next, matchMode))
  }

  const move = (delta: 1 | -1) => {
    if (results.length === 0) return
    if (!open) {
      setOpen(true)
      const current = value ? results.findIndex((option) => option.id === value) : -1
      const index = current !== -1 ? current : delta === 1 ? 0 : results.length - 1
      setActiveId(results[index].id)
      return
    }
    let index = activeIndex + delta
    if (activeIndex === -1) index = delta === 1 ? 0 : results.length - 1
    else if (index < 0 || index >= results.length) index = config.wrap ? (index + results.length) % results.length : activeIndex
    setActiveId(results[index].id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        move(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        move(-1)
        break
      case 'Enter':
        if (open && activeIndex >= 0) {
          event.preventDefault()
          commit(results[activeIndex])
        }
        break
      case 'Escape':
        event.preventDefault()
        if (open) {
          setOpen(false)
          setActiveId(null)
        } else {
          // A second Escape clears the field.
          setText('')
          setDirty(false)
          setValue(null)
          setAnnounce(t('Selection cleared'))
        }
        break
      default:
    }
  }

  const revert = () => {
    setOpen(false)
    setActiveId(null)
    setDirty(false)
    setText(selected ? t(selected.label) : '')
  }

  useDemoApi({
    pick: (id: string) => {
      const option = OPTIONS.find((entry) => entry.id === id)
      if (option) commit(option)
    },
    reset: () => {
      setValue(null)
      setText('')
      setDirty(false)
    },
  })

  // Deterministic Step Through: apply the stage through the same state variables.
  useEffect(() => {
    if (mode !== 'step') return
    const state = STEP_STATE[Math.min(Math.max(step, 0), STEP_STATE.length - 1)]
    setOpen(state.open)
    setText(t(state.text))
    setDirty(state.dirty)
    setActiveId(state.active)
    setValue(state.value)
  }, [mode, step])

  // Keep the active option inside the scrolling list (own container only, never the page).
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list || !open || !activeId) return
    const element = list.querySelector<HTMLElement>(`[data-option-id="${activeId}"]`)
    if (!element) return
    const top = element.offsetTop
    const bottom = top + element.offsetHeight
    if (top < list.scrollTop) list.scrollTop = top - (activeIndex === 0 ? 40 : 4)
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 4
  }, [activeId, open, activeIndex])

  const onRootPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!open && !focused) return
    if (fieldRef.current?.contains(event.target as Node)) return
    revert()
    focusWithin(fieldRef.current)?.blur()
    setFocused(false)
  }

  const maxHeight = compact ? 82 : config.maxVisible * rowHeight
  const transition = reduced ? 'opacity 120ms linear' : 'opacity 140ms linear, transform 180ms cubic-bezier(0.22, 1, 0.36, 1)'

  if (variant === 'baseline') return <BaselineSelect compact={compact} />

  return (
      <div data-demo="window" className="relative size-full overflow-hidden bg-card" onPointerDown={onRootPointerDown}>
        <div className={cn('mx-auto flex flex-col', compact ? 'w-full px-4 pt-3' : 'w-[420px] max-w-full px-6 pt-9')}>
          {!compact ? (
            <div className="mb-5">
              <div className="text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('New meeting')}</div>
              <div className="mt-0.5 text-[17px] font-semibold tracking-tight text-foreground">{t('Weekly Sync')}</div>
            </div>
          ) : null}
          <label htmlFor={`${uid}-input`} className={cn('font-medium text-foreground', compact ? 'mb-1 text-[11.5px]' : 'mb-1.5 text-[12.5px]')}>
            {t('Time zone')}
          </label>
          <div className="relative">
            <div
              ref={fieldRef}
              data-demo="field"
              data-focused={focused}
              className={cn(
                'flex items-center rounded-lg border bg-card shadow-xs transition-colors duration-150',
                compact ? 'h-8 gap-1.5 pl-2' : 'h-10 gap-2 pl-3',
                focused ? 'border-focus ring-2 ring-focus/30' : 'border-border',
              )}
            >
              <GlobeIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
              <input
                ref={inputRef}
                id={`${uid}-input`}
                data-demo="input"
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={open && activeId ? optionDomId(activeId) : undefined}
                autoComplete="off"
                spellCheck={false}
                placeholder={t('Search time zones')}
                value={text}
                onChange={onChange}
                onKeyDown={onKeyDown}
                onClick={() => {
                  if (!open) {
                    setOpen(true)
                    announceResults(results)
                  }
                }}
                onFocus={() => {
                  setFocused(true)
                  if (config.openOnFocus && !open) setOpen(true)
                }}
                onBlur={(event) => {
                  if (fieldRef.current?.contains(event.relatedTarget as Node | null)) return
                  setFocused(false)
                  revert()
                }}
                className={cn('min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-tertiary', compact ? 'text-[12px]' : 'text-[13.5px]')}
              />
              {selected && !dirty ? (
                <span data-demo="offset" className={cn('shrink-0 text-muted-foreground tabular-nums', compact ? 'text-[11px]' : 'text-[12px]')}>
                  {selected.offset}
                </span>
              ) : null}
              <button
                type="button"
                tabIndex={-1}
                aria-label={t('Show all time zones')}
                aria-expanded={open}
                aria-controls={listboxId}
                data-demo="toggle"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setOpen((value) => !value)
                  inputRef.current?.focus({ preventScroll: true })
                }}
                className={cn('flex shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none', compact ? 'mr-0.5 size-6' : 'mr-1 size-7')}
              >
                <ChevronDownIcon className={cn('size-3.5 transition-transform duration-150', open && !reduced && 'rotate-180')} aria-hidden />
              </button>
            </div>

            <div
              data-demo="popup"
              data-state={open ? 'open' : 'closed'}
              className="absolute inset-x-0 z-20 rounded-xl bg-popover p-1 shadow-popover ring-1 ring-border"
              style={{
                top: (compact ? 32 : 40) + 6,
                opacity: open ? 1 : 0,
                visibility: open ? 'visible' : 'hidden',
                transform: open || reduced ? 'translateY(0)' : 'translateY(-4px)',
                transition: `${transition}, visibility 0s linear ${open ? 0 : 180}ms`,
              }}
              onMouseDown={(event) => event.preventDefault()}
            >
              <div
                ref={listRef}
                id={listboxId}
                role="listbox"
                aria-label={t('Time zones')}
                data-demo="listbox"
                hidden={results.length === 0}
                className="relative overflow-y-auto overscroll-contain"
                style={{ maxHeight }}
              >
                {groups.map(({ group, items }) => (
                  <Fragment key={group}>
                    <div role="group" aria-labelledby={`${uid}-group-${group}`}>
                      <div id={`${uid}-group-${group}`} role="presentation" className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">
                        {t(group)}
                      </div>
                      {items.map((option) => {
                        const isActive = option.id === activeId
                        const isSelected = option.id === value
                        return (
                          <div
                            key={option.id}
                            id={optionDomId(option.id)}
                            role="option"
                            aria-selected={isActive}
                            data-option-id={option.id}
                            data-demo={`option-${option.id}`}
                            data-selected={isSelected}
                            onPointerMove={() => {
                              if (!isActive) setActiveId(option.id)
                            }}
                            onClick={() => commit(option)}
                            className={cn(
                              'flex cursor-default items-center gap-2 rounded-lg px-2.5 select-none',
                              compact ? 'h-7 text-[12px]' : 'h-9 text-[13px]',
                              isActive && 'bg-muted',
                            )}
                          >
                            <span className="min-w-0 flex-1 truncate">
                              <Highlight label={t(option.label)} query={query} mode={matchMode} enabled={config.highlightMatches} />
                              {isSelected ? <span className="sr-only"> {t('(current selection)')}</span> : null}
                            </span>
                            <span className="text-[11.5px] text-muted-foreground tabular-nums">{option.offset}</span>
                            <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden>
                              {isSelected ? <CheckIcon className="size-3.5 text-accent-blue-text" /> : null}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </Fragment>
                ))}
              </div>
              {results.length === 0 ? (
                <div data-demo="empty" className={cn('flex flex-col items-center text-center', compact ? 'px-3 py-3' : 'px-4 py-5')}>
                  <div className={cn('font-medium text-foreground', compact ? 'text-[12px]' : 'text-[13px]')}>{t('No matches')}</div>
                  <div className="text-[11.5px] text-muted-foreground">{t('Nothing is named “{query}”. Check the spelling or try a city.', { query: text.trim() })}</div>
                </div>
              ) : null}
            </div>
          </div>

          {!compact ? <MeetingRows selected={selected} /> : null}
        </div>
        <div className="sr-only" role="status" aria-live="polite">
          {announce}
        </div>
      </div>
  )
}

function MeetingRows({ selected }: { selected: ZoneOption | null }) {
  return (
    <div className="mt-4 flex flex-col gap-3 [@container_demo_(max-height:459px)]:mt-3 [@container_demo_(max-height:459px)]:gap-2">
      {[
        ['Repeats', 'Every Monday'],
        ['Reminder', '10 minutes before'],
        ['Attendees', '6 people'],
      ].map(([name, text]) => (
        <div key={name} className="flex h-9 items-center justify-between rounded-lg border border-separator px-3 text-[12.5px] [@container_demo_(max-height:459px)]:h-8">
          <span className="text-muted-foreground">{t(name)}</span>
          <span className="text-foreground">{t(text)}</span>
        </div>
      ))}
      <div data-demo="summary" className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2.5 text-[12.5px] [@container_demo_(max-height:459px)]:py-2">
        <span className="text-muted-foreground">{t('Mondays at 10:00')}</span>
        <span className={cn('font-medium', selected ? 'text-foreground' : 'text-tertiary')}>{selected ? `${t(selected.label)} · ${selected.offset}` : t('No time zone selected')}</span>
      </div>
    </div>
  )
}

function BaselineSelect({ compact }: { compact: boolean }) {
  const uid = useId()
  const [value, setValue] = useState('')
  const selected = OPTIONS.find((option) => option.id === value) ?? null
  const selectRef = useRef<HTMLSelectElement>(null)
  // A listbox-style select shows no selection only when its selectedIndex is -1.
  useLayoutEffect(() => {
    if (!value && selectRef.current) selectRef.current.selectedIndex = -1
  }, [value])
  useDemoApi({
    pick: (id: string) => setValue(id),
    reset: () => setValue(''),
  })
  return (
    <div className="relative size-full overflow-hidden bg-card">
      <div className={cn('mx-auto flex flex-col', compact ? 'w-full px-4 pt-3' : 'w-[420px] max-w-full px-6 pt-9')}>
        {!compact ? (
          <div className="mb-5">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('New meeting')}</div>
            <div className="mt-0.5 text-[17px] font-semibold tracking-tight text-foreground">{t('Weekly Sync')}</div>
          </div>
        ) : null}
        <label htmlFor={`${uid}-select`} className={cn('font-medium text-foreground', compact ? 'mb-1 text-[11.5px]' : 'mb-1.5 text-[12.5px]')}>
          {t('Time zone')}
        </label>
        <select
          ref={selectRef}
          id={`${uid}-select`}
          data-demo="input"
          size={compact ? 5 : 8}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className={cn('w-full rounded-lg border border-border bg-card p-1 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'text-[12px]' : 'text-[13px] [@container_demo_(max-height:469px)]:h-[120px] [@container_demo_(max-height:459px)]:h-[104px]')}
        >
          {GROUPS.map((group) => (
            <optgroup key={group} label={t(group)}>
              {OPTIONS.filter((option) => option.group === group).map((option) => (
                <option key={option.id} value={option.id} data-demo={`option-${option.id}`}>
                  {t(option.label)} ({option.offset})
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {!compact ? <MeetingRows selected={selected} /> : null}
      </div>
    </div>
  )
}

const INPUT = '[data-demo="input"]'
const opt = (id: string) => `[data-demo="option-${id}"]`

export const script: ScriptFactory<ComboboxConfig> = (b, { config, size, variant }) => {
  if (variant === 'baseline') {
    return [
      b.mark('Scroll'),
      b.caption('A native list shows every zone — you scroll and scan'),
      b.pointer('mouse', { at: [0.7, 0.8] }),
      b.moveTo(INPUT, { duration: 800 }),
      b.scroll(INPUT, { to: 'end', duration: size === 'card' ? 1200 : 1800 }),
      b.wait(300),
      b.scroll(INPUT, { to: 260, duration: 900 }),
      b.call(({ api }) => (api.pick as (id: string) => void)('tokyo'), { duration: 1100 }),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.85] }),
      ...b.click(INPUT, { moveDuration: 600 }),
      b.type(INPUT, 'to', { perChar: 140 }),
      b.wait(500),
      b.key('ArrowDown'),
      b.key('ArrowDown'),
      b.key('Enter'),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Open'),
    b.caption('Focus the field — the list opens below it'),
    b.pointer('mouse', { at: [0.8, 0.8] }),
    ...b.click(INPUT, { moveDuration: 850 }),
    b.notice('aria-expanded flips to true; the input keeps focus while the list is open', { hold: 1900 }),
    b.wait(900),
    b.mark('Filter'),
    b.caption(config.highlightMatches ? 'Typing filters the list and highlights the matching characters' : 'Typing filters the list'),
    b.type(INPUT, 'to', { perChar: 150 }),
    b.notice(config.highlightMatches ? 'Groups with no matches disappear; the match is highlighted' : 'Groups with no matches disappear', { target: opt('tokyo'), placement: 'auto', hold: 1900 }),
    b.wait(900),
    b.mark('Keyboard'),
    b.caption('ArrowDown moves the active option, Enter selects it'),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.notice('Focus stays in the input — aria-activedescendant points at the highlighted option', { target: opt('tokyo'), placement: 'auto', hold: 1500 }),
    b.wait(900),
    b.key('Enter'),
    b.wait(700),
    b.mark('Edge cases'),
    b.caption('No match shows an explicit empty state; Escape closes, a second Escape clears'),
    b.clear(INPUT),
    b.type(INPUT, 'zz', { perChar: 130 }),
    b.wait(900),
    b.key('Escape'),
    b.key('Escape'),
    b.wait(400),
    b.type(INPUT, 'ber', { perChar: 130 }),
    b.key('ArrowDown'),
    b.key('Enter'),
    b.notice('The chosen zone is shown in the field with its offset', { target: '[data-demo="field"]', placement: 'auto', hold: 1700 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}
