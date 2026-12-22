import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { SlidersHorizontalIcon, XIcon } from 'lucide-react'
import { useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SideDrawerConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Order = { id: string; customer: string; status: string; method: string; region: string; age: number; amount: string }
type Filters = { status: string[]; method: string[]; range: string; region: string[] }

const ORDERS: Order[] = [
  { id: '#4821', customer: 'Brightwave Design', status: 'Paid', method: 'Card', region: 'Europe', age: 2, amount: '$1,240.00' },
  { id: '#4820', customer: 'Kestrel Logistics', status: 'Overdue', method: 'Invoice', region: 'North America', age: 41, amount: '$8,915.50' },
  { id: '#4819', customer: 'Orchard & Pine', status: 'Pending', method: 'Bank transfer', region: 'Europe', age: 5, amount: '$640.00' },
  { id: '#4818', customer: 'Lumen Labs', status: 'Paid', method: 'Card', region: 'Asia-Pacific', age: 9, amount: '$2,310.00' },
  { id: '#4817', customer: 'Harbor Coffee Co.', status: 'Overdue', method: 'Invoice', region: 'North America', age: 36, amount: '$425.75' },
  { id: '#4816', customer: 'Fieldnote Press', status: 'Refunded', method: 'Card', region: 'Europe', age: 18, amount: '$89.00' },
  { id: '#4815', customer: 'Nimbus Analytics', status: 'Paid', method: 'Bank transfer', region: 'Latin America', age: 27, amount: '$4,780.00' },
  { id: '#4814', customer: 'Atlas Outfitters', status: 'Pending', method: 'Card', region: 'Asia-Pacific', age: 1, amount: '$312.40' },
]

const STATUSES = ['Paid', 'Pending', 'Overdue', 'Refunded']
const METHODS = ['Card', 'Bank transfer', 'Invoice']
const REGIONS = ['Europe', 'North America', 'Asia-Pacific', 'Latin America']
const RANGES = [
  { value: 'any', label: 'Any time', days: Infinity },
  { value: '7', label: 'Last 7 days', days: 7 },
  { value: '30', label: 'Last 30 days', days: 30 },
]

const EMPTY: Filters = { status: [], method: [], range: 'any', region: [] }
const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [href], select, textarea, [tabindex]:not([tabindex="-1"])'
const RING = 'outline-2 outline-offset-2 outline-solid outline-focus'

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-')

function applyFilters(orders: Order[], f: Filters) {
  const days = RANGES.find((range) => range.value === f.range)?.days ?? Infinity
  return orders.filter(
    (o) => (!f.status.length || f.status.includes(o.status)) && (!f.method.length || f.method.includes(o.method)) && (!f.region.length || f.region.includes(o.region)) && o.age <= days,
  )
}

const countActive = (f: Filters) => f.status.length + f.method.length + f.region.length + (f.range === 'any' ? 0 : 1)

const STATUS_TONE: Record<string, string> = {
  Paid: 'bg-success/15 text-success-text',
  Pending: 'bg-chart-4/20 text-foreground',
  Overdue: 'bg-destructive/12 text-error-text',
  Refunded: 'bg-muted text-muted-foreground',
}

export default function SideDrawerDemo({ config, variant, size }: DemoProps<SideDrawerConfig>) {
  const baseline = variant === 'baseline'
  const compact = size === 'card'
  const uid = useId()
  const titleId = `${uid}-title`
  const reduced = useReducedMotionAlternative()
  const right = config.side === 'right'

  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)

  const [open, setOpen] = useState(false)
  const [applied, setApplied] = useState<Filters>(EMPTY)
  const [draft, setDraft] = useState<Filters>(EMPTY)
  const [announce, setAnnounce] = useState('')
  const [kbd, setKbd] = useState(false)
  const [focusId, setFocusId] = useState<string | null>(null)

  const track = (id: string) => ({
    onFocus: () => setFocusId(id),
    onBlur: () => setFocusId((current) => (current === id ? null : current)),
  })
  const ring = (id: string) => (kbd && focusId === id ? RING : '')

  const openPanel = () => {
    setDraft(applied)
    setOpen(true)
  }
  const close = useCallback(() => setOpen(false), [])

  useLayoutEffect(() => {
    if (open) {
      if (!baseline) panelRef.current?.focus({ preventScroll: true })
    } else if (wasOpen.current && !baseline) {
      triggerRef.current?.focus({ preventScroll: true })
    }
    wasOpen.current = open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const rows = useMemo(() => applyFilters(ORDERS, applied), [applied])
  const preview = useMemo(() => applyFilters(ORDERS, draft).length, [draft])
  const activeCount = countActive(applied)

  const toggle = (key: 'status' | 'method' | 'region', value: string) =>
    setDraft((current) => ({ ...current, [key]: current[key].includes(value) ? current[key].filter((v) => v !== value) : [...current[key], value] }))

  const apply = () => {
    setApplied(draft)
    const count = applyFilters(ORDERS, draft).length
    setAnnounce(t('Filters applied: {count} of {total} orders shown', { count, total: ORDERS.length }))
    close()
  }

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (baseline) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key !== 'Tab') return
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const target = event.target as HTMLElement
    if (event.shiftKey && (target === first || target === panelRef.current)) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    } else if (!event.shiftKey && target === last) {
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
  }

  const duration = reduced ? 120 : config.duration
  const panelWidth = compact ? 148 : config.width
  const hidden = right ? '100%' : '-100%'
  const buttonBase = 'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium outline-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus'
  const inputRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus'

  const section = (heading: string, key: string, body: React.ReactNode) => (
    <fieldset key={key} className={cn('min-w-0 border-0 p-0', compact ? 'mb-2' : 'mb-5')}>
      <legend className={cn('mb-1.5 font-semibold tracking-[0.06em] text-muted-foreground uppercase', compact ? 'text-[9.5px]' : 'text-[11px]')}>{t(heading)}</legend>
      <div className="flex flex-col">{body}</div>
    </fieldset>
  )

  const option = (key: 'status' | 'method' | 'region', value: string) => (
    <label key={value} className={cn('flex items-center gap-2.5', compact ? 'h-6 text-[11px]' : 'h-8 text-[13px]')}>
      <input
        type="checkbox"
        data-demo={`opt-${key}-${slug(value)}`}
        checked={draft[key].includes(value)}
        onChange={() => toggle(key, value)}
        {...track(`${key}-${value}`)}
        className={cn('size-4 accent-[var(--accent-blue)]', ring(`${key}-${value}`), inputRing)}
      />
      {t(value)}
    </label>
  )

  const panelInner = (
    <>
      <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-9 px-3' : 'h-14 px-5')}>
        <h3 id={titleId} className={cn('font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[15px]')}>
          {t('Filters')}
        </h3>
        <button
          type="button"
          data-demo="close"
          aria-label={t('Close filters')}
          onClick={close}
          {...track('close')}
          className={cn(buttonBase, 'size-7 text-muted-foreground', ring('close'))}
        >
          <XIcon className="size-4" aria-hidden />
        </button>
      </div>
      <div data-demo="panel-body" className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain', compact ? 'px-3 pt-2' : 'px-5 pt-4')}>
        {section('Status', 'status', STATUSES.map((value) => option('status', value)))}
        {!compact
          ? [
              section('Payment method', 'method', METHODS.map((value) => option('method', value))),
              section(
                'Date range',
                'range',
                RANGES.map((range) => (
                  <label key={range.value} className="flex h-8 items-center gap-2.5 text-[13px]">
                    <input
                      type="radio"
                      name={`${uid}-range`}
                      data-demo={`opt-range-${range.value}`}
                      checked={draft.range === range.value}
                      onChange={() => setDraft((current) => ({ ...current, range: range.value }))}
                      {...track(`range-${range.value}`)}
                      className={cn('size-4 accent-[var(--accent-blue)]', ring(`range-${range.value}`), inputRing)}
                    />
                    {t(range.label)}
                  </label>
                )),
              ),
              section('Region', 'region', REGIONS.map((value) => option('region', value))),
            ]
          : section('Payment method', 'method', METHODS.slice(0, 2).map((value) => option('method', value)))}
      </div>
      <div className={cn('flex shrink-0 items-center justify-between gap-2 border-t border-separator', compact ? 'h-10 px-3' : 'h-[60px] px-5')}>
        <button
          type="button"
          data-demo="reset"
          onClick={() => setDraft(EMPTY)}
          {...track('reset')}
          className={cn(buttonBase, 'text-muted-foreground', compact ? 'h-7 px-2 text-[11px]' : 'h-9 px-3 text-[13px]', ring('reset'))}
        >
          {t('Reset')}
        </button>
        <button
          type="button"
          data-demo="apply"
          onClick={apply}
          {...track('apply')}
          className={cn(buttonBase, 'bg-primary text-primary-foreground', compact ? 'h-7 px-2.5 text-[11px]' : 'h-9 px-4 text-[13px]', ring('apply'))}
        >
          {compact ? t('Apply') : t.n(preview, 'Show {count} order', 'Show {count} orders')}
        </button>
      </div>
    </>
  )

  const list = (
    <div className={cn('flex min-w-0 flex-1 flex-col', compact ? 'px-3 pt-2.5' : 'px-8 pt-6 @max-[559px]/demo:px-4 @max-[559px]/demo:pt-4')}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className={cn('truncate font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[17px]')}>{t('Orders')}</h2>
          <p className={cn('truncate text-muted-foreground', compact ? 'text-[10.5px]' : 'mt-0.5 text-[12.5px]')}>
            {t('{count} of {total} orders', { count: rows.length, total: ORDERS.length })}
          </p>
        </div>
        <button
          ref={triggerRef}
          type="button"
          data-demo="trigger"
          aria-expanded={open}
          aria-controls={baseline ? undefined : `${uid}-panel`}
          onClick={() => (baseline && open ? close() : openPanel())}
          {...track('trigger')}
          className={cn(buttonBase, 'shrink-0 border border-border bg-card', compact ? 'h-7 px-2 text-[11.5px]' : 'h-9 px-3.5 text-[13px]', ring('trigger'))}
        >
          <SlidersHorizontalIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
          {t('Filters')}
          {activeCount > 0 ? (
            <span className="ml-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground tabular-nums">{activeCount}</span>
          ) : null}
        </button>
      </div>
      <ul aria-label={t('Orders')} className={cn('flex min-h-0 flex-col overflow-hidden', compact ? 'mt-2' : 'mt-4')}>
        {rows.slice(0, compact ? 4 : 8).map((order) => (
          <li key={order.id} className={cn('flex shrink-0 items-center gap-3 border-b border-separator', compact ? 'h-8' : 'h-[46px] [@container_demo_(max-height:440px)]:h-9')}>
            <span className={cn('shrink-0 text-muted-foreground tabular-nums', compact ? 'w-9 text-[10.5px]' : 'w-12 text-[12px]')}>{order.id}</span>
            <span className={cn('min-w-0 flex-1 truncate font-medium', compact ? 'text-[11.5px]' : 'text-[13px]')}>{order.customer}</span>
            <span className={cn('shrink-0 rounded-full px-2 py-0.5 font-medium', STATUS_TONE[order.status], compact ? 'text-[9.5px]' : 'text-[11.5px]')}>{t(order.status)}</span>
            {!compact ? <span className="hidden w-[84px] shrink-0 text-right text-[12.5px] text-muted-foreground tabular-nums @xl:block">{t(order.amount)}</span> : null}
          </li>
        ))}
        {rows.length === 0 ? <li className="py-8 text-center text-[13px] text-muted-foreground">{t('No orders match these filters.')}</li> : null}
      </ul>
    </div>
  )

  const panelClass = cn('flex flex-col bg-popover text-popover-foreground outline-none', right ? 'border-l' : 'border-r', 'border-border')

  return (
    <div
      className={cn('relative flex size-full overflow-hidden bg-card text-foreground', baseline && (right ? 'flex-row' : 'flex-row-reverse'))}
      onKeyDownCapture={() => setKbd(true)}
      onPointerDownCapture={() => setKbd(false)}
    >
      <div data-demo="page" inert={open && !baseline} className="flex min-w-0 flex-1">
        {list}
      </div>

      {baseline ? (
        open ? (
          <div
            data-demo="panel"
            className={cn(panelClass, 'shrink-0', !compact && 'w-[min(var(--panel-w),62%)] @max-[559px]/demo:w-[min(var(--panel-w),50%)]')}
            style={compact ? { width: 120 } : ({ '--panel-w': `${config.width}px` } as React.CSSProperties)}
          >
            {panelInner}
          </div>
        ) : null
      ) : (
        <>
          <div
            data-demo="scrim"
            aria-hidden="true"
            onClick={close}
            className="absolute inset-0 bg-black"
            style={{ opacity: open ? config.scrim / 100 : 0, pointerEvents: open ? 'auto' : 'none', transition: `opacity ${duration}ms linear` }}
          />
          <div
            ref={panelRef}
            id={`${uid}-panel`}
            data-demo="panel"
            data-state={open ? 'open' : 'closed'}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            onKeyDown={onPanelKeyDown}
            className={cn(panelClass, 'absolute inset-y-0 shadow-dialog', right ? 'right-0' : 'left-0')}
            style={{
              width: panelWidth,
              maxWidth: '88%',
              transform: open ? 'none' : `translateX(${reduced ? '0%' : hidden})`,
              opacity: reduced ? (open ? 1 : 0) : 1,
              visibility: open ? 'visible' : 'hidden',
              pointerEvents: open ? 'auto' : 'none',
              transition: reduced
                ? `opacity ${duration}ms linear, visibility 0s linear ${open ? 0 : duration}ms`
                : `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${open ? 0 : duration}ms`,
            }}
          >
            {panelInner}
          </div>
        </>
      )}

      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

const TRIGGER = '[data-demo="trigger"]'

export const script: ScriptFactory<SideDrawerConfig> = (b, { config, size, variant }) => {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.7] }),
      ...b.click(TRIGGER, { moveDuration: 650 }),
      b.wait(600),
      ...b.click('[data-demo="opt-status-overdue"]', { moveDuration: 600 }),
      ...b.click('[data-demo="apply"]', { moveDuration: 500 }),
      b.wait(1100),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Open'),
      b.caption('The panel appears instantly and pushes the page aside'),
      b.pointer('mouse', { at: [0.5, 0.6] }),
      ...b.click(TRIGGER, { moveDuration: 900 }),
      b.notice('No transition and no scrim: the list is squeezed and the page keeps shifting', { hold: 2200 }),
      b.wait(900),
      ...b.click('[data-demo="opt-status-overdue"]', { moveDuration: 700 }),
      b.scroll('[data-demo="panel-body"]', { to: 'end', duration: 900 }),
      b.key('Escape'),
      b.wait(700),
      b.caption('Escape does nothing; the only way out is the close button'),
      ...b.click('[data-demo="close"]', { moveDuration: 800 }),
      b.wait(1000),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Open'),
    b.caption('Open the filter panel from the toolbar'),
    b.pointer('mouse', { at: [0.5, 0.6] }),
    ...b.click(TRIGGER, { moveDuration: 900 }),
    b.wait(450),
    b.notice(config.duration > 0 ? 'The panel slides in over a scrim; the list behind it stays in place' : 'The panel appears over a scrim; the list behind it stays in place', { hold: 2200 }),
    ...b.click('[data-demo="opt-status-overdue"]', { moveDuration: 700 }),
    b.mark('Scroll'),
    b.caption('The panel scrolls on its own; the page behind does not'),
    b.scroll('[data-demo="panel-body"]', { to: 'end', duration: 1100 }),
    b.wait(250),
    ...b.click('[data-demo="apply"]', { moveDuration: 700 }),
    b.notice('Applying closes the panel and the list is filtered', { hold: 1800 }),
    b.wait(700),
    b.mark('Dismiss'),
    b.caption('Escape, the close button or a click on the scrim dismiss it'),
    ...b.click(TRIGGER, { moveDuration: 800 }),
    b.wait(500),
    b.key('Escape'),
    b.notice('Focus returns to the Filters button', { target: TRIGGER, placement: 'bottom', hold: 1700 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}
