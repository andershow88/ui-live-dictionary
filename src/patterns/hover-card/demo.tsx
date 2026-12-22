import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { MapPinIcon } from 'lucide-react'
import { layoutBox, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber } from '@/i18n'
import type { HoverCardConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type User = { id: string; name: string; handle: string; role: string; place: string; bio: string; followers: number; following: number; tone: string }

const USERS: Record<string, User> = {
  mayac: { id: 'mayac', name: 'Maya Chen', handle: 'mayac', role: 'Design lead', place: 'Berlin', bio: 'Leads product design at Northwind. Writes about onboarding and accessibility.', followers: 1284, following: 312, tone: 'bg-chart-1/20 text-accent-blue-text' },
  jonasw: { id: 'jonasw', name: 'Jonas Weber', handle: 'jonasw', role: 'Content strategist', place: 'Hamburg', bio: 'Owns product copy and the help center. Believes every button label is a promise.', followers: 642, following: 205, tone: 'bg-chart-4/25 text-foreground' },
  priyan: { id: 'priyan', name: 'Priya Nair', handle: 'priyan', role: 'Frontend engineer', place: 'Pune', bio: 'Builds design-system components and keeps the keyboard shortcuts honest.', followers: 931, following: 188, tone: 'bg-chart-3/25 text-foreground' },
}

type Comment = { id: string; author: string; time: string; body: ReactNode }

const RING = 'outline-2 outline-offset-2 outline-solid outline-focus'
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus'
const GAP = 8

export default function HoverCardDemo({ config, variant, size }: DemoProps<HoverCardConfig>) {
  const baseline = variant === 'baseline'
  const compact = size === 'card'
  const uid = useId()
  const cardId = `${uid}-card`
  const nameId = `${uid}-name`
  const timers = useDemoTimers()
  const reduced = useReducedMotionAlternative()

  const rootRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const followRef = useRef<HTMLButtonElement>(null)
  const anchors = useRef(new Map<string, HTMLElement>())
  const openCancel = useRef<(() => void) | null>(null)
  const closeCancel = useRef<(() => void) | null>(null)
  const shown = useRef<{ user: string; key: string } | null>(null)
  const suppressed = useRef<string | null>(null)

  const [card, setCard] = useState<{ user: string; key: string } | null>(null)
  const [pos, setPos] = useState({ x: 0, y: 0, side: 'bottom' as 'bottom' | 'top' })
  const [following, setFollowing] = useState<Record<string, boolean>>({})
  const [announce, setAnnounce] = useState('')
  const [kbd, setKbd] = useState(false)
  const [focusId, setFocusId] = useState<string | null>(null)

  const ring = (key: string) => (kbd && focusId === key ? RING : '')
  const openDelay = baseline ? 0 : config.openDelay
  const closeDelay = baseline ? 0 : config.closeDelay
  const bridge = baseline ? false : config.bridge

  const cancelOpen = () => {
    openCancel.current?.()
    openCancel.current = null
  }
  const cancelClose = () => {
    closeCancel.current?.()
    closeCancel.current = null
  }
  const show = (user: string, key: string) => {
    cancelOpen()
    cancelClose()
    if (suppressed.current === key) return
    shown.current = { user, key }
    setCard({ user, key })
  }
  const hide = () => {
    cancelOpen()
    cancelClose()
    shown.current = null
    setCard(null)
  }
  const scheduleClose = () => {
    cancelClose()
    if (closeDelay === 0) hide()
    else closeCancel.current = timers.after(closeDelay, hide)
  }

  const onEnter = (user: string, key: string) => {
    cancelClose()
    if (suppressed.current === key) return
    if (shown.current?.key === key) return
    cancelOpen()
    if (openDelay === 0) show(user, key)
    else openCancel.current = timers.after(openDelay, () => show(user, key))
  }
  const onLeave = (key: string) => {
    if (suppressed.current === key) suppressed.current = null
    cancelOpen()
    if (shown.current) scheduleClose()
  }

  // Position the card from the anchor rectangle after it is rendered.
  useLayoutEffect(() => {
    if (!card) return
    const root = rootRef.current
    const anchor = anchors.current.get(card.key)
    const el = cardRef.current
    if (!root || !anchor || !el) return
    // Layout pixels, like offsetWidth and the translate (the stage may be shown scaled).
    const r = layoutBox(root, root)
    const a = layoutBox(anchor, root)
    const w = el.offsetWidth
    const h = el.offsetHeight
    // `h` already contains the transparent gap/bridge padding, so no extra offset is needed.
    const below = a.bottom
    let side: 'bottom' | 'top' = 'bottom'
    if (below + h > r.height - 6 && a.top - h > 6) side = 'top'
    const x = Math.min(Math.max(a.left, 8), r.width - w - 8)
    setPos({ x, y: side === 'bottom' ? below : a.top - h, side })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card?.key, card?.user])

  // The box keeps the last person's content while it fades out, instead of emptying first.
  const lastUser = useRef<User | null>(null)
  if (card) lastUser.current = USERS[card.user]
  const user = card ? USERS[card.user] : lastUser.current
  const isFollowing = user ? !!following[user.id] : false

  const toggleFollow = () => {
    if (!user) return
    setFollowing((current) => ({ ...current, [user.id]: !current[user.id] }))
    setAnnounce(isFollowing ? t('Unfollowed {name}', { name: user.name }) : t('Following {name}', { name: user.name }))
  }

  const triggers = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>('a[data-trigger]') ?? [])

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLElement>, key: string) => {
    if (baseline || event.key !== 'Tab' || event.shiftKey) return
    if (shown.current?.key === key && followRef.current) {
      event.preventDefault()
      cancelClose()
      followRef.current.focus({ preventScroll: true })
    }
  }
  const onCardKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !shown.current) return
    const list = triggers()
    const anchor = anchors.current.get(shown.current.key)
    const index = anchor ? list.indexOf(anchor) : -1
    event.preventDefault()
    const target = event.shiftKey ? anchor : list[index + 1]
    if (!event.shiftKey && !target) return hide()
    target?.focus({ preventScroll: true })
  }

  const register = (key: string) => (element: HTMLElement | null) => {
    if (element) anchors.current.set(key, element)
    else anchors.current.delete(key)
  }

  const triggerProps = (userId: string, key: string) => ({
    ref: register(key),
    'data-trigger': true,
    onPointerEnter: () => onEnter(userId, key),
    onPointerLeave: () => onLeave(key),
    onFocus: () => {
      setFocusId(key)
      show(userId, key)
    },
    onBlur: (event: React.FocusEvent) => {
      setFocusId((current) => (current === key ? null : current))
      if (suppressed.current === key) suppressed.current = null
      if (!cardRef.current?.contains(event.relatedTarget as Node | null)) scheduleClose()
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => onTriggerKeyDown(event, key),
    onClick: (event: React.MouseEvent) => event.preventDefault(),
  })

  const mention = (userId: string, key: string) => (
    <a
      key={key}
      href={`/people/${userId}`}
      data-demo={`mention-${userId}`}
      {...triggerProps(userId, key)}
      className={cn('rounded-sm font-medium text-accent-blue-text underline-offset-2 outline-none hover:underline', FOCUS_RING, ring(key), card?.key === key && 'underline')}
    >
      @{userId}
    </a>
  )

  const comments: Comment[] = [
    { id: 'c1', author: 'mayac', time: '10:42', body: t.rich('Thanks everyone for the quick turnaround. <mention/>, can you confirm the empty-state copy before Friday?', { mention: () => mention('jonasw', 'c1-m') }) },
    { id: 'c2', author: 'jonasw', time: '11:05', body: t.rich('Confirmed, the copy is final. <mention/> flagged a contrast issue on step three.', { mention: () => mention('priyan', 'c2-m') }) },
    { id: 'c3', author: 'priyan', time: '11:31', body: t.rich('Fixed in the latest build. Thanks for catching it, <mention/>!', { mention: () => mention('mayac', 'c3-m') }) },
  ]
  const shownComments = compact ? comments.slice(0, 2) : comments

  const duration = reduced ? 100 : 140
  return (
    <div
      ref={rootRef}
      data-demo="thread"
      className="relative size-full overflow-hidden bg-card text-foreground"
      onKeyDownCapture={(event) => {
        setKbd(true)
        if (event.key === 'Escape' && shown.current) {
          suppressed.current = shown.current.key
          const returnTo = anchors.current.get(shown.current.key)
          hide()
          if (cardRef.current?.contains(event.target as Node)) returnTo?.focus({ preventScroll: true })
        }
      }}
      onPointerDownCapture={() => setKbd(false)}
    >
      <div className={cn('mx-auto flex size-full max-w-[560px] flex-col', compact ? 'px-3 pt-2.5' : 'px-8 pt-6')}>
        <div className="shrink-0">
          <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-[16px]')}>{t('Onboarding v2 · Design review')}</h2>
          <p className={cn('text-muted-foreground', compact ? 'text-[10px]' : 'mt-0.5 text-[12.5px]')}>{t.n(comments.length, '{count} comment', '{count} comments')}</p>
        </div>
        <ul className={cn('flex flex-col', compact ? 'mt-2' : 'mt-4')} aria-label={t('Comments')}>
          {shownComments.map((comment) => {
            const author = USERS[comment.author]
            return (
              <li key={comment.id} className={cn('flex gap-3 border-t border-separator', compact ? 'py-2' : 'py-4')}>
                <span
                  aria-hidden="true"
                  data-demo={`avatar-${author.id}`}
                  ref={register(`${comment.id}-a`)}
                  onPointerEnter={() => onEnter(author.id, `${comment.id}-a`)}
                  onPointerLeave={() => onLeave(`${comment.id}-a`)}
                  className={cn('flex shrink-0 items-center justify-center rounded-full font-semibold', author.tone, compact ? 'size-6 text-[9.5px]' : 'size-9 text-[12px]')}
                >
                  {author.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <a
                      href={`/people/${author.id}`}
                      data-demo={`author-${author.id}`}
                      {...triggerProps(author.id, `${comment.id}-n`)}
                      className={cn('rounded-sm font-semibold outline-none hover:underline', FOCUS_RING, ring(`${comment.id}-n`), compact ? 'text-[11px]' : 'text-[13.5px]')}
                    >
                      {author.name}
                    </a>
                    <span className={cn('text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[12px]')}>{comment.time}</span>
                  </div>
                  <p className={cn('text-pretty', compact ? 'mt-0.5 text-[10.5px] leading-snug' : 'mt-1 text-[14px] leading-relaxed')}>{comment.body}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      <div
        ref={cardRef}
        id={cardId}
        data-demo="card"
        data-state={card ? 'open' : 'closed'}
        role="group"
        aria-labelledby={nameId}
        onPointerEnter={cancelClose}
        onPointerLeave={() => {
          if (shown.current) scheduleClose()
        }}
        onKeyDown={onCardKeyDown}
        onBlur={(event) => {
          if (!baseline && !cardRef.current?.contains(event.relatedTarget as Node | null) && !(event.relatedTarget as HTMLElement | null)?.hasAttribute('data-trigger')) scheduleClose()
        }}
        className="absolute top-0 left-0 z-30"
        style={{
          width: compact ? 196 : 292,
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          opacity: card ? 1 : 0,
          visibility: card ? 'visible' : 'hidden',
          pointerEvents: 'none',
          transition: `opacity ${duration}ms linear, visibility 0s linear ${card ? 0 : duration}ms`,
        }}
      >
        {/* The transparent padding is the hover bridge between the trigger and the card. */}
        <div
          style={{
            paddingTop: pos.side === 'bottom' ? GAP : 0,
            paddingBottom: pos.side === 'top' ? GAP : 0,
            pointerEvents: bridge ? 'auto' : 'none',
          }}
        >
          <div className={cn('rounded-xl bg-popover text-popover-foreground shadow-popover ring-1 ring-border', compact ? 'p-2.5' : 'p-4')} style={{ pointerEvents: 'auto' }}>
            {user ? (
              <>
                <div className="flex items-start gap-3">
                  <span className={cn('flex shrink-0 items-center justify-center rounded-full font-semibold', user.tone, compact ? 'size-8 text-[11px]' : 'size-11 text-[14px]')} aria-hidden>
                    {user.name
                      .split(' ')
                      .map((part) => part[0])
                      .join('')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p id={nameId} className={cn('truncate font-semibold tracking-tight', compact ? 'text-[11.5px]' : 'text-[14.5px]')}>
                      {user.name}
                    </p>
                    <p className={cn('truncate text-muted-foreground', compact ? 'text-[10px]' : 'text-[12.5px]')}>@{user.handle}</p>
                  </div>
                  <button
                    ref={followRef}
                    type="button"
                    data-demo="follow"
                    onClick={toggleFollow}
                    onFocus={() => setFocusId('follow')}
                    onBlur={() => setFocusId((current) => (current === 'follow' ? null : current))}
                    className={cn(
                      'shrink-0 rounded-lg font-medium outline-none transition-colors duration-150',
                      FOCUS_RING,
                      ring('follow'),
                      compact ? 'h-6 px-2 text-[10px]' : 'h-8 px-3 text-[12.5px]',
                      isFollowing ? 'border border-border bg-card text-foreground' : 'bg-primary text-primary-foreground',
                    )}
                  >
                    {isFollowing ? t('Following') : t('Follow')}
                  </button>
                </div>
                {!compact ? (
                  <p className="mt-3 text-[13px] leading-snug text-pretty">{t(user.bio)}</p>
                ) : null}
                <div className={cn('flex items-center gap-3 text-muted-foreground', compact ? 'mt-2 text-[9.5px]' : 'mt-3 text-[12.5px]')}>
                  <span>
                    {t.rich('<count>{followers}</count> followers', { count: (children) => <strong className="font-semibold text-foreground tabular-nums">{children}</strong> }, { followers: formatNumber(user.followers + (isFollowing ? 1 : 0)) })}
                  </span>
                  <span>
                    {t.rich('<count>{following}</count> following', { count: (children) => <strong className="font-semibold text-foreground tabular-nums">{children}</strong> }, { following: formatNumber(user.following) })}
                  </span>
                </div>
                {!compact ? (
                  <p className="mt-2.5 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                    <MapPinIcon className="size-3.5" aria-hidden />
                    {t(user.role)} · {user.place}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

const MENTION = (id: string) => `[data-demo="mention-${id}"]`
const AUTHOR = (id: string) => `[data-demo="author-${id}"]`
const CARD = '[data-demo="card"]'

export const script: ScriptFactory<HoverCardConfig> = (b, { size, variant, config }) => {
  const wait = config.openDelay + 400
  if (size === 'card') {
    if (variant === 'baseline') {
      return [
        b.pointer('mouse', { at: [0.5, 0.95] }),
        b.moveTo(MENTION('jonasw'), { duration: 650 }),
        b.wait(450),
        b.moveTo(AUTHOR('jonasw'), { duration: 500 }),
        b.wait(450),
        b.moveTo({ at: [0.5, 0.97] }, { duration: 500 }),
        b.wait(500),
      ]
    }
    return [
      b.pointer('mouse', { at: [0.5, 0.95] }),
      b.moveTo(MENTION('jonasw'), { duration: 650 }),
      b.wait(wait),
      ...b.click('[data-demo="follow"]', { moveDuration: 500 }),
      b.wait(800),
      b.moveTo({ at: [0.5, 0.97] }, { duration: 500 }),
      b.wait(600),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Flicker'),
      b.caption('Without delays, every name the pointer touches opens a card'),
      b.pointer('mouse', { at: [0.5, 0.95] }),
      b.moveTo(AUTHOR('mayac'), { duration: 700 }),
      b.moveTo(MENTION('jonasw'), { duration: 450 }),
      b.moveTo(AUTHOR('jonasw'), { duration: 450 }),
      b.moveTo(MENTION('priyan'), { duration: 450 }),
      b.notice('Cards open and close on every crossing, even though the pointer was only passing by', { hold: 2000 }),
      b.wait(500),
      b.mark('Gap'),
      b.caption('Moving toward the card closes it: there is a gap and no close delay'),
      b.moveTo(MENTION('jonasw'), { duration: 600 }),
      b.wait(300),
      b.moveTo(CARD, { duration: 700 }),
      b.wait(500),
      b.notice('The card vanished before the pointer arrived, so its button cannot be reached', { target: MENTION('jonasw'), placement: 'bottom', hold: 2200 }),
      b.wait(1500),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Open delay'),
    b.caption(config.openDelay > 0 ? 'Resting on a mention opens a preview card after a short delay' : 'Pointing at a mention opens a preview card at once'),
    b.pointer('mouse', { at: [0.5, 0.95] }),
    b.moveTo(MENTION('jonasw'), { duration: 800 }),
    b.wait(wait),
    b.notice('The card adds detail; the name and the comment already say who this is', { hold: 2200 }),
    b.mark('Bridge'),
    b.caption(
      config.bridge
        ? config.closeDelay > 0 ? 'A close delay and a hover bridge let the pointer travel into the card' : 'A hover bridge lets the pointer travel into the card'
        : config.closeDelay > 0 ? 'A close delay gives the pointer time to travel into the card' : 'Without a bridge or a close delay, the card closes on the way to it',
    ),
    b.moveTo('[data-demo="follow"]', { duration: 800 }),
    ...b.click(undefined, { pressDuration: 110 }),
    b.wait(900),
    b.mark('Intent'),
    b.caption(config.openDelay > 0 ? 'Passing over names without resting opens nothing' : 'Without an open delay, passing over a name already opens its card'),
    b.moveTo({ at: [0.5, 0.95] }, { duration: 600 }),
    b.wait(config.closeDelay + 400),
    b.moveTo(AUTHOR('mayac'), { duration: 500 }),
    b.moveTo(AUTHOR('jonasw'), { duration: 300 }),
    b.moveTo(MENTION('priyan'), { duration: 300 }),
    b.moveTo({ at: [0.5, 0.95] }, { duration: 400 }),
    b.wait(500),
    b.mark('Keyboard'),
    b.caption('Keyboard focus on the link opens the card; Escape closes it'),
    b.tab({ to: AUTHOR('mayac') }),
    b.wait(600),
    b.key('Escape'),
    b.notice('Escape dismisses the card; the link keeps focus', { hold: 1700 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}
