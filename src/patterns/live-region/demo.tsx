import { useId, useRef, useState } from 'react'
import { AlertCircleIcon, LoaderCircleIcon, SearchIcon, ShoppingBagIcon } from 'lucide-react'
import { useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { LiveRegionConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const PRODUCTS = [
  { name: 'Ceramic Pour-Over Set', price: '$48' },
  { name: 'Ceramic Mug Pair', price: '$32' },
  { name: 'Walnut Desk Shelf', price: '$89' },
  { name: 'Linen Throw Blanket', price: '$64' },
  { name: 'Cast Iron Skillet', price: '$55' },
  { name: 'Glass Water Carafe', price: '$28' },
  { name: 'Wool Felt Coasters', price: '$18' },
  { name: 'Brass Desk Lamp', price: '$120' },
  { name: 'Cedar Storage Box', price: '$42' },
  { name: 'Stoneware Dinner Plate', price: '$24' },
  { name: 'Cotton Tea Towel Set', price: '$22' },
  { name: 'Oak Serving Board', price: '$38' },
]

type Entry = { id: number; kind: 'polite' | 'assertive' | 'silent'; role: string; text: string }

export const steps: StepDefinition[] = [
  { title: 'Visual update only', description: 'The cart badge changes. A sighted user sees it at once; a screen reader user gets no signal because focus did not move.', highlight: '[data-demo="cart"]', property: 'visual change, no announcement' },
  { title: 'Polite region', description: 'The same update is written into an existing role="status" region. It is announced when the user is idle, without interrupting speech.', highlight: '[data-demo="log"]', property: 'role="status" · aria-live="polite"' },
  { title: 'Debounced results', description: 'While typing, the list updates on every keystroke, but the result count is announced once after typing pauses.', highlight: '[data-demo="filter"]', property: 'debounce → one announcement' },
  { title: 'Assertive error', description: 'A failed save is critical: role="alert" interrupts and is announced immediately.', highlight: '[data-demo="error-slot"]', property: 'role="alert" · aria-live="assertive"' },
]

const STEP_LOG: Entry[][] = [
  [{ id: 1, kind: 'silent', role: '', text: 'Cart badge: 1' }],
  [{ id: 1, kind: 'polite', role: 'status', text: 'Ceramic Pour-Over Set added to cart. 1 item in cart.' }],
  [{ id: 2, kind: 'polite', role: 'status', text: '2 results' }, { id: 1, kind: 'polite', role: 'status', text: 'Ceramic Pour-Over Set added to cart. 1 item in cart.' }],
  [{ id: 3, kind: 'assertive', role: 'alert', text: 'Couldn’t save changes. Check your connection.' }, { id: 2, kind: 'polite', role: 'status', text: '2 results' }, { id: 1, kind: 'polite', role: 'status', text: 'Ceramic Pour-Over Set added to cart. 1 item in cart.' }],
]

const STEP_COUNTS = [{ updates: 1, spoken: 0 }, { updates: 1, spoken: 1 }, { updates: 6, spoken: 2 }, { updates: 7, spoken: 3 }]

const DOT = { polite: 'bg-accent-blue', assertive: 'bg-error', silent: 'bg-muted-foreground/50' } as const

export default function LiveRegionDemo({ config, variant, mode, step, size }: DemoProps<LiveRegionConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const announces = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const [cart, setCart] = useState(0)
  const [query, setQuery] = useState('')
  const [politeText, setPoliteText] = useState('')
  const [alertText, setAlertText] = useState('')
  const [saving, setSaving] = useState(false)
  const [log, setLog] = useState<Entry[]>([])
  const [counts, setCounts] = useState({ updates: 0, spoken: 0 })
  const idRef = useRef(0)
  const pending = useRef<(() => void) | null>(null)
  const errorRole = config.errorMode === 'status' ? 'status' : 'alert'

  const isStep = mode === 'step'
  const entries = isStep ? STEP_LOG[Math.min(step, STEP_LOG.length - 1)].map((entry) => ({ ...entry, text: t(entry.text) })) : log
  const shownCart = isStep ? 1 : cart
  const shownQuery = isStep && step >= 2 ? 'ceram' : query
  const shownError = isStep ? step >= 3 : alertText !== ''

  const results = PRODUCTS.filter((product) => product.name.toLowerCase().includes(shownQuery.trim().toLowerCase()))
  const rows = results.slice(0, compact ? 3 : 5)

  const record = (text: string, kind: 'polite' | 'assertive') => {
    idRef.current += 1
    const entry: Entry = announces
      ? { id: idRef.current, kind, role: kind === 'assertive' && errorRole === 'alert' ? 'alert' : 'status', text }
      : { id: idRef.current, kind: 'silent', role: '', text }
    setLog((current) => [entry, ...current].slice(0, compact ? 3 : 5))
    if (announces) setCounts((current) => ({ ...current, spoken: current.spoken + 1 }))
  }

  /** What the polite region holds. The same text again changes nothing in it, and so nothing is announced. */
  const polite = useRef('')
  const announcePolite = (text: string) => {
    if (announces) {
      if (text === polite.current) return
      polite.current = text
      setPoliteText(text)
    }
    record(text, 'polite')
  }

  const add = (name: string) => {
    const next = cart + 1
    setCart(next)
    setCounts((current) => ({ ...current, updates: current.updates + 1 }))
    announcePolite(t.n(next, '{name} added to cart. {count} item in cart.', '{name} added to cart. {count} items in cart.', { name }))
  }

  const onFilter = (value: string) => {
    setQuery(value)
    setCounts((current) => ({ ...current, updates: current.updates + 1 }))
    pending.current?.()
    const count = PRODUCTS.filter((product) => product.name.toLowerCase().includes(value.trim().toLowerCase())).length
    const text = count === 0 ? t('No results') : t.n(count, '{count} result', '{count} results')
    const run = () => {
      pending.current = null
      announcePolite(text)
    }
    if (config.debounceMs <= 0) {
      run()
      return
    }
    pending.current = timers.after(config.debounceMs, run)
  }

  const save = () => {
    if (saving) return
    setSaving(true)
    setAlertText('')
    setCounts((current) => ({ ...current, updates: current.updates + 1 }))
    timers.after(600, () => {
      setSaving(false)
      const text = t('Couldn’t save changes. Check your connection.')
      setAlertText(text)
      record(text, errorRole === 'alert' ? 'assertive' : 'polite')
    })
  }

  const countLabel = shownQuery.trim() ? t.n(results.length, '{count} result', '{count} results') : t('{count} products', { count: PRODUCTS.length })
  const errorMessage = t('Couldn’t save changes. Check your connection.')

  return (
    <div className={cn('relative size-full', compact ? 'p-2' : 'p-4')}>
      <div className={cn('flex size-full overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]')}>
        <div className={cn('flex min-w-0 flex-1 flex-col', compact ? 'gap-1.5 p-2.5' : 'gap-3 p-5 @max-[639px]/demo:gap-2 @max-[639px]/demo:p-3.5')} data-demo="app">
          <div className="flex items-center justify-between gap-2">
            <h2 className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[11px]' : 'text-[15px] whitespace-nowrap')}>{compact ? 'Market' : 'Northwind Market'}</h2>
            <span data-demo="cart" className={cn('inline-flex items-center gap-1.5 rounded-lg bg-muted font-medium text-foreground', compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2.5 py-1.5 text-xs')}>
              <ShoppingBagIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
              {t('Cart')}
              <span className={cn('inline-flex items-center justify-center rounded-full bg-foreground font-semibold text-background tabular-nums', compact ? 'min-w-3.5 px-1 text-[8px]' : 'min-w-5 px-1.5 text-[11px]')}>{shownCart}</span>
            </span>
          </div>

          <div data-demo="filter">
            <label htmlFor={`${uid}-filter`} className="sr-only">{t('Filter products')}</label>
            <div className={cn('flex items-center gap-2 rounded-lg border border-border bg-background px-2.5 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-solid focus-within:outline-focus', compact ? 'h-6' : 'h-9')}>
              <SearchIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3' : 'size-4')} aria-hidden />
              <input
                id={`${uid}-filter`}
                data-demo="filter-input"
                value={shownQuery}
                readOnly={isStep}
                onChange={(event) => onFilter(event.target.value)}
                placeholder={t('Filter products')}
                autoComplete="off"
                className={cn('min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground', compact ? 'text-[10px]' : 'text-[13px]')}
              />
              {compact && !shownQuery.trim() ? null : <span className={cn('shrink-0 text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-xs')} data-demo="result-count">{countLabel}</span>}
            </div>
          </div>

          <ul className={cn('divide-y divide-border overflow-hidden rounded-xl border border-border bg-background', !compact && '[@container_demo_(max-height:520px)]:[&>li:nth-child(n+5)]:hidden [@container_demo_(max-height:440px)]:[&>li:nth-child(n+4)]:hidden')}>
            {rows.map((product) => (
              <li key={product.name} className={cn('flex items-center justify-between gap-2', compact ? 'px-2 py-1' : 'px-3.5 py-2')}>
                <div className="min-w-0">
                  <div className={cn('truncate font-medium text-foreground', compact ? 'text-[10px]' : 'text-[13px]')}>{product.name}</div>
                  {compact ? null : <div className="text-xs text-muted-foreground tabular-nums">{t(product.price)}</div>}
                </div>
                <button
                  type="button"
                  data-demo={`add-${PRODUCTS.indexOf(product)}`}
                  onClick={() => add(product.name)}
                  className={cn('shrink-0 rounded-md border border-border bg-card font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-focus', compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-3 py-1 text-xs')}
                >
                  {t('Add')}
                </button>
              </li>
            ))}
            {rows.length === 0 ? <li className={cn('text-muted-foreground', compact ? 'px-2 py-2 text-[10px]' : 'px-3.5 py-4 text-[13px]')}>{t('No products match your filter.')}</li> : null}
          </ul>

          <div className="mt-auto flex flex-col gap-2">
            {/* The alert region exists before its content so the insertion is announced. */}
            <div data-demo="error-slot" role={announces && shownError ? errorRole : undefined} aria-live={announces ? (errorRole === 'alert' ? 'assertive' : 'polite') : undefined} aria-atomic={announces ? true : undefined} className="min-h-0">
              {shownError ? (
                <div className={cn('flex items-center gap-2 rounded-lg bg-error/10 font-medium text-foreground', compact ? 'px-2 py-1 text-[9px]' : 'px-3 py-2 text-xs')}>
                  <AlertCircleIcon className={cn('shrink-0 text-error', compact ? 'size-3' : 'size-4')} aria-hidden />
                  {announces && alertText ? alertText : errorMessage}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              data-demo="save"
              onClick={save}
              aria-busy={saving}
              className={cn('inline-flex items-center justify-center gap-1.5 self-start rounded-lg bg-foreground font-semibold text-background outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus', compact ? 'px-2 py-1 text-[10px]' : 'px-3.5 py-2 text-[13px]')}
            >
              {saving && !reduced ? <LoaderCircleIcon className="size-3.5 animate-spin" aria-hidden /> : null}
              {saving ? t('Saving…') : t('Save changes')}
            </button>
          </div>

          {announces ? (
            <div role="status" aria-live="polite" aria-atomic="true" className="sr-only" data-demo="polite-region">{politeText}</div>
          ) : null}
        </div>

        <aside
          data-demo="log"
          aria-label={t('Simulated announcement log')}
          className={cn('flex shrink-0 flex-col border-l border-border bg-muted/50', compact ? 'w-[44%] gap-1 p-2' : 'w-[300px] gap-2.5 p-4 @max-[639px]/demo:w-[190px] @max-[639px]/demo:gap-2 @max-[639px]/demo:p-3')}
        >
          <div>
            <div className={cn('font-semibold text-foreground', compact ? 'text-[10px] leading-tight' : 'text-[13px]')}>{compact ? t('Simulated announcements') : t('Simulated announcement log')}</div>
            {compact ? null : <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground @max-[639px]/demo:hidden">{t('A simulation of what the live regions announce. Real screen reader output varies.')}</p>}
          </div>
          <ol className={cn('flex min-h-0 flex-1 flex-col', compact ? 'gap-1' : 'gap-1.5 @max-[639px]/demo:[&>li:nth-child(n+4)]:hidden')} aria-hidden>
            {entries.map((entry) => (
              <li key={entry.id} className={cn('rounded-lg bg-card shadow-[var(--ring-card)]', compact ? 'px-1.5 py-1' : 'px-2.5 py-2')}>
                <div className={cn('flex items-center gap-1.5 font-medium text-muted-foreground', compact ? 'text-[8px]' : 'text-[10px]')}>
                  <span className={cn('size-1.5 rounded-full', DOT[entry.kind])} />
                  {entry.kind === 'silent' ? t('Silent') : entry.kind === 'assertive' ? t('Assertive') : t('Polite')}
                  {entry.role ? <span className="font-mono">{`· role=“${entry.role}”`}</span> : null}
                </div>
                <div className={cn('mt-0.5 leading-snug text-foreground', compact ? 'line-clamp-2 text-[9px]' : 'text-xs')}>
                  {entry.kind === 'silent' ? <span className="text-muted-foreground">{t('Nothing announced · {text}', { text: entry.text })}</span> : t('“{text}”', { text: entry.text })}
                </div>
              </li>
            ))}
            {entries.length === 0 ? <li className={cn('text-muted-foreground', compact ? 'text-[9px]' : 'text-xs')}>{t('Nothing has been announced yet.')}</li> : null}
          </ol>
          {compact ? null : (
            <div className="flex items-center justify-between rounded-lg bg-card px-2.5 py-1.5 @max-[639px]/demo:flex-col @max-[639px]/demo:items-start @max-[639px]/demo:gap-0.5 text-[11px] text-muted-foreground tabular-nums shadow-[var(--ring-card)]" data-demo="counts">
              <span>{t.rich('Visual updates <b>{count}</b>', { b: (children) => <b className="font-semibold text-foreground">{children}</b> }, { count: isStep ? STEP_COUNTS[Math.min(step, 3)].updates : counts.updates })}</span>
              <span>{t.rich('Announcements <b>{count}</b>', { b: (children) => <b className="font-semibold text-foreground">{children}</b> }, { count: isStep ? STEP_COUNTS[Math.min(step, 3)].spoken : counts.spoken })}</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

export const script: ScriptFactory<LiveRegionConfig> = (b, { config, variant, size }) => {
  const silent = variant === 'baseline'
  const wait = config.debounceMs + 500
  /** Milliseconds between two keys. A pause that is not longer holds nothing back. */
  const perChar = 110
  const held = config.debounceMs > perChar
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.3, 0.8] }),
      b.wait(300),
      ...b.click('[data-demo="add-0"]', { moveDuration: 500 }),
      b.wait(700),
      b.type('[data-demo="filter-input"]', 'cer', { perChar: 90 }),
      b.wait(wait),
      ...b.click('[data-demo="save"]', { moveDuration: 500 }),
      b.wait(1300),
    ]
  }
  return [
    b.mark('Add to cart'),
    b.caption(silent ? 'The badge changes, but nothing is announced' : 'A status update is written into a polite live region'),
    b.pointer('mouse', { at: [0.4, 0.85] }),
    ...b.click('[data-demo="add-0"]', { moveDuration: 700 }),
    b.notice(silent ? 'Visual only: screen reader users get no feedback' : 'Announced politely, without moving focus', { target: '[data-demo="log"]', placement: 'left', hold: 2400 }),
    b.wait(1400),
    b.mark('Filter results'),
    b.caption(silent ? 'The list changes with every keystroke, silently' : held ? 'Rapid updates are debounced into one announcement' : 'The result count is announced while the typing goes on'),
    b.moveTo('[data-demo="filter-input"]', { duration: 600 }),
    b.type('[data-demo="filter-input"]', 'ceram', { perChar }),
    b.wait(wait),
    b.notice(silent ? 'No result count is announced' : held ? 'Five keystrokes, one announcement' : 'Five keystrokes, three announcements: every new number is spoken', { target: '[data-demo="counts"]', placement: 'top', hold: 2400 }),
    b.wait(900),
    b.mark('Error'),
    b.caption(silent ? 'A failed save is only shown visually' : config.errorMode === 'status' ? 'Errors use role="status" so they wait for the speech in progress' : 'Errors use role="alert" so they interrupt immediately'),
    ...b.click('[data-demo="save"]', { moveDuration: 700 }),
    b.wait(1500),
    b.notice(silent ? 'The error is invisible to assistive technology' : config.errorMode === 'status' ? 'Polite: spoken when the screen reader is free' : 'Assertive: spoken straight away', { target: '[data-demo="error-slot"]', placement: 'top', hold: 2400 }),
    b.wait(1400),
    b.caption(null),
  ]
}
