import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { ChevronDownIcon, CreditCardIcon, DatabaseIcon, RotateCcwIcon, UsersIcon } from 'lucide-react'
import { showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { AccordionConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Item = { id: string; title: string; short: string; shortTitle: string; body: string; icon: typeof UsersIcon }

const ITEMS: Item[] = [
  { id: 'plan', title: 'Can I change my plan later?', shortTitle: 'Change my plan later?', short: 'Yes. Upgrades apply immediately.', icon: RotateCcwIcon, body: 'Yes. Upgrades take effect immediately and you are only charged the difference for the rest of the billing period. Downgrades apply at the start of the next period.' },
  { id: 'billing', title: 'How does billing work for teams?', shortTitle: 'Billing for teams?', short: 'Each active member is billed monthly.', icon: UsersIcon, body: 'Each active member is billed monthly. Add or remove seats at any time in Workspace settings; the invoice reflects the change on the next cycle.' },
  { id: 'data', title: 'What happens to my data if I cancel?', shortTitle: 'Data after cancelling?', short: 'Read-only for 30 days, then deleted.', icon: DatabaseIcon, body: 'Your workspace stays read-only for 30 days so you can export everything. After that it is permanently deleted.' },
  { id: 'refund', title: 'Do you offer refunds?', shortTitle: 'Do you offer refunds?', short: 'Annual plans within 14 days.', icon: CreditCardIcon, body: 'Annual plans can be refunded within 14 days of purchase. Monthly plans are not refunded, but you can cancel before the next renewal.' },
]

export default function AccordionDemo({ config, variant, size }: DemoProps<AccordionConfig>) {
  const base = useId()
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const animated = variant === 'enhanced' && !reduced
  const items = compact ? ITEMS.slice(0, 3) : ITEMS
  const [open, setOpen] = useState<string[]>(['plan'])
  const [focused, setFocused] = useState<string | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const headers = useRef(new Map<string, HTMLButtonElement>())

  // Switching to single mode keeps only the first open section.
  useEffect(() => {
    if (config.selection === 'single') setOpen((current) => (current.length > 1 ? current.slice(0, 1) : current))
  }, [config.selection])

  const toggle = (id: string) =>
    setOpen((current) => {
      if (current.includes(id)) return current.filter((x) => x !== id)
      return config.selection === 'single' ? [id] : [...current, id]
    })

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    setKeyboard(true)
    const move = (to: number) => {
      event.preventDefault()
      const target = items[(to + items.length) % items.length]
      headers.current.get(target.id)?.focus({ preventScroll: true })
    }
    if (event.key === 'ArrowDown') move(index + 1)
    else if (event.key === 'ArrowUp') move(index - 1)
    else if (event.key === 'Home') move(0)
    else if (event.key === 'End') move(items.length - 1)
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggle(items[index].id)
    }
  }

  const ms = animated ? config.duration : 0

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden px-4" onPointerDown={() => setKeyboard(false)}>
      <div className={cn('w-full', compact ? 'max-w-[270px]' : 'max-w-[460px]')}>
        {!compact ? (
          <div className="mb-3 px-1">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Billing')}</div>
            <div className="text-[15px] font-semibold text-foreground">{t('Frequently asked questions')}</div>
          </div>
        ) : null}
        <div data-demo="accordion" className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {items.map((item, index) => {
            const isOpen = open.includes(item.id)
            const headerId = `${base}-h-${item.id}`
            const panelId = `${base}-p-${item.id}`
            const Icon = item.icon
            return (
              <div key={item.id} data-demo={`section-${item.id}`} data-state={isOpen ? 'open' : 'closed'} className={cn(index > 0 && 'border-t border-border')}>
                <h2 className="m-0">
                  <button
                    ref={(node) => {
                      if (node) headers.current.set(item.id, node)
                      else headers.current.delete(item.id)
                    }}
                    id={headerId}
                    type="button"
                    data-demo={`header-${item.id}`}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(item.id)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                    onFocus={(event) => {
                      setFocused(item.id)
                      if (showsFocus(event.currentTarget)) setKeyboard(true)
                    }}
                    onBlur={() => setFocused((current) => (current === item.id ? null : current))}
                    className={cn(
                      'flex w-full items-center gap-2.5 text-left font-medium text-foreground outline-none focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset',
                      compact ? 'min-h-[34px] px-3 text-[12px]' : 'min-h-[48px] px-4 text-[13.5px]',
                      keyboard && focused === item.id && 'bg-muted ring-2 ring-focus ring-inset',
                    )}
                  >
                    <Icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
                    <span className="min-w-0 flex-1">{compact ? t(item.shortTitle) : t(item.title)}</span>
                    <ChevronDownIcon
                      aria-hidden
                      className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')}
                      style={{
                        transform: config.rotateChevron && isOpen ? 'rotate(180deg)' : undefined,
                        transition: animated ? `transform ${ms}ms ${config.easing}` : 'none',
                      }}
                    />
                  </button>
                </h2>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={headerId}
                  className="grid"
                  style={{
                    gridTemplateRows: isOpen ? '1fr' : '0fr',
                    visibility: isOpen ? 'visible' : 'hidden',
                    // Hide the closed panel from assistive technology only after it has collapsed.
                    transitionProperty: animated ? 'grid-template-rows, visibility' : 'none',
                    transitionDuration: animated ? `${ms}ms, 0s` : '0s',
                    transitionDelay: animated ? `0s, ${isOpen ? 0 : ms}ms` : '0s',
                    transitionTimingFunction: animated ? `${config.easing}, linear` : 'linear',
                  }}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p
                      className={cn('text-muted-foreground', compact ? 'px-3 pb-2.5 pl-[34px] text-[11px] leading-snug' : 'px-4 pb-4 pl-[42px] text-[13px] leading-relaxed')}
                      style={reduced ? { opacity: isOpen ? 1 : 0, transition: 'opacity 120ms linear' } : undefined}
                    >
                      {compact ? t(item.short) : t(item.body)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        {!compact ? (
          <p className="mt-3 px-1 text-xs text-muted-foreground" data-demo="hint">
            {config.selection === 'single' ? t('One section open at a time.') : t('Any number of sections can stay open.')} {t('Arrow keys move between headers.')}
          </p>
        ) : null}
      </div>
    </div>
  )
}

const header = (id: string) => `[data-demo="header-${id}"]`

export const script: ScriptFactory<AccordionConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.click(header('billing'), { moveDuration: 600 }),
      b.wait(900),
      ...b.click(header('data'), { moveDuration: 500 }),
      b.wait(1100),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Open'),
    b.caption('Select a question to reveal its answer'),
    b.pointer('mouse', { at: [0.88, 0.85] }),
    ...b.click(header('billing'), { moveDuration: 900 }),
    b.notice(plain ? 'The panel pops open, and everything below it jumps' : config.duration <= 0 ? 'The panel has its natural height at once' : config.rotateChevron ? 'The panel grows to its natural height while the chevron rotates' : 'The panel grows to its natural height', { target: '[data-demo="section-billing"]', placement: 'bottom', hold: 2200 }),
    b.wait(1000),
    b.mark(config.selection === 'multiple' ? 'Several' : 'Switch'),
    b.caption(config.selection === 'multiple' ? 'Several sections can stay open at the same time' : 'In single mode, opening another section closes the first'),
    ...b.click(header('data'), { moveDuration: 800 }),
    b.wait(1200),
    b.mark('Keyboard'),
    b.caption('Arrow keys move between headers, Enter or Space toggles'),
    b.focus(header('data')),
    b.key('ArrowDown'),
    b.wait(300),
    b.key('Enter'),
    b.notice('Each header is a button with aria-expanded and aria-controls', { target: header('refund'), placement: 'bottom', hold: 2200 }),
    b.wait(1000),
    ...b.click(header('plan'), { moveDuration: 700 }),
    b.wait(900),
    b.hidePointer(),
    b.caption(null),
  ]
}
