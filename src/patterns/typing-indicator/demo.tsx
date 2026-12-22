import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SendIcon } from 'lucide-react'
import { captureLayout, useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { TypingIndicatorConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type PersonId = 'maya' | 'jonas' | 'aiko' | 'you'
type Message = { id: number; from: PersonId; text: string; time: string }

const PEOPLE: Record<PersonId, { name: string; full: string; color: string }> = {
  maya: { name: 'Maya', full: 'Maya Chen', color: 'var(--chart-1)' },
  jonas: { name: 'Jonas', full: 'Jonas Weber', color: 'var(--chart-4)' },
  aiko: { name: 'Aiko', full: 'Aiko Tanaka', color: 'var(--chart-5)' },
  you: { name: 'You', full: 'You', color: 'var(--foreground)' },
}

const INITIAL: Message[] = [
  { id: 1, from: 'aiko', text: 'Standup notes are in the shared doc if you missed it.', time: '9:41' },
  { id: 2, from: 'you', text: 'Thanks, Aiko. Anything blocking the release?', time: '9:43' },
  { id: 3, from: 'aiko', text: 'Nothing from my side.', time: '9:44' },
]

const REPLIES: Record<Exclude<PersonId, 'you'>, string[]> = {
  maya: ['I pushed the new onboarding flow to staging. Could someone check the empty states?', 'I also updated the copy on the pricing page.'],
  jonas: ['On it. I will review the flow right after lunch.', 'Looks good to me, merging now.'],
  aiko: ['Let me check the numbers first.', 'Never mind, all good.'],
}

const TIMES = ['9:46', '9:47', '9:48', '9:49', '9:51', '9:52', '9:54', '9:55']
/** Typing events are re-sent while someone keeps typing; here every 600 ms. */
const HEARTBEAT = 600

/** Pure: the label for the people who are typing, in the order they started. */
export function typingLabel(names: string[], collapseAt: number) {
  if (names.length === 0) return ''
  if (names.length === 1) return t('{name} is typing', { name: names[0] })
  if (names.length >= collapseAt) return t('Several people are typing')
  if (names.length === 2) return t('{first} and {second} are typing', { first: names[0], second: names[1] })
  return t('{names} and {last} are typing', { names: names.slice(0, -1).join(', '), last: names[names.length - 1] })
}

function Avatar({ id, compact }: { id: PersonId; compact: boolean }) {
  const person = PEOPLE[id]
  return (
    <span
      aria-hidden
      className={cn('grid shrink-0 place-items-center rounded-full font-semibold text-foreground', compact ? 'size-5 text-[8px]' : 'size-7 text-[11px]')}
      style={{ background: `color-mix(in oklab, ${person.color} 28%, var(--card))`, boxShadow: `inset 0 0 0 1.5px ${person.color}` }}
    >
      {t(person.name).slice(0, 1)}
    </span>
  )
}

export default function TypingIndicatorDemo({ config, variant, size }: DemoProps<TypingIndicatorConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const listRef = useRef<HTMLOListElement>(null)
  const dotsRef = useRef<HTMLSpanElement>(null)
  const snapshot = useRef<ReturnType<typeof captureLayout> | null>(null)
  const expiry = useRef(new Map<string, () => void>())
  const bursts = useRef(new Map<string, Array<() => void>>())
  const nextId = useRef(10)
  const replyIndex = useRef({ maya: 0, jonas: 0, aiko: 0 })
  const cfg = useRef(config)
  const [messages, setMessages] = useState<Message[]>(() => (compact ? INITIAL.slice(-2) : INITIAL).map((message) => ({ ...message, text: t(message.text) })))
  const [typers, setTypers] = useState<PersonId[]>(compact && enhanced ? ['maya'] : [])
  // The inert card preview rests on a static "Maya is typing" frame; nothing animates until a script or user acts.
  const [frozen, setFrozen] = useState(compact)
  const [shownText, setShownText] = useState('')
  const [status, setStatus] = useState('')
  const [draft, setDraft] = useState('')

  useEffect(() => {
    cfg.current = config
  })

  const text = typingLabel(typers.map((id) => PEOPLE[id].name), config.collapseAt)
  if (text && text !== shownText) setShownText(text)
  const active = enhanced && typers.length > 0 && !frozen

  // Looping dots run only while somebody is typing.
  useEffect(() => {
    const dots = dotsRef.current
    if (!active || reduced || !dots) return
    const animations = Array.from(dots.children).map((dot, index) =>
      dot.animate(
        [
          { transform: 'translateY(0)', opacity: 0.45 },
          { transform: 'translateY(-3px)', opacity: 1 },
          { transform: 'translateY(0)', opacity: 0.45 },
        ],
        { duration: config.dotCycle, iterations: Infinity, delay: (index * config.dotCycle) / 6, easing: 'ease-in-out' },
      ),
    )
    return () => animations.forEach((animation) => animation.cancel())
  }, [active, reduced, config.dotCycle])

  // Screen readers hear one polite announcement when typing starts, not one per change.
  const someoneTyping = typers.length > 0
  useEffect(() => {
    setStatus(enhanced && someoneTyping && !frozen ? text : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [someoneTyping, enhanced, frozen])

  // FLIP: older messages slide up while the new one fades in.
  useLayoutEffect(() => {
    const snap = snapshot.current
    snapshot.current = null
    const list = listRef.current
    if (!snap || !list || !enhanced) return
    if (!reduced) snap.play(list, { duration: 260 })
    const last = list.lastElementChild as HTMLElement | null
    last?.animate?.(
      reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: reduced ? 120 : 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }, [messages, enhanced, reduced])

  const drop = (id: PersonId) => {
    expiry.current.get(id)?.()
    expiry.current.delete(id)
    setTypers((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : previous))
  }

  /** A "typing" event from a collaborator; hides again after the inactivity timeout. */
  const pulse = (id: PersonId) => {
    if (!enhanced) return
    setTypers((previous) => (previous.includes(id) ? previous : [...previous, id]))
    expiry.current.get(id)?.()
    expiry.current.set(id, timers.after(cfg.current.timeout, () => drop(id)))
  }

  const deliver = (id: PersonId, body?: string) => {
    const reply = id === 'you' ? body : t(REPLIES[id][replyIndex.current[id]++ % REPLIES[id].length])
    if (!reply) return
    if (listRef.current) snapshot.current = captureLayout(listRef.current)
    drop(id)
    const message = { id: nextId.current++, from: id, text: reply, time: TIMES[(nextId.current - 11) % TIMES.length] }
    setMessages((previous) => [...previous, message].slice(compact ? -3 : -8))
  }

  /** Types for `duration` ms (sending a typing event every 600 ms), then sends the message or just stops. */
  const burst = (id: Exclude<PersonId, 'you'>, duration: number, send = true) => {
    setFrozen(false)
    bursts.current.get(id)?.forEach((cancel) => cancel())
    pulse(id)
    const cancels: Array<() => void> = []
    cancels.push(timers.every(HEARTBEAT, () => pulse(id)))
    cancels.push(
      timers.after(duration, () => {
        cancels[0]()
        bursts.current.delete(id)
        if (send) deliver(id)
      }),
    )
    bursts.current.set(id, cancels)
  }

  useDemoApi({
    burst: (id: string, duration: number, send: boolean) => burst(id as Exclude<PersonId, 'you'>, duration, send),
  })

  const send = () => {
    const value = draft.trim()
    if (!value) return
    setDraft('')
    deliver('you', value)
  }

  const simulate: Array<{ id: Exclude<PersonId, 'you'>; label: string; duration: number; send: boolean }> = [
    { id: 'maya', label: 'Maya replies', duration: 1800, send: true },
    { id: 'jonas', label: 'Jonas replies', duration: 1800, send: true },
    { id: 'aiko', label: 'Aiko hesitates', duration: 900, send: false },
  ]

  return (
    <div className={cn('relative flex size-full items-center justify-center', compact ? 'p-2.5' : 'p-6')}>
      <div className={cn('flex size-full flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-md ring-card', compact ? '' : 'max-h-[470px] max-w-[560px]')}>
        <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-8 px-3' : 'h-12 px-4')}>
          <div className="flex items-baseline gap-2">
            <span className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-sm')}>{'# design-team'}</span>
            {compact ? null : <span className="text-xs text-muted-foreground">{t('4 members')}</span>}
          </div>
          <div className="flex -space-x-1.5" aria-hidden>
            {(['maya', 'jonas', 'aiko'] as const).map((id) => (
              <span key={id} className="rounded-full ring-2 ring-card">
                <Avatar id={id} compact={compact} />
              </span>
            ))}
          </div>
        </div>

        <div className={cn('flex min-h-0 flex-1 flex-col justify-end overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_20px)]', compact ? 'px-3 pt-2' : 'px-4 pt-4')}>
          <div role="log" aria-label={t('Design team messages')}>
          <ol ref={listRef} data-demo="thread" className={cn('flex flex-col', compact ? 'gap-2' : 'gap-3.5')}>
            {messages.map((message) => {
              const mine = message.from === 'you'
              const person = PEOPLE[message.from]
              return (
                <li key={message.id} data-flip-id={`m${message.id}`} data-demo="message" data-from={message.from} className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
                  <Avatar id={message.from} compact={compact} />
                  <div className={cn('flex min-w-0 flex-col', mine && 'items-end')}>
                    <div className={cn('flex items-baseline gap-1.5', compact ? 'text-[9px]' : 'text-[11px]')}>
                      <span className="font-semibold text-foreground">{t(person.full)}</span>
                      <span className="text-muted-foreground tabular-nums">{message.time}</span>
                    </div>
                    <p
                      className={cn('mt-0.5 rounded-2xl text-foreground', mine ? 'bg-[var(--chip-on)]' : 'bg-muted', compact ? 'max-w-[220px] px-2 py-1 text-[10px] leading-snug' : 'max-w-[380px] px-3 py-2 text-[13px] leading-snug')}
                    >
                      {message.text}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
          </div>
        </div>

        {enhanced ? (
          <div
            aria-hidden
            data-demo="indicator"
            data-active={typers.length > 0}
            className={cn('flex shrink-0 items-center gap-2 text-muted-foreground transition-[opacity,transform]', compact ? 'h-6 px-3 text-[10px]' : 'h-8 px-4 text-xs', reduced ? 'duration-150' : 'duration-200')}
            style={{ opacity: typers.length > 0 ? 1 : 0, transform: typers.length > 0 || reduced ? 'none' : 'translateY(3px)' }}
          >
            {reduced ? null : (
              <span ref={dotsRef} data-demo="dots" className="flex items-center gap-[3px] rounded-full bg-muted px-2 py-1.5">
                <span className="size-1.5 rounded-full bg-muted-foreground" />
                <span className="size-1.5 rounded-full bg-muted-foreground" />
                <span className="size-1.5 rounded-full bg-muted-foreground" />
              </span>
            )}
            <span data-demo="indicator-text">
              {shownText}
              {reduced ? '…' : ''}
            </span>
          </div>
        ) : null}
        <span role="status" className="sr-only" data-demo="status">
          {status}
        </span>

        {compact ? null : (
          <div className="shrink-0 border-t border-separator px-4 py-3">
            <div className="flex items-center gap-2">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing) send()
                }}
                aria-label={t('Message #design-team')}
                placeholder={t('Message #design-team')}
                data-demo="composer"
                className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-focus"
              />
              <button type="button" aria-label={t('Send message')} onClick={send} className="grid size-9 place-items-center rounded-lg bg-muted text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus">
                <SendIcon className="size-4" />
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5" role="group" aria-label={t('Simulate collaborators')}>
              <span className="mr-1 text-[11px] text-muted-foreground">{t('Simulate')}</span>
              {simulate.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-demo={`simulate-${item.id}`}
                  onClick={() => burst(item.id, item.duration, item.send)}
                  className="h-7 rounded-full border border-border bg-background px-2.5 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export const script: ScriptFactory<TypingIndicatorConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  const burst = (id: string, duration: number, send: boolean) => b.call(({ api }) => (api.burst as (id: string, duration: number, send: boolean) => void)(id, duration, send))
  const INDICATOR = '[data-demo="indicator"]'
  if (size === 'card') {
    return [
      b.wait(500),
      burst('maya', 1300, true),
      b.wait(800),
      burst('jonas', 1200, true),
      b.wait(2000),
      b.wait(500),
    ]
  }
  return [
    b.mark('Typing'),
    b.caption(baseline ? 'Without an indicator, nothing shows that a reply is coming' : 'Maya starts typing: an indicator appears below the thread'),
    b.pointer('mouse', { at: [0.8, 0.9] }),
    ...b.click('[data-demo="simulate-maya"]', { moveDuration: 800 }),
    b.notice(baseline ? 'Nothing changes on screen while Maya types' : 'Three dots and her name; the row had reserved space, so nothing moved', { target: INDICATOR, placement: 'top', hold: 2000 }),
    b.wait(1700),
    b.mark('Message arrives'),
    b.caption(baseline ? 'The message simply appears and pushes the thread up' : 'The message replaces the indicator; older messages slide up'),
    b.wait(600),
    b.mark('Several people'),
    b.caption(baseline ? 'Still no sign of who is replying' : 'Two people typing share one line'),
    ...b.click('[data-demo="simulate-jonas"]', { moveDuration: 600 }),
    ...b.click('[data-demo="simulate-maya"]', { moveDuration: 500 }),
    b.notice(baseline ? 'Both replies will arrive without warning' : 'Names are combined: “Maya and Jonas are typing”', { target: INDICATOR, placement: 'top', hold: 1800 }),
    b.wait(2300),
    b.mark('Inactivity'),
    b.caption(baseline ? 'Nothing to hide or clean up' : 'If someone stops typing, the indicator hides after a timeout'),
    ...b.click('[data-demo="simulate-aiko"]', { moveDuration: 600 }),
    b.wait(900 + config.timeout + 200),
    b.caption(null),
    b.hidePointer(),
    b.wait(300),
  ]
}
