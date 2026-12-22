import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, PartyPopperIcon } from 'lucide-react'
import { useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { MultiStepFormConfig } from './index'
import { EMPTY, firstInvalid, parseInvites, validateStep } from './utils'
import type { FormData, FormErrors } from './utils'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const STEPS = ['Account', 'Workspace', 'Invite', 'Review'] as const
const SIZES = ['Just me', '2–10', '11–50', '51+']

const INTRO = [
  'Tell us who you are so teammates recognise you.',
  'Name the space where your team will work.',
  'Optional: invite teammates now, or do it later.',
  'Check everything before we create your workspace.',
]

/** The messages of validateStep (utils.ts) stay English there and are translated where they are shown. */
const MESSAGES = [
  'Enter your full name.',
  'Enter your work email.',
  'Enter a valid email address, like name@company.com.',
  'Choose a workspace name with at least 3 characters.',
  'Select the size of your team.',
]
const errorText = (message: string) => {
  const invalid = /^“(.*)” is not a valid email address\.$/.exec(message)
  if (invalid) return t('“{address}” is not a valid email address.', { address: invalid[1] })
  return MESSAGES.includes(message) ? t(message) : message
}

export default function MultiStepFormDemo({ config, variant, size }: DemoProps<MultiStepFormConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reducedMotion = useReducedMotionAlternative()

  const panelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const fieldRefs = useRef(new Map<string, HTMLElement>())
  const previous = useRef<{ step: number; done: boolean } | null>(null)
  const motion = useRef({ distance: config.distance, duration: config.duration, reduced: reducedMotion })
  motion.current = { distance: config.distance, duration: config.duration, reduced: reducedMotion }

  const [step, setStep] = useState(0)
  const [furthest, setFurthest] = useState(0)
  const [data, setData] = useState<FormData>(EMPTY)
  const [errors, setErrors] = useState<FormErrors>({})
  const [done, setDone] = useState(false)
  const [announce, setAnnounce] = useState('')

  const setField = (key: keyof FormData, value: string) => {
    setData((current) => ({ ...current, [key]: value }))
    // Fields with a visible error are re-checked as the user types, so the message disappears when fixed.
    if (errors[key]) setErrors((current) => ({ ...current, [key]: validateStep(enhanced ? step : stepOfKey(key), { ...data, [key]: value })[key] }))
  }

  /* ——— slide + focus on step change ——— */
  useLayoutEffect(() => {
    const before = previous.current
    previous.current = { step, done }
    // Nothing has changed yet: the first run, also when React runs the effects of a mount twice (in development).
    // The heading must not take the focus when the page loads.
    if (!before || (before.step === step && before.done === done)) return
    const direction = step >= before.step ? 1 : -1
    const panel = panelRef.current
    if (panel && typeof panel.animate === 'function') {
      const distance = motion.current.reduced ? 0 : motion.current.distance * direction
      panel.animate(
        [
          { opacity: 0, transform: `translateX(${distance}px)` },
          { opacity: 1, transform: 'translateX(0)' },
        ],
        { duration: motion.current.reduced ? 120 : motion.current.duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      )
    }
    headingRef.current?.focus({ preventScroll: true })
  }, [step, done])

  /* ——— navigation ——— */
  const focusField = (key: keyof FormData | null) => {
    if (key) fieldRefs.current.get(key)?.focus({ preventScroll: true })
  }

  const attempt = (): boolean => {
    const found = validateStep(step, data)
    setErrors(found)
    const count = Object.keys(found).length
    if (count > 0) {
      setAnnounce(t.n(count, '{count} field needs attention.', '{count} fields need attention.'))
      focusField(firstInvalid(found))
      return false
    }
    return true
  }

  const goTo = (target: number) => {
    if (target === step || done) return
    if (target > step && !attempt()) return
    setErrors({})
    setStep(target)
    setFurthest((value) => Math.max(value, target))
    setAnnounce(t('Step {current} of {total}: {name}', { current: target + 1, total: STEPS.length, name: t(STEPS[target]) }))
  }

  const next = () => goTo(step + 1)
  const back = () => goTo(step - 1)

  const submit = () => {
    setDone(true)
    setAnnounce(t('Workspace {name} created.', { name: data.workspace }))
  }

  useDemoApi({
    set: (key: keyof FormData, value: string) => setField(key, value),
    next: () => next(),
    back: () => back(),
    goTo: (target: number) => goTo(target),
    submit: () => submit(),
  })

  // Maps a key to the step that owns it (used by the single-page baseline).
  function stepOfKey(key: keyof FormData) {
    return key === 'name' || key === 'email' ? 0 : key === 'workspace' || key === 'size' ? 1 : 2
  }

  const onBaselineSubmit = () => {
    const found: FormErrors = { ...validateStep(0, data), ...validateStep(1, data), ...validateStep(2, data) }
    setErrors(found)
    const count = Object.keys(found).length
    if (count > 0) {
      setAnnounce(t.n(count, '{count} field needs attention.', '{count} fields need attention.'))
      focusField(firstInvalid(found))
      return
    }
    submit()
  }

  /* ——— fields ——— */
  const inputClass = (key: keyof FormData) =>
    cn(
      'w-full rounded-lg border bg-card px-3 text-foreground outline-none placeholder:text-tertiary focus-visible:ring-2 focus-visible:ring-focus',
      compact ? 'h-6 text-[11px]' : 'h-10 text-[14px]',
      errors[key] ? 'border-error' : 'border-border',
    )

  const field = (key: 'name' | 'email' | 'workspace', label: string, placeholder: string, type = 'text', autoComplete?: string) => {
    const id = `${uid}-${key}`
    return (
      <div className={cn('flex flex-col', compact ? 'gap-0.5' : 'gap-1')}>
        <label htmlFor={id} className={cn('font-medium', compact ? 'text-[10.5px]' : 'text-[13px]')}>
          {t(label)}
        </label>
        <input
          ref={(element) => {
            if (element) fieldRefs.current.set(key, element)
            else fieldRefs.current.delete(key)
          }}
          id={id}
          data-demo={`field-${key}`}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={data[key]}
          aria-invalid={errors[key] ? true : undefined}
          aria-describedby={errors[key] ? `${id}-error` : undefined}
          onChange={(event) => setField(key, event.target.value)}
          onBlur={() => {
            if (config.validateOnBlur && data[key]) setErrors((current) => ({ ...current, [key]: validateStep(enhanced ? step : stepOfKey(key), data)[key] }))
          }}
          className={inputClass(key)}
        />
        {errors[key] ? (
          <p id={`${id}-error`} data-demo={`error-${key}`} className={cn('text-error-text', compact ? 'text-[10.5px]' : 'text-[12px]')}>
            {errorText(errors[key])}
          </p>
        ) : null}
      </div>
    )
  }

  const sizeField = (
    <div className="flex flex-col gap-1">
      <span id={`${uid}-size-label`} className={cn('font-medium', compact ? 'text-[11px]' : 'text-[13px]')}>
        {t('Team size')}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${uid}-size-label`}
        aria-describedby={errors.size ? `${uid}-size-error` : undefined}
        aria-invalid={errors.size ? true : undefined}
        className={cn('grid gap-2', compact ? 'grid-cols-4' : 'grid-cols-2 @min-[480px]/demo:grid-cols-4')}
      >
        {SIZES.map((option, index) => {
          const checked = data.size === option
          const tabbable = checked || (!data.size && index === 0)
          return (
            <button
              key={option}
              ref={(element) => {
                if (element && index === 0) fieldRefs.current.set('size', element)
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={tabbable ? 0 : -1}
              data-demo={`size-${index}`}
              onClick={() => setField('size', option)}
              onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
                const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
                if (!delta) return
                event.preventDefault()
                const nextOption = SIZES[(index + delta + SIZES.length) % SIZES.length]
                setField('size', nextOption)
                const group = event.currentTarget.parentElement
                ;(group?.querySelectorAll('[role="radio"]')[(index + delta + SIZES.length) % SIZES.length] as HTMLElement | undefined)?.focus({ preventScroll: true })
              }}
              className={cn(
                'rounded-lg border font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus',
                compact ? 'h-7 text-[11px]' : 'h-10 text-[13px]',
                checked ? 'border-chip-on-border bg-chip-on text-foreground' : 'border-border bg-card text-muted-foreground',
              )}
            >
              {t(option)}
            </button>
          )
        })}
      </div>
      {errors.size ? (
        <p id={`${uid}-size-error`} data-demo="error-size" className={cn('text-error-text', compact ? 'text-[10.5px]' : 'text-[12px]')}>
          {errorText(errors.size)}
        </p>
      ) : null}
    </div>
  )

  const invitesField = (
    <div className="flex flex-col gap-1">
      <label htmlFor={`${uid}-invites`} className={cn('font-medium', compact ? 'text-[11px]' : 'text-[13px]')}>
        {t.rich('Teammate emails <muted>(optional)</muted>', { muted: (children) => <span className="font-normal text-muted-foreground">{children}</span> })}
      </label>
      <textarea
        ref={(element) => {
          if (element) fieldRefs.current.set('invites', element)
          else fieldRefs.current.delete('invites')
        }}
        id={`${uid}-invites`}
        data-demo="field-invites"
        rows={compact ? 2 : 3}
        placeholder={'leo@northwind.example, priya@northwind.example'}
        value={data.invites}
        aria-invalid={errors.invites ? true : undefined}
        aria-describedby={errors.invites ? `${uid}-invites-error` : `${uid}-invites-hint`}
        onChange={(event) => setField('invites', event.target.value)}
        className={cn(inputClass('invites'), 'resize-none py-2')}
        style={{ height: 'auto' }}
      />
      {errors.invites ? (
        <p id={`${uid}-invites-error`} data-demo="error-invites" className={cn('text-error-text', compact ? 'text-[10.5px]' : 'text-[12px]')}>
          {errorText(errors.invites)}
        </p>
      ) : (
        <p id={`${uid}-invites-hint`} className={cn('text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[12px]')}>
          {t('Separate addresses with commas. You can always invite people later.')}
        </p>
      )}
    </div>
  )

  const invitees = parseInvites(data.invites)
  const review = (
    <dl className="divide-y divide-separator">
      {[
        { label: 'Name', value: data.name, step: 0, what: 'account' },
        { label: 'Email', value: data.email, step: 0, what: 'account' },
        { label: 'Workspace', value: data.workspace, step: 1, what: 'workspace' },
        { label: 'Team size', value: t(data.size), step: 1, what: 'workspace' },
        { label: 'Invitations', value: invitees.length ? t.n(invitees.length, '{count} person', '{count} people') : t('None yet'), step: 2, what: 'invitations' },
      ]
        .slice(0, compact ? 3 : 5)
        .map((row) => (
          <div key={row.label} className={cn('flex items-center gap-3', compact ? 'h-7 text-[11px]' : 'h-10 text-[13px]')}>
            <dt className="w-24 shrink-0 text-muted-foreground">{t(row.label)}</dt>
            <dd className="min-w-0 flex-1 truncate font-medium">{row.value || '—'}</dd>
            <button type="button" data-demo={`edit-${row.step}`} onClick={() => goTo(row.step)} className="rounded-md px-1.5 py-0.5 text-accent-blue-text outline-none focus-visible:ring-2 focus-visible:ring-focus">
              {t.rich('Edit<sr> {section}</sr>', { sr: (children) => <span className="sr-only">{children}</span> }, { section: t(row.what) })}
            </button>
          </div>
        ))}
    </dl>
  )

  /* ——— stepper ——— */
  const stepper = (
    <ol aria-label={t('Progress')} data-demo="stepper" className="flex items-center">
      {STEPS.map((label, index) => {
        const current = !done && index === step
        const complete = !current && (done || index < furthest || index < step)
        const clickable = !done && index <= furthest && !current
        const content = (
          <>
            <span
              aria-hidden
              className={cn(
                'grid shrink-0 place-items-center rounded-full border font-semibold transition-colors',
                compact ? 'size-[18px] text-[10px]' : 'size-7 text-[12px]',
                complete ? 'border-foreground bg-foreground text-background' : current ? 'border-accent-blue bg-chip-on text-accent-blue-text' : 'border-border bg-card text-muted-foreground',
              )}
              style={{ transitionDuration: `${reducedMotion ? 0 : 200}ms` }}
            >
              {complete ? <CheckIcon className={compact ? 'size-3' : 'size-3.5'} strokeWidth={3} /> : index + 1}
            </span>
            <span className={cn('whitespace-nowrap', compact ? 'sr-only' : 'sr-only @min-[420px]/demo:not-sr-only', current ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{t(label)}</span>
            <span className="sr-only"> {complete && !current ? t('(completed)') : current ? t('(current step)') : t('(not started)')}</span>
          </>
        )
        const itemClass = cn('flex items-center gap-2 rounded-full outline-none', compact ? 'text-[10px]' : 'text-[13px]')
        return (
          <li key={label} className={cn('flex items-center', index < STEPS.length - 1 && 'flex-1')}>
            {clickable ? (
              <button type="button" data-demo={`step-${index}`} onClick={() => goTo(index)} className={cn(itemClass, 'focus-visible:ring-2 focus-visible:ring-focus')}>
                {content}
              </button>
            ) : (
              <span data-demo={`step-${index}`} aria-current={current ? 'step' : undefined} className={itemClass}>
                {content}
              </span>
            )}
            {index < STEPS.length - 1 ? (
              <span aria-hidden className={cn('mx-2 h-px flex-1 transition-colors', index < (done ? STEPS.length : furthest) ? 'bg-foreground' : 'bg-border')} style={{ transitionDuration: `${reducedMotion ? 0 : 300}ms` }} />
            ) : null}
          </li>
        )
      })}
    </ol>
  )

  const primary = cn(
    'inline-flex items-center justify-center gap-1.5 rounded-lg bg-foreground font-medium text-background outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card',
    compact ? 'h-6 px-3 text-[11px]' : 'h-10 px-4 text-[13.5px]',
  )
  const secondary = cn(
    'inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
    compact ? 'h-6 px-2.5 text-[11px]' : 'h-10 px-3.5 text-[13.5px]',
  )

  /* ——— enhanced wizard ——— */
  if (enhanced) {
    return (
      <div className="relative flex size-full items-center justify-center overflow-hidden">
        <div className={cn('flex flex-col rounded-2xl bg-card shadow-[var(--ring-card)]', compact ? 'h-[182px] w-[92%] max-w-[300px] px-3 py-1.5' : 'w-[min(92%,600px)] px-7 py-6')} data-demo="wizard">
          {stepper}
          <div className={cn('min-h-0 flex-1', compact ? 'mt-1.5' : 'mt-6')}>
            <div ref={panelRef} data-demo="panel" data-step={step}>
              {done ? (
                <div className={cn('flex flex-col items-center text-center', compact ? 'gap-1 pt-2' : 'gap-2 py-6')}>
                  <span className={cn('grid place-items-center rounded-full bg-success/15 text-success', compact ? 'size-7' : 'size-12')} aria-hidden>
                    <PartyPopperIcon className={compact ? 'size-3.5' : 'size-6'} />
                  </span>
                  <h2 ref={headingRef} tabIndex={-1} data-demo="heading" className={cn('font-semibold tracking-tight outline-none', compact ? 'text-[13px]' : 'text-[19px]')}>
                    {t('Workspace created')}
                  </h2>
                  <p className={cn('text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[13px]')}>
                    {t('{name} is ready.', { name: data.workspace })} {invitees.length ? t.n(invitees.length, '{count} invitation sent.', '{count} invitations sent.') : t('Invite teammates any time.')}
                  </p>
                </div>
              ) : (
                <>
                  <h2 ref={headingRef} tabIndex={-1} data-demo="heading" className={cn('font-semibold tracking-tight outline-none', compact ? 'text-[13px]' : 'text-[19px]')}>
                    {t('Step {current} of {total}: {name}', { current: step + 1, total: STEPS.length, name: t(STEPS[step]) })}
                  </h2>
                  {compact ? null : <p className="mt-0.5 mb-4 text-[13px] text-muted-foreground">{t(INTRO[step])}</p>}
                  <div className={cn('flex flex-col', compact ? 'mt-0.5 gap-0.5' : 'gap-4')}>
                    {step === 0 ? (
                      <>
                        {field('name', 'Full name', 'Maya Chen', 'text', 'name')}
                        {field('email', 'Work email', 'maya@northwind.example', 'email', 'email')}
                      </>
                    ) : null}
                    {step === 1 ? (
                      <>
                        {field('workspace', 'Workspace name', 'Northwind Studio')}
                        {sizeField}
                      </>
                    ) : null}
                    {step === 2 ? invitesField : null}
                    {step === 3 ? review : null}
                  </div>
                </>
              )}
            </div>
          </div>
          {done ? null : (
            <div className={cn('flex items-center justify-between', compact ? 'mt-1.5' : 'mt-6')}>
              <button type="button" data-demo="back" onClick={back} aria-disabled={step === 0} className={cn(secondary, step === 0 && 'invisible')} tabIndex={step === 0 ? -1 : 0}>
                <ArrowLeftIcon className="size-3.5" aria-hidden />
                {t('Back')}
              </button>
              {step === STEPS.length - 1 ? (
                <button type="button" data-demo="submit" onClick={submit} className={primary}>
                  <CheckIcon className="size-3.5" aria-hidden />
                  {t('Create workspace')}
                </button>
              ) : (
                <button type="button" data-demo="next" onClick={next} className={primary}>
                  {t('Next')}
                  <ArrowRightIcon className="size-3.5" aria-hidden />
                </button>
              )}
            </div>
          )}
        </div>
        <div className="sr-only" role="status" aria-live="polite">
          {announce}
        </div>
      </div>
    )
  }

  /* ——— baseline: one long form ——— */
  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden">
      <div className={cn('flex flex-col rounded-2xl bg-card shadow-[var(--ring-card)]', compact ? 'h-[182px] w-[92%] max-w-[300px]' : 'h-[min(100%-32px,440px)] w-[min(92%,600px)]')} data-demo="wizard">
        <div className={cn('shrink-0 border-b border-separator', compact ? 'px-3 py-1.5' : 'px-7 py-4')}>
          <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[17px]')} data-demo="heading">
            {done ? t('Workspace created') : t('Set up your workspace')}
          </h2>
        </div>
        <div data-demo="scroller" tabIndex={0} role="region" aria-label={t('Setup form')} className={cn('min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset', compact ? 'px-3 py-2' : 'px-7 py-5')}>
          {done ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-success/15 text-success" aria-hidden>
                <PartyPopperIcon className="size-6" />
              </span>
              <p className="text-[13px] text-muted-foreground">{t('{name} is ready.', { name: data.workspace })}</p>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault()
                onBaselineSubmit()
              }}
              className={cn('flex flex-col', compact ? 'gap-1.5' : 'gap-5')}
              id={`${uid}-form`}
            >
              {field('name', 'Full name', 'Maya Chen', 'text', 'name')}
              {field('email', 'Work email', 'maya@northwind.example', 'email', 'email')}
              {field('workspace', 'Workspace name', 'Northwind Studio')}
              {sizeField}
              {invitesField}
              <button type="submit" data-demo="submit" className={cn(primary, 'self-end')}>
                {t('Create workspace')}
              </button>
            </form>
          )}
        </div>
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

const NEXT = '[data-demo="next"]'
const field = (key: string) => `[data-demo="field-${key}"]`

export const script: ScriptFactory<MultiStepFormConfig> = (b, { config, size, variant }) => {
  const slides = config.duration > 0 && config.distance > 0
  const call = (name: string, ...args: unknown[]) => b.call(({ api }) => (api[name] as (...a: unknown[]) => void)(...args))

  if (size === 'card') {
    if (variant === 'baseline') {
      return [
        b.pointer('mouse', { at: [0.8, 0.85] }),
        call('set', 'name', 'Maya Chen'),
        b.moveTo('[data-demo="scroller"]', { duration: 600 }),
        b.scroll('[data-demo="scroller"]', { by: 140, duration: 900 }),
        b.wait(500),
        b.scroll('[data-demo="scroller"]', { to: 'start', duration: 700 }),
        b.wait(300),
      ]
    }
    return [
      b.pointer('mouse', { at: [0.8, 0.85] }),
      b.moveTo(NEXT, { duration: 600 }),
      call('next'),
      b.wait(700),
      call('set', 'name', 'Maya Chen'),
      call('set', 'email', 'maya@northwind.example'),
      b.wait(500),
      call('next'),
      b.wait(800),
      call('back'),
      b.wait(800),
    ]
  }

  if (variant === 'baseline') {
    return [
      b.mark('One long form'),
      b.caption('Everything is asked at once on one long page'),
      b.pointer('mouse', { at: [0.8, 0.85] }),
      b.type(field('name'), 'Maya Chen', { perChar: 45 }),
      b.type(field('email'), 'maya@northwind', { perChar: 35 }),
      b.scroll('[data-demo="scroller"]', { by: 230, duration: 1100 }),
      b.notice('The user cannot see how much is left, and mistakes surface only at the end', { target: '[data-demo="submit"]', placement: 'top', hold: 2400 }),
      b.type(field('workspace'), 'Northwind Studio', { perChar: 35 }),
      b.scroll('[data-demo="scroller"]', { to: 'end', duration: 900 }),
      ...b.click('[data-demo="submit"]', { moveDuration: 800 }),
      b.wait(500),
      b.notice('Errors appear far from where the user is looking', { target: '[data-demo="scroller"]', placement: 'left', hold: 2200 }),
      b.wait(1600),
      b.hidePointer(),
      b.caption(null),
    ]
  }

  return [
    b.mark('Validate'),
    b.caption('Each step is validated before moving on'),
    b.pointer('mouse', { at: [0.85, 0.9] }),
    ...b.click(NEXT, { moveDuration: 800 }),
    b.notice('Errors are attached to their fields and focus moves to the first one', { target: field('name'), placement: 'right', hold: 2200 }),
    b.wait(450),
    b.type(field('name'), 'Maya Chen', { perChar: 40 }),
    b.type(field('email'), 'maya@northwind.example', { perChar: 28 }),
    ...b.click(NEXT, { moveDuration: 600 }),
    b.mark('Forward'),
    b.caption(slides ? 'Moving forward slides the next step in from the right' : 'Moving forward shows the next step'),
    b.notice('Focus moves to the new heading, which says “Step 2 of 4”', { target: '[data-demo="heading"]', placement: 'bottom', hold: 2200 }),
    b.wait(700),
    b.type(field('workspace'), 'Northwind Studio', { perChar: 30 }),
    ...b.click('[data-demo="size-1"]', { moveDuration: 600 }),
    ...b.click(NEXT, { moveDuration: 500 }),
    b.wait(500),
    b.type(field('invites'), 'leo@northwind.example', { perChar: 28 }),
    ...b.click(NEXT, { moveDuration: 600 }),
    b.mark('Back'),
    b.caption('Completed steps are clickable, and nothing entered is lost'),
    ...b.click('[data-demo="step-0"]', { moveDuration: 700 }),
    b.notice(slides ? 'Going back slides the other way — the data is still there' : 'Going back: the data is still there', { target: field('name'), placement: 'right', hold: 2200 }),
    b.wait(700),
    ...b.click('[data-demo="step-3"]', { moveDuration: 500 }),
    b.wait(800),
    ...b.click('[data-demo="submit"]', { moveDuration: 700 }),
    b.wait(1000),
    b.hidePointer(),
    b.caption(null),
  ]
}
