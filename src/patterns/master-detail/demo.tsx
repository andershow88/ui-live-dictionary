import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { ArchiveIcon, ChevronLeftIcon, MonitorIcon, ReplyIcon, SmartphoneIcon } from 'lucide-react'
import { showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { MasterDetailConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Message = { id: string; from: string; initials: string; subject: string; preview: string; time: string; unread: boolean; body: string[] }

const MESSAGES: Message[] = [
  { id: 'roadmap', from: 'Maya Chen', initials: 'MC', subject: 'Q1 roadmap review notes', preview: 'Thanks everyone for joining. Here are the decisions we made on scope…', time: '9:42', unread: true, body: ['Thanks everyone for joining this morning. Here are the decisions we made: search ships in the first sprint, the import wizard moves to February, and we pause the dashboard redesign until research is back.', 'Owners are listed in the planning board. Please comment there before Friday if you see a conflict.'] },
  { id: 'invoice', from: 'Dev Patel', initials: 'DP', subject: 'Invoice #2043 is ready', preview: 'The December invoice for the design contract is attached and due on…', time: '8:15', unread: false, body: ['The December invoice for the design contract is attached. It covers the onboarding flow and the two rounds of revisions we agreed on.', 'Payment is due within 30 days. Let me know if you need a purchase order number added.'] },
  { id: 'handoff', from: 'Lena Fischer', initials: 'LF', subject: 'Design handoff for onboarding', preview: 'The final frames are in the shared file. I added notes for the empty…', time: 'Yesterday', unread: true, body: ['The final frames are in the shared file. I added notes for the empty states and the error messages, and marked everything that still depends on the new icon set.', 'Happy to walk through it on a call if that is easier than comments.'] },
  { id: 'renewal', from: 'Billing Team', initials: 'BT', subject: 'Your plan renews on January 4', preview: 'Your Team plan renews in 17 days. No action is needed unless you…', time: 'Yesterday', unread: false, body: ['Your Team plan renews in 17 days for 12 seats. No action is needed unless you want to change the number of seats or the billing cycle.', 'You can update both in Workspace settings under Billing.'] },
  { id: 'launch', from: 'Omar Haddad', initials: 'OH', subject: 'Re: Launch checklist', preview: 'I went through the list and flagged two items that need a second…', time: 'Mon', unread: false, body: ['I went through the checklist and flagged two items that need a second pair of eyes: the rollback plan and the status page copy.', 'Everything else looks ready. Can you confirm the support team has the new macros?'] },
  { id: 'interview', from: 'Priya Nair', initials: 'PN', subject: 'Interview feedback: frontend role', preview: 'Summary of today’s panel. Strong on accessibility and testing, less…', time: 'Mon', unread: false, body: ['Summary of today’s panel: strong on accessibility and testing, less experience with large-scale state management. The pairing exercise went well.', 'I recommend moving forward to the final round. Notes are in the hiring tracker.'] },
]


export default function MasterDetailDemo({ config, variant, size }: DemoProps<MasterDetailConfig>) {
  const base = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const messages = compact ? MESSAGES.slice(0, 3) : MESSAGES
  const frameRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [view, setView] = useState<'list' | 'detail'>('list')
  const [read, setRead] = useState<string[]>(() => MESSAGES.filter((m) => !m.unread).map((m) => m.id))
  const [frame, setFrame] = useState<'wide' | 'narrow'>(compact ? 'narrow' : 'wide')
  const [measured, setMeasured] = useState<number | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [listFocused, setListFocused] = useState(false)
  const focusAfter = useRef<'list' | 'back' | null>(null)
  const scrollToId = useRef<string | null>(null)

  // The layout follows the width of the demo's own frame, so the demo also reacts to the responsive preview.
  useLayoutEffect(() => {
    const node = frameRef.current
    if (!node) return
    const measure = () => setMeasured(node.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const stacked = !enhanced || (measured !== null && measured > 0 && measured < (compact ? 400 : config.breakpoint))
  const split = !stacked

  // Wide layout: keep a message selected so the detail pane is never empty.
  useEffect(() => {
    if (measured !== null && split && config.selectFirst && selectedId === null) setSelectedId(messages[0].id)
  }, [measured, split, config.selectFirst, selectedId, messages])

  useEffect(() => {
    if (split) setView('list')
  }, [split])

  useLayoutEffect(() => {
    if (focusAfter.current === 'list') listRef.current?.focus({ preventScroll: true })
    else if (focusAfter.current === 'back') backRef.current?.focus({ preventScroll: true })
    focusAfter.current = null
  })

  // The option the arrow keys moved to stays inside the list's visible part (the list scrolls, the page does not).
  useLayoutEffect(() => {
    const id = scrollToId.current
    scrollToId.current = null
    if (!id) return
    const list = listRef.current
    const option = list?.querySelector<HTMLElement>(`[data-demo="item-${id}"]`)
    if (!list || !option) return
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop
    else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight
  })

  const selected = messages.find((m) => m.id === selectedId) ?? null

  const open = (id: string) => {
    setSelectedId(id)
    setRead((current) => (current.includes(id) ? current : [...current, id]))
    if (stacked) {
      setView('detail')
      focusAfter.current = 'back'
    }
  }
  const back = () => {
    setView('list')
    // A separate page has no memory of where the user was; the master-detail layout does.
    if (!enhanced) setSelectedId(null)
    focusAfter.current = 'list'
  }
  const choose = (id: string) => {
    setKeyboard(false)
    open(id)
  }

  const onListKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    setKeyboard(true)
    const index = messages.findIndex((m) => m.id === selectedId)
    let next: number | null = null
    if (event.key === 'ArrowDown') next = index < 0 ? 0 : Math.min(messages.length - 1, index + 1)
    else if (event.key === 'ArrowUp') next = index < 0 ? 0 : Math.max(0, index - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = messages.length - 1
    else if (event.key === 'Enter' && stacked && selectedId) {
      event.preventDefault()
      open(selectedId)
      return
    }
    if (next === null) return
    event.preventDefault()
    const id = messages[next].id
    if (split) open(id)
    else setSelectedId(id)
    scrollToId.current = id
  }

  const duration = reduced || !enhanced ? 0 : config.duration
  const unread = messages.filter((m) => !read.includes(m.id)).length
  const frameWidth = compact ? undefined : frame === 'narrow' ? 340 : undefined

  const listPane = (
    <div className={cn('flex min-h-0 flex-col', split ? 'w-[42%] shrink-0 border-r border-border' : 'w-1/2 shrink-0')} inert={!split && view === 'detail'} data-demo="list-pane">
      <div className={cn('flex items-center justify-between border-b border-border', compact ? 'h-8 px-2.5' : 'h-11 px-3.5')}>
        <h2 className={cn('m-0 font-semibold text-foreground', compact ? 'text-[11.5px]' : 'text-[13.5px]')}>{t('Inbox')}</h2>
        <span className={cn('text-muted-foreground tabular-nums', compact ? 'text-[10px]' : 'text-xs')}>{t('{unread} unread', { unread })}</span>
      </div>
      <div
        ref={listRef}
        role="listbox"
        aria-label={t('Messages')}
        tabIndex={compact ? -1 : 0}
        aria-activedescendant={selectedId ? `${base}-${selectedId}` : undefined}
        data-demo="list"
        onKeyDown={onListKeyDown}
        onFocus={(event) => {
          setListFocused(true)
          if (showsFocus(event.currentTarget)) setKeyboard(true)
        }}
        onBlur={() => setListFocused(false)}
        className="relative min-h-0 flex-1 overflow-y-auto outline-none"
      >
        {messages.map((m) => {
          const isSelected = selectedId === m.id
          const isRead = read.includes(m.id)
          return (
            <div
              key={m.id}
              id={`${base}-${m.id}`}
              role="option"
              aria-selected={isSelected}
              data-demo={`item-${m.id}`}
              data-selected={isSelected}
              onClick={() => choose(m.id)}
              className={cn(
                'relative flex cursor-pointer items-start gap-2 border-b border-border/70 select-none',
                compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2.5',
                isSelected ? 'bg-[var(--chip-on)]' : 'bg-transparent',
                isSelected && keyboard && listFocused && 'ring-2 ring-focus ring-inset',
              )}
            >
              <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', isRead ? 'bg-transparent' : 'bg-accent-blue')} aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className={cn('truncate text-foreground', compact ? 'text-[11px]' : 'text-[13px]', isRead ? 'font-medium' : 'font-semibold')}>{t(m.from)}</span>
                  <span className={cn('shrink-0 text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[11px]')}>{t(m.time)}</span>
                </div>
                {/* `relative`: the hidden "(unread)" is placed in the line it ends and cut with it; placed in the row, it
                    lay past the end of the shortened subject and let the list scroll sideways. */}
                <div className={cn('relative truncate text-foreground', compact ? 'text-[10.5px]' : 'text-[12.5px]')}>
                  {t(m.subject)}
                  {!isRead ? <span className="sr-only"> {t('(unread)')}</span> : null}
                </div>
                {!compact ? <div className="truncate text-xs text-muted-foreground">{t(m.preview)}</div> : null}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )

  const detailPane = (
    <div className={cn('flex min-h-0 min-w-0 flex-col', split ? 'flex-1' : 'w-1/2 shrink-0')} inert={!split && view === 'list'} data-demo="detail-pane">
      <div className={cn('flex items-center gap-2 border-b border-border', compact ? 'h-8 px-1.5' : 'h-11 px-2')}>
        {stacked ? (
          <button
            ref={backRef}
            type="button"
            data-demo="back"
            onClick={back}
            className={cn('flex items-center gap-0.5 rounded-md font-medium text-accent-blue-text outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-1 text-[11px]' : 'h-8 px-2 text-[13px]')}
          >
            <ChevronLeftIcon className={compact ? 'size-3.5' : 'size-4'} aria-hidden />
            {t.rich('Back<sr> to inbox</sr>', { sr: (children) => <span className="sr-only">{children}</span> })}
          </button>
        ) : (
          <span className="px-1.5 text-[13px] font-semibold text-foreground">{t('Message')}</span>
        )}
        <div className="ml-auto flex items-center gap-1">
          {!compact ? (
            <>
              <button type="button" aria-label={t('Reply')} className="flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus">
                <ReplyIcon className="size-4" aria-hidden />
              </button>
              <button type="button" aria-label={t('Archive')} className="flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus">
                <ArchiveIcon className="size-4" aria-hidden />
              </button>
            </>
          ) : null}
        </div>
      </div>
      <div className={cn('min-h-0 flex-1 overflow-y-auto', compact ? 'p-2.5' : 'p-4')} data-demo="detail">
        {selected ? (
          <article key={selected.id} aria-label={t(selected.subject)}>
            <h3 className={cn('m-0 font-semibold text-foreground', compact ? 'text-[12px] leading-tight' : 'text-[16px]')}>{t(selected.subject)}</h3>
            <div className={cn('flex items-center gap-2', compact ? 'mt-1.5' : 'mt-3')}>
              <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground', compact ? 'size-5 text-[8px]' : 'size-8 text-[11px]')}>{t(selected.initials)}</span>
              <div className="min-w-0">
                <div className={cn('truncate font-medium text-foreground', compact ? 'text-[10.5px]' : 'text-[13px]')}>{t(selected.from)}</div>
                <div className={cn('text-muted-foreground', compact ? 'text-[9.5px]' : 'text-xs')}>{t(selected.time)}</div>
              </div>
            </div>
            {selected.body.slice(0, compact ? 1 : 2).map((paragraph) => (
              <p key={paragraph} className={cn('text-foreground/90', compact ? 'mt-1.5 text-[10px] leading-snug' : 'mt-4 text-[13px] leading-relaxed')}>
                {compact ? t(paragraph).slice(0, 96) + '…' : t(paragraph)}
              </p>
            ))}
          </article>
        ) : (
          <div className="flex h-full items-center justify-center text-center text-[13px] text-muted-foreground">{t('Select a message to read it.')}</div>
        )}
      </div>
    </div>
  )

  return (
    <div className="relative flex size-full flex-col items-center justify-center gap-3 overflow-hidden px-4">
      {!compact && enhanced ? (
        <div className="hidden items-center gap-2 text-xs text-muted-foreground @[420px]/demo:flex" data-demo="size-switch">
          <span>{t('Demo width')}</span>
          <div className="flex rounded-lg border border-border bg-card p-0.5">
            {([
              ['wide', 'Wide', MonitorIcon],
              ['narrow', 'Narrow', SmartphoneIcon],
            ] as const).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                data-demo={`size-${value}`}
                aria-pressed={frame === value}
                onClick={() => {
                  setFrame(value)
                  setView('list')
                }}
                className={cn('flex h-7 items-center gap-1.5 rounded-md px-2.5 font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus', frame === value ? 'bg-muted text-foreground' : 'text-muted-foreground')}
              >
                <Icon className="size-3.5" aria-hidden />
                {t(label)}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div
        ref={frameRef}
        data-demo="frame"
        data-layout={split ? 'split' : 'stacked'}
        className={cn('relative overflow-hidden border border-border bg-card shadow-md', compact ? 'h-[150px] w-full max-w-[290px] rounded-lg' : 'h-[340px] max-h-full min-h-0 w-full max-w-[760px] shrink rounded-xl')}
        style={{ width: frameWidth, maxWidth: compact ? undefined : '100%' }}
      >
        <div
          className="flex h-full"
          style={{
            width: split ? '100%' : '200%',
            transform: !split && view === 'detail' ? 'translateX(-50%)' : undefined,
            transition: duration ? `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none',
          }}
        >
          {listPane}
          {detailPane}
        </div>
      </div>
      {!compact ? (
        <p className="text-center text-xs text-muted-foreground [@container_demo_(max-height:440px)]:hidden">
          {enhanced
            ? split
              ? t('Side by side: choosing a message updates the detail. Use Up and Down.')
              : t('Narrow: the detail pushes in as its own view. Back returns to the highlighted message.')
            : t('Every message opens as a separate page, whatever the width. Going back forgets the selection.')}
        </p>
      ) : null}
    </div>
  )
}

const item = (id: string) => `[data-demo="item-${id}"]`

export const script: ScriptFactory<MasterDetailConfig> = (b, { config, variant, size }) => {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.click(item('handoff'), { moveDuration: 700 }),
      b.wait(1100),
      ...b.click('[data-demo="back"]', { moveDuration: 700 }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Separate pages'),
      b.caption('Every message opens as a separate page, whatever the width'),
      b.pointer('mouse', { at: [0.9, 0.85] }),
      ...b.click(item('handoff'), { moveDuration: 900 }),
      b.notice('The list is gone; only the message is visible', { target: '[data-demo="detail-pane"]', placement: 'left', hold: 2200 }),
      b.wait(600),
      ...b.click('[data-demo="back"]', { moveDuration: 800 }),
      b.caption('Going back forgets the selection'),
      b.wait(800),
      ...b.click(item('invoice'), { moveDuration: 800 }),
      b.wait(900),
      ...b.click('[data-demo="back"]', { moveDuration: 800 }),
      b.wait(600),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Choose a message'),
    b.caption('Choosing a message shows its detail: beside the list when there is room, as its own view when there is not'),
    b.pointer('mouse', { at: [0.9, 0.85] }),
    ...b.click(item('handoff'), { moveDuration: 900 }),
    b.wait(900),
    b.mark('Narrow'),
    b.caption('When the space gets narrow, the detail becomes its own view'),
    ...b.click('[data-demo="size-narrow"]', { moveDuration: 800 }),
    b.wait(900),
    ...b.click(item('invoice'), { moveDuration: 800 }),
    b.notice(config.duration > 0 ? 'The detail pushes in and a Back button appears' : 'The detail takes the place of the list and a Back button appears', { target: '[data-demo="frame"]', placement: 'right', hold: 2200 }),
    b.wait(600),
    ...b.click('[data-demo="back"]', { moveDuration: 800 }),
    b.notice('Back returns to the list with the previous message still highlighted', { target: item('invoice'), placement: 'right', hold: 2400 }),
    b.wait(600),
    b.caption('Up and Down move through the messages'),
    b.focus('[data-demo="list"]'),
    b.key('ArrowDown'),
    b.wait(500),
    b.key('ArrowUp'),
    b.wait(700),
    b.hidePointer(),
    b.caption(null),
  ]
}
