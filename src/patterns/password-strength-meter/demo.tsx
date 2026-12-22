import { useId, useRef, useState } from 'react'
import { CheckIcon, EyeIcon, EyeOffIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react'
import { useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { PasswordStrengthConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** A deliberately tiny stand-in for a real list of common or breached passwords. */
export const COMMON = ['password', '123456', '12345678', 'qwerty', 'letmein', 'welcome', 'iloveyou', 'admin', 'monkey', 'dragon', 'sunshine', 'football']
const COMMON_PATTERN = /^(password|summer|winter|welcome|qwerty|letmein|admin|dragon|monkey)\W*\d*\W*$/i

export type Strength = { level: -1 | 0 | 1 | 2 | 3 | 4; label: string; hint: string; common: boolean }

export const LEVELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'] as const

/** Length-weighted heuristic: effective length counts at most two characters per distinct character. No composition rules. */
export function effectiveLength(value: string) {
  return Math.min(value.length, new Set(value.toLowerCase()).size * 2)
}

export function evaluate(value: string, minLength: number, checkCommon: boolean): Strength {
  if (!value) return { level: -1, label: '', hint: t('Use at least {minLength} characters. Longer is better.', { minLength }), common: false }
  if (checkCommon && (COMMON.includes(value.toLowerCase()) || COMMON_PATTERN.test(value)))
    return { level: 0, label: t('Too common'), hint: t('This is a well-known password. Try three or four unrelated words.'), common: true }
  const effective = effectiveLength(value)
  if (value.length < minLength) {
    const missing = minLength - value.length
    return { level: 0, label: t('Too short'), hint: t.n(missing, 'Add {count} more character.', 'Add {count} more characters.'), common: false }
  }
  if (effective < minLength) return { level: 0, label: t('Too weak'), hint: t('Too many repeated characters. Mix in different ones or more words.'), common: false }
  if (effective < minLength + 3) return { level: 1, label: t('Weak'), hint: t('Add another word or two.'), common: false }
  if (effective < minLength + 6) return { level: 2, label: t('Fair'), hint: t('Getting there. Add another word or two.'), common: false }
  if (effective < minLength + 10) return { level: 3, label: t('Good'), hint: t('Good. A few more characters would make it excellent.'), common: false }
  return { level: 4, label: t('Strong'), hint: t('Strong. Long phrases are easy to remember and hard to guess.'), common: false }
}

const SEGMENT_COLOR = ['bg-destructive', 'bg-destructive', 'bg-warning', 'bg-success', 'bg-success']
const INPUT = '[data-demo="password"]'
const TOGGLE = '[data-demo="toggle"]'

export default function PasswordStrengthDemo({ config, variant, size }: DemoProps<PasswordStrengthConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const [value, setValue] = useState('')
  const [shown, setShown] = useState(config.revealed)
  const [announce, setAnnounce] = useState('')
  const cancel = useRef<(() => void) | null>(null)

  const strength = evaluate(value, config.minLength, config.checkCommon)
  const level = strength.level

  const onChange = (next: string) => {
    setValue(next)
    if (baseline) return
    // Announce the result once typing pauses, never on every keystroke.
    cancel.current?.()
    cancel.current = timers.after(800, () => {
      const s = evaluate(next, config.minLength, config.checkCommon)
      setAnnounce(s.level === -1 ? '' : t('Password strength: {label}. {hint}', { label: s.label, hint: s.hint }))
    })
  }

  const hintId = `${uid}-hint`
  const rules = [t('At least {minLength} characters', { minLength: config.minLength }), t('One uppercase letter'), t('One number'), t('One symbol')]

  return (
    <div data-demo="screen" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('w-full', compact ? 'max-w-[290px] px-3' : 'max-w-[400px] px-6')}>
        <p className={cn('font-semibold tracking-tight', compact ? 'mb-1.5 text-[13px]' : 'text-[18px]')}>{t('Create a password')}</p>
        {!compact ? <p className="mt-1 mb-5 text-[13px] text-muted-foreground">{t('You will use it to sign in to Fjord Analytics.')}</p> : null}
        <label htmlFor={`${uid}-input`} className={cn('block font-medium', compact ? 'mb-1 text-[11px]' : 'mb-1.5 text-[13px]')}>
          {t('Password')}
        </label>
        <div className="relative">
          <input
            id={`${uid}-input`}
            data-demo="password"
            type={shown && !baseline ? 'text' : 'password'}
            autoComplete="new-password"
            spellCheck={false}
            value={value}
            aria-describedby={hintId}
            onChange={(event) => onChange(event.target.value)}
            className={cn(
              'w-full rounded-lg bg-background pl-3 text-foreground shadow-xs ring-1 ring-border outline-none placeholder:text-tertiary focus-visible:ring-2 focus-visible:ring-focus',
              baseline ? 'pr-3' : 'pr-10',
              compact ? 'h-8 text-[12px]' : 'h-10 text-[14px]',
            )}
          />
          {!baseline ? (
            <button
              type="button"
              data-demo="toggle"
              aria-label={t('Show password')}
              aria-pressed={shown}
              onClick={() => setShown((s) => !s)}
              className={cn('absolute top-1/2 right-1 flex -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'size-6' : 'size-8')}
            >
              {shown ? <EyeOffIcon className="size-4" aria-hidden /> : <EyeIcon className="size-4" aria-hidden />}
            </button>
          ) : null}
        </div>

        {baseline ? (
          <div data-demo="rules" id={hintId} className={cn('text-muted-foreground', compact ? 'mt-1.5' : 'mt-3')}>
            <p className={cn('font-medium text-foreground', compact ? 'text-[10.5px]' : 'text-[12.5px]')}>{t('Your password must contain:')}</p>
            <ul className={cn('mt-1 list-disc pl-5', compact ? 'text-[10.5px] leading-4' : 'text-[12.5px] leading-5')}>
              {(compact ? rules.slice(0, 2) : rules).map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className={compact ? 'mt-1.5' : 'mt-3'}>
            <div className="flex items-center gap-2">
              <div data-demo="meter" aria-hidden className="flex flex-1 gap-1">
                {[0, 1, 2, 3, 4].map((index) => {
                  const filled = level >= 0 && index <= level
                  return (
                    <span
                      key={index}
                      className={cn('h-1.5 flex-1 rounded-full transition-colors', reduced ? 'duration-100' : 'duration-300', filled ? SEGMENT_COLOR[level] : 'bg-border')}
                    />
                  )
                })}
              </div>
              <span data-demo="label" className={cn('w-[86px] text-right font-medium whitespace-nowrap', compact ? 'text-[11px]' : 'text-[12.5px]')}>
                {strength.label || ' '}
              </span>
            </div>
            <p id={hintId} data-demo="hint" className={cn('flex items-start gap-1.5 text-muted-foreground', compact ? 'mt-1 text-[10.5px]' : 'mt-2 min-h-10 text-[12.5px]')}>
              {config.showHints ? (
                <>
                  {level === 4 ? (
                    <CheckIcon className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden />
                  ) : strength.common ? (
                    <TriangleAlertIcon className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
                  ) : (
                    <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-tertiary" aria-hidden />
                  )}
                  <span>{strength.hint}</span>
                </>
              ) : (
                <span className="sr-only">{strength.hint}</span>
              )}
            </p>
          </div>
        )}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

export const script: ScriptFactory<PasswordStrengthConfig> = (b, { config, size, variant }) => {
  const baseline = variant === 'baseline'
  const per = size === 'card' ? 70 : 100
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.8] }),
      ...b.click(INPUT, { moveDuration: 600 }),
      b.type(INPUT, 'summer2024', { perChar: per }),
      b.wait(900),
      b.clear(INPUT),
      b.type(INPUT, 'river-stone-lantern', { perChar: 55 }),
      b.wait(1200),
      b.hidePointer(),
    ]
  }
  if (baseline) {
    return [
      b.mark('Rules'),
      b.caption('A static rule list gives no feedback while you type'),
      b.pointer('mouse', { at: [0.8, 0.85] }),
      ...b.click(INPUT, { moveDuration: 800 }),
      b.type(INPUT, 'summer2024', { perChar: per }),
      b.notice('Nothing reacts to what was typed: the rules stay the same', { target: '[data-demo="rules"]', placement: 'bottom', hold: 2300 }),
      b.wait(1400),
      b.mark('Longer password'),
      b.caption('There is no way to reveal the password to check it'),
      b.clear(INPUT),
      b.type(INPUT, 'river-stone', { perChar: per }),
      b.wait(1000),
      b.type(INPUT, '-lantern-orchard', { perChar: 70 }),
      b.wait(1800),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Weak'),
    b.caption(config.checkCommon ? 'A predictable password is flagged straight away' : 'Without the list of known passwords, only the length counts'),
    b.pointer('mouse', { at: [0.8, 0.85] }),
    ...b.click(INPUT, { moveDuration: 800 }),
    b.type(INPUT, 'summer2024', { perChar: per }),
    b.notice(config.showHints ? 'The meter always has a text label, and the hint says what to do' : 'The meter always has a text label, not only a colour', { target: '[data-demo="label"]', placement: 'right', hold: 2300 }),
    b.wait(1400),
    b.mark(config.revealed ? 'Hide' : 'Reveal'),
    b.caption(config.revealed ? 'The toggle hides what you typed' : 'The toggle reveals what you typed'),
    ...b.click(TOGGLE, { moveDuration: 600 }),
    b.wait(900),
    b.mark('Improve'),
    b.caption('Length helps most: a few unrelated words beat a clever short one'),
    b.clear(INPUT),
    b.type(INPUT, 'river-stone', { perChar: per }),
    b.wait(1000),
    b.type(INPUT, '-lantern-orchard', { perChar: 70 }),
    b.notice(config.showHints ? 'Each added word moves the meter and the hint follows' : 'Each added word moves the meter', { target: '[data-demo="meter"]', placement: 'bottom', hold: 2300 }),
    b.wait(1800),
    b.hidePointer(),
    b.caption(null),
  ]
}
