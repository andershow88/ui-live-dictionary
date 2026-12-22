import { useEffect, useId, useState } from 'react'
import { CheckIcon } from 'lucide-react'
import { useDemoApi } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { VonRestorffConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type PlanId = 'starter' | 'pro' | 'team'
type Cue = 'both' | 'colour' | 'all'

const PLANS: Array<{ id: PlanId; name: string; price: string; blurb: string; features: string[] }> = [
  { id: 'starter', name: 'Starter', price: '$0', blurb: 'For trying things out', features: ['3 projects', '1 GB storage', 'Community support'] },
  { id: 'pro', name: 'Pro', price: '$12', blurb: 'For individual professionals', features: ['Unlimited projects', '100 GB storage', 'Priority support'] },
  { id: 'team', name: 'Team', price: '$29', blurb: 'For growing teams', features: ['Shared workspaces', '1 TB storage', 'Admin controls'] },
]

const CUES: Array<{ id: Cue; label: string }> = [
  { id: 'both', label: 'Colour + badge' },
  { id: 'colour', label: 'Colour only' },
  { id: 'all', label: 'Everything' },
]

/** The bold lead-in of each guidance note. */
const LEAD = { b: (children: React.ReactNode) => <span className="font-semibold text-foreground">{children}</span> }

function Switch({ label, on, onClick, demo }: { label: string; on: boolean; onClick: () => void; demo: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      data-demo={demo}
      onClick={onClick}
      className="inline-flex h-8 items-center gap-2 rounded-lg px-1 text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <span className={cn('relative h-5 w-9 rounded-full transition-colors duration-150', on ? 'bg-accent-blue' : 'bg-muted-foreground/40')} aria-hidden>
        <span className={cn('absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-xs transition-transform duration-150', on && 'translate-x-4')} />
      </span>
      {label}
    </button>
  )
}

function Choice<T extends string>({ label, value, options, onChange, prefix }: { label: string; value: T; options: Array<{ id: T; label: string }>; onChange: (id: T) => void; prefix: string }) {
  const labelId = useId()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span id={labelId} className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{label}</span>
      <div role="radiogroup" aria-labelledby={labelId} className="inline-flex rounded-lg bg-muted p-0.5">
        {options.map((option, index) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={value === option.id}
            // One tab stop for the group (the checked one); the arrow keys move and select, as in a radio group.
            tabIndex={value === option.id ? 0 : -1}
            data-demo={`${prefix}-${option.id}`}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => {
              const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
              if (step === 0 || event.altKey || event.ctrlKey || event.metaKey) return
              event.preventDefault()
              const next = options[(index + step + options.length) % options.length]
              onChange(next.id)
              event.currentTarget.parentElement?.querySelector<HTMLElement>(`[data-demo="${prefix}-${next.id}"]`)?.focus()
            }}
            className={cn('h-7 rounded-md px-2.5 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus', value === option.id ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground')}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function VonRestorffDemo({ config, variant, size }: DemoProps<VonRestorffConfig>) {
  const compact = size === 'card'
  const [plan, setPlan] = useState<PlanId>(config.highlighted as PlanId)
  const [cue, setCue] = useState<Cue>(config.cue as Cue)
  const [on, setOn] = useState(true)
  const [grey, setGrey] = useState(config.greyscale)

  useEffect(() => setPlan(config.highlighted as PlanId), [config.highlighted])
  useEffect(() => setCue(config.cue as Cue), [config.cue])
  useEffect(() => setGrey(config.greyscale), [config.greyscale])

  useDemoApi({
    setPlan: (id: string) => setPlan(id as PlanId),
    setOn: (value: boolean) => setOn(value),
  })

  const emphasised = variant === 'enhanced' && on
  const isStressed = (id: PlanId) => emphasised && (cue === 'all' || id === plan)
  const badge = (id: PlanId) => isStressed(id) && (cue === 'both' || cue === 'all')
  const badgeText = (id: PlanId) => (cue === 'all' ? t('Best value') : id === plan ? t('Recommended') : '')

  // Below 640 px the three notes would stand one below the other, and below 500 px the stage is too low for them: the
  // cards keep the room instead, or they would lie over the controls.
  return (
    <div className={cn('relative flex size-full flex-col overflow-hidden', compact ? 'justify-center gap-0 p-3' : 'gap-4 px-5 pt-5 pb-12 @max-[639px]/demo:gap-2.5 [@container_demo_(max-height:499px)]:gap-2.5 @max-[639px]/demo:px-3 [@container_demo_(max-height:499px)]:px-3 @max-[639px]/demo:pt-3 [@container_demo_(max-height:499px)]:pt-3 @max-[639px]/demo:pb-3 [@container_demo_(max-height:499px)]:pb-3')}>
      {!compact && variant === 'enhanced' ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 @max-[639px]/demo:gap-x-3 [@container_demo_(max-height:499px)]:gap-x-3">
          <Switch label={t('Emphasis')} on={on} onClick={() => setOn((v) => !v)} demo="emphasis" />
          <Choice label={t('Stands out')} value={plan} options={PLANS.map((p) => ({ id: p.id, label: p.name }))} onChange={setPlan} prefix="plan" />
          <Choice label={t('Cue')} value={cue} options={CUES.map((option) => ({ ...option, label: t(option.label) }))} onChange={setCue} prefix="cue" />
          <Switch label={t('Greyscale preview')} on={grey} onClick={() => setGrey((v) => !v)} demo="grey" />
        </div>
      ) : null}
      {!compact && variant === 'baseline' ? <div className="text-[12.5px] text-muted-foreground @max-[639px]/demo:hidden [@container_demo_(max-height:499px)]:hidden">{t('Three plans with identical styling: nothing differs from the rest.')}</div> : null}

      <div data-demo="plans" className={cn('grid min-h-0 flex-1 grid-cols-3 content-center', compact ? 'gap-2' : 'gap-4')} style={{ filter: grey ? 'grayscale(1)' : undefined }}>
        {PLANS.map((p) => {
          const stressed = isStressed(p.id)
          return (
            <div
              key={p.id}
              data-demo={`card-${p.id}`}
              data-stressed={stressed}
              className={cn(
                'relative flex flex-col rounded-xl bg-card transition-[background-color,border-color,box-shadow] duration-200',
                compact ? 'p-2.5' : 'p-4 @max-[639px]/demo:p-2.5 [@container_demo_(max-height:499px)]:p-2.5',
                stressed ? 'border-2 border-accent-blue bg-accent-blue/[0.07] shadow-[var(--shadow-md)]' : 'border-2 border-border',
              )}
            >
              {badge(p.id) ? (
                <span data-demo="badge" className={cn('absolute left-1/2 -translate-x-1/2 rounded-full bg-accent-blue-solid font-semibold whitespace-nowrap text-white', compact ? '-top-2 px-1.5 text-[9.5px]' : '-top-3 px-2.5 py-0.5 text-[11px]')}>
                  {badgeText(p.id)}
                </span>
              ) : null}
              <div className={cn('font-semibold', compact ? 'text-[12px]' : 'text-[15px] @max-[639px]/demo:text-[13px] [@container_demo_(max-height:499px)]:text-[13px]')}>{p.name}</div>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className={cn('font-semibold tracking-tight tabular-nums', compact ? 'text-[16px]' : 'text-[26px] @max-[639px]/demo:text-[20px] [@container_demo_(max-height:499px)]:text-[20px]')}>{t(p.price)}</span>
                <span className={cn('text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[12px]')}>{compact ? t('/mo') : t('/ user / mo')}</span>
              </div>
              {!compact ? <div className="mt-1 text-[12.5px] text-muted-foreground @max-[639px]/demo:hidden [@container_demo_(max-height:499px)]:hidden">{t(p.blurb)}</div> : null}
              <ul className={cn('flex flex-col', compact ? 'mt-1.5 gap-0.5' : 'mt-3 gap-1.5 @max-[639px]/demo:mt-1.5 [@container_demo_(max-height:499px)]:mt-1.5 @max-[639px]/demo:gap-1 [@container_demo_(max-height:499px)]:gap-1')}>
                {(compact ? p.features.slice(0, 2) : p.features).map((feature) => (
                  <li key={feature} className={cn('flex items-center gap-1.5', compact ? 'text-[10px]' : 'text-[12.5px] @max-[639px]/demo:text-[11px] [@container_demo_(max-height:499px)]:text-[11px]')}>
                    <CheckIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3' : 'size-3.5')} aria-hidden />
                    {t(feature)}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>

      {!compact ? (
        <div className="grid gap-3 text-[12.5px] leading-snug text-muted-foreground @min-[640px]/demo:grid-cols-3 @max-[639px]/demo:hidden [@container_demo_(max-height:499px)]:hidden">
          <div>{t.rich('<b>Use restraint.</b> When every item is emphasised (try “Everything”), the cues compete and nothing stands out.', LEAD)}</div>
          <div>{t.rich('<b>Do not rely on colour alone.</b> Switch the greyscale preview on: the border and badge still mark the item, a tint alone barely does.', LEAD)}</div>
          <div>{t.rich('<b>An illustration, not a test.</b> The principle says the item that differs is the one most likely to be remembered. This page shows what “differs” can look like; it measures nothing.', LEAD)}</div>
        </div>
      ) : null}
    </div>
  )
}

const P = (id: string) => `[data-demo="plan-${id}"]`

export const script: ScriptFactory<VonRestorffConfig> = (b, { config, variant, size }) => {
  const tap = (name: string, ...args: unknown[]) => b.call(({ api }) => (api[name] as (...x: unknown[]) => void)(...args), { duration: 0 })
  const other = config.highlighted === 'team' ? 'starter' : 'team'
  if (size === 'card') {
    if (variant === 'baseline') return [b.pointer('mouse', { at: [0.5, 0.9] }), b.moveTo('[data-demo="card-starter"]', { duration: 600 }), b.moveTo('[data-demo="card-pro"]', { duration: 600 }), b.moveTo('[data-demo="card-team"]', { duration: 600 }), b.wait(600)]
    return [b.wait(600), tap('setPlan', other), b.wait(1200), tap('setOn', false), b.wait(900), tap('setOn', true), b.wait(900)]
  }
  if (variant === 'baseline') {
    return [
      b.mark('No emphasis'),
      b.caption('Identical styling: no plan differs from the others'),
      b.pointer('mouse', { at: [0.5, 0.9] }),
      b.moveTo('[data-demo="card-starter"]', { duration: 900 }),
      b.moveTo('[data-demo="card-pro"]', { duration: 900 }),
      b.moveTo('[data-demo="card-team"]', { duration: 900 }),
      b.notice('Nothing draws the eye to any one plan', { target: '[data-demo="plans"]', placement: 'bottom', hold: 2000 }),
      b.wait(1500),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('One item differs'),
    b.caption(config.cue === 'all' ? 'Every plan is emphasised: none differs from the rest' : config.cue === 'colour' ? 'One plan differs from the rest: tint plus a strong border' : 'One plan differs from the rest: colour plus a badge'),
    b.pointer('mouse', { at: [0.5, 0.95] }),
    b.notice(config.cue === 'all' ? 'Tint, border and badge on every card: the cues compete' : config.cue === 'colour' ? 'A tinted card with a strong border, without a badge' : 'Two cues: a tinted card with a strong border, and a badge', { target: `[data-demo="card-${config.highlighted}"]`, placement: 'bottom', hold: 2200 }),
    b.wait(1400),
    b.mark('Choose which'),
    b.caption('Any item can be the distinct one'),
    ...b.click(P(other), { moveDuration: 900 }),
    b.wait(1000),
    b.mark('Overuse'),
    b.caption('Emphasise everything and nothing stands out'),
    ...b.click('[data-demo="cue-all"]', { moveDuration: 700 }),
    b.wait(1400),
    ...b.click('[data-demo="cue-both"]', { moveDuration: 600 }),
    b.mark('Not colour alone'),
    b.caption('In greyscale the border and badge still mark the item'),
    ...b.click('[data-demo="grey"]', { moveDuration: 700 }),
    b.wait(1400),
    ...b.click('[data-demo="grey"]', { moveDuration: 400 }),
    b.mark('Emphasis off'),
    b.caption('Switch emphasis off: all plans look the same'),
    ...b.click('[data-demo="emphasis"]', { moveDuration: 600 }),
    b.wait(1100),
    ...b.click('[data-demo="emphasis"]', { moveDuration: 300 }),
    b.wait(600),
    b.hidePointer(),
    b.caption(null),
  ]
}
