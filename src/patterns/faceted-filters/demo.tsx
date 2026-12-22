import { useId, useLayoutEffect, useRef, useState } from 'react'
import { CheckIcon, StarIcon, XIcon } from 'lucide-react'
import { captureLayout, screenScale, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatCurrency, formatNumber } from '@/i18n'
import type { FacetedFiltersConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Product = { id: string; name: string; brand: string; type: string; price: number; rating: number }

const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Studio 700', brand: 'Aurelle', type: 'Over-ear', price: 249, rating: 4.7 },
  { id: 'p2', name: 'Studio 300', brand: 'Aurelle', type: 'Over-ear', price: 129, rating: 4.4 },
  { id: 'p3', name: 'Pulse', brand: 'Aurelle', type: 'In-ear', price: 79, rating: 4.2 },
  { id: 'p4', name: 'Air', brand: 'Aurelle', type: 'On-ear', price: 99, rating: 4.1 },
  { id: 'p5', name: 'K1', brand: 'Kestrel', type: 'Over-ear', price: 329, rating: 4.8 },
  { id: 'p6', name: 'K1 Lite', brand: 'Kestrel', type: 'Over-ear', price: 189, rating: 4.5 },
  { id: 'p7', name: 'Tune', brand: 'Kestrel', type: 'In-ear', price: 59, rating: 4.0 },
  { id: 'p8', name: 'Core', brand: 'Kestrel', type: 'In-ear', price: 149, rating: 4.4 },
  { id: 'p9', name: 'Summit', brand: 'Northpeak', type: 'Over-ear', price: 279, rating: 4.6 },
  { id: 'p10', name: 'Ridge', brand: 'Northpeak', type: 'On-ear', price: 119, rating: 4.3 },
  { id: 'p11', name: 'Trail', brand: 'Northpeak', type: 'In-ear', price: 89, rating: 4.2 },
  { id: 'p12', name: 'Base', brand: 'Northpeak', type: 'On-ear', price: 69, rating: 3.9 },
  { id: 'p13', name: 'Halo', brand: 'Lumio', type: 'Over-ear', price: 199, rating: 4.5 },
  { id: 'p14', name: 'Spark', brand: 'Lumio', type: 'In-ear', price: 49, rating: 3.8 },
  { id: 'p15', name: 'Glow', brand: 'Lumio', type: 'On-ear', price: 139, rating: 4.3 },
  { id: 'p16', name: 'Orbit', brand: 'Lumio', type: 'In-ear', price: 169, rating: 4.6 },
  { id: 'p17', name: 'Duo', brand: 'Tandem', type: 'Over-ear', price: 99, rating: 4.0 },
  { id: 'p18', name: 'Solo', brand: 'Tandem', type: 'On-ear', price: 159, rating: 4.4 },
]

type GroupKey = 'brand' | 'type' | 'price'
const tier = (price: number) => (price < 100 ? 'Under $100' : price < 200 ? '$100–$199' : '$200 and up')
const valueOf = (product: Product, group: GroupKey) => (group === 'price' ? tier(product.price) : product[group])

const GROUPS: Array<{ key: GroupKey; label: string; options: string[] }> = [
  { key: 'brand', label: 'Brand', options: ['Aurelle', 'Kestrel', 'Lumio', 'Northpeak', 'Tandem'] },
  { key: 'type', label: 'Type', options: ['Over-ear', 'On-ear', 'In-ear'] },
  { key: 'price', label: 'Price', options: ['Under $100', '$100–$199', '$200 and up'] },
]

type Selection = Record<GroupKey, string[]>
const EMPTY: Selection = { brand: [], type: [], price: [] }

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function matches(product: Product, selection: Selection, ignore?: GroupKey) {
  return GROUPS.every(({ key }) => key === ignore || selection[key].length === 0 || selection[key].includes(valueOf(product, key)))
}

/** Results that leave fade out faster than the rest move: exits are shorter than entrances. Exported for tests. */
export const exitDuration = (duration: number) => Math.max(80, Math.round(duration * 0.6))

/**
 * A decorative copy of a result card that drops out: the same look without list semantics, so it can fade
 * out above the list while React has already removed the card itself.
 */
function ghostOf(card: HTMLElement) {
  const ghost = document.createElement('div')
  ghost.className = card.className
  ghost.append(...card.cloneNode(true).childNodes)
  return ghost
}

type Exit = { ghost: HTMLElement; rect: DOMRect }

function Option({ checked, disabled, label, count, demo, onToggle, compact, showCount }: { checked: boolean; disabled: boolean; label: string; count: number; demo: string; onToggle: () => void; compact: boolean; showCount: boolean }) {
  return (
    <label className={cn('flex items-center gap-2', compact ? 'h-[18px]' : 'h-7 [@container_demo_(max-height:500px)]:h-6', disabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer text-foreground')}>
      <span className={cn('relative flex shrink-0 items-center justify-center', compact ? 'size-4' : 'size-6')}>
        <input
          type="checkbox"
          data-demo={demo}
          checked={checked}
          disabled={disabled}
          onChange={onToggle}
          className="peer absolute inset-0 m-0 appearance-none rounded-md outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus"
        />
        <span
          aria-hidden
          className={cn(
            'pointer-events-none flex items-center justify-center rounded-[4px] border transition-colors duration-150',
            compact ? 'size-3' : 'size-4',
            checked ? 'border-accent-blue-solid bg-accent-blue-solid text-white' : disabled ? 'border-border bg-muted' : 'border-muted-foreground/70 bg-background',
          )}
        >
          {checked ? <CheckIcon className={compact ? 'size-2' : 'size-3'} strokeWidth={3} /> : null}
        </span>
      </span>
      <span className={cn('min-w-0 flex-1 truncate', compact ? 'text-[10px]' : 'text-[13px]')}>{label}</span>
      {showCount ? <span className={cn('shrink-0 tabular-nums', compact ? 'text-[9px]' : 'text-[12px]', disabled ? '' : 'text-muted-foreground')}>{count}</span> : null}
    </label>
  )
}

export default function FacetedFiltersDemo({ config, variant, size }: DemoProps<FacetedFiltersConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const uid = useId()
  const [selection, setSelection] = useState<Selection>(EMPTY)
  const [applied, setApplied] = useState<Selection>(EMPTY)
  const [announcement, setAnnouncement] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  // Where the focus goes when the chip that has it disappears (set by the press, used after the commit).
  const refocus = useRef<string | null>(null)
  const ghostLayerRef = useRef<HTMLDivElement>(null)
  const snapshot = useRef<ReturnType<typeof captureLayout> | null>(null)
  const exits = useRef<Exit[]>([])
  const previousIds = useRef<Set<string>>(new Set(PRODUCTS.map((p) => p.id)))
  const cfg = useRef(config)
  cfg.current = config

  const active = enhanced ? selection : applied
  const results = PRODUCTS.filter((product) => matches(product, active))
  const groups = compact ? GROUPS.slice(0, 1) : GROUPS

  /** First: where every result is now (FLIP), and a copy of each result the next selection removes. */
  const prepare = (next: Selection) => {
    const grid = gridRef.current
    if (!grid) return
    snapshot.current = captureLayout(grid)
    const stays = new Set(PRODUCTS.filter((p) => matches(p, next)).map((p) => p.id))
    exits.current = [...grid.querySelectorAll<HTMLElement>('[data-flip-id]')]
      .filter((card) => !stays.has(card.dataset.flipId!))
      .map((card) => ({ ghost: ghostOf(card), rect: card.getBoundingClientRect() }))
  }

  /** The copies fade out where their cards were, above the list, and remove themselves when done. */
  const fadeOut = (leaving: Exit[]) => {
    const layer = ghostLayerRef.current
    if (!layer || !leaving.length) return
    const origin = layer.getBoundingClientRect()
    const k = screenScale(layer)
    for (const { ghost, rect } of leaving) {
      if (typeof ghost.animate !== 'function') continue
      Object.assign(ghost.style, {
        position: 'absolute',
        margin: '0',
        left: `${(rect.left - origin.left) / k}px`,
        top: `${(rect.top - origin.top) / k}px`,
        width: `${rect.width / k}px`,
        height: `${rect.height / k}px`,
      })
      layer.append(ghost)
      const animation = ghost.animate(
        reduced ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.96)' }],
        { duration: reduced ? 140 : exitDuration(cfg.current.duration), easing: reduced ? 'ease-out' : 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' },
      )
      const remove = () => ghost.remove()
      animation.finished.then(remove, remove)
    }
  }

  useLayoutEffect(() => {
    const grid = gridRef.current
    const snap = snapshot.current
    const leaving = exits.current
    snapshot.current = null
    exits.current = []
    const before = previousIds.current
    previousIds.current = new Set(results.map((p) => p.id))
    if (!grid || !enhanced) return
    fadeOut(leaving)
    const fresh = results.filter((p) => !before.has(p.id)).map((p) => p.id)
    if (reduced) {
      grid.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((el) => el.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }))
      return
    }
    snap?.play(grid, { duration: cfg.current.duration, easing: cfg.current.easing })
    for (const id of fresh) {
      grid.querySelector<HTMLElement>(`[data-flip-id="${id}"]`)?.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'scale(1)' }], { duration: cfg.current.duration, easing: cfg.current.easing, fill: 'backwards' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection, applied])

  const optionCount = (group: GroupKey, value: string) => PRODUCTS.filter((p) => matches(p, selection, group) && valueOf(p, group) === value).length

  const toggle = (group: GroupKey, value: string) => {
    const has = selection[group].includes(value)
    const next: Selection = { ...selection, [group]: has ? selection[group].filter((v) => v !== value) : [...selection[group], value] }
    if (enhanced) {
      prepare(next)
      const n = PRODUCTS.filter((p) => matches(p, next)).length
      setAnnouncement(t.n(n, '{count} product matches', '{count} products match'))
    }
    setSelection(next)
  }

  useLayoutEffect(() => {
    const target = refocus.current
    if (!target) return
    refocus.current = null
    rootRef.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true })
  }, [selection])

  /** Removing a chip hands the focus to the next chip, else the previous one, else the option it stood for. */
  const removeChip = (group: GroupKey, value: string) => {
    const index = chips.findIndex((chip) => chip.group === group && chip.value === value)
    const rest = chips.filter((_, i) => i !== index)
    const neighbour = rest[Math.min(index, rest.length - 1)]
    refocus.current = neighbour ? `[data-demo="chip-${neighbour.group}-${slug(neighbour.value)}"]` : `[data-demo="opt-${group}-${slug(value)}"]`
    toggle(group, value)
  }

  const clearAll = () => {
    refocus.current = '[data-demo^="opt-"]:not(:disabled)'
    prepare(EMPTY)
    setSelection(EMPTY)
    setAnnouncement(t('Filters cleared. {count} products match', { count: PRODUCTS.length }))
  }

  const apply = () => {
    setApplied(selection)
    const n = PRODUCTS.filter((p) => matches(p, selection)).length
    setAnnouncement(t.n(n, '{count} result', '{count} results'))
  }

  const chips = GROUPS.flatMap(({ key, label }) => selection[key].map((value) => ({ group: key, label, value })))

  const sidebar = (
    <aside aria-label={t('Filters')} className={cn('flex shrink-0 flex-col overflow-y-auto rounded-2xl border border-border bg-card shadow-md', compact ? 'w-[104px] p-2' : 'w-[200px] p-3 @max-[559px]/demo:w-[156px] @max-[559px]/demo:p-2')}>
      <form onSubmit={(event) => event.preventDefault()} className="flex min-h-0 flex-col">
        {groups.map(({ key, label, options }) => (
          <fieldset key={key} className={cn('m-0 min-w-0 border-0 p-0', compact ? 'mb-1' : 'mb-3 last:mb-0 [@container_demo_(max-height:500px)]:mb-1')}>
            <legend className={cn('mb-0.5 p-0 font-semibold text-foreground', compact ? 'text-[9px] tracking-[0.04em] uppercase' : 'text-[12px]')}>{t(label)}</legend>
            {options.map((value) => {
              const count = enhanced ? optionCount(key, value) : 0
              const checked = selection[key].includes(value)
              const empty = enhanced && count === 0 && !checked
              if (empty && config.emptyOptions === 'hide') return null
              return <Option key={value} compact={compact} showCount={enhanced} count={count} checked={checked} disabled={empty} label={t(value)} demo={`opt-${key}-${slug(value)}`} onToggle={() => toggle(key, value)} />
            })}
          </fieldset>
        ))}
        {!enhanced ? (
          <div className="mt-3 flex items-center gap-2 [@container_demo_(max-height:500px)]:mt-1.5">
            <button type="button" data-demo="apply" onClick={apply} className={cn('rounded-lg bg-foreground font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card', compact ? 'h-6 px-2 text-[10px]' : 'h-8 px-3 text-[12.5px] [@container_demo_(max-height:500px)]:h-7')}>
              {t('Apply filters')}
            </button>
          </div>
        ) : null}
      </form>
    </aside>
  )

  const main = (
    <section aria-labelledby={`${uid}-heading`} className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md">
      <div className={cn('shrink-0 border-b border-separator', compact ? 'px-2.5 py-1.5' : 'px-4 pt-3 pb-2 @max-[559px]/demo:px-3')}>
        <div className="flex items-baseline justify-between gap-2">
          <h2 id={`${uid}-heading`} className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[11px]' : 'text-[14px]')}>
            {t('Headphones')}
          </h2>
          <span data-demo="count" className={cn('text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-[12.5px]')}>
            {t.n(results.length, '{count} result', '{count} results')}
          </span>
        </div>
        {enhanced && !compact ? (
          <div data-demo="chips" className="mt-2 flex min-h-7 flex-wrap items-center gap-1.5">
            {chips.map((chip) => (
              <button
                key={`${chip.group}-${chip.value}`}
                type="button"
                data-demo={`chip-${chip.group}-${slug(chip.value)}`}
                onClick={() => removeChip(chip.group, chip.value)}
                className="inline-flex h-7 items-center gap-1 rounded-full border border-[var(--chip-on-border)] bg-[var(--chip-on)] pr-1.5 pl-2.5 text-[12px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                {t.rich('<sr>Remove filter: </sr>{value}', { sr: (children) => <span className="sr-only">{children}</span> }, { value: t(chip.value) })}
                <XIcon aria-hidden className="size-3.5 text-muted-foreground" />
              </button>
            ))}
            {chips.length ? (
              <button type="button" data-demo="clear-all" onClick={clearAll} className="h-7 rounded-md px-2 text-[12px] font-medium text-accent-blue-text outline-none focus-visible:ring-2 focus-visible:ring-focus">
                {t('Clear all')}
              </button>
            ) : (
              <span className="text-[12px] text-muted-foreground">{t('No filters applied')}</span>
            )}
          </div>
        ) : null}
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={gridRef} data-demo="results" role="region" aria-label={t('Results')} tabIndex={0} className={cn('min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset', compact ? 'p-1.5' : 'p-3')}>
          {results.length ? (
            <ul className={cn('m-0 grid list-none p-0', compact ? 'grid-cols-1 gap-1' : 'grid-cols-2 gap-2.5 @max-[639px]/demo:grid-cols-1 @max-[559px]/demo:gap-2')}>
              {results.map((product) => (
                <li
                  key={product.id}
                  data-flip-id={product.id}
                  className={cn('flex items-center justify-between gap-2 rounded-xl border border-border bg-background', compact ? 'h-6 px-2' : 'h-[62px] px-3')}
                >
                  <div className="min-w-0">
                    <div className={cn('truncate font-medium text-foreground', compact ? 'text-[10px]' : 'text-[13px]')}>
                      {product.brand} {product.name}
                    </div>
                    {compact ? null : (
                      <div className="flex items-center gap-1 truncate text-[12px] text-muted-foreground">
                        {t(product.type)}
                        <span aria-hidden>·</span>
                        <StarIcon aria-hidden className="size-3 fill-current text-warning" />
                        <span className="tabular-nums">{formatNumber(product.rating, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false })}</span>
                      </div>
                    )}
                  </div>
                  <span className={cn('shrink-0 font-semibold text-foreground tabular-nums', compact ? 'text-[10px]' : 'text-[13px]')}>{formatCurrency(product.price, 'USD', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex h-full min-h-24 items-center justify-center text-center text-[13px] text-muted-foreground">{t('No products match these filters.')}</div>
          )}
        </div>
        {/* Results that drop out fade here, over the list: React renders no children into this layer, the layout effect does. */}
        {enhanced ? <div ref={ghostLayerRef} aria-hidden data-sim-ignore className="pointer-events-none absolute inset-0 overflow-hidden" /> : null}
      </div>
    </section>
  )

  return (
    <div ref={rootRef} className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-2.5' : 'p-5 @max-[559px]/demo:p-2 [@container_demo_(max-height:440px)]:p-2')}>
      {/* Every filter and the Apply button of the baseline are in view without scrolling, from a stage of 400 px up. */}
      <div className={cn('flex h-full w-[min(780px,100%)] gap-3 @max-[559px]/demo:gap-2', compact ? '' : 'max-h-[480px]')}>
        {sidebar}
        {main}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  )
}

const OPT = (group: string, value: string) => `[data-demo="opt-${group}-${slug(value)}"]`
const CHIP = (group: string, value: string) => `[data-demo="chip-${group}-${slug(value)}"]`

export const script: ScriptFactory<FacetedFiltersConfig> = (b, { config, variant, size }) => {
  const settle = config.duration + 500
  if (variant === 'baseline') {
    if (size === 'card') return [b.pointer('mouse', { at: [0.3, 0.6] }), ...b.click(OPT('brand', 'Aurelle'), { moveDuration: 600 }), b.wait(500), ...b.click('[data-demo="apply"]', { moveDuration: 600 }), b.wait(900)]
    return [
      b.mark('Choose'),
      b.caption('Choose filters without knowing what they will return'),
      b.pointer('mouse', { at: [0.3, 0.75] }),
      ...b.click(OPT('brand', 'Aurelle'), { moveDuration: 800 }),
      ...b.click(OPT('type', 'Over-ear'), { moveDuration: 500 }),
      ...b.click(OPT('price', '$200 and up'), { moveDuration: 500 }),
      b.notice('No counts: you cannot tell that this combination returns very little', { target: '[data-demo="apply"]', placement: 'right', hold: 2400 }),
      b.mark('Apply'),
      b.caption('Nothing changes until Apply is pressed'),
      ...b.click('[data-demo="apply"]', { moveDuration: 700 }),
      b.wait(900),
      b.caption('The results replace the list abruptly, and the filters are not summarised'),
      b.wait(1500),
      b.caption(null),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.3, 0.75] }),
      ...b.click(OPT('brand', 'Aurelle'), { moveDuration: 600 }),
      b.wait(settle),
      ...b.click(OPT('brand', 'Kestrel'), { moveDuration: 400 }),
      b.wait(settle),
      ...b.click(OPT('brand', 'Aurelle'), { moveDuration: 400 }),
      b.wait(settle),
    ]
  }
  return [
    b.mark('Facet'),
    b.caption('Every option shows how many results it would give'),
    b.pointer('mouse', { at: [0.3, 0.8] }),
    ...b.click(OPT('brand', 'Aurelle'), { moveDuration: 900 }),
    b.notice('The list updates at once: cards that drop out fade, the rest glide into place', { target: '[data-demo="results"]', placement: 'left', hold: 2400 }),
    b.wait(settle),
    b.mark('Combine'),
    b.caption('Facets combine: choices across groups narrow the list'),
    ...b.click(OPT('type', 'Over-ear'), { moveDuration: 700 }),
    b.wait(settle),
    ...b.click(OPT('price', '$200 and up'), { moveDuration: 600 }),
    config.emptyOptions === 'hide'
      ? b.notice('Options that would return nothing are hidden', { target: '[data-demo="count"]', placement: 'bottom', hold: 2400 })
      : b.notice('Options that would return nothing are disabled, with their count shown', { target: '[data-demo="opt-price-under-100"]', placement: 'right', hold: 2400 }),
    b.wait(settle + 300),
    b.mark('Remove'),
    b.caption('Applied filters appear as chips that can be removed'),
    ...b.click(CHIP('type', 'Over-ear'), { moveDuration: 800 }),
    b.wait(settle),
    ...b.click('[data-demo="clear-all"]', { moveDuration: 700 }),
    b.wait(settle + 200),
    b.hidePointer(),
    b.caption(null),
  ]
}
