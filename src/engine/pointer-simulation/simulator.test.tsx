import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { capturePointer, releasePointer } from '../react/hooks'
import { OverlayStore } from './overlay-store'
import { PointerSimulator } from './simulator'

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

describe('simulated pointer capture', () => {
  beforeEach(() => {
    vi.stubGlobal('MouseEvent', TestMouseEvent)
    vi.stubGlobal('PointerEvent', TestPointerEvent)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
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
