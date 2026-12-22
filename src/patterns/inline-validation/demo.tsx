import { useEffect, useId, useRef, useState } from 'react'
import { CheckIcon, CircleAlertIcon, LoaderCircleIcon } from 'lucide-react'
import { useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { InlineValidationConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type FieldKey = 'email' | 'username'
type Result = 'idle' | 'checking' | 'valid' | 'invalid'
type FieldState = { value: string; touched: boolean; result: Result; error: string }
type Phase = 'editing' | 'submitting' | 'done'

const TAKEN = ['admin', 'support', 'maya', 'team', 'fjord']
/** Simulated round trip of the availability request. Never a real network call. */
export const REQUEST_MS = 600

const EMPTY: FieldState = { value: '', touched: false, result: 'idle', error: '' }

export function validateEmail(value: string): string {
  const v = value.trim()
  if (!v) return t('Enter your work email.')
  if (!v.includes('@')) return t('Include an @ in the address, like name@company.com.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return t('Add the domain after the @, like name@company.com.')
  return ''
}

export function validateUsername(value: string): string {
  const v = value.trim()
  if (!v) return t('Choose a username.')
  if (v.length < 3) return t('Use at least 3 characters.')
  if (v.length > 20) return t('Use 20 characters or fewer.')
  if (!/^[a-z0-9._]+$/.test(v)) return t('Use lowercase letters, numbers, dots or underscores.')
  return ''
}

export function isTaken(value: string) {
  return TAKEN.includes(value.trim())
}

const LABEL: Record<FieldKey, string> = { email: 'Work email', username: 'Username' }

export default function InlineValidationDemo({ config, variant, size }: DemoProps<InlineValidationConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const cfg = useRef(config)
  cfg.current = config
  const [fields, setFields] = useState<Record<FieldKey, FieldState>>({ email: EMPTY, username: EMPTY })
  const [phase, setPhase] = useState<Phase>('editing')
  const [summary, setSummary] = useState<string[]>([])
  const [announce, setAnnounce] = useState('')
  const pending = useRef<Record<FieldKey, (() => void) | null>>({ email: null, username: null })
  const refs = { email: useRef<HTMLInputElement>(null), username: useRef<HTMLInputElement>(null) }
  const fieldsRef = useRef(fields)
  fieldsRef.current = fields

  // A submit that arrived while the username was still being checked: it goes out when the check says "available".
  const [waiting, setWaiting] = useState(false)

  const patch = (key: FieldKey, next: Partial<FieldState>) => setFields((f) => ({ ...f, [key]: { ...f[key], ...next } }))

  /** Runs the rules for one field. `delay` debounces the asynchronous availability lookup. */
  const validate = (key: FieldKey, value: string, options: { delay: number; touch: boolean; speak: boolean }) => {
    pending.current[key]?.()
    pending.current[key] = null
    const syncError = key === 'email' ? validateEmail(value) : validateUsername(value)
    if (syncError) {
      patch(key, { value, touched: options.touch || fieldsRef.current[key].touched, result: 'invalid', error: syncError })
      if (options.speak) setAnnounce(`${t(LABEL[key])}: ${syncError}`)
      return
    }
    if (key === 'email') {
      patch(key, { value, touched: true, result: 'valid', error: '' })
      return
    }
    patch(key, { value, touched: true, result: 'checking', error: '' })
    pending.current[key] = timers.after(options.delay + REQUEST_MS, () => {
      pending.current[key] = null
      const name = value.trim()
      if (isTaken(name)) {
        const error = t('{name} is taken. Try {name}.k or {name}2027.', { name })
        patch(key, { result: 'invalid', error })
        setAnnounce(error)
      } else {
        patch(key, { result: 'valid', error: '' })
        setAnnounce(t('{name} is available.', { name }))
      }
    })
  }

  const onChange = (key: FieldKey, value: string) => {
    setWaiting(false)
    if (baseline) {
      patch(key, { value, result: 'idle' })
      return
    }
    const mode = cfg.current.validateOn
    const state = fieldsRef.current[key]
    if (mode === 'input' || state.touched) validate(key, value, { delay: cfg.current.debounce, touch: true, speak: false })
    else patch(key, { value })
  }

  const onBlur = (key: FieldKey) => {
    if (baseline) return
    const state = fieldsRef.current[key]
    if (cfg.current.validateOn === 'submit' && !state.touched) return
    if (!state.value && !state.touched) return
    if (state.result === 'checking') return
    validate(key, state.value, { delay: 0, touch: true, speak: true })
  }

  const submit = () => {
    if (phase !== 'editing') return
    const current = fieldsRef.current
    const emailError = validateEmail(current.email.value)
    const nameError = validateUsername(current.username.value)
    const takenError = !nameError && isTaken(current.username.value) ? t('{name} is taken. Try {name}.k or {name}2027.', { name: current.username.value }) : ''
    const errors: Array<[FieldKey, string]> = []
    if (emailError) errors.push(['email', emailError])
    if (nameError || takenError) errors.push(['username', nameError || takenError])
    if (!baseline && !errors.length && current.username.result === 'checking') {
      setWaiting(true)
      setAnnounce(t('Waiting for the availability check, then your account is created.'))
      return
    }
    setWaiting(false)
    if (errors.length) {
      setFields((f) => {
        const next = { ...f }
        for (const key of ['email', 'username'] as FieldKey[]) {
          const found = errors.find(([k]) => k === key)
          next[key] = { ...f[key], touched: true, result: found ? 'invalid' : f[key].result === 'idle' ? 'valid' : f[key].result, error: found ? found[1] : '' }
        }
        return next
      })
      setSummary(errors.map(([k, e]) => `${t(LABEL[k])}: ${e}`))
      setAnnounce(t.n(errors.length, '{count} field needs attention. {message}', '{count} fields need attention. {message}', { message: errors[0][1] }))
      refs[errors[0][0]].current?.focus({ preventScroll: true })
      return
    }
    setSummary([])
    setPhase('submitting')
    timers.after(700, () => {
      setPhase('done')
      setAnnounce(t('Account created.'))
    })
  }

  useEffect(() => {
    if (!waiting) return
    const result = fields.username.result
    if (result === 'valid') submit()
    else if (result === 'invalid') setWaiting(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, fields.username.result])

  useDemoApi({ submit })

  const field = (key: FieldKey) => {
    const state = fields[key]
    const showError = !baseline && state.touched && state.result === 'invalid'
    const showOk = !baseline && config.showSuccess && state.result === 'valid'
    const checking = !baseline && state.result === 'checking'
    const inputId = `${uid}-${key}`
    const msgId = `${uid}-${key}-msg`
    const hintId = `${uid}-${key}-hint`
    const statusId = `${uid}-${key}-status`
    const hint = key === 'email' ? t('We will send a confirmation link here.') : t('3–20 characters: letters, numbers, dots or underscores.')
    const baselineError = baseline && phase === 'editing' && summary.length > 0 && state.result === 'invalid'
    return (
      <div key={key} data-demo={`field-${key}`} className="flex flex-col">
        <label htmlFor={inputId} className={cn('font-medium', compact ? 'mb-1 text-[11px]' : 'mb-1.5 text-[13px]')}>
          {t(LABEL[key])}
        </label>
        <div className="relative">
          <input
            ref={refs[key]}
            id={inputId}
            data-demo={`input-${key}`}
            type={key === 'email' ? 'email' : 'text'}
            autoComplete="off"
            spellCheck={false}
            value={state.value}
            readOnly={phase !== 'editing'}
            placeholder={key === 'email' ? 'name@company.com' : t('e.g. maya.k')}
            aria-invalid={showError || baselineError}
            aria-describedby={[hintId, showError ? msgId : null, checking ? statusId : null].filter(Boolean).join(' ')}
            onChange={(event) => onChange(key, event.target.value)}
            onBlur={() => onBlur(key)}
            className={cn(
              'w-full rounded-lg bg-background pr-9 pl-3 text-foreground shadow-xs ring-1 outline-none transition-[box-shadow] duration-150 placeholder:text-tertiary focus-visible:ring-2 focus-visible:ring-focus',
              compact ? 'h-8 text-[12px]' : 'h-10 text-[14px]',
              showError ? 'ring-destructive focus-visible:ring-destructive' : 'ring-border',
            )}
          />
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center">
            {checking ? <LoaderCircleIcon data-demo="spinner" className="size-4 animate-spin text-muted-foreground" /> : showOk ? <CheckIcon data-demo="ok" className={cn('size-4 text-success', !reduced && 'animate-scale-in')} /> : null}
          </span>
        </div>
        <div className={cn('flex items-start', compact ? 'mt-0.5 min-h-4' : 'mt-1.5 min-h-5')}>
          {showError ? (
            <p id={msgId} data-demo={`error-${key}`} className={cn('flex items-start gap-1.5 text-foreground', compact ? 'text-[10.5px]' : 'text-[12.5px]', !reduced && 'animate-fade-in')}>
              <CircleAlertIcon className={cn('shrink-0 text-destructive', compact ? 'mt-px size-3' : 'mt-0.5 size-3.5')} aria-hidden />
              <span>{state.error}</span>
            </p>
          ) : checking ? (
            <p id={statusId} className={cn('text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[12.5px]')}>
              {t('Checking availability…')}
            </p>
          ) : (
            <p id={hintId} className={cn('text-tertiary', compact ? 'text-[10.5px]' : 'text-[12.5px]')}>
              {showOk && key === 'username' ? t('{name} is available.', { name: state.value.trim() }) : compact ? '' : hint}
            </p>
          )}
          {showError || checking ? <span id={hintId} className="sr-only">{hint}</span> : null}
        </div>
      </div>
    )
  }

  return (
    <div data-demo="screen" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className={cn('w-full', compact ? 'max-w-[290px] px-3' : 'max-w-[400px] px-6')}
      >
        {phase === 'done' ? (
          <div data-demo="done" className={cn('flex flex-col items-center text-center', !reduced && 'animate-rise-in')}>
            <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckIcon className="size-6" aria-hidden />
            </span>
            <p className="text-[17px] font-semibold tracking-tight">{t('Account created')}</p>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {fields.email.value.trim() ? t('Check {email} to confirm your address.', { email: fields.email.value.trim() }) : t('Check your inbox to confirm your address.')}
            </p>
          </div>
        ) : (
          <>
            <p className={cn('font-semibold tracking-tight', compact ? 'mb-1.5 text-[13px]' : 'text-[18px] [@container_demo_(max-height:440px)]:mb-3')}>{t('Create your account')}</p>
            {!compact ? <p className="mt-1 mb-5 text-[13px] text-muted-foreground [@container_demo_(max-height:440px)]:hidden">{t('Start your 14-day trial of Fjord Analytics.')}</p> : null}
            {baseline && summary.length > 0 ? (
              <div data-demo="summary" role="group" aria-label={t('Form errors')} className={cn('mb-3 rounded-lg bg-destructive/8 ring-1 ring-destructive/40', compact ? 'p-2' : 'p-3 [@container_demo_(max-height:440px)]:mb-2 [@container_demo_(max-height:440px)]:p-2')}>
                <p className={cn('flex items-center gap-1.5 font-medium', compact ? 'text-[11px]' : 'text-[13px]')}>
                  <CircleAlertIcon className="size-3.5 text-destructive" aria-hidden /> {t.n(summary.length, '{count} error to fix', '{count} errors to fix')}
                </p>
                <ul className={cn('mt-1 list-disc pl-5 text-foreground', compact ? 'text-[10.5px]' : 'text-[12.5px]')}>
                  {summary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className={cn('flex flex-col', compact ? 'gap-1' : 'gap-3 [@container_demo_(max-height:440px)]:gap-1.5')}>
              {field('email')}
              {field('username')}
            </div>
            {!compact ? (
              <button
                type="submit"
                data-demo="submit"
                disabled={phase === 'submitting'}
                aria-busy={waiting || undefined}
                className="mt-4 [@container_demo_(max-height:440px)]:mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-[14px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-60"
              >
                {waiting ? (
                  <>
                    <LoaderCircleIcon className="size-4 animate-spin" aria-hidden /> {t('Waiting for the check…')}
                  </>
                ) : phase === 'submitting' ? (
                  <>
                    <LoaderCircleIcon className="size-4 animate-spin" aria-hidden /> {t('Creating account…')}
                  </>
                ) : (
                  t('Create account')
                )}
              </button>
            ) : null}
          </>
        )}
      </form>
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

const EMAIL = '[data-demo="input-email"]'
const NAME = '[data-demo="input-username"]'
const SUBMIT = '[data-demo="submit"]'

export const script: ScriptFactory<InlineValidationConfig> = (b, { config, variant, size }) => {
  const per = size === 'card' ? 70 : 80
  const call = (name: string) => b.call(({ api }) => (api[name] as () => void)())
  const done = b.waitFor((root) => !!root.querySelector('[data-demo="done"]'), { timeout: 2500 })
  const checked = b.wait(config.debounce + REQUEST_MS + 250)

  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('The address is incomplete, and the form says nothing about it'),
      b.pointer('mouse', { at: [0.8, 0.85] }),
      ...b.click(EMAIL, { moveDuration: 700 }),
      b.type(EMAIL, 'maya@fjord', { perChar: per }),
      ...b.click(NAME, { moveDuration: 600 }),
      b.type(NAME, 'maya', { perChar: per }),
      b.wait(500),
      stage && b.caption('Everything comes at once, after sending'),
      ...(size === 'card' ? [call('submit')] : b.click(SUBMIT, { moveDuration: 650 })),
      stage && b.notice('A list at the top: which field it means has to be looked up', { target: '[data-demo="summary"]', placement: 'right', hold: 2000 }),
      b.wait(stage ? 2000 : 1700),
      stage && b.caption('Whether it is right now shows only when it is sent again'),
      ...b.click(EMAIL, { moveDuration: 650 }),
      b.type(EMAIL, '.io', { perChar: per }),
      ...b.click(NAME, { moveDuration: 500 }),
      b.type(NAME, '.k', { perChar: per }),
      b.wait(500),
      ...(size === 'card' ? [call('submit')] : b.click(SUBMIT, { moveDuration: 650 })),
      done,
      b.wait(1200),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.85] }),
      ...b.click(EMAIL, { moveDuration: 600 }),
      b.type(EMAIL, 'maya@fjord', { perChar: per }),
      ...b.click(NAME, { moveDuration: 500 }),
      b.wait(1000),
      ...b.click(EMAIL, { moveDuration: 500 }),
      b.type(EMAIL, '.io', { perChar: per }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('On blur'),
    b.caption('Type an incomplete address, then leave the field'),
    b.pointer('mouse', { at: [0.8, 0.85] }),
    ...b.click(EMAIL, { moveDuration: 800 }),
    b.type(EMAIL, 'maya@fjord', { perChar: per }),
    ...b.click(NAME, { moveDuration: 600 }),
    b.notice(config.validateOn === 'submit' ? 'With “on submit”, nothing is flagged until the form is sent' : 'The message appears next to the field, with an icon and a suggestion', { target: '[data-demo="field-email"]', placement: 'right', hold: 2200 }),
    b.wait(700),
    b.mark('Fix'),
    b.caption('Fixing the value clears the error as you type'),
    ...b.click(EMAIL, { moveDuration: 600 }),
    b.type(EMAIL, '.io', { perChar: per }),
    b.wait(800),
    b.mark('Async'),
    b.caption('The username is checked after a short pause'),
    ...b.click(NAME, { moveDuration: 600 }),
    b.type(NAME, 'maya', { perChar: per }),
    ...b.click(EMAIL, { moveDuration: 500 }),
    checked,
    b.notice('A taken name explains the problem and suggests alternatives', { target: '[data-demo="field-username"]', placement: 'right', hold: 2200 }),
    b.wait(600),
    ...b.click(NAME, { moveDuration: 500 }),
    b.type(NAME, '.k', { perChar: per }),
    checked,
    b.wait(600),
    b.mark('Submit'),
    ...b.click(SUBMIT, { moveDuration: 700 }),
    done,
    b.wait(1000),
    b.hidePointer(),
    b.caption(null),
  ]
}
