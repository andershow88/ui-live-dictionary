import { useEffect, useRef, useState } from 'react'
import { DropdownMenu as Menu } from 'radix-ui'
import { useReducedMotion } from '@/hooks/use-appearance'
import { useT } from '@/i18n'
import { cn } from '@/lib/utils'
import { buttonVariants, type ButtonProps } from './button'
import { itemClass } from './menu'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

/*
 * Hold to confirm, for the deletes of the application (the pattern: /patterns/press-and-hold).
 *
 *   held to the end           the action runs, without a dialog
 *   a click, a tap, a key     `onAsk`: the confirmation dialog, as before. This is the way that needs no holding, for
 *                             the keyboard, for assistive technology and for anybody who cannot or will not hold
 *   let go in between         the pointer: nothing happens, and a note at the control says so
 *                             a key: it asks. Nobody is asked to time a key, and a key cannot slide off the control
 *
 * A hold is one press, held without a break for its whole time: what an earlier press had filled does not count. It
 * ends without doing anything when the pointer leaves the control or is cancelled, when the focus or the window is
 * lost, when the page or the control is hidden, when the control is switched off, when Escape is pressed and when
 * the press turns out to be the mouse's way to the system's menu (its other button, or Control and a click).
 */
export const HOLD = {
  /** How long a delete that cannot be taken back is held, in ms. */
  permanent: 1500,
  /** …and one that offers Undo right after. */
  undoable: 900,
  /** A press that ends within this time, in ms, was a click: it asks first. */
  click: 350,
  /** How long a full bar takes to drain after an early release, in ms. */
  rewind: 450,
  /** How long the bar stays full once the action has run, in ms. */
  done: 500,
  /** How far, in px, a finger may slide off the control before the hold is given up. */
  slop: 8,
  /** How long the note about an early release stays, in ms. */
  note: 2600,
} as const

/** The longest time one frame counts for, in ms: a page that hung does not finish a hold that may have been given up meanwhile. */
const FRAME = 100
/** For this long after a key was let go, in ms, a click without a pointer is that key's own (some browsers still send it). */
const KEY_CLICK = 200

type Phase = 'idle' | 'holding' | 'rewinding' | 'done'
/** What the end of a press meant: a click, a hold that was given up, or nothing (it was over already). */
type Release = 'click' | 'early' | null

/**
 * The progress of one hold: a bar that fills while the control is pressed and drains when it is let go. `begin` and
 * `end` are told when the press began and ended (the time of the event, not of its handling: a click on a page that
 * was busy for a moment is still a click).
 */
function useHold(duration: number, onConfirm: () => void, disabled = false) {
  const reduced = useReducedMotion()
  const fill = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  /** Whether the press has outlasted a click: from then on it is a hold, and is spoken of as one. */
  const [lasting, setLasting] = useState(false)
  const state = useRef({ phase: 'idle' as Phase, progress: 0, pressedAt: 0, last: 0, frame: 0, timer: 0, confirmed: false, lasting: false })
  const latest = useRef({ duration, onConfirm, reduced, disabled })
  useEffect(() => {
    latest.current = { duration, onConfirm, reduced, disabled }
  })
  const to = (next: Phase) => {
    state.current.phase = next
    setPhase(next)
  }
  // The bar is drawn without a render: the progress changes with every frame.
  const paint = () => {
    if (fill.current) fill.current.style.clipPath = `inset(0 ${((1 - state.current.progress) * 100).toFixed(2)}% 0 0)`
  }
  const empty = () => {
    state.current.progress = 0
    paint()
    to('idle')
  }
  useEffect(() => {
    const s = state.current
    // Shown again after it was hidden with its effects (its state stays, its frames and timers do not): whatever was
    // going on then is over, and the bar is empty. At a mount nothing is going on.
    if (s.phase !== 'idle') empty()
    return () => {
      cancelAnimationFrame(s.frame)
      window.clearTimeout(s.timer)
      // The frame that was given back is forgotten: still named here, it would keep every later one from being asked for.
      s.frame = 0
    }
    // Once, for the control's whole time on the page: `empty` only reaches for what stays the same all that time.
  }, [])
  const tick = (now: number) => {
    const s = state.current
    s.frame = 0
    const passed = Math.min(FRAME, Math.max(0, now - s.last))
    // Never back: the frame a press is handed out in can have begun before the press, and no time from before a
    // press counts for its hold.
    s.last = Math.max(s.last, now)
    if (s.phase === 'holding') {
      // A control that is switched off while it is held is not held any more.
      if (latest.current.disabled) return drain()
      // Evenly: how much is left can be seen.
      s.progress = Math.min(1, s.progress + passed / latest.current.duration)
      paint()
      if (!s.lasting && s.progress * latest.current.duration >= HOLD.click) {
        s.lasting = true
        setLasting(true)
      }
      if (s.progress >= 1) {
        s.confirmed = true
        to('done')
        // Asked for before the action runs: an action that throws must not leave the bar full, and the control out of
        // reach, for good.
        s.timer = window.setTimeout(empty, HOLD.done)
        latest.current.onConfirm()
        return
      }
    } else if (s.phase === 'rewinding') {
      s.progress = Math.max(0, s.progress - passed / HOLD.rewind)
      paint()
      if (s.progress <= 0) return to('idle')
    } else return
    s.frame = requestAnimationFrame(tick)
  }
  // Frames run only while the bar fills or drains.
  const run = () => {
    const s = state.current
    if (s.frame) return
    s.last = performance.now()
    s.frame = requestAnimationFrame(tick)
  }
  const drain = () => {
    // Reduced motion: the bar still fills (it says how long), but it does not run back.
    if (latest.current.reduced) return empty()
    to('rewinding')
    run()
  }

  return {
    fill,
    phase,
    /** Whether the press that is going on has outlasted a click. */
    lasting: phase === 'holding' && lasting,
    /** Whether a press is filling the bar at this moment. */
    holding: () => state.current.phase === 'holding',
    begin(at: number) {
      const s = state.current
      if (s.phase === 'holding' || s.phase === 'done') return
      // Every press starts from nothing: what is left of a bar that is still running back is not a head start.
      s.progress = 0
      paint()
      s.confirmed = false
      s.lasting = false
      setLasting(false)
      s.pressedAt = at
      s.last = performance.now()
      to('holding')
      run()
    },
    end(at: number): Release {
      const s = state.current
      if (s.phase !== 'holding') return null
      const quick = at - s.pressedAt < HOLD.click
      drain()
      return quick ? 'click' : 'early'
    },
    cancel() {
      if (state.current.phase === 'holding') drain()
    },
    /** Whether the press that is ending has run the action already. Asked once. */
    takeConfirmed(): boolean {
      const { confirmed } = state.current
      state.current.confirmed = false
      return confirmed
    },
  }
}

/**
 * What ends a hold from outside the control, wherever the focus is: the window is left (no release may ever arrive),
 * the page is hidden, or the person presses Escape. That Escape ends the hold and nothing else: the dialog or the menu
 * the control stands in stays open. A key that the script of a demonstration presses is not the person's.
 */
function useAbort(active: boolean, abort: () => void) {
  const latest = useRef(abort)
  useEffect(() => {
    latest.current = abort
  })
  useEffect(() => {
    if (!active) return
    const leave = () => latest.current()
    const hide = () => {
      if (document.hidden) latest.current()
    }
    const key = (event: KeyboardEvent) => {
      if (!endsHold(event)) return
      event.stopPropagation()
      latest.current()
    }
    window.addEventListener('blur', leave)
    document.addEventListener('visibilitychange', hide)
    // On the window, while the event goes down: before any layer of the shell hears it.
    window.addEventListener('keydown', key, true)
    return () => {
      window.removeEventListener('blur', leave)
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('keydown', key, true)
    }
  }, [active])
}

/** Whether a key ends the hold that is going on: Escape, pressed by the person. */
export function endsHold(event: Pick<KeyboardEvent, 'key' | 'isTrusted'>): boolean {
  return event.isTrusted && event.key === 'Escape'
}

/** When the person did what an event reports: the browser's own time of it, which a busy page does not shift. */
const timeOf = (event: { nativeEvent: Event }): number => event.nativeEvent.timeStamp

/** Whether a pointer has left a control: further off its box than a finger slides by accident. */
function offControl(event: { clientX: number; clientY: number }, box: DOMRect): boolean {
  return event.clientX < box.left - HOLD.slop || event.clientX > box.right + HOLD.slop || event.clientY < box.top - HOLD.slop || event.clientY > box.bottom + HOLD.slop
}

/**
 * The note that a hold was given up. It stands at the control, where the eyes are, and never over it: whoever let go
 * too early wants to press again.
 */
function useEarlyNote() {
  const [shown, setShown] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return {
    shown,
    show() {
      setShown(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setShown(false), HOLD.note)
    },
    hide() {
      window.clearTimeout(timer.current)
      setShown(false)
    },
  }
}

function EarlyNote() {
  const t = useT()
  return (
    <span>
      <span className="block font-medium">{t('Released early: nothing has changed')}</span>
      <span className="block">{t('Hold until the bar is full, or click briefly to be asked first.')}</span>
    </span>
  )
}

const FILL = 'pointer-events-none absolute inset-0 bg-error text-error-foreground [&_svg]:text-error-foreground!'

export interface HoldButtonProps extends Omit<ButtonProps, 'onClick' | 'asChild'> {
  /** How long it is held: `HOLD.permanent`, or `HOLD.undoable` where an Undo follows. */
  duration?: number
  /** Held to the end. */
  onConfirm: () => void
  /** Pressed without holding: asks first (the confirmation dialog). */
  onAsk: () => void
  /** The name of the action, for a button that shows only an icon. */
  tip?: string
  /** What holding does, for the tooltip. Default: "Hold to delete at once. A click asks first." */
  hint?: string
}

/** A button that runs its action when it is held, and asks first when it is only clicked. */
export function HoldButton({ duration = HOLD.permanent, onConfirm, onAsk, tip, hint, variant = 'default', size = 'default', className, children, disabled, ...props }: HoldButtonProps) {
  const t = useT()
  const hold = useHold(duration, onConfirm, disabled)
  const note = useEarlyNote()
  /** Whether the tooltip would be open by itself: the pointer rests on the button, or the keyboard has reached it. */
  const [pointedAt, setPointedAt] = useState(false)
  const open = note.shown || pointedAt
  /**
   * What the bubble says: the note, or the hint. A bubble that is on its way out goes on saying what it said (`said`,
   * kept from the last time it was open): the note does not turn into the hint while it fades.
   */
  const [said, setSaid] = useState<'note' | 'hint'>('hint')
  const says = open ? (note.shown ? 'note' : 'hint') : said
  if (says !== said) setSaid(says)
  /** The press that is going on (and whether its pointer is a mouse), and when a key was let go last. */
  const press = useRef({ by: null as 'pointer' | 'key' | null, pointer: -1, mouse: false, key: '', box: null as DOMRect | null, keyUp: -1000 })

  const started = (by: 'pointer' | 'key', at: number) => {
    press.current.by = by
    note.hide()
    hold.begin(at)
  }
  const released = (at: number) => {
    const { by } = press.current
    press.current.by = null
    const result = hold.end(at)
    // A key that is let go before the end asks, however long it was held: nobody has to time a key.
    if (result === 'click' || (result === 'early' && by === 'key')) onAsk()
    else if (result === 'early') note.show()
  }
  const givenUp = () => {
    press.current.by = null
    hold.cancel()
  }
  useAbort(hold.phase === 'holding', givenUp)

  return (
    <>
      <Tooltip open={open} onOpenChange={setPointedAt}>
        <TooltipTrigger asChild>
          <button
            type="button"
            {...props}
            disabled={disabled}
            data-slot="button"
            data-hold={hold.phase}
            // A finger that rests on it must not scroll the page away under the hold, select text or call up a menu.
            className={cn(buttonVariants({ variant, size }), 'relative touch-none overflow-hidden [-webkit-touch-callout:none]', className)}
            onPointerDown={(event) => {
              // Not every browser keeps a pointer away from a button that is switched off. One press at a time: a
              // second finger, or a pointer while a key is held, changes nothing.
              if (event.button !== 0 || disabled || hold.holding()) return
              press.current.pointer = event.pointerId
              press.current.mouse = event.pointerType === 'mouse'
              press.current.box = event.currentTarget.getBoundingClientRect()
              started('pointer', timeOf(event))
            }}
            onPointerMove={(event) => {
              const { by, pointer, box } = press.current
              if (by !== 'pointer' || event.pointerId !== pointer || !box) return
              // A finger keeps the control as its target wherever it goes: it has left when it is off the control.
              if (offControl(event, box)) givenUp()
            }}
            onPointerUp={(event) => {
              if (press.current.by === 'pointer' && event.pointerId === press.current.pointer) released(timeOf(event))
            }}
            onPointerLeave={(event) => {
              if (press.current.by === 'pointer' && event.pointerId === press.current.pointer) givenUp()
            }}
            onPointerCancel={(event) => {
              if (press.current.by === 'pointer' && event.pointerId === press.current.pointer) givenUp()
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              // The button's own click would come at once (Enter) and again with every repeat of the key.
              event.preventDefault()
              // The hold itself is asked whether a press is going on, not what is remembered of one: a press whose end
              // never arrived (the button was switched off under it) must not keep the keyboard out afterwards.
              if (event.repeat || disabled || hold.holding()) return
              press.current.key = event.key
              started('key', timeOf(event))
            }}
            onKeyUp={(event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              // The click some browsers still send for a key that is let go is that key's, whatever became of its press.
              event.preventDefault()
              press.current.keyUp = performance.now()
              if (press.current.by === 'key' && event.key === press.current.key) released(timeOf(event))
            }}
            onBlur={() => {
              if (press.current.by) givenUp()
            }}
            onClick={(event) => {
              // The click of a mouse, a finger or a pen belongs to a press that was dealt with when it ended, and so does
              // one a browser still sends for the key that was just let go.
              if (disabled || event.detail > 0 || performance.now() - press.current.keyUp < KEY_CLICK) return
              // A click that nothing was pressed for: assistive technology. It is asked first, and a press that
              // happens to be going on is over: nothing runs behind the question.
              givenUp()
              onAsk()
            }}
            onContextMenu={(event) => {
              // A mouse brings the system's menu up on purpose: with its other button, or with Control and a click on
              // a Mac. Such a press was never a hold: it is given up, and the menu is the person's. A finger or a pen
              // brings it up by resting on the control, which is what a hold asks for: there it is kept away.
              if (press.current.by === 'pointer' && press.current.mouse) return givenUp()
              if (press.current.by || hold.phase !== 'idle') event.preventDefault()
            }}
          >
            {children}
            {/* The same label once more, in the colours of the bar: whatever the bar covers stays readable. */}
            <span ref={hold.fill} aria-hidden data-find-ignore="" data-hold-fill="" className={cn(FILL, 'inline-flex items-center justify-center', size === 'xs' || size === 'sm' ? 'gap-1' : 'gap-1.5')} style={{ clipPath: 'inset(0 100% 0 0)' }}>
              {children}
            </span>
          </button>
        </TooltipTrigger>
        {/* The note is a bubble of its own and never takes the hint's place inside the same one. A bubble whose text
            grows stays where it stood until the next frame moves it: over the button, and a press that came then was
            the bubble's. A new bubble is never shown at a place that was worked out for other words: the library
            keeps it out of the way until its own place is worked out. */}
        <TooltipContent key={says}>
          {says === 'note' ? (
            <EarlyNote />
          ) : (
            <span>
              {/* Two lines are told apart by their weight: text is never dimmed (DESIGN_SYSTEM.md, Accessibility adjustments). */}
              {tip ? <span className="block font-medium">{tip}</span> : null}
              <span className={tip ? 'block' : undefined}>{hint ?? t('Hold to delete at once. A click asks first.')}</span>
            </span>
          )}
        </TooltipContent>
      </Tooltip>
      <span role="status" className="sr-only">
        {/* Said of a hold only: a press that is over before it outlasts a click was a click, and is not announced. */}
        {hold.lasting ? t('Keep holding…') : note.shown ? t('Released early: nothing has changed') : ''}
      </span>
    </>
  )
}

/**
 * The same for an entry of a menu: held with the pointer, it runs its action; chosen in any other way (a click, the
 * keyboard), it asks first.
 */
export function HoldMenuItem({
  duration = HOLD.permanent,
  onConfirm,
  onAsk,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Menu.Item>, 'onSelect'> & { duration?: number; onConfirm: () => void; onAsk: () => void }) {
  const item = useRef<HTMLDivElement>(null)
  // Held to the end, the entry is chosen as any entry is: that is what closes the menu. `onSelect` then runs the action.
  const hold = useHold(duration, () => item.current?.click(), !!props.disabled)
  const note = useEarlyNote()
  /**
   * The press of the pointer that is going on (and whether that pointer is a mouse); what the end of the last one
   * meant, once it is over (`undefined` until then, and when nothing was pressed); and what kind of click came last.
   */
  const press = useRef({ on: false, pointer: -1, mouse: false, box: null as DOMRect | null, ended: undefined as Release | undefined, click: 0 })
  /** The press that is going on is over, and it was no choice: the click it may still end with chooses nothing. */
  const givenUp = () => {
    if (!press.current.on) return
    press.current.on = false
    press.current.ended = null
    hold.cancel()
  }
  useAbort(hold.phase === 'holding', givenUp)
  return (
    <Tooltip open={note.shown}>
      <TooltipTrigger asChild>
        <Menu.Item
          {...props}
          ref={item}
          data-hold={hold.phase}
          className={cn(itemClass, 'touch-none overflow-hidden text-error-text [-webkit-touch-callout:none] [&_svg]:text-error-text', className)}
          onPointerDown={(event) => {
            if (event.button !== 0 || props.disabled || hold.holding()) return
            press.current = { on: true, pointer: event.pointerId, mouse: event.pointerType === 'mouse', box: event.currentTarget.getBoundingClientRect(), ended: undefined, click: 0 }
            note.hide()
            hold.begin(timeOf(event))
          }}
          onPointerMove={(event) => {
            const { on, pointer, box } = press.current
            // A finger keeps the entry as its target wherever it goes, and never "leaves" it: it has left when it is off it.
            if (on && event.pointerId === pointer && box && offControl(event, box)) givenUp()
          }}
          onPointerUp={(event) => {
            const now = press.current
            if (!now.on || event.pointerId !== now.pointer) return
            // The press is over when the pointer comes up, whether a click follows it (a mouse, a tap) or not (a finger
            // that rested for a while). What its end meant is kept for that click: a click, a hold that was let go
            // too early, or nothing, because the hold was over before it (it has run the action, or the entry was
            // switched off under it).
            now.on = false
            now.ended = hold.end(timeOf(event))
            if (now.ended === 'early') note.show()
          }}
          // A finger "leaves" the entry when it comes up. Its press is over by then, and there is nothing to give up.
          onPointerLeave={(event) => {
            if (event.pointerId === press.current.pointer) givenUp()
          }}
          onPointerCancel={(event) => {
            if (event.pointerId === press.current.pointer) givenUp()
          }}
          onContextMenu={(event) => {
            // As for the button: a mouse gets the system's menu and gives the hold up, a finger that rests gets neither.
            if (press.current.on && press.current.mouse) return givenUp()
            if (press.current.on || hold.phase !== 'idle') event.preventDefault()
          }}
          onClick={(event) => {
            // More than 0 for the click of a pointer, 0 for a key, a script and assistive technology.
            press.current.click = event.detail
          }}
          onSelect={(event) => {
            // Held to the end: the action runs, and the menu closes.
            if (hold.takeConfirmed()) return onConfirm()
            // The click of a press that was no choice. It was let go too early (the note says so); it was given up (the
            // pointer had left the entry and came back, Escape had ended the hold); or the hold was over before the
            // pointer came up (it has run the action already: the entry is still there while its menu fades out, and
            // the click of the finger that comes up must not ask about what is deleted). The menu stays as it is.
            if (press.current.click > 0 && (press.current.ended === 'early' || press.current.ended === null)) return event.preventDefault()
            // Chosen: by a click or a tap, or in another way (a key, assistive technology). It asks, and a press that
            // happens to be going on is over, as is the click it will end with: nothing runs behind the question.
            givenUp()
            onAsk()
          }}
        >
          {children}
          <span ref={hold.fill} aria-hidden data-find-ignore="" data-hold-fill="" className={cn(FILL, 'flex items-center gap-2 rounded-md px-2')} style={{ clipPath: 'inset(0 100% 0 0)' }}>
            {children}
          </span>
        </Menu.Item>
      </TooltipTrigger>
      <TooltipContent side="left">
        <EarlyNote />
      </TooltipContent>
    </Tooltip>
  )
}
