import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ClipboardEvent, ChangeEvent, KeyboardEvent } from 'react'
import { CheckIcon, CircleAlertIcon, LoaderCircleIcon, ShieldCheckIcon } from 'lucide-react'
import { focusWithin, useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { OtpInputConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Status = 'idle' | 'verifying' | 'success' | 'error'

const CORRECT = '48291537'
const WRONG = '13579246'

/** The code the demo accepts for a given length. */
export function correctCode(length: number) {
  return CORRECT.slice(0, length)
}
/** A code that is guaranteed to be rejected for a given length. */
export function wrongCode(length: number) {
  return WRONG.slice(0, length)
}
/** Keeps digits only and limits the length. */
export function sanitizeCode(raw: string, length: number) {
  return raw.replace(/\D/g, '').slice(0, length)
}

const FIELD = '[data-demo="otp-field"]'
const VERIFY = '[data-demo="verify"]'

export default function OtpInputDemo({ config, variant, size }: DemoProps<OtpInputConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const inputRef = useRef<HTMLInputElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  /** Cancels the pending clear of a rejected code; an edit in the meantime keeps what the user typed. */
  const cancelClear = useRef<(() => void) | null>(null)

  const length = config.length
  const [typed, setValue] = useState('')
  // A shorter code chosen while more digits are typed: the field keeps what fits, not digits nobody can see.
  const value = baseline ? typed : typed.slice(0, length)
  const [cursor, setCursor] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [announce, setAnnounce] = useState('')
  const [focused, setFocused] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const cfg = useRef(config)
  cfg.current = config

  // Keep the native caret in step with our state (arrow keys, paste and filtered input).
  useLayoutEffect(() => {
    const input = inputRef.current
    if (input && focusWithin(input) === input && input.selectionStart !== cursor) input.setSelectionRange(cursor, cursor)
  }, [cursor, value])

  const shake = () => {
    if (reduced) return
    rowRef.current?.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }],
      { duration: 380, easing: 'ease-in-out' },
    )
  }

  const submit = (code: string) => {
    const c = cfg.current
    if (status === 'verifying' || status === 'success') return
    setStatus('verifying')
    setMessage('')
    setAnnounce(t('Verifying code'))
    timers.after(c.verifyDelay, () => {
      if (code === correctCode(c.length)) {
        setStatus('success')
        setAnnounce(t('Code verified. Signing you in.'))
      } else {
        const left = Math.max(0, 2 - attempts)
        const text = baseline
          ? t('That code is not valid. Check the message and try again.')
          : left > 0
            ? t.n(left, 'That code is incorrect. {count} attempt left.', 'That code is incorrect. {count} attempts left.')
            : t('That code is incorrect. Request a new code.')
        setStatus('error')
        setAttempts((n) => (n + 1) % 3)
        setMessage(text)
        setAnnounce(t('Error: {message}', { message: text }))
        shake()
        if (!baseline) {
          // Show the rejected digits briefly, then clear the field and keep focus in it.
          cancelClear.current = timers.after(700, () => {
            cancelClear.current = null
            setValue('')
            setCursor(0)
            inputRef.current?.focus({ preventScroll: true })
          })
        }
      }
    })
  }

  const apply = (raw: string, caret?: number | null) => {
    if (status === 'verifying' || status === 'success') return
    cancelClear.current?.()
    cancelClear.current = null
    if (baseline) {
      setValue(raw)
      setStatus('idle')
      setMessage('')
      return
    }
    const next = sanitizeCode(raw, cfg.current.length)
    setValue(next)
    setCursor(Math.min(caret ?? next.length, next.length))
    if (status === 'error') {
      setStatus('idle')
      setMessage('')
    }
    if (next.length === cfg.current.length && cfg.current.autoSubmit) submit(next)
  }

  const onChange = (event: ChangeEvent<HTMLInputElement>) => apply(event.target.value, event.target.selectionStart)

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (baseline) return
    event.preventDefault()
    apply(event.clipboardData.getData('text'))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (baseline) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      setCursor((c) => Math.max(0, Math.min(value.length, c + (event.key === 'ArrowLeft' ? -1 : 1))))
    } else if (event.key === 'Enter' && !cfg.current.autoSubmit && value.length === length) {
      event.preventDefault()
      submit(value)
    }
  }

  const verifyClick = () => {
    if (baseline && value.replace(/\s/g, '').length !== length) {
      setStatus('error')
      setMessage(t('Enter the {length}-digit code.', { length }))
      setAnnounce(t('Error: {message}', { message: t('Enter the {length}-digit code.', { length }) }))
      return
    }
    submit(baseline ? value.replace(/\s/g, '') : value)
  }

  useDemoApi({
    paste: (code: string) => {
      inputRef.current?.focus({ preventScroll: true })
      apply(code)
    },
    focusField: () => inputRef.current?.focus({ preventScroll: true }),
    verify: () => verifyClick(),
  })

  const busy = status === 'verifying'
  const done = status === 'success'
  const caretIndex = focused && !done && !busy ? Math.min(cursor, length - 1) : -1
  const split = config.groupSplit && length > 3 ? Math.ceil(length / 2) : -1
  const showButton = baseline || !config.autoSubmit
  const canVerify = baseline ? value.length > 0 : value.length === length
  const errorId = `${uid}-error`
  const hintId = `${uid}-hint`
  const labelId = `${uid}-label`
  const describedBy = [hintId, message ? errorId : null].filter(Boolean).join(' ')

  const boxes = Array.from({ length }, (_, index) => {
    const char = value[index]
    const isCaret = index === caretIndex
    const isError = status === 'error' && value.length > 0
    return (
      <div key={index} className="contents">
        {index === split ? <span aria-hidden className="mx-0.5 h-0.5 w-2 shrink-0 rounded-full bg-border" /> : null}
        <div
          aria-hidden
          data-demo={`box-${index}`}
          data-state={char ? 'filled' : 'empty'}
          className={cn(
            'relative flex min-w-0 flex-1 items-center justify-center rounded-lg bg-background font-semibold text-foreground tabular-nums shadow-xs ring-1 transition-[box-shadow,background-color] duration-150',
            compact ? 'h-10 max-w-[38px] text-[17px]' : 'h-14 max-w-[52px] text-[24px]',
            isError ? 'bg-destructive/8 ring-destructive' : done ? 'ring-success' : isCaret ? 'ring-2 ring-focus' : char ? 'ring-foreground/25' : 'ring-border',
          )}
        >
          {char ? <span className={cn(!reduced && 'animate-scale-in')}>{config.maskDigits ? '•' : char}</span> : null}
          {isCaret && !char ? <span className="h-5 w-px rounded-full bg-focus" /> : null}
        </div>
      </div>
    )
  })

  return (
    <div data-demo="screen" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('flex w-full flex-col items-center text-center', compact ? 'max-w-[300px] px-3' : 'max-w-[440px] px-6')}>
        <span className={cn('flex items-center justify-center rounded-full bg-accent-blue/12 text-accent-blue-text', compact ? 'mb-1.5 size-8' : 'mb-4 size-12')}>
          {done ? <CheckIcon className={compact ? 'size-4' : 'size-6'} aria-hidden /> : <ShieldCheckIcon className={compact ? 'size-4' : 'size-6'} aria-hidden />}
        </span>
        <p className={cn('font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[18px]')}>{t('Verify your identity')}</p>
        <p id={labelId} className={cn('text-muted-foreground', compact ? 'mt-0.5 mb-2 text-[11.5px]' : 'mt-1.5 mb-6 text-[13.5px]')}>
          {t('Enter the {length}-digit code we sent to •••• 4821', { length })}
        </p>

        {baseline ? (
          <input
            ref={inputRef}
            data-demo="otp-field"
            type="text"
            value={value}
            aria-labelledby={labelId}
            aria-describedby={message ? errorId : undefined}
            aria-invalid={status === 'error'}
            readOnly={busy || done}
            autoComplete="off"
            spellCheck={false}
            placeholder={t('Verification code')}
            onChange={onChange}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && canVerify) verifyClick()
            }}
            className={cn(
              'w-full rounded-lg bg-background px-3 text-left text-foreground shadow-xs ring-1 outline-none placeholder:text-tertiary focus-visible:ring-2 focus-visible:ring-focus',
              compact ? 'h-9 text-[13px]' : 'h-11 text-[15px]',
              status === 'error' ? 'ring-destructive' : done ? 'ring-success' : 'ring-border',
            )}
          />
        ) : (
          <div
            ref={rowRef}
            data-demo="otp-field"
            data-state={status}
            className={cn('relative flex w-full items-center justify-center', compact ? 'gap-1' : 'gap-2')}
            onPointerDown={() => inputRef.current?.focus({ preventScroll: true })}
          >
            {boxes}
            <input
              ref={inputRef}
              data-demo="otp-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={length}
              aria-labelledby={labelId}
              aria-describedby={describedBy}
              aria-invalid={status === 'error'}
              readOnly={busy || done}
              spellCheck={false}
              value={value}
              onChange={onChange}
              onPaste={onPaste}
              onKeyDown={onKeyDown}
              onSelect={(event) => {
                const s = event.currentTarget.selectionStart
                if (s !== null && s !== cursor && focusWithin(event.currentTarget) === event.currentTarget) setCursor(s)
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="absolute inset-0 size-full cursor-text opacity-0"
            />
          </div>
        )}

        <div className={cn('flex w-full items-center justify-center', compact ? 'mt-1.5 min-h-5' : 'mt-4 min-h-6')}>
          {busy ? (
            <p className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground" data-demo="status">
              <LoaderCircleIcon className="size-3.5 animate-spin" aria-hidden /> {t('Verifying…')}
            </p>
          ) : done ? (
            <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground" data-demo="status" data-state="success">
              <CheckIcon className="size-3.5 text-success" aria-hidden /> {t('Code verified')}
            </p>
          ) : message ? (
            <p id={errorId} data-demo="error" className={cn('flex items-center gap-1.5 text-[12.5px] text-foreground', !reduced && 'animate-fade-in')}>
              <CircleAlertIcon className="size-3.5 shrink-0 text-destructive" aria-hidden /> {message}
            </p>
          ) : (
            <p id={hintId} className="text-[12px] text-tertiary">
              {baseline ? t('Type the code from the text message.') : compact ? t('Digits only') : t('Digits only · paste a full code to fill every box')}
            </p>
          )}
        </div>
        {/* The hint id must exist while another message is shown. */}
        {busy || done || message ? <span id={hintId} className="sr-only">{t('Enter the code digits.')}</span> : null}

        {showButton ? (
          <button
            type="button"
            data-demo="verify"
            disabled={!canVerify || busy || done}
            onClick={verifyClick}
            className={cn(
              'mt-3 rounded-lg bg-primary font-medium text-primary-foreground outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-40',
              compact ? 'h-7 px-4 text-[12px]' : 'h-9 px-5 text-[13.5px]',
            )}
          >
            {t('Verify')}
          </button>
        ) : null}
        <div role="status" aria-live="polite" className="sr-only">
          {announce}
        </div>
      </div>
    </div>
  )
}

export const script: ScriptFactory<OtpInputConfig> = (b, { config, variant, size }) => {
  const wrong = wrongCode(config.length)
  const right = correctCode(config.length)
  const api = (name: string, ...args: unknown[]) => b.call(({ api: a }) => (a[name] as (...x: unknown[]) => void)(...args))
  const settled = b.waitFor((root) => !!root.querySelector('[data-demo="error"]'), { timeout: 2600 })

  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('One plain field: nothing shows how long the code is'),
      b.pointer('mouse', { at: [0.75, 0.8] }),
      ...b.click(FIELD, { moveDuration: 700 }),
      b.type(FIELD, wrong, { perChar: size === 'card' ? 90 : 130 }),
      stage && b.caption('Every code has to be sent by hand'),
      ...b.click(VERIFY, { moveDuration: 600 }),
      settled,
      stage && b.notice('The wrong code stays in the field until somebody deletes it', { target: FIELD, placement: 'bottom', hold: 1800 }),
      b.wait(stage ? 1800 : 1100),
      b.clear(FIELD),
      b.type(FIELD, right, { perChar: size === 'card' ? 90 : 130 }),
      ...b.click(VERIFY, { moveDuration: 500 }),
      b.waitFor((root) => !!root.querySelector('[data-state="success"]'), { timeout: 2500 }),
      b.wait(1200),
      b.caption(null),
      b.hidePointer(),
    ]
  }

  const submitStep = config.autoSubmit ? [] : [...b.click(VERIFY, { moveDuration: 500 })]
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.8] }),
      b.focus('[data-demo="otp-input"]'),
      b.type('[data-demo="otp-input"]', wrong, { perChar: 100 }),
      ...submitStep,
      settled,
      b.wait(1000),
      api('paste', right),
      b.wait(1900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Type'),
    b.caption('Click the field and type a code — digits fill the boxes one by one'),
    b.pointer('mouse', { at: [0.8, 0.85] }),
    ...b.click(FIELD, { moveDuration: 900 }),
    b.type('[data-demo="otp-input"]', wrong, { perChar: 170 }),
    b.notice(config.autoSubmit ? 'Submitting happens as soon as the last digit is in' : 'The Verify button enables once every box is filled', { target: '[data-demo="box-0"]', placement: 'top', hold: 1800 }),
    ...submitStep,
    b.mark('Error'),
    b.caption('A wrong code shows the error, shakes once and clears the field'),
    settled,
    b.notice('The message uses an icon and text, and focus stays in the field', { target: '[data-demo="error"]', placement: 'bottom', hold: 2200 }),
    b.wait(1700),
    b.mark('Paste'),
    b.caption('Pasting a full code fills every box at once'),
    api('paste', right),
    b.waitFor((root) => !!root.querySelector('[data-state="success"]'), { timeout: 2600 }),
    b.wait(1500),
    b.hidePointer(),
    b.caption(null),
  ]
}
