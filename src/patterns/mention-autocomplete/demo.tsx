import { Fragment, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent, SyntheticEvent } from 'react'
import { SendIcon } from 'lucide-react'
import { layoutBox, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { MentionAutocompleteConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

export type Teammate = { id: string; name: string; role: string; tone: string }
export type Mention = { id: string; start: number; end: number }

export const TEAM: Teammate[] = [
  { id: 'maya', name: 'Maya Lindqvist', role: 'Product Designer', tone: 'bg-accent-blue/15 text-accent-blue-text' },
  { id: 'marcus', name: 'Marcus Oyelaran', role: 'Engineering Manager', tone: 'bg-success/15 text-success-text' },
  { id: 'priya', name: 'Priya Raman', role: 'Staff Engineer', tone: 'bg-warning/20 text-foreground' },
  { id: 'tomas', name: 'Tomás Herrera', role: 'Data Analyst', tone: 'bg-chart-3/20 text-foreground' },
  { id: 'elena', name: 'Elena Voss', role: 'Support Lead', tone: 'bg-accent-blue/15 text-accent-blue-text' },
  { id: 'jonas', name: 'Jonas Weber', role: 'QA Engineer', tone: 'bg-success/15 text-success-text' },
  { id: 'amara', name: 'Amara Nwosu', role: 'Product Manager', tone: 'bg-warning/20 text-foreground' },
  { id: 'hiro', name: 'Hiro Tanabe', role: 'Design Engineer', tone: 'bg-chart-3/20 text-foreground' },
]
const initials = (name: string) => name.split(' ').map((part) => part[0]).join('')

/** Teammates whose name has a word starting with every word of the query. */
export function matchTeammates(query: string): Teammate[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return TEAM
  return TEAM.filter((member) => {
    const words = member.name.toLowerCase().split(/\s+/)
    return tokens.every((token) => words.some((word) => word.startsWith(token)))
  })
}

/** The mention in progress at `caret`: the index of its "@" and the query after it, or null. */
export function findTrigger(text: string, caret: number, mentions: Mention[]): { at: number; query: string } | null {
  for (let i = caret - 1; i >= 0 && caret - i <= 24; i--) {
    const char = text[i]
    if (char === '\n') return null
    if (char === '@') {
      if (i > 0 && !/\s/.test(text[i - 1])) return null
      if (mentions.some((mention) => i >= mention.start && i < mention.end)) return null
      return { at: i, query: text.slice(i + 1, caret) }
    }
  }
  return null
}

/** Keeps mention ranges aligned with an edit; a mention that is edited into stops being a mention. */
export function applyEdit(mentions: Mention[], before: string, after: string): Mention[] {
  let prefix = 0
  while (prefix < before.length && prefix < after.length && before[prefix] === after[prefix]) prefix++
  let suffix = 0
  while (suffix < before.length - prefix && suffix < after.length - prefix && before[before.length - 1 - suffix] === after[after.length - 1 - suffix]) suffix++
  const removedEnd = before.length - suffix
  const delta = after.length - before.length
  return mentions
    .filter((mention) => mention.end <= prefix || mention.start >= removedEnd)
    .map((mention) => (mention.start >= removedEnd ? { ...mention, start: mention.start + delta, end: mention.end + delta } : mention))
}

type Piece = { text: string; mention?: Teammate }
export function segments(text: string, mentions: Mention[]): Piece[] {
  const sorted = mentions.slice().sort((a, b) => a.start - b.start)
  const pieces: Piece[] = []
  let cursor = 0
  for (const mention of sorted) {
    if (mention.start > cursor) pieces.push({ text: text.slice(cursor, mention.start) })
    pieces.push({ text: text.slice(mention.start, mention.end), mention: TEAM.find((member) => member.id === mention.id) })
    cursor = mention.end
  }
  if (cursor < text.length) pieces.push({ text: text.slice(cursor) })
  return pieces
}

function Avatar({ member, size }: { member: Teammate; size: 'sm' | 'md' }) {
  return (
    <span aria-hidden className={cn('flex shrink-0 items-center justify-center rounded-full font-semibold', member.tone, size === 'sm' ? 'size-5 text-[9px]' : 'size-8 text-[11px]')}>
      {initials(member.name)}
    </span>
  )
}

function MatchedName({ name, query, enabled }: { name: string; query: string; enabled: boolean }) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!enabled || tokens.length === 0) return <>{name}</>
  const out: React.ReactNode[] = []
  name.split(/(\s+)/).forEach((word, index) => {
    const token = tokens.find((t) => word.toLowerCase().startsWith(t))
    if (token && word.trim()) {
      out.push(
        <Fragment key={index}>
          <mark className="rounded-[3px] bg-accent-blue/20 px-px font-semibold text-foreground">{word.slice(0, token.length)}</mark>
          {word.slice(token.length)}
        </Fragment>,
      )
    } else out.push(<Fragment key={index}>{word}</Fragment>)
  })
  return <>{out}</>
}

type Comment = { id: number; author: Teammate; text: string; mentions: Mention[]; time: string }

const THREAD: Comment[] = [
  { id: 1, author: TEAM[2], text: 'The rollout looks good. Can we confirm the fallback before Friday?', mentions: [], time: '10:42' },
  { id: 2, author: TEAM[3], text: 'Conversion held steady in the 5% test group.', mentions: [], time: '11:05' },
  { id: 3, author: TEAM[4], text: 'I will draft the release note once the fallback is confirmed.', mentions: [], time: '11:30' },
]

function Rich({ text, mentions }: { text: string; mentions: Mention[] }) {
  return (
    <>
      {segments(text, mentions).map((piece, index) =>
        piece.mention ? (
          <span key={index} data-demo="pill" className="rounded-md bg-accent-blue/15 px-1 py-px font-medium text-accent-blue-text">
            {piece.text}
          </span>
        ) : (
          <Fragment key={index}>{piece.text}</Fragment>
        ),
      )}
    </>
  )
}

export default function MentionAutocompleteDemo({ config, variant, size }: DemoProps<MentionAutocompleteConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const mirrorRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(10)
  const pendingCaret = useRef<number | null>(null)

  const [text, setText] = useState(compact && enhanced ? t('Thanks @') : '')
  const [mentions, setMentions] = useState<Mention[]>([])
  const [caret, setCaret] = useState(compact && enhanced ? t('Thanks @').length : 0)
  const [focused, setFocused] = useState(compact && enhanced)
  const [highlight, setHighlight] = useState<string | null>(null)
  const [dismissedAt, setDismissedAt] = useState<number | null>(null)
  const [posted, setPosted] = useState<Comment[]>([])
  const [announce, setAnnounce] = useState('')
  const [place, setPlace] = useState({ left: 0, top: 0, maxHeight: 184 })
  const [scrolled, setScrolled] = useState(0)

  const trigger = enhanced && focused ? findTrigger(text, caret, mentions) : null
  const matches = trigger ? matchTeammates(trigger.query).slice(0, config.maxResults) : []
  const hasSpace = trigger ? /\s/.test(trigger.query.trim()) || /\s$/.test(trigger.query) : false
  const open = trigger !== null && dismissedAt !== trigger.at && !(matches.length === 0 && hasSpace)
  const activeIndex = Math.max(0, matches.findIndex((member) => member.id === highlight))
  const active = matches[activeIndex]
  const listId = `${uid}-list`
  const optionId = (id: string) => `${uid}-opt-${id}`

  // Restore the caret after a programmatic text change.
  useLayoutEffect(() => {
    const target = pendingCaret.current
    if (target === null) return
    pendingCaret.current = null
    const area = areaRef.current
    if (!area) return
    area.setSelectionRange(target, target)
    setCaret(target)
  })

  // The mirror follows the textarea when a long text scrolls it, so the tint and the list anchor stay on the real text.
  useLayoutEffect(() => {
    const area = areaRef.current
    const mirror = mirrorRef.current
    if (area && mirror && mirror.scrollTop !== area.scrollTop) mirror.scrollTop = area.scrollTop
  })

  // Anchor the list under the line of the "@" (measured from an invisible marker in the mirror); flip above when there is no room.
  useLayoutEffect(() => {
    if (!open) return
    const mirror = mirrorRef.current
    const box = boxRef.current
    const root = rootRef.current
    const marker = mirror?.querySelector<HTMLElement>('[data-anchor]')
    if (!mirror || !box || !root || !marker) return
    const lineHeight = compact ? 20 : 24
    const width = compact ? 196 : 280
    const wanted = compact ? 96 : Math.min(matches.length, 4) * 44 + 8
    const left = Math.max(4, Math.min(marker.offsetLeft + mirror.offsetLeft - 2, box.clientWidth - width - 4))
    const lineTop = marker.offsetTop - mirror.scrollTop + mirror.offsetTop
    // Layout pixels, like clientHeight and the offsets above (the stage may be shown scaled).
    const boxTop = layoutBox(box, root).top
    const below = root.clientHeight - (boxTop + lineTop + lineHeight + 4) - 8
    if (below >= wanted || below >= boxTop + lineTop - 8) setPlace({ left, top: lineTop + lineHeight + 4, maxHeight: Math.max(60, Math.min(wanted, below)) })
    else setPlace({ left, top: lineTop - Math.min(wanted, boxTop + lineTop - 8) - 4, maxHeight: Math.min(wanted, boxTop + lineTop - 8) })
  }, [open, text, trigger?.at, compact, matches.length, scrolled])

  // Keep the highlighted option visible inside the list.
  useLayoutEffect(() => {
    const menu = menuRef.current
    if (!menu || !open || !active) return
    const element = menu.querySelector<HTMLElement>(`[data-id="${active.id}"]`)
    if (!element) return
    if (element.offsetTop < menu.scrollTop) menu.scrollTop = element.offsetTop - 4
    else if (element.offsetTop + element.offsetHeight > menu.scrollTop + menu.clientHeight) menu.scrollTop = element.offsetTop + element.offsetHeight - menu.clientHeight + 4
  }, [active, open])

  const commitText = (next: string, nextCaret: number, nextMentions: Mention[]) => {
    setText(next)
    setMentions(nextMentions)
    pendingCaret.current = nextCaret
  }

  const onChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const next = event.target.value
    const position = event.target.selectionStart ?? next.length
    setMentions((current) => applyEdit(current, text, next))
    setText(next)
    setCaret(position)
    setHighlight(null)
    const found = enhanced && focused ? findTrigger(next, position, applyEdit(mentions, text, next)) : null
    if (found) {
      const list = matchTeammates(found.query).slice(0, config.maxResults)
      setAnnounce(list.length === 0 ? t('No teammates match') : t.n(list.length, '{count} teammate found', '{count} teammates found'))
    }
  }

  const insert = (member: Teammate) => {
    if (!trigger) return
    const label = `@${member.name}`
    const suffix = config.trailingSpace ? ' ' : ''
    const rest = text.slice(caret)
    const next = text.slice(0, trigger.at) + label + suffix + rest
    const shift = label.length + suffix.length - (caret - trigger.at)
    const shifted = mentions.map((mention) => (mention.start >= caret ? { ...mention, start: mention.start + shift, end: mention.end + shift } : mention))
    commitText(next, trigger.at + label.length + suffix.length, [...shifted, { id: member.id, start: trigger.at, end: trigger.at + label.length }])
    setHighlight(null)
    setDismissedAt(null)
    setAnnounce(t('{name} mentioned', { name: member.name }))
  }

  const mentionAt = (position: number) => mentions.find((mention) => position > mention.start && position <= mention.end)

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const area = event.currentTarget
    // An input method that is composing owns Enter, Tab and Backspace.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (open && enhanced) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        if (matches.length === 0) return
        setHighlight(matches[(activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length].id)
        return
      }
      if ((event.key === 'Enter' || event.key === 'Tab') && active) {
        event.preventDefault()
        insert(active)
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        if (trigger) setDismissedAt(trigger.at)
        setAnnounce(t('Suggestions closed'))
        return
      }
    }
    if (!enhanced) return
    const start = area.selectionStart ?? 0
    const collapsed = start === (area.selectionEnd ?? 0)
    if (!collapsed) return
    const plain = !event.ctrlKey && !event.altKey && !event.metaKey
    if (event.key === 'Backspace' && start > 0 && (plain || mentionAt(start))) {
      // Atomic tokens: Backspace next to (or inside) a mention removes the whole mention.
      event.preventDefault()
      const token = mentionAt(start)
      // One character is one code point, which can be two code units.
      const from = token ? token.start : start - (Array.from(text.slice(Math.max(0, start - 2), start)).pop()?.length ?? 1)
      const to = token ? token.end : start
      const next = text.slice(0, from) + text.slice(to)
      commitText(next, from, applyEdit(mentions, text, next))
      if (token) setAnnounce(t('{name} mention removed', { name: TEAM.find((member) => member.id === token.id)?.name ?? '' }))
    } else if (event.key === 'Delete') {
      const token = mentions.find((mention) => start >= mention.start && start < mention.end)
      if (token) {
        event.preventDefault()
        const next = text.slice(0, token.start) + text.slice(token.end)
        commitText(next, token.start, applyEdit(mentions, text, next))
      }
    } else if (event.key === 'ArrowLeft') {
      const token = mentionAt(start)
      if (token && !event.shiftKey) {
        event.preventDefault()
        pendingCaret.current = token.start
        setCaret(token.start)
      }
    } else if (event.key === 'ArrowRight') {
      const token = mentions.find((mention) => start >= mention.start && start < mention.end)
      if (token && !event.shiftKey) {
        event.preventDefault()
        pendingCaret.current = token.end
        setCaret(token.end)
      }
    }
  }

  const onSelect = (event: SyntheticEvent<HTMLTextAreaElement>) => {
    const area = event.currentTarget
    const start = area.selectionStart ?? 0
    if (enhanced && start === area.selectionEnd) {
      const inside = mentions.find((mention) => start > mention.start && start < mention.end)
      if (inside) {
        // A caret inside a token snaps to the nearer edge.
        const edge = start - inside.start < inside.end - start ? inside.start : inside.end
        pendingCaret.current = edge
        setCaret(edge)
        return
      }
    }
    setCaret(start)
  }

  const submit = () => {
    const body = text.trim()
    if (body === '') return
    // The mention ranges are offsets into the typed text: they move with the text that is cut off at the start.
    const lead = text.length - text.trimStart().length
    const kept = mentions.map((mention) => ({ ...mention, start: mention.start - lead, end: mention.end - lead })).filter((mention) => mention.start >= 0 && mention.end <= body.length)
    setPosted((current) => [...current, { id: nextId.current++, author: TEAM[7], text: body, mentions: kept, time: t('Now') }])
    setText('')
    setMentions([])
    setCaret(0)
    setAnnounce(t('Comment posted'))
  }

  // The sample thread is translated; posted comments are shown as typed.
  const thread = compact ? [] : [...THREAD.map((comment) => ({ ...comment, text: t(comment.text) })), ...posted].slice(-3)

  const mirrorPieces = useMemo(() => {
    const pieces: React.ReactNode[] = []
    const anchorAt = open && trigger ? trigger.at : -1
    let cursor = 0
    const push = (chunk: string, mention: boolean, key: string) => {
      if (chunk === '') return
      pieces.push(
        <span key={key} className={mention ? 'rounded-[5px] bg-accent-blue/15 shadow-[0_0_0_2px_color-mix(in_oklab,var(--accent-blue)_15%,transparent)]' : undefined}>
          {chunk}
        </span>,
      )
    }
    const sorted = mentions.slice().sort((a, b) => a.start - b.start)
    const cuts = sorted.flatMap((mention) => [mention.start, mention.end])
    const points = Array.from(new Set([...cuts, ...(anchorAt >= 0 ? [anchorAt] : [])])).sort((a, b) => a - b)
    const isMention = (index: number) => sorted.some((mention) => index >= mention.start && index < mention.end)
    const boundaries = [...points, text.length]
    for (const point of boundaries) {
      if (point > cursor) push(text.slice(cursor, point), isMention(cursor), `p${cursor}`)
      if (point === anchorAt) pieces.push(<span key="anchor" data-anchor="" />)
      cursor = Math.max(cursor, point)
    }
    return pieces
  }, [text, mentions, open, trigger])

  const textClass = cn('px-3 py-2 font-sans whitespace-pre-wrap break-words', compact ? 'text-[12px] leading-5' : 'text-[14px] leading-6')

  return (
    <div ref={rootRef} data-demo="window" className="relative flex size-full flex-col overflow-hidden bg-card">
      <div className={cn('mx-auto flex min-h-0 w-full flex-1 flex-col', compact ? 'justify-center px-3 py-2' : 'max-w-[520px] justify-start px-6 pt-8 pb-6 @max-[519px]/demo:px-4 @max-[519px]/demo:pt-10')}>
        {!compact ? (
          <div className="mb-3 flex items-baseline justify-between">
            <div className="text-[15px] font-semibold tracking-tight text-foreground">{t('Checkout redesign')}</div>
            <div className="text-[12px] text-muted-foreground">{t.n(THREAD.length + posted.length, '{count} comment', '{count} comments')}</div>
          </div>
        ) : null}
        {thread.length > 0 ? (
          <ul data-demo="thread" aria-label={t('Comments')} className="mb-3 flex flex-col gap-3">
            {thread.map((comment) => (
              <li key={comment.id} data-demo={`comment-${comment.id}`} className="flex gap-2.5">
                <Avatar member={comment.author} size="md" />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[12.5px] font-semibold text-foreground">{comment.author.name}</span>
                    <span className="text-[11px] text-tertiary">{comment.time}</span>
                  </div>
                  <p className="text-[13px] leading-5 text-foreground">
                    <Rich text={comment.text} mentions={comment.mentions} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        <div
          ref={boxRef}
          data-demo="composer"
          className={cn('relative rounded-xl border bg-card shadow-xs transition-colors duration-150', focused ? 'border-focus ring-2 ring-focus/30' : 'border-border')}
        >
          <div className="relative" style={{ height: compact ? 62 : 84 }}>
            <div ref={mirrorRef} aria-hidden data-demo="mirror" className={cn('pointer-events-none absolute inset-0 overflow-hidden text-transparent', textClass)}>
              {mirrorPieces}
              {'​'}
            </div>
            <textarea
              ref={areaRef}
              data-demo="input"
              aria-label={t('Add a comment')}
              aria-autocomplete={enhanced ? 'list' : undefined}
              aria-controls={enhanced && open ? listId : undefined}
              aria-activedescendant={enhanced && open && active ? optionId(active.id) : undefined}
              placeholder={enhanced ? t('Write a comment. Type @ to mention a teammate') : t('Write a comment…')}
              spellCheck={false}
              value={text}
              onChange={onChange}
              onKeyDown={onKeyDown}
              onSelect={onSelect}
              onScroll={(event) => {
                if (mirrorRef.current) mirrorRef.current.scrollTop = event.currentTarget.scrollTop
                setScrolled(event.currentTarget.scrollTop)
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false)
                setDismissedAt(null)
              }}
              className={cn('absolute inset-0 size-full resize-none overflow-hidden bg-transparent text-foreground outline-none placeholder:text-tertiary', textClass)}
            />
          </div>
          <div className={cn('flex items-center justify-between border-t border-separator', compact ? 'px-2 py-1' : 'px-3 py-2')}>
            <span className={cn('text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[11.5px]')}>{enhanced ? t('Mentions notify teammates') : t('Names are plain text')}</span>
            <button
              type="button"
              data-demo="submit"
              onMouseDown={(event) => event.preventDefault()}
              onClick={submit}
              className={cn('inline-flex items-center gap-1.5 rounded-lg bg-primary font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card', compact ? 'h-6 px-2 text-[11px]' : 'h-8 px-3 text-[12.5px]')}
            >
              <SendIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
              {t('Comment')}
            </button>
          </div>

          {enhanced ? (
            <div
              ref={menuRef}
              id={listId}
              role="listbox"
              aria-label={t('Teammates')}
              data-demo="menu"
              hidden={!open || matches.length === 0}
              onMouseDown={(event) => event.preventDefault()}
              className={cn('absolute z-20 overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 shadow-popover ring-1 ring-border', compact ? 'w-[196px]' : 'w-[280px]', !reduced && 'animate-fade-in')}
              style={{ left: place.left, top: place.top, maxHeight: place.maxHeight }}
            >
              {matches.map((member) => {
                const isActive = member.id === active?.id
                return (
                  <div
                    key={member.id}
                    id={optionId(member.id)}
                    role="option"
                    aria-selected={isActive}
                    data-id={member.id}
                    data-demo={`option-${member.id}`}
                    onPointerMove={() => {
                      if (!isActive) setHighlight(member.id)
                    }}
                    onClick={() => insert(member)}
                    className={cn('flex cursor-default items-center gap-2.5 rounded-lg px-2 select-none', compact ? 'h-[28px]' : 'h-11', isActive && 'bg-muted')}
                  >
                    <Avatar member={member} size={compact ? 'sm' : 'md'} />
                    <span className="min-w-0 flex-1">
                      <span className={cn('block truncate font-medium text-foreground', compact ? 'text-[11.5px]' : 'text-[13px]')}>
                        <MatchedName name={member.name} query={trigger?.query ?? ''} enabled={config.highlightMatches} />
                      </span>
                      {!compact ? <span className="block truncate text-[11.5px] text-muted-foreground">{t(member.role)}</span> : null}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : null}
          {enhanced && open && matches.length === 0 ? (
            <div
              data-demo="menu-empty"
              className="absolute z-20 rounded-xl bg-popover px-3 py-2 text-[12px] text-muted-foreground shadow-popover ring-1 ring-border"
              style={{ left: place.left, top: place.top }}
            >
              {t('No teammates match “{query}”', { query: trigger?.query ?? '' })}
            </div>
          ) : null}
        </div>
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

const INPUT = '[data-demo="input"]'

export const script: ScriptFactory<MentionAutocompleteConfig> = (b, { size, variant, config }) => {
  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('The name is typed by hand, letter by letter'),
      b.pointer('mouse', { at: [0.75, 0.9] }),
      ...b.click(INPUT, { moveDuration: 650 }),
      b.type(INPUT, size === 'card' ? t('Thanks @Marcus Oyelaran') : t('Thanks @Marcus Oyelaran, please confirm the fallback'), { perChar: size === 'card' ? 70 : 55 }),
      b.wait(500),
      ...(size === 'card' ? [] : b.click('[data-demo="submit"]', { moveDuration: 700 })),
      stage && b.caption('To the application it is ordinary text'),
      stage && b.notice('Does this person exist? Will they be told? Nothing says so', { target: '[data-demo="comment-10"]', placement: 'left', hold: 2000 }),
      b.wait(stage ? 2000 : 1100),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.9] }),
      ...b.click(INPUT, { moveDuration: 650 }),
      b.wait(350),
      b.type(INPUT, 'ma', { perChar: 140 }),
      b.wait(450),
      b.key('ArrowDown'),
      b.key('Enter'),
      b.wait(1000),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Trigger'),
    b.caption('Typing “@” and a few letters lists matching teammates'),
    b.pointer('mouse', { at: [0.8, 0.9] }),
    ...b.click(INPUT, { moveDuration: 800 }),
    b.type(INPUT, t('Thanks @'), { perChar: 60 }),
    b.notice('The list opens under the line being typed; its length is announced politely', { target: '[data-demo="menu"]', placement: 'right', hold: 1800 }),
    b.wait(450),
    b.type(INPUT, 'ma', { perChar: 130 }),
    b.wait(600),
    b.mark('Insert'),
    b.caption('Arrow keys move, Enter or Tab inserts an atomic mention'),
    b.key('ArrowDown'),
    b.key('Enter'),
    b.notice('The name becomes one token: it behaves as a single character', { target: '[data-demo="composer"]', placement: 'top', hold: 1700 }),
    b.wait(300),
    b.key('Backspace'),
    b.caption('Backspace next to a token removes all of it'),
    // With a trailing space the first Backspace removes the space; without one it already removes the whole token.
    ...(config.trailingSpace ? [b.key('Backspace')] : []),
    b.wait(550),
    b.mark('Close'),
    b.caption('A space with no match closes the list'),
    b.type(INPUT, '@zz', { perChar: 110 }),
    b.wait(550),
    b.type(INPUT, ' ', { perChar: 100 }),
    b.wait(450),
    b.clear(INPUT),
    b.type(INPUT, t('Thanks @pr'), { perChar: 55 }),
    b.key('Tab'),
    b.type(INPUT, t('please confirm the fallback.'), { perChar: 32 }),
    b.wait(300),
    ...b.click('[data-demo="submit"]', { moveDuration: 700 }),
    b.notice('The posted comment keeps the mention as a styled token', { target: '[data-demo="comment-10"]', placement: 'left', hold: 1800 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}
