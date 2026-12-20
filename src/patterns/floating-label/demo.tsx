import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ChangeEvent, FormEvent } from 'react'
import { CheckIcon, CircleAlertIcon } from 'lucide-react'
import { useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { FloatingLabelConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type FieldKey = 'name' | 'email' | 'company'
type Values = Record<FieldKey, string>
type FieldDefinition = { key: FieldKey; label: string; type: 'text' | 'email'; required: boolean }

const FIELDS: FieldDefinition[] = [
  { key: 'name', label: 'Full name', type: 'text', required: true },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'company', label: 'Company (optional)', type: 'text', required: false },
]

const EMPTY: Values = { name: '', email: '', company: '' }
/** The card preview starts with one filled field, so the idle thumbnail shows both label positions. */
const CARD_START: Values = { name: 'Ava Thompson', email: '', company: '' }

/** The label floats while the field has focus or holds a value. Exported for tests. */
export const isFloating = (focused: boolean, value: string) => focused || value.length > 0

/**
 * The label's transform: centred in the field at rest; floating, moved up by the field's --float-y and scaled
 * around its left edge (transform-origin), so it stays aligned with the text. Exported for tests.
 */
export function labelTransform(floating: boolean, floatedScale: number) {
  return floating ? `translateY(calc(-50% - var(--float-y))) scale(${floatedScale / 100})` : 'translateY(-50%) scale(1)'
}

/** Field height (--h) per size, and how far the label floats (--float-y): onto the border, or to the top inside. */
const HEIGHT = { card: '[--h:34px]', stage: '[--h:52px] [@container_demo_(max-height:440px)]:[--h:46px]' }
const TEXT = { card: 'text-[12px]', stage: 'text-[15px] [@container_demo_(max-height:440px)]:text-[14px]' }

function Field({
  field,
  value,
  focused,
  config,
  compact,
  baseline,
  reduced,
  onChange,
  onFocus,
  onBlur,
}: {
  field: FieldDefinition
  value: string
  focused: boolean
  config: FloatingLabelConfig
  compact: boolean
  baseline: boolean
  reduced: boolean
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onFocus: () => void
  onBlur: () => void
}) {
  const id = useId()
  const labelRef = useRef<HTMLLabelElement>(null)
  const floating = isFloating(focused, value)
  const outlined = config.fieldStyle === 'outlined'
  const size = compact ? 'card' : 'stage'

  // Reduced motion: the label changes place at once and fades in there instead of travelling.
  const previous = useRef(floating)
  useLayoutEffect(() => {
    if (previous.current === floating) return
    previous.current = floating
    if (reduced) labelRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'ease-out' })
  }, [floating, reduced])

  const labelStyle: CSSProperties = {
    transform: labelTransform(floating, config.floatedScale),
    transitionProperty: reduced ? 'color' : 'transform, color',
    transitionDuration: `${config.duration}ms`,
    transitionTimingFunction: config.easing,
  }

  return (
    <div
      data-demo={`field-${field.key}`}
      data-floating={baseline ? undefined : String(floating)}
      data-focused={focused ? 'true' : undefined}
      className={cn(
        'relative h-(--h) shrink-0 transition-[border-color,box-shadow] duration-150',
        HEIGHT[size],
        outlined ? 'rounded-lg border bg-card [--float-y:calc(var(--h)/2)]' : 'rounded-t-lg bg-muted [--float-y:calc(var(--h)/4)]',
        outlined
          ? focused
            ? 'border-focus ring-1 ring-focus'
            : 'border-muted-foreground/75'
          : focused
            ? 'shadow-[inset_0_-2px_0_var(--focus)]'
            : 'shadow-[inset_0_-1px_0_var(--muted-foreground)]',
      )}
    >
      <input
        id={id}
        data-demo={`input-${field.key}`}
        type={field.type}
        value={value}
        required={field.required}
        placeholder={baseline ? t(field.label) : undefined}
        // The demo opts out of browser autofill; the documented implementation keeps autocomplete tokens and handles :autofill.
        autoComplete="off"
        spellCheck={false}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        className={cn(
          'size-full rounded-[inherit] bg-transparent px-3 text-foreground outline-none placeholder:text-muted-foreground',
          TEXT[size],
          // A filled field keeps the value clear of the floated label at the top.
          !outlined && !baseline && 'pt-[calc(var(--h)*0.3)]',
        )}
      />
      {baseline ? null : (
        <label
          ref={labelRef}
          htmlFor={id}
          data-demo={`label-${field.key}`}
          className={cn(
            // pointer-events: none lets a click on the resting label reach the input underneath.
            'pointer-events-none absolute top-1/2 max-w-[calc(100%-1.5rem)] origin-left truncate leading-tight',
            outlined ? 'left-2 bg-card px-1' : 'left-3',
            TEXT[size],
            floating && focused ? 'text-accent-blue-text' : 'text-muted-foreground',
          )}
          style={labelStyle}
        >
          {t(field.label)}
        </label>
      )}
    </div>
  )
}

export default function FloatingLabelDemo({ config, variant, size }: DemoProps<FloatingLabelConfig>) {
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const reduced = useReducedMotionAlternative()
  const titleId = useId()
  const [values, setValues] = useState<Values>(() => (compact ? CARD_START : EMPTY))
  const [focused, setFocused] = useState<FieldKey | null>(null)
  const [status, setStatus] = useState<'idle' | 'missing' | 'complete'>('idle')
  const fields = compact ? FIELDS.slice(0, 2) : FIELDS

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus(values.name.trim() && values.email.trim() ? 'complete' : 'missing')
  }

  return (
    <div className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-3' : 'p-5 @max-[559px]/demo:p-3')}>
      <form
        noValidate
        aria-labelledby={titleId}
        onSubmit={submit}
        className={cn(
          'flex w-full flex-col rounded-2xl border border-border bg-card text-card-foreground shadow-md',
          compact ? 'max-w-[270px] gap-2 p-3.5' : 'max-w-[420px] gap-3 p-6 @max-[559px]/demo:p-5 [@container_demo_(max-height:440px)]:gap-2 [@container_demo_(max-height:440px)]:py-4',
        )}
      >
        <div className={compact ? '' : 'mb-1'}>
          <h2 id={titleId} className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[13px]' : 'text-[18px] [@container_demo_(max-height:440px)]:text-[16px]')}>
            {t('Create your account')}
          </h2>
          {compact ? null : <p className="mt-0.5 text-[13px] text-muted-foreground [@container_demo_(max-height:440px)]:text-[12.5px]">{t('We use these details to set up your workspace.')}</p>}
        </div>
        {fields.map((field) => (
          <Field
            key={field.key}
            field={field}
            value={values[field.key]}
            focused={focused === field.key}
            config={config}
            compact={compact}
            baseline={baseline}
            reduced={reduced}
            onChange={(event) => {
              const value = event.target.value
              setValues((current) => ({ ...current, [field.key]: value }))
              setStatus('idle')
            }}
            onFocus={() => setFocused(field.key)}
            onBlur={() => setFocused((current) => (current === field.key ? null : current))}
          />
        ))}
        {compact ? null : (
          <div className="mt-1 flex min-h-9 items-center gap-3">
            <button
              type="submit"
              data-demo="submit"
              className="h-9 shrink-0 rounded-lg bg-primary px-4 text-[13.5px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card [@container_demo_(max-height:440px)]:h-8"
            >
              {t('Create account')}
            </button>
            <p role="status" aria-live="polite" className="flex min-w-0 items-center gap-1.5 text-[12.5px] text-foreground">
              {status === 'complete' ? (
                <>
                  <CheckIcon aria-hidden className="size-3.5 shrink-0 text-success" />
                  {t('Details complete')}
                </>
              ) : status === 'missing' ? (
                <>
                  <CircleAlertIcon aria-hidden className="size-3.5 shrink-0 text-destructive" />
                  {t('Add your name and email')}
                </>
              ) : null}
            </p>
          </div>
        )}
      </form>
    </div>
  )
}

const INPUT = (key: FieldKey) => `[data-demo="input-${key}"]`
const FIELD = (key: FieldKey) => `[data-demo="field-${key}"]`
const LABEL = (key: FieldKey) => `[data-demo="label-${key}"]`

export const script: ScriptFactory<FloatingLabelConfig> = (b, { config, variant, size }) => {
  const on = variant === 'enhanced'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.88] }),
      ...b.click(INPUT('email'), { moveDuration: 700 }),
      b.wait(350),
      b.type(INPUT('email'), 'ava@example.com', { perChar: 85 }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Rest'),
    b.caption(on ? 'Each empty field shows its label inside, where the value will go' : 'Each empty field shows its name as placeholder text'),
    b.pointer('mouse', { at: [0.86, 0.86] }),
    b.wait(1300),
    b.mark('Focus'),
    b.caption(on ? 'On focus, the label moves up and shrinks instead of disappearing' : 'On focus, the placeholder still shows the name'),
    ...b.click(INPUT('name'), { moveDuration: 900 }),
    // Point at the label once it has arrived.
    b.wait(config.duration + 80),
    on ? b.notice(config.fieldStyle === 'outlined' ? 'The label moves onto the border and stays visible' : 'The label moves to the top of the field and stays visible', { target: LABEL('name'), placement: 'top', hold: 1900 }) : null,
    b.wait(400),
    b.mark('Type'),
    b.caption(on ? 'While typing, the label stays above the value' : 'The first character removes the placeholder'),
    b.type(INPUT('name'), 'Ava Thompson', { perChar: 75 }),
    on ? null : b.notice('Nothing says what this field is for any more', { target: FIELD('name'), placement: 'top', hold: 2000 }),
    b.wait(500),
    b.mark('Next field'),
    b.caption(on ? 'Tab to the next field: its label floats as well' : 'Tab to the next field'),
    b.tab(),
    b.wait(350),
    b.type(INPUT('email'), 'ava@example.com', { perChar: 75 }),
    b.wait(400),
    b.mark('Skip'),
    b.caption(on ? 'An optional field left empty: its label settles back inside' : 'An optional field left empty keeps its placeholder'),
    b.tab(),
    b.wait(900),
    b.tab(),
    on ? b.notice('Left empty, the label returns to its resting place', { target: FIELD('company'), placement: 'bottom', hold: 1600 }) : null,
    // The next note appears once this one is gone: both sit below the fields.
    b.wait(1700),
    b.mark('Review'),
    b.caption(on ? 'Every filled field still says what it holds' : 'Filled fields no longer say what they hold'),
    b.notice(on ? 'The form can be checked before it is sent' : 'Checking the form means guessing from the values', { target: '[data-demo="submit"]', placement: 'bottom', hold: 1500 }),
    b.wait(1600),
    b.hidePointer(),
    b.caption(null),
  ]
}
