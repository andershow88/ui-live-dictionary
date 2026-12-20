import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Profiler, useState } from 'react'
import { MemoryRouter, useLocation, useNavigate, useSearchParams } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { URL_DELAY, useExternalUrl, useUrlWriter } from './use-url-state'

/**
 * A search field wired like the library page: the field owns its text, the URL follows once typing pauses, and
 * only a URL the page did not write itself is read back into the field.
 */
const writes = vi.fn()
const commits = vi.fn()

function SearchField() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const urlQuery = searchParams.get('q') ?? ''
  const [query, setQuery] = useState(urlQuery)
  useExternalUrl(() => setQuery(urlQuery))
  const flush = useUrlWriter(query.trim() !== urlQuery, query, () => {
    writes(query.trim())
    setSearchParams(query.trim() ? { q: query.trim() } : {}, { replace: true })
  })
  return (
    <>
      <input aria-label="Search" value={query} onChange={(event) => setQuery(event.target.value)} onBlur={flush} />
      <output aria-label="Address">{location.pathname + location.search}</output>
      <button type="button" onClick={() => navigate('/?q=saved+filter')}>Apply saved filter</button>
      <button type="button" onClick={() => navigate('/other')}>Leave</button>
      <button type="button" onClick={() => navigate(-1)}>Back</button>
      <button type="button" onClick={flush}>Flush</button>
      <button
        type="button"
        onClick={() => {
          // Two callers in one event, before the page has rendered again (leaving the field and opening a result).
          flush()
          flush()
        }}
      >
        Flush twice
      </button>
    </>
  )
}

const field = () => screen.getByLabelText<HTMLInputElement>('Search')
const address = () => screen.getByLabelText('Address').textContent
const type = (text: string) => fireEvent.change(field(), { target: { value: text } })
const pause = (ms = URL_DELAY) => act(() => vi.advanceTimersByTime(ms))
const start = (entry = '/') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Profiler id="field" onRender={commits}>
        <SearchField />
      </Profiler>
    </MemoryRouter>,
  )

beforeEach(() => {
  vi.useFakeTimers()
  writes.mockClear()
  commits.mockClear()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('a field whose text is kept in the URL', () => {
  it('starts with the text of the URL', () => {
    start('/?q=date')
    expect(field().value).toBe('date')
    expect(writes).not.toHaveBeenCalled()
  })

  it('keeps every keystroke while typing fast and writes the URL once, after the pause', () => {
    start()
    for (const text of ['d', 'da', 'dat', 'date']) {
      type(text)
      // Faster than the delay: nothing is written, and the URL (still empty) is never read back into the field.
      pause(URL_DELAY - 50)
      expect(field().value).toBe(text)
      expect(address()).toBe('/')
    }
    expect(writes).not.toHaveBeenCalled()
    pause()
    expect(writes).toHaveBeenCalledTimes(1)
    expect(writes).toHaveBeenLastCalledWith('date')
    expect(address()).toBe('/?q=date')
    expect(field().value).toBe('date')
  })

  it('settles after its own URL update instead of rendering in a loop', () => {
    start()
    type('date')
    pause()
    const settled = commits.mock.calls.length
    pause(URL_DELAY * 20)
    expect(commits.mock.calls.length).toBe(settled)
    expect(writes).toHaveBeenCalledTimes(1)
  })

  it('does not let its own, older URL update overwrite newer typing', () => {
    start()
    type('dat')
    pause()
    expect(address()).toBe('/?q=dat')
    // The URL now says "dat" while the field moves on.
    type('date ')
    expect(field().value).toBe('date ')
    type('date r')
    pause(URL_DELAY - 1)
    expect(field().value).toBe('date r')
    expect(address()).toBe('/?q=dat')
    pause(1)
    expect(address()).toBe('/?q=date+r')
    expect(field().value).toBe('date r')
  })

  it('keeps the space after a word when the URL catches up, so the next word can follow', () => {
    start()
    type('date ')
    pause()
    // The URL holds the trimmed text; reading it back would eat the space in the middle of "date range".
    expect(address()).toBe('/?q=date')
    expect(field().value).toBe('date ')
    type('date range')
    pause()
    expect(address()).toBe('/?q=date+range')
    expect(field().value).toBe('date range')
  })

  it('keeps spaces in the field and leaves the URL alone when only spaces changed', () => {
    start('/?q=date')
    type('date ')
    pause(URL_DELAY * 4)
    expect(field().value).toBe('date ')
    expect(writes).not.toHaveBeenCalled()
    type(' date ')
    pause(URL_DELAY * 4)
    expect(field().value).toBe(' date ')
    expect(writes).not.toHaveBeenCalled()
  })

  it('removes the text from the URL when the field is cleared', () => {
    start('/?q=date')
    type('')
    pause()
    expect(address()).toBe('/')
    expect(field().value).toBe('')
  })

  it('writes a pending change at once when asked to, and only once', () => {
    start()
    type('date')
    fireEvent.click(screen.getByRole('button', { name: 'Flush' }))
    expect(writes).toHaveBeenCalledTimes(1)
    expect(address()).toBe('/?q=date')
    // The timer that was already running finds nothing left to write.
    pause(URL_DELAY * 4)
    expect(writes).toHaveBeenCalledTimes(1)
    // With nothing pending, flushing does nothing.
    fireEvent.click(screen.getByRole('button', { name: 'Flush' }))
    fireEvent.blur(field())
    expect(writes).toHaveBeenCalledTimes(1)
  })

  it('writes a pending change once when two callers ask in the same event', () => {
    start()
    type('date')
    fireEvent.click(screen.getByRole('button', { name: 'Flush twice' }))
    expect(writes).toHaveBeenCalledTimes(1)
    expect(address()).toBe('/?q=date')
  })

  it('adopts a URL it did not write itself', () => {
    start('/?q=date')
    type('date range')
    pause()
    expect(address()).toBe('/?q=date+range')
    fireEvent.click(screen.getByRole('button', { name: 'Apply saved filter' }))
    expect(address()).toBe('/?q=saved+filter')
    expect(field().value).toBe('saved filter')
    // Nothing is written back: field and URL agree.
    pause(URL_DELAY * 4)
    expect(writes).toHaveBeenCalledTimes(1)
  })

  it('adopts the URL of Back', () => {
    start('/?q=date')
    fireEvent.click(screen.getByRole('button', { name: 'Apply saved filter' }))
    expect(field().value).toBe('saved filter')
    type('saved filter and more')
    pause()
    expect(address()).toBe('/?q=saved+filter+and+more')
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(address()).toBe('/?q=date')
    expect(field().value).toBe('date')
  })

  it('writes nothing after the page is gone', () => {
    const view = start()
    type('date')
    view.unmount()
    pause(URL_DELAY * 4)
    expect(writes).not.toHaveBeenCalled()
  })
})
