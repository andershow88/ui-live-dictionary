import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { MailPlusIcon, UserPlusIcon, XIcon } from 'lucide-react'
import { useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ModalDialogConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Member = { id: string; name: string; initials: string; role: string; tone: string; pending?: boolean }

const MEMBERS: Member[] = [
  { id: 'maya', name: 'Maya Chen', initials: 'MC', role: 'Owner', tone: 'bg-chart-1/20 text-accent-blue-text' },
  { id: 'jonas', name: 'Jonas Weber', initials: 'JW', role: 'Admin', tone: 'bg-chart-4/25 text-foreground' },
  { id: 'priya', name: 'Priya Nair', initials: 'PN', role: 'Editor', tone: 'bg-chart-3/25 text-foreground' },
  { id: 'lena', name: 'Lena Okafor', initials: 'LO', role: 'Viewer', tone: 'bg-chart-5/25 text-foreground' },
]

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [href], select, textarea, [tabindex]:not([tabindex="-1"])'
const RING = 'outline-2 outline-offset-2 outline-solid outline-focus'

export default function ModalDialogDemo({ config, variant, size }: DemoProps<ModalDialogConfig>) {
  const baseline = variant === 'baseline'
  const compact = size === 'card'
  const uid = useId()
  const titleId = `${uid}-title`
  const descId = `${uid}-desc`
  const emailId = `${uid}-email`
  const filterId = `${uid}-filter`
  const reduced = useReducedMotionAlternative()

  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)

  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [welcome, setWelcome] = useState(true)
  const [filter, setFilter] = useState('')
  const [members, setMembers] = useState(MEMBERS)
  const [announce, setAnnounce] = useState('')
  const [kbd, setKbd] = useState(false)
  const [focusId, setFocusId] = useState<string | null>(null)

  const track = (id: string) => ({
    onFocus: () => setFocusId(id),
    onBlur: () => setFocusId((current) => (current === id ? null : current)),
  })
  const ring = (id: string) => (kbd && focusId === id ? RING : '')

  const close = useCallback(() => setOpen(false), [])

  // Focus management runs after the commit so the background is no longer inert when focus returns.
  useLayoutEffect(() => {
    if (open) {
      if (!baseline) (config.initialFocus === 'safe' ? cancelRef.current : emailRef.current)?.focus({ preventScroll: true })
    } else if (wasOpen.current && !baseline) {
      triggerRef.current?.focus({ preventScroll: true })
    }
    wasOpen.current = open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const send = () => {
    const address = email.trim()
    if (address) {
      setMembers((list) => [...list, { id: 'pending', name: address, initials: address.slice(0, 2).toUpperCase(), role: 'Invited', tone: 'bg-muted text-muted-foreground', pending: true }])
      setAnnounce(t('Invitation sent to {address}', { address }))
    }
    setEmail('')
    close()
  }

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (baseline) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key !== 'Tab') return
    const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const target = event.target as HTMLElement
    if (event.shiftKey && (target === first || target === dialogRef.current)) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    } else if (!event.shiftKey && target === last) {
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
  }

  const duration = reduced ? 120 : config.duration
  const visible = members.filter((member) => member.name.toLowerCase().includes(filter.trim().toLowerCase()))
  const shown = compact ? visible.slice(0, 3) : visible

  const buttonBase = 'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium outline-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus'

  return (
    <div
      className="relative size-full overflow-hidden bg-card text-foreground"
      onKeyDownCapture={() => setKbd(true)}
      onPointerDownCapture={() => setKbd(false)}
    >
      {/* Page behind the dialog — inert while the dialog is open. */}
      <div data-demo="page" inert={open && !baseline} className={cn('flex size-full flex-col', compact ? 'px-3 pt-2.5' : 'px-8 pt-6')}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="min-w-0 flex-1 basis-36">
            <h2 className={cn('truncate font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[17px]')}>{t('Team members')}</h2>
            {!compact ? <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">{t('Northwind workspace · {count} people', { count: members.length })}</p> : null}
          </div>
          <button
            ref={triggerRef}
            type="button"
            data-demo="trigger"
            onClick={() => setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') setOpen(true)
            }}
            {...track('trigger')}
            className={cn(buttonBase, 'shrink-0 bg-primary text-primary-foreground', compact ? 'h-7 px-2.5 text-[12px]' : 'h-9 px-3.5 text-[13px]', ring('trigger'))}
          >
            <UserPlusIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
            {t('Invite teammates')}
          </button>
        </div>

        {!compact ? (
          <div className="mt-5">
            <label htmlFor={filterId} className="sr-only">
              {t('Filter members')}
            </label>
            <input
              id={filterId}
              data-demo="filter"
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder={t('Filter members')}
              {...track('filter')}
              className={cn('h-9 w-full max-w-[280px] rounded-lg border border-border bg-background px-3 text-[13px] outline-none placeholder:text-muted-foreground', ring('filter'), 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-focus')}
            />
          </div>
        ) : null}

        <ul className={cn('flex flex-col', compact ? 'mt-2' : 'mt-4')} aria-label={t('Members')}>
          {shown.map((member) => (
            <li key={member.id} className={cn('flex items-center gap-3 border-b border-separator', compact ? 'h-9' : 'h-[52px]')}>
              <span className={cn('flex shrink-0 items-center justify-center rounded-full font-semibold', member.tone, compact ? 'size-6 text-[10px]' : 'size-8 text-[11px]')} aria-hidden>
                {member.initials}
              </span>
              <span className={cn('min-w-0 flex-1 truncate font-medium', compact ? 'text-[12px]' : 'text-[13.5px]')}>{member.name}</span>
              <span className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-[12.5px]', member.pending && 'italic')}>{t(member.role)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Scrim */}
      <div
        data-demo="scrim"
        aria-hidden="true"
        onClick={config.closeOnScrim ? close : undefined}
        className="absolute inset-0 bg-black"
        style={{
          opacity: open ? config.scrim / 100 : 0,
          pointerEvents: open ? 'auto' : 'none',
          backdropFilter: open && config.blur ? 'blur(2px)' : undefined,
          transition: `opacity ${duration}ms linear`,
        }}
      />

      {/* Dialog */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-3">
        <div
          ref={dialogRef}
          data-demo="dialog"
          data-state={open ? 'open' : 'closed'}
          role={baseline ? undefined : 'dialog'}
          aria-modal={baseline ? undefined : true}
          aria-labelledby={baseline ? undefined : titleId}
          aria-describedby={baseline ? undefined : descId}
          tabIndex={baseline ? undefined : -1}
          onKeyDown={onDialogKeyDown}
          className={cn('rounded-2xl bg-popover text-popover-foreground shadow-dialog ring-1 ring-border outline-none', compact ? 'w-[212px] p-3' : 'w-[400px] max-w-full p-5 @md:p-6')}
          style={{
            opacity: open ? 1 : 0,
            transform: open || reduced ? 'none' : 'scale(0.95) translateY(6px)',
            visibility: open ? 'visible' : 'hidden',
            pointerEvents: open ? 'auto' : 'none',
            transition: `opacity ${duration}ms linear, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${open ? 0 : duration}ms`,
          }}
        >
          <div className="flex items-start gap-3">
            <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-chart-1/15 text-accent-blue-text', compact ? 'size-6' : 'size-9')} aria-hidden>
              <MailPlusIcon className={compact ? 'size-3' : 'size-4'} />
            </span>
            <div className="min-w-0 flex-1">
              <h3 id={titleId} className={cn('font-semibold tracking-tight', compact ? 'text-[12.5px] leading-6' : 'text-[16px] leading-9')}>
                {t('Invite teammates')}
              </h3>
              <p id={descId} className={cn('text-muted-foreground', compact ? 'text-[10.5px] leading-tight' : 'mt-0.5 text-[13px] leading-snug')}>
                {t('They get an email with a link to join Northwind.')}
              </p>
            </div>
            <button
              type="button"
              data-demo="close"
              aria-label={t('Close dialog')}
              onClick={close}
              {...track('close')}
              className={cn(buttonBase, 'size-7 shrink-0 text-muted-foreground', ring('close'))}
            >
              <XIcon className="size-4" aria-hidden />
            </button>
          </div>

          <div className={compact ? 'mt-2.5' : 'mt-5'}>
            <label htmlFor={emailId} className={cn('block font-medium', compact ? 'mb-1 text-[11px]' : 'mb-1.5 text-[12.5px]')}>
              {t('Email address')}
            </label>
            <input
              ref={emailRef}
              id={emailId}
              data-demo="email"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t('name@company.com')}
              {...track('email')}
              className={cn('w-full rounded-lg border border-border bg-background px-3 outline-none placeholder:text-muted-foreground', compact ? 'h-7 text-[11.5px]' : 'h-9 text-[13px]', ring('email'), 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-focus')}
            />
          </div>

          {!compact ? (
            <label className="mt-3.5 flex items-center gap-2 text-[13px]">
              <input
                type="checkbox"
                data-demo="welcome"
                checked={welcome}
                onChange={(event) => setWelcome(event.target.checked)}
                {...track('welcome')}
                className={cn('size-4 accent-[var(--accent-blue)]', ring('welcome'), 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus')}
              />
              {t('Send a welcome message')}
            </label>
          ) : null}

          <div className={cn('flex justify-end gap-2', compact ? 'mt-2.5' : 'mt-6')}>
            <button
              ref={cancelRef}
              type="button"
              data-demo="cancel"
              onClick={close}
              {...track('cancel')}
              className={cn(buttonBase, 'border border-border bg-card', compact ? 'h-7 px-2.5 text-[11.5px]' : 'h-9 px-3.5 text-[13px]', ring('cancel'))}
            >
              {t('Cancel')}
            </button>
            <button
              type="button"
              data-demo="send"
              onClick={send}
              {...track('send')}
              className={cn(buttonBase, 'bg-primary text-primary-foreground', compact ? 'h-7 px-2.5 text-[11.5px]' : 'h-9 px-3.5 text-[13px]', ring('send'))}
            >
              {t('Send invite')}
            </button>
          </div>
        </div>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

const TRIGGER = '[data-demo="trigger"]'
const DIALOG = '[data-demo="dialog"]'

export const script: ScriptFactory<ModalDialogConfig> = (b, { size, variant }) => {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.6, 0.65] }),
      ...b.click(TRIGGER, { moveDuration: 650 }),
      b.wait(500),
      b.type('[data-demo="email"]', variant === 'baseline' ? 'sam@' : 'sam@acme.io', { perChar: 70 }),
      b.wait(300),
      ...b.click('[data-demo="cancel"]', { moveDuration: 550 }),
      b.wait(900),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Open'),
      b.caption('A dialog opened without focus management'),
      b.pointer('mouse', { at: [0.6, 0.65] }),
      ...b.click(TRIGGER, { moveDuration: 900 }),
      b.wait(700),
      b.notice('Focus stays on the button behind the dialog', { target: TRIGGER, placement: 'bottom', hold: 1800 }),
      b.mark('Keyboard'),
      b.caption('Tab walks into the page behind the dialog'),
      b.tab(),
      b.notice('The keyboard user is now editing the hidden page', { target: '[data-demo="filter"]', placement: 'right', hold: 1800 }),
      b.wait(500),
      b.key('Escape'),
      b.wait(900),
      b.caption('Escape does nothing — only the mouse can close it'),
      ...b.click('[data-demo="cancel"]', { moveDuration: 800 }),
      b.wait(800),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Open'),
    b.caption('Open the dialog from its trigger'),
    b.pointer('mouse', { at: [0.6, 0.65] }),
    ...b.click(TRIGGER, { moveDuration: 900 }),
    b.wait(450),
    b.notice('Focus moves into the dialog and the page behind it becomes inert', { target: DIALOG, placement: 'bottom', hold: 2200 }),
    b.type('[data-demo="email"]', 'sam.rivera@northwind.io', { perChar: 45 }),
    b.mark('Focus trap'),
    b.caption('Tab and Shift+Tab stay inside the dialog'),
    b.tab(),
    b.tab(),
    b.tab(),
    b.tab(),
    b.notice('After the last control, Tab wraps to the first', { target: '[data-demo="close"]', placement: 'bottom', hold: 1600 }),
    b.tab({ shift: true }),
    b.wait(600),
    b.mark('Dismiss'),
    b.caption('Escape closes the dialog and returns focus to the trigger'),
    b.key('Escape'),
    b.notice('Focus is back on “Invite teammates”', { target: TRIGGER, placement: 'bottom', hold: 1800 }),
    b.wait(1200),
    b.hidePointer(),
    b.caption(null),
  ]
}
