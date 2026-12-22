import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { ArrowDownLeftIcon, ArrowUpRightIcon } from 'lucide-react'
import { showsFocus } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { activeLocale } from '@/i18n'
import type { VirtualizedListConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const MERCHANTS = ['Cedar & Co. Coffee', 'Northline Transit', 'Greenfield Market', 'Pixel Forge Software', 'Harborview Rentals', 'Lumen Utilities', 'Bluebird Pharmacy', 'Atlas Cloud Services', 'Willow Books', 'Summit Fitness', 'Fable Cinemas', 'Orchard Bakery', 'Meridian Insurance', 'Tandem Cycles']
const CATEGORIES = ['Food & drink', 'Transport', 'Groceries', 'Software', 'Housing', 'Utilities', 'Health', 'Entertainment']
const BASE_TIME = Date.UTC(2026, 11, 18, 17, 40)
/** Formatters in the demo's language, created once per language: the baseline formats up to 1,000 rows per render. */
const formatters = new Map<string, { stamp: Intl.DateTimeFormat; money: Intl.NumberFormat; int: Intl.NumberFormat }>()
function fmt() {
  const locale = activeLocale()
  let found = formatters.get(locale)
  if (!found) {
    found = {
      stamp: new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }),
      money: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }),
      int: new Intl.NumberFormat(locale),
    }
    formatters.set(locale, found)
  }
  return found
}

function transaction(index: number) {
  const hash = Math.imul(index + 1, 2654435761) >>> 0
  const credit = index % 7 === 3
  const cents = (hash % 24000) + 350
  return {
    id: `TX-${String(100000 + index).slice(1)}`,
    merchant: credit ? 'Payment received' : MERCHANTS[hash % MERCHANTS.length],
    category: credit ? 'Income' : CATEGORIES[(hash >>> 8) % CATEGORIES.length],
    amount: (credit ? 1 : -1) * (credit ? cents * 3 : cents) / 100,
    when: fmt().stamp.format(new Date(BASE_TIME - index * 11 * 60_000)),
  }
}

const BASELINE_CAP = 1000

function Row({ index, rowH, compact, active, ring, id, count, style }: { index: number; rowH: number; compact: boolean; active: boolean; ring: boolean; id: string; count: number; style?: CSSProperties }) {
  const tx = transaction(index)
  const two = rowH >= 40 && !compact
  return (
    <div
      id={id}
      role="option"
      aria-selected={active}
      aria-posinset={index + 1}
      aria-setsize={count}
      data-index={index}
      className={cn('flex items-center gap-3 border-b border-separator px-3', active && 'bg-accent-blue/10', active && ring && 'outline-2 -outline-offset-2 outline-solid outline-focus')}
      style={{ height: rowH, ...style }}
    >
      <span className={cn('shrink-0 text-muted-foreground tabular-nums', compact ? 'w-10 text-[8px]' : 'w-[58px] text-[11.5px]')}>{tx.id}</span>
      <span className="min-w-0 flex-1">
        <span className={cn('block truncate text-foreground', compact ? 'text-[10px]' : 'text-[13px] font-medium')}>{t(tx.merchant)}</span>
        {two ? (
          <span className="block truncate text-[11.5px] text-muted-foreground">
            {t(tx.category)} · {tx.when}
          </span>
        ) : null}
      </span>
      <span className={cn('flex shrink-0 items-center gap-1 tabular-nums', tx.amount > 0 ? 'text-success-text' : 'text-foreground', compact ? 'text-[10px]' : 'text-[13px] font-medium')}>
        {compact ? null : tx.amount > 0 ? <ArrowDownLeftIcon aria-hidden className="size-3" /> : <ArrowUpRightIcon aria-hidden className="size-3 text-muted-foreground" />}
        {fmt().money.format(tx.amount)}
      </span>
    </div>
  )
}

export default function VirtualizedListDemo({ config, variant, size }: DemoProps<VirtualizedListConfig>) {
  const compact = size === 'card'
  const virtual = variant === 'enhanced'
  const uid = useId()
  const labelId = `${uid}-label`
  const rowH = compact ? Math.min(config.rowHeight, 24) : config.rowHeight
  const total = config.itemCount
  const count = virtual ? total : Math.min(total, compact ? 400 : BASELINE_CAP)

  const scrollerRef = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewH, setViewH] = useState(300)
  const [activeRaw, setActive] = useState(0)
  // A lowered item count must not leave the active row beyond the end.
  const active = Math.min(activeRaw, count - 1)
  const [focused, setFocused] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const activeRef = useRef(0)
  activeRef.current = active

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    setViewH(scroller.clientHeight)
    const observer = new ResizeObserver(() => setViewH(scroller.clientHeight))
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [])

  const firstVisible = Math.max(0, Math.floor(scrollTop / rowH))
  const lastVisible = Math.min(count - 1, Math.ceil((scrollTop + viewH) / rowH) - 1)
  const start = virtual ? Math.max(0, firstVisible - config.overscan) : 0
  const end = virtual ? Math.min(count - 1, lastVisible + config.overscan) : count - 1
  const indices: number[] = []
  for (let i = start; i <= end; i++) indices.push(i)
  const pinned = virtual && (active < start || active > end)
  if (pinned) indices.push(active)
  const mounted = indices.length

  const reveal = (index: number) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const top = index * rowH
    if (top < scroller.scrollTop) scroller.scrollTop = top
    else if (top + rowH > scroller.scrollTop + scroller.clientHeight) scroller.scrollTop = top + rowH - scroller.clientHeight
  }
  const move = (next: number) => {
    const index = Math.max(0, Math.min(count - 1, next))
    setActive(index)
    reveal(index)
  }
  const page = Math.max(1, Math.floor(viewH / rowH) - 1)

  const onKeyDown = (event: KeyboardEvent) => {
    setKeyboard(true)
    const handlers: Record<string, () => void> = {
      ArrowDown: () => move(activeRef.current + 1),
      ArrowUp: () => move(activeRef.current - 1),
      PageDown: () => move(activeRef.current + page),
      PageUp: () => move(activeRef.current - page),
      Home: () => move(0),
      End: () => move(count - 1),
    }
    const handler = handlers[event.key]
    if (!handler) return
    event.preventDefault()
    handler()
  }

  const rowId = (index: number) => `${uid}-row-${index}`
  const int = fmt().int
  const stat = (label: string, value: string) => (
    <div className="flex items-baseline justify-between gap-2 border-b border-separator py-1.5 last:border-b-0">
      <dt className="text-[12px] text-muted-foreground">{t(label)}</dt>
      <dd className="text-[12.5px] font-medium text-foreground tabular-nums">{value}</dd>
    </div>
  )

  const visibleCount = Math.max(0, lastVisible - firstVisible + 1)
  const above = virtual ? firstVisible - start : 0
  const below = virtual ? end - lastVisible : 0
  const markerTop = (start / count) * 100
  const markerH = Math.max(1.5, (mounted / count) * 100)

  const list = (
    <div
      ref={scrollerRef}
      data-demo="scroller"
      role="listbox"
      tabIndex={0}
      aria-labelledby={labelId}
      aria-activedescendant={indices.includes(active) ? rowId(active) : undefined}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      onKeyDown={onKeyDown}
      onPointerDown={() => setKeyboard(false)}
      onFocus={(event) => {
        setFocused(true)
        if (showsFocus(event.currentTarget)) setKeyboard(true)
      }}
      onBlur={() => setFocused(false)}
      className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain bg-card outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
    >
      {virtual ? (
        <div role="presentation" className="relative" style={{ height: count * rowH }}>
          {indices.map((index) => (
            <Row key={index} index={index} rowH={rowH} compact={compact} count={count} id={rowId(index)} active={focused && index === active} ring={keyboard} style={{ position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${index * rowH}px)` }} />
          ))}
        </div>
      ) : (
        indices.map((index) => <Row key={index} index={index} rowH={rowH} compact={compact} count={count} id={rowId(index)} active={focused && index === active} ring={keyboard} />)
      )}
    </div>
  )

  if (compact) {
    return (
      <div className="relative flex size-full flex-col overflow-hidden p-2.5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-md">
          <div className="flex h-7 shrink-0 items-center justify-between border-b border-separator px-3">
            <span id={labelId} className="text-[10px] font-semibold text-foreground">
              {t('Transactions')}
            </span>
            <span data-demo="rendered" className="rounded-full bg-accent-blue/10 px-2 py-0.5 text-[9px] font-medium text-accent-blue-text tabular-nums">
              {t('{mounted} rendered of {total}', { mounted: int.format(mounted), total: int.format(total) })}
            </span>
          </div>
          {list}
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden p-5 @max-[559px]/demo:p-3">
      <div className="flex h-full max-h-[440px] w-[min(780px,100%)] gap-3 @max-[559px]/demo:gap-2">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md">
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-separator px-3">
            <h2 id={labelId} className="shrink-0 text-[14px] font-semibold tracking-tight text-foreground">
              {t('Transactions')}
            </h2>
            <span className="truncate pl-2 text-[11.5px] text-muted-foreground @max-[559px]/demo:hidden">{virtual ? t('Use ↑ ↓ after focusing the list') : t('Every row is in the DOM')}</span>
          </div>
          {list}
        </div>
        <aside data-demo="panel" aria-label={t('Render window')} className="flex w-[210px] shrink-0 flex-col rounded-2xl border border-border bg-card p-3 shadow-md @max-[559px]/demo:w-[190px] @max-[559px]/demo:p-2.5">
          <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Render window')}</div>
          <div data-demo="rendered" className="mt-2 flex items-baseline gap-1.5">
            <span className={cn('text-[28px] leading-none font-semibold tracking-tight tabular-nums', virtual ? 'text-accent-blue-text' : 'text-warning-text')}>{int.format(mounted)}</span>
            <span className="text-[12px] text-muted-foreground tabular-nums">{t('rows of {total}', { total: int.format(total) })}</span>
          </div>
          <div className="mt-0.5 text-[11.5px] text-muted-foreground">{virtual ? t('Rendered rows (in the DOM)') : count < total ? t('Rendered rows, capped at {cap}', { cap: int.format(BASELINE_CAP) }) : t('Rendered rows (in the DOM)')}</div>
          <div className="mt-3 flex min-h-0 flex-1 gap-3 @max-[559px]/demo:mt-2">
            <div aria-hidden className="relative w-2.5 shrink-0 rounded-full bg-muted @max-[559px]/demo:hidden" data-demo="minimap">
              <div className="absolute inset-x-0 rounded-full bg-accent-blue" style={{ top: `${markerTop}%`, height: `${markerH}%`, minHeight: 3 }} />
            </div>
            <dl className="m-0 min-w-0 flex-1">
              {stat('Mounted range', mounted ? `#${int.format(start + 1)}–${int.format(end + 1)}` : '–')}
              {stat('Visible rows', int.format(visibleCount))}
              {stat('Overscan', virtual ? t('{above} above · {below} below', { above, below }) : t('none'))}
              {stat('Row height', `${rowH} px`)}
              {stat('Scroll height', `${int.format(count * rowH)} px`)}
              {stat('Active row', `#${int.format(active + 1)}`)}
            </dl>
          </div>
          <p className="mt-2 text-[11.5px] leading-snug text-muted-foreground">
            {virtual ? t('{count} rows are represented only by the spacer height.', { count: int.format(total - mounted) }) : t('Cost grows with the row count: this is why the baseline is capped.')}
          </p>
        </aside>
      </div>
    </div>
  )
}

const LIST = '[data-demo="scroller"]'

export const script: ScriptFactory<VirtualizedListConfig> = (b, { config, variant, size }) => {
  const compact = size === 'card'
  const far = Math.round(config.itemCount * config.rowHeight * 0.42)
  const plain = variant === 'baseline'
  if (compact) {
    return [
      b.pointer('mouse', { at: [0.7, 0.65] }),
      b.scroll(LIST, { to: far, duration: 1700 }),
      b.wait(400),
      b.scroll(LIST, { to: 'end', duration: 1200 }),
      b.wait(400),
    ]
  }
  return [
    b.mark('Scroll'),
    b.caption(plain ? 'Every row exists in the DOM, even the ones far from the viewport' : 'Only the rows near the viewport are rendered'),
    b.pointer('mouse', { at: [0.4, 0.55] }),
    b.wait(500),
    b.scroll(LIST, { to: far, duration: 2600 }),
    b.notice(plain ? 'The count is constant but large: the browser lays out every row' : 'The mounted range follows the scroll position; the count stays small', { target: '[data-demo="rendered"]', placement: 'left', hold: 2600 }),
    b.wait(500),
    b.scroll(LIST, { to: 'end', duration: 1800 }),
    b.wait(400),
    b.mark('Keyboard'),
    b.caption('Arrow keys move the active row and keep it in view'),
    b.focus(LIST),
    b.key('Home'),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.key('PageDown'),
    b.notice('The active row stays mounted even if it leaves the window', { target: '[data-demo="scroller"]', placement: 'right', hold: 2200 }),
    b.key('End'),
    b.wait(900),
    b.caption(null),
  ]
}
