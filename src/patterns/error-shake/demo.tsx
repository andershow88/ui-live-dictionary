import { useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CheckIcon, CircleAlertIcon, LoaderCircleIcon } from 'lucide-react'
import { useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ErrorShakeConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const CORRECT = 'correct-horse'

/** Damped horizontal oscillation sampled into keyframes: x(t) = A · e^(−3t) · sin(2π · cycles · t). */
export function shakeKeyframes(amplitude: number, cycles: number): Keyframe[] {
  const samples = Math.max(12, Math.round(cycles * 8))
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = i / samples
    const x = amplitude * Math.exp(-3 * t) * Math.sin(2 * Math.PI * cycles * t)
    return { transform: `translateX(${x.toFixed(2)}px)`, offset: t }
  })
}

export default function ErrorShakeDemo({ config, variant, size }: DemoProps<ErrorShakeConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const cfg = useLatest(config)
  const uid = useId()
  const [email, setEmail] = useState(compact ? '' : 'mara.lindqvist@northwind.example')
  const [password, setPassword] = useState('')
  const [phase, setPhase] = useState<'idle' | 'checking' | 'success'>('idle')
  const [error, setError] = useState(false)
  const shakeRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const shaking = useRef<Animation | null>(null)

  const submit = () => {
    if (phase === 'checking') return // a signed-in form can be sent again (to try another password)
    setPhase('checking')
    timers.after(380, () => {
      if (inputRef.current && inputRef.current.value !== CORRECT) {
        setPhase('idle')
        setError(true)
        if (enhanced) {
          const { amplitude, cycles, duration } = cfg.current
          shaking.current?.cancel()
          if (!reduced && shakeRef.current) shaking.current = shakeRef.current.animate(shakeKeyframes(amplitude, cycles), { duration, easing: 'linear' })
          inputRef.current.focus({ preventScroll: true })
          inputRef.current.select()
        }
      } else {
        setError(false)
        setPhase('success')
      }
    })
  }
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      submit()
    }
  }

  const invalid = enhanced && error
  const errorId = `${uid}-error`
  const field = 'w-full rounded-lg border bg-background outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-focus'
  const fieldSize = compact ? 'h-7 px-2 text-[10px]' : 'h-10 px-3 text-[14px]'

  return (
    <div data-demo="root" className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-3' : 'p-6')}>
      <form
        data-demo="card"
        aria-label={t('Sign in')}
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className={cn('w-full rounded-2xl border border-border bg-card shadow-md', compact ? 'max-w-[250px] p-3' : 'max-w-[380px] p-7')}
      >
        <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[19px]')}>{t('Sign in to Northwind')}</h2>
        {!compact ? <p className="mt-1 mb-5 text-[13px] text-muted-foreground">{t('Welcome back. Enter your details to continue.')}</p> : <div className="h-1.5" />}
        {!compact ? (
          <label className="mb-3.5 block">
            <span className="mb-1.5 block text-[12px] font-medium">{t('Email')}</span>
            <input data-demo="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="off" className={cn(field, fieldSize, 'border-input')} />
          </label>
        ) : null}
        <label className="block" htmlFor={`${uid}-password`}>
          <span className={cn('block font-medium', compact ? 'mb-0.5 text-[9px]' : 'mb-1.5 text-[12px]')}>{t('Password')}</span>
        </label>
        <div ref={shakeRef} data-demo="shake" className="relative">
          <input
            ref={inputRef}
            id={`${uid}-password`}
            data-demo="password"
            type="password"
            value={password}
            autoComplete="off"
            aria-invalid={invalid}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => {
              setPassword(event.target.value)
              if (error) setError(false)
            }}
            onKeyDown={onKey}
            className={cn(field, fieldSize, invalid ? 'border-destructive pr-8 ring-2 ring-destructive/25' : 'border-input')}
          />
          {invalid ? <CircleAlertIcon aria-hidden data-demo="error-icon" className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-destructive', compact ? 'right-2 size-3' : 'right-3 size-4')} /> : null}
        </div>
        <div className={cn('flex flex-col', compact ? 'min-h-[20px]' : 'min-h-[40px]')}>
          {error ? (
            <p id={errorId} role="alert" data-demo="error" className={cn('text-error-text', compact ? 'mt-1 text-[9px] leading-3' : 'mt-1.5 text-[12.5px] leading-4')}>
              {compact ? t('Incorrect password. Try again.') : t('Incorrect password. Check Caps Lock or reset your password.')}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          data-demo="submit"
          onClick={submit}
          disabled={phase === 'checking'}
          className={cn(
            'inline-flex w-full items-center justify-center gap-2 rounded-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card',
            compact ? 'mt-0.5 h-7 text-[10px]' : 'mt-1 h-10 text-[14px]',
            phase === 'success' ? 'bg-success text-success-foreground' : 'bg-primary text-primary-foreground',
            phase === 'checking' && 'opacity-80',
          )}
        >
          {phase === 'checking' ? <LoaderCircleIcon className="size-4 animate-spin" /> : phase === 'success' ? <CheckIcon className="size-4" /> : null}
          {phase === 'checking' ? t('Signing in…') : phase === 'success' ? t('Signed in') : t('Sign in')}
        </button>
      </form>
    </div>
  )
}

export const script: ScriptFactory<ErrorShakeConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  const settle = config.duration + 500
  const PASSWORD = '[data-demo="password"]'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.2] }),
      ...b.click(PASSWORD, { moveDuration: 500 }),
      b.type(PASSWORD, 'sunshine1', { perChar: 50 }),
      ...b.click('[data-demo="submit"]', { moveDuration: 450 }),
      b.wait(settle + 600),
    ]
  }
  return [
    b.mark('Wrong password'),
    b.caption('A wrong password is submitted'),
    b.pointer('mouse', { at: [0.85, 0.2] }),
    ...b.click(PASSWORD, { moveDuration: 700 }),
    b.type(PASSWORD, 'sunshine1', { perChar: 70 }),
    ...b.click('[data-demo="submit"]', { moveDuration: 600 }),
    b.mark('Reject'),
    b.caption(baseline ? 'The message appears, without any motion' : 'The field shakes, turns red and says what is wrong'),
    b.wait(520 + (baseline ? 0 : config.duration * 0.5)),
    b.notice(baseline ? 'Only a line of text changed: easy to miss' : 'The shake is a damped oscillation; the red outline, the icon and the message say the same thing', { target: '[data-demo="shake"]', placement: 'right', hold: 2200 }),
    b.wait(settle),
    b.mark('Recover'),
    b.caption(baseline ? 'The user must find the field again' : 'Focus returns to the field with its text selected'),
    b.wait(1100),
    b.clear(PASSWORD),
    b.type(PASSWORD, 'correct-horse', { perChar: 55 }),
    b.wait(300),
    ...b.click('[data-demo="submit"]', { moveDuration: 600 }),
    b.wait(1500),
    b.hidePointer(),
    b.caption(null),
  ]
}
