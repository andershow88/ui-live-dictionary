import { useId, useRef, useState } from 'react'
import { CircleIcon, CloudAlertIcon, CloudCheckIcon, CloudOffIcon, FileTextIcon, LoaderCircleIcon } from 'lucide-react'
import { useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { AutosaveStatusConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Status = 'saved' | 'dirty' | 'saving' | 'error' | 'offline'

const INITIAL_TEXT = 'Goals for Q4\n\n- Launch the new onboarding flow\n- Review the support backlog with the team\n- Confirm the hiring plan for design'

/** Exponential back-off: base, 2×base, 4×base … capped at 30 s. */
export function backoff(baseMs: number, attempt: number) {
  return Math.min(30_000, baseMs * 2 ** Math.max(0, attempt - 1))
}

const BODY = '[data-demo="body"]'
const OFFLINE = '[data-demo="offline"]'
const SERVER = '[data-demo="server-error"]'
const SAVED = '[data-state="saved"]'

export default function AutosaveStatusDemo({ config, variant, size }: DemoProps<AutosaveStatusConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const [text, setText] = useState(() => t(INITIAL_TEXT))
  const [status, setStatus] = useState<Status>('saved')
  const [everSaved, setEverSaved] = useState(false)
  const [remaining, setRemaining] = useState(0)
  const [unsaved, setUnsaved] = useState(false)
  const [offline, setOffline] = useState(false)
  const [serverError, setServerError] = useState(false)
  const [message, setMessage] = useState('')
  // The same text twice in a row is not announced again: a trailing no-break space makes the second one a change.
  const setAnnounce = (text: string) => setMessage((current) => (current === text && text !== '' ? `${text}\u00A0` : text))
  const cfg = useRef(config)
  cfg.current = config
  const net = useRef({ offline: false, serverError: false })
  const pending = useRef(false)
  const version = useRef(0)
  const attempts = useRef(0)
  const wasOffline = useRef(false)
  const debounceCancel = useRef<(() => void) | null>(null)
  const saveCancel = useRef<(() => void) | null>(null)
  const retryCancel = useRef<(() => void) | null>(null)

  const clearAll = () => {
    debounceCancel.current?.()
    saveCancel.current?.()
    retryCancel.current?.()
    debounceCancel.current = saveCancel.current = retryCancel.current = null
  }

  const goOffline = () => {
    clearAll()
    wasOffline.current = true
    setStatus('offline')
    setAnnounce(pending.current ? t('You are offline. Changes are kept on this device.') : t('You are offline.'))
  }

  const startSave = () => {
    clearAll()
    if (net.current.offline) return goOffline()
    const started = version.current
    setStatus('saving')
    saveCancel.current = timers.after(cfg.current.saveDuration, () => {
      saveCancel.current = null
      if (net.current.offline) return goOffline()
      if (net.current.serverError) {
        attempts.current += 1
        const wait = backoff(cfg.current.retryDelay, attempts.current)
        setStatus('error')
        setRemaining(Math.ceil(wait / 1000))
        // English keeps its wording for every count ("1 seconds" included); the two keys give German its singular.
        const seconds = Math.ceil(wait / 1000)
        setAnnounce(t.n(seconds, 'Could not save changes. Retrying in {count} second.', 'Could not save changes. Retrying in {count} seconds.'))
        let left = Math.ceil(wait / 1000)
        const stop = timers.every(1000, () => {
          left -= 1
          setRemaining(left)
          if (left <= 0) {
            stop()
            retryCancel.current = null
            startSave()
          }
        })
        retryCancel.current = stop
        return
      }
      attempts.current = 0
      if (version.current !== started) {
        // Edited while saving: save again after the next pause.
        schedule()
        return
      }
      pending.current = false
      setUnsaved(false)
      setEverSaved(true)
      setStatus('saved')
      setAnnounce(wasOffline.current ? t('Back online. All changes saved.') : t('All changes saved.'))
      wasOffline.current = false
    })
  }

  function schedule() {
    clearAll()
    setStatus('dirty')
    if (net.current.offline) return goOffline()
    debounceCancel.current = timers.after(cfg.current.debounce, () => {
      debounceCancel.current = null
      startSave()
    })
  }

  const onEdit = (value: string) => {
    setText(value)
    version.current += 1
    pending.current = true
    setUnsaved(true)
    if (baseline) return
    schedule()
  }

  const setOfflineState = (next: boolean) => {
    net.current.offline = next
    setOffline(next)
    if (baseline) return
    if (next) goOffline()
    else if (pending.current) startSave()
    else {
      setStatus('saved')
      setAnnounce(t('Back online.'))
      wasOffline.current = false
    }
  }

  const setServerErrorState = (next: boolean) => {
    net.current.serverError = next
    setServerError(next)
  }

  const retryNow = () => {
    clearAll()
    startSave()
  }

  useDemoApi({
    setOffline: setOfflineState,
    setServerError: setServerErrorState,
    retry: retryNow,
  })

  const view: Record<Status, { icon: typeof CloudCheckIcon; label: string; tone: string }> = {
    saved: { icon: CloudCheckIcon, label: everSaved ? 'Saved · just now' : 'All changes saved', tone: 'text-muted-foreground' },
    dirty: { icon: CircleIcon, label: 'Unsaved changes', tone: 'text-muted-foreground' },
    saving: { icon: LoaderCircleIcon, label: 'Saving…', tone: 'text-muted-foreground' },
    error: { icon: CloudAlertIcon, label: 'Couldn’t save', tone: 'text-foreground' },
    offline: { icon: CloudOffIcon, label: unsaved ? 'Offline — changes kept on this device' : 'Offline', tone: 'text-foreground' },
  }
  const current = view[status]
  const Icon = current.icon
  const iconTone = status === 'saved' ? 'text-success' : status === 'error' ? 'text-destructive' : status === 'offline' ? 'text-warning' : 'text-muted-foreground'

  const switchClass = (on: boolean) =>
    cn(
      'flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 text-[12px] font-medium ring-1 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus',
      on ? 'bg-accent-blue/12 ring-accent-blue/50' : 'ring-border',
    )
  const knob = (on: boolean) => (
    <span aria-hidden className={cn('flex h-4 w-7 items-center rounded-full px-0.5 transition-colors duration-150', on ? 'bg-accent-blue' : 'bg-border')}>
      <span className={cn('size-3 rounded-full bg-white shadow-xs transition-transform duration-150', on ? 'translate-x-3' : 'translate-x-0')} />
    </span>
  )

  return (
    <div data-demo="screen" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('flex w-full flex-col', compact ? 'max-w-[300px] px-3' : 'max-w-[600px] px-6')}>
        <div className={cn('flex items-center justify-between gap-3 border-b border-separator', compact ? 'pb-1.5' : 'pb-3')}>
          <div className="flex min-w-0 items-center gap-2">
            <FileTextIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
            <p className={cn('truncate font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[15px]')}>{t('Q4 Planning Notes')}</p>
          </div>
          {baseline ? (
            <button
              type="button"
              data-demo="save"
              onClick={() => {
                pending.current = false
              }}
              className={cn('shrink-0 rounded-md bg-primary font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card', compact ? 'h-6 px-2.5 text-[11px]' : 'h-8 px-3.5 text-[13px]')}
            >
              {t('Save')}
            </button>
          ) : (
            <div className={cn('flex shrink-0 items-center justify-end gap-2', compact ? 'min-h-6' : 'min-h-8')}>
              <span data-demo="status" data-state={status} className={cn('flex items-center gap-1.5 whitespace-nowrap', current.tone, compact ? 'text-[10.5px]' : 'text-[13px]', !reduced && 'animate-fade-in')} key={status}>
                <Icon className={cn(compact ? 'size-3' : 'size-4', iconTone, status === 'saving' && 'animate-spin', status === 'dirty' && 'size-2 fill-current')} aria-hidden />
                {t(current.label)}
              </span>
              {status === 'error' ? (
                <>
                  <button
                    type="button"
                    data-demo="retry"
                    onClick={retryNow}
                    className={cn('rounded-md font-medium text-accent-blue-text ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[10.5px]' : 'h-7 px-2.5 text-[12.5px]')}
                  >
                    {t('Retry')}
                  </button>
                  {!compact ? <span className="w-[86px] text-[12px] text-tertiary tabular-nums">{t('in {remaining}s', { remaining })}</span> : null}
                </>
              ) : null}
            </div>
          )}
        </div>

        <label htmlFor={`${uid}-body`} className="sr-only">
          {t('Document text')}
        </label>
        <textarea
          id={`${uid}-body`}
          data-demo="body"
          value={text}
          spellCheck={false}
          onChange={(event) => onEdit(event.target.value)}
          className={cn(
            'w-full resize-none rounded-lg bg-transparent leading-relaxed text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
            compact ? 'mt-1.5 h-[88px] p-1 text-[11.5px]' : 'mt-3 h-[168px] p-2 text-[14px]',
          )}
        />

        {!compact ? (
          <div role="group" aria-label={t('Simulate conditions (no real network is used)')} className="mt-3 flex items-center gap-2 border-t border-separator pt-3">
            <span className="mr-1 text-[12px] text-tertiary">{t('Simulate')}</span>
            <button type="button" role="switch" aria-checked={offline} data-demo="offline" onClick={() => setOfflineState(!offline)} className={switchClass(offline)}>
              {knob(offline)} {t('Offline')}
            </button>
            <button type="button" role="switch" aria-checked={serverError} data-demo="server-error" onClick={() => setServerErrorState(!serverError)} className={switchClass(serverError)}>
              {knob(serverError)} {t('Server error')}
            </button>
          </div>
        ) : null}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {message}
      </div>
    </div>
  )
}

export const script: ScriptFactory<AutosaveStatusConfig> = (b, { config, variant, size }) => {
  const per = size === 'card' ? 55 : 60
  const call = (name: string, ...args: unknown[]) => b.call(({ api }) => (api[name] as (...x: unknown[]) => void)(...args))
  const saved = b.waitFor((root) => !!root.querySelector(SAVED)?.textContent?.includes(t('Saved · just now')), { timeout: config.debounce + config.saveDuration + 800 })

  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('Nothing is saved until somebody presses Save'),
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.click(BODY, { moveDuration: 700 }),
      b.type(BODY, t('\n- Draft the budget table'), { perChar: per }),
      b.wait(700),
      ...b.click('[data-demo="save"]', { moveDuration: 650 }),
      stage && b.notice('Was it saved? Nothing says so', { target: '[data-demo="save"]', placement: 'bottom', hold: 1600 }),
      b.wait(stage ? 1500 : 1100),
      stage && b.caption('Without a connection, Save looks exactly the same'),
      ...(size === 'card' ? [call('setOffline', true)] : b.click(OFFLINE, { moveDuration: 650 })),
      b.type(BODY, t('\n- Ask finance to review'), { perChar: per }),
      b.wait(500),
      ...b.click('[data-demo="save"]', { moveDuration: 650 }),
      stage && b.notice('It has failed, and nobody is told', { target: '[data-demo="save"]', placement: 'bottom', hold: 1800 }),
      b.wait(1700),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.click(BODY, { moveDuration: 600 }),
      b.type(BODY, t('\n- Draft the budget'), { perChar: per }),
      saved,
      b.wait(500),
      call('setOffline', true),
      b.type(BODY, t('\n- Ask finance'), { perChar: per }),
      b.wait(900),
      call('setOffline', false),
      saved,
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Save'),
    b.caption('Typing is saved after a short pause'),
    b.pointer('mouse', { at: [0.85, 0.88] }),
    ...b.click(BODY, { moveDuration: 800 }),
    b.type(BODY, t('\n- Draft the budget table'), { perChar: per }),
    b.notice('“Saving…” appears only after typing pauses, then “Saved”', { target: '[data-demo="status"]', placement: 'bottom', hold: 2200 }),
    saved,
    b.wait(600),
    b.mark('Offline'),
    b.caption('Offline: changes are kept on the device and saved on reconnect'),
    ...b.click(OFFLINE, { moveDuration: 700 }),
    b.type(BODY, t('\n- Ask finance to review'), { perChar: per }),
    b.notice('The status says exactly what is happening to the edits', { target: '[data-demo="status"]', placement: 'bottom', hold: 2200 }),
    b.wait(900),
    ...b.click(OFFLINE, { moveDuration: 500 }),
    saved,
    b.wait(500),
    b.mark('Failure'),
    b.caption('A failed save offers Retry and also retries with back-off'),
    ...b.click(SERVER, { moveDuration: 650 }),
    b.type(BODY, t('\n- Assign owners'), { perChar: per }),
    b.waitFor((root) => !!root.querySelector('[data-state="error"]'), { timeout: config.debounce + config.saveDuration + 800 }),
    b.wait(1200),
    ...b.click(SERVER, { moveDuration: 500 }),
    ...b.click('[data-demo="retry"]', { moveDuration: 600 }),
    saved,
    b.wait(1200),
    b.hidePointer(),
    b.caption(null),
  ]
}
