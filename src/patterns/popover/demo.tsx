import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { FileTextIcon, MessageSquarePlusIcon, Share2Icon } from 'lucide-react'
import { layoutBox, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { PopoverConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Side = 'top' | 'bottom' | 'left' | 'right'
type Box = { left: number; top: number; width: number; height: number }
type Placement = { left: number; top: number; side: Side; arrow: number; originX: number; originY: number }
type Id = 'share' | 'comment'

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }
const ARROW_INSET = 16
const RING = 'outline-2 outline-offset-2 outline-solid outline-focus'
const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus'

/** Chooses the side (flipping when it does not fit), shifts along the cross axis and points the arrow at the trigger. */
export function computePopover(
  trigger: Box,
  pop: { width: number; height: number },
  bounds: { width: number; height: number },
  options: { side: Side; gap: number; margin: number; flip: boolean; shift: boolean },
): Placement {
  const { gap, margin } = options
  const space: Record<Side, number> = {
    top: trigger.top - margin,
    bottom: bounds.height - margin - (trigger.top + trigger.height),
    left: trigger.left - margin,
    right: bounds.width - margin - (trigger.left + trigger.width),
  }
  const need = (side: Side) => (side === 'top' || side === 'bottom' ? pop.height : pop.width) + gap
  let side = options.side
  if (options.flip && space[side] < need(side) && space[OPPOSITE[side]] > space[side]) side = OPPOSITE[side]

  const vertical = side === 'top' || side === 'bottom'
  let left: number
  let top: number
  if (vertical) {
    top = side === 'bottom' ? trigger.top + trigger.height + gap : trigger.top - gap - pop.height
    left = trigger.left + trigger.width / 2 - pop.width / 2
    if (options.shift) left = Math.min(Math.max(left, margin), bounds.width - margin - pop.width)
  } else {
    left = side === 'right' ? trigger.left + trigger.width + gap : trigger.left - gap - pop.width
    top = trigger.top + trigger.height / 2 - pop.height / 2
    if (options.shift) top = Math.min(Math.max(top, margin), bounds.height - margin - pop.height)
  }
  const arrow = vertical
    ? Math.min(Math.max(trigger.left + trigger.width / 2 - left, ARROW_INSET), pop.width - ARROW_INSET)
    : Math.min(Math.max(trigger.top + trigger.height / 2 - top, ARROW_INSET), pop.height - ARROW_INSET)
  const originX = vertical ? arrow : side === 'right' ? 0 : pop.width
  const originY = vertical ? (side === 'bottom' ? 0 : pop.height) : arrow
  return { left, top, side, arrow, originX, originY }
}

export default function PopoverDemo({ config, variant, size }: DemoProps<PopoverConfig>) {
  const baseline = variant === 'baseline'
  const compact = size === 'card'
  const uid = useId()
  const popId = `${uid}-pop`
  const reduced = useReducedMotionAlternative()

  const rootRef = useRef<HTMLDivElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const shareRef = useRef<HTMLButtonElement>(null)
  const commentRef = useRef<HTMLButtonElement>(null)
  const firstRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const lastTrigger = useRef<Id>('share')

  const [openId, setOpenId] = useState<Id | null>(null)
  const [place, setPlace] = useState<Placement>({ left: 0, top: 0, side: 'bottom', arrow: 24, originX: 0, originY: 0 })
  const [access, setAccess] = useState<'restricted' | 'link'>('restricted')
  const [draft, setDraft] = useState('')
  const [comments, setComments] = useState(2)
  const [announce, setAnnounce] = useState('')
  const [kbd, setKbd] = useState(false)
  const [focusId, setFocusId] = useState<string | null>(null)

  const track = (id: string) => ({
    onFocus: () => setFocusId(id),
    onBlur: () => setFocusId((current) => (current === id ? null : current)),
  })
  const ring = (id: string) => (kbd && focusId === id ? RING : '')

  const triggerOf = (id: Id) => (id === 'share' ? shareRef.current : commentRef.current)

  const measure = () => {
    const root = rootRef.current
    const pop = popRef.current
    const trigger = openId ? triggerOf(openId) : null
    if (!root || !pop || !trigger) return null
    // Layout pixels throughout, like offsetWidth and the left/top it is written to (the stage may be shown scaled).
    const r = layoutBox(root, root)
    const box = layoutBox(trigger, root)
    const popSize = { width: pop.offsetWidth, height: pop.offsetHeight }
    if (baseline) {
      // Baseline: always below the trigger, left-aligned, no collision handling.
      return { left: box.left, top: box.top + box.height + config.gap, side: 'bottom' as const, arrow: 0, originX: 0, originY: 0 }
    }
    return computePopover(box, popSize, { width: r.width, height: r.height }, { side: config.placement, gap: config.gap, margin: config.margin, flip: config.flip, shift: config.shift })
  }

  // Measure after the popover content for `openId` is in the DOM, then place it and take the focus.
  useLayoutEffect(() => {
    if (!openId) return
    const next = measure()
    if (!next) return
    setPlace(next)
    if (!baseline) firstRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId])

  // An open popover follows a changed placement setting and a window that is resized.
  useLayoutEffect(() => {
    if (!openId) return
    const replace = () => {
      const next = measure()
      if (next) setPlace((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next))
    }
    replace()
    const root = rootRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(replace)
    observer.observe(root)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId, config.placement, config.gap, config.margin, config.flip, config.shift])

  const close = useCallback((returnFocus: boolean) => {
    setOpenId(null)
    if (returnFocus) triggerOf(lastTrigger.current)?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = (id: Id) => {
    lastTrigger.current = id
    setOpenId((current) => (current === id ? null : id))
  }

  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    setKbd(false)
    if (!openId || baseline) return
    const target = event.target as Node
    if (popRef.current?.contains(target) || shareRef.current?.contains(target) || commentRef.current?.contains(target)) return
    close(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    setKbd(true)
    if (baseline || !openId) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
    }
  }

  const onPopBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (baseline) return
    const next = event.relatedTarget as Node | null
    if (next && !popRef.current?.contains(next) && !shareRef.current?.contains(next) && !commentRef.current?.contains(next)) close(false)
  }

  const postComment = () => {
    if (draft.trim()) {
      setComments((n) => n + 1)
      setAnnounce(t('Comment posted'))
      setDraft('')
    }
    close(true)
  }

  const open = openId !== null
  const duration = reduced ? 100 : 160
  const width = compact ? 176 : 272
  const shift = place.side === 'top' ? 'translateY(4px)' : place.side === 'bottom' ? 'translateY(-4px)' : place.side === 'left' ? 'translateX(4px)' : 'translateX(-4px)'
  const buttonBase = 'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium outline-none transition-colors duration-150 ' + FOCUS_RING

  const arrowStyle = (() => {
    const half = 5
    if (place.side === 'bottom') return { top: -half, left: place.arrow - half }
    if (place.side === 'top') return { bottom: -half, left: place.arrow - half }
    if (place.side === 'right') return { left: -half, top: place.arrow - half }
    return { right: -half, top: place.arrow - half }
  })()
  const arrowBorder = { bottom: 'border-t border-l', top: 'border-b border-r', right: 'border-b border-l', left: 'border-t border-r' }[place.side]

  const shareContent = (
    <>
      <h3 id={`${uid}-share-title`} className={cn('font-semibold tracking-tight', compact ? 'text-[11.5px]' : 'text-[14px]')}>
        {t('Share document')}
      </h3>
      <p className={cn('text-muted-foreground', compact ? 'mt-0.5 text-[10px]' : 'mt-0.5 text-[12.5px]')}>
        {access === 'link' ? t('Anyone with the link can view.') : t('Only invited people can open it.')}
      </p>
      <fieldset className={cn('border-0 p-0', compact ? 'mt-2' : 'mt-3')}>
        <legend className="sr-only">{t('Link access')}</legend>
        {(
          [
            ['restricted', 'Restricted'],
            ['link', 'Anyone with the link'],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className={cn('flex items-center gap-2', compact ? 'h-6 text-[10.5px]' : 'h-8 text-[13px]')}>
            <input
              ref={access === value ? (firstRef as React.RefObject<HTMLInputElement>) : undefined}
              type="radio"
              name={`${uid}-access`}
              data-demo={`access-${value}`}
              checked={access === value}
              onChange={() => {
                setAccess(value)
                setAnnounce(value === 'link' ? t('Anyone with the link can view') : t('Access restricted to invited people'))
              }}
              {...track(`access-${value}`)}
              className={cn('size-4 accent-[var(--accent-blue)]', ring(`access-${value}`), FOCUS_RING)}
            />
            {t(label)}
          </label>
        ))}
      </fieldset>
      <div className={cn('flex justify-end', compact ? 'mt-2' : 'mt-3')}>
        <button
          type="button"
          data-demo="done"
          onClick={() => close(true)}
          {...track('done')}
          className={cn(buttonBase, 'bg-primary text-primary-foreground', compact ? 'h-6 px-2.5 text-[10.5px]' : 'h-8 px-3.5 text-[12.5px]', ring('done'))}
        >
          {t('Done')}
        </button>
      </div>
    </>
  )

  const commentContent = (
    <>
      <h3 id={`${uid}-comment-title`} className="text-[14px] font-semibold tracking-tight">
        {t('Add a comment')}
      </h3>
      <label htmlFor={`${uid}-comment`} className="sr-only">
        {t('Comment')}
      </label>
      <textarea
        ref={firstRef as React.RefObject<HTMLTextAreaElement>}
        id={`${uid}-comment`}
        data-demo="comment-text"
        rows={compact ? 2 : 3}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={t('Write a comment…')}
        {...track('comment-text')}
        className={cn('mt-2 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-[13px] outline-none placeholder:text-muted-foreground', ring('comment-text'), FOCUS_RING)}
      />
      <div className="mt-2.5 flex justify-end">
        <button
          type="button"
          data-demo="post"
          onClick={postComment}
          {...track('post')}
          className={cn(buttonBase, 'h-8 bg-primary px-3.5 text-[12.5px] text-primary-foreground', ring('post'))}
        >
          {t('Post comment')}
        </button>
      </div>
    </>
  )

  const labelledBy = openId === 'comment' ? `${uid}-comment-title` : `${uid}-share-title`

  return (
    <div
      ref={rootRef}
      data-demo="window"
      className="relative size-full overflow-hidden bg-card text-foreground"
      onPointerDown={onRootPointerDown}
      onKeyDownCapture={onKeyDown}
    >
      <div className="flex size-full flex-col">
        <div className={cn('flex shrink-0 items-center justify-between gap-3 border-b border-separator', compact ? 'h-10 px-3' : 'h-14 px-6')}>
          <div className="flex min-w-0 items-center gap-2">
            <FileTextIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
            <span className={cn('truncate font-semibold tracking-tight', compact ? 'text-[11.5px]' : 'text-[14px]')}>{t('Q4 Planning')}</span>
            {!compact ? <span className="hidden text-[12.5px] text-muted-foreground @md:inline">{t('Edited 2 min ago')}</span> : null}
          </div>
          <button
            ref={shareRef}
            type="button"
            data-demo="share"
            aria-expanded={openId === 'share'}
            aria-controls={popId}
            onClick={() => toggle('share')}
            {...track('share')}
            className={cn(buttonBase, 'shrink-0 border border-border bg-card', compact ? 'h-6 px-2 text-[10.5px]' : 'h-9 px-3.5 text-[13px]', openId === 'share' && 'bg-muted', ring('share'))}
          >
            <Share2Icon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
            {t('Share')}
          </button>
        </div>

        <div className={cn('min-h-0 flex-1', compact ? 'px-4 pt-3' : 'px-10 pt-7')}>
          <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[20px]')}>{t('Goals for the quarter')}</h2>
          <ul className={cn('list-disc text-muted-foreground', compact ? 'mt-1.5 space-y-1 pl-4 text-[10.5px] leading-snug' : 'mt-3 max-w-[460px] space-y-2 pl-5 text-[14px] leading-relaxed')}>
            <li>{t('Ship the redesigned onboarding flow by November 14.')}</li>
            <li>{t('Cut median support response time below four hours.')}</li>
            {!compact ? <li>{t('Move billing to usage-based plans for new customers.')}</li> : null}
          </ul>
        </div>

        <button
            ref={commentRef}
            type="button"
            data-demo="comment"
            aria-expanded={openId === 'comment'}
            aria-controls={popId}
            onClick={() => toggle('comment')}
            {...track('comment')}
            className={cn(buttonBase, 'absolute bg-primary text-primary-foreground shadow-md', compact ? 'right-3 bottom-3 h-6 gap-1 px-2.5 text-[10px]' : 'right-5 bottom-4 h-10 gap-2 px-4 text-[13px]', ring('comment'))}
          >
            <MessageSquarePlusIcon className={compact ? 'size-3' : 'size-4'} aria-hidden />
            {t('Comment')}
            <span className={cn('rounded-full bg-primary-foreground/20 px-1.5 tabular-nums', compact ? 'text-[9px]' : 'text-[11px]')}>{comments}</span>
          </button>
      </div>

      <div
        ref={popRef}
        id={popId}
        data-demo="popover"
        data-state={open ? 'open' : 'closed'}
        data-side={place.side}
        role={baseline ? undefined : 'dialog'}
        aria-labelledby={baseline ? undefined : labelledBy}
        tabIndex={baseline ? undefined : -1}
        onBlur={onPopBlur}
        className={cn('absolute z-20 rounded-xl bg-popover text-popover-foreground shadow-popover ring-1 ring-border outline-none', compact ? 'p-2.5' : 'p-4')}
        style={{
          width,
          left: place.left,
          top: place.top,
          transformOrigin: `${place.originX}px ${place.originY}px`,
          transform: open || reduced ? 'none' : `${shift} scale(0.96)`,
          opacity: open ? 1 : 0,
          visibility: open ? 'visible' : 'hidden',
          pointerEvents: open ? 'auto' : 'none',
          transition: `opacity ${duration}ms linear, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${open ? 0 : duration}ms`,
        }}
      >
        {config.arrow && !baseline ? <span aria-hidden="true" data-demo="arrow" className={cn('absolute size-2.5 rotate-45 bg-popover', arrowBorder, 'border-border')} style={arrowStyle} /> : null}
        {openId === 'comment' ? commentContent : shareContent}
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

const SHARE = '[data-demo="share"]'
const COMMENT = '[data-demo="comment"]'
const POPOVER = '[data-demo="popover"]'
const WHERE: Record<Side, string> = { top: 'above', bottom: 'below', left: 'to the left', right: 'to the right' }
const BESIDE: Record<Side, string> = { top: 'above the trigger', bottom: 'below the trigger', left: 'to the left of the trigger', right: 'to the right of the trigger' }
const EDGE: Record<Side, string> = { top: 'the top edge', bottom: 'the bottom edge', left: 'the left edge', right: 'the right edge' }

/*
 * Where each popover fits does not depend on the stage size: Share sits in the top right corner and Comment in the
 * bottom right corner (measured for every side, flip and shift from 482 × 416 to 1132 × 560 px). Without shifting, a
 * popover centred on either button runs past the window edge.
 */
const ROOM: Record<Id, Record<Side, boolean>> = {
  share: { top: false, bottom: true, left: true, right: false },
  comment: { top: true, bottom: false, left: true, right: false },
}

function outcome(id: Id, config: PopoverConfig) {
  const room = ROOM[id][config.placement]
  const side = room || !config.flip ? config.placement : OPPOSITE[config.placement]
  // With no room on its side and no flipping, the popover opens past the edge, out of reach.
  return { side, flipped: side !== config.placement, outOfView: !room && !config.flip }
}

export const script: ScriptFactory<PopoverConfig> = (b, { size, variant, config }) => {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.4, 0.7] }),
      ...b.click(SHARE, { moveDuration: 650 }),
      b.wait(500),
      ...b.click('[data-demo="access-link"]', { moveDuration: 550 }),
      b.wait(350),
      b.moveTo({ at: [0.25, 0.85] }, { duration: 550 }),
      ...b.click(),
      b.wait(1100),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Edge'),
      b.caption('A trigger near the edge, a popover that ignores it'),
      b.pointer('mouse', { at: [0.4, 0.6] }),
      ...b.click(SHARE, { moveDuration: 900 }),
      b.wait(500),
      b.notice('The popover always opens below and starts at the button, so the edge clips it', { hold: 2400 }),
      b.wait(900),
      ...b.click(SHARE, { moveDuration: 600 }),
      b.mark('Bottom'),
      b.caption('The same happens at the bottom of the window'),
      ...b.click(COMMENT, { moveDuration: 900 }),
      b.wait(500),
      b.notice('Half of the comment box is cut off below the window', { hold: 2200 }),
      b.wait(900),
      ...b.click(COMMENT, { moveDuration: 600 }),
      b.wait(600),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  const share = outcome('share', config)
  const comment = outcome('comment', config)
  const preferred = t(WHERE[config.placement])
  const opens = t(WHERE[share.side])
  const shareNotice = share.outOfView
    ? t('There is no room {preferred} and Flip is off, so the popover opens past the window edge', { preferred })
    : config.shift
      ? share.flipped
        ? config.arrow
          ? t('There is no room {preferred}, so it opens {opens} instead and shifts inward to stay inside the window; the arrow still points at the button', { preferred, opens })
          : t('There is no room {preferred}, so it opens {opens} instead and shifts inward to stay inside the window', { preferred, opens })
        : config.arrow
          ? t('It shifts inward to stay inside the window; the arrow still points at the button')
          : t('It shifts inward to stay inside the window')
      : share.flipped
        ? t('There is no room {preferred}, so it opens {opens} instead, but with Shift off it stays centred on the button and runs past the window edge', { preferred, opens })
        : t('With Shift off it stays centred on the button and runs past the window edge')
  return [
    b.mark('Anchor'),
    b.caption(config.arrow ? 'The popover opens next to its trigger with an arrow' : 'The popover opens next to its trigger'),
    b.pointer('mouse', { at: [0.4, 0.6] }),
    ...b.click(SHARE, { moveDuration: 900 }),
    b.wait(450),
    b.notice(shareNotice, share.outOfView ? { hold: 2600 } : { target: POPOVER, placement: 'auto', hold: 2400 }),
    ...(share.outOfView ? [b.wait(1200)] : [...b.click('[data-demo="access-link"]', { moveDuration: 700 }), b.wait(500)]),
    b.mark('Light dismiss'),
    b.caption('Clicking outside closes it without moving focus'),
    b.moveTo({ at: [0.3, 0.7] }, { duration: 700 }),
    ...b.click(),
    b.wait(700),
    b.mark(comment.flipped ? 'Flip' : 'Corner'),
    b.caption(
      comment.outOfView
        ? t('Flip is off: near {edge} it still opens {position}', { edge: t(EDGE[config.placement]), position: t(BESIDE[config.placement]) })
        : comment.flipped
          ? t('Near {edge} it flips {position}', { edge: t(EDGE[config.placement]), position: t(BESIDE[comment.side]) })
          : t('In the corner it opens {position}, its preferred side', { position: t(BESIDE[config.placement]) }),
    ),
    ...b.click(COMMENT, { moveDuration: 900 }),
    b.wait(450),
    ...(comment.outOfView
      ? [b.notice(t('There is no room {preferred}, so the comment box is out of view', { preferred }), { hold: 2400 }), b.wait(1200)]
      : [
          ...(comment.flipped ? [b.notice(t('There is no room {preferred}, so the popover flips {position}', { preferred, position: t(BESIDE[comment.side]) }), { hold: 2200 })] : []),
          b.type('[data-demo="comment-text"]', t('Looks good, shipping Friday.'), { perChar: 45 }),
        ]),
    b.mark('Escape'),
    b.caption('Escape closes it and returns focus to the trigger'),
    b.key('Escape'),
    b.notice('Focus is back on the Comment button', { target: COMMENT, placement: 'top', hold: 1700 }),
    b.wait(1400),
    b.hidePointer(),
    b.caption(null),
  ]
}
