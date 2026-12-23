import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TooltipProvider } from '@/components/ui/tooltip'
import { FindBar, closeFind, findNext, findPrevious, openFind } from '.'
import { resetFind } from './state'

class FakeHighlight {
  priority = 0
  ranges: Range[]
  constructor(...ranges: Range[]) {
    this.ranges = ranges
  }
}

let registry: Map<string, FakeHighlight>
const originalCss = Object.getOwnPropertyDescriptor(globalThis, 'CSS')

/** jsdom has no layout and scrolls nothing: what the bar asks to be shown is on record instead. */
const scroll = vi.hoisted(() => ({ center: vi.fn<(range: Range, smooth: boolean) => void>() }))
vi.mock('./scroll', () => ({ centerRange: scroll.center }))
const shown = () => scroll.center.mock.calls.map(([range]) => range)
/**
 * The position the bar shows. Once it has stayed the same for a while, the same words stand in the bar's live region
 * as well, to be announced: that copy is not the one looked for here, whenever it comes.
 */
const position = (text: string) => screen.getByText(text, { ignore: 'script, style, output' })
const settled = () => act(() => new Promise<void>((resolve) => void setTimeout(resolve, 350)))

beforeEach(() => {
  scroll.center.mockClear()
  registry = new Map()
  vi.stubGlobal('Highlight', FakeHighlight)
  Object.defineProperty(globalThis, 'CSS', { value: { highlights: registry }, configurable: true, writable: true })
  Element.prototype.scrollTo ??= () => {}
})

afterEach(() => {
  vi.restoreAllMocks()
  act(() => closeFind())
  cleanup()
  resetFind()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  if (originalCss) Object.defineProperty(globalThis, 'CSS', originalCss)
  window.getSelection()?.removeAllRanges()
})

function mount(content = '<p>The tooltip and the TOOLTIP.</p><p>A third Tool<b>tip</b>.</p>') {
  const page = document.createElement('main')
  page.innerHTML = `<button id="before">before</button>${content}`
  document.body.append(page)
  render(
    <TooltipProvider>
      <FindBar />
    </TooltipProvider>,
  )
  return page
}

/** jsdom marks every dispatched event untrusted and the flag cannot be set: `person` stands for the person's Escape. */
const trust = vi.hoisted(() => ({ person: false }))
vi.mock('@/lib/shortcuts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/shortcuts')>()
  return {
    ...actual,
    ignoreScriptedEscape: (handler?: (event: KeyboardEvent) => void) => (event: KeyboardEvent) => (trust.person ? handler?.(event) : actual.ignoreScriptedEscape(handler)(event)),
  }
})

function pressEscape(person = true) {
  trust.person = person
  fireEvent.keyDown(field(), { key: 'Escape' })
  trust.person = false
}

const field = () => screen.getByRole('textbox', { name: 'Find on this page' }) as HTMLInputElement

describe('FindBar', () => {
  it('renders nothing while closed and a labelled search region when opened', () => {
    mount()
    expect(screen.queryByRole('search')).toBeNull()
    act(() => openFind())
    expect(screen.getByRole('search', { name: 'Find on this page' })).toBeInTheDocument()
    expect(field()).toHaveFocus()
  })

  it('counts the matches, highlights them and marks the current one', async () => {
    mount()
    act(() => openFind())
    await userEvent.type(field(), 'tooltip')
    expect(position('1 of 3')).toBeInTheDocument()
    expect(registry.get('uld-find')?.ranges).toHaveLength(3)
    expect(registry.get('uld-find-current')?.ranges).toHaveLength(1)
    expect(registry.get('uld-find-current')?.ranges[0].toString()).toBe('tooltip')
    expect(registry.get('uld-find-current')?.priority).toBe(1)
  })

  it('steps with Enter and Shift+Enter and with the buttons, wrapping around', async () => {
    mount()
    act(() => openFind())
    const user = userEvent.setup()
    await user.type(field(), 'tooltip')
    await user.keyboard('{Enter}')
    expect(position('2 of 3')).toBeInTheDocument()
    await user.keyboard('{Shift>}{Enter}{/Shift}')
    expect(position('1 of 3')).toBeInTheDocument()
    await user.keyboard('{Shift>}{Enter}{/Shift}')
    expect(position('3 of 3')).toBeInTheDocument()
    expect(registry.get('uld-find-current')?.ranges[0].toString()).toBe('Tooltip')
    await user.click(screen.getByRole('button', { name: 'Next match' }))
    expect(position('1 of 3')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous match' }))
    expect(position('3 of 3')).toBeInTheDocument()
  })

  it('says "No results" and leaves no highlight', async () => {
    mount()
    act(() => openFind())
    await userEvent.type(field(), 'zzz')
    expect(position('No results')).toBeInTheDocument()
    expect(registry.size).toBe(0)
  })

  it('does not search the bar itself', async () => {
    mount()
    act(() => openFind())
    await userEvent.type(field(), 'match')
    expect(position('No results')).toBeInTheDocument()
  })

  it('does not count the tooltip of one of its own buttons', async () => {
    mount()
    act(() => openFind())
    const user = userEvent.setup()
    await user.type(field(), 'match')
    expect(position('No results')).toBeInTheDocument()
    // The focus on a button shows its tooltip. It is not rendered inside the bar.
    await user.tab()
    const tooltip = await screen.findByRole('tooltip')
    expect(tooltip).toHaveTextContent('Previous match')
    expect(tooltip.closest('[role="search"]')).toBeNull()
    await settled()
    expect(position('No results')).toBeInTheDocument()
    expect(registry.size).toBe(0)
  })

  describe('the page is scrolled', () => {
    it('to the first match of a new query', async () => {
      mount('<p>needle one</p><p>needle two</p>')
      act(() => openFind())
      await userEvent.type(field(), 'needle')
      expect(position('1 of 2')).toBeInTheDocument()
      expect(shown().at(-1)).toBe(registry.get('uld-find-current')!.ranges[0])
      expect(shown().at(-1)!.toString()).toBe('needle')
    })

    it('by a step: to the next match, and to the only one there is', async () => {
      const page = mount('<p>needle one</p><p>needle two</p>')
      act(() => openFind())
      const user = userEvent.setup()
      await user.type(field(), 'needle')
      scroll.center.mockClear()
      await user.keyboard('{Enter}')
      expect(position('2 of 2')).toBeInTheDocument()
      expect(shown()).toEqual([registry.get('uld-find-current')!.ranges[0]])
      expect(shown()[0].startContainer.parentElement).toBe(page.querySelectorAll('p')[1])

      // One match is left. Enter changes nothing in the bar, and still shows it: it may have been scrolled away.
      page.querySelectorAll('p')[0].remove()
      await settled()
      expect(position('1 of 1')).toBeInTheDocument()
      scroll.center.mockClear()
      await user.keyboard('{Enter}')
      expect(position('1 of 1')).toBeInTheDocument()
      expect(shown()).toEqual([registry.get('uld-find-current')!.ranges[0]])
      act(() => findPrevious())
      expect(shown()).toHaveLength(2)
    })

    it('never by a change the page made on its own', async () => {
      const page = mount('<p>nothing here</p>')
      act(() => openFind())
      await userEvent.type(field(), 'needle')
      expect(position('No results')).toBeInTheDocument()
      scroll.center.mockClear()

      // A match turns up without the person doing anything (an answer that is being written, a list that loads).
      page.append(Object.assign(document.createElement('p'), { textContent: 'a needle' }))
      await settled()
      expect(position('1 of 1')).toBeInTheDocument()
      expect(scroll.center).not.toHaveBeenCalled()

      // Another one before it: the current match stays the current one, and the page stays where it is.
      const current = registry.get('uld-find-current')!.ranges[0]
      page.prepend(Object.assign(document.createElement('p'), { textContent: 'needle first' }))
      await settled()
      expect(position('2 of 2')).toBeInTheDocument()
      expect(registry.get('uld-find-current')!.ranges[0].startContainer).toBe(current.startContainer)
      expect(scroll.center).not.toHaveBeenCalled()

      // The current match goes away: the next one takes its place, without a scroll.
      page.lastElementChild!.remove()
      await settled()
      expect(position('1 of 1')).toBeInTheDocument()
      expect(scroll.center).not.toHaveBeenCalled()

      // What the person does moves it.
      await userEvent.keyboard('{Enter}')
      expect(scroll.center).toHaveBeenCalledTimes(1)
    })

    it('not again when the page changes and its matches do not', async () => {
      const page = mount('<p>needle</p>')
      act(() => openFind())
      await userEvent.type(field(), 'needle')
      const highlight = registry.get('uld-find')
      scroll.center.mockClear()
      page.append(Object.assign(document.createElement('p'), { textContent: 'hay' }))
      await settled()
      // Nothing was shown anew: the same highlight is still registered.
      expect(registry.get('uld-find')).toBe(highlight)
      expect(scroll.center).not.toHaveBeenCalled()
    })
  })

  it('closes with Escape, removes the highlights and returns the focus', async () => {
    mount()
    const before = document.getElementById('before')!
    before.focus()
    act(() => openFind())
    expect(field()).toHaveFocus()
    await userEvent.type(field(), 'tooltip')
    expect(registry.size).toBe(2)
    pressEscape()
    expect(screen.queryByRole('search')).toBeNull()
    expect(registry.size).toBe(0)
    expect(before).toHaveFocus()
  })

  it('ignores an Escape that a script pressed', async () => {
    mount()
    act(() => openFind())
    pressEscape(false)
    expect(screen.getByRole('search')).toBeInTheDocument()
    pressEscape()
    expect(screen.queryByRole('search')).toBeNull()
  })

  it('pre-fills the field with a one-line selection of at most 200 characters', () => {
    mount()
    // jsdom has no layout, so its selection text has no line breaks: a selection of two lines is stood in for.
    vi.spyOn(window, 'getSelection').mockReturnValue({ isCollapsed: false, toString: () => 'Selected phrase\nsecond line' } as Selection)
    act(() => openFind())
    expect(field().value).toBe('Selected phrase')
  })

  it('selects the field text when opened while open', async () => {
    mount()
    act(() => openFind())
    await userEvent.type(field(), 'tool')
    field().setSelectionRange(2, 2)
    act(() => openFind())
    expect(field().selectionStart).toBe(0)
    expect(field().selectionEnd).toBe(4)
  })

  it('findNext and findPrevious open the bar with the last query and then step', async () => {
    mount()
    act(() => openFind())
    await userEvent.type(field(), 'tooltip')
    act(() => closeFind())
    act(() => findNext())
    expect(field().value).toBe('tooltip')
    expect(position('1 of 3')).toBeInTheDocument()
    act(() => findNext())
    expect(position('2 of 3')).toBeInTheDocument()
    act(() => findPrevious())
    act(() => findPrevious())
    expect(position('3 of 3')).toBeInTheDocument()
  })

  it('follows the page: a change outside a demonstration refreshes the results, one inside does not', async () => {
    const page = mount('<p>needle</p><div data-demo-root><p>needle</p></div>')
    act(() => openFind())
    await userEvent.type(field(), 'needle')
    expect(position('1 of 2')).toBeInTheDocument()
    await act(async () => {
      page.querySelector('[data-demo-root]')!.append(Object.assign(document.createElement('p'), { textContent: 'needle' }))
      await new Promise((resolve) => setTimeout(resolve, 350))
    })
    expect(position('1 of 2')).toBeInTheDocument()
    await act(async () => {
      page.append(Object.assign(document.createElement('p'), { textContent: 'another needle' }))
      await new Promise((resolve) => setTimeout(resolve, 350))
    })
    expect(position('1 of 4')).toBeInTheDocument()
  })

  it('announces the settled position politely', () => {
    // On the test's clock: typing that a busy machine slows down must not let a position settle on the way.
    vi.useFakeTimers()
    try {
      mount()
      act(() => openFind())
      // Letter by letter, a twentieth of a second apart: quicker than a position is announced.
      for (let end = 1; end <= 'tooltip'.length; end++) {
        fireEvent.change(field(), { target: { value: 'tooltip'.slice(0, end) } })
        act(() => void vi.advanceTimersByTime(50))
      }
      const status = screen.getByRole('status')
      expect(status).toHaveAttribute('aria-live', 'polite')
      expect(status).toHaveTextContent('')
      act(() => void vi.advanceTimersByTime(2000))
      expect(status).toHaveTextContent('1 of 3')
    } finally {
      vi.useRealTimers()
    }
  })

  it('tab order: field, previous, next, close', async () => {
    mount()
    act(() => openFind())
    const user = userEvent.setup()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Previous match' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Next match' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Close find bar' })).toHaveFocus()
  })
})
