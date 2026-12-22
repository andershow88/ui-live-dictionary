import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resolveTargetPoint } from '../playback/controller'
import { capturePointer, releasePointer } from '../react/hooks'
import { OverlayStore } from './overlay-store'
import { PointerSimulator, dispatchKey, dispatchScripted, focusInUse, focusWithin, focusedElementIn, notePersonInput, returnFocus, setNativeValue, showsFocus, simulateFocus, watchFocusInUse } from './simulator'

// jsdom's event constructors reject the test environment's window as `view` (browsers accept it); drop it here.
class TestMouseEvent extends MouseEvent {
  constructor(type: string, init: MouseEventInit = {}) {
    super(type, { ...init, view: null })
  }
}
class TestPointerEvent extends PointerEvent {
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, { ...init, view: null })
  }
}

describe('simulated hover', () => {
  beforeEach(() => {
    vi.stubGlobal('MouseEvent', TestMouseEvent)
    vi.stubGlobal('PointerEvent', TestPointerEvent)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  /** A demo root inside a stage inside the application, with React enter/leave handlers on every level. */
  function setup() {
    const log: string[] = []
    const on = (name: string) => ({
      onPointerEnter: () => log.push(`${name} pointerenter`),
      onPointerLeave: () => log.push(`${name} pointerleave`),
      onMouseEnter: () => log.push(`${name} mouseenter`),
      onMouseLeave: () => log.push(`${name} mouseleave`),
    })
    const { container } = render(
      <article {...on('app')}>
        <div data-stage="">
          <div data-root="" {...on('root')}>
            <button type="button" {...on('button')}>
              Go
            </button>
            <span>Text</span>
          </div>
        </div>
      </article>,
    )
    const root = container.querySelector<HTMLElement>('[data-root]')!
    let under: Element[] = []
    vi.spyOn(document, 'elementsFromPoint').mockImplementation(() => under)
    const simulator = new PointerSimulator(root, new OverlayStore())
    const at = (elements: Element[], x: number) => {
      under = elements
      return x
    }
    return { log, root, simulator, at, button: root.querySelector('button')!, text: root.querySelector('span')! }
  }

  it('enters and leaves the demo without the application around it seeing the pointer', () => {
    const { log, root, simulator, at, button, text } = setup()

    simulator.show('mouse', at([button, root], 10), 10)
    expect(log).toEqual(['root pointerenter', 'button pointerenter', 'root mouseenter', 'button mouseenter'])

    log.length = 0
    simulator.moveTo(at([text, root], 60), 10)
    expect(log).toEqual(['button pointerleave', 'button mouseleave'])

    log.length = 0
    simulator.moveTo(at([], 900), 900)
    expect(log).toEqual(['root pointerleave', 'root mouseleave'])

    log.length = 0
    simulator.moveTo(at([button, root], 10), 10)
    simulator.hide()
    expect(log).toEqual([
      'root pointerenter',
      'button pointerenter',
      'root mouseenter',
      'button mouseenter',
      'button pointerleave',
      'root pointerleave',
      'button mouseleave',
      'root mouseleave',
    ])
    expect(log.filter((entry) => entry.startsWith('app'))).toEqual([])
  })

  it('gives native listeners the stage, not null, as the other side of an exit', () => {
    const { root, simulator, at, button } = setup()
    const related: (EventTarget | null)[] = []
    button.addEventListener('pointerout', (event) => related.push(event.relatedTarget))
    simulator.show('mouse', at([button, root], 10), 10)
    simulator.hide()
    expect(related).toEqual([root.parentElement])
  })
})

describe('positions in the demo’s own space', () => {
  beforeEach(() => {
    vi.stubGlobal('MouseEvent', TestMouseEvent)
    vi.stubGlobal('PointerEvent', TestPointerEvent)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const rect = (left: number, top: number, width: number, height: number) =>
    ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect

  /** A demo root at `origin` in the window, with a button 100 × 40 at (20, 10) inside it. `origin` can be moved: a scrolled page. */
  function setup() {
    const clicks: Array<[number, number]> = []
    const { container } = render(
      <div data-root="">
        <button type="button" data-demo="go" onClick={(event) => clicks.push([event.clientX, event.clientY])}>
          Go
        </button>
      </div>,
    )
    const root = container.querySelector<HTMLElement>('[data-root]')!
    const button = root.querySelector('button')!
    const origin = { left: 100, top: 300 }
    vi.spyOn(root, 'getBoundingClientRect').mockImplementation(() => rect(origin.left, origin.top, 400, 200))
    vi.spyOn(button, 'getBoundingClientRect').mockImplementation(() => rect(origin.left + 20, origin.top + 10, 100, 40))
    // What the browser would answer: the button where it is now, otherwise only the root.
    vi.spyOn(document, 'elementsFromPoint').mockImplementation((x, y) => {
      const box = button.getBoundingClientRect()
      return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom ? [button, root] : [root]
    })
    return { root, button, origin, clicks, simulator: new PointerSimulator(root, new OverlayStore()) }
  }

  it('resolves every kind of target relative to the demo root', () => {
    const { root, button } = setup()
    expect(resolveTargetPoint(root, '[data-demo="go"]')).toEqual({ x: 70, y: 30 })
    expect(resolveTargetPoint(root, { selector: '[data-demo="go"]', anchor: [0, 1], offset: [3, -4] })).toEqual({ x: 23, y: 46 })
    expect(resolveTargetPoint(root, () => button)).toEqual({ x: 70, y: 30 })
    expect(resolveTargetPoint(root, () => ({ x: 5, y: 6 }))).toEqual({ x: 5, y: 6 })
    expect(resolveTargetPoint(root, { point: { x: 7, y: 8 } })).toEqual({ x: 7, y: 8 })
    expect(resolveTargetPoint(root, { at: [0.5, 0.25], offset: [1, 2] })).toEqual({ x: 201, y: 52 })
    expect(resolveTargetPoint(root, '[data-demo="missing"]')).toBeNull()
  })

  it('presses the element the pointer was moved to after the page has scrolled', () => {
    const { root, origin, clicks, simulator } = setup()
    const target = resolveTargetPoint(root, '[data-demo="go"]')!
    simulator.show('mouse', target.x, target.y)

    // The reader scrolls the page by 120 px between the move and the press: the demo is elsewhere in the window now.
    origin.top -= 120
    simulator.down()
    simulator.up()

    expect(clicks).toEqual([[170, 210]])
  })

  it('tells the overlay where the pointer is in the demo, not in the window', () => {
    const { root, origin } = setup()
    const overlay = new OverlayStore()
    const simulator = new PointerSimulator(root, overlay)
    simulator.show('mouse', 70, 30)
    origin.top -= 120
    simulator.moveTo(80, 35)
    expect([overlay.pointer.x, overlay.pointer.y]).toEqual([80, 35])
  })
})

describe('the part of a demo that is scrolled out of view', () => {
  beforeEach(() => {
    vi.stubGlobal('MouseEvent', TestMouseEvent)
    vi.stubGlobal('PointerEvent', TestPointerEvent)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  /**
   * A demo root 400 × 300 whose top lies 500 px above the window. Boxes are given relative to the root. The browser's
   * own hit test finds nothing there: the mock answers like a browser does for a place that is not on screen.
   */
  function setup(children: React.ReactNode) {
    const log: string[] = []
    const { container } = render(
      <div data-root="" onClick={(event) => log.push((event.target as HTMLElement).dataset.name ?? 'root')}>
        {children}
      </div>,
    )
    const root = container.querySelector<HTMLElement>('[data-root]')!
    const origin = { left: 100, top: -500 }
    const box = (left: number, top: number, width: number, height: number) =>
      ({ left: origin.left + left, top: origin.top + top, width, height, right: origin.left + left + width, bottom: origin.top + top + height, x: origin.left + left, y: origin.top + top, toJSON: () => ({}) }) as DOMRect
    /** An element that wraps has one box per line, and the rectangle around them as its bounding box. */
    const placeLines = (element: Element, lines: Array<[left: number, top: number, width: number, height: number]>) => {
      const left = Math.min(...lines.map((line) => line[0]))
      const top = Math.min(...lines.map((line) => line[1]))
      const right = Math.max(...lines.map((line) => line[0] + line[2]))
      const bottom = Math.max(...lines.map((line) => line[1] + line[3]))
      vi.spyOn(element, 'getBoundingClientRect').mockImplementation(() => box(left, top, right - left, bottom - top))
      vi.spyOn(element, 'getClientRects').mockImplementation(() => lines.map((line) => box(...line)) as unknown as DOMRectList)
    }
    const place = (element: Element, left: number, top: number, width: number, height: number) => placeLines(element, [[left, top, width, height]])
    place(root, 0, 0, 400, 300)
    const named = (name: string) => root.querySelector<HTMLElement>(`[data-name="${name}"]`)!
    const onScreen = vi.spyOn(document, 'elementsFromPoint').mockImplementation(() => [])
    const simulator = new PointerSimulator(root, new OverlayStore())
    const clickAt = (x: number, y: number) => {
      simulator.show('mouse', x, y)
      simulator.down()
      simulator.up()
    }
    return { root, origin, place, placeLines, named, log, simulator, clickAt, onScreen }
  }

  it('presses the innermost element at the pointer', () => {
    const { place, named, log, clickAt } = setup(
      <div data-name="panel">
        <button type="button" data-name="save">
          <span data-name="label">Save</span>
        </button>
      </div>,
    )
    place(named('panel'), 0, 0, 400, 300)
    place(named('save'), 20, 10, 100, 40)
    place(named('label'), 40, 20, 60, 20)
    clickAt(70, 30)
    clickAt(30, 15)
    clickAt(300, 200)
    expect(log).toEqual(['label', 'save', 'panel'])
  })

  it('takes text that wraps line by line, not as the rectangle around its lines', () => {
    const { place, placeLines, named, log, clickAt } = setup(
      <p data-name="text">
        <button type="button" data-name="chip">
          1
        </button>
        <span data-name="sentence">A sentence that starts behind the chip and runs on into the next line.</span>
      </p>,
    )
    place(named('text'), 0, 0, 400, 60)
    place(named('chip'), 100, 0, 20, 20)
    placeLines(named('sentence'), [
      [120, 0, 280, 20],
      [0, 20, 150, 20],
    ])
    clickAt(110, 10) // the chip: the rectangle around the sentence's two lines covers it, the sentence does not
    clickAt(200, 10) // the sentence, first line
    clickAt(50, 30) // the sentence, second line
    clickAt(300, 30) // behind the end of the sentence
    expect(log).toEqual(['chip', 'sentence', 'sentence', 'text'])
  })

  it('asks the browser first and keeps its answer when the place is on screen', () => {
    const { place, named, log, clickAt, onScreen, root } = setup(
      <>
        <button type="button" data-name="under">
          Under
        </button>
        <button type="button" data-name="over">
          Over
        </button>
      </>,
    )
    place(named('under'), 20, 10, 100, 40)
    place(named('over'), 20, 10, 100, 40)
    // The browser knows the real paint order: here the first button is on top.
    onScreen.mockImplementation(() => [named('under'), named('over'), root])
    clickAt(70, 30)
    expect(log).toEqual(['under'])
  })

  it('leaves out what takes no pointer events, is hidden, inert or clipped away', () => {
    const { place, named, log, clickAt } = setup(
      <>
        <div data-name="list" style={{ overflowX: 'hidden', overflowY: 'auto' }}>
          <button type="button" data-name="row-far-below">
            Row
          </button>
        </div>
        <button type="button" data-name="target">
          Target
        </button>
        <div data-name="decoration" style={{ pointerEvents: 'none' }} />
        <div data-name="hidden" style={{ visibility: 'hidden' }} />
        <div data-name="inert" inert>
          <span data-name="inside-inert" />
        </div>
      </>,
    )
    // The list ends at y = 100; one of its rows lies below that, scrolled out of the list, over the target.
    place(named('list'), 0, 0, 400, 100)
    place(named('row-far-below'), 0, 150, 400, 40)
    place(named('target'), 20, 150, 100, 40)
    for (const name of ['decoration', 'hidden', 'inert', 'inside-inert']) place(named(name), 0, 0, 400, 300)
    clickAt(70, 170)
    expect(log).toEqual(['target'])
  })

  it('prefers the higher layer, then the later element', () => {
    const { place, named, log, clickAt } = setup(
      <>
        <div data-name="popover" style={{ position: 'absolute', zIndex: 20 }}>
          <button type="button" data-name="option">
            Option
          </button>
        </div>
        <div data-name="content">Content</div>
      </>,
    )
    place(named('popover'), 0, 0, 200, 200)
    place(named('option'), 10, 10, 100, 30)
    place(named('content'), 0, 0, 400, 300)
    clickAt(50, 20)
    clickAt(300, 250)
    expect(log).toEqual(['option', 'content'])
  })

  it('hits nothing outside the demo', () => {
    const { simulator } = setup(<div data-name="panel" />)
    simulator.show('mouse', 450, 100)
    expect(simulator.hitTest()).toBeNull()
    simulator.moveTo(100, -20)
    expect(simulator.hitTest()).toBeNull()
  })
})

describe('simulated pointer capture', () => {
  beforeEach(() => {
    vi.stubGlobal('MouseEvent', TestMouseEvent)
    vi.stubGlobal('PointerEvent', TestPointerEvent)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('clicks what has captured the press, as a browser does, and the button when nothing has', () => {
    const log: string[] = []
    const demo = (captures: boolean) => (
      <div data-demo-root="">
        <div data-strip="" onPointerDown={(event) => captures && capturePointer(event)} onPointerUp={releasePointer} onClick={(event) => log.push(`click on ${(event.target as Element).tagName}`)}>
          <button type="button" onClick={() => log.push('button')} />
        </div>
      </div>
    )
    for (const captures of [true, false]) {
      const { container, unmount } = render(demo(captures))
      const root = container.querySelector<HTMLElement>('[data-demo-root]')!
      vi.spyOn(document, 'elementsFromPoint').mockReturnValue([root.querySelector('button')!, root.querySelector('[data-strip]')!, root])
      const pointer = new PointerSimulator(root, new OverlayStore())
      pointer.show('mouse', 10, 10)
      pointer.down()
      pointer.up()
      unmount()
    }
    expect(log).toEqual(['click on DIV', 'button', 'click on BUTTON'])

    // Released outside the stage: only a captured press still has somebody to click.
    log.length = 0
    for (const captures of [true, false]) {
      const { container, unmount } = render(demo(captures))
      const root = container.querySelector<HTMLElement>('[data-demo-root]')!
      const under = vi.spyOn(document, 'elementsFromPoint').mockReturnValue([root.querySelector('button')!, root.querySelector('[data-strip]')!, root])
      const pointer = new PointerSimulator(root, new OverlayStore())
      pointer.show('mouse', 10, 10)
      pointer.down()
      under.mockReturnValue([])
      pointer.up()
      unmount()
    }
    expect(log).toEqual(['click on DIV'])
  })

  // Two demos playing at the same time (Compare): both simulators use the same pointer id.
  it.each(['up', 'cancel'] as const)('keeps a demo’s capture while another demo drags and ends its press (%s)', (end) => {
    const log: string[] = []
    const demo = (name: string) => (
      <div data-demo-root="">
        <div
          data-handle=""
          onPointerDown={(event) => {
            capturePointer(event)
            log.push(`${name} down`)
          }}
          onPointerMove={() => log.push(`${name} move`)}
          onPointerUp={(event) => {
            releasePointer(event)
            log.push(`${name} up`)
          }}
        />
        <span data-space="" />
      </div>
    )
    const { container } = render(
      <>
        {demo('a')}
        {demo('b')}
      </>,
    )
    const [rootA, rootB] = Array.from(container.querySelectorAll<HTMLElement>('[data-demo-root]'))
    // Left of x = 500 is demo a, right of it demo b; above y = 50 the handle, below it empty space.
    vi.spyOn(document, 'elementsFromPoint').mockImplementation((x, y) => {
      const root = x < 500 ? rootA : rootB
      return [root.querySelector(y < 50 ? '[data-handle]' : '[data-space]')!, root]
    })
    const a = new PointerSimulator(rootA, new OverlayStore())
    const b = new PointerSimulator(rootB, new OverlayStore())
    a.show('mouse', 10, 10)
    b.show('mouse', 510, 10)
    a.down()
    b.down()
    expect(log).toEqual(['a down', 'b down'])

    // Away from the handles, each move still reaches the handle its own demo captured.
    log.length = 0
    a.moveTo(10, 200)
    b.moveTo(510, 200)
    expect(log).toEqual(['a move', 'b move'])

    // The other demo ending its press leaves this demo's capture in place.
    log.length = 0
    b[end]()
    a.moveTo(20, 200)
    a.up()
    expect(log.filter((entry) => entry.startsWith('a'))).toEqual(['a move', 'a up'])
  })
})

describe('events of a script end inside the application', () => {
  /** Everything a script sends that rises through the document. */
  const TYPES = ['pointerover', 'pointerout', 'pointermove', 'pointerdown', 'pointerup', 'mouseover', 'mouseout', 'mousemove', 'mousedown', 'mouseup', 'click', 'contextmenu', 'wheel', 'keydown', 'keyup', 'input', 'focusin', 'focusout']
  let outside: string[] = []
  const onDocument = (event: Event) => outside.push(`document ${event.type}`)
  const onWindow = (event: Event) => outside.push(`window ${event.type}`)

  beforeEach(() => {
    vi.stubGlobal('MouseEvent', TestMouseEvent)
    vi.stubGlobal('PointerEvent', TestPointerEvent)
    outside = []
    // What a menu or a dialog of the shell does to notice a press, a key or a focus outside it.
    for (const type of TYPES) {
      document.addEventListener(type, onDocument)
      window.addEventListener(type, onWindow)
    }
  })
  afterEach(() => {
    for (const type of TYPES) {
      document.removeEventListener(type, onDocument)
      window.removeEventListener(type, onWindow)
    }
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  /** A demo inside the application: React handlers in the demo and on the application around it. */
  function setup(options: { inert?: boolean } = {}) {
    const inside: string[] = []
    const on = (name: string) => ({
      onPointerDown: () => inside.push(`${name} pointerdown`),
      onClick: () => inside.push(`${name} click`),
      onKeyDown: (event: { key: string }) => inside.push(`${name} keydown ${event.key}`),
      onContextMenu: () => inside.push(`${name} contextmenu`),
      onWheel: () => inside.push(`${name} wheel`),
      onFocus: () => inside.push(`${name} focus`),
    })
    const { container } = render(
      <article {...on('app')}>
        <div inert={options.inert}>
          <div data-root="">
            <button type="button" {...on('button')}>
              Go
            </button>
            <input aria-label="Name" onChange={(event) => inside.push(`input change ${event.target.value}`)} onFocus={() => inside.push('input focus')} />
          </div>
        </div>
      </article>,
    )
    const root = container.querySelector<HTMLElement>('[data-root]')!
    const button = root.querySelector('button')!
    const input = root.querySelector('input')!
    vi.spyOn(document, 'elementsFromPoint').mockImplementation(() => [button, root])
    return { inside, root, button, input, simulator: new PointerSimulator(root, new OverlayStore()) }
  }

  it('reaches the demo and the application around it, and nothing that listens on the document or the window', () => {
    const { inside, button, input, simulator } = setup()
    simulator.show('mouse', 10, 10)
    simulator.down()
    simulator.up()
    simulator.contextMenu()
    simulator.wheel(0, 40)
    dispatchKey(button, 'Escape', 'keydown')
    dispatchKey(button, 'Escape', 'keyup')
    setNativeValue(input, 'a', 'a')
    simulator.hide()

    // React has delivered every one of them, to the demo and on to the handlers of the application.
    expect(inside).toEqual([
      'button pointerdown',
      'app pointerdown',
      'button click',
      'app click',
      'button pointerdown',
      'app pointerdown',
      'button contextmenu',
      'app contextmenu',
      'button wheel',
      'app wheel',
      'button keydown Escape',
      'app keydown Escape',
      'input change a',
    ])
    expect(outside).toEqual([])
  })

  it('keeps the focus it emulates in a preview to itself', () => {
    const { inside, root, button, input } = setup({ inert: true })
    simulateFocus(root, button)
    simulateFocus(root, input)
    expect(inside).toEqual(['button focus', 'app focus', 'input focus', 'app focus'])
    expect(outside).toEqual([])
    expect(document.activeElement).toBe(document.body)
  })

  it('lets the person through: an event that is not a script’s rises to the document as before', () => {
    const { button } = setup()
    button.dispatchEvent(new TestPointerEvent('pointerdown', { bubbles: true }))
    button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    expect(outside).toEqual(['document pointerdown', 'window pointerdown', 'document keydown', 'window keydown'])
  })

  it('still says whether the demo cancelled the event', () => {
    const { button } = setup()
    expect(dispatchKey(button, 'Tab', 'keydown')).toBe(true)
    button.addEventListener('keydown', (event) => event.preventDefault())
    expect(dispatchKey(button, 'Tab', 'keydown')).toBe(false)
  })

  it('leaves no listener behind', () => {
    const { button } = setup()
    const top = document.documentElement
    const added = vi.spyOn(top, 'addEventListener')
    const removed = vi.spyOn(top, 'removeEventListener')
    dispatchScripted(button, new Event('click', { bubbles: true }))
    // An event that does not bubble never reaches the top: nothing to end.
    dispatchScripted(button, new Event('pointerenter'))
    expect(added).toHaveBeenCalledTimes(1)
    expect(removed).toHaveBeenCalledTimes(1)
    expect(removed.mock.calls[0]).toEqual(added.mock.calls[0])

    // A later event of the same kind from a person is not ended by a listener that stayed.
    button.dispatchEvent(new Event('click', { bubbles: true }))
    expect(outside).toEqual(['document click', 'window click'])
  })
})

describe('the keyboard focus of the person', () => {
  const hosts: HTMLElement[] = []
  /** Takes the page of a test away: a layer left in the document would count as open for the next one. */
  const clear = () => {
    cleanup()
    for (const host of hosts.splice(0)) host.remove()
  }
  /** A key or a press of the person (the test environment cannot make a trusted event). */
  const person = (type: 'keydown' | 'pointerdown', init: Partial<KeyboardEvent> = {}) => notePersonInput({ type, isTrusted: true, ...init } as Event)
  // Every test starts with somebody who uses the pointer; a test of the keyboard says so itself.
  beforeEach(() => person('pointerdown'))
  afterEach(clear)

  /**
   * A demo with two fields on a page with controls of the shell, as the shell renders them; optionally with a
   * popover, with Quick Look around the demo, and with a dialog that the demonstration shows itself.
   */
  function setup(layers: { popover?: 'open' | 'closed'; quickLook?: boolean; demoDialog?: boolean } = {}) {
    const log: string[] = []
    const field = (name: string) => ({
      'aria-label': name,
      onFocus: () => log.push(`${name} focus`),
      onBlur: () => log.push(`${name} blur`),
    })
    const host = document.createElement('div')
    const stage = '<div data-stage=""></div>'
    host.innerHTML = [
      '<button type="button" data-shell="play">Play</button>',
      '<input data-shell="field" aria-label="Duration value">',
      '<span data-shell="slider" role="slider" tabindex="0" aria-label="Duration" aria-valuenow="1"></span>',
      '<button type="button" data-shell="choice" role="radio" aria-checked="true">Fast</button>',
      layers.quickLook ? `<div role="dialog" data-state="open"><button type="button" data-shell="close">Close</button>${stage}</div>` : stage,
      layers.popover ? `<div role="dialog" data-state="${layers.popover}"><button type="button" data-shell="in-popover">Clear all</button></div>` : '',
    ].join('')
    document.body.append(host)
    hosts.push(host)
    render(
      <div data-demo-root="" data-root="">
        <input {...field('first')} />
        <input {...field('second')} />
      </div>,
      { container: host.querySelector<HTMLElement>('[data-stage]')! },
    )
    const root = host.querySelector<HTMLElement>('[data-root]')!
    if (layers.demoDialog) root.insertAdjacentHTML('beforeend', '<div role="dialog" data-state="open"></div>')
    const shell = (name: string) => host.querySelector<HTMLElement>(`[data-shell="${name}"]`)!
    const [first, second] = Array.from(root.querySelectorAll('input'))
    return { log, root, shell, first, second }
  }

  it('is free for somebody who uses the pointer: on nothing, on a plain button and inside the demo itself', () => {
    const { root, shell, first } = setup()
    expect(focusInUse(root)).toBe(false)
    shell('play').focus()
    expect(focusInUse(root)).toBe(false)
    first.focus()
    expect(focusInUse(root)).toBe(false)
  })

  it('is in use in a field and on a value control, also after a click on it', () => {
    const { root, shell } = setup()
    for (const name of ['field', 'slider', 'choice']) {
      shell(name).focus()
      expect(focusInUse(root), name).toBe(true)
    }
  })

  it('is in use while a layer of the shell is open, wherever the focus is', () => {
    const open = setup({ popover: 'open' })
    // On nothing: Enter in a field of the popover has just blurred it.
    expect(focusInUse(open.root)).toBe(true)
    open.shell('in-popover').focus()
    expect(focusInUse(open.root)).toBe(true)
    open.shell('play').focus()
    expect(focusInUse(open.root)).toBe(true)

    // A layer that is closing, and a dialog that the demonstration shows, are not the person's layer.
    clear()
    expect(focusInUse(setup({ popover: 'closed' }).root)).toBe(false)
    clear()
    expect(focusInUse(setup({ demoDialog: true }).root)).toBe(false)
  })

  it('is free in Quick Look, the layer that holds the demo, until a field or a second layer takes it', () => {
    const quickLook = setup({ quickLook: true })
    quickLook.shell('close').focus()
    expect(focusInUse(quickLook.root)).toBe(false)

    clear()
    const withMenu = setup({ quickLook: true, popover: 'open' })
    withMenu.shell('close').focus()
    expect(focusInUse(withMenu.root)).toBe(true)
  })

  it('is in use for somebody who works with the keyboard, wherever the focus is, until they use the pointer', () => {
    const { root, shell, first } = setup()
    person('keydown', { key: 'Enter' })
    expect(focusInUse(root)).toBe(true)
    shell('play').focus()
    expect(focusInUse(root)).toBe(true)

    person('pointerdown')
    expect(focusInUse(root)).toBe(false)
    first.focus()
    expect(focusInUse(root)).toBe(false)
  })

  it('leaves a run that was started with a click its real focus when a key follows, until that key is Tab', () => {
    const { root, first } = setup()
    // The script has focused a field of its demo; the person pauses and resumes with Space.
    first.focus()
    person('keydown', { key: ' ' })
    expect(focusInUse(root)).toBe(false)
    // Tab asks for the focus: the demonstration lets go of it.
    person('keydown', { key: 'Tab' })
    expect(focusInUse(root)).toBe(true)
    // From then on the focus is outside the demo, and any key keeps it there.
    ;(document.activeElement as HTMLElement).blur()
    person('keydown', { key: ' ' })
    expect(focusInUse(root)).toBe(true)
  })

  it('does not take a modifier, a command or a key of a script for the keyboard being in use', () => {
    const { root } = setup()
    person('keydown', { key: 'Shift' })
    person('keydown', { key: 'k', metaKey: true })
    person('keydown', { key: 'k', ctrlKey: true })
    person('keydown', { key: 'ArrowLeft', altKey: true })
    notePersonInput(new KeyboardEvent('keydown', { key: 'Tab' }))
    expect(focusInUse(root)).toBe(false)

    person('keydown', { key: ' ' })
    expect(focusInUse(root)).toBe(true)
    // A press of a script does not hand the keyboard back to the pointer either.
    notePersonInput(new Event('pointerdown'))
    expect(focusInUse(root)).toBe(true)
  })

  it('keeps the place of somebody who started the demonstration with the keyboard', () => {
    const { log, root, shell, first, second } = setup()
    shell('play').focus()
    person('keydown', { key: 'Enter' })
    simulateFocus(root, first)
    simulateFocus(root, second)
    expect(log).toEqual(['first focus', 'first blur', 'second focus'])
    expect(document.activeElement).toBe(shell('play'))
  })

  it('stays where it is while it is in use: the script emulates its focus, and nothing outside the demo hears of it', () => {
    const { log, root, shell, first, second } = setup()
    const heard: string[] = []
    const hear = (event: Event) => heard.push(event.type)
    document.addEventListener('focusin', hear)
    document.addEventListener('focusout', hear)
    try {
      shell('field').focus()
      heard.length = 0
      simulateFocus(root, first)
      simulateFocus(root, second)
      expect(log).toEqual(['first focus', 'first blur', 'second focus'])
      expect(document.activeElement).toBe(shell('field'))
      expect(focusedElementIn(root)).toBe(second)
      expect(heard).toEqual([])
    } finally {
      document.removeEventListener('focusin', hear)
      document.removeEventListener('focusout', hear)
    }
  })

  it('is taken again once it is free, and the emulated focus ends there', () => {
    const { log, root, shell, first, second } = setup()
    shell('field').focus()
    simulateFocus(root, first)
    shell('play').focus()
    log.length = 0

    simulateFocus(root, second)
    expect(log).toEqual(['first blur', 'second focus'])
    expect(document.activeElement).toBe(second)
    expect(focusedElementIn(root)).toBe(second)

    // Nothing is left over from the emulation: the next move is an ordinary one.
    log.length = 0
    simulateFocus(root, first)
    expect(log).toEqual(['second blur', 'first focus'])
    expect(document.activeElement).toBe(first)
  })

  it('goes on with the element it emulated when the real focus is asked for the same one', () => {
    const { log, root, shell, first } = setup()
    shell('field').focus()
    simulateFocus(root, first)
    shell('play').focus()
    log.length = 0
    simulateFocus(root, first)
    // No blur in between: for the demo the field was focused all along.
    expect(log).toEqual(['first focus'])
    expect(document.activeElement).toBe(first)
  })
})

describe('the script’s pointer under a layer of the shell', () => {
  beforeEach(() => {
    vi.stubGlobal('MouseEvent', TestMouseEvent)
    vi.stubGlobal('PointerEvent', TestPointerEvent)
  })
  afterEach(() => {
    document.body.style.pointerEvents = ''
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('finds the demo although the layer has switched pointer events off for the page, and leaves the page as it was', () => {
    const pressed: string[] = []
    const { container } = render(
      <div data-root="">
        <button type="button" onPointerDown={() => pressed.push('button')}>
          Go
        </button>
      </div>,
    )
    const root = container.querySelector<HTMLElement>('[data-root]')!
    const button = root.querySelector('button')!
    // What the browser does: an element that takes no pointer events is not found at a point.
    const during: string[] = []
    vi.spyOn(document, 'elementsFromPoint').mockImplementation(() => {
      during.push(getComputedStyle(button).pointerEvents)
      return getComputedStyle(button).pointerEvents === 'none' ? [] : [button, root]
    })
    const simulator = new PointerSimulator(root, new OverlayStore())

    // A modal menu of the shell is open.
    document.body.style.pointerEvents = 'none'
    expect(getComputedStyle(button).pointerEvents).toBe('none')
    simulator.show('mouse', 10, 10)
    simulator.down()
    simulator.up()
    expect(pressed).toEqual(['button'])
    expect(during.every((value) => value === 'auto')).toBe(true)
    // Only for the moment of the look-up: the person's pointer stays out, and the root keeps no style of its own.
    expect(root.style.pointerEvents).toBe('')
    expect(getComputedStyle(button).pointerEvents).toBe('none')

    // A root that has a value of its own gets it back.
    root.style.pointerEvents = 'none'
    simulator.moveTo(12, 12)
    expect(root.style.pointerEvents).toBe('none')
  })
})

describe('a demo that moves the focus itself', () => {
  const person = (type: 'keydown' | 'pointerdown', init: Partial<KeyboardEvent> = {}) => notePersonInput({ type, isTrusted: true, ...init } as Event)
  beforeEach(() => person('pointerdown'))
  afterEach(cleanup)

  /** A demo as a stage renders it: `inert` for a preview, `driven` while a script plays it. */
  function setup(options: { inert?: boolean; driven?: boolean } = { inert: true }) {
    const log: string[] = []
    const heard = (name: string) => ({
      'data-name': name,
      onFocus: () => log.push(`${name} focus`),
      onBlur: () => log.push(`${name} blur`),
    })
    const view = render(
      <div>
        <button type="button" data-name="outside">
          Play
        </button>
        <div data-demo-root="" data-demo-driven={options.driven ? '' : undefined} inert={options.inert}>
          <input {...heard('field')} />
          <button type="button" {...heard('button')}>
            Save
          </button>
          <div tabIndex={-1} {...heard('panel')} />
          <button type="button" disabled {...heard('disabled')}>
            Off
          </button>
          <div {...heard('plain')} />
          <input style={{ display: 'none' }} {...heard('not-rendered')} />
          <div style={{ visibility: 'hidden' }}>
            <input {...heard('invisible')} />
          </div>
          <div inert>
            <input {...heard('behind-a-dialog')} />
          </div>
          <input
            data-name="keeps"
            onFocus={() => log.push('keeps focus')}
            onBlur={(event) => {
              log.push('keeps blur')
              event.currentTarget.focus()
            }}
          />
        </div>
      </div>,
    )
    const root = view.container.querySelector<HTMLElement>('[data-demo-root]')!
    const named = (name: string) => view.container.querySelector<HTMLElement>(`[data-name="${name}"]`)!
    return { log, root, named }
  }

  it('moves the emulated focus of an inert preview with focus() and blur(), and the page keeps its own', () => {
    const { log, root, named } = setup()
    named('outside').focus()
    named('field').focus()
    expect(log).toEqual(['field focus'])
    expect(document.activeElement).toBe(named('outside'))
    expect(focusWithin(root)).toBe(named('field'))
    expect(focusedElementIn(root)).toBe(named('field'))

    named('panel').focus()
    expect(log).toEqual(['field focus', 'field blur', 'panel focus'])
    expect(focusWithin(root)).toBe(named('panel'))

    named('panel').blur()
    expect(log).toEqual(['field focus', 'field blur', 'panel focus', 'panel blur'])
    expect(focusWithin(root)).toBeNull()
    // blur() of an element that does not have the focus does nothing, as in a browser.
    named('field').blur()
    expect(log).toHaveLength(4)
    expect(document.activeElement).toBe(named('outside'))
  })

  it('leaves alone what a browser would not focus', () => {
    const { log, root, named } = setup()
    for (const name of ['disabled', 'plain', 'not-rendered', 'invisible', 'behind-a-dialog']) named(name).focus()
    expect(log).toEqual([])
    expect(focusWithin(root)).toBeNull()
  })

  it('lets a handler that takes the focus back keep it, as a browser does', () => {
    const { log, root, named } = setup()
    named('keeps').focus()
    named('field').focus()
    expect(log).toEqual(['keeps focus', 'keeps blur', 'keeps focus'])
    expect(focusWithin(root)).toBe(named('keeps'))
  })

  it('marks the element for the stylesheet: visible on a field that is typed into, and nowhere else', () => {
    const { named } = setup()
    named('button').focus()
    expect(named('button').getAttribute('data-emulated-focus')).toBe('')
    expect(showsFocus(named('button'))).toBe(false)
    named('field').focus()
    expect(named('button').hasAttribute('data-emulated-focus')).toBe(false)
    expect(named('field').getAttribute('data-emulated-focus')).toBe('visible')
    expect(showsFocus(named('field'))).toBe(true)
    // As a browser shows the focus that a script moves for somebody who uses the pointer: not on a button, also
    // when the field before it showed its focus.
    named('button').focus()
    expect(named('button').getAttribute('data-emulated-focus')).toBe('')
    named('button').blur()
    expect(named('button').hasAttribute('data-emulated-focus')).toBe(false)
  })

  it('is the real focus in a demo that is not inert: at rest and in manual mode', () => {
    const { log, root, named } = setup({ inert: false })
    // Also for somebody who works with the keyboard: nothing drives the demo.
    person('keydown', { key: 'Tab' })
    named('field').focus()
    expect(document.activeElement).toBe(named('field'))
    expect(named('field').hasAttribute('data-emulated-focus')).toBe(false)
    expect(focusWithin(root)).toBe(named('field'))
    named('field').blur()
    expect(document.activeElement).toBe(document.body)
    expect(log).toEqual(['field focus', 'field blur'])
  })

  it('is emulated in a driven demo while the person\'s focus is in use, and real again for somebody who uses the pointer', () => {
    const { log, root, named } = setup({ inert: false, driven: true })
    named('outside').focus()
    person('keydown', { key: 'Enter' })
    named('field').focus()
    expect(document.activeElement).toBe(named('outside'))
    expect(focusWithin(root)).toBe(named('field'))

    person('pointerdown')
    named('button').focus()
    expect(document.activeElement).toBe(named('button'))
    // The emulated focus ended where the real one began.
    expect(log).toEqual(['field focus', 'field blur', 'button focus'])
    expect(named('field').hasAttribute('data-emulated-focus')).toBe(false)
  })

  it('ends an emulated focus when the real focus enters the demo', () => {
    const { log, root, named } = setup()
    named('field').focus()
    // The run is over: the demo is an ordinary part of the page again, and the person tabs into it.
    root.removeAttribute('inert')
    named('button').focus()
    expect(document.activeElement).toBe(named('button'))
    expect(log).toEqual(['field focus', 'field blur', 'button focus'])
    expect(named('field').hasAttribute('data-emulated-focus')).toBe(false)
    expect(focusWithin(root)).toBe(named('button'))
  })

  it('answers focusWithin for a part of the demo, and for the page outside a demo', () => {
    const { root, named } = setup()
    named('field').focus()
    expect(focusWithin(named('field'))).toBe(named('field'))
    expect(focusWithin(named('panel'))).toBeNull()
    expect(focusWithin(null)).toBeNull()
    named('outside').focus()
    expect(focusWithin(named('outside'))).toBe(named('outside'))
    expect(focusWithin(root)).toBe(named('field'))
  })
})

describe('the focus of a demo while a script drives it', () => {
  const person = (type: 'keydown' | 'pointerdown', init: Partial<KeyboardEvent> = {}) => notePersonInput({ type, isTrusted: true, ...init } as Event)
  /** The browser's own focus(), as the window uses it when it comes to the front: nobody's script called it. */
  const browserFocus = (element: HTMLElement) =>
    (HTMLElement.prototype as unknown as Record<symbol, { focus: (this: HTMLElement) => void }>)[Symbol.for('ui-live-dictionary.focus')].focus.call(element)
  beforeEach(() => person('pointerdown'))
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  function setup(options: { driven?: boolean } = { driven: true }) {
    const log: string[] = []
    const heard = (name: string) => ({
      'data-name': name,
      onFocus: () => log.push(`${name} focus`),
      onBlur: () => log.push(`${name} blur`),
    })
    const view = render(
      <div>
        <button type="button" data-name="loop">
          Loop
        </button>
        <div data-demo-root="" data-demo-driven={options.driven ? '' : undefined}>
          <input {...heard('field')} />
          <input {...heard('other')} />
          <button type="button" {...heard('button')}>
            Save
          </button>
        </div>
      </div>,
    )
    const root = view.container.querySelector<HTMLElement>('[data-demo-root]')!
    const named = (name: string) => view.container.querySelector<HTMLElement>(`[data-name="${name}"]`)!
    return { log, root, named }
  }

  it('keeps its focus when the person clicks a control of the shell: the field hears no blur', () => {
    const { log, root, named } = setup()
    simulateFocus(root, named('field'))
    expect(document.activeElement).toBe(named('field'))
    // The person presses Loop: the real focus goes there.
    named('loop').focus()
    expect(document.activeElement).toBe(named('loop'))
    expect(log).toEqual(['field focus'])
    expect(focusWithin(root)).toBe(named('field'))
    expect(named('field').getAttribute('data-emulated-focus')).toBe('visible')
    expect(showsFocus(named('field'))).toBe(true)

    // The script goes on: the field hears its blur now, as the demonstration moves the focus.
    simulateFocus(root, named('other'))
    expect(log).toEqual(['field focus', 'field blur', 'other focus'])
    expect(document.activeElement).toBe(named('other'))
    expect(named('field').hasAttribute('data-emulated-focus')).toBe(false)
  })

  it('hears what the demonstration does itself: the next step of the script, and its own blur()', () => {
    const { log, root, named } = setup()
    simulateFocus(root, named('field'))
    simulateFocus(root, named('other'))
    named('other').blur()
    expect(log).toEqual(['field focus', 'field blur', 'other focus', 'other blur'])
    expect(focusWithin(root)).toBeNull()
  })

  it('is an ordinary part of the page at rest and in manual mode: a click elsewhere blurs it', () => {
    const { log, root, named } = setup({ driven: false })
    named('field').focus()
    named('loop').focus()
    expect(log).toEqual(['field focus', 'field blur'])
    expect(focusWithin(root)).toBeNull()
  })

  it('lets an element that the demo has disabled lose the focus for good', () => {
    const { log, root, named } = setup()
    simulateFocus(root, named('button'))
    ;(named('button') as HTMLButtonElement).disabled = true
    named('loop').focus()
    expect(log).toEqual(['button focus', 'button blur'])
    expect(focusWithin(root)).toBeNull()
  })

  it('goes on with the same element when the browser drops the real focus without an event', () => {
    const { log, root, named } = setup()
    const field = named('field')
    simulateFocus(root, field)
    // What a browser does with the focused element of a part that becomes inert: no blur, the focus is just gone.
    const next = field.nextSibling
    field.remove()
    root.insertBefore(field, next)
    expect(document.activeElement).not.toBe(field)
    expect(log).toEqual(['field focus'])
    expect(focusedElementIn(root)).toBe(field)
    expect(field.getAttribute('data-emulated-focus')).toBe('visible')
  })

  it('emulates in a window that is in the background, where a real focus tells the demo nothing', () => {
    const { log, root, named } = setup()
    vi.spyOn(document, 'hasFocus').mockReturnValue(false)
    expect(focusInUse(root)).toBe(true)
    simulateFocus(root, named('field'))
    expect(log).toEqual(['field focus'])
    expect(document.activeElement).not.toBe(named('field'))
  })

  it('takes a focus back that the window returns to the same element, and lets go of one that is out of date', () => {
    const { log, root, named } = setup()
    simulateFocus(root, named('field'))
    named('loop').focus()
    // The window gives the focus back to the field, and the demonstration is still there.
    browserFocus(named('field'))
    expect(log).toEqual(['field focus'])
    expect(document.activeElement).toBe(named('field'))
    expect(named('field').hasAttribute('data-emulated-focus')).toBe(false)
    expect(focusWithin(root)).toBe(named('field'))

    // The demonstration goes on in the background (emulated), then the window returns the focus to the old field.
    named('loop').focus()
    const background = vi.spyOn(document, 'hasFocus').mockReturnValue(false)
    simulateFocus(root, named('other'))
    background.mockRestore()
    browserFocus(named('field'))
    expect(log).toEqual(['field focus', 'field blur', 'other focus'])
    expect(document.activeElement).not.toBe(named('field'))
    expect(focusWithin(root)).toBe(named('other'))
  })

  it('ends with the run: an emulated focus is released, and a real one returns to where it was before', () => {
    const { log, root, named } = setup()
    // Somebody who works with the keyboard started the run from the Loop button.
    named('loop').focus()
    person('keydown', { key: 'Enter' })
    simulateFocus(root, named('field'))
    returnFocus(root, named('loop'))
    expect(log).toEqual(['field focus', 'field blur'])
    expect(named('field').hasAttribute('data-emulated-focus')).toBe(false)
    expect(document.activeElement).toBe(named('loop'))

    // Somebody who uses the pointer: the run had the real focus.
    person('pointerdown')
    simulateFocus(root, named('other'))
    expect(document.activeElement).toBe(named('other'))
    returnFocus(root, named('loop'))
    expect(log).toEqual(['field focus', 'field blur', 'other focus', 'other blur'])
    expect(document.activeElement).toBe(named('loop'))
  })

  it('tells a stage when the answer of focusInUse may have changed', () => {
    const { named } = setup()
    let calls = 0
    const stop = watchFocusInUse(() => calls++)
    named('loop').focus()
    expect(calls).toBeGreaterThan(0)
    const before = calls
    stop()
    named('field').focus()
    expect(calls).toBe(before)
  })
})
