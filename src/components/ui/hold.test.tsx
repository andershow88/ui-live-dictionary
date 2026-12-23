import { Activity, StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/menu'
import { TooltipProvider } from '@/components/ui/tooltip'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { endsHold, HOLD, HoldButton, HoldMenuItem } from './hold'

/*
 * The button of a delete: held to the end it deletes, clicked it asks, let go in between it does nothing. The clock is
 * the test's: frames and timers run only when it says so.
 */
const confirm = vi.fn()
const ask = vi.fn()

const BOX = { left: 100, right: 200, top: 100, bottom: 130, width: 100, height: 30, x: 100, y: 100, toJSON: () => ({}) }

function Subject(props: Partial<React.ComponentProps<typeof HoldButton>>) {
  return (
    <TooltipProvider>
      <HoldButton onConfirm={confirm} onAsk={ask} {...props}>
        Delete everything
      </HoldButton>
    </TooltipProvider>
  )
}
function setup(props: Partial<React.ComponentProps<typeof HoldButton>> = {}) {
  const view = render(<Subject {...props} />)
  const button = screen.getByRole('button', { name: 'Delete everything' })
  // Where the button is on the screen: jsdom lays nothing out.
  button.getBoundingClientRect = () => BOX
  return Object.assign(button, { again: (next: Partial<React.ComponentProps<typeof HoldButton>>) => view.rerender(<Subject {...next} />) })
}
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
/** An event with the time of the test's clock: in a browser an event and a frame are timed by the same clock. */
const timed = <E extends Event>(event: E): E => Object.defineProperty(event, 'timeStamp', { value: performance.now() })
const POINTER = { pointerId: 1, button: 0, clientX: 150, clientY: 115 }
const down = (target: HTMLElement, init: PointerEventInit = {}) => fireEvent(target, timed(createEvent.pointerDown(target, { ...POINTER, ...init })))
const up = (target: HTMLElement, init: PointerEventInit = {}) => fireEvent(target, timed(createEvent.pointerUp(target, { ...POINTER, ...init })))
const keyDown = (target: HTMLElement, init: KeyboardEventInit) => fireEvent(target, timed(createEvent.keyDown(target, init)))
const keyUp = (target: HTMLElement, init: KeyboardEventInit) => fireEvent(target, timed(createEvent.keyUp(target, init)))
const filled = (target: HTMLElement) => 100 - Number(/inset\(0(?:px)? ([\d.]+)%/.exec(target.querySelector<HTMLElement>('[data-hold-fill]')!.style.clipPath)![1])
const note = () => screen.queryAllByText('Released early: nothing has changed').length > 0
const calls = () => [confirm.mock.calls.length, ask.mock.calls.length]

/** The frames by hand: one runs only when the test calls it, with the time the test names (a browser says it itself). */
function byHand() {
  const frames: FrameRequestCallback[] = []
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame))
  return { frames, frame: (at: number) => act(() => void frames.shift()!(at)) }
}
/** An event that carries a time of its own, as one does that a busy page hears late. */
const stamped = <E extends Event>(event: E, at: number): E => Object.defineProperty(event, 'timeStamp', { value: at })
const pressedAt = (target: HTMLElement, at: number, init: PointerEventInit = {}) => fireEvent(target, stamped(createEvent.pointerDown(target, { ...POINTER, ...init }), at))
const releasedAt = (target: HTMLElement, at: number, init: PointerEventInit = {}) => fireEvent(target, stamped(createEvent.pointerUp(target, { ...POINTER, ...init }), at))
const status = () => screen.getByRole('status')
/**
 * In a browser a bubble goes with a movement, and stays in the page until that has ended. Nothing moves here, so the
 * library is told what a browser would tell it: a bubble that closes has another movement than one that is open. From
 * then on a bubble that has closed stays until `gone` is called for it.
 */
function closingBubblesStay() {
  const computed = window.getComputedStyle.bind(window)
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
    const style = computed(element, pseudo)
    if (element.getAttribute('role') !== 'tooltip') return style
    return new Proxy(style, {
      get(target, name) {
        if (name === 'animationName') return element.getAttribute('data-state') === 'closed' ? 'out' : 'in'
        const value: unknown = Reflect.get(target, name)
        return typeof value === 'function' ? value.bind(target) : value
      },
    })
  })
  // The event is made by hand: this document has no event of an animation that could carry the name.
  return { gone: (bubble: HTMLElement) => fireEvent(bubble, Object.assign(new Event('animationend', { bubbles: true }), { animationName: 'out' })) }
}

beforeEach(() => {
  vi.useFakeTimers()
  confirm.mockClear()
  ask.mockClear()
  useSettings.setState({ ...DEFAULT_SETTINGS, reducedMotion: 'allow' })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('a delete that is held', () => {
  it('runs when the hold is complete, once, without asking, and not a moment earlier', () => {
    const button = setup()
    down(button)
    pass(HOLD.permanent - 100)
    expect(button).toHaveAttribute('data-hold', 'holding')
    expect(filled(button)).toBeGreaterThan(85)
    expect(confirm).not.toHaveBeenCalled()
    pass(150)
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(button).toHaveAttribute('data-hold', 'done')
    // Still pressed, then let go: the end of this press asks for nothing more and says nothing.
    pass(400)
    up(button)
    fireEvent.click(button, { detail: 1 })
    expect(note()).toBe(false)
    pass(HOLD.done)
    expect(calls()).toEqual([1, 0])
    expect(button).toHaveAttribute('data-hold', 'idle')
    expect(filled(button)).toBe(0)
  })

  it('fills evenly, so that it can be seen how much is left', () => {
    const button = setup()
    down(button)
    pass(HOLD.permanent / 2)
    expect(filled(button)).toBeGreaterThan(46)
    expect(filled(button)).toBeLessThan(54)
  })

  it('takes less long where the delete can be taken back', () => {
    const button = setup({ duration: HOLD.undoable })
    down(button)
    pass(HOLD.undoable + 40)
    expect(confirm).toHaveBeenCalledTimes(1)
  })

  it('works with a key that is held, and hears a repeating key only once', () => {
    for (const key of ['Enter', ' ']) {
      confirm.mockClear()
      const button = setup()
      const first = keyDown(button, { key })
      // The button's own click, which Enter would bring at once and again with every repeat, is kept away.
      expect(first).toBe(false)
      for (let held = 0; held < HOLD.permanent + 60; held += 30) {
        pass(30)
        keyDown(button, { key, repeat: true })
      }
      expect(confirm).toHaveBeenCalledTimes(1)
      keyUp(button, { key })
      fireEvent.click(button, { detail: 0 })
      expect(ask).not.toHaveBeenCalled()
      cleanup()
    }
  })

  it('runs what it was given last: the action may have changed while it was held', () => {
    const button = setup()
    const later = vi.fn()
    down(button)
    pass(600)
    button.again({ onConfirm: later })
    pass(HOLD.permanent)
    expect([confirm.mock.calls.length, later.mock.calls.length]).toEqual([0, 1])
  })

  it('is one press at a time: a press while the bar is full starts nothing new', () => {
    const button = setup()
    down(button)
    pass(HOLD.permanent + 40)
    up(button)
    // The bar still shows that it is done.
    expect(button).toHaveAttribute('data-hold', 'done')
    down(button)
    pass(HOLD.done + HOLD.permanent * 2)
    up(button)
    expect(calls()).toEqual([1, 0])
    expect(button).toHaveAttribute('data-hold', 'idle')
  })

  it('does not finish for a page that hung: one late frame counts for a tenth of a second', () => {
    const frames: FrameRequestCallback[] = []
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => frames.push(frame))
    const button = setup()
    down(button)
    const began = performance.now()
    // Two seconds without a frame. The person may have let go long ago: the page has not heard of it yet.
    act(() => frames.shift()!(began + 2000))
    expect(confirm).not.toHaveBeenCalled()
    expect(filled(button)).toBeLessThan(8)
    expect(filled(button)).toBeGreaterThan(5)
  })
})

describe('a delete that is only pressed', () => {
  it('asks first: a click, a tap, a key', () => {
    const button = setup()
    down(button)
    pass(80)
    up(button)
    fireEvent.click(button, { detail: 1 })
    expect(ask).toHaveBeenCalledTimes(1)
    for (const key of ['Enter', ' ']) {
      keyDown(button, { key })
      pass(60)
      keyUp(button, { key })
      // A browser may still send the click of the key: it belongs to the press that has just asked.
      fireEvent.click(button, { detail: 0 })
    }
    expect(ask).toHaveBeenCalledTimes(3)
    expect(confirm).not.toHaveBeenCalled()
    expect(note()).toBe(false)
  })

  it('is a click up to a third of a second, by the time of the press and not of its handling', () => {
    const button = setup()
    down(button)
    pass(HOLD.click - 10)
    up(button)
    expect(calls()).toEqual([0, 1])
    pass(HOLD.rewind)
    down(button)
    pass(HOLD.click + 10)
    up(button)
    expect(calls()).toEqual([0, 1])
    expect(note()).toBe(true)
    pass(HOLD.note)
    // A page that was busy hears of the release late. What counts is when the finger came up.
    const press = createEvent.pointerDown(button, POINTER)
    const release = createEvent.pointerUp(button, POINTER)
    Object.defineProperty(press, 'timeStamp', { value: performance.now() })
    Object.defineProperty(release, 'timeStamp', { value: performance.now() + 120 })
    fireEvent(button, press)
    pass(900)
    fireEvent(button, release)
    expect(calls()).toEqual([0, 2])
    expect(note()).toBe(false)
  })

  it('asks when it is clicked without any press: assistive technology', () => {
    const button = setup()
    pass(1000)
    fireEvent.click(button, { detail: 0 })
    expect(ask).toHaveBeenCalledTimes(1)
    expect(confirm).not.toHaveBeenCalled()
  })

  it('asks for a key that is let go at any time before the end: nobody has to time a key', () => {
    for (const [key, after] of [
      ['Enter', HOLD.click + 50],
      [' ', 700],
      ['Enter', HOLD.permanent - 60],
    ] as const) {
      ask.mockClear()
      const button = setup()
      keyDown(button, { key })
      pass(after)
      keyUp(button, { key })
      fireEvent.click(button, { detail: 0 })
      expect(calls()).toEqual([0, 1])
      // Nothing was "released early": the dialog is the answer.
      expect(note()).toBe(false)
      pass(HOLD.permanent * 2)
      expect(calls()).toEqual([0, 1])
      cleanup()
    }
  })

  it('takes the click that follows a key for that key, whatever became of its press', () => {
    const button = setup()
    // Space is held, the pointer leaves nothing to it, the focus goes: the hold is given up. Then the key comes up.
    keyDown(button, { key: ' ' })
    pass(500)
    fireEvent.blur(button)
    const end = keyUp(button, { key: ' ' })
    expect(end).toBe(false)
    fireEvent.click(button, { detail: 0 })
    expect(calls()).toEqual([0, 0])
    // Long after, a click without a press is assistive technology again.
    pass(1000)
    fireEvent.click(button, { detail: 0 })
    expect(calls()).toEqual([0, 1])
  })
})

describe('a hold that is given up', () => {
  it('does nothing, says so at the button, and the bar runs back', () => {
    const button = setup()
    down(button)
    pass(700)
    const reached = filled(button)
    up(button)
    fireEvent.click(button, { detail: 1 })
    expect(calls()).toEqual([0, 0])
    expect(note()).toBe(true)
    expect(screen.getByRole('status')).toHaveTextContent('Released early: nothing has changed')
    expect(button).toHaveAttribute('data-hold', 'rewinding')
    pass(100)
    expect(filled(button)).toBeLessThan(reached)
    expect(filled(button)).toBeGreaterThan(0)
    pass(HOLD.rewind)
    expect(filled(button)).toBe(0)
    expect(button).toHaveAttribute('data-hold', 'idle')
    // The note goes by itself, and at once with the next press.
    pass(HOLD.note)
    expect(note()).toBe(false)
  })

  it('starts from nothing when it is pressed again: what an earlier press had filled is no head start', () => {
    const button = setup()
    down(button)
    pass(HOLD.permanent - 150)
    up(button)
    pass(30)
    expect(filled(button)).toBeGreaterThan(70)
    down(button)
    expect(note()).toBe(false)
    expect(filled(button)).toBe(0)
    // Long enough for what was left of the bar, and far from long enough for a hold: it is a click, and asks.
    pass(280)
    expect(confirm).not.toHaveBeenCalled()
    up(button)
    expect(calls()).toEqual([0, 1])
    // A hold takes its whole time, every time.
    pass(HOLD.rewind)
    down(button)
    pass(HOLD.permanent - 100)
    expect(confirm).not.toHaveBeenCalled()
    pass(150)
    expect(calls()).toEqual([1, 1])
  })

  it('ends when the pointer leaves, is cancelled or slides off, when the focus or the window goes, and never asks then', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
    const ways: Array<(button: HTMLElement) => void> = [
      (button) => fireEvent.pointerLeave(button, { pointerId: 1 }),
      (button) => fireEvent.pointerCancel(button, { pointerId: 1 }),
      // A finger keeps the button as its target: it has left when it is off it.
      (button) => fireEvent.pointerMove(button, { pointerId: 1, clientX: 150, clientY: 160 }),
      (button) => fireEvent.blur(button),
      // The window is left with the button still down: its release may never arrive.
      () => fireEvent.blur(window),
      () => {
        hidden.mockReturnValue(true)
        fireEvent(document, new Event('visibilitychange'))
        hidden.mockReturnValue(false)
      },
    ]
    for (const leave of ways) {
      const button = setup()
      down(button)
      pass(600)
      leave(button)
      expect(button).toHaveAttribute('data-hold', 'rewinding')
      up(button)
      pass(HOLD.permanent * 2)
      expect([...calls(), note()]).toEqual([0, 0, false])
      cleanup()
    }
    // Within the button, and a little beyond its edge, a finger may move; and a page that only becomes visible ends nothing.
    const button = setup()
    down(button)
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 204, clientY: 126 })
    fireEvent(document, new Event('visibilitychange'))
    pass(HOLD.permanent + 40)
    expect(confirm).toHaveBeenCalledTimes(1)
  })

  it('ends with Escape, which then does nothing else; a key that a demonstration presses is not the person’s', () => {
    expect(endsHold({ key: 'Escape', isTrusted: true })).toBe(true)
    expect(endsHold({ key: 'Escape', isTrusted: false })).toBe(false)
    expect(endsHold({ key: 'Enter', isTrusted: true })).toBe(false)
    const heard = vi.spyOn(window, 'addEventListener')
    const button = setup()
    keyDown(button, { key: 'Enter' })
    pass(500)
    // What listens on the window while the key goes down, before any dialog or menu hears it.
    const listener = heard.mock.calls.find(([type, , capture]) => type === 'keydown' && capture === true)?.[1] as (event: unknown) => void
    expect(listener).toBeTypeOf('function')
    // The script of a demonstration presses Escape: the hold goes on.
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(button).toHaveAttribute('data-hold', 'holding')
    const stopPropagation = vi.fn()
    act(() => listener({ key: 'Escape', isTrusted: true, stopPropagation }))
    expect(stopPropagation).toHaveBeenCalledTimes(1)
    expect(button).toHaveAttribute('data-hold', 'rewinding')
    keyUp(button, { key: 'Enter' })
    fireEvent.click(button, { detail: 0 })
    pass(HOLD.permanent * 2)
    expect([...calls(), note()]).toEqual([0, 0, false])
    // Nothing listens once the hold is over.
    const dropped = vi.spyOn(window, 'removeEventListener')
    down(button)
    pass(100)
    up(button)
    expect(dropped.mock.calls.some(([type, , capture]) => type === 'keydown' && capture === true)).toBe(true)
  })

  it('ends when the button is switched off under it, and leaves the keyboard working afterwards', () => {
    const button = setup()
    down(button)
    pass(600)
    button.again({ disabled: true })
    pass(HOLD.permanent * 2)
    expect(calls()).toEqual([0, 0])
    expect(button).toHaveAttribute('data-hold', 'idle')
    // The release of that press never arrives at a button that is switched off. Switched on again, a key still works.
    button.again({ disabled: false })
    keyDown(button, { key: 'Enter' })
    pass(60)
    keyUp(button, { key: 'Enter' })
    expect(calls()).toEqual([0, 1])
  })

  it('never starts for the other mouse button, another key or a button that is switched off, and belongs to the pointer that began it', () => {
    const button = setup()
    down(button, { button: 2 })
    keyDown(button, { key: 'a' })
    pass(HOLD.permanent * 2)
    expect(button).toHaveAttribute('data-hold', 'idle')
    // A second finger neither takes the hold over nor ends it, wherever it goes.
    down(button)
    pass(300)
    down(button, { pointerId: 7 })
    fireEvent.pointerMove(button, { pointerId: 7, clientX: 600, clientY: 600 })
    up(button, { pointerId: 7 })
    fireEvent.pointerLeave(button, { pointerId: 7 })
    expect(button).toHaveAttribute('data-hold', 'holding')
    // Nor does another key while one is held: Space is down, Enter comes and goes.
    pass(HOLD.permanent)
    expect(confirm).toHaveBeenCalledTimes(1)
    cleanup()
    confirm.mockClear()
    const keyed = setup()
    keyDown(keyed, { key: ' ' })
    pass(400)
    keyDown(keyed, { key: 'Enter' })
    keyUp(keyed, { key: 'Enter' })
    expect(keyed).toHaveAttribute('data-hold', 'holding')
    pass(HOLD.permanent)
    expect(calls()).toEqual([1, 0])
    cleanup()
    confirm.mockClear()
    const off = setup({ disabled: true })
    down(off)
    keyDown(off, { key: 'Enter' })
    pass(HOLD.permanent * 2)
    keyUp(off, { key: 'Enter' })
    fireEvent.click(off, { detail: 0 })
    expect(calls()).toEqual([0, 0])
  })

  it('keeps the menu of the system away while it is held, and only then', () => {
    const button = setup()
    expect(fireEvent.contextMenu(button)).toBe(true)
    down(button)
    pass(600)
    // A finger that rests on a control calls up that menu on some systems.
    expect(fireEvent.contextMenu(button)).toBe(false)
    up(button)
    pass(HOLD.rewind + HOLD.note)
    expect(fireEvent.contextMenu(button)).toBe(true)
  })

  it('gives way to a mouse that asks for the menu of the system: that press is no hold, and nothing follows it', () => {
    const button = setup()
    // Control and a click on a Mac, or the other button while this one holds: the menu comes, and the hold is over.
    down(button, { pointerType: 'mouse' })
    pass(20)
    expect(fireEvent.contextMenu(button)).toBe(true)
    expect(button).toHaveAttribute('data-hold', 'rewinding')
    pass(HOLD.permanent * 2)
    up(button, { pointerType: 'mouse' })
    fireEvent.click(button, { detail: 1 })
    expect([...calls(), note()]).toEqual([0, 0, false])
    // The mouse that only presses holds as ever.
    down(button, { pointerType: 'mouse' })
    pass(HOLD.permanent + 40)
    expect(calls()).toEqual([1, 0])
    up(button, { pointerType: 'mouse' })
    pass(HOLD.done)
    // A key that is held after that is not the mouse: the menu the keyboard may ask for is kept away, and the hold goes on.
    keyDown(button, { key: ' ' })
    pass(600)
    expect(fireEvent.contextMenu(button)).toBe(false)
    expect(button).toHaveAttribute('data-hold', 'holding')
    keyUp(button, { key: ' ' })
    expect(calls()).toEqual([1, 1])
    pass(HOLD.rewind + 50)
    // And neither is a pen, which calls the menu up by resting, as a finger does.
    down(button, { pointerType: 'pen' })
    pass(600)
    expect(fireEvent.contextMenu(button)).toBe(false)
    expect(button).toHaveAttribute('data-hold', 'holding')
  })

  it('leaves nothing running when the button goes in the middle of a hold, or with its note showing', () => {
    const button = setup()
    down(button)
    pass(500)
    cleanup()
    pass(HOLD.permanent * 2)
    expect(confirm).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
    void button
    const noted = setup()
    down(noted)
    pass(700)
    up(noted)
    expect(note()).toBe(true)
    cleanup()
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('the times and the bar, frame by frame', () => {
  it('holds as long as it says: a second and a half, or nine tenths of a second where Undo follows', () => {
    // The other tests name these times through HOLD: here they are written out, so that a change of one is a decision.
    expect(HOLD).toEqual({ permanent: 1500, undoable: 900, click: 350, rewind: 450, done: 500, slop: 8, note: 2600 })
    const button = setup()
    down(button)
    pass(1490)
    expect(confirm).not.toHaveBeenCalled()
    pass(40)
    expect(confirm).toHaveBeenCalledTimes(1)
    cleanup()
    confirm.mockClear()
    const undoable = setup({ duration: HOLD.undoable })
    down(undoable)
    pass(890)
    expect(confirm).not.toHaveBeenCalled()
    pass(40)
    expect(confirm).toHaveBeenCalledTimes(1)
  })

  it('counts a frame for a tenth of a second at most and for no less than nothing, and shows it to the hundredth', () => {
    const { frame } = byHand()
    const button = setup()
    down(button)
    const began = performance.now()
    // Two seconds late: a tenth of 1.5 s is 6.67 % of the bar.
    frame(began + 2000)
    expect(filled(button)).toBeCloseTo(6.67, 4)
    // A frame dated before the one that came first (clocks do not agree to the millisecond) takes nothing back…
    frame(began + 1000)
    expect(filled(button)).toBeCloseTo(6.67, 4)
    // …and gives nothing twice: 50 ms after it is still before the latest frame there was.
    frame(began + 1050)
    expect(filled(button)).toBeCloseTo(6.67, 4)
    // A frame that is 50 ms later than the latest counts for 50 ms.
    frame(began + 2050)
    expect(filled(button)).toBeCloseTo(10, 4)
  })

  it('counts no time from before the press: the frame it is handed out in began earlier, and the hold takes its whole time all the same', () => {
    const { frame } = byHand()
    const button = setup()
    pass(40)
    const pressed = performance.now()
    down(button)
    // The first frame began 30 ms before the press.
    frame(pressed - 30)
    expect(filled(button)).toBe(0)
    // From there a frame every tenth of a second. 1470 ms after the press the bar is not full and nothing has run:
    // counted from that first frame, the 1.5 s would be over.
    let at = pressed - 30
    for (let step = 0; step < 15; step++) frame((at += 100))
    expect(at - pressed).toBe(1470)
    expect(filled(button)).toBeCloseTo(98, 4)
    expect(confirm).not.toHaveBeenCalled()
    frame(pressed + 1501)
    expect(confirm).toHaveBeenCalledTimes(1)
  })

  it('counts no time twice while the bar runs back either: a frame dated before the one before it gives nothing back', () => {
    const { frame } = byHand()
    const button = setup()
    down(button)
    // A second of the 1.5 s, in steps of a tenth: two thirds of the bar.
    let at = performance.now()
    for (let step = 0; step < 10; step++) frame((at += 100))
    expect(filled(button)).toBeCloseTo(66.67, 2)
    releasedAt(button, at)
    expect(button).toHaveAttribute('data-hold', 'rewinding')
    // The whole bar runs back in 0.45 s: 45 ms are a tenth of it.
    frame(at + 45)
    expect(filled(button)).toBeCloseTo(56.67, 2)
    // A frame dated 20 ms before that one takes nothing, and the next counts from the latest there was, not from it.
    frame(at + 25)
    expect(filled(button)).toBeCloseTo(56.67, 2)
    frame(at + 90)
    expect(filled(button)).toBeCloseTo(46.67, 2)
  })

  it('counts a frame for a tenth of a second at most on the way back as well: a page that hung does not empty the bar in one go', () => {
    const { frame } = byHand()
    const button = setup()
    down(button)
    // Nine tenths of a second of the 1.5 s: three fifths of the bar.
    let at = performance.now()
    for (let step = 0; step < 9; step++) frame((at += 100))
    expect(filled(button)).toBeCloseTo(60, 2)
    releasedAt(button, at)
    // The page hangs for 0.4 s. The frame that comes then counts for a tenth of a second, which is 100 of the 450 ms
    // the whole bar takes: 22.22 % of the bar, and not all that was left of it.
    frame(at + 400)
    expect(filled(button)).toBeCloseTo(37.78, 2)
    expect(button).toHaveAttribute('data-hold', 'rewinding')
  })

  it('runs at the end of its time and not before: a frame half a millisecond short of it runs nothing', () => {
    const { frame } = byHand()
    const button = setup()
    down(button)
    const pressed = performance.now()
    let at = pressed
    for (let step = 0; step < 14; step++) frame((at += 100))
    // 1499.5 of the 1500 ms: a hold that ended a millisecond early would run here. (Half a millisecond, and not a
    // whole one short: the steps of a tenth add up to a hair less than 1499 ms, so a frame at 1499 ms does not tell
    // every hold that ends a millisecond early from the right one.)
    frame(pressed + 1499.5)
    expect(filled(button)).toBeCloseTo(99.97, 2)
    expect(confirm).not.toHaveBeenCalled()
    expect(button).toHaveAttribute('data-hold', 'holding')
    // A millisecond later the time is over: it runs, at a frame half a millisecond after the end. A hold that ended a
    // millisecond late would not run there yet.
    frame(pressed + 1500.5)
    expect(confirm).toHaveBeenCalledTimes(1)
  })

  it('counts a press that comes while the bar runs back from the moment the page hears of it, like any other: the time its event carries is no head start', () => {
    const { frame } = byHand()
    const button = setup()
    down(button)
    for (let step = 0; step < 10; step++) {
      pass(100)
      frame(performance.now())
    }
    releasedAt(button, performance.now())
    pass(60)
    frame(performance.now())
    expect(button).toHaveAttribute('data-hold', 'rewinding')
    // Pressed again on a busy page: the event carries a time 40 ms before the page hears of it.
    const heard = performance.now()
    pressedAt(button, heard - 40)
    expect(filled(button)).toBe(0)
    // 50 ms later the bar has run for 50 ms (3.33 % of 1.5 s), not for 90.
    frame(heard + 50)
    expect(filled(button)).toBeCloseTo(3.33, 2)
  })

  it('is full, and not more, when the last frame overshoots, and asks for no frame after that', () => {
    const { frames, frame } = byHand()
    // In steps of a tenth of a second ten tenths of the bar are a little less than the whole bar: the eleventh overshoots.
    const button = setup({ duration: 1000 })
    down(button)
    let at = performance.now()
    for (let step = 0; step < 12 && confirm.mock.calls.length === 0; step++) frame((at += 100))
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(filled(button)).toBe(100)
    // Only the time of the full bar is left to wait for.
    expect(frames).toHaveLength(0)
    expect(vi.getTimerCount()).toBe(1)
  })

  it('calls a press a hold from the moment it has lasted a click, and not a moment earlier', () => {
    const { frame } = byHand()
    // 800 ms: a tenth of a second is an eighth of the bar, and a click is 350 of them, exactly 7/16 of the bar.
    setup({ duration: 800 })
    down(screen.getByRole('button'))
    let at = performance.now()
    for (let step = 0; step < 3; step++) frame((at += 100))
    expect(status()).toBeEmptyDOMElement()
    frame((at += 50))
    expect(status()).toHaveTextContent('Keep holding…')
  })

  it('says it again with every hold, and not only with the first', () => {
    const button = setup()
    for (let times = 0; times < 2; times++) {
      down(button)
      pass(HOLD.click - 100)
      expect(status()).toBeEmptyDOMElement()
      pass(150)
      expect(status()).toHaveTextContent('Keep holding…')
      up(button)
      pass(HOLD.rewind + HOLD.note)
    }
  })

  it('counts a press from its own beginning, also when it begins while the bar is still running back', () => {
    const { frame } = byHand()
    const button = setup()
    down(button)
    const began = performance.now()
    frame(began + 100)
    up(button)
    expect(button).toHaveAttribute('data-hold', 'rewinding')
    // 50 ms go by without a frame (the frame that is waiting was asked for before), then a new press.
    pass(50)
    down(button)
    frame(began + 66)
    // The press began at 50: the frame at 66 counts 16 ms for it, and not the time since the one before.
    expect(filled(button)).toBeCloseTo(1.07, 1)
  })

  it('takes a press at the time of its event, and a release too', () => {
    const button = setup()
    const began = performance.now()
    pass(200)
    // Heard 200 ms late: it began at `began`, and the finger came up 400 ms after that.
    pressedAt(button, began)
    pass(200)
    up(button)
    expect([...calls(), note()]).toEqual([0, 0, true])
  })

  it('is a click for 349 ms and a hold given up from 350 ms', () => {
    for (const [after, expected] of [
      [349, [0, 1, false]],
      [350, [0, 0, true]],
    ] as const) {
      ask.mockClear()
      const button = setup()
      down(button)
      releasedAt(button, performance.now() + after)
      expect([...calls(), note()], `let go after ${after} ms`).toEqual(expected)
      cleanup()
    }
  })

  it('follows the length and the motion setting it has now, and not those it began with', () => {
    const button = setup()
    down(button)
    pass(300)
    // A fifth of the bar is full: the rest, 4/5 of 900 ms, is 720 ms.
    button.again({ duration: HOLD.undoable })
    pass(600)
    expect(confirm).not.toHaveBeenCalled()
    pass(220)
    expect(confirm).toHaveBeenCalledTimes(1)
    cleanup()
    const second = setup()
    down(second)
    pass(300)
    act(() => useSettings.setState({ reducedMotion: 'reduce' }))
    up(second)
    expect(second).toHaveAttribute('data-hold', 'idle')
  })

  it('does not begin again while the bar is full: it stays full and runs nothing a second time', () => {
    const button = setup()
    down(button)
    pass(HOLD.permanent + 40)
    up(button)
    pass(100)
    down(button)
    expect(button).toHaveAttribute('data-hold', 'done')
    expect(filled(button)).toBe(100)
    up(button)
    pass(HOLD.done)
    expect(button).toHaveAttribute('data-hold', 'idle')
    expect(calls()).toEqual([1, 0])
  })

  it('leaves no timer behind when it goes while the bar is full', () => {
    const button = setup()
    down(button)
    pass(HOLD.permanent + 40)
    expect(button).toHaveAttribute('data-hold', 'done')
    cleanup()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('works in strict mode, where React runs every effect of a mount twice', () => {
    render(
      <StrictMode>
        <Subject />
      </StrictMode>,
    )
    const button = screen.getByRole('button', { name: 'Delete everything' })
    button.getBoundingClientRect = () => BOX
    expect(vi.getTimerCount()).toBe(0)
    down(button)
    pass(HOLD.permanent + 40)
    expect(calls()).toEqual([1, 0])
    pass(HOLD.done)
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('a press that is another one’s business', () => {
  it('belongs to the one who began it: whatever a pointer, a key or another key does is not its end', () => {
    const button = setup()
    // The keys and the pointer 1 have each had a press before: what they remember of it is not a press that is going on.
    keyDown(button, { key: 'Enter' })
    pass(60)
    keyUp(button, { key: 'Enter' })
    down(button)
    pass(80)
    up(button)
    expect(calls()).toEqual([0, 2])
    pass(HOLD.rewind + 100)
    // A key is held: the pointer of that earlier press neither lets go nor leaves nor is cancelled nor slides off.
    keyDown(button, { key: ' ' })
    pass(300)
    up(button)
    fireEvent.pointerLeave(button, { pointerId: 1 })
    fireEvent.pointerCancel(button, { pointerId: 1 })
    fireEvent.pointerMove(button, { pointerId: 1, clientX: 600, clientY: 600 })
    expect(button).toHaveAttribute('data-hold', 'holding')
    pass(HOLD.permanent)
    expect(calls()).toEqual([1, 2])
    keyUp(button, { key: ' ' })
    pass(HOLD.done + HOLD.rewind)
    // The pointer holds: the key of the press before, let go of now, is not its end, nor is another pointer cancelled.
    down(button)
    pass(300)
    keyUp(button, { key: ' ' })
    fireEvent.pointerCancel(button, { pointerId: 7 })
    expect(button).toHaveAttribute('data-hold', 'holding')
    pass(HOLD.permanent)
    expect(calls()).toEqual([2, 2])
  })

  it('never starts for the middle button, and not at all for a button that is switched off', () => {
    const button = setup()
    down(button, { button: 1 })
    expect(button).toHaveAttribute('data-hold', 'idle')
    cleanup()
    const off = setup({ disabled: true })
    down(off)
    expect(off).toHaveAttribute('data-hold', 'idle')
    keyDown(off, { key: 'Enter' })
    expect(off).toHaveAttribute('data-hold', 'idle')
    expect(off).toBeDisabled()
  })

  it('does not start again when a key that was given up keeps repeating, or when it is done', () => {
    const button = setup()
    keyDown(button, { key: 'Enter' })
    pass(300)
    fireEvent.blur(button)
    for (let held = 0; held < HOLD.permanent * 2; held += 30) {
      pass(30)
      keyDown(button, { key: 'Enter', repeat: true })
    }
    expect([...calls()]).toEqual([0, 0])
    expect(button).toHaveAttribute('data-hold', 'idle')
    keyUp(button, { key: 'Enter' })
    cleanup()
    // Held for ever: it runs once, and the repeats that go on do not begin another hold.
    const held = setup()
    keyDown(held, { key: 'Enter' })
    for (let time = 0; time < HOLD.permanent + HOLD.done + HOLD.permanent + 300; time += 30) {
      pass(30)
      keyDown(held, { key: 'Enter', repeat: true })
    }
    expect(calls()).toEqual([1, 0])
    expect(held).toHaveAttribute('data-hold', 'idle')
  })

  it('lets go of a key that is not its own: another key coming up asks for nothing and is not kept away', () => {
    const button = setup()
    expect(keyUp(button, { key: 'Tab' })).toBe(true)
    // A key that is not Enter or Space leaves the click of assistive technology alone.
    fireEvent.click(button, { detail: 0 })
    expect(ask).toHaveBeenCalledTimes(1)
  })

  it('takes a click that nothing was pressed for as a question, at the first moment, and stops what is going on', () => {
    const button = setup()
    // Nobody has let go of a key yet, however early in the life of the page.
    fireEvent.click(button, { detail: 0 })
    expect([...calls(), button.getAttribute('data-hold')]).toEqual([0, 1, 'idle'])
    expect(vi.getTimerCount()).toBe(0)
    // With the bar full it asks too, and leaves the bar as it is.
    down(button)
    pass(HOLD.permanent + 40)
    fireEvent.click(button, { detail: 0 })
    expect([...calls(), button.getAttribute('data-hold')]).toEqual([1, 2, 'done'])
    pass(HOLD.done)
    // Held, by the pointer or by a key, it asks and nothing runs behind the question.
    for (const begin of [(target: HTMLElement) => down(target), (target: HTMLElement) => keyDown(target, { key: 'Enter' })]) {
      confirm.mockClear()
      ask.mockClear()
      begin(button)
      pass(HOLD.permanent - 80)
      fireEvent.click(button, { detail: 0 })
      expect(calls()).toEqual([0, 1])
      pass(HOLD.permanent)
      expect(calls()).toEqual([0, 1])
      expect(button).toHaveAttribute('data-hold', 'idle')
      up(button)
      keyUp(button, { key: 'Enter' })
      pass(HOLD.rewind + 300)
    }
  })

  it('keeps the click of a key that came up for 200 ms, and not for one moment longer', () => {
    for (const [after, asked] of [
      [150, 1],
      [199, 1],
      [200, 2],
      [250, 2],
    ] as const) {
      ask.mockClear()
      const button = setup()
      keyDown(button, { key: 'Enter' })
      pass(60)
      keyUp(button, { key: 'Enter' })
      expect(ask).toHaveBeenCalledTimes(1)
      pass(after)
      fireEvent.click(button, { detail: 0 })
      expect(ask, `a click ${after} ms later`).toHaveBeenCalledTimes(asked)
      cleanup()
    }
  })

  it('keeps the menu of the system away from a press that goes on, and from one that has just ended, and lets it come for one whose end never came', () => {
    const button = setup()
    down(button)
    pass(HOLD.permanent + 40)
    // Done, and the finger is still down: the bar has run back in the end, and the finger rests.
    pass(HOLD.done)
    expect(button).toHaveAttribute('data-hold', 'idle')
    expect(fireEvent.contextMenu(button)).toBe(false)
    up(button)
    cleanup()
    const second = setup()
    down(second)
    pass(700)
    up(second)
    // The bar is running back: the finger has left, and the menu is kept away for as long as that takes.
    expect(second).toHaveAttribute('data-hold', 'rewinding')
    expect(fireEvent.contextMenu(second)).toBe(false)
    cleanup()
    const third = setup()
    down(third)
    pass(300)
    // Given up, and its release never arrived: that press is over.
    fireEvent.pointerLeave(third, { pointerId: 1 })
    pass(HOLD.rewind + 100)
    expect(third).toHaveAttribute('data-hold', 'idle')
    expect(fireEvent.contextMenu(third)).toBe(true)
  })

  it('lets a finger slide 8 px beyond each edge of the button and not further', () => {
    // BOX: x from 100 to 200, y from 100 to 130.
    const sides = [
      ['left', { clientX: 92, clientY: 115 }, { clientX: 91, clientY: 115 }],
      ['right', { clientX: 208, clientY: 115 }, { clientX: 209, clientY: 115 }],
      ['top', { clientX: 150, clientY: 92 }, { clientX: 150, clientY: 91 }],
      ['bottom', { clientX: 150, clientY: 138 }, { clientX: 150, clientY: 139 }],
    ] as const
    for (const [side, inside, outside] of sides) {
      const button = setup()
      down(button)
      pass(100)
      fireEvent.pointerMove(button, { pointerId: 1, ...inside })
      expect(button, `at the edge, ${side}`).toHaveAttribute('data-hold', 'holding')
      fireEvent.pointerMove(button, { pointerId: 1, ...outside })
      expect(button, `beyond the edge, ${side}`).toHaveAttribute('data-hold', 'rewinding')
      cleanup()
    }
  })

  it('takes every listener it put on the window and the document off again', () => {
    const added: Array<[EventTarget, string, unknown, boolean]> = []
    const removed: Array<[EventTarget, string, unknown, boolean]> = []
    const capture = (options: unknown) => options === true || (typeof options === 'object' && options !== null && 'capture' in options && options.capture === true)
    for (const target of [window, document] as const) {
      const add = target.addEventListener.bind(target)
      const remove = target.removeEventListener.bind(target)
      vi.spyOn(target, 'addEventListener').mockImplementation((type: string, listener: unknown, options?: unknown) => {
        added.push([target, type, listener, capture(options)])
        add(type, listener as EventListener, options as AddEventListenerOptions)
      })
      vi.spyOn(target, 'removeEventListener').mockImplementation((type: string, listener: unknown, options?: unknown) => {
        removed.push([target, type, listener, capture(options)])
        remove(type, listener as EventListener, options as AddEventListenerOptions)
      })
    }
    const button = setup()
    const before = added.length
    down(button)
    // Long enough for the page to be drawn again (it says "keep holding"): the hold does not listen once more for that.
    pass(HOLD.click + 100)
    // The three of the hold, and nothing else of the page counts here.
    const ours = () => added.slice(before).filter(([, type]) => type === 'blur' || type === 'visibilitychange' || type === 'keydown')
    expect(ours().map(([target, type]) => [target === window ? 'window' : 'document', type])).toEqual([
      ['window', 'blur'],
      ['document', 'visibilitychange'],
      ['window', 'keydown'],
    ])
    up(button)
    pass(HOLD.rewind + HOLD.note)
    for (const [target, type, listener, capturing] of ours()) {
      expect(removed.some(([from, what, which, how]) => from === target && what === type && which === listener && how === capturing), `${type} is taken off again`).toBe(true)
    }
  })

  it('listens to nothing until it is pressed', () => {
    const heard = vi.spyOn(window, 'addEventListener')
    const seen = vi.spyOn(document, 'addEventListener')
    setup()
    expect(heard.mock.calls.filter(([type]) => type === 'blur' || type === 'keydown')).toEqual([])
    expect(seen.mock.calls.filter(([type]) => type === 'visibilitychange')).toEqual([])
  })
})

describe('the words of the button', () => {
  const hint = 'Hold to delete at once. A click asks first.'
  it('says in its tooltip what holding does: the name of the action and a hint of its own, or the one that is always there', () => {
    const button = setup({ tip: 'Delete chat', hint: 'Hold for a second' })
    act(() => button.focus())
    expect(screen.getByRole('tooltip')).toHaveTextContent('Delete chat')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Hold for a second')
    expect(screen.getByRole('tooltip')).not.toHaveTextContent(hint)
    // Two lines: the name is the heavier one, and the hint below it is not dimmed (text never is).
    expect(screen.getAllByText('Delete chat')[0]).toHaveClass('block', 'font-medium')
    expect(screen.getAllByText('Hold for a second')[0]).toHaveClass('block')
    expect(screen.getAllByText('Hold for a second')[0].className).not.toMatch(/opacity|font-medium/)
    act(() => button.blur())
    expect(screen.queryByRole('tooltip')).toBeNull()
    cleanup()
    const plain = setup()
    act(() => plain.focus())
    expect(screen.getByRole('tooltip')).toHaveTextContent(hint)
    // One line needs no weight and no line of its own.
    expect(screen.getAllByText(hint)[0].className).toBe('')
  })

  it('says in the tooltip that a hold was let go early, at once, whether or not the pointer rests on it', () => {
    const button = setup({ tip: 'Delete chat' })
    down(button)
    pass(700)
    up(button)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Released early: nothing has changed')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Hold until the bar is full, or click briefly to be asked first.')
    expect(screen.getByRole('tooltip')).not.toHaveTextContent('Delete chat')
    // What happened is the heavier line, and what to do instead is not dimmed. (The same words stand in the status
    // for assistive technology: these are the lines of the bubble.)
    const bubble = within(screen.getByRole('tooltip').parentElement!)
    expect(bubble.getAllByText('Released early: nothing has changed')[0]).toHaveClass('block', 'font-medium')
    expect(bubble.getAllByText('Hold until the bar is full, or click briefly to be asked first.')[0].className).toBe('block')
    pass(HOLD.note)
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('shows the note in a bubble of its own: it never takes the place of the hint inside the same one, where it would lie over the button until it is placed again', () => {
    const button = setup({ tip: 'Delete chat' })
    // The pointer comes and presses at once, so the hint appears while the button is held: 0.45 s after the pointer.
    fireEvent.pointerMove(button)
    down(button)
    pass(600)
    const hint = screen.getByRole('tooltip')
    expect(hint).toHaveTextContent('Delete chat')
    pass(100)
    up(button)
    const said = screen.getByRole('tooltip')
    expect(said).toHaveTextContent('Released early: nothing has changed')
    expect(said).not.toBe(hint)
    expect(hint.isConnected).toBe(false)
    // The hint that follows the note, for a pointer that still rests on the button, is a new bubble as well.
    pass(HOLD.note)
    const again = screen.getByRole('tooltip')
    expect(again).toHaveTextContent('Delete chat')
    expect(again).not.toBe(said)
    expect(said.isConnected).toBe(false)
  })

  it('lets the note keep its words while its bubble goes: on its way out it does not turn into the hint', () => {
    const { gone } = closingBubblesStay()
    const button = setup()
    down(button)
    pass(700)
    up(button)
    const bubble = screen.getByRole('tooltip')
    expect(bubble).toHaveTextContent('Released early: nothing has changed')
    // Its time is over: it closes, it is still in the page, and it still says what it said.
    pass(HOLD.note)
    expect(bubble.isConnected).toBe(true)
    expect(bubble).toHaveAttribute('data-state', 'closed')
    expect(bubble).toHaveTextContent('Released early: nothing has changed')
    expect(screen.queryByText('Hold to delete at once. A click asks first.')).toBeNull()
    // Gone with the end of its movement, and nothing takes its place.
    gone(bubble)
    expect(bubble.isConnected).toBe(false)
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('lets the hint keep its words while its bubble goes, also after a note: on its way out it does not turn into the note', () => {
    const { gone } = closingBubblesStay()
    const button = setup()
    // The pointer comes and presses at once, so the hint is open when the button is let go: the note takes its place,
    // and when the note's time is over the hint is back, in a bubble of its own.
    fireEvent.pointerMove(button)
    down(button)
    pass(700)
    up(button)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Released early: nothing has changed')
    pass(HOLD.note)
    const hint = screen.getByRole('tooltip')
    expect(hint).toHaveTextContent('Hold to delete at once. A click asks first.')
    expect(note()).toBe(false)
    // The focus goes: the hint closes, it is still in the page, and it still says what it said.
    fireEvent.blur(button)
    expect(hint.isConnected).toBe(true)
    expect(hint).toHaveAttribute('data-state', 'closed')
    expect(hint).toHaveTextContent('Hold to delete at once. A click asks first.')
    expect(note()).toBe(false)
    gone(hint)
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('opens the bubble of the note again when the button is let go early once more while that bubble still goes', () => {
    closingBubblesStay()
    const button = setup()
    down(button)
    pass(700)
    up(button)
    const bubble = screen.getByRole('tooltip')
    pass(HOLD.note)
    expect(bubble).toHaveAttribute('data-state', 'closed')
    // Held and let go early again before the bubble has gone: it is the same bubble, open, with the same words.
    down(button)
    pass(700)
    up(button)
    expect(screen.getAllByRole('tooltip')).toEqual([bubble])
    expect(bubble).not.toHaveAttribute('data-state', 'closed')
    expect(bubble).toHaveTextContent('Released early: nothing has changed')
  })

  it('puts the hint in the place of a note whose bubble still goes: there is one bubble, and it says the hint', () => {
    closingBubblesStay()
    const button = setup()
    down(button)
    pass(700)
    up(button)
    const bubble = screen.getByRole('tooltip')
    pass(HOLD.note)
    expect(bubble).toHaveAttribute('data-state', 'closed')
    // The keyboard arrives while the note is on its way out.
    act(() => button.focus())
    const bubbles = screen.getAllByRole('tooltip')
    expect(bubbles).toHaveLength(1)
    expect(bubbles[0]).not.toBe(bubble)
    expect(bubbles[0]).toHaveTextContent('Hold to delete at once. A click asks first.')
    expect(bubble.isConnected).toBe(false)
    expect(note()).toBe(false)
  })

  it('shows the note for 2.6 s from the last time it was let go early, not from the one before', () => {
    const button = setup()
    down(button)
    pass(700)
    up(button)
    pass(1500)
    down(button)
    pass(700)
    up(button)
    // The first note would be gone by now.
    pass(1200)
    expect(note()).toBe(true)
    pass(HOLD.note - 1200)
    expect(note()).toBe(false)
  })

  it('passes on what it is given, and keeps its own look and the look of its label in the bar', () => {
    const button = setup({ id: 'hold-1', className: 'custom', variant: 'outline', size: 'sm', children: 'Delete everything' })
    expect(button).toHaveAttribute('id', 'hold-1')
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('data-slot', 'button')
    expect(button).toHaveClass('custom', 'h-7', 'bg-background', 'relative', 'touch-none')
    const fill = button.querySelector('[data-hold-fill]')!
    expect(fill).toHaveTextContent('Delete everything')
    expect(fill).toHaveAttribute('data-find-ignore')
    expect(fill).toHaveClass('gap-1')
    expect(fill).not.toHaveClass('gap-1.5')
    cleanup()
    const plain = setup()
    expect(plain.querySelector('[data-hold-fill]')).toHaveClass('gap-1.5')
    expect(plain.querySelector('[data-hold-fill]')).not.toHaveClass('gap-1')
  })
})

describe('with reduced motion', () => {
  it('still fills (the bar says how long), and does not run back', () => {
    useSettings.setState({ reducedMotion: 'reduce' })
    const button = setup()
    down(button)
    pass(700)
    expect(filled(button)).toBeGreaterThan(40)
    up(button)
    expect(filled(button)).toBe(0)
    expect(button).toHaveAttribute('data-hold', 'idle')
    expect(note()).toBe(true)
  })
})

describe('with reduced motion, frame by frame', () => {
  it('asks for no frame once the bar was emptied at once', () => {
    useSettings.setState({ reducedMotion: 'reduce' })
    const { frames, frame } = byHand()
    const button = setup()
    down(button)
    frame(performance.now() + 100)
    up(button)
    expect(button).toHaveAttribute('data-hold', 'idle')
    // The frame that was waiting finds nothing to do, and the next is not asked for.
    frame(performance.now() + 116)
    expect(frames).toHaveLength(0)
  })
})

describe('at rest', () => {
  it('runs no frames and no timers, listens to nothing, and says nothing', () => {
    const heard = vi.spyOn(window, 'addEventListener')
    const button = setup()
    expect(vi.getTimerCount()).toBe(0)
    expect(heard.mock.calls.filter(([type]) => type === 'keydown' || type === 'blur')).toEqual([])
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(filled(button)).toBe(0)
    // The label is there twice for the eye (once in the colours of the bar), once for everybody else.
    expect(button.querySelector('[data-hold-fill]')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('says that it has to be held on once the press is more than a click, and never for a click', () => {
    const button = setup()
    down(button)
    pass(HOLD.click - 100)
    // So far it may be a click: a click is not announced as a hold.
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    pass(150)
    expect(screen.getByRole('status')).toHaveTextContent('Keep holding…')
    up(button)
    expect(screen.getByRole('status')).not.toHaveTextContent('Keep holding…')
    pass(HOLD.note + HOLD.rewind)
    keyDown(button, { key: 'Enter' })
    pass(80)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    keyUp(button, { key: 'Enter' })
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})

describe('an entry of a menu that is held', () => {
  const other = vi.fn()
  function menu(props: Partial<React.ComponentProps<typeof HoldMenuItem>> = {}) {
    other.mockClear()
    render(
      <TooltipProvider>
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Options</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={other}>Rename</DropdownMenuItem>
            <HoldMenuItem onConfirm={confirm} onAsk={ask} {...props}>
              Delete
            </HoldMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TooltipProvider>,
    )
    const entry = screen.getByRole('menuitem', { name: 'Delete' })
    entry.getBoundingClientRect = () => BOX
    return entry
  }
  const open = () => screen.queryByRole('menu') !== null
  /** A press that ends on the entry: a browser sends the click after the release. */
  const release = (entry: HTMLElement, init: PointerEventInit = {}) => {
    up(entry, init)
    fireEvent.click(entry, { detail: 1 })
  }

  it('runs when it is held to the end, once and without asking, and the menu closes', () => {
    const entry = menu()
    down(entry)
    pass(HOLD.permanent - 100)
    expect(entry).toHaveAttribute('data-hold', 'holding')
    expect([...calls(), open()]).toEqual([0, 0, true])
    pass(150)
    expect([...calls(), open()]).toEqual([1, 0, false])
    expect(other).not.toHaveBeenCalled()
  })

  it('brings no question behind it: the press that ran it may end on the entry, which is still there while its menu fades out', () => {
    for (const later of [120, HOLD.done + 300]) {
      confirm.mockClear()
      ask.mockClear()
      // A menu that stays although its entry was chosen, as a menu does in a browser for as long as it fades out.
      render(
        <TooltipProvider>
          <DropdownMenu open>
            <DropdownMenuTrigger>Options</DropdownMenuTrigger>
            <DropdownMenuContent>
              <HoldMenuItem onConfirm={confirm} onAsk={ask}>
                Delete
              </HoldMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </TooltipProvider>,
      )
      const entry = screen.getByRole('menuitem', { name: 'Delete' })
      entry.getBoundingClientRect = () => BOX
      down(entry)
      pass(HOLD.permanent + 40)
      expect(calls()).toEqual([1, 0])
      // The finger comes up a moment later, or long after: its click is the end of the press that has done its work.
      pass(later)
      release(entry)
      expect(calls(), `let go ${later} ms later`).toEqual([1, 0])
      // The next press is a press of its own: a click asks, as ever.
      pass(HOLD.done)
      down(entry)
      pass(80)
      release(entry)
      expect(calls(), `clicked after that (${later} ms)`).toEqual([1, 1])
      // And so does the keyboard, at any time.
      keyDown(entry, { key: 'Enter' })
      expect(calls()).toEqual([1, 2])
      cleanup()
    }
  })

  it('asks when it is clicked or chosen with the keyboard, and the menu closes', () => {
    for (const choose of [
      (entry: HTMLElement) => {
        down(entry)
        pass(80)
        release(entry)
      },
      (entry: HTMLElement) => void keyDown(entry, { key: 'Enter' }),
      (entry: HTMLElement) => void keyDown(entry, { key: ' ' }),
      // Without any press: assistive technology.
      (entry: HTMLElement) => void fireEvent.click(entry, { detail: 0 }),
    ]) {
      ask.mockClear()
      const entry = menu()
      choose(entry)
      expect([...calls(), open()]).toEqual([0, 1, false])
      pass(HOLD.permanent * 2)
      expect(calls()).toEqual([0, 1])
      cleanup()
    }
  })

  it('does nothing when it is let go in between: the menu stays, and a note says so', () => {
    const entry = menu()
    down(entry)
    pass(700)
    release(entry)
    expect([...calls(), open(), note()]).toEqual([0, 0, true, true])
    expect(entry).toHaveAttribute('data-hold', 'rewinding')
    pass(HOLD.permanent * 2)
    expect([...calls(), open()]).toEqual([0, 0, true])
    // Pressed again, it starts from nothing and can be held to the end.
    down(entry)
    expect(note()).toBe(false)
    pass(HOLD.permanent + 40)
    expect([...calls(), open()]).toEqual([1, 0, false])
  })

  it('ends when a finger slides off it, although a finger never "leaves" what it touched first', () => {
    const entry = menu()
    down(entry, { pointerType: 'touch' })
    pass(300)
    // A little beyond the edge is still on it.
    fireEvent.pointerMove(entry, { pointerId: 1, pointerType: 'touch', clientX: 96, clientY: 134 })
    expect(entry).toHaveAttribute('data-hold', 'holding')
    // Another finger somewhere else is not this one.
    fireEvent.pointerMove(entry, { pointerId: 9, pointerType: 'touch', clientX: 600, clientY: 600 })
    expect(entry).toHaveAttribute('data-hold', 'holding')
    fireEvent.pointerMove(entry, { pointerId: 1, pointerType: 'touch', clientX: -90, clientY: 115 })
    expect(entry).toHaveAttribute('data-hold', 'rewinding')
    // The finger stays down for a long time, away from the entry, and comes up there: no click follows.
    pass(HOLD.permanent * 2)
    up(entry, { pointerType: 'touch', clientX: -90 })
    expect([...calls(), open(), note()]).toEqual([0, 0, true, false])
  })

  it('ends when the pointer leaves it or is cancelled and with Escape, and never for another pointer', () => {
    const heard = vi.spyOn(window, 'addEventListener')
    const ways: Array<(entry: HTMLElement) => void> = [
      (entry) => fireEvent.pointerLeave(entry, { pointerId: 1 }),
      (entry) => fireEvent.pointerCancel(entry, { pointerId: 1 }),
      () => {
        const listener = heard.mock.calls.findLast(([type, , capture]) => type === 'keydown' && capture === true)?.[1] as (event: unknown) => void
        act(() => listener({ key: 'Escape', isTrusted: true, stopPropagation() {} }))
      },
    ]
    for (const leave of ways) {
      const entry = menu()
      down(entry)
      pass(600)
      fireEvent.pointerLeave(entry, { pointerId: 5 })
      fireEvent.pointerCancel(entry, { pointerId: 5 })
      expect(entry).toHaveAttribute('data-hold', 'holding')
      leave(entry)
      expect(entry).toHaveAttribute('data-hold', 'rewinding')
      pass(HOLD.permanent * 2)
      // The Escape that ended the hold was the hold's: the menu is still there.
      expect([...calls(), note(), open()]).toEqual([0, 0, false, true])
      // The button is still down. Let go on the entry after all (the pointer came back), that press chooses nothing.
      release(entry)
      expect([...calls(), note(), open()]).toEqual([0, 0, false, true])
      // What is chosen afterwards in another way asks as ever.
      keyDown(entry, { key: 'Enter' })
      expect([...calls(), open()]).toEqual([0, 1, false])
      ask.mockClear()
      cleanup()
    }
  })

  it('asks, and stops filling, when it is chosen in another way while it is held', () => {
    const entry = menu()
    down(entry)
    pass(HOLD.permanent - 80)
    // A key, while the pointer still holds: the question comes, and nothing may run behind it.
    keyDown(entry, { key: 'Enter' })
    expect(calls()).toEqual([0, 1])
    pass(HOLD.permanent)
    expect(calls()).toEqual([0, 1])
  })

  it('ends when the window is left: the menu goes, and nothing is deleted', () => {
    const entry = menu()
    down(entry)
    pass(600)
    fireEvent.blur(window)
    pass(HOLD.permanent * 2)
    expect([...calls(), open()]).toEqual([0, 0, false])
    expect(vi.getTimerCount()).toBe(0)
    void entry
  })

  it('never starts for the other mouse button or an entry that is switched off', () => {
    const entry = menu()
    down(entry, { button: 2 })
    pass(HOLD.permanent * 2)
    expect(entry).toHaveAttribute('data-hold', 'idle')
    cleanup()
    const off = menu({ disabled: true })
    down(off)
    pass(HOLD.permanent * 2)
    release(off)
    expect([...calls(), off.getAttribute('data-hold')]).toEqual([0, 0, 'idle'])
  })

  it('takes less long where the delete can be taken back, and leaves nothing running when the menu goes under it', () => {
    const entry = menu({ duration: HOLD.undoable })
    down(entry)
    pass(HOLD.undoable + 40)
    expect(calls()).toEqual([1, 0])
    cleanup()
    confirm.mockClear()
    const gone = menu()
    down(gone)
    pass(500)
    cleanup()
    pass(HOLD.permanent * 2)
    expect(calls()).toEqual([0, 0])
    expect(vi.getTimerCount()).toBe(0)
  })

  /** A menu that stays when an entry is chosen (as it does while it fades out), so that what comes after can be seen. */
  const tree = (props: Partial<React.ComponentProps<typeof HoldMenuItem>> = {}) => (
    <TooltipProvider>
      <DropdownMenu open>
        <DropdownMenuTrigger>Options</DropdownMenuTrigger>
        <DropdownMenuContent>
          <HoldMenuItem onConfirm={confirm} onAsk={ask} {...props}>
            Delete
          </HoldMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipProvider>
  )
  function stays(props: Partial<React.ComponentProps<typeof HoldMenuItem>> = {}) {
    const view = render(tree(props))
    const entry = screen.getByRole('menuitem', { name: 'Delete' })
    entry.getBoundingClientRect = () => BOX
    return Object.assign(entry, { again: (next: Partial<React.ComponentProps<typeof HoldMenuItem>>) => view.rerender(tree(next)) })
  }

  it('takes the times of its events, the press and the release, and not the time it hears of them', () => {
    const entry = menu()
    const began = performance.now()
    pass(200)
    pressedAt(entry, began)
    pass(200)
    release(entry)
    // 400 ms after it began, whatever the page was busy with: a hold given up.
    expect([...calls(), note(), open()]).toEqual([0, 0, true, true])
    cleanup()
    const second = menu()
    down(second)
    pass(900)
    // The finger came up 120 ms after it went down; the page hears of it, and of the click, much later.
    releasedAt(second, performance.now() - 780)
    fireEvent.click(second, { detail: 1 })
    expect([...calls(), open()]).toEqual([0, 1, false])
  })

  it('listens to nothing until it is pressed, and takes the note of an earlier release away with the next press', () => {
    const heard = vi.spyOn(window, 'addEventListener')
    const seen = vi.spyOn(document, 'addEventListener')
    const entry = menu()
    // (The menu itself listens to the window's blur.) What the hold listens to: Escape on the window, and the page being hidden.
    expect(heard.mock.calls.filter(([type, , capture]) => type === 'keydown' && capture === true)).toEqual([])
    expect(seen.mock.calls.filter(([type]) => type === 'visibilitychange')).toEqual([])
    down(entry)
    pass(700)
    release(entry)
    expect(note()).toBe(true)
    pass(500)
    down(entry)
    expect(note()).toBe(false)
  })

  it('belongs to the pointer that began it: a second finger changes nothing, and neither does its release', () => {
    const entry = menu()
    down(entry)
    pass(300)
    down(entry, { pointerId: 7 })
    up(entry, { pointerId: 7 })
    expect(entry).toHaveAttribute('data-hold', 'holding')
    // The first finger is still the one that holds: sliding off ends it.
    fireEvent.pointerMove(entry, { pointerId: 1, clientX: -90, clientY: 115 })
    expect(entry).toHaveAttribute('data-hold', 'rewinding')
    cleanup()
    const keyed = menu()
    down(keyed)
    pass(600)
    // Another finger comes up on the entry: the hold goes on, and nobody is told that it was let go.
    up(keyed, { pointerId: 7 })
    expect(keyed).toHaveAttribute('data-hold', 'holding')
    expect(note()).toBe(false)
    // The entry is then chosen with the key: it asks, as it does for any other way.
    keyDown(keyed, { key: 'Enter' })
    expect([...calls(), note()]).toEqual([0, 1, false])
  })

  it('has its own look, and the look of its label in the bar', () => {
    const entry = menu({ className: 'custom-entry' })
    expect(entry).toHaveClass('custom-entry', 'touch-none')
    expect(entry.querySelector('[data-hold-fill]')).toHaveTextContent('Delete')
    expect(entry.querySelector('[data-hold-fill]')).toHaveAttribute('data-find-ignore')
  })

  it('asks for the keyboard after the hold was given up or has run, and for nothing else the pointer left over', () => {
    const heard = vi.spyOn(window, 'addEventListener')
    const entry = stays()
    // Escape ended the hold, and the finger is still down: the entry is chosen with the keyboard.
    down(entry)
    pass(600)
    const listener = heard.mock.calls.findLast(([type, , capture]) => type === 'keydown' && capture === true)?.[1] as (event: unknown) => void
    act(() => listener({ key: 'Escape', isTrusted: true, stopPropagation() {} }))
    keyDown(entry, { key: 'Enter' })
    expect(calls()).toEqual([0, 1])
    pass(HOLD.rewind)
    // It has run, and the entry is still there: the keyboard asks as ever.
    down(entry)
    pass(HOLD.permanent + 40)
    expect(calls()).toEqual([1, 1])
    keyDown(entry, { key: 'Enter' })
    expect(calls()).toEqual([1, 2])
  })

  it('stops filling when it is chosen in another way, also in a menu that stays', () => {
    const entry = stays()
    down(entry)
    pass(HOLD.permanent - 80)
    keyDown(entry, { key: 'Enter' })
    expect(calls()).toEqual([0, 1])
    expect(entry).toHaveAttribute('data-hold', 'rewinding')
    pass(HOLD.permanent)
    expect(calls()).toEqual([0, 1])
  })

  it('is not held by a hold that was switched off: it is let go of, it asks for the keyboard and for nothing else', () => {
    const entry = stays()
    down(entry)
    pass(600)
    entry.again({ disabled: true })
    pass(1000)
    // The hold ended where the switch was thrown: it did not go on to the end.
    expect(entry).toHaveAttribute('data-hold', 'idle')
    entry.again({ disabled: false })
    // The finger comes up on the entry after all: that press was given up.
    release(entry)
    expect([...calls(), note()]).toEqual([0, 0, false])
    // And what is chosen after that asks: the run that never was is not taken for one.
    keyDown(entry, { key: 'Enter' })
    expect(calls()).toEqual([0, 1])
    cleanup()
    ask.mockClear()
    const second = stays()
    down(second)
    pass(600)
    second.again({ disabled: true })
    pass(100)
    second.again({ disabled: false })
    keyDown(second, { key: 'Enter' })
    expect(calls()).toEqual([0, 1])
  })

  it('asks again after a press was given up and nothing came of it: every press begins with a clean slate', () => {
    const entry = menu()
    // A press that is given up, and whose finger comes up somewhere else: no click, nothing chosen.
    down(entry)
    pass(300)
    fireEvent.pointerLeave(entry, { pointerId: 1 })
    pass(HOLD.rewind)
    // The next one is a click.
    down(entry)
    pass(80)
    release(entry)
    expect([...calls(), open()]).toEqual([0, 1, false])
  })

  it('asks for the keyboard after a finger slid off it and came up on it again, with no click to follow', () => {
    const entry = menu()
    down(entry, { pointerType: 'touch' })
    pass(300)
    fireEvent.pointerMove(entry, { pointerId: 1, pointerType: 'touch', clientX: -90, clientY: 115 })
    // A touch keeps its target: the finger comes up "on" the entry, far away from it, and nothing is clicked.
    up(entry, { pointerType: 'touch', clientX: -90 })
    keyDown(entry, { key: 'Enter' })
    expect([...calls(), open()]).toEqual([0, 1, false])
  })

  it('is held by the entry that is pressed, not by one that is switched off', () => {
    const entry = menu({ disabled: true })
    down(entry)
    expect(entry).toHaveAttribute('data-hold', 'idle')
  })

  it('is empty at rest, and listens for Escape only while it is held: once it is let go, Escape is the menu’s again', () => {
    const heard = vi.spyOn(window, 'addEventListener')
    const dropped = vi.spyOn(window, 'removeEventListener')
    const entry = menu()
    expect(entry).toHaveAttribute('data-hold', 'idle')
    expect(filled(entry)).toBe(0)
    const fill = entry.querySelector('[data-hold-fill]')!
    expect(fill).toHaveAttribute('aria-hidden', 'true')
    expect(fill).toHaveClass('pointer-events-none')
    down(entry)
    pass(600)
    const listener = heard.mock.calls.findLast(([type, , capture]) => type === 'keydown' && capture === true)?.[1]
    expect(listener).toBeTypeOf('function')
    release(entry)
    // The bar is still running back, and nothing of the hold listens any more.
    expect(entry).toHaveAttribute('data-hold', 'rewinding')
    expect(dropped.mock.calls.filter(([type, handler, capture]) => type === 'keydown' && handler === listener && capture === true)).toHaveLength(1)
  })

  it('asks once when it is chosen while it is held: the press that was going on ends with it, and so does the click it comes up with', () => {
    const entry = stays()
    down(entry)
    pass(600)
    keyDown(entry, { key: 'Enter' })
    expect(calls()).toEqual([0, 1])
    expect(entry).toHaveAttribute('data-hold', 'rewinding')
    // The pointer comes up on the entry, which is still there while its menu fades out: no second question.
    release(entry)
    expect([...calls(), note()]).toEqual([0, 1, false])
    // The next press is a press of its own.
    pass(HOLD.rewind)
    down(entry)
    pass(80)
    release(entry)
    expect(calls()).toEqual([0, 2])
  })

  it('asks when another finger taps it while the first one holds, and the hold is over: what an earlier press came to does not count', () => {
    const entry = stays()
    // An earlier press, let go too early: its click chose nothing.
    down(entry)
    pass(600)
    release(entry)
    expect([...calls(), note()]).toEqual([0, 0, true])
    pass(HOLD.rewind)
    // The next press holds, and another finger taps the entry meanwhile: that click is a choice.
    down(entry)
    pass(600)
    down(entry, { pointerId: 7 })
    up(entry, { pointerId: 7 })
    fireEvent.click(entry, { detail: 1 })
    expect(calls()).toEqual([0, 1])
    expect(entry).toHaveAttribute('data-hold', 'rewinding')
    // The first finger comes up after that: its press was over, and its click chooses nothing.
    release(entry)
    pass(HOLD.permanent * 2)
    expect(calls()).toEqual([0, 1])
  })

  describe('under a finger', () => {
    const TOUCH = { pointerType: 'touch' }
    /** A finger that comes up is gone: it "leaves" what it touched, and the click of a tap comes after that. */
    const lift = (entry: HTMLElement, clicked: boolean) => {
      up(entry, TOUCH)
      fireEvent.pointerLeave(entry, { pointerId: 1, ...TOUCH })
      if (clicked) fireEvent.click(entry, { detail: 1 })
    }

    it('asks for a tap: the finger "leaves" the entry when it comes up, and that is not a press that was given up', () => {
      const entry = menu()
      down(entry, TOUCH)
      pass(80)
      lift(entry, true)
      expect([...calls(), open(), note()]).toEqual([0, 1, false, false])
      pass(HOLD.permanent * 2)
      expect(calls()).toEqual([0, 1])
    })

    it('is let go of when the finger comes up, whether a click follows or not: the bar stops, the menu stays, and the note says so', () => {
      for (const clicked of [false, true]) {
        const entry = menu()
        down(entry, TOUCH)
        pass(600)
        lift(entry, clicked)
        expect([...calls(), open(), note()], `a click follows: ${clicked}`).toEqual([0, 0, true, true])
        expect(entry).toHaveAttribute('data-hold', 'rewinding')
        // Nothing goes on filling behind the finger that is gone.
        pass(HOLD.permanent * 2)
        expect([...calls(), open()], `a click follows: ${clicked}`).toEqual([0, 0, true])
        expect(entry).toHaveAttribute('data-hold', 'idle')
        cleanup()
      }
    })

    it('is let go of by a pointer that comes up, also when nothing else is heard of it: no click, and it never leaves', () => {
      const entry = menu()
      down(entry)
      pass(600)
      up(entry)
      expect([...calls(), open(), note()]).toEqual([0, 0, true, true])
      pass(HOLD.permanent * 2)
      expect([...calls(), open()]).toEqual([0, 0, true])
    })

    it('runs under a finger that rests to the end, and the finger that comes up then brings nothing behind it', () => {
      const entry = stays()
      for (const [run, clicked] of [
        [1, false],
        [2, true],
      ] as const) {
        down(entry, TOUCH)
        pass(HOLD.permanent + 40)
        expect(calls(), `run ${run}`).toEqual([run, 0])
        lift(entry, clicked)
        pass(HOLD.done + 100)
        expect([...calls(), note()], `run ${run}, a click follows: ${clicked}`).toEqual([run, 0, false])
      }
    })

    it('keeps the menu of the system away from a finger that rests on it, and lets it come at rest', () => {
      const entry = menu()
      expect(fireEvent.contextMenu(entry)).toBe(true)
      down(entry, TOUCH)
      pass(600)
      // Resting on a control calls that menu up on some systems, and would end the hold with it.
      expect(fireEvent.contextMenu(entry)).toBe(false)
      expect(entry).toHaveAttribute('data-hold', 'holding')
      lift(entry, false)
      // …and while the bar runs back.
      expect(fireEvent.contextMenu(entry)).toBe(false)
      pass(HOLD.rewind + 50)
      expect(fireEvent.contextMenu(entry)).toBe(true)
      expect(calls()).toEqual([0, 0])
      cleanup()
      // The entry is switched off under the finger: the hold is over, the bar has run back, and the finger still rests.
      const off = stays()
      down(off, TOUCH)
      pass(600)
      off.again({ disabled: true })
      pass(HOLD.rewind + 100)
      expect(off).toHaveAttribute('data-hold', 'idle')
      expect(fireEvent.contextMenu(off)).toBe(false)
    })
  })

  it('gives way to a mouse that asks for the menu of the system: that press is no hold, and what follows it chooses nothing', () => {
    const entry = menu()
    // Control and a click on a Mac, or the other button while this one holds: the menu comes, and the hold is over.
    down(entry, { pointerType: 'mouse' })
    pass(600)
    expect(fireEvent.contextMenu(entry)).toBe(true)
    expect(entry).toHaveAttribute('data-hold', 'rewinding')
    release(entry, { pointerType: 'mouse' })
    pass(HOLD.permanent * 2)
    expect([...calls(), open(), note()]).toEqual([0, 0, true, false])
  })
})

describe('a hold that something goes wrong under', () => {
  it('stays pressable when the action it ran threw: the bar empties by itself, whatever became of the action', () => {
    const button = setup()
    confirm.mockImplementationOnce(() => {
      throw new Error('the delete failed')
    })
    down(button)
    // The error of the frame is the page's business.
    expect(() => pass(HOLD.permanent + 40)).toThrow('the delete failed')
    // (The error ended the test's own turn before React had drawn: this one lets it.)
    pass(0)
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(button).toHaveAttribute('data-hold', 'done')
    up(button)
    pass(HOLD.done + 10)
    expect(button).toHaveAttribute('data-hold', 'idle')
    expect(filled(button)).toBe(0)
    // A click asks, as ever; and the next hold runs.
    down(button)
    pass(80)
    up(button)
    expect(calls()).toEqual([1, 1])
    pass(HOLD.rewind + 50)
    expect(button).toHaveAttribute('data-hold', 'idle')
    down(button)
    pass(HOLD.permanent + 40)
    expect(calls()).toEqual([2, 1])
  })

  /** The button inside something that can hide it with its effects, as React's `Activity` does: the state stays, the frames and timers go. */
  const hideable = (mode: 'visible' | 'hidden') => (
    <TooltipProvider>
      <Activity mode={mode}>
        <HoldButton onConfirm={confirm} onAsk={ask}>
          Delete everything
        </HoldButton>
      </Activity>
    </TooltipProvider>
  )

  it('is over when the control is hidden under it: shown again, nothing runs, the bar is empty and it can be pressed', () => {
    const view = render(hideable('visible'))
    const button = screen.getByRole('button', { name: 'Delete everything' })
    button.getBoundingClientRect = () => BOX
    down(button)
    pass(500)
    expect(filled(button)).toBeGreaterThan(30)
    view.rerender(hideable('hidden'))
    pass(100)
    expect(vi.getTimerCount()).toBe(0)
    view.rerender(hideable('visible'))
    expect(button).toHaveAttribute('data-hold', 'idle')
    expect(filled(button)).toBe(0)
    // The finger still rests on it: that press was over when the control went.
    pass(HOLD.permanent * 2)
    expect(calls()).toEqual([0, 0])
    up(button)
    expect([...calls(), note()]).toEqual([0, 0, false])
    // It is pressed again: a click asks, and a hold runs.
    down(button)
    pass(80)
    up(button)
    expect(calls()).toEqual([0, 1])
    pass(HOLD.rewind + 50)
    expect(button).toHaveAttribute('data-hold', 'idle')
    down(button)
    pass(HOLD.permanent + 40)
    expect(calls()).toEqual([1, 1])
  })

  it('does not stay full when the control is hidden while the bar is full: the timer that would have emptied it went with it', () => {
    const view = render(hideable('visible'))
    const button = screen.getByRole('button', { name: 'Delete everything' })
    button.getBoundingClientRect = () => BOX
    down(button)
    pass(HOLD.permanent + 40)
    expect(calls()).toEqual([1, 0])
    expect(button).toHaveAttribute('data-hold', 'done')
    view.rerender(hideable('hidden'))
    expect(vi.getTimerCount()).toBe(0)
    pass(HOLD.done * 2)
    view.rerender(hideable('visible'))
    expect(button).toHaveAttribute('data-hold', 'idle')
    expect(filled(button)).toBe(0)
    up(button)
    down(button)
    pass(HOLD.permanent + 40)
    expect(calls()).toEqual([2, 0])
  })
})
